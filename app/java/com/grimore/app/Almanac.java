package com.grimore.app;

import java.util.ArrayList;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** The next year of moons, sabbats and reminders, worked out by the page and kept for when the app is closed. */
final class Almanac {
    static final long LATE = 18 * 3600_000L; // a reminder missed by more than this is skipped

    static final class Alert {
        final long at; final String title, text, open;
        Alert(long at, String title, String text, String open) { this.at = at; this.title = title; this.text = text; this.open = open; }
    }

    private final JSONObject data;

    Almanac(String json) throws JSONException { data = new JSONObject(json); }

    String theme() { return data.optString("theme", "blue"); }
    boolean south() { return data.optBoolean("south"); }

    /** {date, angle, phase, sign} for a date such as 2027-01-31, or null when the almanac has run out. */
    JSONArray day(String date) {
        JSONArray days = data.optJSONArray("days");
        for (int i = 0; days != null && i < days.length(); i++) {
            JSONArray d = days.optJSONArray(i);
            if (d != null && date.equals(d.optString(0))) return d;
        }
        return null;
    }

    /** The next date, from this one on, of each kind of thing asked for: {date, name, kind}. Dates compare as text. */
    JSONArray next(String date, String... kinds) {
        JSONArray marks = data.optJSONArray("marks");
        List<String> want = java.util.Arrays.asList(kinds);
        for (int i = 0; marks != null && i < marks.length(); i++) {
            JSONArray m = marks.optJSONArray(i);
            if (m != null && m.optString(0).compareTo(date) >= 0 && want.contains(m.optString(2))) return m;
        }
        return null;
    }

    private List<Alert> alerts() {
        List<Alert> out = new ArrayList<>();
        JSONArray a = data.optJSONArray("alerts");
        for (int i = 0; a != null && i < a.length(); i++) {
            JSONObject o = a.optJSONObject(i);
            if (o != null) out.add(new Alert(o.optLong("at"), o.optString("title"), o.optString("text"), o.optString("open", "moon")));
        }
        return out;
    }

    boolean hasAlerts() { return !alerts().isEmpty(); }

    /** Reminders whose time has come since `last`. */
    List<Alert> due(long last, long now) {
        List<Alert> out = new ArrayList<>();
        for (Alert a : alerts()) if (a.at > last && a.at <= now && now - a.at < LATE) out.add(a);
        return out;
    }

    /** When to wake next: the next reminder, or just after midnight so that the widget turns the page. */
    long wake(long now, long midnight) {
        long t = midnight;
        for (Alert a : alerts()) if (a.at > now && a.at < t) t = a.at;
        return t;
    }
}
