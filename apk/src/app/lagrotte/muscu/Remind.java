package app.lagrotte.muscu;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;

import java.util.Calendar;
import java.util.Locale;

/**
 * Notifications de l'appli.
 * v1.8 : rappel de séance, à l'heure choisie, les jours de séance du planning. Réglages rangés dans les préférences « rappel »
 * par le pont JS (remindSet) : on, h, m, days (7 libellés lundi → dimanche séparés par |, vide = repos), done (dernière séance finie).
 * v2.3 : fin du repos, qui vibre et passe sur la montre (pont restSet).
 */
public class Remind extends BroadcastReceiver {
    static final String PREFS = "rappel";
    static final String ACTION = "app.lagrotte.muscu.RAPPEL";
    static final String CHANNEL = "seances";
    static final String PERM = "android.permission.POST_NOTIFICATIONS";
    static final int NOTIF_ID = 7;
    static final String REST = "app.lagrotte.muscu.REPOS";
    static final String REST_CHANNEL = "repos";
    static final int REST_ID = 8;
    /** Vibration de fin de repos. */
    static final long[] BUZZ = {0, 250, 120, 250};

    @Override
    public void onReceive(Context c, Intent i) {
        try {
            if (i != null && REST.equals(i.getAction())) {
                restFire(c, i.getStringExtra("label"));
                return;
            }
            if (i != null && ACTION.equals(i.getAction())) fire(c);
            schedule(c); // après un rappel, un redémarrage du téléphone ou une mise à jour de l'appli
        } catch (Throwable t) {
            // jamais de plantage pour une notification
        }
    }

    private static int flags() {
        return PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
    }

    private static PendingIntent alarm(Context c) {
        return PendingIntent.getBroadcast(c, 1, new Intent(c, Remind.class).setAction(ACTION), flags());
    }

    /** Lundi = 0 … dimanche = 6. */
    private static int dayIndex(Calendar t) {
        return (t.get(Calendar.DAY_OF_WEEK) + 5) % 7;
    }

    private static String[] days(SharedPreferences p) {
        String[] d = p.getString("days", "").split("\\|", -1);
        return d.length == 7 ? d : null;
    }

