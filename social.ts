// Perfil social e chat: regras puras. Sem tela, rede, relógio ou sorteio: o instante e a identidade vêm de quem chama
// (o servidor local, ou o aparelho no modo sem conexão). O estado social (curtidas, amizades, bloqueios, denúncias e
// mensagens) NÃO faz parte da partida salva. Nada aqui dá vantagem militar ou econômica.

// ---------- identificador público ----------
// "CF-7K2M9Q": estável e único entre os governadores de um reino. Deriva da semente da partida e da posição fixa do
// governador; a permutação é bijetora, então posições diferentes nunca repetem código.
const CODIGO_LETRAS='23456789ABCDEFGHJKMNPQRSTVWXYZ', CODIGO_TOTAL=CODIGO_LETRAS.length**6
function codigoGovernador(semente:number,i:number){
  let n=((perfilResumo('reino:'+semente)%Math.floor(CODIGO_TOTAL/13))*13+i)%CODIGO_TOTAL
  // 48611 é primo com 30^6, e o produto cabe com folga num inteiro seguro.
  n=(n*48611+7919)%CODIGO_TOTAL
  let r=''
  for(let k=0;k<6;k++){r=CODIGO_LETRAS[n%30]+r;n=Math.floor(n/30)}
  return 'CF-'+r
}

// ---------- texto livre ----------
// Tira controles, caracteres invisíveis e de direção (zero width, bidi), letras vazias e pilhas de acentos.
const textoSocial=(v:any)=>String(v??'').normalize('NFC').replace(/\s+/g,' ')
  .replace(/[\p{C}\u034f\u115f\u1160\u17b4\u17b5\u2800\u3164\uffa0]/gu,'').replace(/(\p{M}{2})\p{M}+/gu,'$1').replace(/ {2,}/g,' ').trim()
const textoImproprio=(t:string)=>t.split(/[^\p{L}0-9]+/u).some(p=>!!p&&NOMES_BARRADOS.has(perfilResumo(nomeSimples(p))))
// Texto em trechos: coordenada "(x, y)" dentro do reino vira um trecho clicável. Endereço de internet nunca é link:
// a tela escreve tudo como texto.
function trechosChat(texto:string){
  const saida:{t:string,p?:number[]}[]=[], re=/\((\d{1,3})\s*,\s*(\d{1,3})\)/g
  let ini=0,m:RegExpExecArray|null
  while((m=re.exec(texto))){
    const p=[Number(m[1]),Number(m[2])]
    if(!inRealm(p))continue
    if(m.index>ini)saida.push({t:texto.slice(ini,m.index)})
    saida.push({t:m[0],p});ini=m.index+m[0].length
  }
  if(ini<texto.length)saida.push({t:texto.slice(ini)})
  return saida
}
const chaveRepeticao=(t:string)=>t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')
// Antispam. `recentes` são as mensagens do próprio autor, em qualquer canal; `agora` é o relógio de quem decide.
function chatRecusa(texto:string,recentes:{t:number,texto:string}[],agora:number,cartao=false){
  const r=RULES.social.chat
  if(!texto&&!cartao)return 'VAZIA'
  if([...texto].length>r.max)return 'LONGA'
  if(textoImproprio(texto))return 'IMPROPRIA'
  if(recentes.some(m=>agora-m.t<r.intervaloMs))return 'RAPIDO'
  if(recentes.filter(m=>agora-m.t<60000).length>=r.porMinuto)return 'MUITAS'
  const chave=chaveRepeticao(texto)
  if(chave&&recentes.some(m=>agora-m.t<r.repetidaMs&&chaveRepeticao(m.texto)===chave))return 'REPETIDA'
  return null
}

