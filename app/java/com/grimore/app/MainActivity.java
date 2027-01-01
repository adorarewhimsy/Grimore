package com.grimore.app;

import android.Manifest;
import android.app.Activity;
import android.app.KeyguardManager;
import android.content.ClipData;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.hardware.biometrics.BiometricManager;
import android.hardware.biometrics.BiometricPrompt;
import android.media.MediaRecorder;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.SystemClock;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.MediaStore;
import android.util.Base64;
import android.util.Log;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final String TAG = "Grimore";
    private static final String HOST = "grimore.local";
    private static final long RELOCK_MS = 60_000;
    private static final int REQ_PICK = 1, REQ_CAMERA = 2, REQ_EXPORT = 3, REQ_IMPORT = 4, REQ_COPY = 5, REQ_MIC = 6, REQ_FOLDER = 7, REQ_NOTIFY = 8;

    private WebView web;
    private Vault vault;
    private SharedPreferences prefs;
    private volatile boolean locked;
    private long hiddenAt;
    private ValueCallback<Uri[]> fileCallback;
    private MediaRecorder recorder;
    private String recordingId;
    private String copyId;
    private boolean keepAwake;
    private volatile String target = "";

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        vault = Vault.of(this);
        WeeklyBackup.schedule(this);
        prefs = getSharedPreferences("grimore", MODE_PRIVATE);
        locked = prefs.getBoolean("lock", false);
        applySecureFlag();
        if (state == null) readTarget(getIntent());

        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(0xFF08080C);
        web = new WebView(this);
        web.setBackgroundColor(0xFF08080C);
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        frame.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(frame);
        getWindow().setDecorFitsSystemWindows(false);
        frame.setOnApplyWindowInsetsListener((v, insets) -> {
            Insets i = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            v.setPadding(i.left, i.top, i.right, i.bottom);
            return WindowInsets.CONSUMED;
        });

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true); // the page reads photos the user picked
        s.setSupportZoom(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "Native");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        if ((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
            WebView.setWebContentsDebuggingEnabled(true);
        }
        web.loadUrl("https://" + HOST + "/index.html");
    }

    private void applySecureFlag() {
        if (prefs.getBoolean("lock", false)) getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
    }

    /** Tells the page that something happened. */
    private void tell(String event, String detail) {
        runOnUiThread(() -> {
            if (web != null) web.evaluateJavascript(
                "window.fromNative&&fromNative(" + JSONObject.quote(event) + "," + JSONObject.quote(detail == null ? "" : detail) + ")", null);
        });
    }

    /** The widget and notifications say which window to open. */
    private void readTarget(Intent i) {
        String t = i == null ? null : i.getStringExtra("open");
        // Coming back through the list of recent apps repeats the old intent, which has already been followed.
        if (t != null && (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) == 0) target = t;
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        readTarget(i);
        tell("open", "");
    }

    @Override
    protected void onResume() {
        super.onResume();
        tell("resume", "");
    }

    /** The screen stays on while recording, and while the page is waiting for its screensaver. */
    private void applyAwake() {
        if (recorder != null || keepAwake) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    @Override
    protected void onPause() {
        tell("pause", "");
        super.onPause();
    }

    @Override
    protected void onStop() {
        super.onStop();
        hiddenAt = SystemClock.elapsedRealtime();
    }

    @Override
    protected void onStart() {
        super.onStart();
        if (hiddenAt > 0 && prefs.getBoolean("lock", false) && SystemClock.elapsedRealtime() - hiddenAt > RELOCK_MS) {
            locked = true;
            tell("locked", "away");
        }
    }

    @Override
    protected void onDestroy() {
        stopRecorder();
        if (web != null) web.destroy();
        web = null;
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.goBack_?goBack_():false", r -> {
            if (!"true".equals(r)) moveTaskToBack(true);
        });
    }

    // ---- Files for the page -------------------------------------------------

    private static String mime(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".js")) return "text/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".webp")) return "image/webp";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".jpg")) return "image/jpeg";
        if (path.endsWith(".ttf")) return "font/ttf";
        if (path.endsWith(".m4a")) return "audio/mp4";
        return "application/octet-stream";
    }

    private static WebResourceResponse respond(int code, String mime, InputStream body) {
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-store");
        boolean text = mime.startsWith("text/");
        return new WebResourceResponse(mime, text ? "utf-8" : null, code, code == 200 ? "OK" : "Not Found", h, body);
    }

    private class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if ("blob".equals(u.getScheme()) || "data".equals(u.getScheme()) || "content".equals(u.getScheme())) return null;
            try {
                if (HOST.equals(u.getHost())) {
                    String p = u.getPath() == null ? "" : u.getPath().substring(1);
                    if (p.startsWith("media/")) {
                        if (!locked) return respond(200, mime(p), new FileInputStream(vault.mediaFile(p.substring(6))));
                    } else {
                        return respond(200, mime(p), getAssets().open("www/" + p));
                    }
                }
            } catch (IOException e) {
                // falls through to "not found"
            }
            return respond(404, "text/plain", new ByteArrayInputStream(new byte[0]));
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            return !HOST.equals(r.getUrl().getHost());
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            web = null;
            ((FrameLayout) v.getParent()).removeView(v);
            v.destroy();
            recreate();
            return true;
        }
    }

    private class Chrome extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
            if (fileCallback != null) fileCallback.onReceiveValue(null);
            fileCallback = cb;
            try {
                if (params.isCaptureEnabled()) {
                    CameraFileProvider.file(MainActivity.this).delete();
                    Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                    i.putExtra(MediaStore.EXTRA_OUTPUT, CameraFileProvider.URI);
                    i.setClipData(ClipData.newRawUri("", CameraFileProvider.URI));
                    i.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivityForResult(i, REQ_CAMERA);
                } else {
                    Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("image/*");
                    i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                    startActivityForResult(i, REQ_PICK);
                }
                return true;
            } catch (RuntimeException e) {
                Log.w(TAG, "No app for photos", e);
                fileCallback = null;
                cb.onReceiveValue(null);
                tell("error", "No camera or gallery app could be opened.");
                return true;
            }
        }
    }

    @Override
    protected void onActivityResult(int req, int result, Intent data) {
        super.onActivityResult(req, result, data);
        boolean ok = result == RESULT_OK;
        if (req == REQ_PICK || req == REQ_CAMERA) {
            if (fileCallback == null) return;
            Uri[] uris = null;
            if (ok && req == REQ_CAMERA && CameraFileProvider.file(this).length() > 0) {
                uris = new Uri[] {CameraFileProvider.URI};
            } else if (ok && req == REQ_PICK && data != null) {
                ClipData c = data.getClipData();
                if (c != null) {
                    uris = new Uri[c.getItemCount()];
                    for (int i = 0; i < uris.length; i++) uris[i] = c.getItemAt(i).getUri();
                } else if (data.getData() != null) {
                    uris = new Uri[] {data.getData()};
                }
            }
            fileCallback.onReceiveValue(uris);
            fileCallback = null;
            return;
        }
        if (!ok || data == null || data.getData() == null) {
            tell("cancelled", "");
            return;
        }
        Uri uri = data.getData();
        new Thread(() -> {
            try {
                if (req == REQ_FOLDER) {
                    try { WeeklyBackup.choose(this, uri); }
                    catch (SecurityException e) { tell("error", "That folder does not allow saving. Please choose another one."); return; }
                    tell("folder", "");
                    return;
                }
                if (req == REQ_EXPORT) {
                    try (OutputStream o = getContentResolver().openOutputStream(uri, "wt")) { vault.exportTo(o); }
                    tell("exported", "");
                } else if (req == REQ_IMPORT) {
                    try (InputStream i = getContentResolver().openInputStream(uri)) { vault.importFrom(i); }
                    tell("incoming", "");
                } else if (req == REQ_COPY) {
                    try (OutputStream o = getContentResolver().openOutputStream(uri, "wt")) {
                        Files.copy(vault.mediaFile(copyId).toPath(), o);
                    }
                    tell("copied", "");
                }
            } catch (IOException | RuntimeException e) {
                Log.w(TAG, "File request failed", e);
                tell("error", e.getMessage());
            }
        }).start();
    }

    // ---- Voice notes --------------------------------------------------------

    @Override
    public void onRequestPermissionsResult(int req, String[] perms, int[] results) {
        if (req == REQ_NOTIFY) { tell("notify", Reminders.allowed(this) ? "yes" : "no"); return; }
        if (req != REQ_MIC) return;
        if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) startRecorder();
        else tell("recfail", "Grimore needs the microphone permission to record. You can allow it in the phone's Settings, under Apps.");
    }

    private void startRecorder() {
        try {
            MediaRecorder r = Build.VERSION.SDK_INT >= 31 ? new MediaRecorder(this) : new MediaRecorder();
            recorder = r;
            r.setAudioSource(MediaRecorder.AudioSource.MIC);
            r.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4);
            r.setAudioEncoder(MediaRecorder.AudioEncoder.AAC);
            r.setAudioChannels(1);
            r.setAudioSamplingRate(44100);
            r.setAudioEncodingBitRate(96000);
            r.setOutputFile(vault.mediaFile(recordingId));
            r.prepare();
            r.start();
            applyAwake();
            tell("recording", recordingId);
        } catch (IOException | RuntimeException e) {
            Log.w(TAG, "Recording failed", e);
            if (recorder != null) recorder.release();
            recorder = null;
            tell("recfail", "The microphone could not be started. Another app may be using it.");
        }
    }

    private boolean stopRecorder() {
        MediaRecorder r = recorder;
        recorder = null;
        if (r == null) return false;
        applyAwake();
        try {
            r.stop();
            return true;
        } catch (RuntimeException e) { // thrown when nothing was captured
            return false;
        } finally {
            r.release();
        }
    }

    // ---- Lock ---------------------------------------------------------------

    private void askToUnlock(boolean enabling) {
        if (!getSystemService(KeyguardManager.class).isDeviceSecure()) {
            if (enabling) {
                tell("lockfail", "Set a screen lock on the phone first. Grimore uses your phone's own fingerprint or PIN.");
            } else { // the phone's lock was removed, so there is nothing left to check against
                locked = false;
                tell("unlocked", "");
            }
            return;
        }
        new BiometricPrompt.Builder(this)
            .setTitle(enabling ? "Turn on the Grimore lock" : "Unlock your grimoire")
            .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_WEAK | BiometricManager.Authenticators.DEVICE_CREDENTIAL)
            .build()
            .authenticate(new CancellationSignal(), getMainExecutor(), new BiometricPrompt.AuthenticationCallback() {
                @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult r) {
                    if (enabling) {
                        prefs.edit().putBoolean("lock", true).apply();
                        applySecureFlag();
                        tell("lockon", "");
                    } else {
                        locked = false;
                        tell("unlocked", "");
                    }
                }
                @Override public void onAuthenticationError(int code, CharSequence msg) {
                    tell("lockfail", "");
                }
            });
    }

    /** Everything the page may ask the phone to do. Calls arrive on a background thread. */
    private class Bridge {
        @JavascriptInterface public String getText(String name) {
            if (locked) return "";
            try { return vault.readText(name); }
            catch (IOException e) { Log.w(TAG, "read", e); return ""; }
        }
        @JavascriptInterface public boolean putText(String name, String text) {
            try { vault.writeText(name, text); return true; }
            catch (IOException e) { Log.w(TAG, "write", e); return false; }
        }
        @JavascriptInterface public boolean saveMedia(String id, String base64) {
            try { vault.writeMedia(id, Base64.decode(base64, Base64.DEFAULT)); return true; }
            catch (IOException | RuntimeException e) { Log.w(TAG, "media", e); return false; }
        }
        @JavascriptInterface public void deleteMedia(String id) {
            try { vault.deleteMedia(id); } catch (IOException e) { Log.w(TAG, "delete", e); }
        }
        @JavascriptInterface public void startRecording(String id) {
            runOnUiThread(() -> {
                recordingId = id;
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) startRecorder();
                else requestPermissions(new String[] {Manifest.permission.RECORD_AUDIO}, REQ_MIC);
            });
        }
        @JavascriptInterface public void stopRecording() {
            runOnUiThread(() -> {
                if (recorder != null) tell(stopRecorder() ? "recorded" : "recfail", "");
            });
        }
        @JavascriptInterface public int level() {
            MediaRecorder r = recorder;
            try { return r == null ? 0 : r.getMaxAmplitude(); } catch (RuntimeException e) { return 0; }
        }
        @JavascriptInterface public void exportBackup(String fileName) {
            create(REQ_EXPORT, "application/zip", fileName);
        }
        @JavascriptInterface public void importBackup() {
            runOnUiThread(() -> start(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), REQ_IMPORT));
        }
        @JavascriptInterface public String backupInfo() { return WeeklyBackup.info(MainActivity.this); }
        @JavascriptInterface public void chooseFolder() {
            // "Local only" leaves out cloud drives, so the copy stays on things the person owns.
            runOnUiThread(() -> start(new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).putExtra(Intent.EXTRA_LOCAL_ONLY, true)
                .addFlags(WeeklyBackup.FLAGS | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION), REQ_FOLDER));
        }
        @JavascriptInterface public void forgetFolder() { WeeklyBackup.forget(MainActivity.this); }
        @JavascriptInterface public void backupNow() {
            new Thread(() -> {
                int n = WeeklyBackup.go(getApplicationContext(), vault, this::step);
                tell(n < 0 ? "backupfail" : "backedup", String.valueOf(n));
            }).start();
        }
        /** Reads the newest list in the folder, and with `files` also copies back missing photos and recordings. */
        @JavascriptInterface public void readFolder(boolean files) {
            if (locked) return;
            new Thread(() -> {
                try {
                    TreeShelf shelf = new TreeShelf(MainActivity.this, WeeklyBackup.folder(MainActivity.this));
                    JSONObject list = FolderBackup.newest(shelf);
                    if (list == null) { tell("nobackup", ""); return; }
                    if (files) FolderBackup.fetch(shelf, list, vault, this::step);
                    vault.setIncoming(list.getJSONObject("data"));
                    tell("incoming", "");
                } catch (IOException | org.json.JSONException | RuntimeException e) {
                    Log.w(TAG, "Folder could not be read", e);
                    tell("error", "The backup folder could not be read. Check that it is still there and the drive is plugged in.");
                }
            }).start();
        }
        private void step(int done, int of) { tell("backupstep", (done + 1) + " of " + of); }
        @JavascriptInterface public String incoming() {
            if (locked) return "";
            try { return vault.readIncoming(); } catch (IOException e) { Log.w(TAG, "incoming", e); return ""; }
        }
        @JavascriptInterface public void clearIncoming() {
            try { vault.setIncoming(null); } catch (IOException e) { Log.w(TAG, "incoming", e); }
        }
        @JavascriptInterface public boolean hasMedia(String id) {
            try { return vault.mediaFile(id).exists(); } catch (IOException e) { return false; }
        }
        @JavascriptInterface public void copyOut(String id, String fileName) {
            copyId = id;
            create(REQ_COPY, mime(id), fileName);
        }
        private void create(int req, String type, String name) {
            runOnUiThread(() -> start(new Intent(Intent.ACTION_CREATE_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE).setType(type).putExtra(Intent.EXTRA_TITLE, name), req));
        }
        private void start(Intent i, int req) {
            try { startActivityForResult(i, req); }
            catch (RuntimeException e) { tell("error", "The phone's file picker could not be opened."); }
        }
        @JavascriptInterface public boolean isLocked() { return locked; }
        @JavascriptInterface public boolean lockEnabled() { return prefs.getBoolean("lock", false); }
        @JavascriptInterface public void unlock() { runOnUiThread(() -> askToUnlock(false)); }
        @JavascriptInterface public void lockNow() { if (lockEnabled()) { locked = true; tell("locked", ""); } }
        @JavascriptInterface public void setLock(boolean on) {
            runOnUiThread(() -> {
                if (on) { askToUnlock(true); return; }
                if (locked) return;
                prefs.edit().putBoolean("lock", false).apply();
                applySecureFlag();
                tell("lockoff", "");
            });
        }
        @JavascriptInterface public void buzz(int ms) {
            Vibrator v = getSystemService(Vibrator.class);
            if (v != null && v.hasVibrator()) v.vibrate(VibrationEffect.createOneShot(Math.max(1, Math.min(ms, 200)), VibrationEffect.DEFAULT_AMPLITUDE));
        }
        @JavascriptInterface public void keepAwake(boolean on) { runOnUiThread(() -> { keepAwake = on; applyAwake(); }); }
        @JavascriptInterface public void putAlmanac(String json) { Reminders.save(getApplicationContext(), json); }
        @JavascriptInterface public String notifyInfo() {
            boolean pin = getSystemService(android.appwidget.AppWidgetManager.class).isRequestPinAppWidgetSupported();
            return "{\"can\":true,\"allowed\":" + Reminders.allowed(MainActivity.this) + ",\"widget\":" + pin + "}";
        }
        @JavascriptInterface public void askNotify() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                    requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIFY);
                else tell("notify", Reminders.allowed(MainActivity.this) ? "yes" : "no");
            });
        }
        @JavascriptInterface public void testReminder() {
            Reminders.show(getApplicationContext(), "This is a test", "Your moon and festival reminders will look like this.", 1, "moon");
        }
        @JavascriptInterface public void pinWidget() {
            getSystemService(android.appwidget.AppWidgetManager.class).requestPinAppWidget(
                new android.content.ComponentName(MainActivity.this, MoonWidget.class), null, null);
        }
        /** Which window to open, told once. */
        @JavascriptInterface public String launchTarget() { String t = target; target = ""; return t; }
        @JavascriptInterface public void quit() { runOnUiThread(() -> finishAndRemoveTask()); }
    }
}
