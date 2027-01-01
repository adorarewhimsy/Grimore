package com.grimore.app;

import android.content.ContentResolver;
import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.provider.DocumentsContract.Document;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;

/** A "Grimore backup" folder inside the folder that was picked in the phone's file picker. */
final class TreeShelf implements FolderBackup.Shelf {
    static final String NAME = "Grimore backup";
    private final ContentResolver r;
    private final Uri tree;
    private String home;

    TreeShelf(Context c, Uri tree) {
        r = c.getContentResolver();
        this.tree = tree;
    }

    private Uri doc(String id) { return DocumentsContract.buildDocumentUriUsingTree(tree, id); }

    /** Each row is id, name, size, kind. The phone reports a missing folder in several ways, so all become one. */
    private List<String[]> children(String id) throws IOException {
        List<String[]> out = new ArrayList<>();
        String[] want = {Document.COLUMN_DOCUMENT_ID, Document.COLUMN_DISPLAY_NAME, Document.COLUMN_SIZE, Document.COLUMN_MIME_TYPE};
        try (Cursor q = r.query(DocumentsContract.buildChildDocumentsUriUsingTree(tree, id), want, null, null, null)) {
            if (q == null) throw new IOException("The folder is gone");
            while (q.moveToNext()) out.add(new String[] {q.getString(0), q.getString(1), q.isNull(2) ? "-1" : q.getString(2), q.getString(3)});
        } catch (RuntimeException e) {
            throw new IOException("The folder is gone", e);
        }
        return out;
    }

    private String home() throws IOException {
        if (home != null) return home;
        String root = DocumentsContract.getTreeDocumentId(tree), found = null;
        for (String[] k : children(root)) {
            if (k[1] == null) continue;
            if (k[1].startsWith("grimoire-") && k[1].endsWith(".json")) return home = root; // picked the backup folder itself
            if (k[1].equals(NAME) && Document.MIME_TYPE_DIR.equals(k[3])) found = k[0];
        }
        if (found == null) {
            try {
                Uri made = DocumentsContract.createDocument(r, doc(root), Document.MIME_TYPE_DIR, NAME);
                if (made == null) throw new IOException("The folder could not be made");
                found = DocumentsContract.getDocumentId(made);
            } catch (RuntimeException e) { throw new IOException("The folder could not be made", e); }
        }
        return home = found;
    }

    @Override public List<FolderBackup.Kept> list() throws IOException {
        List<FolderBackup.Kept> out = new ArrayList<>();
        for (String[] k : children(home())) {
            if (k[1] != null && !Document.MIME_TYPE_DIR.equals(k[3])) out.add(new FolderBackup.Kept(k[1], Long.parseLong(k[2]), k[0]));
        }
        return out;
    }

    @Override public void write(String name, FolderBackup.Kept old, byte[] bytes) throws IOException {
        try {
            Uri u = old != null ? doc(old.key) : DocumentsContract.createDocument(r, doc(home()), name.endsWith(".json") ? "application/json" : "application/octet-stream", name);
            if (u == null) throw new IOException("Could not create " + name);
            try (OutputStream o = r.openOutputStream(u, "wt")) {
                if (o == null) throw new IOException("Could not open " + name);
                o.write(bytes);
            }
        } catch (RuntimeException e) { throw new IOException("Could not write " + name, e); }
    }

    @Override public InputStream open(FolderBackup.Kept k) throws IOException {
        try {
            InputStream in = r.openInputStream(doc(k.key));
            if (in == null) throw new IOException("Could not read " + k.name);
            return in;
        } catch (RuntimeException e) { throw new IOException("Could not read " + k.name, e); }
    }

    @Override public void delete(FolderBackup.Kept k) throws IOException {
        try { DocumentsContract.deleteDocument(r, doc(k.key)); }
        catch (RuntimeException e) { throw new IOException("Could not delete " + k.name, e); }
    }
}
