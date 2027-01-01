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
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import java.util.zip.ZipOutputStream;

/** All of the user's entries and media, as plain files in the app's private folder. */
final class Vault {
    private final File root;
    private final File data;
    private final File media;

    Vault(File filesDir) {
        root = filesDir;
        data = new File(root, "data");
        media = new File(root, "media");
        recover();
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

    /** Unpacks fully into a side folder first. The current grimoire is only replaced once that worked. */
    synchronized void importFrom(InputStream in) throws IOException {
        File next = new File(root, "restore");
        deleteTree(next);
        File nextData = new File(next, "data");
        File nextMedia = new File(next, "media");
        nextData.mkdirs();
        nextMedia.mkdirs();
        boolean marked = false, complete = false;
        try (ZipInputStream z = new ZipInputStream(in)) {
            for (ZipEntry e; (e = z.getNextEntry()) != null; ) {
                String n = e.getName();
                if (n.equals("grimore-backup.txt")) { marked = true; continue; }
                if (n.equals("complete.txt")) { complete = true; continue; }
                File target;
                if (n.startsWith("data/")) target = in(nextData, n.substring(5));
                else if (n.startsWith("media/")) target = in(nextMedia, n.substring(6));
                else continue;
                Files.copy(z, target.toPath());
            }
        } catch (IOException | RuntimeException e) {
            deleteTree(next);
            throw new IOException("The backup could not be read", e);
        }
        if (!marked) {
            deleteTree(next);
            throw new IOException("That file is not a Grimore backup");
        }
        if (!complete) {
            deleteTree(next);
            throw new IOException("That backup is incomplete, so nothing was changed");
        }
        if (!new File(next, "ready").createNewFile()) throw new IOException("Could not finish the restore");
        recover();
    }

    /** Finishes a restore, including one that was cut short after it had been fully unpacked. */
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
