package com.grimore.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RadialGradient;
import android.graphics.RectF;
import android.graphics.Shader;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import org.json.JSONArray;

/** The home screen widget: tonight's moon, what comes next, and shortcuts. */
public class MoonWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) { Reminders.refresh(c); }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { m.updateAppWidget(id, views(c, height(o))); }

    static void updateAll(Context c) {
        AppWidgetManager m = c.getSystemService(AppWidgetManager.class);
        if (m == null) return;
        for (int id : m.getAppWidgetIds(new ComponentName(c, MoonWidget.class))) m.updateAppWidget(id, views(c, height(m.getAppWidgetOptions(id))));
    }

    private static int height(Bundle o) { return o == null ? 0 : o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT); }

    static RemoteViews views(Context c, int height) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        Almanac a = Reminders.load(c);
        String theme = a == null ? "blue" : a.theme();
        int bar = "purple".equals(theme) ? R.drawable.bar_purple : "red".equals(theme) ? R.drawable.bar_red : "green".equals(theme) ? R.drawable.bar_green : R.drawable.bar_blue;
        v.setInt(R.id.bar, "setBackgroundResource", bar);
        LocalDate now = LocalDate.now();
        JSONArray day = a == null ? null : a.day(now.toString());
        v.setImageViewBitmap(R.id.moon, moon(day == null ? 120 : day.optDouble(1), a != null && a.south(), 220));
        v.setTextViewText(R.id.phase, day == null ? "Grimore" : day.optString(2));
        v.setTextViewText(R.id.sign, day == null ? "Open the app to fill this in" : "Moon in " + day.optString(3));
        v.setTextViewText(R.id.next1, day == null ? "" : when(a.next(now.plusDays(1).toString(), "full", "new"), now));
        v.setTextViewText(R.id.next2, day == null ? "" : when(a.next(now.toString(), "sabbat"), now));
        // One row tall leaves no room for the buttons.
        v.setViewVisibility(R.id.buttons, height > 0 && height < 130 ? View.GONE : View.VISIBLE);
        v.setOnClickPendingIntent(R.id.root, Reminders.opener(c, "moon"));
        v.setOnClickPendingIntent(R.id.b_spell, Reminders.opener(c, "spell"));
        v.setOnClickPendingIntent(R.id.b_journal, Reminders.opener(c, "journal"));
        v.setOnClickPendingIntent(R.id.b_voice, Reminders.opener(c, "voice"));
        v.setOnClickPendingIntent(R.id.b_sigil, Reminders.opener(c, "sigil"));
        return v;
    }

    private static String when(JSONArray mark, LocalDate now) {
        if (mark == null) return "";
        long n = ChronoUnit.DAYS.between(now, LocalDate.parse(mark.optString(0)));
        return mark.optString(1) + (n == 0 ? " today" : n == 1 ? " tomorrow" : " in " + n + " days");
    }

    /** The same moon as in the app: angle 0 is new, 180 is full. */
    static Bitmap moon(double angle, boolean south, int size) {
        Bitmap b = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(b);
        float r = size * .47f;
        c.translate(size / 2f, size / 2f);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(0xFF1B1B26);
        c.drawCircle(0, 0, r, p);
        // The outer edge down the lit side, then back up along the shadow line.
        boolean right = angle < 180 != south;
        float half = (float) (Math.cos(Math.toRadians(angle)) * r);
        Path lit = new Path();
        lit.moveTo(0, -r);
        lit.arcTo(new RectF(-r, -r, r, r), -90, right ? 180 : -180);
        RectF inner = new RectF(-Math.abs(half), -r, Math.abs(half), r);
        boolean crescent = half > 0;
        lit.arcTo(inner, 90, crescent == right ? -180 : 180);
        lit.close();
        c.save();
        c.clipPath(lit);
        p.setShader(new RadialGradient(-r * .16f, -r * .24f, r * 1.4f, new int[] {0xFFFFFDF2, 0xFFDCD6C4, 0xFFA8A294}, new float[] {0, .7f, 1}, Shader.TileMode.CLAMP));
        c.drawCircle(0, 0, r, p);
        p.setShader(null);
        p.setColor(0x806D6A78);
        float[][] craters = {{-28, -38, 22}, {8, -30, 15}, {30, -12, 17}, {-40, 2, 20}, {-14, 26, 11}, {22, 28, 9}, {-52, -22, 11}, {6, 58, 7}, {44, 20, 7}};
        float s = (south ? -1 : 1) * r / 100;
        for (float[] k : craters) c.drawCircle(k[0] * s, k[1] * s, k[2] * r / 100, p);
        c.restore();
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(size * .012f);
        p.setColor(0xFF4A4A5C);
        c.drawCircle(0, 0, r, p);
        return b;
    }
}
