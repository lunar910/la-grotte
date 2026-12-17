package app.lagrotte.muscu;

/** Règles des deux alarmes. Un événement ancien ne peut pas modifier la série suivante. */
final class RestEvent {
    static final String FIRE = "fire", MORE = "more", ACK = "ack";
    static final String SCHEDULED = "scheduled", POSTED = "posted", EXPIRED = "expired";
    static final long EXTENSION = 30_000L;
    static final long LATE = 90_000L;
    static final long ACTION_WINDOW = 30_000L;

    private RestEvent() {}

    static boolean accepts(String event, boolean test, String status, String token, long at,
                           String incoming, long target, long posted, long now) {
        if (token == null || token.isEmpty() || !token.equals(incoming) || at != target || at <= 0) return false;
        if (FIRE.equals(event)) return SCHEDULED.equals(status) && now >= at;
        if (!POSTED.equals(status) || posted <= 0 || now < posted || now - posted > ACTION_WINDOW) return false;
        return test ? ACK.equals(event) : MORE.equals(event);
    }

    static boolean tooLate(long at, long now) {
        return now - at > LATE;
    }
}
