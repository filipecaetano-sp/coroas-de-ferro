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
  assertFalse(m.getSharedPreferences("cofre",0).getAll().toString().contains("segredo"));assertEquals("",m.cofreLer());
 }
}
