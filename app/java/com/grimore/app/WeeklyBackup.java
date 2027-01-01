package com.grimore.app;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.util.Log;
import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicBoolean;
import org.json.JSONException;
import org.json.JSONObject;

/** Remembers the chosen folder, and wakes up once a day to see whether a week has passed. */
public class WeeklyBackup extends JobService {
    static final int FLAGS = Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION;
    private static final String TAG = "Grimore";
    private static final long DAY = 24 * 3600_000L;
    private static final int JOB = 7;
    private static final AtomicBoolean BUSY = new AtomicBoolean();
    private Thread work;

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("backup", MODE_PRIVATE); }

    static Uri folder(Context c) {
        String u = prefs(c).getString("uri", null);
        return u == null ? null : Uri.parse(u);
    }

    static void choose(Context c, Uri tree) {
        c.getContentResolver().takePersistableUriPermission(tree, FLAGS);
        if (!tree.equals(folder(c))) release(c);
        prefs(c).edit().clear().putString("uri", tree.toString()).apply();
        schedule(c);
    }

    static void forget(Context c) {
        release(c);
        prefs(c).edit().clear().apply();
        schedule(c);
    }

    private static void release(Context c) {
        Uri u = folder(c);
        if (u == null) return;
        try { c.getContentResolver().releasePersistableUriPermission(u, FLAGS); } catch (SecurityException e) { /* already gone */ }
    }

    /** A daily check rather than a weekly job, so a missed week is caught up the next day. */
    static void schedule(Context c) {
        JobScheduler js = c.getSystemService(JobScheduler.class);
        if (folder(c) == null) { js.cancel(JOB); return; }
        if (js.getPendingJob(JOB) == null) {
            js.schedule(new JobInfo.Builder(JOB, new ComponentName(c, WeeklyBackup.class))
                .setPeriodic(DAY).setRequiresBatteryNotLow(true).setPersisted(true).build());
        }
    }

    static String info(Context c) {
        SharedPreferences p = prefs(c);
        Uri u = folder(c);
        try {
            JSONObject o = new JSONObject().put("on", u != null).put("at", p.getLong("at", 0)).put("note", p.getString("note", ""));
            if (u != null) {
                String path = u.getLastPathSegment() == null ? "" : u.getLastPathSegment();
                String where = path.startsWith("primary:") ? "This phone" : path.startsWith("home:") ? "This phone, Documents" : "USB drive or memory card";
                String rest = path.substring(path.indexOf(':') + 1);
                o.put("folder", where + (rest.isEmpty() ? "" : ", " + rest)).put("phone", !where.startsWith("USB"));
            }
            return o.toString();
        } catch (JSONException e) { return "{}"; }
    }

    /** Returns the number of files copied, or -1 when it failed or one was already running. */
    static int go(Context c, Vault vault, FolderBackup.Progress progress) {
        Uri u = folder(c);
        if (u == null || !BUSY.compareAndSet(false, true)) return -1;
        try {
            String stamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd-HHmmss", Locale.ROOT));
            int n = FolderBackup.run(new TreeShelf(c, u), vault, stamp, progress);
            prefs(c).edit().putLong("at", System.currentTimeMillis()).remove("note").apply();
            return n;
        } catch (IOException | RuntimeException e) {
            Log.w(TAG, "Folder backup failed", e);
            if (!"Stopped".equals(e.getMessage())) prefs(c).edit().putString("note", "The last backup did not work. Check that the folder is still there, the drive is plugged in and it has free space.").apply();
            return -1;
        } finally {
            BUSY.set(false);
        }
    }

    @Override
    public boolean onStartJob(JobParameters p) {
        long now = System.currentTimeMillis(), at = prefs(this).getLong("at", 0);
        boolean due = folder(this) != null && (now - at >= 7 * DAY || at > now);
        if (!due) return false;
        work = new Thread(() -> {
            Vault v = Vault.of(getApplicationContext());
            // A grimoire with nothing of its own might be a new phone waiting to be restored.
            if (v.hasOwnWork()) go(getApplicationContext(), v, (a, b) -> { });
            jobFinished(p, false);
        });
        work.start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters p) {
        if (work != null) work.interrupt(); // what was copied counts, and the rest follows tomorrow
        return true;
    }
}
