package app.lagrotte.muscu;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;

/**
 * v2.0 : photo du plat. L'appareil photo écrit dans un fichier du cache de l'appli (plat.jpg), que la page reçoit
 * ensuite comme une photo choisie. Rien d'autre n'est partagé.
 */
public class PhotoProvider extends ContentProvider {
    static final Uri URI = Uri.parse("content://app.lagrotte.muscu.photo/plat.jpg");

    static File file(Context c) {
        return new File(c.getCacheDir(), "plat.jpg");
    }

    @Override
    public boolean onCreate() {
        return true;
    }

    @Override
    public String getType(Uri uri) {
        return "image/jpeg";
    }

    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        return ParcelFileDescriptor.open(file(getContext()), ParcelFileDescriptor.parseMode(mode));
    }

    @Override
    public Cursor query(Uri uri, String[] cols, String sel, String[] args, String sort) {
        String[] names = cols != null ? cols : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        Object[] row = new Object[names.length];
        for (int i = 0; i < names.length; i++) {
            if (OpenableColumns.DISPLAY_NAME.equals(names[i])) row[i] = "plat.jpg";
            else if (OpenableColumns.SIZE.equals(names[i])) row[i] = file(getContext()).length();
            else row[i] = null;
        }
        MatrixCursor c = new MatrixCursor(names, 1);
        c.addRow(row);
        return c;
    }

    @Override
    public Uri insert(Uri uri, ContentValues values) {
        return null;
    }

    @Override
    public int delete(Uri uri, String sel, String[] args) {
        return 0;
    }

    @Override
    public int update(Uri uri, ContentValues values, String sel, String[] args) {
        return 0;
    }
}
