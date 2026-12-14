package app.lagrotte.muscu;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.UnsupportedEncodingException;
import java.net.ConnectException;
import java.net.HttpURLConnection;
import java.net.SocketTimeoutException;
import java.net.URL;
import java.net.URLEncoder;
import java.net.UnknownHostException;

import javax.net.ssl.SSLException;

/**
 * Requêtes faites par l'appli plutôt que par la page : carte « Autour de moi » (serveurs Overpass d'OpenStreetMap)
 * et Open Food Facts (code-barres, recherche par nom). Chaque réponse : {code HTTP (0 sans réponse), texte}.
 */
final class Net {
    /** Champs demandés à Open Food Facts : nom, marque, portions et valeurs nutritives. */
    private static final String OFF_FIELDS = "code,product_name,product_name_fr,brands,quantity,serving_size,serving_quantity,nutriments";
    private final String[] urls;
    private final String agent;
    private final int connectMs;
    private final int readMs;
    /** Dernier serveur qui a répondu : essayé en premier la fois suivante. */
    private volatile int ok;

    Net(String[] urls, String agent, int connectMs, int readMs) {
        this.urls = urls;
        this.agent = agent;
        this.connectMs = connectMs;
        this.readMs = readMs;
    }

    /** Fiche produit d'un code-barres (8 à 14 chiffres) ; null si le code est refusé. */
    static String offUrl(String code) {
        if (code == null || code.length() < 8 || code.length() > 14) return null;
        for (int i = 0; i < code.length(); i++) {
            char ch = code.charAt(i);
            if (ch < '0' || ch > '9') return null;
        }
        return "https://world.openfoodfacts.org/api/v2/product/" + code + ".json?fields=" + OFF_FIELDS;
    }

    /** v2.4 : recherche par nom (2 à 60 caractères) ; null si refusée. */
    static String offSearchUrl(String q) {
        if (q == null) return null;
        String t = q.replaceAll("[\\s\\p{Cntrl}]+", " ").trim();
        if (t.length() < 2 || t.length() > 60) return null;
        try {
            return "https://fr.openfoodfacts.org/cgi/search.pl?search_terms=" + URLEncoder.encode(t, "UTF-8")
                    + "&search_simple=1&action=process&json=1&page_size=24&fields=" + OFF_FIELDS;
        } catch (UnsupportedEncodingException e) {
            return null;
        }
    }

    String[] get(String url) {
        return get(url, readMs);
    }

    String[] get(String url, int readTimeout) {
        String body = "";
        HttpURLConnection c = null;
        int code = 0;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(connectMs);
            c.setReadTimeout(readTimeout);
            c.setRequestProperty("User-Agent", agent);
            c.setRequestProperty("Accept", "application/json");
            code = c.getResponseCode();
            body = text(c, code);
        } catch (Throwable t) {
            code = 0;
            body = String.valueOf(t.getMessage());
        } finally {
            if (c != null) c.disconnect();
        }
        return new String[]{String.valueOf(code), body};
    }

    /**
     * Requête Overpass (POST), serveur par serveur, en commençant par le dernier qui a répondu.
     * Rend {code, texte, raisons} : raisons vide si un serveur a répondu, sinon « serveur : raison » pour chacun (v2.7).
     */
    String[] overpass(String query) {
        String body = "";
        int code = 0;
        StringBuilder why = new StringBuilder();
        boolean done = false;
        try {
            byte[] data = ("data=" + URLEncoder.encode(query, "UTF-8")).getBytes("UTF-8");
            int start = ok;
            for (int k = 0; k < urls.length && !done; k++) {
                int i = (start + k) % urls.length;
                HttpURLConnection c = null;
                boolean connected = false;
                try {
                    c = (HttpURLConnection) new URL(urls[i]).openConnection();
                    c.setConnectTimeout(connectMs);
                    c.setReadTimeout(readMs);
                    c.setRequestMethod("POST");
                    c.setDoOutput(true);
                    c.setRequestProperty("Content-Type", "application/x-www-form-urlencoded");
                    c.setRequestProperty("User-Agent", agent);
                    c.setRequestProperty("Accept", "application/json");
                    c.connect(); // v2.8 : à part, pour distinguer « connexion trop longue » et « réponse trop longue »
                    connected = true;
                    OutputStream os = c.getOutputStream();
                    os.write(data);
                    os.close();
                    code = c.getResponseCode();
                    body = text(c, code);
                    done = code == 200 && body.trim().startsWith("{") && !body.contains("runtime error");
                    if (done) ok = i;
                    else why.append(why.length() > 0 ? " · " : "").append(host(urls[i])).append(" : ")
                            .append(code != 200 ? "erreur " + code : body.trim().startsWith("{") ? "serveur débordé" : "réponse illisible");
                } catch (Throwable t) {
                    code = 0;
                    body = String.valueOf(t.getMessage());
                    why.append(why.length() > 0 ? " · " : "").append(host(urls[i])).append(" : ").append(reason(t, connected));
                } finally {
                    if (c != null) c.disconnect();
                }
            }
        } catch (Throwable t) {
            code = 0;
            body = String.valueOf(t.getMessage());
            why.append(why.length() > 0 ? " · " : "").append(reason(t));
        }
        return new String[]{String.valueOf(code), body, done ? "" : why.toString()};
    }

    /** La raison d'un échec, en clair. */
    static String reason(Throwable e) {
        return e instanceof SocketTimeoutException ? "délai dépassé" : reason(e, true);
    }

    static String reason(Throwable e, boolean connected) {
        if (e instanceof SocketTimeoutException) return connected ? "réponse trop longue" : "connexion trop longue";
        if (e instanceof UnknownHostException) return "adresse introuvable";
        if (e instanceof ConnectException) return "connexion refusée";
        if (e instanceof SSLException) return "erreur de sécurité (TLS)";
        return e.getClass().getSimpleName();
    }

    private static String host(String url) {
        try {
            return new URL(url).getHost();
        } catch (Throwable t) {
            return "?";
        }
    }

    private static String text(HttpURLConnection c, int code) throws IOException {
        InputStream in = code >= 400 ? c.getErrorStream() : c.getInputStream();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        if (in != null) {
            byte[] buf = new byte[8192];
            int n;
            while (out.size() < 3000000 && (n = in.read(buf)) > 0) out.write(buf, 0, n);
            in.close();
        }
        return out.toString("UTF-8");
    }
}