// ---------- canais ----------
// Quem pede diz só o tipo do canal (e o par, no privado); a chave guardada sai da identidade de quem está autenticado.
// Assim ninguém consegue nomear o canal de outra aliança, província ou conversa.
type ChatCtx={i:number,clan:number,provincia:number}
const CHAT_CANAIS=['global','local','alianca','privado']
function chatChave(canal:string,ctx:ChatCtx,par?:number){
  if(canal==='global')return 'global'
  if(canal==='local')return 'local:'+ctx.provincia
  if(canal==='alianca')return ctx.clan>=0?'alianca:'+ctx.clan:null
  if(canal==='privado'&&Number.isInteger(par)&&par!>=0&&par!==ctx.i)return 'privado:'+Math.min(ctx.i,par!)+':'+Math.max(ctx.i,par!)
  return null
}
function chatTemAcesso(chave:string,ctx:ChatCtx){
  const [canal,a,b]=chave.split(':')
  if(canal==='privado')return chave===chatChave('privado',ctx,Number(a)===ctx.i?Number(b):Number(a))
  return chave===chatChave(canal,ctx)
}
const chatContexto=(w:any,i:number):ChatCtx=>{const b=governors(w)[i];return {i,clan:b.region.clan,provincia:provinciaDe(b.base)}}
// Cartões: montados a partir do estado do próprio autor, nunca do que o cliente escreveu. Só resumo público:
// título, lugar e hora. Sem tropas, carga, defesas ou dados espionados do adversário.
function cartaoRelatorio(s:any,ref:any){
  const m=ref&&s.mail.find((m:any)=>m.id===ref.id&&m.t===ref.t&&m.title===ref.titulo&&Array.isArray(m.p))
  return m?{tipo:'relatorio',titulo:String(m.title),acao:String(m.action||''),p:m.p.slice(),t:m.t}:null
}
// Convite para ver o próprio perfil: só o que o cartão público já mostra. Quem abre recebe a ficha com a privacidade de sempre.
function cartaoPerfil(w:any,s:any,codigo:string){
  const p=perfilPublico(w,s,{codigo,relacao:'outro'})
  return {tipo:'perfil',c:codigo,nome:p.nome,titulo:p.titulo,castelo:p.castelo,poder:p.poder,retrato:p.retrato,moldura:p.moldura,...(Object.keys(p.visual||{}).length?{visual:p.visual}:{})}
}
function cartaoReuniao(s:any){
  const j=rallyOf(s)
  return j?{tipo:'reuniao',p:j.p.slice(),sede:s.base.slice(),t:j.end}:null
}

