// Reino online: identidade (Supabase Auth), cofre da sessão e ligação com o servidor do jogo.
// Nada aqui decide regra: o aparelho pede, o servidor resolve e devolve o que a conta pode ver.
// O endereço e a chave abaixo são públicos por projeto. Nenhum segredo entra neste arquivo.
const ONLINE=Object.freeze({
  supabase:'https://bnfpmlyxfrcfcabwtijs.supabase.co',
  chave:'sb_publishable_oKSB15w0js_pny047DWeyg_-y31IVRZ',
  retornoApp:'coroasdeferro://auth/callback',
  versao:88,
  ...(typeof window!=='undefined'&&window.coroasOnline||{}),
})
const onlinePonte=()=>typeof window!=='undefined'&&window.Android&&typeof window.Android.cofreLer==='function'?window.Android:null
// Onde a sessão fica: no Android, cifrada com chave do Keystore; no navegador, no armazenamento do próprio endereço.
const onlineCofre={
  // Conteúdo estragado vale como cofre vazio: a pessoa entra de novo e nada mais se perde.
  ler(){try{const p=onlinePonte(),d=JSON.parse((p?p.cofreLer():localStorage.coroasSessao)||'{}');return d&&typeof d==='object'&&!Array.isArray(d)?d:{}}catch{return {}}},
  gravar(d){const t=JSON.stringify(d),p=onlinePonte();try{if(p)p.cofreGravar(t);else localStorage.coroasSessao=t}catch{}},
}
const onlineModo={ler:()=>{try{return localStorage.coroasModo||''}catch{return ''}},gravar:m=>{try{localStorage.coroasModo=m}catch{}}}
// Recomeça o jogo. No aplicativo quem recarrega é a casca: a recarga pedida só pela página pode ser cancelada em silêncio pelo WebView.
// O registro de falhas vem depois na página e não existe nos testes desta ligação.
const onlineFalha=(tipo,causa)=>{if(typeof diagnosticar==='function')diagnosticar(tipo,causa)}
function jogoReabrir(){try{delete localStorage.coroasVivo}catch{}const p=typeof window!=='undefined'&&window.Android;if(p&&typeof p.reabrir==='function')p.reabrir();else location.reload()}
// AbortSignal.timeout só existe em motores de 2022 em diante; sem ele, todo pedido falharia como se não houvesse rede.
function onlinePrazo(ms,corte){const c=new AbortController(),fim=()=>c.abort();setTimeout(fim,ms)?.unref?.();if(corte){if(corte.aborted)fim();else corte.addEventListener('abort',fim,{once:true})}return c.signal}
const onlineErro=(codigo,extra={})=>Object.assign(Error(codigo),{codigo,...extra})
const onlineB64=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')

