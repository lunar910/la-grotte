package app.lagrotte.muscu;

import android.app.Activity;
import android.app.NotificationManager;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.Vibrator;
import android.provider.MediaStore;
import android.provider.Settings;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * L'appli : une WebView qui affiche la page de La Grotte (assets/index.html, faite par build.py) et un pont JS
 * « GrotteAndroid » pour ce qu'une page seule ne sait pas faire (notifications, montre, pas, photo, carte, réseau…).
 * Les données restent dans la WebView (stockage local), sur le téléphone.
 */
public class MainActivity extends Activity {
    private static final String HOME = "file:///android_asset/index.html";
    private static final int PICK_PHOTO = 41;
    private static final int REQ_STEPS = 42;
    private static final int REQ_NOTIF = 43;
    private static final int TAKE_PHOTO = 44;
    private static final int REQ_GEO = 45;
    private static final String FINE = "android.permission.ACCESS_FINE_LOCATION";
    private static final String COARSE = "android.permission.ACCESS_COARSE_LOCATION";
    /** Identité envoyée aux serveurs (carte, animations, Open Food Facts) : à changer à chaque version. */
    private static final String UA = "LaGrotte/2.15 (appli perso Android; app.lagrotte.muscu)";
    /** Adresse de contact demandée par Open Food Facts : remplacer @@CONTACT@@ par la sienne pour être identifié chez eux. */
    private static final String CONTACT = "@@CONTACT@@";
    /** Serveurs Overpass (OpenStreetMap) pour « Autour de moi ». */
    private static final String[] MAPS = {"https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter"};
    private boolean showPrivacy;
    private WebView web;
    private ValueCallback<Uri[]> fileCb;
    private final Net net = new Net(MAPS, UA, 8000, 25000);
    private final Net offNet = new Net(new String[0], CONTACT.startsWith("@@") ? UA : "LaGrotte/2.15 (" + CONTACT + ")", 6000, 14000);