// ---------- relações ----------
const DENUNCIA_MOTIVOS:Record<string,string>={nome:'Nome ou título impróprio',foto:'Foto imprópria',mensagem:'Mensagem ofensiva',assedio:'Assédio ou ameaça',spam:'Spam ou propaganda',outro:'Outro motivo'}
function socialNovo():any{return {versao:1,curtidas:{},amigos:{},pedidos:{},bloqueios:{},denuncias:[],proxima:1,silencio:{},silenciados:{},lidos:{},ingresso:{},fotoOculta:{}}}
function socialValido(e:any){
  const obj=(o:any)=>!!o&&typeof o==='object'&&!Array.isArray(o)
  return obj(e)&&e.versao===1&&['curtidas','amigos','pedidos','bloqueios','silencio','silenciados','lidos','ingresso','fotoOculta'].every(k=>obj(e[k]))&&
    Array.isArray(e.denuncias)&&Number.isSafeInteger(e.proxima)&&
    Object.values(e.curtidas).every((l:any)=>Array.isArray(l)&&new Set(l).size===l.length&&l.every(Number.isInteger))
}
const parChave=(a:number,b:number)=>Math.min(a,b)+':'+Math.max(a,b)
const socialBloqueou=(e:any,a:number,b:number)=>(e.bloqueios[a]||[]).includes(b)
const socialBarrados=(e:any,a:number,b:number)=>socialBloqueou(e,a,b)||socialBloqueou(e,b,a)
const socialAmigo=(e:any,a:number,b:number)=>!!e.amigos[parChave(a,b)]
const socialCurtidas=(e:any,a:number)=>(e.curtidas[a]||[]).length
const socialCurtiu=(e:any,ator:number,alvo:number)=>(e.curtidas[alvo]||[]).includes(ator)
const socialAmigos=(e:any,a:number)=>Object.keys(e.amigos).map(k=>k.split(':').map(Number)).filter(p=>p.includes(a)).map(([x,y])=>x===a?y:x)
const socialPedidos=(e:any,a:number,recebidos:boolean)=>Object.keys(e.pedidos).map(k=>k.split(':').map(Number)).filter(p=>p[recebidos?1:0]===a).map(p=>p[recebidos?0:1])
function socialRelacao(e:any,a:number,b:number){
  return a===b?'eu':socialAmigo(e,a,b)?'amigo':e.pedidos[a+':'+b]?'enviado':e.pedidos[b+':'+a]?'recebido':'outro'
}
// Toda ação social é idempotente: repetir não soma, não duplica e não erra. `dados.aceitaPedidos` é a escolha de
// privacidade do alvo, lida pelo chamador na partida.
function socialAplicar(e:any,ator:number,op:string,alvo:number,dados:any,agora:number){
  check(Number.isInteger(ator)&&ator>=0&&Number.isInteger(alvo)&&alvo>=0&&alvo!==ator,'INVALID')
  const limite=RULES.social,barrado=socialBarrados(e,ator,alvo),par=parChave(ator,alvo)
  const soltar=()=>{delete e.pedidos[ator+':'+alvo];delete e.pedidos[alvo+':'+ator]}
  const amizade=()=>{check(socialAmigos(e,ator).length<limite.amizades&&socialAmigos(e,alvo).length<limite.amizades,'LIMITE');soltar();e.amigos[par]=agora}
  const retirar=(de:number,doAlvo:number)=>{if(e.curtidas[doAlvo])e.curtidas[doAlvo]=e.curtidas[doAlvo].filter((i:number)=>i!==de)}
  if(op==='curtir'){check(!barrado,'BLOQUEADO');if(!socialCurtiu(e,ator,alvo))(e.curtidas[alvo]??=[]).push(ator)}
  else if(op==='descurtir')retirar(ator,alvo)
  else if(op==='pedir'){
    check(!barrado,'BLOQUEADO')
    if(e.amigos[par])return
    // Pedidos cruzados viram uma amizade só.
    if(e.pedidos[alvo+':'+ator])return amizade()
    if(e.pedidos[ator+':'+alvo])return
    check(dados?.aceitaPedidos!==false,'PRIVACIDADE')
    check(socialPedidos(e,ator,false).length<limite.pedidos,'LIMITE')
    e.pedidos[ator+':'+alvo]=agora
  }
  else if(op==='aceitar'){
    if(e.amigos[par])return
    check(!barrado&&e.pedidos[alvo+':'+ator],'SEM_PEDIDO');amizade()
  }
  else if(op==='recusar')soltar()
  else if(op==='desfazer')delete e.amigos[par]
  else if(op==='bloquear'){
    const l=e.bloqueios[ator]??=[]
    if(!l.includes(alvo)){check(l.length<limite.bloqueios,'LIMITE');l.push(alvo)}
    soltar();delete e.amigos[par];retirar(ator,alvo);retirar(alvo,ator)
  }
  else if(op==='desbloquear')e.bloqueios[ator]=(e.bloqueios[ator]||[]).filter((i:number)=>i!==alvo)
  else if(op==='denunciar'){
    check(Object.hasOwn(DENUNCIA_MOTIVOS,dados?.motivo),'INVALID')
    const texto=[...textoSocial(dados.texto)].slice(0,limite.denuncia.texto).join(''),msg=dados.msg||null
    const abertas=e.denuncias.filter((d:any)=>d.de===ator&&!d.resolvida)
    if(abertas.some((d:any)=>d.alvo===alvo&&d.motivo===dados.motivo&&(d.msg?.chave===msg?.chave&&d.msg?.id===msg?.id)))return
    check(abertas.length<limite.denuncia.abertas,'LIMITE')
    e.denuncias.push({id:e.proxima++,de:ator,alvo,motivo:dados.motivo,texto,msg,t:agora,resolvida:false})
    // A fila não cresce sem fim: as resolvidas mais antigas saem primeiro.
    while(e.denuncias.length>500){const i=e.denuncias.findIndex((d:any)=>d.resolvida);e.denuncias.splice(i<0?0:i,1)}
  }
  else check(false,'INVALID')
}
// Moderação: só a administração local chega aqui (o servidor confere antes).
function socialModerar(e:any,op:string,d:any,agora:number){
  if(op==='silenciar'){check(Number.isInteger(d.i)&&Number.isInteger(d.horas)&&d.horas>=1&&d.horas<=720,'INVALID');e.silencio[d.i]=agora+d.horas*3600000}
  else if(op==='liberar'){check(Number.isInteger(d.i),'INVALID');delete e.silencio[d.i]}
  else if(op==='ocultarFoto'){check(Number.isInteger(d.i),'INVALID');e.fotoOculta[d.i]=true}
  else if(op==='mostrarFoto'){check(Number.isInteger(d.i),'INVALID');delete e.fotoOculta[d.i]}
  else if(op==='resolver'){const x=e.denuncias.find((x:any)=>x.id===d.id);check(x,'INVALID');x.resolvida=true}
  else check(false,'INVALID')
}

