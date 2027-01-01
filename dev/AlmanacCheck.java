package com.grimore.app;

import java.util.List;

/** Checks when reminders are due and when the phone should wake. Run by check-java.sh. */
public class AlmanacCheck {
    static void is(String what, Object want, Object got) { if (!String.valueOf(want).equals(String.valueOf(got))) throw new AssertionError(what + ": wanted " + want + ", got " + got); System.out.println("ok   " + what); }

    public static void main(String[] x) throws Exception {
        long h = 3600_000L, t = 1000 * h;
        Almanac a = new Almanac("{\"theme\":\"red\",\"days\":[[\"2027-01-31\",100,\"Waxing Gibbous\",\"Leo\"]],"
            + "\"marks\":[[\"2027-01-30\",\"New Moon\",\"new\"],[\"2027-02-01\",\"Imbolc\",\"sabbat\"],[\"2027-02-20\",\"Full Moon\",\"full\"]],"
            + "\"alerts\":[{\"at\":" + t + ",\"title\":\"A\",\"text\":\"a\"},{\"at\":" + (t + 48 * h) + ",\"title\":\"B\",\"text\":\"b\",\"open\":\"fest:yule\"}]}");
        is("nothing before its time", 0, a.due(0, t - 1).size());
        List<Almanac.Alert> d = a.due(t - h, t);
        is("due on the minute", "1A", d.size() + d.get(0).title);
        is("an older almanac opens the moon", "moon", d.get(0).open);
        is("a festival opens its own page", "fest:yule", a.due(t + 47 * h, t + 48 * h).get(0).open);
        is("not sent twice", 0, a.due(t, t + h).size());
        is("sent late after the phone was off", 1, a.due(t - h, t + 10 * h).size());
        is("skipped when a day late", 0, a.due(t - h, t + 20 * h).size());
        is("wakes for the reminder", t, a.wake(t - h, t + 5 * h));
        is("wakes at midnight otherwise", t + 5 * h, a.wake(t, t + 5 * h));
        is("finds today", "Leo", a.day("2027-01-31").optString(3));
        is("knows when it has run out", null, a.day("2029-01-01"));
        is("next moon", "Full Moon", a.next("2027-01-31", "full", "new").optString(1));
        is("next sabbat, same day", "Imbolc", a.next("2027-02-01", "sabbat").optString(1));
        is("an empty almanac is quiet", "false 0 7", new Almanac("{}").hasAlerts() + " " + new Almanac("{}").due(0, 9).size() + " " + new Almanac("{}").wake(1, 7));
    }
}
