// Configuração central e versionada das regras. Sem dependência de tela, navegador ou armazenamento:
// o mesmo arquivo serve o laboratório offline e um futuro servidor autoritativo, que passará a ser
// o dono destes números (o cliente só os lê). Alterar um valor exige subir RULES_VERSION.
// Custos e tempos já em andamento ficam gravados na própria fila, então mudar as regras não
// corrompe obras, marchas ou salvamentos; relatórios de batalha guardam a versão usada.
const RULES_VERSION='2026-12-26.2'
const deepFreeze=(o:any)=>{for(const v of Object.values(o))if(v&&typeof v==='object')deepFreeze(v);return Object.freeze(o)}
const RULES=deepFreeze({
  versao:RULES_VERSION,
  combate:{
    // ataque, defesa, vida, velocidade, carga — infantaria, arqueiros, cavalaria, cerco.
    // Valores próprios de Coroas, ajustados pela matriz de confrontos (ferramentas/matriz-combate.js):
    // a custo igual infantaria vence cavalaria, cavalaria vence arqueiros, arqueiros vencem infantaria,
    // e o cerco perde em campo aberto e compensa contra muralha e armadilhas.
    atributos:[[10,6,28,1,12],[16,5,28,1,9],[19,5,44,1.6,17],[21,4,48,0.6,26]],
    contra:[2,0,1,-1],           // classe contra a qual cada uma tem vantagem
    // Por classe atacante (infantaria, arqueiros, cavalaria). Medido com custo igual: cada vantagem só é
    // anulada com cerca de +50% de bônus do lado em desvantagem. Com +44% a da cavalaria caía com +29%.
    bonusContra:[.44,.44,.7],
    // Quanto cada classe (linha) procura cada alvo (coluna); o dano é repartido conforme a vida presente.
    preferencia:[[1,.5,2.25,.75],[2,.75,.5,.5],[1,2.5,1.25,1.75],[1,1,1,1]],
    rodadas:30,
    cercoContraMuro:.5,          // bônus do cerco atacante contra cidade murada (e ignora a muralha)
    muroPorPonto:.01, muroMaximo:.6, // redução do dano atacante: nível do muro × 2,5 pontos, até 60%
    armadilhaDano:40, armadilhasPorMuro:50, armadilhaTeto:.2, // nunca derrubam mais que 20% do atacante
    armadilhaCusto:[10,0,5,2], armadilhaSegundos:6,
    ferirFracao:.75,             // parcela das baixas que vira ferido quando há leito
  },
  // Consumo militar: degraus altos rendem mais por vaga do exército e muito menos por recurso, então
  // as tropas baixas continuam úteis. Cura e sustento acompanham o degrau.
  tropa:{
    precoDegrau:[1,1.3,1.7,2.2,2.9,3.8,5,6.5,8.5,11], // o poder sobe 1 + 0,12 por degrau (até 2,08)
    sustentoPorDegrau:.15,       // comida por hora: +15% por degrau acima do primeiro
    curaFracao:.3,               // curar custa 30% de treinar de novo
    // Um lote pode encomendar esta parcela da capacidade do exército. Custo e tempo por soldado não
    // mudam: só deixa de ser preciso voltar ao jogo várias vezes para manter o quartel trabalhando.
    loteParcela:.4,
  },
  mercado:{
    casteloRemetente:8, casteloDestino:5, aliancaHoras:24, // contas novas na aliança não transferem
    capacidade:5000,                 // por caravana: capacidade × nível²
    taxaInicial:.30, taxaPorNivel:.007, taxaMinima:.05,     // a taxa é destruída (sumidouro)
    enviosPorDia:4,                  // limite diário = 4 caravanas cheias
    recebimentoPorCastelo:20000,     // limite diário de quem recebe: valor × castelo²
    // Troca com os mercadores do vale: o que sobra vira o que falta, com taxa. O valor segue a produção da cidade
    // (uma pedreira rende 1/6 de uma serraria do mesmo nível; uma mina, 1/12). A taxa é destruída (sumidouro).
    troca:{valor:[1,1,6,12],taxaInicial:.35,taxaPorNivel:.01,taxaMinima:.10,limitePorNivel:1200}, // limite diário, em valor: 1200 × nível²
  },
  // Teletransporte (regras Coroas; o gênero exige marchas recolhidas, os números são próprios).
  teleporte:{esperaMs:1800000,inicialCasteloMax:5,distanciaMinima:2,raioAliado:8,raioInimigo:3,ermosCastelo:12,tentativas:4000},
  // Bônus temporários (itens). Mesmo tipo soma duração, nunca força; o teto limita o acúmulo.
  bonus:{producao:{pct:.25,tetoHoras:72},ataque:{pct:.1,tetoHoras:12},defesa:{pct:.1,tetoHoras:24}},
  mapa:{
    // Raio em casas a partir da capital. Todas as cidades fundadoras ficam na primeira faixa.
    regioes:[{nome:'Terras do Reino',raio:75,guarda:1,material:1},{nome:'Marcas',raio:170,guarda:1.3,material:2},{nome:'Ermos',raio:1000,guarda:1.7,material:3}],
    quedasPorDia:6,ruinaUmaEm:41,ruinaCastelo:8,ruinasPorDia:3,raioTerritorio:12,bonusColeta:.15
  },
  capital:{pontosTorre:.25,bonusTorre:.1,fadigaPorCoroa:.15,fadigaMinima:.55},
  // Reforço enviado por um jogador: cabe 300 × nível da Embaixada do aliado e fica 4 h (ou até ser recolhido).
  alianca:{reforcoPorEmbaixada:300,reforcoMs:14400000,criarCastelo:8,custo:[20000,20000,0,0],maxMembros:30,maxOficiais:4,trocaMs:3600000,historico:60},
  salao:{preparoMin:[5,10,30], participantes:10, capacidadePorNivel:.1}, // capacidade = marcha do líder × (1 + 0,1 × nível)
  poco:{
    desejosBase:1, niveisPorDesejo:7, desejosMax:5,         // desejos grátis: uma hora de produção
    pagosPorDia:20, custo:[20000,20000,0,0], crescimento:1.15, // × (1 + nível/10)
    chances:[60,25,10,4,1],          // materiais I a V, em %
  },
  equipamento:{
    base:[.005,.008,.012,.017,.023],   // bônus de uma peça por raridade
    porTier:.15, porAprimoramento:.06, // peça lendária, tier V, +10: 5,9% (seis peças: 35% + conjunto)
    conjunto:[.03,.08],                // 3 e 6 peças da mesma especialização
    teto:[.35,.35,.30,.45],            // ataque, defesa, produção, carga/coleta
    nivelSenhor:[1,10,20,30,40], forjaPorTier:[1,7,13,20,27], forjaPorRaridade:[1,5,11,17,24],
    materiais:4, custo:[30000,30000,0,0], porRaridade:4, tempoBase:600,
    custoAprimorar:[8000,8000,0,0], aprimoramentoMax:10, // × nível² × raridade × tier
    fundir:4, desmanche:2, maximo:60,
  },
  // Pesquisas de maestria: conteúdo de fim de jogo e principal destino de longo prazo dos recursos.
  maestria:{
    requisitos:[21,23,25,28,26,29], // academia: infantaria, arqueiros, cavalaria, cerco, medicina, logística
    porNivel:.02,                // ataque e vida da classe, por nível
    leitosPorNivel:.03, marchaPorNivel:.02,
    custoBase:[600000,600000,60000,6000], crescimento:1.35, tempoBase:86400, tempoPasso:43200,
  },
  // Narrativa e tutorial (ESTIMATIVAS próprias, sem fonte). Acelerador = unidades de 30 s.
  historia:{
    comidaPrimeiraFazenda:350,   // remessa inicial da 1ª fazenda (início pioneiro): cobre muro, castelo 2 e 10 soldados
    capitulos:[
      {recursos:[500,500,0,0],acelerador:2},
      {recursos:[1500,1500,500,0],acelerador:3},
      {recursos:[3000,3000,1000,250],acelerador:4},
      {recursos:[5000,5000,2000,500],acelerador:5},
      {recursos:[10000,10000,4000,1000],acelerador:10},
    ],
  },
  // Aceleração gratuita: que filas concluem de graça e até quanto tempo falta. Única fonte desta regra.
  // vip:'nivel' = vale o tempo do nível VIP, mesmo com o VIP parado; vip:'ativo' = só com o VIP ativo.
  // fator multiplica o tempo do nível naquela fila.
  // Agenda de obras: melhorias pagas que esperam uma fila livre. Lugares para todos e lugar extra com o VIP ativo.
  obras:{agendaCastelo:4,agenda:2,agendaVip:1},
  gratis:{segundosBase:300,filas:{build:{vip:'nivel',fator:1},tech:{vip:'nivel',fator:1},train:{vip:'ativo',fator:1}}},
  // Coleta no mapa (ESTIMATIVAS próprias; do gênero só está confirmado que a marcha tem carga e que quem chega a um
  // ponto ocupado volta). A tropa fica no ponto até encher a carga, esgotar o ponto ou ser chamada de volta.
  coleta:{
    porTropa:[.05,.04,.03,.02],  // unidades por segundo de cada soldado: infantaria trabalha mais; cavalaria e cerco carregam mais
    tetoBase:1.5, tetoPorNivel:.6, // frentes de trabalho do ponto: além disto, mais tropa só aumenta a carga
    logistica:.15,               // por nível de Logística acima do 2º
    castelo:.03,                 // por nível de castelo acima do 10º
    minimoSeg:15,
    // Começo do reino: a estadia é a mesma, só mais curta (até o castelo indicado, em segundos).
    inicio:[{ate:2,maximo:40},{ate:4,maximo:150}],
    // Disputa: qualquer um pode atacar um ponto ocupado por quem não é aliado nem tem pacto.
    disputa:{
      saque:.5,                  // parte do que já foi colhido que o vencedor pode levar, até a carga dele
      protegeIniciante:true,     // reino novo tem a tropa no ponto poupada, contra qualquer atacante
      protegeEscudo:false,       // escudo e trégua protegem a cidade, não a tropa fora dela
      vencedorColhe:true,        // o vencedor ocupa o ponto com a carga que sobrar
    },
    ia:{parcela:.5,guardaPorCastelo:20,perdaMaxima:.35,alcance:12}, // rivais: supõem a guarda pelo castelo, sem ver o que não espionaram
  },
  // Exigências do castelo: nível → {construção: nível}. Uma ou duas por nível, mudando ao longo da progressão. As dos níveis
  // 17 a 19 (mina, muralha e embaixada) coincidem com o que se confirmou do Clash of Kings; o resto é próprio.
  // Regras de segurança (requisitos-test.js): nada acima do nível do castelo atual nem de construção ainda bloqueada.
  castelo:{requisitos:{
    2:{muralha:1}, 3:{serraria:2}, 4:{muralha:3}, 5:{armazem:4,quartel:2}, 6:{muralha:5}, 7:{academia:5,fazenda:6}, 8:{muralha:7,hospital:4},
    9:{tenda:7,quartel:6}, 10:{muralha:9,armazem:9}, 11:{academia:9,embaixada:7}, 12:{muralha:11,arqueiros:9}, 13:{estabulo:10,fazenda:11},
    14:{muralha:13,pedreira:11}, 15:{hospital:12,armazem:13}, 16:{muralha:15,academia:14}, 17:{mina:16,tenda:14}, 18:{muralha:17,quartel:15},
    19:{embaixada:18,serraria:16}, 20:{muralha:19,academia:17}, 21:{pedreira:20,salao:15}, 22:{muralha:21,hospital:18}, 23:{arqueiros:19,armazem:21},
    24:{muralha:23,mina:21}, 25:{academia:22,estabulo:20}, 26:{muralha:25,tenda:23}, 27:{praca:20,fazenda:25}, 28:{muralha:27,oficina:21},
    29:{embaixada:24,pedreira:26}, 30:{muralha:29,academia:26}, 31:{quartel:28,mina:26}, 32:{muralha:31,armazem:29}, 33:{hospital:28,salao:22},
    34:{muralha:33,farol:27}, 35:{academia:31,serraria:31}, 36:{muralha:35,arqueiros:30}, 37:{praca:28,mina:32}, 38:{muralha:37,estabulo:31},
    39:{embaixada:32,tenda:33}, 40:{muralha:39,academia:35,armazem:36},
  }},
  // VIP (ESTIMATIVAS próprias; sem pagamento e sem vantagem militar). São seis coisas separadas: nível (sai dos
  // pontos), pontos, ativação, vencimento, benefícios e histórico. A conclusão grátis é do NÍVEL e nunca vence;
  // produção e itens do dia dependem da ATIVAÇÃO. Curva e fontes: simulação em BALANCEAMENTO.md (ferramentas/simular-vip.js).
  vip:{
    ativacaoInicialDias:30,      // todo reino novo começa no VIP 1, sem pontos, com 30 dias ativos
    niveis:[
      {n:1,pontos:0,gratisSeg:300,producao:.02,diario:{speed300:1}},
      {n:2,pontos:500,gratisSeg:360,producao:.03,diario:{speed300:1,wood100:1}},
      {n:3,pontos:1500,gratisSeg:420,producao:.04,diario:{speed300:1,wood100:1,food100:1}},
      {n:4,pontos:3500,gratisSeg:480,producao:.05,diario:{speed300:2,wood100:2,food100:2}},
      {n:5,pontos:7500,gratisSeg:600,producao:.06,diario:{speed300:2,wood500:1,food500:1}},
      {n:6,pontos:13000,gratisSeg:720,producao:.07,diario:{speed300:2,wood500:1,food500:1,stone250:1}},
      {n:7,pontos:21000,gratisSeg:840,producao:.08,diario:{speed300:3,wood500:2,food500:2,stone250:1}},
      {n:8,pontos:32000,gratisSeg:960,producao:.09,diario:{speed300:3,wood500:2,food500:2,stone250:1,iron125:1}},
      {n:9,pontos:46000,gratisSeg:1080,producao:.1,diario:{speed3600:1,wood500:3,food500:3,stone250:2,iron125:1}},
      {n:10,pontos:65000,gratisSeg:1200,producao:.12,diario:{speed3600:1,speed300:2,wood2500:1,food2500:1,stone250:2,iron125:2}},
    ],
    // Fontes gratuitas de pontos: poucas, pequenas e com ciclo. Cada uma credita no máximo uma vez por ciclo
    // (dia, semana ou única por identificador); não existe fonte repetível. Missões comuns não dão pontos.
    fontes:{
      presenca:{pontos:10,ciclo:'dia',nome:'Presença do dia'},
      dia:{pontos:10,horas:12,ciclo:'dia',nome:'Dia completo'},
      semana:{pontos:40,horas:48,ciclo:'semana',nome:'Semana completa'},
      capitulo:{pontos:[20,30,40,50,60],ciclo:'unica',nome:'Capítulo da jornada'},
    },
    historico:40,
  },
  correio:{maximo:60,avisoEscudoMs:7200000},
  // Pacote de boas-vindas: um por jogador, sempre pelo correio. speed30 são as unidades de 30 s.
  boasVindas:{wood500:4,food500:4,stone250:2,iron125:2,speed30:5,speed300:4,build900:2,speed3600:1,shield24:1,recruit0:2,xp20:2,supplies:1},
  // Proteções UNIVERSAIS: valem para qualquer atacante e qualquer defensor, humano ou IA.
  protecao:{
    casteloMinimo:8,             // cidade abaixo disto não pode ser saqueada…
    agressaoMs:86400000,         // …salvo se ela mesma atacou uma cidade nas últimas 24 h
    treguaAtaqueMs:3600000,      // trégua mínima de quem foi atacado e não perdeu quase nada
    treguaDefesaMs:21600000,     // atacante repelido
    treguaDerrotaMs:[28800000,57600000,86400000], // 1ª, 2ª e 3ª derrota seguidas do defensor
    perdaPesadaTropas:.3, perdaPesadaMinimo:50, perdaPesadaSaque:.25,   // qualquer uma vale pelo menos a 2ª trégua
    janelaDerrotasMs:172800000,  // 48 h
    // Saque contra cidade muito menor rende menos (não bloqueia guerra): acima de 3 níveis de castelo
    // de diferença, cada nível a mais tira 20% do saque, até o piso de 20%.
    saqueDiferenca:{livre:3,porNivel:.2,minimo:.2},
  },
  // Decisões ESTRATÉGICAS da IA: não são regra do jogo e não limitam jogadores humanos.
  ia:{
    ritmo:[4,16,32],             // a cada quantos turnos de 15 min o rival administra a cidade
    parcelaSaque:.85,            // parte do exército que um rival leva num saque
    alcance:16,                  // distância máxima de um alvo
    diferencaCastelo:2,          // o rival não desce mais que isto abaixo do próprio castelo
    espiaoValidoMs:7200000, desprezoMs:86400000, rancorMs:86400000,
    saciadoMs:259200000,         // depois de saquear uma cidade com sucesso, procura outros alvos por este tempo
    ausenteMs:86400000,          // o rival deixa de saquear quem está fora há mais que isto
  },
  // Tamanho da marcha: castelo garante o começo; a Praça de reunião o amplia nível a nível.
  marcha:{porCastelo:40,porPraca:220,porPraca2:8},
  // Tempo do mundo persistente.
  mundo:{
    turnoMs:900000,
    // Numa ausência longa o mundo continua evoluindo, com passos maiores e custo limitado.
    recuperacao:[{ate:86400000,passo:900000},{ate:604800000,passo:3600000},{ate:2592000000,passo:10800000},{ate:7776000000,passo:43200000},{ate:31536000000,passo:172800000},{ate:Infinity,passo:2592000000}],
    capitalRecuperacaoMs:604800000,  // além disto, numa ausência, novas disputas do trono esperam o retorno
    avancoMaximoMs:31536000000,  // ferramenta administrativa: até 365 dias por comando
    // Estoque de cada ponto de coleta por recurso (madeira, comida, pedra, ferro) e nível 1 a 5. Pontos altos pagam
    // uma viagem longa; pedra e ferro são mais raros, como na produção da cidade. Volta ao cheio em regeneracaoMs.
    estoque:[[1280,3200,8000,18000,36000],[1280,3200,8000,18000,36000],[1280,2560,4800,8400,14000],[1280,2560,3840,5120,7500]], regeneracaoMs:7200000,
  },
})
const VIP=RULES.vip
