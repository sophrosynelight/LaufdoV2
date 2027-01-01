package io.github.sophrosynelight.laufdo;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.webkit.*;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.*;
import org.json.JSONArray;
import org.json.JSONObject;

/** Hülle um die Web-App. Alle Dateien kommen aus dem APK, unter einer festen Adresse, die nie ins Netz geht. */
public class MainActivity extends Activity {
    static final String HOST = "appassets.androidplatform.net";
    static final int OEFFNEN = 1, SPEICHERN = 2;
    private WebView web;
    private ValueCallback<Uri[]> wahl;
    private OutputStream ziel;
    private final List<Uri> eingang = new ArrayList<>();
    private int gemeldet = 0;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.grund));
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        web.addJavascriptInterface(new Bruecke(), "LaufdoAndroid");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return HOST.equals(r.getUrl().getHost()) ? liefere(r.getUrl()) : null; }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (HOST.equals(r.getUrl().getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (ActivityNotFoundException e) { /* kein Browser */ }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (wahl != null) wahl.onReceiveValue(null);
                wahl = cb;
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                try { startActivityForResult(i, OEFFNEN); } catch (ActivityNotFoundException e) { wahl = null; return false; }
                return true;
            }
        });
        nimm(getIntent());
        web.loadUrl("https://" + HOST + "/index.html");
    }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); if (nimm(i)) web.evaluateJavascript("dispatchEvent(new Event('laufdo-eingang'))", null); }

    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }

    /** Dateien, die über «Teilen» kommen */
    private boolean nimm(Intent i) {
        if (i == null) return false;
        List<Uri> l = new ArrayList<>();
        if (Intent.ACTION_SEND.equals(i.getAction())) { Uri u = i.getParcelableExtra(Intent.EXTRA_STREAM); if (u != null) l.add(u); }
        if (Intent.ACTION_SEND_MULTIPLE.equals(i.getAction())) { List<Uri> m = i.getParcelableArrayListExtra(Intent.EXTRA_STREAM); if (m != null) l.addAll(m); }
        l.removeIf(u -> !"content".equals(u.getScheme()));
        synchronized (eingang) { eingang.addAll(l); }
        return !l.isEmpty();
    }

    private WebResourceResponse liefere(Uri u) {
        String p = u.getPath();
        try {
            if (p != null && p.startsWith("/eingang/")) {
                Uri q; synchronized (eingang) { q = eingang.get(Integer.parseInt(p.substring(9))); }
                return antwort(200, "application/octet-stream", getContentResolver().openInputStream(q));
            }
            if (p == null || p.contains("..")) throw new java.io.FileNotFoundException();
            if (p.equals("/")) p = "/index.html";
            return antwort(200, typ(p), getAssets().open("www" + p));
        } catch (Exception e) { return antwort(404, "text/plain", new ByteArrayInputStream(new byte[0])); }
    }
    private static WebResourceResponse antwort(int c, String typ, InputStream s) { return new WebResourceResponse(typ, typ.startsWith("text/") || typ.endsWith("json") ? "utf-8" : null, c, c == 200 ? "OK" : "Not Found", Collections.singletonMap("Cache-Control", "no-store"), s); }
    private static String typ(String p) { return p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".css") ? "text/css" : p.endsWith(".png") ? "image/png" : p.endsWith(".woff") ? "font/woff" : p.endsWith(".webmanifest") ? "application/manifest+json" : "text/plain"; }

    @Override protected void onActivityResult(int code, int res, Intent d) {
        super.onActivityResult(code, res, d);
        if (code == OEFFNEN && wahl != null) {
            List<Uri> l = new ArrayList<>();
            if (res == RESULT_OK && d != null) { if (d.getClipData() != null) for (int i = 0; i < d.getClipData().getItemCount(); i++) l.add(d.getClipData().getItemAt(i).getUri()); else if (d.getData() != null) l.add(d.getData()); }
            wahl.onReceiveValue(l.isEmpty() ? null : l.toArray(new Uri[0]));
            wahl = null;
        }
        if (code == SPEICHERN) {
            boolean ok = false;
            if (res == RESULT_OK && d != null && d.getData() != null) try { ziel = getContentResolver().openOutputStream(d.getData(), "wt"); ok = ziel != null; } catch (Exception e) { /* ok bleibt false */ }
            web.evaluateJavascript("laufdoZiel(" + ok + ")", null);
        }
    }

    /** Wird von android.js benutzt: Dateien sichern und geteilte Dateien übernehmen */
    class Bruecke {
        @JavascriptInterface public void speichern(String name, String typ) {
            runOnUiThread(() -> { try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(typ).putExtra(Intent.EXTRA_TITLE, name), SPEICHERN); } catch (ActivityNotFoundException e) { web.evaluateJavascript("laufdoZiel(false)", null); } });
        }
        @JavascriptInterface public boolean schreibe(String b64) { try { ziel.write(Base64.decode(b64, Base64.NO_WRAP)); return true; } catch (Exception e) { return false; } }
        @JavascriptInterface public boolean fertig() { try { ziel.close(); ziel = null; return true; } catch (Exception e) { return false; } }
        /** Bildschirm an lassen, solange Karten geladen werden */
        @JavascriptInterface public void wach(boolean an) { runOnUiThread(() -> { if (an) getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); }); }
        @JavascriptInterface public String eingang() {
            JSONArray a = new JSONArray();
            synchronized (eingang) { for (; gemeldet < eingang.size(); gemeldet++) try { a.put(new JSONObject().put("n", gemeldet).put("name", name(eingang.get(gemeldet)))); } catch (Exception e) { /* überspringen */ } }
            return a.toString();
        }
        private String name(Uri u) { try (Cursor c = getContentResolver().query(u, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) { if (c != null && c.moveToFirst() && c.getString(0) != null) return c.getString(0); } catch (Exception e) { /* ohne Namen */ } return "datei.fit"; }
    }
}
