package com.dislicark.app;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.ConsoleMessage;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Tek ekranlı uygulama: web klasöründeki sayfayı gösterir, dosyaları İndirilenler klasörüne yazar. */
public class Ana extends Activity {
  private static final int YER_SEC = 1;
  private static final int GORUNTU_SEC = 2;
  private WebView web;
  private volatile Uri son;
  private volatile byte[] bekleyen;
  private volatile String tur = "application/octet-stream";
  private ValueCallback<Uri[]> secim;
  private Uri cekilen;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    // Yalnız debuggable derlemede açılır (android/dene.sh)
    if ((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setTextZoom(100);
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onConsoleMessage(ConsoleMessage m) {
        Log.i("DisliCark", m.messageLevel() + " " + m.message());
        return true;
      }
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (secim != null) secim.onReceiveValue(null);
        secim = cb;
        goruntuSec();
        return true;
      }
    });
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if ("https".equals(r.getUrl().getScheme())) {
          try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) { Log.w("DisliCark", e); }
        }
        return true;
      }
    });
    web.addJavascriptInterface(new Kayit(), "AndroidKayit");
    web.loadUrl("file:///android_asset/index.html");
    setContentView(web);
  }

  @Override protected void onDestroy() {
    web.destroy();
    super.onDestroy();
  }

  /** Galeri, dosyalar veya kamera. Kamera uygulaması çekimi yapar, bu uygulama kamera izni istemez. */
  private void goruntuSec() {
    Intent sec = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES, new String[] {"image/*", "video/*"});
    Intent ac = Intent.createChooser(sec, "Fotoğraf veya video seç");
    cekilen = null;
    if (Build.VERSION.SDK_INT >= 29) {
      try {
        ContentValues v = new ContentValues();
        v.put(MediaStore.MediaColumns.DISPLAY_NAME, "disli_" + System.currentTimeMillis() + ".jpg");
        v.put(MediaStore.MediaColumns.MIME_TYPE, "image/jpeg");
        cekilen = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
      } catch (Exception e) { Log.w("DisliCark", e); }
    }
    Intent video = new Intent(MediaStore.ACTION_VIDEO_CAPTURE).putExtra(MediaStore.EXTRA_DURATION_LIMIT, 15);
    if (cekilen != null) {
      Intent foto = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, cekilen).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
      foto.setClipData(android.content.ClipData.newRawUri("", cekilen));
      ac.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[] {foto, video});
    } else ac.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[] {video});
    try { startActivityForResult(ac, GORUNTU_SEC); } catch (Exception e) { Log.e("DisliCark", "secim", e); goruntuBitti(RESULT_CANCELED, null); }
  }

  private void goruntuBitti(int sonuc, Intent veri) {
    Uri u = null;
    if (sonuc == RESULT_OK) u = veri != null && veri.getData() != null ? veri.getData() : cekilen;
    // Kamera kullanılmadıysa boş galeri kaydını sil
    if (cekilen != null && !cekilen.equals(u)) try { getContentResolver().delete(cekilen, null, null); } catch (Exception e) { Log.w("DisliCark", e); }
    cekilen = null;
    if (secim != null) secim.onReceiveValue(u == null ? null : new Uri[] {u});
    secim = null;
  }

  private void yaz(Uri u, byte[] veri) throws Exception {
    try (OutputStream o = getContentResolver().openOutputStream(u)) {
      o.write(veri);
    }
  }

  private static String hata(Exception e) {
    Log.e("DisliCark", "kayit", e);
    return e.getMessage() == null ? e.toString() : e.getMessage();
  }

  private class Kayit {
    @JavascriptInterface public String kaydet(String ad, String metin) {
      if (ad == null || metin == null || !ad.matches("[\\w.-]+\\.(step|dxf)")) return "geçersiz dosya";
      return dosya(ad, "application/octet-stream", metin.getBytes(StandardCharsets.UTF_8));
    }

    @JavascriptInterface public String kaydetPdf(String ad, String b64) {
      if (ad == null || b64 == null || !ad.matches("[\\w.-]+\\.pdf")) return "geçersiz dosya";
      try { return dosya(ad, "application/pdf", android.util.Base64.decode(b64, android.util.Base64.DEFAULT)); } catch (IllegalArgumentException e) { return hata(e); }
    }

    private String dosya(String ad, String mime, byte[] metin) {
      tur = mime;
      son = null;
      if (Build.VERSION.SDK_INT < 29) {
        // Android 9 ve öncesi: yeri kullanıcı seçer, depolama izni gerekmez
        bekleyen = metin;
        final Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime).putExtra(Intent.EXTRA_TITLE, ad);
        runOnUiThread(() -> { try { startActivityForResult(i, YER_SEC); } catch (Exception e) { bildir("Dosya kaydedilemedi: " + hata(e)); } });
        return "sec";
      }
      ContentResolver c = getContentResolver();
      Uri u = null;
      try {
        ContentValues v = new ContentValues();
        v.put(MediaStore.MediaColumns.DISPLAY_NAME, ad);
        v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
        v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
        v.put(MediaStore.MediaColumns.IS_PENDING, 1);
        u = c.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
        if (u == null) return "İndirilenler klasörü açılamadı";
        yaz(u, metin);
        ContentValues bitti = new ContentValues();
        bitti.put(MediaStore.MediaColumns.IS_PENDING, 0);
        c.update(u, bitti, null, null);
        son = u;
        return "ok";
      } catch (Exception e) {
        if (u != null) c.delete(u, null, null);
        return hata(e);
      }
    }

    @JavascriptInterface public void paylas() {
      final Uri u = son;
      if (u == null) return;
      runOnUiThread(() -> startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType(tur).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), "Paylaş")));
    }
  }

  private void bildir(String m) {
    web.evaluateJavascript("document.getElementById('note').textContent=" + org.json.JSONObject.quote(m), null);
  }

  @Override protected void onActivityResult(int istek, int sonuc, Intent veri) {
    super.onActivityResult(istek, sonuc, veri);
    if (istek == GORUNTU_SEC) { goruntuBitti(sonuc, veri); return; }
    if (istek != YER_SEC) return;
    byte[] metin = bekleyen;
    bekleyen = null;
    if (sonuc != RESULT_OK || veri == null || veri.getData() == null) { bildir("Kaydetme iptal edildi."); return; }
    if (metin == null) { bildir("Dosya hazır değil, tekrar kaydet."); return; }
    try { yaz(veri.getData(), metin); bildir("Dosya kaydedildi."); } catch (Exception e) { bildir("Dosya kaydedilemedi: " + hata(e)); }
  }
}
