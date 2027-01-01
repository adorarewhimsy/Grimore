package com.grimore.app;

import com.grimore.app.FolderBackup.Kept;
import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.zip.*;
import org.json.JSONObject;

/** Checks saving, backup files and the weekly folder copy on a computer. See dev/check-backup.sh. */
public class BackupCheck {
    static int bad = 0;
    static void ok(boolean b, String what) { System.out.println((b ? "ok   " : "FAIL ") + what); if (!b) bad++; }
    static File dir() throws IOException { return Files.createTempDirectory("grimore").toFile(); }
    interface Try { void run() throws Exception; }
    static boolean fails(Try t) throws Exception { try { t.run(); return false; } catch (IOException e) { return true; } }

    static class Plain implements FolderBackup.Shelf {
        final File d; int writes = 0; boolean shorten = false;
        Plain(File d) { this.d = d; }
        public List<Kept> list() { List<Kept> o = new ArrayList<>(); for (File f : d.listFiles()) o.add(new Kept(f.getName(), f.length(), f.getPath())); return o; }
        public void write(String n, Kept old, byte[] b) throws IOException { writes++; Files.write(new File(d, n).toPath(), shorten ? Arrays.copyOf(b, b.length / 2) : b); }
        public InputStream open(Kept k) throws IOException { return new FileInputStream(k.key); }
        public void delete(Kept k) { new File(k.key).delete(); }
        long copies() { return Arrays.stream(d.list()).filter(n -> n.endsWith(".bak")).count(); }
        long lists() { return Arrays.stream(d.list()).filter(n -> n.endsWith(".json")).count(); }
    }
    static String stamp(int n) { return String.format("2027-01-%02d-120000", n); }

    public static void main(String[] a) throws Exception {
        FolderBackup.Progress quiet = (x, y) -> { };
        Vault v = new Vault(dir());
        v.writeText("spells.json", "[{\"id\":\"caf\u00e9 \u2728\"}]");
        v.writeMedia("x.jpg", new byte[] {1, 2, 3});
        v.writeMedia("d.png", new byte[] {4, 4});

        // One backup file
        ByteArrayOutputStream zip = new ByteArrayOutputStream();
        v.exportTo(zip);
        Vault w = new Vault(dir());
        w.writeText("spells.json", "mine");
        w.writeMedia("d.png", new byte[] {9});
        w.importFrom(new ByteArrayInputStream(zip.toByteArray()));
        ok(new JSONObject(w.readIncoming()).getString("spells.json").contains("caf\u00e9 \u2728"), "backup file: text is handed over");
        ok(w.readText("spells.json").equals("mine"), "backup file: what is here is not replaced");
        ok(w.mediaFile("x.jpg").length() == 3 && w.mediaFile("d.png").length() == 1, "backup file: only missing media is added");
        w.setIncoming(null);
        for (byte[] b : new byte[][] {"junk".getBytes(), zip("data/spells.json"), zip("grimore-backup.txt", "data/../../evil", "complete.txt"), Arrays.copyOf(zip.toByteArray(), 90), Arrays.copyOf(zip.toByteArray(), new String(zip.toByteArray(), "ISO-8859-1").indexOf("complete.txt"))})
            ok(fails(() -> w.importFrom(new ByteArrayInputStream(b))) && w.readIncoming().isEmpty() && w.readText("spells.json").equals("mine"), "backup file: a bad one is refused");
        ok(fails(() -> v.readText("../x")), "a name cannot leave its folder");

        // Weekly folder
        Plain s = new Plain(dir());
        ok(FolderBackup.newest(s) == null, "folder: an empty one holds no backup");
        ok(FolderBackup.run(s, v, stamp(1), quiet) == 2 && s.copies() == 2, "folder: first run copies everything");
        ok(Arrays.stream(s.d.list()).noneMatch(n -> n.endsWith(".jpg") || n.endsWith(".png")), "folder: nothing looks like a picture to the gallery");
        s.writes = 0;
        ok(FolderBackup.run(s, v, stamp(2), quiet) == 0 && s.writes == 1, "folder: second run copies only the list");
        v.writeMedia("d.png", new byte[] {5, 5});
        ok(FolderBackup.run(s, v, stamp(3), quiet) == 1 && s.copies() == 3, "folder: a changed drawing of the same size is copied beside the old one");
        v.deleteMedia("x.jpg");
        FolderBackup.run(s, v, stamp(4), quiet);
        ok(s.copies() == 3, "folder: a deleted photo stays for now");

        Vault n = new Vault(dir());
        JSONObject list = FolderBackup.newest(s);
        FolderBackup.fetch(s, list, n, quiet);
        ok(list.getJSONObject("data").getString("spells.json").contains("caf\u00e9") && Files.readAllBytes(n.mediaFile("d.png").toPath())[0] == 5 && !n.mediaFile("x.jpg").exists(), "folder: a new phone gets the newest state back");

        Files.write(new File(s.d, "grimoire-2027-02-01-000000.json").toPath(), "{half".getBytes());
        ok(FolderBackup.newest(s).getJSONObject("data").has("spells.json"), "folder: a damaged newest list is passed over");
        for (int i = 5; i < 20; i++) FolderBackup.run(s, v, stamp(i), quiet);
        ok(s.copies() == 3 && s.lists() > 10, "folder: nothing is cleared while a list is damaged");
        new File(s.d, "grimoire-2027-02-01-000000.json").delete();
        FolderBackup.run(s, v, stamp(20), quiet);
        ok(s.copies() == 1 && s.lists() == 10, "folder: old copies go once ten lists have passed");
        for (File f : s.d.listFiles()) if (f.getName().endsWith(".bak")) Files.write(f.toPath(), new byte[] {0, 0});
        Vault m = new Vault(dir());
        FolderBackup.fetch(s, FolderBackup.newest(s), m, quiet);
        ok(!m.mediaFile("d.png").exists(), "folder: a copy damaged on the drive is not brought back as if it were good");
        Plain half = new Plain(dir());
        half.shorten = true;
        ok(fails(() -> FolderBackup.run(half, v, stamp(1), quiet)), "folder: a full drive is reported");

        // What counts as the person's own work
        Vault f = new Vault(dir());
        f.writeText("spells.json", "[{\"starter\":true,\"created\":5,\"updated\":5}]");
        f.writeText("settings.json", "{\"theme\":\"red\"}");
        ok(!f.hasOwnWork(), "an untouched grimoire is not backed up by itself");
        f.writeText("spells.json", "[{\"starter\":true,\"created\":5,\"updated\":6}]");
        ok(f.hasOwnWork(), "an edited starter entry is worth backing up");
        System.exit(bad);
    }

    static byte[] zip(String... names) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        try (ZipOutputStream z = new ZipOutputStream(o)) { for (String n : names) { z.putNextEntry(new ZipEntry(n)); z.write(1); z.closeEntry(); } }
        return o.toByteArray();
    }
}
