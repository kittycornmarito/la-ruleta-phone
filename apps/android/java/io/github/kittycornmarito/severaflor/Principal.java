package io.github.kittycornmarito.severaflor;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/** Severa Flor en una app: el juego va adentro y se sirve con la misma dirección de la página, así los QR y las salas son los mismos. */
public class Principal extends Activity {
  static final String SERVIDOR = "kittycornmarito.github.io", CARPETA = "/la-ruleta-phone/";
  private FrameLayout caja;
  private WebView web;
  private TextToSpeech voz;
  private volatile boolean hayVoz;

  @Override protected void onCreate(Bundle guardado) {
    super.onCreate(guardado);
    WindowManager.LayoutParams p = getWindow().getAttributes();
    if (Build.VERSION.SDK_INT >= 28) p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
    getWindow().setAttributes(p);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); // nadie quiere que la mesa se apague a mitad de un reto
    caja = new FrameLayout(this);
    caja.setBackgroundColor(getColor(R.color.rojo));
    setContentView(caja);
    if (Build.VERSION.SDK_INT >= 30) {
      getWindow().setDecorFitsSystemWindows(false);
      caja.setOnApplyWindowInsetsListener((v, i) -> { v.setPadding(0, 0, 0, i.getInsets(WindowInsets.Type.ime()).bottom); return i; }); // que el teclado no tape lo que se escribe
    }
    voz = new TextToSpeech(this, ok -> hayVoz = ok == TextToSpeech.SUCCESS && voz.setLanguage(new Locale("es")) >= TextToSpeech.LANG_AVAILABLE);
    abrir();
  }

  /** El navegador de las apps no sabe leer en voz alta: lo hace el celular. */
  private class Voz {
    @JavascriptInterface public void decir(String texto) { if (hayVoz) voz.speak(texto, TextToSpeech.QUEUE_FLUSH, null, "severa"); }
    @JavascriptInterface public void callar() { if (hayVoz) voz.stop(); }
  }

  private void abrir() {
    web = new WebView(this);
    web.setBackgroundColor(getColor(R.color.rojo));
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setTextZoom(100);
    s.setUserAgentString(s.getUserAgentString() + " SeveraFlorApp/1");
    web.addJavascriptInterface(new Voz(), "VozApp");
    web.setWebChromeClient(new WebChromeClient());
    web.setWebViewClient(new Cliente());
    caja.addView(web, new FrameLayout.LayoutParams(-1, -1));
    web.loadUrl("https://" + SERVIDOR + CARPETA);
  }

  private class Cliente extends WebViewClient {
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
      Uri u = r.getUrl();
      if (!SERVIDOR.equals(u.getHost())) return null;
      String ruta = u.getPath() == null ? "" : u.getPath();
      String archivo = ruta.startsWith(CARPETA) ? ruta.substring(CARPETA.length()) : "";
      if (ruta.equals(CARPETA)) archivo = "index.html";
      Map<String, String> cab = new HashMap<>();
      cab.put("Cache-Control", "no-store");
      try {
        if (archivo.isEmpty() || archivo.contains("..")) throw new IOException(ruta);
        String tipo = archivo.endsWith(".html") ? "text/html" : archivo.endsWith(".css") ? "text/css" : "text/javascript";
        return new WebResourceResponse(tipo, "utf-8", 200, "OK", cab, getAssets().open("web/" + archivo));
      } catch (IOException e) {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", cab, new ByteArrayInputStream(new byte[0]));
      }
    }

    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
      Uri u = r.getUrl();
      if (!r.isForMainFrame() || (SERVIDOR.equals(u.getHost()) && String.valueOf(u.getPath()).startsWith(CARPETA))) return false;
      if ("https".equals(u.getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException e) { /* sin navegador */ }
      return true;
    }

    @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { // al celular le faltó memoria: se abre otra vez y la partida sigue guardada
      caja.removeView(v);
      v.destroy();
      abrir();
      return true;
    }
  }

  // Atrás cierra la hoja abierta, o toca el «Atrás» que se vea; si no hay nada, deja la app en segundo plano sin perder la partida
  static final String ATRAS = "(()=>{const h=[...document.querySelectorAll('dialog[open]')].pop();"
      + "if(h){if(h.dispatchEvent(new Event('cancel',{cancelable:true})))h.close();return 1}"
      + "const b=['btnAtras','btnAtrasUno','btnVolverPortada'].map(i=>document.getElementById(i)).find(x=>x&&x.offsetParent);"
      + "if(b){b.click();return 1}return 0})()";

  @Override public boolean dispatchKeyEvent(KeyEvent e) {
    if (e.getKeyCode() != KeyEvent.KEYCODE_BACK) return super.dispatchKeyEvent(e);
    if (e.getAction() == KeyEvent.ACTION_UP && !e.isCanceled()) web.evaluateJavascript(ATRAS, r -> { if (!"1".equals(r)) moveTaskToBack(true); });
    return true;
  }

  @Override public void onWindowFocusChanged(boolean tiene) {
    super.onWindowFocusChanged(tiene);
    if (!tiene) return;
    if (Build.VERSION.SDK_INT >= 30) {
      WindowInsetsController c = getWindow().getInsetsController();
      if (c == null) return;
      c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
      c.hide(WindowInsets.Type.systemBars());
    } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION);
  }

  @Override protected void onPause() { super.onPause(); if (hayVoz) voz.stop(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() { caja.removeAllViews(); web.destroy(); voz.shutdown(); super.onDestroy(); }
}
