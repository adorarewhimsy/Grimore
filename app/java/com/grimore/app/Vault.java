package com.grimore.app;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import java.util.zip.ZipOutputStream;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** All of the user's entries and media, as plain files in the app's private folder. */
final class Vault {
    private final File root;
    private final File data;
    private final File media;
    private static Vault shared;

    /** One vault for the whole app, so the weekly backup and the open window take turns. */
    static synchronized Vault of(android.content.Context c) {
        if (shared == null) shared = new Vault(c.getFilesDir());
        return shared;
    }

    Vault(File filesDir) {
        root = filesDir;
        data = new File(root, "data");
        media = new File(root, "media");
        recover();
        incoming().delete();
        data.mkdirs();
        media.mkdirs();
    }

    /** Names come from the page, so never let one leave its folder. */
    private static File in(File dir, String name) throws IOException {
        if (name == null || !name.matches("[A-Za-z0-9_-][A-Za-z0-9._-]{0,120}")) throw new IOException("Bad name");
        return new File(dir, name);
    }

    File mediaFile(String id) throws IOException { return in(media, id); }

    synchronized String readText(String name) throws IOException {
        File f = in(data, name);
        return f.exists() ? new String(Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8) : "";
    }

    synchronized void writeText(String name, String text) throws IOException {
        write(in(data, name), text.getBytes(StandardCharsets.UTF_8));
    }

    synchronized void writeMedia(String id, byte[] bytes) throws IOException { write(in(media, id), bytes); }

    synchronized void deleteMedia(String id) throws IOException { in(media, id).delete(); }

    /** Writes beside the old file and swaps, so a crash or dead battery cannot leave half an entry. */
    private static void write(File f, byte[] bytes) throws IOException {
        File tmp = new File(f.getParentFile(), f.getName() + "~");
        try (FileOutputStream o = new FileOutputStream(tmp)) {
            o.write(bytes);
            o.getFD().sync();
        }
        Files.move(tmp.toPath(), f.toPath(), StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
    }

    synchronized void exportTo(OutputStream out) throws IOException {
        try (ZipOutputStream z = new ZipOutputStream(out)) {
            z.putNextEntry(new ZipEntry("grimore-backup.txt"));
            z.write("Grimore backup 1".getBytes(StandardCharsets.UTF_8));
            z.closeEntry();
            addDir(z, data, "data/");
            addDir(z, media, "media/");
            // Written last, so that a backup that was cut short can be recognized and refused.
            z.putNextEntry(new ZipEntry("complete.txt"));
            z.closeEntry();
        }
    }

    private static void addDir(ZipOutputStream z, File dir, String prefix) throws IOException {
        File[] files = dir.listFiles();
        if (files == null) return;
        for (File f : files) {
            if (!f.isFile() || f.getName().endsWith("~")) continue;
            z.putNextEntry(new ZipEntry(prefix + f.getName()));
            Files.copy(f.toPath(), z);
            z.closeEntry();
        }
    }

    /** What a backup held, waiting for the page to add the parts that are missing. */
    private File incoming() { return new File(root, "incoming.json"); }

    synchronized String readIncoming() throws IOException {
        File f = incoming();
        return f.exists() ? new String(Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8) : "";
    }

    /** Keeps only the text. Pass null once it has been dealt with. */
    synchronized void setIncoming(JSONObject text) throws IOException {
        if (text == null) incoming().delete();
        else write(incoming(), text.toString().getBytes(StandardCharsets.UTF_8));
    }

    /** Every list of entries, by file name. */
    synchronized JSONObject allText() throws IOException {
        JSONObject o = new JSONObject();
        File[] files = data.listFiles();
        try {
            if (files != null) for (File f : files) {
                if (f.getName().endsWith(".json")) o.put(f.getName(), new String(Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8));
            }
        } catch (JSONException e) { throw new IOException(e); }
        return o;
    }

    synchronized List<File> mediaFiles() {
        List<File> out = new ArrayList<>();
        File[] files = media.listFiles();
        if (files != null) for (File f : files) if (!f.getName().endsWith("~") && !f.getName().equals("copy.png")) out.add(f);
        return out;
    }

    /** True once there is anything beyond the untouched starter entries. Unreadable lists count, to be safe. */
    synchronized boolean hasOwnWork() {
        try {
            JSONObject all = allText();
            for (java.util.Iterator<String> i = all.keys(); i.hasNext(); ) {
                String name = i.next(), text = all.getString(name);
                if (name.equals("settings.json")) continue;
                if (!text.startsWith("[")) { if (new JSONObject(text).length() > 0) return true; continue; }
                JSONArray a = new JSONArray(text);
                for (int n = 0; n < a.length(); n++) {
                    JSONObject x = a.getJSONObject(n);
                    if (!x.optBoolean("starter") || x.optLong("updated") != x.optLong("created") || x.has("deleted")) return true;
                }
            }
            return false;
        } catch (IOException | JSONException e) { return true; }
    }

    /** Unpacks a backup file to one side, then hands its text to the page and adds the media this phone lacks. */
    synchronized void importFrom(InputStream in) throws IOException {
        File next = new File(root, "unpack");
        deleteTree(next);
        next.mkdirs();
        boolean marked = false, complete = false;
        JSONObject text = new JSONObject();
        try (ZipInputStream z = new ZipInputStream(in)) {
            for (ZipEntry e; (e = z.getNextEntry()) != null; ) {
                String n = e.getName();
                if (n.equals("grimore-backup.txt")) marked = true;
                else if (n.equals("complete.txt")) complete = true;
                else if (n.startsWith("data/")) {
                    File f = in(next, n.substring(5) + ".text");
                    Files.copy(z, f.toPath());
                    text.put(n.substring(5), new String(Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8));
                } else if (n.startsWith("media/")) Files.copy(z, in(next, n.substring(6)).toPath());
            }
            if (!marked) throw new IOException("That file is not a Grimore backup.");
            if (!complete) throw new IOException("That backup is incomplete, so nothing was changed.");
            File[] files = next.listFiles();
            if (files != null) for (File f : files) {
                if (f.getName().endsWith(".text")) continue;
                File to = in(media, f.getName());
                if (!to.exists()) Files.move(f.toPath(), to.toPath(), StandardCopyOption.ATOMIC_MOVE);
            }
            setIncoming(text);
        } catch (JSONException | RuntimeException e) {
            throw new IOException("The backup could not be read.", e);
        } finally {
            deleteTree(next);
        }
    }

    /** Finishes a restore that version 1.0 had fully unpacked but not yet put in place. */
    private void recover() {
        File next = new File(root, "restore");
        if (!next.exists()) return;
        if (new File(next, "ready").exists()) {
            swap(new File(next, "data"), data);
            swap(new File(next, "media"), media);
        }
        deleteTree(next);
    }

    private static void swap(File from, File to) {
        if (!from.exists()) return;
        deleteTree(to);
        from.renameTo(to);
    }

    private static void deleteTree(File f) {
        File[] kids = f.listFiles();
        if (kids != null) for (File k : kids) deleteTree(k);
        f.delete();
    }
}