    // « Autour de moi » (v2.1) : une position à la demande, jamais gardée ; la page l'arrondit à ~100 m avant tout envoi.
    private final Handler geoHandler = new Handler(Looper.getMainLooper());
    private String geoId;
    private boolean geoOn;
    private boolean geoFirst;
    private Location geoBest;
    private Location geoLast;
    private final Runnable geoTimeout = new Runnable() {
        @Override
        public void run() {
            geoFinish();
        }
    };
    private final LocationListener geoListener = new LocationListener() {
        @Override
        public void onLocationChanged(Location l) {
            if (l == null || !geoOn) return;
            if (geoBest == null || acc(l) <= acc(geoBest)) geoBest = l;
            if (acc(l) <= 60f) {
                geoFinish(); // assez précis
                return;
            }
            if (!geoFirst && acc(l) <= 300f) {
                // une 1re position utilisable : on n'attend plus que 4 s pour mieux
                geoFirst = true;
                geoHandler.removeCallbacks(geoTimeout);
                geoHandler.postDelayed(geoTimeout, 4000);
            }
        }

        @Override
        public void onStatusChanged(String provider, int status, Bundle extras) {
        }

        @Override
        public void onProviderEnabled(String provider) {
        }

        @Override
        public void onProviderDisabled(String provider) {
        }
    };

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        showPrivacy = getIntent() != null && "android.intent.action.VIEW_PERMISSION_USAGE".equals(getIntent().getAction());
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 21) {
            w.setStatusBarColor(0xFF0D0F12);
            w.setNavigationBarColor(0xFF0D0F12);
        }
        web = new WebView(this);
        web.setBackgroundColor(0xFF0D0F12);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Bridge(), "GrotteAndroid");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                if (!showPrivacy) return;
                showPrivacy = false;
                js("window.__privacy&&window.__privacy()");
            }

            /** v2.13 : les animations des exos passent par le cache de l'appli (vues à la salle sans réseau). */
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                try {
                    String url = req == null || req.getUrl() == null ? null : req.getUrl().toString();
                    String id = AnimCache.idOf(url);
                    if (id == null || !"GET".equalsIgnoreCase(req.getMethod())) return null;
                    byte[] gif = AnimCache.get(new File(getCacheDir(), "anim"), id, url, UA, 8000, 20000);
                    if (gif == null) return null;
                    Map<String, String> h = new HashMap<>();
                    h.put("Access-Control-Allow-Origin", "*");
                    h.put("Cache-Control", "max-age=604800");
                    return new WebResourceResponse("image/gif", null, 200, "OK", h, new ByteArrayInputStream(gif));
                } catch (Throwable t) {
                    return null; // la page affiche le dessin à la place
                }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                if (url.startsWith("file:///android_asset/")) return false;
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                } catch (Exception e) {
                    // aucun navigateur
                }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                if (params != null && params.isCaptureEnabled()) {
                    // v2.0, photo du plat : l'appareil photo écrit dans le fichier de PhotoProvider
                    try {
                        File f = PhotoProvider.file(MainActivity.this);
                        if (f.exists()) f.delete();
                        Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                        i.putExtra(MediaStore.EXTRA_OUTPUT, PhotoProvider.URI);
                        i.setClipData(ClipData.newRawUri("photo", PhotoProvider.URI));
                        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                        startActivityForResult(i, TAKE_PHOTO);
                        return true;
                    } catch (Exception e) {
                        // pas d'appareil photo : on propose la galerie
                    }
                }
                try {
                    Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("image/*");
                    startActivityForResult(Intent.createChooser(i, "Choisir une photo"), PICK_PHOTO);
                } catch (Exception e) {
                    fileCb = null;
                    return false;
                }
                return true;
            }
        });
        setContentView(web);
        if (state != null && web.restoreState(state) != null) return;
        web.loadUrl(HOME);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        js("window.__restResume&&window.__restResume()");
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        geoStop();
        super.onDestroy();
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if ((req != PICK_PHOTO && req != TAKE_PHOTO) || fileCb == null) return;
        Uri[] out = null;
        if (req == TAKE_PHOTO) {
            File f = PhotoProvider.file(this);
            if (res == RESULT_OK && f.exists() && f.length() > 0) out = new Uri[]{PhotoProvider.URI};
        } else if (res == RESULT_OK && data != null && data.getData() != null) {
            out = new Uri[]{data.getData()};
        }
        fileCb.onReceiveValue(out);
        fileCb = null;
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] perms, int[] res) {
        super.onRequestPermissionsResult(req, perms, res);
        if (req == REQ_GEO) {
            boolean any = false;
            if (res != null) for (int r : res) if (r == PackageManager.PERMISSION_GRANTED) any = true;
            if (any) {
                geoStart();
            } else {
                String id = geoId;
                geoId = null;
                if (id != null) geoSend(id, null, "refus");
            }
            return;
        }
        boolean ok = res != null && res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED;
        if (req == REQ_NOTIF) {
            js("window.__notifPerm&&window.__notifPerm(" + ok + ")");
            return;
        }
        if (req != REQ_STEPS) return;
        js("window.__stepsPerm&&window.__stepsPerm(" + ok + ")");
    }

    private void js(final String code) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    web.evaluateJavascript(code, null);
                } catch (Throwable t) {
                    // page pas prête
                }
            }
        });
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(window.__back && window.__back()) ? 'oui' : 'non'", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String v) {
                if (v != null && v.indexOf("oui") >= 0) return;
                finish();
            }
        });
    }

    /** Précision d'une position en mètres (9999 si inconnue). */
    private static float acc(Location l) {
        return l.hasAccuracy() ? l.getAccuracy() : 9999f;
    }

    /**
     * Cherche la position : la dernière connue si elle a moins de 2 min et une précision de 100 m ou mieux,
     * sinon écoute les fournisseurs (réseau, GPS) jusqu'à 12 s.
     */
    private void geoStart() {
        String id = geoId;
        if (id == null) return;
        try {
            LocationManager lm = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
            List<String> on = lm.getProviders(true);
            long now = System.currentTimeMillis();
            Location last = null;
            for (String p : on) {
                try {
                    Location l = lm.getLastKnownLocation(p);
                    if (l != null && (last == null || l.getTime() > last.getTime())) last = l;
                } catch (SecurityException e) {
                    // fournisseur refusé
                }
            }
            if (last != null && now - last.getTime() < 120000 && acc(last) <= 100f) {
                geoId = null;
                geoSend(id, last, "");
                return;
            }
            boolean any = false, refused = false;
            for (String p : new String[]{"fused", LocationManager.NETWORK_PROVIDER, LocationManager.GPS_PROVIDER}) {
                if (!on.contains(p)) continue;
                try {
                    lm.requestLocationUpdates(p, 0, 0, geoListener, Looper.getMainLooper());
                    any = true;
                } catch (SecurityException e) {
                    refused = true;
                } catch (IllegalArgumentException e) {
                    // fournisseur absent
                }
            }
            if (!any) {
                geoStop();
                geoId = null;
                geoSend(id, null, refused ? "refus" : "coupee");
                return;
            }
            geoOn = true;
            geoFirst = false;
            geoBest = null;
            geoLast = last != null && now - last.getTime() < 600000 ? last : null;
            geoHandler.removeCallbacks(geoTimeout);
            geoHandler.postDelayed(geoTimeout, 12000);
        } catch (SecurityException e) {
            geoStop();
            geoId = null;
            geoSend(id, null, "refus");
        } catch (Throwable t) {
            geoStop();
            geoId = null;
            geoSend(id, null, "rien");
        }
    }

    /** Fin de la recherche : la meilleure position reçue, sinon la dernière connue (moins de 10 min), sinon « rien ». */
    private void geoFinish() {
        if (!geoOn) return;
        String id = geoId;
        Location l = geoBest != null ? geoBest : geoLast;
        geoStop();
        geoId = null;
        if (id != null) geoSend(id, l, l == null ? "rien" : "");
    }

    private void geoStop() {
        geoOn = false;
        geoBest = null;
        geoLast = null;
        geoHandler.removeCallbacks(geoTimeout);
        try {
            LocationManager lm = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
            if (lm != null) lm.removeUpdates(geoListener);
        } catch (Throwable t) {
            // rien à arrêter
        }
    }

    /** Réponse à la page : window.__geo(id, lat, lon, précision, erreur). */
    private void geoSend(String id, Location l, String err) {
        String pos = l == null ? "0,0,0" : l.getLatitude() + "," + l.getLongitude() + "," + (l.hasAccuracy() ? l.getAccuracy() : 0f);
        js("window.__geo&&window.__geo(" + JSONObject.quote(id) + "," + pos + "," + JSONObject.quote(err) + ")");
    }

    /** Ce que la page peut demander à l'appli (window.GrotteAndroid). */
    class Bridge {
        @JavascriptInterface
        public void copy(final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                    if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("La Grotte", text));
                }
            });
        }

        @JavascriptInterface
        public void share(final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        Intent i = new Intent(Intent.ACTION_SEND);
                        i.setType("text/plain");
                        i.putExtra(Intent.EXTRA_TEXT, text);
                        startActivity(Intent.createChooser(i, "Partager la séance"));
                    } catch (Exception e) {
                        // aucune appli de partage
                    }
                }
            });
        }

        /** Écran allumé pendant une séance (lâché pendant le repos si la montre doit vibrer, v2.9). */
        @JavascriptInterface
        public void keepAwake(final boolean on) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            });
        }

        /** État de la lecture des pas : version d'Android, Santé Connect présent, accès accordé. */
        @JavascriptInterface
        public String stepsStatus() {
            boolean hc = false, granted = false;
            try {
                if (Build.VERSION.SDK_INT >= 34) {
                    hc = StepsHC.available(MainActivity.this);
                    granted = hc && checkSelfPermission(StepsHC.PERM) == PackageManager.PERMISSION_GRANTED;
                }
            } catch (Throwable t) {
                // on répond « indisponible »
            }
            return "{\"sdk\":" + Build.VERSION.SDK_INT + ",\"hc\":" + hc + ",\"granted\":" + granted + "}";
        }

        @JavascriptInterface
        public void stepsRequest(int unused) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        if (Build.VERSION.SDK_INT >= 34 && StepsHC.available(MainActivity.this)) {
                            requestPermissions(new String[]{StepsHC.PERM}, REQ_STEPS);
                            return;
                        }
                    } catch (Throwable t) {
                        // on répond « refusé »
                    }
                    js("window.__stepsPerm&&window.__stepsPerm(false)");
                }
            });
        }

        @JavascriptInterface
        public void stepsFetch(final int days) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (Build.VERSION.SDK_INT < 34) {
                        js("window.__stepsErr&&window.__stepsErr('version')");
                        return;
                    }
                    StepsHC.fetch(MainActivity.this, Math.max(1, Math.min(30, days)), new StepsHC.Done() {
                        @Override
                        public void done(String json, String err) {
                            if (json != null) js("window.__stepsData&&window.__stepsData(" + json + ")");
                            else js("window.__stepsErr&&window.__stepsErr('" + String.valueOf(err).replaceAll("[^A-Za-z0-9]", "") + "')");
                        }
                    });
                }
            });
        }

        @JavascriptInterface
        public void stepsOpen(int unused) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (Build.VERSION.SDK_INT >= 34) StepsHC.openSettings(MainActivity.this);
                }
            });
        }

        /** Les notifications peuvent-elles s'afficher ? (autorisation Android 13+ et réglage du téléphone) */
        @JavascriptInterface
        public String remindStatus() {
            boolean granted = true;
            try {
                if (Build.VERSION.SDK_INT >= 33) granted = checkSelfPermission(Remind.PERM) == PackageManager.PERMISSION_GRANTED;
                NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                if (granted && Build.VERSION.SDK_INT >= 24 && nm != null) granted = nm.areNotificationsEnabled();
            } catch (Throwable t) {
                // on répond « autorisé »
            }
            return "{\"sdk\":" + Build.VERSION.SDK_INT + ",\"granted\":" + granted + "}";
        }

        /** Réglage du rappel : {"on":bool,"h":0-23,"m":0-59,"days":[7 libellés, "" = repos],"ask":bool}. */
        @JavascriptInterface
        public void remindSet(final String json) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        JSONObject o = new JSONObject(json);
                        boolean on = o.optBoolean("on", false);
                        JSONArray d = o.optJSONArray("days");
                        StringBuilder sb = new StringBuilder();
                        for (int i = 0; i < 7; i++) {
                            if (i > 0) sb.append('|');
                            if (d != null && i < d.length()) sb.append(d.optString(i, "").replace("|", " "));
                        }
                        getSharedPreferences(Remind.PREFS, 0).edit()
                                .putBoolean("on", on)
                                .putInt("h", Math.max(0, Math.min(23, o.optInt("h", 18))))
                                .putInt("m", Math.max(0, Math.min(59, o.optInt("m", 0))))
                                .putString("days", sb.toString())
                                .apply();
                        Remind.schedule(MainActivity.this);
                        if (on && o.optBoolean("ask", false) && Build.VERSION.SDK_INT >= 33
                                && checkSelfPermission(Remind.PERM) != PackageManager.PERMISSION_GRANTED) {
                            requestPermissions(new String[]{Remind.PERM}, REQ_NOTIF);
                        }
                    } catch (Throwable t) {
                        // réglage illisible : on ne touche à rien
                    }
                }
            });
        }

        /** La séance du jour est finie : pas de rappel aujourd'hui, et on retire celui qui serait affiché. */
        @JavascriptInterface
        public void remindDone(final String ymd) {
            try {
                getSharedPreferences(Remind.PREFS, 0).edit().putString("done", String.valueOf(ymd)).apply();
                NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                if (nm != null) nm.cancel(Remind.NOTIF_ID);
            } catch (Throwable t) {
                // sans gravité
            }
        }

        /** Affiche tout de suite une notification d'essai (demande l'autorisation si elle manque). */
        @JavascriptInterface
        public void remindTest(int unused) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Remind.PERM) != PackageManager.PERMISSION_GRANTED) {
                            requestPermissions(new String[]{Remind.PERM}, REQ_NOTIF);
                            return;
                        }
                    } catch (Throwable t) {
                        // on tente quand même
                    }
                    boolean ok = Remind.show(MainActivity.this, "Test du rappel", "Si tu lis ça, les rappels marchent.");
                    js("window.__notifTest&&window.__notifTest(" + ok + ")");
                }
            });
        }

        @JavascriptInterface
        public void vibrate(int unused) {
            try {
                Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
                if (v != null && v.hasVibrator()) v.vibrate(new long[]{0, 180, 90, 180}, -1);
            } catch (Exception e) {
                // pas de vibreur
            }
        }

        /**
         * v2.0, photo du plat : appel à l'API Gemini avec la clé de l'utilisateur (gardée sur le téléphone), seulement vers
         * generativelanguage.googleapis.com. json : {id, url, key, body}. Réponse : window.__ai(id, code HTTP, texte).
         */
        @JavascriptInterface
        public void aiAsk(final String json) {
            new Thread(new Runnable() {
                @Override
                public void run() {
                    String id = "";
                    String text = "";
                    HttpURLConnection c = null;
                    int code = 0;
                    try {
                        JSONObject o = new JSONObject(json);
                        id = o.optString("id", "");
                        String url = o.optString("url", "");
                        if (!url.startsWith("https://generativelanguage.googleapis.com/")) throw new IllegalArgumentException("adresse refusée");
                        String body = o.optString("body", "");
                        c = (HttpURLConnection) new URL(url).openConnection();
                        c.setConnectTimeout(15000);
                        c.setReadTimeout(60000);
                        c.setRequestProperty("x-goog-api-key", o.optString("key", ""));
                        if (body.length() > 0) {
                            c.setRequestMethod("POST");
                            c.setDoOutput(true);
                            c.setRequestProperty("Content-Type", "application/json");
                            OutputStream os = c.getOutputStream();
                            os.write(body.getBytes("UTF-8"));
                            os.close();
                        }
                        code = c.getResponseCode();
                        InputStream in = code >= 400 ? c.getErrorStream() : c.getInputStream();
                        ByteArrayOutputStream out = new ByteArrayOutputStream();
                        if (in != null) {
                            byte[] buf = new byte[8192];
                            int n;
                            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                            in.close();
                        }
                        text = out.toString("UTF-8");
                    } catch (Throwable t) {
                        code = 0;
                        text = String.valueOf(t.getMessage());
                    } finally {
                        if (c != null) c.disconnect();
                    }
                    js("window.__ai&&window.__ai(" + JSONObject.quote(id) + "," + code + "," + JSONObject.quote(text) + ")");
                }
            }).start();
        }

        /** v2.1, « Autour de moi » : la position, demandée seulement quand on ouvre l'onglet. Réponse : window.__geo. */
        @JavascriptInterface
        public void geoAsk(final String id) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        boolean busy = geoOn;
                        geoId = id; // si une recherche tourne déjà, elle répondra à cette demande
                        if (busy) return;
                        if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(FINE) != PackageManager.PERMISSION_GRANTED
                                && checkSelfPermission(COARSE) != PackageManager.PERMISSION_GRANTED) {
                            requestPermissions(new String[]{FINE, COARSE}, REQ_GEO);
                            return;
                        }
                        geoStart();
                    } catch (Throwable t) {
                        geoId = null;
                        geoSend(id, null, "rien");
                    }
                }
            });
        }

        /** Carte : requête Overpass faite par l'appli. json {id, q}. Réponse : window.__osm(id, code, texte, raisons). */
        @JavascriptInterface
        public void osmAsk(final String json) {
            new Thread(new Runnable() {
                @Override
                public void run() {
                    String id = "";
                    String text = "";
                    String why = "";
                    int code;
                    try {
                        JSONObject o = new JSONObject(json);
                        id = o.optString("id", "");
                        String[] r = net.overpass(o.optString("q", ""));
                        code = Integer.parseInt(r[0]);
                        text = r[1];
                        why = r.length > 2 ? r[2] : "";
                    } catch (Throwable t) {
                        code = 0;
                        text = String.valueOf(t.getMessage());
                        why = Net.reason(t);
                    }
                    // U+2028 et U+2029 passent dans JSONObject.quote mais coupent une ligne de JavaScript
                    String t = text.replace('\u2028', ' ').replace('\u2029', ' ');
                    js("window.__osm&&window.__osm(" + JSONObject.quote(id) + "," + code + "," + JSONObject.quote(t) + ","
                            + JSONObject.quote(why.replace('\u2028', ' ').replace('\u2029', ' ')) + ")");
                }
            }).start();
        }

        /** v2.2, code-barres : fiche Open Food Facts. json {id, code}. Réponse : window.__off(id, code HTTP, texte). */
        @JavascriptInterface
        public void offAsk(final String json) {
            new Thread(new Runnable() {
                @Override
                public void run() {
                    String id = "";
                    String text = "";
                    int code;
                    try {
                        JSONObject o = new JSONObject(json);
                        id = o.optString("id", "");
                        String url = Net.offUrl(o.optString("code", ""));
                        if (url == null) throw new IllegalArgumentException("code refusé");
                        String[] r = offNet.get(url);
                        code = Integer.parseInt(r[0]);
                        text = r[1];
                    } catch (Throwable t) {
                        code = 0;
                        text = String.valueOf(t.getMessage());
                    }
                    String t = text.replace('\u2028', ' ').replace('\u2029', ' '); // U+2028 / U+2029 : voir osmAsk
                    js("window.__off&&window.__off(" + JSONObject.quote(id) + "," + code + "," + JSONObject.quote(t) + ")");
                }
            }).start();
        }

        /** v2.4, recherche par nom dans Open Food Facts. json {id, q}. Réponse : window.__off. */
        @JavascriptInterface
        public void offFind(final String json) {
            new Thread(new Runnable() {
                @Override
                public void run() {
                    String id = "";
                    String text = "";
                    int code;
                    try {
                        JSONObject o = new JSONObject(json);
                        id = o.optString("id", "");
                        String url = Net.offSearchUrl(o.optString("q", ""));
                        if (url == null) throw new IllegalArgumentException("recherche refusée");
                        String[] r = offNet.get(url, 25000);
                        code = Integer.parseInt(r[0]);
                        text = r[1];
                    } catch (Throwable t) {
                        code = 0;
                        text = String.valueOf(t.getMessage());
                    }
                    String t = text.replace('\u2028', ' ').replace('\u2029', ' '); // U+2028 / U+2029 : voir osmAsk
                    js("window.__off&&window.__off(" + JSONObject.quote(id) + "," + code + "," + JSONObject.quote(t) + ")");
                }
            }).start();
        }

        /** Widget. json {plan, st, done, doneType, fd, kt, pt, ke, pe} (voir WidgetText.make). */
        @JavascriptInterface
        public void widgetSet(String json) {
            try {
                JSONObject o = new JSONObject(json);
                getSharedPreferences(Widget.PREFS, 0).edit()
                        .putString("plan", o.optString("plan", ""))
                        .putString("st", o.optString("st", ""))
                        .putString("done", o.optString("done", ""))
                        .putString("doneType", o.optString("doneType", ""))
                        .putString("fd", o.optString("fd", ""))
                        .putInt("kt", o.optInt("kt", 0))
                        .putInt("pt", o.optInt("pt", 0))
                        .putInt("ke", o.optInt("ke", 0))
                        .putInt("pe", o.optInt("pe", 0))
                        .apply();
                Widget.refresh(MainActivity.this);
            } catch (Throwable t) {
                // widget pas à jour, sans gravité
            }
        }

        /** v2.3 : propose de poser le widget sur l'écran d'accueil. */
        @JavascriptInterface
        public boolean widgetPin(int unused) {
            try {
                return Widget.pin(MainActivity.this);
            } catch (Throwable t) {
                return false;
            }
        }

        /** v2.13 : ouvre Galaxy Wearable (seule appli permise), ou sa fiche du Play Store. Rend "ok", "store" ou "no". */
        @JavascriptInterface
        public String openApp(String pkg) {
            if (!"com.samsung.android.app.watchmanager".equals(pkg)) return "no";
            Intent i;
            try {
                i = getPackageManager().getLaunchIntentForPackage(pkg);
            } catch (Throwable t) {
                i = null;
            }
            boolean has = i != null;
            final Intent go = has ? i : new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + pkg));
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        startActivity(go);
                    } catch (Throwable t) {
                        // ni l'appli ni le Play Store
                    }
                }
            });
            return has ? "ok" : "store";
        }

        /** v2.10 : ce que le téléphone dit des notifications (test de la montre). */
        @JavascriptInterface
        public String notifInfo() {
            return Remind.status(MainActivity.this);
        }

        /** v2.10 : ouvre les réglages des notifications de l'appli. */
        @JavascriptInterface
        public void notifOpen() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        Intent i = Build.VERSION.SDK_INT >= 26
                                ? new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName())
                                : new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()));
                        startActivity(i);
                    } catch (Throwable t) {
                        // réglages introuvables
                    }
                }
            });
        }

        /** État local de l'alarme et du test. Le téléphone ne connaît pas la réception sur la montre. */
        @JavascriptInterface
        public String restInfo() {
            return RestAlerts.info(MainActivity.this);
        }

        /** Deux alarmes distinctes, identifiées par test, token et échéance. */
        @JavascriptInterface
        public void restSet(final String json) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        JSONObject o = new JSONObject(json);
                        if (o.optBoolean("ask", false) && Build.VERSION.SDK_INT >= 33
                                && checkSelfPermission(Remind.PERM) != PackageManager.PERMISSION_GRANTED) {
                            requestPermissions(new String[]{Remind.PERM}, REQ_NOTIF);
                        }
                        RestAlerts.update(MainActivity.this, o);
                    } catch (Throwable t) {
                        // repos sans alerte
                    }
                }
            });
        }
    }
}