// ---------- identidade ----------
// `buscar` e `cofre` são trocáveis: online-test.cjs exercita tudo isto sem navegador.
// Sessão gravada pela metade ou por outra versão não serve: sem os dois tokens e a conta, cada pedido falharia sem explicação.
const onlineSessaoInteira=(x,agora)=>{
  if(!x||typeof x!=='object'||![x.conta,x.acesso,x.renova].every(v=>typeof v==='string'&&v))return null
  // Validade ausente ou absurda (relógio do aparelho mudou): renova já, em vez de confiar nela.
  return Number.isFinite(x.vence)&&x.vence-agora<=90000000?x:{...x,vence:0}
}
function criarSessao({buscar=(...a)=>fetch(...a),cofre=onlineCofre,config=ONLINE,agora=()=>Date.now()}={}){
  const base=config.supabase+'/auth/v1',mudou=new Set(),inteira=x=>onlineSessaoInteira(x,agora())
  let atual=inteira(cofre.ler().sessao),renovando=null
  const guarda=s=>{atual=s;const d=cofre.ler();if(s)d.sessao=s;else delete d.sessao;cofre.gravar(d);mudou.forEach(f=>f(s))}
  async function pede(rota,{corpo,metodo,token,volta}={}){
    let r,d
    try{
      r=await buscar(base+rota+(volta?(rota.includes('?')?'&':'?')+'redirect_to='+encodeURIComponent(volta):''),{
        method:metodo||(corpo?'POST':'GET'),signal:onlinePrazo(12000),credentials:'omit',
        headers:{apikey:config.chave,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
        body:corpo&&JSON.stringify(corpo)})
      d=await r.json().catch(()=>({}))
    }catch{throw onlineErro('SEM_REDE')}
    if(!r.ok)throw onlineErro(d.error_code||d.code||(r.status===429?'over_request_rate_limit':'recusado'),{status:r.status,espera:Number(r.headers?.get?.('retry-after'))||0})
    return d
  }
  // A validade é contada pelo relógio do aparelho a partir da resposta: relógio adiantado ou atrasado não encurta a sessão.
  function recebe(d){
    if(typeof d.access_token!=='string'||typeof d.refresh_token!=='string'||!d.user?.id)throw onlineErro('resposta')
    guarda({conta:d.user.id,email:d.user.email||'',via:d.user.app_metadata?.provider||'email',acesso:d.access_token,renova:d.refresh_token,vence:agora()+(Number(d.expires_in)||3600)*1000,em:agora()})
    return atual
  }
  // Uma renovação por vez: o Supabase troca o código a cada uso e trata a repetição tardia como roubo da sessão.
  function renovar(){
    if(!atual)return Promise.reject(onlineErro('SEM_SESSAO'))
    return renovando??=(async()=>{
      const troca=async()=>{
        // Outra aba pode ter renovado enquanto esta esperava.
        const noCofre=inteira(cofre.ler().sessao)
        if(noCofre&&noCofre.conta===atual?.conta&&noCofre.renova!==atual.renova&&noCofre.vence-agora()>90000){atual=noCofre;return atual}
        try{return recebe(await pede('/token?grant_type=refresh_token',{corpo:{refresh_token:atual.renova}}))}
        catch(e){if(e.status>=400&&e.status<500&&e.status!==429&&e.status!==408){guarda(null);throw onlineErro('SEM_SESSAO')}throw e}
      }
      return typeof navigator!=='undefined'&&navigator.locks?navigator.locks.request('coroas-sessao',troca):troca()
    })().finally(()=>{renovando=null})
  }
  async function token(){
    if(!atual)throw onlineErro('SEM_SESSAO')
    if(atual.vence-agora()<90000)await renovar()
    return atual.acesso
  }
  // PKCE: o segredo de uso único fica no aparelho; o endereço de retorno traz só um código que sozinho não serve.
  async function desafio(tipo){
    const segredo=onlineB64(crypto.getRandomValues(new Uint8Array(48))),d=cofre.ler()
    d.pedido={segredo,tipo,em:agora()};cofre.gravar(d)
    return {code_challenge:onlineB64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(segredo)))),code_challenge_method:'s256'}
  }
  const volta=()=>onlinePonte()?config.retornoApp:config.retorno||location.origin+location.pathname
  const largaPedido=()=>{const d=cofre.ler();delete d.pedido;cofre.gravar(d)}
  const pedidoPrazo={google:600000,cadastro:86400000,recuperar:3600000}
  // Trata o endereço devolvido pelo navegador. Só aceita o endereço combinado, com um pedido em aberto feito por este aparelho.
  async function retorno(endereco){
    let u;try{u=new URL(endereco)}catch{throw onlineErro('retorno')}
    const esperado=new URL(volta())
    if(u.protocol!==esperado.protocol||u.host!==esperado.host||u.pathname!==esperado.pathname||u.username||u.password)throw onlineErro('retorno')
    const p=new URLSearchParams(u.search),h=new URLSearchParams(u.hash.slice(1)),pedido=cofre.ler().pedido
    const erro=p.get('error_code')||h.get('error_code')||p.get('error')||h.get('error')
    if(!pedido||agora()-pedido.em>(pedidoPrazo[pedido.tipo]||0)||pedido.em>agora()+60000)throw onlineErro('pedido_vencido')
    if(erro){largaPedido();throw onlineErro(/^[a-z_]{3,60}$/.test(erro)?erro:'recusado')}
    const codigo=p.get('code')||''
    if(!/^[A-Za-z0-9-]{8,128}$/.test(codigo))throw onlineErro('retorno')
    largaPedido()
    recebe(await pede('/token?grant_type=pkce',{corpo:{auth_code:codigo,code_verifier:pedido.segredo}}))
    return pedido.tipo
  }
  const mail=e=>String(e||'').trim().toLowerCase()
  return {
    atual:()=>atual,aoMudar:f=>{mudou.add(f);return()=>mudou.delete(f)},token,renovar,retorno,
    async google(){return base+'/authorize?'+new URLSearchParams({provider:'google',redirect_to:volta(),...await desafio('google'),prompt:'select_account'})},
    async entrar(email,senha){return recebe(await pede('/token?grant_type=password',{corpo:{email:mail(email),password:senha}}))},
    // Com confirmação de e-mail ligada, criar a conta não abre a sessão: falta o código ou o endereço enviado.
    async criar(email,senha){const d=await pede('/signup',{corpo:{email:mail(email),password:senha,...await desafio('cadastro')},volta:volta()});if(d.access_token)recebe(d);return !!d.access_token},
    async codigo(tipo,email,codigo){return recebe(await pede('/verify',{corpo:{type:tipo,email:mail(email),token:String(codigo).replace(/\D/g,'')}}))},
    async reenviar(email){await pede('/resend',{corpo:{type:'signup',email:mail(email),...await desafio('cadastro')},volta:volta()})},
    async recuperar(email){await pede('/recover',{corpo:{email:mail(email),...await desafio('recuperar')},volta:volta()})},
    async novaSenha(senha){await pede('/user',{metodo:'PUT',corpo:{password:senha},token:await token()})},
    async sair(){const s=atual;guarda(null);if(s)await pede('/logout?scope=local',{metodo:'POST',token:s.acesso}).catch(()=>{})},
    esquecer(){guarda(null)},
    // Lista pública de reinos: diz em que endereço o servidor atende, sem publicar versão nova do aplicativo.
    async reinos(){
      let r;try{r=await buscar(config.supabase+'/rest/v1/reinos_publicos?select=id,nome,url,estado,ambiente,versao_minima&order=id',{headers:{apikey:config.chave},signal:onlinePrazo(12000),credentials:'omit'})}catch{throw onlineErro('SEM_REDE')}
      if(!r.ok)throw onlineErro(r.status===404||r.status===401?'SEM_REINO':'SEM_REDE')
      return (await r.json()).filter(x=>onlineEndereco(x.url)&&/^[a-z0-9-]{3,40}$/.test(x.id)).map(x=>({id:x.id,nome:String(x.nome).slice(0,40),url:x.url,estado:x.estado,teste:x.ambiente!=='oficial',versao:Number(x.versao_minima)||0}))
    },
  }
}
// Endereço de reino aceito: https, sem caminho nem credencial. http só para o laboratório na própria máquina.
const onlineEndereco=u=>typeof u==='string'&&(/^https:\/\/[a-z0-9.-]+(:\d{2,5})?$/.test(u)||!!ONLINE.local&&/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(u))

