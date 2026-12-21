package br.com.valedouro.coroas;
import android.app.*;
import android.os.*;
import android.content.*;
import android.webkit.*;
import android.net.Uri;
import android.view.*;
import java.io.*;
public class Main extends Activity {
 WebView w; String body; ValueCallback<Uri[]> callback;
 final String url="https://game.invalid/index.html";
 protected void onCreate(Bundle b){
 super.onCreate(b); w=new WebView(this);android.widget.FrameLayout root=new android.widget.FrameLayout(this);root.setBackgroundColor(0xff181916);root.addView(w);setContentView(root);
 root.setOnApplyWindowInsetsListener((v,i)->{if(Build.VERSION.SDK_INT>=30){android.graphics.Insets bars=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());v.setPadding(bars.left,bars.top,bars.right,bars.bottom);return WindowInsets.CONSUMED;} v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());return i.consumeSystemWindowInsets();});root.requestApplyInsets();
 WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
 w.addJavascriptInterface(this,"Android");
 w.setWebViewClient(new WebViewClient(){
 public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
 public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
 try{if(url.equals(r.getUrl().toString()))return new WebResourceResponse("text/html","UTF-8",getAssets().open("index.html"));}catch(Exception ignored){}
 return new WebResourceResponse("text/plain","UTF-8",null);}
 });
 w.setWebChromeClient(new WebChromeClient(){
 public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams p){
 if(callback!=null)callback.onReceiveValue(null);callback=cb;
 startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE),2);return true;}
 });
 w.loadUrl(url);
 }
 @JavascriptInterface public void save(String data){runOnUiThread(()->{body=data;startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("application/json").putExtra(Intent.EXTRA_TITLE,"Valedouro.json"),1);});}
 protected void onActivityResult(int id,int result,Intent d){
 super.onActivityResult(id,result,d);Uri u=result==RESULT_OK&&d!=null?d.getData():null;
 if(id==2&&callback!=null){callback.onReceiveValue(u==null?null:new Uri[]{u});callback=null;}
 if(id==1&&u!=null)try(OutputStream stream=getContentResolver().openOutputStream(u)){stream.write(body.getBytes("UTF-8"));}catch(Exception e){android.widget.Toast.makeText(this,"Erro ao exportar",1).show();}
 }
 public void onBackPressed(){w.evaluateJavascript("window.backGame && backGame()",r->{if(!"true".equals(r))moveTaskToBack(true);});}
 protected void onPause(){w.onPause();super.onPause();}
 protected void onResume(){super.onResume();w.onResume();}
}
