package app.lagrotte.muscu;

import java.util.Calendar;
import java.util.GregorianCalendar;

/** Vérifie les libellés sans émulateur ni téléphone. */
public final class WidgetTextTest {
    private static void equal(Object expected, Object actual) {
        if (!expected.equals(actual)) throw new AssertionError(expected + " != " + actual);
    }

    public static void main(String[] args) {
        String plan = "push|pull|rest|push|pull|rest|rest";
        String[] names = {"Push", "Pull", "Repos", "Push", "Pull", "Repos", "Repos"};
        Calendar day = new GregorianCalendar(2026, Calendar.DECEMBER, 14, 12, 0);
        for (String name : names) {
            WidgetText t = WidgetText.make(plan, "", "", 0, 0, 0, 0, day);
            equal(name + " aujourd'hui", t.top);
            day.add(Calendar.DAY_OF_YEAR, 1);
        }
        equal("Jambes aujourd'hui", WidgetText.make("legs|pull|rest|push|pull|rest|rest", "", "", 0, 0, 0, 0, day).top);
        equal("Départ demain", WidgetText.make(plan, "2026-12-22", "", "", 0, 0, 0, 0, day).top);
        WidgetText done = WidgetText.make(plan, "2026-12-21", "2026-12-21", 2000, 110, 1500, 100, day);
        equal("Push : séance faite", done.top);
        equal("Reste 500 kcal · 10 g de protéines", done.bottom);
        WidgetText swap = WidgetText.make(plan, "", "2026-12-21", "pull", "", 0, 0, 0, 0, day);
        equal("Pull : séance faite", swap.top);
        equal(0xFF55A5FF, swap.color);
        day.add(Calendar.DAY_OF_YEAR, 2);
        equal("Repos aujourd'hui", WidgetText.make(plan, "", "2026-12-21", "pull", "", 0, 0, 0, 0, day).top);
        equal("Push : séance faite", WidgetText.make(plan, "", "2026-12-23", "push", "", 0, 0, 0, 0, day).top);
        equal("Séance faite", WidgetText.make(plan, "", "2026-12-23", "hautA", "", 0, 0, 0, 0, day).top);
        System.out.println("OK WidgetText - Push / Pull, seance deplacee, jour de repos, depart et repas");
    }
}