// ---------- foto própria ----------
// Aceita só JPEG ou WebP pelo conteúdo real, no tamanho e nas dimensões certas, e devolve a imagem remontada apenas com
// os blocos necessários para mostrá-la: metadados (EXIF, XMP, perfis, comentários) não sobrevivem, e sobra depois do
// fim do arquivo é recusada. SVG, PNG, GIF e qualquer outra coisa não passam.
// `livre` troca o quadrado do perfil por um teto de lado, só para JPEG: é a imagem anexada a um relato.
function fotoLimpar(b:Uint8Array,livre?:{bytes:number,lado:number}):{tipo:string,bytes:Uint8Array}{
  const r=livre||RULES.social.foto, lado=(n:number)=>livre?n>=16&&n<=r.lado:n===r.lado, falhar=()=>check(false,'FOTO')
  check(b instanceof Uint8Array&&b.length>=100&&b.length<=r.bytes,'FOTO')
  const partes:Uint8Array[]=[]
  const junto=()=>{const s=new Uint8Array(partes.reduce((n,p)=>n+p.length,0));let o=0;for(const p of partes){s.set(p,o);o+=p.length}return s}
  if(b[0]===0xff&&b[1]===0xd8){
    partes.push(b.subarray(0,2))
    let i=2,quadro=false,varredura=false
    for(;;){
      if(i+1>=b.length||b[i]!==0xff)falhar()
      while(b[i+1]===0xff)i++
      const m=b[i+1]
      if(m===0xd9){if(i+2!==b.length||!varredura)falhar();partes.push(b.subarray(i,i+2));break}
      if(i+3>=b.length)falhar()
      const n=b[i+2]<<8|b[i+3],fim=i+2+n
      if(n<2||fim>b.length)falhar()
      if(m>=0xe0&&m<=0xef||m===0xfe){i=fim;continue}
      if(m===0xc0||m===0xc1||m===0xc2){
        const canais=b[i+9]
        if(quadro||b[i+4]!==8||!lado(b[i+5]<<8|b[i+6])||!lado(b[i+7]<<8|b[i+8])||canais!==1&&canais!==3||n!==8+3*canais)falhar()
        quadro=true
      }else if(m!==0xc4&&m!==0xdb&&m!==0xdd&&m!==0xda)falhar()
      partes.push(b.subarray(i,fim));i=fim
      if(m===0xda){
        if(!quadro)falhar()
        varredura=true
        // Dados comprimidos: seguem até o próximo marcador (FF00 e reinícios fazem parte deles).
        while(i+1<b.length&&!(b[i]===0xff&&b[i+1]!==0&&b[i+1]!==0xff&&!(b[i+1]>=0xd0&&b[i+1]<=0xd7)))i++
        partes.push(b.subarray(fim,i))
      }
    }
    return {tipo:'image/jpeg',bytes:junto()}
  }
  if(livre)falhar()
  const ascii=(o:number,n:number)=>String.fromCharCode(...b.subarray(o,o+n))
  const u32=(o:number)=>(b[o]|b[o+1]<<8|b[o+2]<<16|b[o+3]*16777216)>>>0
  if(ascii(0,4)==='RIFF'&&ascii(8,4)==='WEBP'&&u32(4)===b.length-8){
    const blocos:Record<string,Uint8Array>={}
    for(let o=12;o<b.length;){
      if(o+8>b.length)falhar()
      const nome=ascii(o,4),n=u32(o+4),fim=o+8+n+(n&1)
      if(fim>b.length||blocos[nome]||!['VP8 ','VP8L','VP8X','ALPH','EXIF','XMP ','ICCP'].includes(nome))falhar()
      blocos[nome]=b.subarray(o,fim);o=fim
    }
    const img=blocos['VP8 ']||blocos.VP8L
    if(!img||blocos['VP8 ']&&blocos.VP8L||img.length<18)falhar()
    const d=img.subarray(8)
    let largura=0,altura=0
    if(blocos.VP8L){if(d[0]!==0x2f)falhar();const v=(d[1]|d[2]<<8|d[3]<<16|d[4]*16777216)>>>0;largura=(v&0x3fff)+1;altura=((v>>>14)&0x3fff)+1}
    else{if(d[3]!==0x9d||d[4]!==1||d[5]!==0x2a)falhar();largura=(d[6]|d[7]<<8)&0x3fff;altura=(d[8]|d[9]<<8)&0x3fff}
    check(largura===r.lado&&altura===r.lado,'FOTO')
    const cabeca=new Uint8Array([82,73,70,70,0,0,0,0,87,69,66,80])
    partes.push(cabeca)
    if(blocos['VP8 ']&&blocos.ALPH){
      const l=r.lado-1
      partes.push(new Uint8Array([86,80,56,88,10,0,0,0,0x10,0,0,0,l&255,l>>8,0,l&255,l>>8,0]),blocos.ALPH)
    }
    partes.push(img)
    const saida=junto(),n=saida.length-8
    saida.set([n&255,n>>8&255,n>>16&255,n>>>24],4)
    return {tipo:'image/webp',bytes:saida}
  }
  check(false,'FOTO');return null as any
}

