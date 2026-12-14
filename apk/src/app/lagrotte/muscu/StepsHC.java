package app.lagrotte.muscu;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.health.connect.AggregateRecordsGroupedByPeriodResponse;
import android.health.connect.AggregateRecordsRequest;
import android.health.connect.HealthConnectException;
import android.health.connect.HealthConnectManager;
import android.health.connect.LocalTimeRangeFilter;
import android.health.connect.datatypes.StepsRecord;
import android.os.OutcomeReceiver;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.List;

/** v1.4 : lecture des pas dans Santé Connect (Android 14+). N'est chargée que si SDK_INT >= 34. */
final class StepsHC {
    static final String PERM = "android.permission.health.READ_STEPS";

    interface Done {
        void done(String json, String err);
    }

    private StepsHC() {
    }

    static boolean available(Context c) {
        try {
            return c.getSystemService(HealthConnectManager.class) != null;
        } catch (Throwable t) {
            return false;
        }
    }

    /** Total de pas par jour sur les `days` derniers jours (aujourd'hui inclus), en JSON {"aaaa-mm-jj": n}. */
    static void fetch(Activity a, int days, final Done cb) {
        try {
            HealthConnectManager hc = a.getSystemService(HealthConnectManager.class);
            if (hc == null) {
                cb.done(null, "indisponible");
                return;
            }
            LocalDateTime end = LocalDate.now().plusDays(1).atStartOfDay();
            LocalDateTime start = end.minusDays(days);
            LocalTimeRangeFilter range = new LocalTimeRangeFilter.Builder().setStartTime(start).setEndTime(end).build();
            AggregateRecordsRequest<Long> req = new AggregateRecordsRequest.Builder<Long>(range)
                    .addAggregationType(StepsRecord.STEPS_COUNT_TOTAL).build();
            hc.aggregateGroupByPeriod(req, Period.ofDays(1), a.getMainExecutor(),
                    new OutcomeReceiver<List<AggregateRecordsGroupedByPeriodResponse<Long>>, HealthConnectException>() {
                        @Override
                        public void onResult(List<AggregateRecordsGroupedByPeriodResponse<Long>> list) {
                            try {
                                StringBuilder sb = new StringBuilder("{");
                                boolean first = true;
                                for (int i = 0; i < list.size(); i++) {
                                    AggregateRecordsGroupedByPeriodResponse<Long> r = list.get(i);
                                    Long v = r.get(StepsRecord.STEPS_COUNT_TOTAL);
                                    if (v == null) continue;
                                    if (!first) sb.append(',');
                                    first = false;
                                    sb.append('"').append(r.getStartTime().toLocalDate().toString()).append("\":").append(v.longValue());
                                }
                                cb.done(sb.append('}').toString(), null);
                            } catch (Throwable t) {
                                cb.done(null, "lecture");
                            }
                        }

                        @Override
                        public void onError(HealthConnectException e) {
                            cb.done(null, "code" + e.getErrorCode());
                        }
                    });
        } catch (Throwable t) {
            cb.done(null, "erreur");
        }
    }

    /** Ouvre la page des autorisations de l'appli dans Santé Connect. */
    static void openSettings(Activity a) {
        try {
            Intent i = new Intent(HealthConnectManager.ACTION_MANAGE_HEALTH_PERMISSIONS);
            i.putExtra(Intent.EXTRA_PACKAGE_NAME, a.getPackageName());
            a.startActivity(i);
        } catch (Throwable t) {
            // Santé Connect absent
        }
    }
}