// ---------- diferença ----------
// O servidor manda só o que mudou. Cada aplicação cria objetos novos: a tela compara o estado anterior com o seguinte.
function onlineAplica(base,d){
  if(d.inteiro)return d.s
  if(!base)throw onlineErro('VISTA')
  const s={...base,...d.muda}
  for(const k of d.sai)delete s[k]
  s.bots=base.bots.slice(0,d.total)
  for(const [i,b] of Object.entries(d.cidades))s.bots[+i]=b
  return s
}

// ---------- ligação com o reino ----------
const ONLINE_RITMO=Object.freeze({ligado:45000,desligado:5000,toque:300,falhasAteCobrir:3,ordemVelhaMs:120000,lentoMs:4000,despertarMs:150000,reconectarMs:60000,escondidoMs:60000})
class OnlineGateway{
  online=true
  conta=true
  ownerEligible=false
  ready=false
  papeis=[]
  pagamentos={ambiente:'',ligado:false}
  constructor(sessao,reino,buscar=(...a)=>fetch(...a)){
    Object.assign(this,{sessao,reino,buscar,listeners:new Set(),base:null,vista:0,seq:-1,sujo:true,dentro:false,falhas:0,sincEm:0,cedo:0,desde:performance.now(),parado:false,pending:false,ws:null,wsEspera:1000,wsEm:0})
    sessao.aoMudar(s=>{if(s&&this.ws?.readyState===1)this.ws.send(s.acesso)})
  }
  // Ferramentas de desenvolvedor não existem no reino online. Os papéis só escolhem que botões aparecem: quem decide é o servidor.
  adminAllowed(){return false}
  moderador(){return this.papeis.length>0}
  administrador(){return this.papeis.includes('administrador')}
  // Pessoas ligadas ao reino agora: número do servidor, null quando desligado lá, undefined sem aviso em tempo real.
  pessoas(){return this.avisado()?this.ligadas:undefined}
  async adminLogin(){return false}
  async adminLogout(){}
  async adminData(){throw Error('FORBIDDEN')}
  assinarEventos(fn){this.listeners.add(fn);return()=>this.listeners.delete(fn)}

