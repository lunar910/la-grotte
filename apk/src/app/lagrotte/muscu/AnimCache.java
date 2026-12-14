package app.lagrotte.muscu;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * v2.13 : animations des exos (ExerciseDB, © Gym visual) gardées dans le cache de l'appli après leur 1er affichage,
 * pour les voir à la salle sans réseau. Seules les adresses static.exercisedb.dev/media/&lt;id&gt;.gif passent, et seulement des GIF.
 */
final class AnimCache {
    static final Pattern URL_RX = Pattern.compile("^https://static\\.exercisedb\\.dev/media/([A-Za-z0-9]{5,16})\\.gif$");
    private static final Pattern ID_RX = Pattern.compile("^[A-Za-z0-9]{5,16}$");
    /** Taille maxi d'une animation. */
    static final int MAX = 3 * 1024 * 1024;

    private AnimCache() {
    }

    /** L'id ExerciseDB d'une adresse d'animation, ou null si ce n'en est pas une. */
    static String idOf(String url) {
        if (url == null) return null;
        Matcher m = URL_RX.matcher(url);
        return m.matches() ? m.group(1) : null;
    }

    /** Début d'un fichier GIF (« GIF87a » ou « GIF89a »). */
    static boolean isGif(byte[] b, int n) {
        return b != null && n >= 6 && b[0] == 'G' && b[1] == 'I' && b[2] == 'F' && b[3] == '8' && (b[4] == '7' || b[4] == '9') && b[5] == 'a';
    }

    /** Lit tout le flux (et le ferme) ; null s'il dépasse max octets. */
    static byte[] readAll(InputStream in, int max) throws IOException {
        int total = 0;
        try {
            ByteArrayOutputStream out = new ByteArrayOutputStream(160 * 1024);
            byte[] buf = new byte[16 * 1024];
            int n;
            while ((n = in.read(buf)) > 0) {
                total += n;
                if (total > max) return null;
                out.write(buf, 0, n);
            }
            return out.toByteArray();
        } finally {
            in.close();
        }
    }

    /**
     * L'animation `id` : depuis le cache (dossier `dir`) si elle y est, sinon téléchargée depuis `src` puis rangée.
     * null si l'adresse est refusée, sans réseau ou si ce n'est pas un GIF.
     */
    static byte[] get(File dir, String id, String src, String ua, int connectMs, int readMs) {
        if (id == null || !ID_RX.matcher(id).matches() || dir == null || src == null) return null;
        File f = new File(dir, id + ".gif");
        if (f.isFile() && f.length() >= 6 && f.length() <= MAX) {
            try {
                byte[] b = readAll(new FileInputStream(f), MAX);
                if (b != null && isGif(b, b.length)) return b;
            } catch (IOException e) {
                // fichier abîmé : on le retélécharge
            }
        }
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(src).openConnection();
            c.setConnectTimeout(connectMs);
            c.setReadTimeout(readMs);
            c.setInstanceFollowRedirects(true);
            if (ua != null) c.setRequestProperty("User-Agent", ua);
            if (c.getResponseCode() != 200) return null;
            byte[] b = readAll(c.getInputStream(), MAX);
            if (b == null || !isGif(b, b.length)) return null;
            if (dir.isDirectory() || dir.mkdirs()) {
                // écrit à côté puis renomme : jamais de fichier à moitié écrit dans le cache
                File tmp = new File(dir, id + "." + Thread.currentThread().getId() + ".tmp");
                FileOutputStream out = new FileOutputStream(tmp);
                try {
                    out.write(b);
                } finally {
                    out.close();
                }
                if (!tmp.renameTo(f)) {
                    f.delete();
                    if (!tmp.renameTo(f)) tmp.delete();
                }
            }
            return b;
        } catch (Exception e) {
            return null;
        } finally {
            if (c != null) c.disconnect();
        }
    }
}
