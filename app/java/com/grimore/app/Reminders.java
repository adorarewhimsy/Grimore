package com.grimore.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.util.AtomicFile;
import android.util.Log;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.ZoneId;
import org.json.JSONException;

/** Shows moon and festival notifications, and turns the widget over at midnight. */
public class Reminders extends BroadcastReceiver {
    private static final String TAG = "Grimore", CHANNEL = "moon";

    @Override
    public void onReceive(Context c, Intent i) { refresh(c); }

    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("reminders", Context.MODE_PRIVATE); }
    private static AtomicFile file(Context c) { return new AtomicFile(new File(c.getNoBackupFilesDir(), "almanac.json")); }

    static synchronized Almanac load(Context c) {
        try { return new Almanac(new String(file(c).readFully(), StandardCharsets.UTF_8)); }
        catch (IOException | JSONException e) { return null; } // the app has not been opened yet
    }

    /** Takes a new almanac from the page. */
    static synchronized void save(Context c, String json) {
        try {
            Almanac next = new Almanac(json), old = load(c);
            // Reminders that were due before they were switched on are not sent late.
            if (next.hasAlerts() && (old == null || !old.hasAlerts())) prefs(c).edit().putLong("last", System.currentTimeMillis()).apply();
            AtomicFile f = file(c);
            FileOutputStream o = f.startWrite();
            try { o.write(json.getBytes(StandardCharsets.UTF_8)); f.finishWrite(o); }
            catch (IOException e) { f.failWrite(o); throw e; }
        } catch (IOException | JSONException e) { Log.w(TAG, "Almanac was not saved", e); return; }
        refresh(c);
    }

    static synchronized void refresh(Context c) {
        Almanac a = load(c);
        if (a != null) {
            long now = System.currentTimeMillis();
            for (Almanac.Alert x : a.due(prefs(c).getLong("last", now), now)) show(c, x.title, x.text, x.title.hashCode(), x.open);
            if (a.hasAlerts()) prefs(c).edit().putLong("last", now).apply();
            long midnight = LocalDate.now().plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli() + 20_000;
            PendingIntent p = PendingIntent.getBroadcast(c, 1, new Intent(c, Reminders.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            c.getSystemService(AlarmManager.class).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, a.wake(now, midnight), p);
        }
        MoonWidget.updateAll(c);
    }

    static boolean allowed(Context c) {
        NotificationManager m = c.getSystemService(NotificationManager.class);
        NotificationChannel ch = m.getNotificationChannel(CHANNEL);
        return m.areNotificationsEnabled() && (ch == null || ch.getImportance() != NotificationManager.IMPORTANCE_NONE);
    }

    static void show(Context c, String title, String text, int id, String open) {
        NotificationManager m = c.getSystemService(NotificationManager.class);
        m.createNotificationChannel(new NotificationChannel(CHANNEL, "Moon and festivals", NotificationManager.IMPORTANCE_DEFAULT));
        m.notify(id, new Notification.Builder(c, CHANNEL).setSmallIcon(R.drawable.ic_moon).setColor(0xFF6A5ACD)
            .setContentTitle(title).setContentText(text).setStyle(new Notification.BigTextStyle().bigText(text))
            .setContentIntent(opener(c, open)).setAutoCancel(true).build());
    }

    /** Opens the app straight at one of its windows. */
    static PendingIntent opener(Context c, String target) {
        Intent i = new Intent(c, MainActivity.class).setAction("com.grimore.app.open." + target).putExtra("open", target)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(c, 0, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }
}