  async #pede(rota,{corpo,cru,tipo,metodo,binario,espera=9000}={},segunda=false){
    const token=await this.sessao.token()
    let r
    try{
      r=await this.buscar(this.reino.url+rota,{method:metodo||(corpo!==undefined||cru?'POST':'GET'),body:cru||(corpo!==undefined?JSON.stringify(corpo):undefined),signal:onlinePrazo(espera,this.corte?.signal),credentials:'omit',
        headers:{Authorization:'Bearer '+token,'X-Versao':String(ONLINE.versao),'X-Vista':String(this.vista),...(this.regiao()?{'X-Regiao':this.regiao()}:{}),...(cru?{'Content-Type':tipo}:corpo!==undefined?{'Content-Type':'application/json'}:{})}})
    }catch{throw onlineErro('SEM_REDE')}
    // Token recusado antes da hora (relógio do aparelho mudou, chave trocada): renova uma vez e repete.
    if(r.status===401&&!segunda){await this.sessao.renovar();return this.#pede(rota,{corpo,cru,tipo,metodo,binario,espera},true)}
    if(binario)return r.ok?r.blob():null
    const d=await r.json().catch(()=>({}))
    if(r.status===401)throw onlineErro('SEM_SESSAO')
    return {status:r.status,d}
  }
  // Rotas de convívio: recusa do servidor volta como {error}, e a tela explica.
  async pedir(rota,opcoes={}){
    try{const x=await this.#pede(rota,opcoes);if(opcoes.binario)return x;if(x.status>=400&&!x.d.error)x.d.error='OFFLINE';return x.d}
    catch{return opcoes.binario?null:{error:'OFFLINE'}}
  }
  #exige({status,d}){
    if(status===200)return d
    if(d.error==='SEM_CIDADE')this.dentro=false
    throw onlineErro({BANIDA:'BANIDA',ATUALIZE:'ATUALIZE',REINO_CHEIO:'REINO_CHEIO',CONTA:'CONTA',SESSAO:'SEM_SESSAO',ACORDANDO:'ACORDANDO'}[d.error]||(status===429?'AGUARDE':'SEM_REDE'),{ate:d.ate})
  }
  // Parte do mapa que está na tela, em células de 24 casas: o servidor inclui as marchas que passam por ela.
  regiao(){return typeof world!=='undefined'&&world&&typeof inverse==='function'?inverse(cams[1][0],cams[1][1]).map(n=>Math.max(0,Math.min(15,Math.floor(n/24)))).join(','):''}

