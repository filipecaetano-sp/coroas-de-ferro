package br.com.valedouro.coroas;
import android.app.*;
import android.os.*;
import android.content.*;
import android.webkit.*;
import android.net.Uri;
import android.view.*;
import android.util.Base64;
import android.security.keystore.*;
import java.io.*;
import java.security.KeyStore;
import java.util.*;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;
// Casca do jogo: página local num WebView, entrada pelo navegador do sistema e cofre da sessão no Keystore.
// Sem expressões lambda: o compilador de DEX do Ubuntu (dx) também precisa aceitar este arquivo (docs/BUILD.md).
public class Main extends Activity {
 static final String PAGINA="https://game.invalid/index.html",ORIGEM="game.invalid";
 // Único endereço que o jogo pode mandar o navegador abrir, e único retorno aceito.
 static final String ENTRADA="https://bnfpmlyxfrcfcabwtijs.supabase.co/auth/v1/authorize?";
 static final String CHAVE="coroas_sessao",GUARDA="cofre";
 // A página só carrega o que veio com ela; a rede serve apenas para conversar com o Auth e com o reino, sempre cifrada.
 static final String POLITICA="default-src 'self' 'unsafe-inline' data: blob:; connect-src 'self' data: blob: https: wss:; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'";
 WebView w; String body; ValueCallback<Uri[]> callback; String retorno="";static String guardado;
 protected void onCreate(Bundle b){
  super.onCreate(b); w=new WebView(this);
  final android.widget.FrameLayout root=new android.widget.FrameLayout(this);root.setBackgroundColor(0xff181916);root.addView(w);setContentView(root);
  root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener(){public WindowInsets onApplyWindowInsets(View v,WindowInsets i){
   if(Build.VERSION.SDK_INT>=30){android.graphics.Insets bars=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());v.setPadding(bars.left,bars.top,bars.right,bars.bottom);return WindowInsets.CONSUMED;}
   v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());return i.consumeSystemWindowInsets();}});
  root.requestApplyInsets();
  WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setGeolocationEnabled(false);
  w.addJavascriptInterface(this,"Android");
  w.setWebViewClient(new WebViewClient(){
   // Nenhuma navegação sai do jogo dentro do WebView. Recarregar a própria página passa por aqui e precisa seguir: barrada, ela
   // é cancelada sem erro nenhum, e escolher o reino, trocar de campanha ou sair da conta não faziam nada (0.76.0 e 0.76.1).
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return !(r.isForMainFrame()&&PAGINA.equals(r.getUrl().toString()));}
   // O sistema pode encerrar o motor da página com o jogo em segundo plano (memória). Sem isto, o aplicativo inteiro cai.
   public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail d){if(v==w){w=null;((ViewGroup)v.getParent()).removeView(v);v.destroy();recreate();}return true;}
   public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
    Uri u=r.getUrl();
    if(PAGINA.equals(u.toString()))try{
     Map<String,String> h=new HashMap<String,String>();h.put("Content-Security-Policy",POLITICA);h.put("Referrer-Policy","no-referrer");h.put("X-Content-Type-Options","nosniff");
     return new WebResourceResponse("text/html","UTF-8",200,"OK",h,getAssets().open("index.html"));
    }catch(IOException ignored){}
    if("https".equals(u.getScheme())&&!ORIGEM.equals(u.getHost())&&!r.isForMainFrame())return null;
    return new WebResourceResponse("text/plain","UTF-8",null);}
  });
  w.setWebChromeClient(new WebChromeClient(){
   public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams p){
    if(callback!=null)callback.onReceiveValue(null);callback=cb;
    startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE),2);return true;}
  });
  receber(getIntent());
  w.loadUrl(PAGINA);
 }
 // ---------- entrada pelo navegador ----------
 protected void onNewIntent(Intent i){super.onNewIntent(i);receber(i);}
 void receber(Intent i){
  if(i==null||!Intent.ACTION_VIEW.equals(i.getAction())||(i.getFlags()&Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY)!=0)return;
  Uri u=i.getData();setIntent(new Intent());
  if(u==null||!"coroasdeferro".equals(u.getScheme())||!"auth".equals(u.getHost())||!"/callback".equals(u.getPath())||u.toString().length()>4096)return;
  synchronized(this){retorno=u.toString();}
  // O endereço não entra em código: a página é avisada e vem buscar. Se ainda não carregou, busca ao abrir.
  if(w!=null)w.evaluateJavascript("typeof entradaRetorno==='function'&&void entradaRetorno()",null);
 }
 // Reabre o jogo do começo. Carga pedida pelo aplicativo não depende de a página conseguir se recarregar.
 @JavascriptInterface public void reabrir(){runOnUiThread(new Runnable(){public void run(){if(w!=null)w.loadUrl(PAGINA);}});}
 @JavascriptInterface public synchronized String retornoEntrada(){String r=retorno;retorno="";return r;}
 @JavascriptInterface public boolean abrirEntrada(String endereco){
  if(endereco==null||!endereco.startsWith(ENTRADA)||endereco.length()>4096)return false;
  // Aba personalizada do navegador do aparelho; sem suporte a ela, abre o navegador comum.
  Intent i=new Intent(Intent.ACTION_VIEW,Uri.parse(endereco)).addCategory(Intent.CATEGORY_BROWSABLE);
  Bundle b=new Bundle();b.putBinder("android.support.customtabs.extra.SESSION",null);b.putInt("android.support.customtabs.extra.TOOLBAR_COLOR",0xff181916);i.putExtras(b);
  try{startActivity(i);return true;}catch(ActivityNotFoundException e){return false;}
 }
 // ---------- cofre da sessão ----------
 SecretKey chave() throws Exception{
  KeyStore k=KeyStore.getInstance("AndroidKeyStore");k.load(null);
  java.security.Key x=k.getKey(CHAVE,null);if(x!=null)return (SecretKey)x;
  KeyGenerator g=KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES,"AndroidKeyStore");
  g.init(new KeyGenParameterSpec.Builder(CHAVE,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setKeySize(256).build());
  return g.generateKey();
 }
 // Chave inutilizada pelo sistema (acontece após restaurar ou atualizar o aparelho): descarta e cria outra. Se nem assim cifrar,
 // a sessão fica só na memória deste processo: nunca em texto aberto, e a pessoa não volta para a tela de entrada ao recarregar.
 @JavascriptInterface public synchronized boolean cofreGravar(String texto){
  SharedPreferences p=getSharedPreferences(GUARDA,MODE_PRIVATE);
  if(texto==null||texto.length()>65536)return false;
  for(int n=0;n<2;n++)try{
   Cipher c=Cipher.getInstance("AES/GCM/NoPadding");c.init(Cipher.ENCRYPT_MODE,chave());
   byte[] iv=c.getIV(),d=c.doFinal(texto.getBytes("UTF-8")),t=new byte[1+iv.length+d.length];
   t[0]=(byte)iv.length;System.arraycopy(iv,0,t,1,iv.length);System.arraycopy(d,0,t,1+iv.length,d.length);
   guardado=null;return p.edit().putString("s",Base64.encodeToString(t,Base64.NO_WRAP)).commit();
  }catch(Exception e){if(n==0)try{KeyStore k=KeyStore.getInstance("AndroidKeyStore");k.load(null);k.deleteEntry(CHAVE);}catch(Exception outra){}}
  p.edit().remove("s").commit();guardado=texto;return false;
 }
 @JavascriptInterface public synchronized String cofreLer(){
  if(guardado!=null)return guardado;
  SharedPreferences p=getSharedPreferences(GUARDA,MODE_PRIVATE);String v=p.getString("s",null);if(v==null)return "";
  // O cofre do sistema pode estar ocupado por um instante: só depois da segunda falha a sessão é dada por ilegível.
  for(int n=0;n<2;n++)try{
   byte[] t=Base64.decode(v,Base64.NO_WRAP);int i=t[0];
   Cipher c=Cipher.getInstance("AES/GCM/NoPadding");c.init(Cipher.DECRYPT_MODE,chave(),new GCMParameterSpec(128,t,1,i));
   return new String(c.doFinal(t,1+i,t.length-1-i),"UTF-8");
  }catch(Exception e){if(n==0)SystemClock.sleep(60);}
  p.edit().remove("s").commit();return "";
 }
 // ---------- exportar e importar a campanha ----------
 @JavascriptInterface public void save(final String data){salvar("Valedouro.json",data);}
 // Exportação com nome próprio: só JSON ou CSV, e quem escolhe a pasta é a pessoa, no seletor do Android.
 @JavascriptInterface public void salvar(final String nome,final String data){
  if(nome==null||data==null||!nome.matches("[A-Za-z0-9-]{1,60}\\.(json|csv)"))return;
  runOnUiThread(new Runnable(){public void run(){body=data;startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(nome.endsWith(".csv")?"text/csv":"application/json").putExtra(Intent.EXTRA_TITLE,nome),1);}});
 }
 protected void onActivityResult(int id,int result,Intent d){
  super.onActivityResult(id,result,d);Uri u=result==RESULT_OK&&d!=null?d.getData():null;
  if(id==2&&callback!=null){callback.onReceiveValue(u==null?null:new Uri[]{u});callback=null;}
  if(id==1&&u!=null)try{OutputStream o=getContentResolver().openOutputStream(u);try{o.write(body.getBytes("UTF-8"));}finally{o.close();}}catch(Exception e){android.widget.Toast.makeText(this,"Erro ao exportar",1).show();}
 }
 public void onBackPressed(){if(w==null)return;w.evaluateJavascript("window.backGame && backGame()",new ValueCallback<String>(){public void onReceiveValue(String r){if(!"true".equals(r))moveTaskToBack(true);}});}
 protected void onPause(){if(w!=null)w.onPause();super.onPause();}
 protected void onResume(){super.onResume();if(w!=null)w.onResume();}
 // Atividade recriada: a página antiga não pode continuar viva, gravando na mesma campanha e usando a mesma sessão.
 protected void onDestroy(){if(w!=null){WebView v=w;w=null;((ViewGroup)v.getParent()).removeView(v);v.destroy();}super.onDestroy();}
}