// ---------- sem conexão: o que o reino diz ----------
// Sem outros jogadores, o chat mostra só avisos do sistema e falas de personagens do jogo, sempre rotulados, e sempre
// a partir de um fato real do estado. `chave` identifica o fato: a tela nunca repete a mesma fala.
const FALAS:Record<string,string[]>={
  saqueado:['Meus celeiros ainda sentem a sua visita. Não vou esquecer.','Levaram o que era meu. A conta será cobrada.','Reforcei os portões depois da sua última investida.'],
  repelido:['Seus soldados conheceram as minhas muralhas. Volte se quiser conhecê-las de novo.','A última investida parou no meu portão.','Meus vigias agradecem o exercício.'],
  invadiu:['Fui buscar o que precisava na sua cidade. Nada pessoal.','Suas estradas andam mal guardadas, vizinho.','Meus carros voltaram carregados das suas terras.'],
  barrado:['Desta vez as suas muralhas levaram a melhor.','Recuei. Não pense que desisti.','Boa defesa. Vou rever os meus planos.'],
  ponto:['Aquele ponto de coleta tem dono. Fique avisado.','Colhemos onde chegamos primeiro. Ou onde somos mais fortes.'],
  hostil:['Não confio nas suas colunas perto das minhas terras.','Entre nós não há trégua de palavra.','Mantenha distância das minhas estradas.'],
  amigo:['Boas colheitas. Que nossas estradas sigam em paz.','Sua palavra vale por aqui.','Se precisar de mercado, há gente honesta deste lado.'],
  terra:['Minha bandeira agora tremula em {p}.','Tomei posto em {p}. Quem passar, passe com respeito.','As terras em {p} têm novo senhor.'],
  guerra:['Nossas alianças estão em guerra. Que cada um guarde os seus.','Não haverá mais conversa entre as nossas bandeiras.'],
}
function falasDoReino(w:any){
  const saida:any[]=[],usadas:Record<string,number>={}
  const sistema=(chave:string,canal:string,t:number|null,texto:string)=>saida.push({chave,canal,tipo:'sistema',i:-1,t,texto})
  const fala=(chave:string,tipo:string,i:number,t:number|null,p?:number[])=>{
    const l=FALAS[tipo]
    let n=perfilResumo(chave)%l.length
    if(usadas[tipo]===n)n=(n+1)%l.length
    usadas[tipo]=n
    const canal=provinciaDe(governors(w)[i].base)===provinciaDe(w.base)?'local':'global'
    saida.push({chave,canal,tipo:'personagem',i,t,texto:l[n].replace('{p}',p?'('+p[0]+', '+p[1]+')':'')})
  }
  if(w.levels[0]>=2)sistema('castelo:'+w.levels[0],'global',null,'Seu castelo chegou ao nível '+w.levels[0]+'. A cidade cresce.')
  for(const c of w.cacadas?.chefes||[])
    sistema('chefe:'+c.id,c.p&&provinciaDe(c.p)===provinciaDe(w.base)?'local':'global',c.nasce,'Um chefe do reino despertou: '+cacaNome(c.e)+(c.p?' em ('+c.p[0]+', '+c.p[1]+')':'')+'.')
  for(const c of (w.cacadas?.historico||[]).slice(0,2))
    sistema('chefe-fim:'+c.id,'global',c.t,cacaNome(c.e)+(c.venceu?' foi derrubado.':' voltou para os ermos.'))
  if(w.cup?.start!==undefined&&!w.cup.done&&w.t-w.cup.start<registration)sistema('capital:'+w.cup.start,'global',w.cup.start,'As inscrições para a disputa da Capital Imperial estão abertas.')
  const clan=w.region.clan
  for(const h of (allianceOf(w,clan)?.history||[]).slice(0,6))sistema('alianca:'+clan+':'+h.t+':'+perfilResumo(h.text),'alianca',h.t,h.text+'.')
  const conta:Record<string,number>={}
  const cabe=(tipo:string)=>(conta[tipo]=(conta[tipo]||0)+1)<=3
  w.bots.forEach((b:any,k:number)=>{
    const i=k+1,c=b.clashes?.[0]
    if(b.human||b.fora)return
    if(c){
      const tipo=/^Você saqueou/.test(c.texto)?'saqueado':/^Seu ataque a um ponto|^Você tomou um ponto/.test(c.texto)?'ponto':/^Seu ataque/.test(c.texto)?'repelido':/saqueou você/.test(c.texto)?'invadiu':/^Você repeliu/.test(c.texto)?'barrado':''
      if(tipo&&cabe(tipo))fala('choque:'+i+':'+c.t,tipo,i,c.t)
    }else{
      const v=standingOf(b,w.t),tipo=v<=-30?'hostil':v>=30?'amigo':''
      if(tipo&&cabe(tipo))fala('relacao:'+i+':'+tipo+':'+b.standing.t,tipo,i,b.standing.t)
    }
    const terra=b.estates?.lands?.[0]
    if(terra&&cabe('terra'))fala('terra:'+i+':'+terra.p,'terra',i,null,terra.p)
    const d=clan>=0&&b.region.clan>=0?allianceOf(w,clan)?.diplomacy?.[b.region.clan]:0
    if(d===2&&cabe('guerra'))fala('guerra:'+clan+':'+b.region.clan+':'+i,'guerra',i,null)
  })
  return saida
}
