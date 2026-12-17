package app.lagrotte.muscu;

import java.util.Calendar;
import java.util.GregorianCalendar;
import java.util.Locale;

/**
 * v2.3 : textes du widget, calculés sans Android pour être testables (test/WidgetTextTest.java).
 * En haut : la séance du jour (couleur du type) ; en bas : ce qu'il reste à manger, avec une barre.
 */
final class WidgetText {
    /** Gris du texte quand il n'y a pas de séance (sans l'opacité). */
    static final int GREY = 0x9AA3AF;
    final String top;
    final String bottom;
    final int color;
    final int max;
    final int done;

    private WidgetText(String top, String bottom, int color, int max, int done) {
        this.top = top;
        this.bottom = bottom;
        this.color = color;
        this.max = max;
        this.done = done;
    }

    static WidgetText make(String plan, String done, String fd, int kt, int pt, int ke, int pe, Calendar now) {
        return make(plan, "", done, fd, kt, pt, ke, pe, now);
    }

    /**
     * plan : 7 types lundi → dimanche séparés par | (push, pull, legs, rest) ; st : départ du programme (aaaa-mm-jj, v2.6) ;
     * done : jour de la dernière séance finie ; fd : jour des totaux mangés ; kt, pt : objectifs kcal et protéines ; ke, pe : mangé.
     */
    static WidgetText make(String plan, String st, String done, String fd, int kt, int pt, int ke, int pe, Calendar now) {
        return make(plan, st, done, "", fd, kt, pt, ke, pe, now);
    }

    /** Le type réalisé peut différer du planning. Il ne concerne que le jour indiqué. */
    static WidgetText make(String plan, String st, String done, String doneType, String fd, int kt, int pt, int ke, int pe, Calendar now) {
        String today = String.format(Locale.US, "%04d-%02d-%02d", now.get(Calendar.YEAR), now.get(Calendar.MONTH) + 1, now.get(Calendar.DAY_OF_MONTH));
        int wait = daysTo(st, now);
        String[] days = plan == null || wait > 0 ? new String[0] : plan.split("\\|", -1);
        String type = days.length == 7 ? days[(now.get(Calendar.DAY_OF_WEEK) + 5) % 7] : "";
        if (today.equals(done) && doneType != null && !doneType.isEmpty()) type = doneType;
        boolean rest = "rest".equals(type);
        String name = "push".equals(type) ? "Push" : "pull".equals(type) ? "Pull" : "legs".equals(type) ? "Jambes" : rest ? "Repos" : "";
        int color = "push".equals(type) ? 0xFFFF7A45 : "pull".equals(type) ? 0xFF55A5FF : "legs".equals(type) ? 0xFFB594FF : 0xFF000000 | GREY;
        String top = today.equals(done) ? (name.length() == 0 || rest ? "Séance faite" : name + " : séance faite")
                : wait == 1 ? "Départ demain"
                : wait > 1 ? "Départ dans " + wait + " jours"
                : name.length() == 0 ? "La Grotte" : name + " aujourd'hui";
        String bottom;
        int max = 0, got = 0;
        if (kt <= 0) {
            bottom = "Règle ta bouffe dans l'appli";
        } else {
            boolean same = today.equals(fd);
            int k = same ? Math.max(0, ke) : 0;
            int p = same ? Math.max(0, pe) : 0;
            int kLeft = kt - k, pLeft = Math.max(0, pt) - p;
            got = Math.min(k, kt);
            bottom = kLeft <= 0 && pLeft <= 0 ? "Calories et protéines : c'est bon"
                    : "Reste " + (kLeft > 0 ? num(kLeft) + " kcal" : "") + (kLeft > 0 && pLeft > 0 ? " · " : "") + (pLeft > 0 ? num(pLeft) + " g de protéines" : "");
            max = kt;
        }
        return new WidgetText(top, bottom, color, max, got);
    }

    /** Jours d'ici une date aaaa-mm-jj (0 si illisible, passée ou trop loin). */
    static int daysTo(String ymd, Calendar now) {
        if (ymd == null || !ymd.matches("\\d{4}-\\d{2}-\\d{2}")) return 0;
        Calendar t = new GregorianCalendar(now.get(Calendar.YEAR), now.get(Calendar.MONTH), now.get(Calendar.DAY_OF_MONTH), 12, 0);
        Calendar d = new GregorianCalendar(Integer.parseInt(ymd.substring(0, 4)), Integer.parseInt(ymd.substring(5, 7)) - 1, Integer.parseInt(ymd.substring(8, 10)), 12, 0);
        long n = Math.round((d.getTimeInMillis() - t.getTimeInMillis()) / 86400000.0);
        return n > 0 && n < 4000 ? (int) n : 0;
    }

    /** 12345 → « 12 345 » (espace insécable). */
    static String num(int n) {
        String s = String.valueOf(Math.abs(n));
        StringBuilder b = new StringBuilder(n < 0 ? "-" : "");
        for (int i = 0; i < s.length(); i++) {
            if (i > 0 && (s.length() - i) % 3 == 0) b.append(' ');
            b.append(s.charAt(i));
        }
        return b.toString();
    }
}
