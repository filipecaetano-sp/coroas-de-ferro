// Perfil social e chat: identificador, texto, antispam, canais, relações, perfil público, foto e falas sem conexão.
// Uso: cat core.js social-test.js | node
{
const A=require('node:assert/strict')
const T0=1800000000000
let seq=0
const cmd=(w,type,payload={})=>decide(w,{commandId:'so'+(++seq),worldId:'vale-01',expectedVersion:w.v,type,payload},null)
const ok=(w,payload)=>{const r=cmd(w,'perfil',payload);A.equal(r.error,undefined,JSON.stringify(payload)+': '+r.error);A.ok(valid(w))}
const erro=(w,payload,e)=>{const antes=JSON.stringify(w);A.equal(cmd(w,'perfil',payload).error,e,JSON.stringify(payload));A.equal(JSON.stringify(w),antes)}
const lanca=(f,e)=>A.throws(f,x=>x.message===e,e)

// Identificador: estável, único entre os governadores e sem letras que se confundem
{const vistos=new Set()
  for(const semente of [T0,T0+1,123])for(let i=0;i<13;i++){const c=codigoGovernador(semente,i);A.match(c,/^CF-[2-9A-HJKMNP-TV-Z]{6}$/);A.equal(c,codigoGovernador(semente,i));vistos.add(semente+c)}
  A.equal(vistos.size,39)}

// Texto livre: controles, largura zero e direção somem; impróprio é recusado; coordenada vira trecho
A.equal(textoSocial('  oi\u200b\u202e  mun\u0000do\ufeff\n\n fim\u3164 '),'oi mundo fim')
A.equal(textoSocial('a\u0301\u0301\u0301\u0301\u0301b').length,4,'a composta mais duas marcas')
A.ok(textoImproprio('que merda'));A.ok(!textoImproprio('bom dia, vizinhos'))
A.deepEqual(trechosChat('vá a ('+home[0]+', '+home[1]+') já'),[{t:'vá a '},{t:'('+home[0]+', '+home[1]+')',p:home.slice()},{t:' já'}])
{const fora='('+size+',1) <b>http://x.com</b>';A.deepEqual(trechosChat(fora),[{t:fora}],'fora do reino não vira botão e nada vira link')}

// Antispam com relógio informado
{const r=RULES.social.chat,h=[{t:1000,texto:'Olá a todos'}]
  A.equal(chatRecusa('',[],0),'VAZIA');A.equal(chatRecusa('',[],0,true),null,'só o cartão vale')
  A.equal(chatRecusa('x'.repeat(241),[],0),'LONGA');A.equal(chatRecusa('x'.repeat(240),[],0),null)
  A.equal(chatRecusa('outra',h,1000+r.intervaloMs-1),'RAPIDO');A.equal(chatRecusa('outra',h,1000+r.intervaloMs),null)
  A.equal(chatRecusa('olá,  A TODOS!',h,30000),'REPETIDA');A.equal(chatRecusa('Olá a todos',h,1000+r.repetidaMs),null)
  const muitas=Array.from({length:r.porMinuto},(_,i)=>({t:i*2000,texto:'m'+i}));A.equal(chatRecusa('nova',muitas,40000),'MUITAS');A.equal(chatRecusa('nova',muitas,61000),null)}

// Canais: a chave sai da identidade, nunca do texto do cliente
{const c={i:2,clan:5,provincia:3}
  A.deepEqual(['global','local','alianca'].map(k=>chatChave(k,c)),['global','local:3','alianca:5'])
  A.equal(chatChave('privado',c,0),'privado:0:2');A.equal(chatChave('privado',c,2),null,'não há conversa consigo');A.equal(chatChave('privado',c),null)
  A.equal(chatChave('alianca',{...c,clan:-1}),null);A.equal(chatChave('alianca:5',c),null);A.equal(chatChave('local:4',c),null)
  for(const k of ['global','local:3','alianca:5','privado:0:2','privado:2:7'])A.ok(chatTemAcesso(k,c),k)
  for(const k of ['local:4','alianca:6','privado:0:1','privado:1:3'])A.ok(!chatTemAcesso(k,c),k)}
for(const p of [[0,0],[size-1,size-1],home,capital])A.ok(provinciaDe(p)>=0&&provinciaDe(p)<10&&PROVINCIAS[provinciaDe(p)].nome)

// Relações: idempotentes, sem curtir a si mesmo, pedidos cruzados viram uma amizade, bloqueio corta tudo
{const e=socialNovo(),op=(a,o,b,d={})=>socialAplicar(e,a,o,b,d,T0)
  A.ok(socialValido(e))
  op(0,'curtir',1);op(0,'curtir',1);op(2,'curtir',1);A.equal(socialCurtidas(e,1),2);op(0,'descurtir',1);op(0,'descurtir',1);A.equal(socialCurtidas(e,1),1)
  lanca(()=>op(1,'curtir',1),'INVALID');lanca(()=>op(1,'curtir',-1),'INVALID');lanca(()=>op(1,'curtir',1.5),'INVALID');lanca(()=>op(1,'voar',2),'INVALID')
  op(0,'pedir',1);op(0,'pedir',1);A.deepEqual([socialRelacao(e,0,1),socialRelacao(e,1,0)],['enviado','recebido'])
  op(1,'pedir',0);A.deepEqual([socialRelacao(e,0,1),socialAmigos(e,0),socialAmigos(e,1),Object.keys(e.pedidos).length],['amigo',[1],[0],0])
  op(1,'desfazer',0);A.equal(socialRelacao(e,0,1),'outro')
  lanca(()=>op(3,'aceitar',0),'SEM_PEDIDO');op(0,'pedir',3);op(3,'recusar',0);A.equal(socialRelacao(e,3,0),'outro')
  lanca(()=>op(0,'pedir',3,{aceitaPedidos:false}),'PRIVACIDADE')
  op(0,'curtir',2);op(2,'curtir',0);op(0,'pedir',2);op(2,'aceitar',0);op(2,'bloquear',0)
  A.deepEqual([socialRelacao(e,0,2),socialCurtidas(e,0),socialCurtiu(e,0,2),socialBloqueou(e,2,0),socialBloqueou(e,0,2)],['outro',0,false,true,false])
  for(const o of ['curtir','pedir']){lanca(()=>op(0,o,2),'BLOQUEADO');lanca(()=>op(2,o,0),'BLOQUEADO')}
  op(2,'desbloquear',0);op(0,'curtir',2)
  // Denúncia: motivo de lista fixa, texto curto e limpo, repetida não duplica
  lanca(()=>op(0,'denunciar',1,{motivo:'xingou'}),'INVALID')
  op(0,'denunciar',1,{motivo:'spam',texto:'a\u200b'.repeat(400)});op(0,'denunciar',1,{motivo:'spam'});A.equal(e.denuncias.length,1);A.equal(e.denuncias[0].texto.length,140)
  socialModerar(e,'silenciar',{i:1,horas:2},T0);A.equal(e.silencio[1],T0+7200000);lanca(()=>socialModerar(e,'silenciar',{i:1,horas:1e9},T0),'INVALID')
  socialModerar(e,'resolver',{id:1},T0);A.ok(e.denuncias[0].resolvida);op(0,'denunciar',1,{motivo:'spam'});A.equal(e.denuncias.length,2)
  A.ok(socialValido(JSON.parse(JSON.stringify(e))));A.ok(!socialValido({versao:1}))}

// Privacidade e foto no perfil: comandos validados, campos opcionais, save antigo intacto
const w=pioneerWorld(T0)
A.equal(w.perfil.social,undefined,'partida nova não ganha campo que ninguém escolheu')
erro(w,{op:'editar',foto:true},'SOCIAL')
ok(w,{op:'registrar',nome:'Isaura',reino:'Pedra Alta',personagem:'f',retrato:'nara',faixa:'adulto'})
ok(w,{op:'editar',foto:true,descricao:'Guardo a ponte.'});A.equal(w.perfil.social.foto,true)
erro(w,{op:'privacidade',campo:'faixa',valor:'todos'},'INVALID');erro(w,{op:'privacidade',campo:'foto',valor:'sim'},'INVALID');erro(w,{op:'privacidade',campo:'pedidos',valor:'amigos'},'INVALID')
erro(w,{op:'privacidade',campo:'foto',valor:'todos',extra:1},'INVALID');erro(w,{op:'editar',social:{}},'INVALID');erro(w,{op:'editar',foto:'a'},'INVALID')
for(const c of ['militar','trofeus','conquistas','ingresso'])ok(w,{op:'privacidade',campo:c,valor:'amigos'})
ok(w,{op:'privacidade',campo:'provincia',valor:'ninguem'})
{const meu=perfilPublico(w,w),fora=perfilPublico(w,w,{relacao:'outro',curtidas:4}),amigo=perfilPublico(w,w,{relacao:'amigo'})
  A.ok(meu.militar&&meu.provincia&&meu.conquistas&&meu.ingresso);A.equal(meu.foto,1)
  A.deepEqual([fora.militar,fora.trofeus,fora.conquistas,fora.provincia,fora.ingresso,fora.presenca],[null,null,null,null,null,null]);A.deepEqual(fora.destaques,[])
  A.ok(amigo.militar&&amigo.conquistas);A.equal(amigo.provincia,null)
  A.equal(fora.influencia-perfilPublico(w,w,{relacao:'outro'}).influencia,4*RULES.social.influencia.curtida)
  A.equal(fora.codigo,codigoGovernador(w.start,0));A.equal(fora.posicao,rankTable(w,'poder').findIndex(r=>r.i===0)+1);A.equal(fora.poder,power(w))
  A.equal(fora.alianca,null)
  const texto=JSON.stringify([meu,fora,amigo])
  A.ok(!/faixa|adulto|menor13|privado|desbloqueios|nascimento|privacidade|army|"r":|stock|hurt|traps|guard|loot/.test(texto),texto)}
// Menor de 13: sem foto pública nem biografia
ok(w,{op:'editar',faixa:'menor13'});A.equal(w.perfil.social.foto,undefined);A.equal(w.perfil.descricao,'');erro(w,{op:'editar',foto:true},'SOCIAL')
{const x=structuredClone(w);x.perfil.social.foto=true;A.equal(perfilPublico(x,x,{fotoV:3}).foto,0,'mesmo gravada à força, não sai')}
// Rivais: apresentação simples, sem história, VIP, estatísticas ou curtidas
for(const b of w.bots){const p=perfilPublico(w,b);A.ok(!p.humano);for(const k of ['vip','influencia','curtidas','militar','conquistas','codigo','foto','ingresso'])A.equal(p[k],undefined,k)}
// Save: valor inválido é recusado; o reparo preserva o que é legível
{const x=structuredClone(w);x.perfil.social={privacidade:{militar:'ninguem',foto:'x'},lixo:1};A.ok(!valid(x))
  const r=repairSave(x);A.ok(valid(r.world));A.deepEqual(r.world.perfil.social,{privacidade:{militar:'ninguem'}});A.equal(r.world.perfil.nome,'Isaura')}
// Aparência social nunca muda números
{const n=x=>JSON.stringify([x.r,x.army,x.levels,power(x),marchSize(x),x.inventory,x.boost]),x=pioneerWorld(T0),antes=n(x)
  ok(x,{op:'privacidade',campo:'militar',valor:'ninguem'});A.equal(n(x),antes)}

// Cartões: saem do estado do autor; relatório alheio ou inventado não existe
{const x=pioneerWorld(T0);x.mail.unshift({title:'Vitória',id:7,t:x.t,p:[home[0]+1,home[1]-1],a:[9,0,0,0],action:'attack',guard:[50,0,0,0],loot:[100,0,0,0]})
  const c=cartaoRelatorio(x,{id:7,t:x.t,titulo:'Vitória'});A.deepEqual(Object.keys(c).sort(),['acao','p','t','tipo','titulo']);A.ok(!/guard|loot|\[9/.test(JSON.stringify(c)))
  A.equal(cartaoRelatorio(x,{id:8,t:x.t,titulo:'Vitória'}),null);A.equal(cartaoRelatorio(x,null),null);A.equal(cartaoReuniao(x),null)}

// Foto: só o conteúdo real, 256×256, sem metadados nem sobras
const seg=(m,d)=>[0xff,m,(d.length+2)>>8,(d.length+2)&255,...d]
const txt=s=>[...s].map(c=>c.charCodeAt(0))
const sof=(h,l)=>seg(0xc0,[8,h>>8,h&255,l>>8,l&255,3,1,0x22,0,2,0x11,1,3,0x11,1])
const jpeg=(h=256,l=256,fim=[],extra=[])=>new Uint8Array([0xff,0xd8,...seg(0xe0,txt('JFIF\0\x01\x01\0\0\x01\0\x01\0\0')),...seg(0xe1,txt('Exif\0\0GPS-SECRETO')),...seg(0xfe,txt('<script>alert(1)</script>')),...extra,
  ...seg(0xdb,[0,...Array(64).fill(1)]),...sof(h,l),...seg(0xc4,[0,...Array(16).fill(0)]),...seg(0xda,[3,1,0,2,0x11,3,0x11,0,63,0]),1,2,0xff,0,3,0xff,0xd0,4,5,6,0xff,0xd9,...fim])
const latin=b=>Buffer.from(b).toString('latin1')
{const r=fotoLimpar(jpeg());A.equal(r.tipo,'image/jpeg');A.ok(!/Exif|GPS|JFIF|script/.test(latin(r.bytes)));A.ok(r.bytes.length<jpeg().length)
  A.deepEqual([r.bytes[0],r.bytes[1],r.bytes.at(-2),r.bytes.at(-1)],[255,216,255,217]);A.deepEqual([...fotoLimpar(r.bytes).bytes],[...r.bytes],'limpar de novo não muda')
  lanca(()=>fotoLimpar(jpeg(512,512)),'FOTO');lanca(()=>fotoLimpar(jpeg(256,255)),'FOTO');lanca(()=>fotoLimpar(jpeg(256,256,txt('PK\x03\x04zip'))),'FOTO')
  lanca(()=>fotoLimpar(jpeg(256,256,[],sof(8,8))),'FOTO');lanca(()=>fotoLimpar(jpeg().subarray(0,-2)),'FOTO')
  lanca(()=>fotoLimpar(jpeg(256,256,[],seg(0xfe,Array(41000).fill(65)))),'FOTO')
  for(const ruim of ['<svg xmlns="http://www.w3.org/2000/svg" onload="x()">'+' '.repeat(200),'\x89PNG\r\n\x1a\n'+'0'.repeat(200),'GIF89a'+'0'.repeat(200),'<!doctype html>'+'0'.repeat(200)])lanca(()=>fotoLimpar(new Uint8Array(txt(ruim))),'FOTO')}
const chunk=(n,d)=>[...txt(n),d.length&255,d.length>>8&255,0,0,...d,...(d.length&1?[0]:[])]
const webp=(...c)=>{const corpo=[...txt('WEBP'),...c.flat()];return new Uint8Array([...txt('RIFF'),corpo.length&255,corpo.length>>8&255,0,0,...corpo])}
const vp8=(l,h)=>chunk('VP8 ',[0,0,0,0x9d,1,0x2a,l&255,l>>8,h&255,h>>8,...Array(100).fill(7)])
{const r=fotoLimpar(webp(chunk('VP8X',[0x0c,0,0,0,255,0,0,255,0,0]),vp8(256,256),chunk('EXIF',txt('GPS-SECRETO')),chunk('XMP ',txt('<x/>'))))
  A.equal(r.tipo,'image/webp');A.ok(!/GPS|VP8X|<x/.test(latin(r.bytes)));A.equal(Buffer.from(r.bytes).readUInt32LE(4),r.bytes.length-8)
  lanca(()=>fotoLimpar(webp(vp8(1024,256))),'FOTO');lanca(()=>fotoLimpar(new Uint8Array([...webp(vp8(256,256)),1,2,3])),'FOTO')
  lanca(()=>fotoLimpar(webp(chunk('ANIM',[0,0,0,0,0,0]),vp8(256,256))),'FOTO')}

// Sem conexão: só sistema e personagens do jogo, a partir de fatos, sem repetir a mesma fala em sequência
{const x=pioneerWorld(T0)
  A.deepEqual(falasDoReino(x).filter(f=>f.tipo==='personagem'),[],'sem fato, ninguém fala')
  x.levels[0]=4;for(const [k,b] of x.bots.entries())if(k<6)b.clashes=[{t:x.t-k,texto:'Você saqueou este reino'}]
  const antes=JSON.stringify(x),f=falasDoReino(x);A.equal(JSON.stringify(x),antes,'ler não muda a partida');A.deepEqual(falasDoReino(x),f,'determinístico')
  const gente=f.filter(v=>v.tipo==='personagem');A.equal(gente.filter(v=>v.chave.startsWith('choque:')).length,3,'poucas');A.ok(gente.length<=12);A.ok(gente.every(v=>v.i>0&&!x.bots[v.i-1].human&&['global','local'].includes(v.canal)&&v.texto))
  for(let k=1;k<gente.length;k++)A.notEqual(gente[k].texto,gente[k-1].texto)
  A.equal(new Set(f.map(v=>v.chave)).size,f.length);A.ok(f.some(v=>v.tipo==='sistema'&&/nível 4/.test(v.texto)))}
// Nenhuma mensagem do sistema sai com nome vazio ou trocado: chefes presentes, chefes que foram embora e chefes vencidos.
{const x=pioneerWorld(424242);ensureLayout(x);simulate(x,x.t+5*86400000);x.levels[0]=20
  if(!x.cacadas.chefes.length)simulate(x,x.t+86400000)
  const base={id:'z1',n:20,p:[300,300],t:x.t-1000,total:10,dano:{},golpes:{}};let vistos=0
  for(const e of CACA_CHEFES)for(const venceu of [true,false]){
    x.cacadas.historico=[{...base,e,venceu}]
    const m=falasDoReino(x).filter(f=>f.chave.startsWith('chefe'));vistos+=m.length;A.ok(m.some(f=>f.chave==='chefe-fim:z1'))
    for(const f of falasDoReino(x))A.ok(!/undefined|NaN|null|\[object|\{p\}/.test(f.texto),f.texto)
    A.ok(m.find(f=>f.chave==='chefe-fim:z1').texto.startsWith(cacaFicha(e).nome))}
  A.ok(vistos>=4)}
console.log('ok social')
}
