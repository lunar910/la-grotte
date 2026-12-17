package app.lagrotte.muscu;

/** Cas limites du relais, sans dépendance au téléphone. */
public final class RestEventTest {
    private static int checked;
    private static void is(boolean actual, boolean expected) {
        checked++;
        if (actual != expected) throw new AssertionError("rest event " + checked);
    }

    private static boolean action(String event, boolean test, String status, long now) {
        return RestEvent.accepts(event, test, status, "serie-1", 10000, "serie-1", 10000, 10400, now);
    }

    public static void main(String[] args) {
        is(action("fire", false, "scheduled", 9999), false);
        is(action("fire", false, "scheduled", 10000), true);
        is(action("fire", true, "scheduled", 10000), true);
        is(action("fire", true, "posted", 10001), false);
        is(action("more", false, "scheduled", 11000), false);
        is(action("more", true, "posted", 11000), false);
        is(action("ack", false, "posted", 11000), false);
        is(action("ack", true, "posted", 11000), true);
        is(action("ack", true, "ack", 11001), false);
        is(action("more", false, "blocked", 11000), false);
        is(action("more", false, "posted", 10399), false);
        is(action("more", false, "posted", 10400), true);
        is(action("more", false, "posted", 40400), true);
        is(action("more", false, "posted", 40401), false);
        is(action("other", false, "posted", 11000), false);
        is(RestEvent.accepts("more", false, "posted", "b", 10000, "a", 10000, 10400, 11000), false);
        is(RestEvent.accepts("fire", false, "scheduled", "b", 10000, "b", 9000, 0, 11000), false);
        is(RestEvent.accepts("fire", false, "scheduled", "", 10000, "", 10000, 0, 11000), false);
        is(RestEvent.accepts("fire", false, "scheduled", "a", 0, "a", 0, 0, 11000), false);
        is(RestEvent.tooLate(10000, 100000), false);
        is(RestEvent.tooLate(10000, 100001), true);
        is(RestEvent.EXTENSION == 30000L, true);
        System.out.println("OK RestEvent - " + checked + " cas, delais, doublons, tests et anciennes alertes");
    }
}
