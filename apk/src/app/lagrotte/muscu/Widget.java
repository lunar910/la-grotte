package app.lagrotte.muscu;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.Resources;
import android.os.Build;
import android.view.View;
import android.widget.RemoteViews;

import java.util.Calendar;

/**
 * v2.3 : widget d'écran d'accueil. Séance du jour et ce qu'il reste à manger, d'après ce que la page range
 * dans les préférences « widget » (pont widgetSet). Toucher le widget ouvre l'appli.
 */
public class Widget extends AppWidgetProvider {
    static final String PREFS = "widget";

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        try {
            RemoteViews v = views(c);
            if (v == null || ids == null) return;
            for (int id : ids) m.updateAppWidget(id, v);
        } catch (Throwable t) {
            // jamais de plantage pour un widget
        }
    }

    /** Redessine les widgets posés, après un changement dans l'appli. */
    static void refresh(Context c) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            int[] ids = m.getAppWidgetIds(new ComponentName(c, Widget.class));
            if (ids == null || ids.length == 0) return;
            RemoteViews v = views(c);
            if (v == null) return;
            for (int id : ids) m.updateAppWidget(id, v);
        } catch (Throwable t) {
            // pas de widget posé
        }
    }

    /** Propose de poser le widget sur l'écran d'accueil (Android 8+, si le lanceur sait le faire). */
    static boolean pin(Context c) {
        if (Build.VERSION.SDK_INT < 26) return false;
        return O.pin(c);
    }

    private static RemoteViews views(Context c) {
        Resources r = c.getResources();
        String pkg = c.getPackageName();
        int layout = r.getIdentifier("widget", "layout", pkg);
        if (layout == 0) return null;
        SharedPreferences p = c.getSharedPreferences(PREFS, 0);
        WidgetText t = WidgetText.make(p.getString("plan", ""), p.getString("st", ""), p.getString("done", ""),
                p.getString("doneType", ""), p.getString("fd", ""),
                p.getInt("kt", 0), p.getInt("pt", 0), p.getInt("ke", 0), p.getInt("pe", 0), Calendar.getInstance());
        RemoteViews v = new RemoteViews(pkg, layout);
        int top = r.getIdentifier("w_top", "id", pkg);
        int bottom = r.getIdentifier("w_bottom", "id", pkg);
        int bar = r.getIdentifier("w_bar", "id", pkg);
        v.setTextViewText(top, t.top);
        v.setTextColor(top, t.color);
        v.setTextViewText(bottom, t.bottom);
        v.setViewVisibility(bar, t.max > 0 ? View.VISIBLE : View.GONE);
        if (t.max > 0) v.setProgressBar(bar, t.max, t.done, false);
        Intent open = c.getPackageManager().getLaunchIntentForPackage(pkg);
        if (open == null) open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        v.setOnClickPendingIntent(r.getIdentifier("w_root", "id", pkg), PendingIntent.getActivity(c, 4, open, flags));
        return v;
    }

    /** Android 8+ : épingler le widget. Classe à part, chargée seulement sur ces versions. */
    static final class O {
        private O() {
        }

        static boolean pin(Context c) {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            if (m == null || !m.isRequestPinAppWidgetSupported()) return false;
            return m.requestPinAppWidget(new ComponentName(c, Widget.class), null, null);
        }
    }
}
