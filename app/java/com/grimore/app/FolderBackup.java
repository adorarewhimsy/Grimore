package com.grimore.app;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.zip.CRC32;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * The weekly copy, made the same way as Video a Day's. Only files that are not in the folder yet are copied.
 * The last ten lists of entries are kept, and a photo, drawing or recording stays until none of them mention it,
 * so deleting something by accident cannot wipe the copy straight away.
 *
 * Copies are named "photo.jpg.1a2b3c4d.bak". The ending keeps them out of the gallery, and the number comes from the
 * contents, so a drawing that was changed is kept beside its older version rather than over it.
 */
final class FolderBackup {
    static final int LISTS = 10;
    private static final String LIST = "grimoire-[0-9-]+\\.json";
    private static final String COPY = "[A-Za-z0-9_-][A-Za-z0-9._-]*\\.[0-9a-f]{8}\\.bak";

    /** One file in the folder. */
    static final class Kept {
        final String name, key;
        final long size;
        Kept(String name, long size, String key) { this.name = name; this.size = size; this.key = key; }
    }

    /** Where the copy goes. The real one is a folder picked on the phone, and the checks use a plain folder. */
    interface Shelf {
        List<Kept> list() throws IOException;
        void write(String name, Kept old, byte[] bytes) throws IOException;
        InputStream open(Kept k) throws IOException;
        void delete(Kept k) throws IOException;
    }

    interface Progress { void at(int done, int of); }

    private FolderBackup() {}

    /** Returns how many files were copied. `stamp` names the new list, as yyyy-MM-dd-HHmmss. */
    static int run(Shelf shelf, Vault vault, String stamp, Progress progress) throws IOException {
        try {
            JSONObject list = vault.allText(), media = new JSONObject();
            Map<String, Kept> there = byName(shelf.list());
            Map<String, Long> written = new HashMap<>();
            List<File> files = vault.mediaFiles();
            int n = 0;
            for (File f : files) {
                if (Thread.interrupted()) throw new IOException("Stopped");
                progress.at(n++, files.size());
                byte[] bytes;
                try { bytes = Files.readAllBytes(f.toPath()); } catch (IOException gone) { continue; } // deleted since the list was made
                CRC32 crc = new CRC32();
                crc.update(bytes);
                String copy = f.getName() + "." + String.format("%08x", crc.getValue()) + ".bak";
                Kept old = there.get(copy);
                if (old == null || old.size != bytes.length) {
                    shelf.write(copy, old, bytes);
                    written.put(copy, (long) bytes.length);
                }
                media.put(f.getName(), copy);
            }
            Kept clash = there.get("grimoire-" + stamp + ".json");
            byte[] text = new JSONObject().put("grimore", 1).put("data", list).put("media", media).toString().getBytes(StandardCharsets.UTF_8);
            shelf.write("grimoire-" + stamp + ".json", clash, text);
            written.put("grimoire-" + stamp + ".json", (long) text.length);

            List<Kept> after = shelf.list();
            Map<String, Kept> names = byName(after);
            for (Map.Entry<String, Long> w : written.entrySet()) {
                Kept k = names.get(w.getKey());
                if (k == null || k.size != w.getValue()) throw new IOException(w.getKey() + " is incomplete");
            }
            tidy(shelf, after);
            return written.size() - 1;
        } catch (JSONException e) {
            throw new IOException(e);
        }
    }

    /** Clears out old lists and the copies only they used. When any list cannot be read, everything is kept. */
    private static void tidy(Shelf shelf, List<Kept> all) throws IOException {
        List<Kept> lists = lists(all);
        Set<String> used = new HashSet<>();
        for (Kept k : lists.subList(0, Math.min(LISTS, lists.size()))) {
            JSONObject media;
            try { media = read(shelf, k).getJSONObject("media"); } catch (IOException | JSONException e) { return; }
            for (Iterator<String> i = media.keys(); i.hasNext(); ) used.add(media.optString(i.next()));
        }
        for (Kept k : all) if (k.name.matches(COPY) && !used.contains(k.name)) shelf.delete(k);
        for (Kept k : lists.subList(Math.min(LISTS, lists.size()), lists.size())) shelf.delete(k);
    }

    /** The newest list that can be read, or null when the folder holds no backup. */
    static JSONObject newest(Shelf shelf) throws IOException {
        for (Kept k : lists(shelf.list())) {
            try {
                JSONObject o = read(shelf, k);
                o.getJSONObject("data");
                o.getJSONObject("media");
                return o;
            } catch (IOException | JSONException e) { /* try the one before it */ }
        }
        return null;
    }

    /** Copies back the photos, drawings and recordings that this phone does not have. */
    static void fetch(Shelf shelf, JSONObject list, Vault vault, Progress progress) throws IOException {
        Map<String, Kept> there = byName(shelf.list());
        JSONObject media = list.optJSONObject("media");
        List<String> want = new ArrayList<>();
        for (Iterator<String> i = media.keys(); i.hasNext(); ) {
            String name = i.next();
            if (!vault.mediaFile(name).exists() && there.containsKey(media.optString(name))) want.add(name);
        }
        int n = 0;
        for (String name : want) {
            progress.at(n++, want.size());
            byte[] bytes = bytes(shelf, there.get(media.optString(name)));
            CRC32 crc = new CRC32();
            crc.update(bytes);
            // A copy that was damaged on the drive is left out, and the entry it belongs to is reported as missing.
            if (media.optString(name).equals(name + "." + String.format("%08x", crc.getValue()) + ".bak")) vault.writeMedia(name, bytes);
        }
    }

    private static List<Kept> lists(List<Kept> all) {
        List<Kept> out = new ArrayList<>();
        for (Kept k : all) if (k.name.matches(LIST)) out.add(k);
        Collections.sort(out, (a, b) -> b.name.compareTo(a.name));
        return out;
    }

    private static Map<String, Kept> byName(List<Kept> all) {
        Map<String, Kept> m = new HashMap<>();
        for (Kept k : all) m.put(k.name, k);
        return m;
    }

    private static JSONObject read(Shelf s, Kept k) throws IOException, JSONException {
        return new JSONObject(new String(bytes(s, k), StandardCharsets.UTF_8));
    }

    private static byte[] bytes(Shelf s, Kept k) throws IOException {
        try (InputStream in = s.open(k)) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[1 << 16];
            for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
            return o.toByteArray();
        }
    }
}