    /** Programme le prochain rappel (ou retire celui en place si les rappels sont coupés). */
    static void schedule(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent pi = alarm(c);
        am.cancel(pi);
        SharedPreferences p = c.getSharedPreferences(PREFS, 0);
        String[] d = days(p);
        if (!p.getBoolean("on", false) || d == null) return;
        long now = System.currentTimeMillis();
        Calendar t = Calendar.getInstance();
        t.set(Calendar.HOUR_OF_DAY, p.getInt("h", 18));
        t.set(Calendar.MINUTE, p.getInt("m", 0));
        t.set(Calendar.SECOND, 0);
        t.set(Calendar.MILLISECOND, 0);
        for (int k = 0; k < 8; k++) {
            if (d[dayIndex(t)].length() > 0 && t.getTimeInMillis() > now + 30000) {
                if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), pi);
                else am.set(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), pi);
                return;
            }
            t.add(Calendar.DAY_OF_MONTH, 1);
        }
    }

    /** L'heure du rappel : notification si c'est un jour de séance et que la séance n'est pas déjà faite. */
    private static void fire(Context c) {
        SharedPreferences p = c.getSharedPreferences(PREFS, 0);
        String[] d = days(p);
        if (!p.getBoolean("on", false) || d == null) return;
        Calendar now = Calendar.getInstance();
        String label = d[dayIndex(now)];
        if (label.length() == 0) return;
        String today = String.format(Locale.US, "%04d-%02d-%02d", now.get(Calendar.YEAR), now.get(Calendar.MONTH) + 1, now.get(Calendar.DAY_OF_MONTH));
        if (today.equals(p.getString("done", ""))) return;
        show(c, "Séance " + label + " aujourd'hui", "C'est l'heure. Ouvre La Grotte et note tes séries.");
    }

    /** Affiche une notification qui ouvre l'appli. Renvoie false si le téléphone n'a pas pu l'afficher. */
    static boolean show(Context c, String title, String text) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return false;
            if (Build.VERSION.SDK_INT >= 24 && !nm.areNotificationsEnabled()) return false;
            Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            if (open == null) open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            PendingIntent tap = PendingIntent.getActivity(c, 2, open, flags());
            int icon = c.getResources().getIdentifier("ic_notif", "drawable", c.getPackageName());
            if (icon == 0) icon = android.R.drawable.ic_popup_reminder;
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? O.builder(c, nm) : new Notification.Builder(c);
            b.setSmallIcon(icon).setContentTitle(title).setContentText(text).setContentIntent(tap).setAutoCancel(true);
            if (Build.VERSION.SDK_INT >= 21) b.setColor(0xFFFF7A45);
            nm.notify(NOTIF_ID, b.build());
            return true;
        } catch (Throwable t) {
            return false;
        }
    }

    /**
     * v2.3 : fin du repos à l'heure `at` (en ms) ; `at` passé ou 0 : annule. Alarme à l'heure exacte quand Android
     * le permet, sinon approchée. La notification vibre et passe sur la montre si son appli relaie l'appli La Grotte.
     */
    static void rest(Context c, long at, String label) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent pi = restAlarm(c, label);
        am.cancel(pi);
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancel(REST_ID);
        if (at <= System.currentTimeMillis()) return;
        try {
            if (Build.VERSION.SDK_INT >= 31 && !S.exact(am)) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            else if (Build.VERSION.SDK_INT >= 23) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            else am.setExact(AlarmManager.RTC_WAKEUP, at, pi);
        } catch (SecurityException e) {
            if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            else am.set(AlarmManager.RTC_WAKEUP, at, pi);
        }
    }

    private static PendingIntent restAlarm(Context c, String label) {
        Intent i = new Intent(c, Remind.class).setAction(REST);
        i.putExtra("label", label == null ? "" : label);
        return PendingIntent.getBroadcast(c, 3, i, flags());
    }

    private static void restFire(Context c, String label) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            if (Build.VERSION.SDK_INT >= 24 && !nm.areNotificationsEnabled()) return;
            Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            if (open == null) open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            PendingIntent tap = PendingIntent.getActivity(c, 2, open, flags());
            int id = c.getResources().getIdentifier("ic_notif", "drawable", c.getPackageName());
            int icon = id;
            if (id == 0) icon = android.R.drawable.ic_popup_reminder;
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? O.restBuilder(c, nm)
                    : new Notification.Builder(c).setPriority(Notification.PRIORITY_HIGH).setVibrate(BUZZ);
            b.setSmallIcon(icon).setContentTitle("Repos fini")
                    .setContentText(label == null || label.length() == 0 ? "Série suivante." : label + " : série suivante.")
                    .setContentIntent(tap).setAutoCancel(true);
            if (Build.VERSION.SDK_INT >= 21) b.setColor(0xFFFF7A45).setCategory(Notification.CATEGORY_ALARM);
            nm.notify(REST_ID, b.build());
        } catch (Throwable t) {
            // pas de notification
        }
    }

    /**
     * v2.10 : ce que le téléphone dit des notifications, pour le test de la montre (Règles > Réglages).
     * JSON : sdk, perm (autorisation Android 13+), on (notifications de l'appli), ch (importance du canal « Fin du repos »,
     * -1 inconnue), exact (alarme à l'heure exacte permise), dnd (Ne pas déranger actif).
     */
    static String status(Context c) {
        boolean perm = true, on = true, exact = true, dnd = false;
        int ch = -1;
        try {
            if (Build.VERSION.SDK_INT >= 33) perm = c.checkSelfPermission(PERM) == PackageManager.PERMISSION_GRANTED;
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) {
                if (Build.VERSION.SDK_INT >= 24) on = nm.areNotificationsEnabled();
                if (Build.VERSION.SDK_INT >= 23 && nm.getCurrentInterruptionFilter() > NotificationManager.INTERRUPTION_FILTER_ALL) dnd = true;
                if (Build.VERSION.SDK_INT >= 26) ch = O.restImportance(c, nm);
            }
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            if (am != null && Build.VERSION.SDK_INT >= 31) exact = S.exact(am);
        } catch (Throwable t) {
            // on répond avec ce qu'on sait
        }
        return "{\"sdk\":" + Build.VERSION.SDK_INT + ",\"perm\":" + perm + ",\"on\":" + on + ",\"ch\":" + ch
                + ",\"exact\":" + exact + ",\"dnd\":" + dnd + "}";
    }

    /** Android 8+ : il faut des canaux de notification. Classe à part, chargée seulement sur ces versions. */
    static final class O {
        private O() {
        }

        static Notification.Builder builder(Context c, NotificationManager nm) {
            nm.createNotificationChannel(new NotificationChannel(CHANNEL, "Rappels de séance", NotificationManager.IMPORTANCE_DEFAULT));
            return new Notification.Builder(c, CHANNEL);
        }

        /** Canal « Fin du repos » : importance haute, vibration, sans son ; la notification s'efface au bout de 30 s. */
        static Notification.Builder restBuilder(Context c, NotificationManager nm) {
            NotificationChannel ch = new NotificationChannel(REST_CHANNEL, "Fin du repos", NotificationManager.IMPORTANCE_HIGH);
            ch.enableVibration(true);
            ch.setVibrationPattern(BUZZ);
            ch.setSound(null, null);
            nm.createNotificationChannel(ch);
            return new Notification.Builder(c, REST_CHANNEL).setTimeoutAfter(30000);
        }

        /** Importance du canal « Fin du repos » telle que réglée sur le téléphone (-1 si inconnue). */
        static int restImportance(Context c, NotificationManager nm) {
            restBuilder(c, nm);
            NotificationChannel ch = nm.getNotificationChannel(REST_CHANNEL);
            if (ch == null) return -1;
            return ch.getImportance();
        }
    }

    /** Android 12+ : alarmes à l'heure exacte permises ? Classe à part, chargée seulement sur ces versions. */
    static final class S {
        private S() {
        }

        static boolean exact(AlarmManager am) {
            return am.canScheduleExactAlarms();
        }
    }
}