  // Relógio do reino: a hora que o servidor mandou, mais metade da viagem da resposta. Vale mesmo com o relógio do aparelho errado ou
  // depois de o aparelho dormir (o cronômetro do navegador para junto). Amostra lenta só corrige quando o desvio é grande.
  #acerta(hora,ida){
    if(!Number.isFinite(hora))return
    const agora=performance.now(),viagem=Math.min(4000,Math.max(0,agora-ida)),desvio=hora+viagem/2-agora
    if(this.desvio===undefined||viagem<=this.viagem*1.25||Math.abs(desvio-this.desvio)>Math.max(1000,viagem)){this.desvio=desvio;this.viagem=viagem}
    else this.viagem*=1.05
  }
  // Correção pequena não faz a contagem andar para trás na tela.
  hora(){
    const t=Math.max(this.base.t,Math.round(performance.now()+(this.desvio??this.base.t-this.recebidoEm)))
    return this.ultimaHora=t<this.ultimaHora&&this.ultimaHora-t<3000?this.ultimaHora:t
  }
  apply(d,ida=performance.now()){
    this.#acerta(d.relogio,ida)
    // Resposta atrasada não volta o reino no tempo, e diferença só vale sobre a vista de que ela partiu.
    if(d.inteiro?this.base&&d.seq<this.seq:d.de!==this.vista||!this.base){this.sujo=true;return}
    const s=onlineAplica(this.base,d)
    this.base=s;this.vista=d.vista;this.seq=d.seq;this.papeis=d.papeis||[];this.pagamentos=d.pagamentos
    this.recebidoEm=performance.now();this.sincEm=performance.now();this.falhas=0
    if(!this.ready||this.instavel){this.ready=true;this.instavel=false;this.aoSituacao?.('ligado')}
    this.mostrar({...s,t:this.hora()})
  }
  mostrar(s){this.listeners.forEach(f=>{try{f(s)}catch(e){console.error('Erro de interface',e);onlineFalha('tela',e)}})}
  // Entre uma sincronização e outra só o relógio anda; nada é calculado no aparelho.
  passar(){const s={...this.base,t:this.hora()};this.mostrar(s);return s}
  precisa(){
    if(!this.base||this.sujo||this.regiao()!==this.regiaoVista)return true
    const agora=performance.now(),t=this.hora()
    if(agora-this.sincEm>(this.ws?.readyState===1?ONLINE_RITMO.ligado:ONLINE_RITMO.desligado))return true
    // Uma fila ou marcha acabou de vencer: buscar o resultado já.
    return agora-this.sincEm>900&&this.base.jobs.some(j=>j.end<=t&&j.end>=this.base.t)
  }
  async obterEstado(){
    if(this.pending||this.parado)return this.base
    if(performance.now()<this.cedo)return this.base&&this.ready?this.passar():null
    if(!this.precisa())return this.passar()
    this.buscando??=this.sincronizar().finally(()=>{this.buscando=null})
    await this.buscando
    return this.base
  }
  // Etapas da ligação, para a tela dizer o que está acontecendo. Com a cidade já aberta, tudo isso é uma reconexão só.
  #fase(codigo){if(!this.ready&&!this.parado)this.aoSituacao?.(this.base?'RECONECTANDO':codigo)}
  async sincronizar(){
    this.corte=new AbortController()
    try{
      if(!this.dentro){
        this.#fase('AUTENTICANDO');await this.sessao.token();this.#fase('CONECTANDO')
        // Servidor gratuito suspenso segura o primeiro pedido até acordar: poucos segundos sem resposta já são isso.
        const lento=setTimeout(()=>{this.acordou=true;this.#fase('ACORDANDO')},ONLINE_RITMO.lentoMs)
        try{this.#exige(await this.#pede('/entrar',{corpo:{},espera:30000}))}finally{clearTimeout(lento)}
        // Só está dentro depois de resolver a ordem que ficou sem resposta: se a rede cair no meio, a próxima ligação tenta de novo.
        this.#fase('CARREGANDO');await this.#retomar();this.dentro=true
      }
      this.ouvir()
      this.sujo=false;this.regiaoVista=this.regiao()
      const ida=performance.now();this.apply(this.#exige(await this.#pede('/state')),ida)
    }catch(e){
      this.sujo=true
      if(this.parado)return
      // Conta recusada com token ainda válido: ou falta confirmar o e-mail, ou ela foi excluída em outro aparelho. O Auth responde qual.
      if(e.codigo==='CONTA')await this.sessao.renovar().catch(x=>{e=x})
      if(e.codigo==='SEM_REDE'&&!this.base&&this.falhas%5===1)await this.#conferirEndereco()
      this.#falhou(e)
    }
  }
  // O endereço guardado pode ter mudado. A mesma consulta separa "servidor dormindo" de "aparelho sem internet".
  async #conferirEndereco(){
    this.semInternet=false
    try{
      const r=(await this.sessao.reinos()).find(x=>x.id===this.reino.id)
      if(r&&r.url!==this.reino.url){Object.assign(this.reino,r);onlineGuardaReino(r);this.ws?.close();this.ws=null}
    }catch(e){this.semInternet=e.codigo==='SEM_REDE'}
  }
  #falhou(e){
    if(!this.falhas++)this.desde=performance.now()
    // Hospedagem gratuita dorme sem jogadores e leva cerca de um minuto para voltar: isso não é queda.
    const foi=performance.now()-this.desde,semInternet=typeof navigator!=='undefined'&&navigator.onLine===false||this.semInternet
    const acorda=e.codigo==='ACORDANDO'||e.codigo==='SEM_REDE'&&!this.base&&!semInternet&&foi<ONLINE_RITMO.despertarMs
    this.cedo=performance.now()+(acorda?3000:Math.min(15000,600*2**Math.min(5,this.falhas)))*(.75+Math.random()/2)
    const final=['SEM_SESSAO','BANIDA','ATUALIZE','REINO_CHEIO','CONTA'].includes(e.codigo)
    if(final||this.falhas>=ONLINE_RITMO.falhasAteCobrir||!this.base){
      this.ready=false
      this.aoSituacao?.(final?e.codigo:acorda?'ACORDANDO':this.base&&foi<ONLINE_RITMO.reconectarMs?'RECONECTANDO':'SEM_REDE',e)
    }else this.#instavel()
    if(!final&&!acorda&&!semInternet&&this.falhas===ONLINE_RITMO.falhasAteCobrir)onlineFalha('sincronia','O reino deixou de responder: '+(e.codigo||e.name))
    if(final)this.cedo=Infinity
  }
  // Primeira falha com a cidade aberta: um aviso pequeno, sem cobrir a tela.
  #instavel(){if(!this.instavel){this.instavel=true;this.aoSituacao?.('INSTAVEL')}}
  off(){this.sujo=true}
  tentarAgora(){this.falhas=0;this.desde=performance.now();this.semInternet=false;this.cedo=0;this.sujo=true;if(!this.pending)this.corte?.abort()}
  // A pessoa saiu desta ligação (campanha, saída, exclusão): nenhum aviso atrasado pode tomar a tela dela.
  desligar(){this.parado=true;this.ready=false;clearTimeout(this.esconde);const w=this.ws;this.ws=null;w?.close()}
  // Em segundo plano a conexão é solta: ela gastaria bateria e manteria o servidor gratuito acordado à toa. Na volta, estado novo já.
  visivel(sim){
    clearTimeout(this.esconde)
    if(!sim){this.escondeuEm=Date.now();this.esconde=setTimeout(()=>{const w=this.ws;this.ws=null;w?.close()},ONLINE_RITMO.escondidoMs);return}
    // Conexão parada há tempo pode estar morta sem ter avisado ninguém.
    if(Date.now()-(this.escondeuEm||Date.now())>30000){const w=this.ws;this.ws=null;w?.close()}
    this.wsEm=0;this.wsEspera=1000;this.sujo=true;if(this.cedo!==Infinity)this.cedo=0
  }
  // ---------- ordens ----------
  #chave(){return 'coroasOrdem_'+this.reino.id+'_'+this.sessao.atual()?.conta}
  // Ordem enviada sem resposta: o identificador garante um só efeito, e o recibo diz se ela já entrou.
  async #retomar(){
    const chave=this.#chave();let c=null
    try{c=JSON.parse(localStorage[chave]||'null')}catch{}
    if(!c)return
    if(Date.now()-c.em<ONLINE_RITMO.ordemVelhaMs){
      const x=this.#exige(await this.#pede('/receipt/'+encodeURIComponent(c.ordem.commandId)))
      if(!x.r){const r=await this.#pede('/command',{corpo:c.ordem});if(r.status===200)this.vista=0;else if(r.status===429||r.status>=500)this.#exige(r)}
    }
    delete localStorage[chave]
  }
  async enviarComando(ordem){
    if(!this.ready||this.pending)throw onlineErro('OFFLINE')
    this.pending=true;this.corte=null
    const chave=this.#chave()
    try{localStorage[chave]=JSON.stringify({em:Date.now(),ordem})}catch{}
    try{
      for(let n=0;;n++){
        try{
          const ida=performance.now(),x=await this.#pede('/command',{corpo:ordem})
          // Pedido que o servidor não aceita ler nunca vai entrar: é recusa, não queda. Repetir só faria a pessoa esperar.
          if(x.status===400||x.status===413){delete localStorage[chave];return {r:{version:ordem.expectedVersion,error:'INVALID'},s:this.base}}
          const d=this.#exige(x)
          delete localStorage[chave]
          this.apply(d,ida)
          return {r:d.r,s:this.base}
        }catch(e){
          if(e.codigo==='SEM_REDE'||e.codigo==='ACORDANDO')this.#instavel()
          if(n>=3||!['SEM_REDE','AGUARDE','ACORDANDO'].includes(e.codigo))throw e
          await new Promise(r=>setTimeout(r,e.codigo==='AGUARDE'?2100:500*2**n))
        }
      }
    }catch(e){this.dentro=false;this.#falhou(e);throw e}
    finally{this.pending=false}
  }
  // ---------- avisos ----------
  avisado(){return !!this.ws?.ouviu&&this.ws.readyState===1}
  ouvir(){
    if(this.ws&&this.ws.readyState<=1||performance.now()<this.wsEm)return
    let ws;try{ws=this.ws=new WebSocket(this.reino.url.replace(/^http/,'ws')+'/events')}catch{return}
    ws.onopen=()=>this.sessao.token().then(t=>ws.send(t)).catch(()=>ws.close())
    ws.onmessage=e=>{
      let d;try{d=JSON.parse(e.data)}catch{return}
      this.wsEspera=1000
      // Primeira resposta desta conexão: o que o chat recebeu enquanto ela esteve caída não foi avisado.
      if(!ws.ouviu){ws.ouviu=true;this.aoSocial?.()}
      if('online' in d)this.ligadas=d.online
      if(d.central||d.meu||'online' in d)this.aoCentral?.(d)
      if(d.social)this.aoSocial?.()
      else if(d.seq>this.seq){this.sujo=true;clearTimeout(this.toque);this.toque=setTimeout(()=>{if(!document.hidden&&!this.pending&&this.ready)this.obterEstado()},ONLINE_RITMO.toque)}
    }
    ws.onclose=e=>{
      if(ws!==this.ws)return
      this.ligadas=undefined;this.aoCentral?.({})
      if(ws.ouviu&&e.code!==1000&&e.code!==1005)onlineFalha('conexao','Aviso em tempo real encerrado: '+({1006:'queda da rede',1012:'servidor reiniciando',4001:'sessão recusada',4002:'aparelhos demais',4003:'conta suspensa',4008:'mensagens demais'}[e.code]||'outro motivo'))
      this.wsEm=performance.now()+this.wsEspera*(.7+Math.random()*.6);this.wsEspera=Math.min(30000,this.wsEspera*2)
      if(e.code===4001)this.sujo=true
      if(e.code===4003){this.cedo=0;this.sujo=true}
    }
  }
  // ---------- conta ----------
  async sair(){
    this.corte=null
    await this.#pede('/conta/sair',{corpo:{}}).catch(()=>{})
    delete localStorage[this.#chave()];this.desligar()
    await this.sessao.sair()
  }
  async excluir(confirmacao){
    const {status,d}=await this.#pede('/conta/excluir',{corpo:{confirmacao},espera:30000})
    if(status!==200)throw onlineErro(d.error||'SEM_REDE')
    delete localStorage[this.#chave()];this.desligar();this.sessao.esquecer()
  }
}

// ---------- partida ----------
// Decidido antes de a tela montar: quem já escolheu o reino online e tem sessão entra direto por ele.
const onlineSessao=typeof window==='undefined'?null:criarSessao()
const onlineGuardaReino=r=>{try{localStorage.coroasReino=JSON.stringify({id:r.id,nome:r.nome,url:r.url,teste:r.teste})}catch{}}
const onlineReino=()=>{try{const r=JSON.parse(localStorage.coroasReino||'null');return r&&onlineEndereco(r.url)?r:null}catch{return null}}
// A entrada existe no aplicativo e em endereço https. No arquivo aberto do disco e no laboratório local, só quando pedida.
const onlineDisponivel=typeof window!=='undefined'&&!window.testServer&&(!!onlinePonte()||location.protocol==='https:'||new URLSearchParams(location.search).has('entrada'))
const onlineAtivo=onlineDisponivel&&onlineModo.ler()==='online'&&!!onlineSessao.atual()&&!!onlineReino()
if(onlineAtivo)window.testServer=true
// Todas as contas de um reino têm a mesma data de início e podem ter o mesmo nome de cidade: o que o aparelho lembra (câmera, relatórios
// lidos, busca, avisos) leva a conta no nome, para uma não herdar o que é da outra.
const contaMarca=onlineAtivo?'_'+onlineSessao.atual().conta:''
