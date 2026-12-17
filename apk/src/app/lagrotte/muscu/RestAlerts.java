package app.lagrotte.muscu;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import org.json.JSONObject;

/**
 * Les deux alarmes et leurs actions fonctionnent même si la WebView est fermée.
 * Les préférences sont privées et ne contiennent que la dernière alerte de chaque type.
 * L'alarme système, le rappel local et les actions sont traités sur le fil principal.
 */
public final class RestAlerts extends BroadcastReceiver {
    private static final String LIVE = "live", TEST = "test";
    private static final Handler CLOCK = new Handler(Looper.getMainLooper());
    private static final Runnable[] LOCAL = new Runnable[2];

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("rest_alerts", Context.MODE_PRIVATE);
    }

    private static JSONObject read(Context c, boolean test) {
        try {
            return new JSONObject(prefs(c).getString(test ? TEST : LIVE, "{}"));
        } catch (Exception e) {
            return new JSONObject();
        }
    }

    private static void write(Context c, boolean test, JSONObject o, String status) {
        try {
            o.put("status", status);
            prefs(c).edit().putString(test ? TEST : LIVE, o.toString()).apply();
        } catch (Exception ignored) {}
    }

    static String info(Context c) {
        try {
            return new JSONObject().put(LIVE, read(c, false)).put(TEST, read(c, true)).toString();
        } catch (Exception e) {
            return "{}";
        }
    }

    private static int notificationId(boolean test) {
        return Remind.REST_ID + (test ? 1 : 0);
    }

    // L'identité du PendingIntent comprend l'échéance, y compris après un +30 s.
    private static Intent intent(Context c, boolean test, JSONObject o, String event) {
        String token = o.optString("token", "");
        long at = o.optLong("at");
        Uri id = new Uri.Builder().scheme("grotte-rest").authority(test ? TEST : LIVE)
                .appendPath(token).appendPath(Long.toString(at)).build();
        return new Intent(c, RestAlerts.class).setAction(event).setData(id)
                .putExtra(TEST, test).putExtra("token", token).putExtra("at", at);
    }

    private static PendingIntent pending(Context c, boolean test, JSONObject o, String event) {
        return PendingIntent.getBroadcast(c, notificationId(test), intent(c, test, o, event), Remind.flags());
    }

    private static void cancel(Context c, boolean test, JSONObject old, boolean notification) {
        int idx = test ? 1 : 0;
        if (LOCAL[idx] != null) CLOCK.removeCallbacks(LOCAL[idx]);
        LOCAL[idx] = null;
        try {
            if (old.optLong("at") > 0) {
                AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
                if (am != null) am.cancel(pending(c, test, old, RestEvent.FIRE));
            }
        } catch (Exception ignored) {}
        if (notification) {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) nm.cancel(notificationId(test));
        }
    }

    static void update(Context c, JSONObject request) {
        boolean test = request.optBoolean(TEST, false);
        JSONObject old = read(c, test);
        cancel(c, test, old, true);
        if (request.optLong("at") <= System.currentTimeMillis() || request.optString("token", "").isEmpty()) {
            prefs(c).edit().remove(test ? TEST : LIVE).apply();
            return;
        }
        try {
            JSONObject o = new JSONObject().put("at", request.getLong("at"))
                    .put("token", request.getString("token")).put("next", request.optString("next", ""))
                    .put("extended", false);
            schedule(c.getApplicationContext(), test, o);
        } catch (Exception e) {
            write(c, test, request, "error");
        }
    }

    private static void schedule(final Context c, final boolean test, final JSONObject o) throws Exception {
        final long at = o.getLong("at");
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi = pending(c, test, o, RestEvent.FIRE);
        boolean exact = false;
        if (am != null) {
            try {
                if (Build.VERSION.SDK_INT < 31 || Remind.S.exact(am)) {
                    if (Build.VERSION.SDK_INT >= 23) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
                    else am.setExact(AlarmManager.RTC_WAKEUP, at, pi);
                    exact = true;
                }
            } catch (SecurityException ignored) {}
            if (!exact) {
                if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
                else am.set(AlarmManager.RTC_WAKEUP, at, pi);
            }
        }
        o.put("exact", exact).remove("posted");
        write(c, test, o, RestEvent.SCHEDULED);
        // Une alarme approchée peut être différée. Tant que le processus est réveillé, le
        // rappel local peut la devancer. Le premier déclenchement invalide le second.
        final Intent fire = intent(c, test, o, RestEvent.FIRE);
        int idx = test ? 1 : 0;
        LOCAL[idx] = new Runnable() {
            @Override public void run() { handle(c, fire); }
        };
        CLOCK.postDelayed(LOCAL[idx], Math.max(0, at - System.currentTimeMillis()));
    }

    @Override public void onReceive(Context c, Intent i) {
        if (i != null) handle(c.getApplicationContext(), i);
    }

    private static void handle(Context c, Intent i) {
        boolean test = i.getBooleanExtra(TEST, false);
        JSONObject o = read(c, test);
        String event = i.getAction();
        long at = o.optLong("at"), now = System.currentTimeMillis();
        if (!RestEvent.accepts(event, test, o.optString("status"), o.optString("token"), at,
                i.getStringExtra("token"), i.getLongExtra("at", 0), o.optLong("posted"), now)) return;
        try {
            cancel(c, test, o, true);
            if (RestEvent.FIRE.equals(event)) {
                if (RestEvent.tooLate(at, now)) write(c, test, o, RestEvent.EXPIRED);
                else if (post(c, test, o)) write(c, test, o.put("posted", now), RestEvent.POSTED);
                else write(c, test, o, "blocked");
            } else if (RestEvent.MORE.equals(event)) {
                o.put("at", now + RestEvent.EXTENSION).put("extended", true);
                schedule(c, false, o);
            } else if (RestEvent.ACK.equals(event)) {
                write(c, true, o.put("ack", now), "ack");
            }
        } catch (Exception e) {
            write(c, test, o, "error");
        }
    }

    @SuppressWarnings("deprecation")
    private static boolean post(Context c, boolean test, JSONObject o) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null || (Build.VERSION.SDK_INT >= 24 && !nm.areNotificationsEnabled())) return false;
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission(Remind.PERM) != PackageManager.PERMISSION_GRANTED) return false;
        if (Build.VERSION.SDK_INT >= 26 && Remind.O.restImportance(c, nm) == 0) return false;
        Intent launch = new Intent(c, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent tap = PendingIntent.getActivity(c, notificationId(test), launch, Remind.flags());
        int icon = c.getResources().getIdentifier("ic_notif", "drawable", c.getPackageName());
        if (icon == 0) icon = android.R.drawable.ic_popup_reminder;
        String next = o.optString("next", "");
        String text = test ? "Touche « Bien reçu » pour confirmer le test." : next.isEmpty() ? "Série suivante" : next;
        Notification.Action action = new Notification.Action.Builder(
                test ? android.R.drawable.checkbox_on_background : android.R.drawable.ic_input_add,
                test ? "Bien reçu" : "+30 s", pending(c, test, o, test ? RestEvent.ACK : RestEvent.MORE)).build();
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? Remind.O.restBuilder(c, nm)
                : new Notification.Builder(c).setPriority(Notification.PRIORITY_HIGH).setVibrate(Remind.BUZZ);
        b.setSmallIcon(icon).setContentTitle(test ? "Test Galaxy Watch" : "Repos fini")
                .setContentText(text).setStyle(new Notification.BigTextStyle().bigText(text))
                .setCategory(Notification.CATEGORY_REMINDER).setVisibility(Notification.VISIBILITY_PRIVATE)
                .setContentIntent(tap).setAutoCancel(true).setLocalOnly(false).setColor(0xFFFF7A45)
                .addAction(action).extend(new Notification.WearableExtender().addAction(action));
        nm.notify(notificationId(test), b.build());
        return true;
    }
}
