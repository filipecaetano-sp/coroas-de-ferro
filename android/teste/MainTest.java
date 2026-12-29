package br.com.valedouro.coroas;
import static org.junit.Assert.*;
import android.content.*;
import android.net.Uri;
import org.junit.*;
import org.junit.runner.RunWith;
import org.robolectric.*;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;
@RunWith(RobolectricTestRunner.class) @Config(sdk=34,manifest=Config.NONE)
public class MainTest{
 static Intent v(String u){return new Intent(Intent.ACTION_VIEW,Uri.parse(u));}
 @Test public void retornos(){
  String bom="coroasdeferro://auth/callback?code=abc-123";
  ActivityController<Main> c=Robolectric.buildActivity(Main.class,v(bom)).create();Main m=c.get();
  assertEquals(bom,m.retornoEntrada());assertEquals("",m.retornoEntrada());
  assertNull(m.getIntent().getData());
  for(String r:new String[]{"coroasdeferro://auth/outro?code=1","coroasdeferro://mal/callback?code=1","https://auth/callback?code=1","outro://auth/callback?code=1"}){c.newIntent(v(r));assertEquals(r,"",m.retornoEntrada());}
  c.newIntent(v(bom).addFlags(Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY));assertEquals("",m.retornoEntrada());
  c.newIntent(new Intent(Intent.ACTION_MAIN));assertEquals("",m.retornoEntrada());
  c.newIntent(v(bom+"2"));assertEquals(bom+"2",m.retornoEntrada());
  assertEquals("https://game.invalid/index.html",Shadows.shadowOf(m.w).getLastLoadedUrl());
 }
 @Test public void navegador(){
  Main m=Robolectric.buildActivity(Main.class).create().get();
  for(String r:new String[]{null,"","https://mal.example/","javascript:alert(1)","intent://x","https://bnfpmlyxfrcfcabwtijs.supabase.co.mal.example/auth/v1/authorize?x","https://bnfpmlyxfrcfcabwtijs.supabase.co/auth/v1/user"})assertFalse(m.abrirEntrada(r));
  assertNull(Shadows.shadowOf(m).getNextStartedActivity());
  assertTrue(m.abrirEntrada(Main.ENTRADA+"provider=google"));
  Intent i=Shadows.shadowOf(m).getNextStartedActivity();assertEquals(Intent.ACTION_VIEW,i.getAction());assertTrue(i.getExtras().containsKey("android.support.customtabs.extra.SESSION"));
 }
 @Test public void cofreSemKeystoreNaoGravaAberto(){
  // Sem Keystore a sessão não pode ir parar em texto aberto.
  Main m=Robolectric.buildActivity(Main.class).create().get();m.cofreGravar("segredo");
  assertFalse(m.getSharedPreferences("cofre",0).getAll().toString().contains("segredo"));
  // Fica só na memória do processo, para a recarga da página não expulsar quem acabou de entrar; sair apaga.
  assertEquals("segredo",m.cofreLer());m.cofreGravar("");assertEquals("",m.cofreLer());
 }
 static android.webkit.WebResourceRequest pede(String u,boolean topo){return new android.webkit.WebResourceRequest(){
  public Uri getUrl(){return Uri.parse(u);}public boolean isForMainFrame(){return topo;}public boolean isRedirect(){return false;}public boolean hasGesture(){return true;}
  public String getMethod(){return "GET";}public java.util.Map<String,String> getRequestHeaders(){return new java.util.HashMap<>();}};}
 @Test public void recarregarAPaginaDoJogo(){
  // Barrar a recarga da própria página deixava a escolha do reino sem efeito, sem erro nenhum.
  Main m=Robolectric.buildActivity(Main.class).create().get();String jogo="https://game.invalid/index.html";
  android.webkit.WebViewClient c=Shadows.shadowOf(m.w).getWebViewClient();
  assertFalse("recarregar segue",c.shouldOverrideUrlLoading(m.w,pede(jogo,true)));
  for(String u:new String[]{"https://mal.example/","https://game.invalid/outra.html",jogo+"?x=1","http://game.invalid/index.html","intent://x","file:///data/x"})assertTrue(u,c.shouldOverrideUrlLoading(m.w,pede(u,true)));
  assertTrue("quadro interno",c.shouldOverrideUrlLoading(m.w,pede(jogo,false)));
  m.w.loadUrl("about:blank");m.reabrir();Shadows.shadowOf(android.os.Looper.getMainLooper()).idle();
  assertEquals(jogo,Shadows.shadowOf(m.w).getLastLoadedUrl());
 }
 @Test public void exportar(){
  Main m=Robolectric.buildActivity(Main.class).create().get();
  for(String n:new String[]{null,"","x.apk","../x.json","a/b.csv","x.json.html","x"}){m.salvar(n,"1");Shadows.shadowOf(android.os.Looper.getMainLooper()).idle();assertNull(n,Shadows.shadowOf(m).getNextStartedActivity());}
  String[][] casos={{"coroas-relatos-2026-12-29.csv","text/csv"},{"coroas-relatos-2026-12-29.json","application/json"}};
  for(String[] k:casos){m.salvar(k[0],"dados");Shadows.shadowOf(android.os.Looper.getMainLooper()).idle();Intent i=Shadows.shadowOf(m).getNextStartedActivity();assertEquals(Intent.ACTION_CREATE_DOCUMENT,i.getAction());assertEquals(k[1],i.getType());assertEquals(k[0],i.getStringExtra(Intent.EXTRA_TITLE));}
  m.save("{}");Shadows.shadowOf(android.os.Looper.getMainLooper()).idle();assertEquals("Valedouro.json",Shadows.shadowOf(m).getNextStartedActivity().getStringExtra(Intent.EXTRA_TITLE));
 }
 @Test public void atividadeRecriadaNaoDeixaPaginaViva(){
  ActivityController<Main> c=Robolectric.buildActivity(Main.class).create().start().resume();android.webkit.WebView w=c.get().w;
  c.pause().stop().destroy();assertTrue(Shadows.shadowOf(w).wasDestroyCalled());assertNull(c.get().w);
 }
}
