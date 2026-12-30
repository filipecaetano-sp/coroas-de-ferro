// Configuração central e versionada das regras. Sem dependência de tela, navegador ou armazenamento:
// o mesmo arquivo serve o laboratório offline e um futuro servidor autoritativo, que passará a ser
// o dono destes números (o cliente só os lê). Alterar um valor exige subir RULES_VERSION.
// Custos e tempos já em andamento ficam gravados na própria fila, então mudar as regras não
// corrompe obras, marchas ou salvamentos; relatórios de batalha guardam a versão usada.
const RULES_VERSION='2027-01-07.1'
const deepFreeze=(o:any)=>{for(const v of Object.values(o))if(v&&typeof v==='object')deepFreeze(v);return Object.freeze(o)}
const RULES=deepFreeze({
  versao:RULES_VERSION,
  safra:{
    // Custos unitários na ordem madeira, comida, pedra, ferro.
    treino:[[5,10,0,0],[8,9,0,1],[9,14,0,3],[14,10,4,5]],
    manutencao:[1,1,2,2],leitos:500,protecaoPorEstudo:.05,
    missoes:{ate:19,inicial:[70,50,30,0],capitulo:[1500,1250,900,450],classica:[40,40,20,5]},
    estudo:{base:[90,100,40,10],cresce:1.45,segundos:[600,1800,5400,10800,21600,43200,64800,86400,108000,129600],passo:10800},
    horas:12,pesos:[1,1,6,12],
    // Ganho sobre a tabela histórica, interpolado por faixa. A fazenda cobre também o exército.
    producao:[{1:1,5:1.18,10:1.38,20:1.55,30:1.65,40:1.78},
      {1:1,5:1.25,10:1.55,20:1.85,30:2,40:2.2},
      {1:1,10:1.1,20:1.23,30:1.36,40:1.52},{1:1,15:1.09,25:1.2,40:1.45}],
    retornoHoras:{1:12,10:48,15:96,20:168,25:240,30:360,35:480,40:600},
    // Multiplicador sobre a duração antiga, sem alongar o prólogo.
    duracao:{3:1,4:5,5:10,7:7,10:4.5,15:3.8,20:2.7,25:2.25,30:1.91,35:1.98,40:1.9},
    baseCastelo:[0,0,0,0,1800,97200,99000,100800,102600,104400,108000],
    reservaHoras:2,curaMax:.7,coleta:{1:1,10:1,20:1.15,30:1.28,40:1.4},
  },
  abastecimento:{
    // Estoque de giro. Expedições, saques, cartas e partidas anteriores nunca perdem o excedente.
    minimo:[18000,18000,10000,8000], obras:[2.2,2.2,4,12], protecao:[4,4,2,2],
    // Por etapa da meta, não por nível atual. Guardar o resgate não aumenta o prêmio.
    premioMeta:[.35,.4,.45,.5,.55,.65,.75,.85,.95],
    pocoMinimo:[180,180,55,30], cargaDiaria:24,
  },
  legado:{
    castelo:40, dias:7, etapas:6, desconto:.08,
    projetos:[
      {nome:'Estrada dos mercadores',efeito:'Carga das marchas',alvo:'carga',custo:[22000000,22000000,3200000,1200000]},
      {nome:'Casa dos cirurgiões',efeito:'Tempo de cura',alvo:'heal',custo:[14000000,29000000,1800000,1700000]},
      {nome:'Arquivo dos mestres',efeito:'Tempo de pesquisa',alvo:'tech',custo:[19000000,21000000,2800000,2400000]},
    ],
  },
  combate:{
    arqueiros:{minimo:.4,ataque:.09,exposicao:.08,cavalaria:.06},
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
    sustentoPorDegrau:.12,       // comida por hora: +12% por degrau acima do primeiro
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
  // Marcha: peso por casa de distância direta. O tempo é peso ÷ velocidade da classe mais lenta.
  // batedor: quantas vezes o espião a cavalo anda mais rápido que a infantaria, na ida e na volta (a cavalaria anda 1,6).
  rota:{pesoPorCasa:4,batedor:3},
  // Marcas do cerco que todos veem: a cena do choque, quanto o incêndio dura numa cidade vencida e quanto a obra do reparo aparece.
  cerco:{cenaMs:7000,fogoMs:2700000,obraMs:900000},
  // Território: ÚNICA fonte das dimensões do reino. Para ampliar ou reduzir, mudar aqui, subir `mapRevision` (catalog.ts), escrever a
  // migração (war.ts) e rodar ferramentas/provincias.cjs, geography-plan.cjs, ferramentas/relevo.cjs e roads-plan.cjs, nesta ordem.
  reino:{
    lado:384,                    // casas por lado: 147.456 no total
    raioImperial:58,             // Domínio Imperial em volta da capital
    porta:[42,2,30,30],          // vale dos reinos fundadores, que entra no anel imperial: centro (oeste, sul) e raios
    divisa:{torcao:14,larga:46,fina:17,capital:40}, // quanto e em que escala a divisa das províncias entorta; perto da capital ela fica reta
    // Um em cada tantos pontos de coleta de nível 2 a 5 dá lugar a campo aberto. Os de nível 1 ficam todos: são os do começo.
    // Medido no reino inteiro: 12,5% menos pontos por casa do que na 0.68.
    pontosRareiam:6.4,
    // Acampamentos hostis fixos (0.70). `folga`: passos entre dois deles, o bastante para um desenho de 92 px não encostar no outro
    // (menos de 3 passos põe as paliçadas a menos de meio corpo). `castelo`: passos até uma cidade fundadora. Forte vizinho também
    // desaloja o acampamento. Medido no reino inteiro: 33% menos acampamentos. Fortes só perdem os que se
    // desenhavam um sobre o outro (9%); recursos, criaturas e chefes não mudam.
    acampamentos:{folga:3,castelo:3},
    // Premissas da estimativa de lotação (ferramentas/reino-medidas.js): casas livres em volta de cada cidade, pontos de coleta e criaturas
    // por cidade e quanto do espaço possível pode virar cidade sem fechar o campo. São estimativas, não limites do jogo.
    cidade:{folga:4,pontos:30,criaturas:8,campo:.5},
    // Reino online: teto de governadores que o estado aceita (não é promessa de capacidade) e como se escolhe o lugar de quem chega.
    vagas:600, castelosIa:60,      // lugares ao todo e, deles, quantos castelos de IA a Central pode manter no reino online
    ingresso:{folga:6,posto:9,bosque:8,vizinhanca:26,vizinhos:3,candidatos:14,tentativas:6000},
  },
  mapa:{
    // Raio em casas a partir da capital e a partir da sede de cada província (vale a faixa mais mansa). As cidades fundadoras ficam na primeira.
    regioes:[{nome:'Terras do Reino',raio:62,sede:24,guarda:1,material:1},{nome:'Marcas',raio:104,sede:50,guarda:1.3,material:2},{nome:'Ermos',raio:2000,sede:2000,guarda:1.7,material:3}],
    quedasPorDia:6,ruinaUmaEm:41,ruinaCastelo:8,ruinasPorDia:3,raioTerritorio:12,bonusColeta:.15
  },
  capital:{pontosTorre:.25,bonusTorre:.1,fadigaPorCoroa:.15,fadigaMinima:.55},
  conselho:{
    cores:['#ffb5a3','#ffd479','#89e6be','#96d7ff','#d0b4ff','#ffacd8','#eff2f8'],
    idiomas:['Português','Español','English','Français','Deutsch','Italiano','Multilíngue'],
    acessos:['Por pedido','Aberta','Só convite'],emblemas:['medal_crown','medal_army','medal_alliance','medal_city'],
    funcoes:['Convites','Admissão','Expulsão','Diplomacia','Pesquisa','Torres','Identidade'],
    estudos:['Comércio','Engenharia','Instrução','Fortificação','Domínio','Cooperação'],
    pais:[-1,0,0,-1,3,3],efeitos:['tempo de pesquisa','tempo de obra','tempo de treino','defesa','torre adicional','segundos de ajuda'],
    niveis:3,estudoMs:900000,estudoCusto:[100,100,30,0],taxa:2,ajuda:15,
    estudoAjuda:60000,apoios:5,vigiaMs:3600000,intervaloVigia:21600000,
    torreCusto:[200,200,60,0],torreMs:1800000,raio:4,vida:3,defesa:5,reparo:[100,100,30,0],
    ataque:[100,200,20,0],soldados:100,alcance:12,cercoMs:3600000,obraAjuda:300000,
    lotes:3,intervalo:900000,doacoes:6,meta:[2,6],peso:5,premio:[5,20],maxAjudas:10,creditoAjuda:2,creditoChat:2,edicaoMs:86400000,
  },
  // Reforço enviado por um jogador: cabe 300 × nível da Embaixada do aliado e fica 4 h (ou até ser recolhido).
  alianca:{mutirao:{minimo:3,castelo:8,permanencia:86400000,segundos:60},reforcoPorEmbaixada:300,reforcoMs:14400000,criarCastelo:8,custo:[20000,20000,0,0],maxMembros:30,maxOficiais:4,trocaMs:3600000,historico:60},
  // Vigor: fôlego das expedições contra criaturas. Nada além de caçada e assalto a chefe o consome.
  // Referência de gênero: barra de 100 pontos que se recompõe com o tempo e não aceita poções acima do cheio.
  vigor:{
    maximo:100, regeneraMs:300000,   // 1 ponto a cada 5 min: de vazio a cheio em 8 h 20 min
    teto:200,                        // compatibilidade com excedente antigo
    pocaoPorDia:150,                 // pontos que se pode beber por dia, somando todas as poções
  },
  // Caçadas: criaturas que nascem no mapa, encontros com chefes e invasões. Valores próprios, ajustados por
  // simulação (ferramentas/progressao.js).
  cacadas:{
    castelo:4,                       // primeira caçada
    celula:12, vagas:3,              // o reino é dividido em quadros; cada um sustenta até três criaturas
    cicloMs:43200000,                // de tempos em tempos o quadro inteiro muda de moradores
    renasceMs:5400000,               // uma criatura vencida deixa a vaga aberta por 1 h 30 min
    folgaCidade:3,                   // nada nasce a menos disto de uma cidade
    raioBusca:80, nivelAcima:14,     // níveis acima do castelo que ainda se pode atacar; a prévia avisa do risco
    combateMs:7000,                  // a tropa fica em combate no local antes de voltar
    // Quem cai numa caçada: parte tem ferimento leve e volta andando com a coluna; o resto vai para o hospital. Contra
    // criaturas ninguém morre enquanto houver leito; contra chefe, três em cem morrem. Sem leito, o excedente morre.
    leves:.35, ferir:{comum:1,encontro:.97},
    // Nível das criaturas: segue a força de marcha das cidades por perto, lida em retratos periódicos do reino. A criatura guarda o nível
    // com que nasceu; só as próximas acompanham quem cresceu. Longe de todos vale uma mistura única, igual nas dez províncias.
    local:{
      retratoMs:10800000,            // de quanto em quanto tempo a força das cidades é lida
      memoriaMs:43200000,            // quem perde ou esconde tropa só baixa um patamar a cada 12 h
      pisoCastelo:.8,                // patamar mínimo: castelo x isto, mesmo sem tropa em casa
      patamarMaximo:99,
      raio:[14,36],                  // casas: em volta da cidade e até onde a influência dela chega
      parteIA:12,                    // de cada cem bandos ao alcance de uma pessoa, quantos seguem uma cidade da IA vizinha
      soltas:.6,                     // parte das criaturas alheias a qualquer cidade na borda do raio (cai com o quadrado da distância)
      // Força do bando ÷ força da marcha: fácil, adequada, desafiadora e perigosa. Medido no combate real: até .30 perde-se menos de
      // 8% da tropa; até .60, menos de 20%; até .92 vence-se com perda alta; acima de 1 perde-se.
      dificuldade:[[.07,.27],[.38,.62],[.68,.94],[1.05,1.4]],
      // Partes de cada dificuldade por vaga do quadro. A primeira, perto da cidade, nunca é perigosa: sempre há o que atacar.
      // Somadas às criaturas soltas e às que seguem rivais, dão perto de 25% fáceis, 45% adequadas, 20% desafiadoras e 10% perigosas,
      // que é o medido em volta da cidade por ferramentas/reino-medidas.js.
      partes:{garantida:[30,70,0,0],comum:[10,42,32,16]},
      livre:[1,40,1.6],              // terras sem dono: nível de 1 a 40, com os baixos mais comuns
    },
    // Efetivo de referência: base x nível ^ expoente, em soldados de infantaria.
    // Bando pequeno tem ao menos 3 + 2 x nível; acima do nível `cauda`, o efetivo cresce mais depressa, como o exército de quem chega lá.
    forca:[.62,2.6], cauda:[28,.25], pesoClasse:[1,1.15,1.6,2],
    especies:{
      lobo:{faccao:'feras',castelo:4,vigor:5,niveis:[1,32],peso:3,vulto:.8,tropa:[0,0,1,0],ataque:0,trofeu:'presa',arte:'fera_lobo'},
      batedor:{faccao:'orcs',castelo:4,vigor:5,niveis:[1,28],peso:3,vulto:.85,tropa:[.55,.15,.3,0],ataque:0,trofeu:'insignia',arte:'orc_batedor'},
      guerreiro:{faccao:'orcs',castelo:8,vigor:8,niveis:[8,40],peso:3,vulto:1.05,tropa:[.85,.15,0,0],ataque:.04,trofeu:'insignia',arte:'orc_guerreiro'},
      arqueiro:{faccao:'orcs',castelo:8,vigor:8,niveis:[8,40],peso:3,vulto:1,tropa:[.25,.75,0,0],ataque:.04,trofeu:'insignia',arte:'orc_arqueiro'},
      ogro:{faccao:'orcs',castelo:15,vigor:12,niveis:[15,40],peso:2,vulto:1.3,tropa:[.45,.1,0,.45],ataque:.06,trofeu:'insignia',arte:'orc_ogro'},
      chefe:{faccao:'orcs',castelo:15,vigor:14,niveis:[15,40],peso:1,vulto:1.5,tropa:[.4,.25,.25,.1],ataque:.1,trofeu:'insignia',arte:'orc_chefe'},
      // Covis só aparecem durante a invasão.
      posto:{faccao:'orcs',covil:true,castelo:4,vigor:7,niveis:[1,16],peso:3,vulto:1.1,tropa:[.6,.2,.2,0],ataque:0,trofeu:'insignia',arte:'covil_posto'},
      toca:{faccao:'feras',covil:true,castelo:4,vigor:7,niveis:[1,16],peso:2,vulto:1.1,tropa:[0,0,1,0],ataque:0,trofeu:'presa',arte:'covil_toca'},
      acampamento:{faccao:'orcs',covil:true,castelo:8,vigor:11,niveis:[8,34],peso:3,vulto:1.4,tropa:[.6,.35,.05,0],ataque:.05,trofeu:'insignia',arte:'covil_acampamento'},
      fortaleza:{faccao:'orcs',covil:true,castelo:15,vigor:16,niveis:[15,40],peso:2,vulto:1.75,tropa:[.5,.25,.1,.15],ataque:.1,trofeu:'insignia',arte:'covil_fortaleza'},
      // Encontros: vida que não volta entre um assalto e outro, fases e prazo para ir embora.
      gigante:{faccao:'ancestrais',encontro:true,castelo:18,vigor:20,niveis:[18,40],vulto:1.6,ataque:.05,trofeu:'runa',arte:'gigante',covilArte:'covil_pico',
        cicloMs:172800000,inicioMs:28800000,permanenciaMs:129600000,assaltos:12,anel:[34,62],
        fases:[{ate:1,nome:'Pele de granito',texto:'A rocha desvia lâminas e flechas; máquinas de cerco ferem melhor.',tropa:[.7,.1,.05,.15],muro:18,ataque:0},
          {ate:.66,nome:'Chuva de rochas',texto:'Arremessa penedos sobre quem fica parado.',tropa:[.35,.15,.05,.45],muro:6,ataque:.12},
          {ate:.33,nome:'Fúria da montanha',texto:'A pele rachou: bate mais forte e se defende menos.',tropa:[.45,.05,.3,.2],muro:0,ataque:.3}]},
      rei:{faccao:'orcs',encontro:true,castelo:22,vigor:25,niveis:[22,40],vulto:2,ataque:.1,trofeu:'cinza',arte:'rei_orc',covilArte:'covil_trono',
        cicloMs:604800000,inicioMs:86400000,permanenciaMs:259200000,assaltos:30,anel:[30,54],
        fases:[{ate:1,nome:'Guarda das Cinzas',texto:'A guarda fecha os escudos em volta do trono.',tropa:[.8,.15,0,.05],muro:10,ataque:0},
          {ate:.66,nome:'Cavaleiros em brasa',texto:'Lobos de guerra investem contra os arqueiros.',tropa:[.25,.1,.65,0],muro:0,ataque:.15},
          {ate:.33,nome:'Coroa partida',texto:'O próprio rei desce do trono. Nenhum golpe seu é leve.',tropa:[.4,.2,.25,.15],muro:0,ataque:.35}]},
    },
    // O que se ganha. Recursos crescem com o vigor gasto e o nível; materiais e itens têm teto por dia.
    recursos:[5,2], partilha:[.36,.36,.18,.1],
    // Fartura: as primeiras vitórias do dia trazem despojo multiplicado. Paga a marcha que a caçada tira da coleta de quem
    // joga pouco, sem render mais a quem caça o dia inteiro.
    fartura:{vitorias:3,fator:3},
    trofeuPorVigor:.13, achadoPorVigor:3, achadosPorDia:6,  // achado: 3% por ponto de vigor, no máximo 6 por dia
    achados:[{ate:9,itens:['speed300','wood500','food500','xp20','mat1']},{ate:19,itens:['speed300','wood500','xp20','mat2','mat1','food500']},
      {ate:29,itens:['build900','xp20','mat2','mat1','xp100','xp20']},{ate:40,itens:['build900','mat3','xp100','mat2','xp100','mat2']}],
    xpSenhorPorVigor:1, xpComandantePorVigor:1.2,
    // Chefes: tudo proporcional ao dano efetivo. Vencer melhora a parte de quem participou; o último golpe não vale mais.
    chefe:{anelProvincia:[12,34],recursos:1.8,vitoria:1.25,trofeus:14,danoMinimo:.01,rivalAssaltos:2,historico:6,
      faixas:[{de:.01,itens:{speed300:1}},{de:.05,itens:{speed300:2,mat2:1}},{de:.15,itens:{build900:1,mat3:1}},{de:.35,itens:{mat2:1,xp100:1}}],
      baixas:.4,                     // o chefe derruba e espalha: de cada cinco que caem, três se levantam e voltam para a fila
      conjunto:.08},                 // ataque conjunto: +8% de ataque pela coordenação
    // Primeira vitória contra cada espécie, uma única vez.
    primeira:{comum:{vigor10:1,xp20:2},covil:{vigor10:1,speed300:2},encontro:{vigor50:1,mat4:1,speed3600:1}},
    // Saber de caçador: vitórias contra a espécie abrem o bestiário e somam 1% de ataque contra ela por grau.
    saber:{graus:[1,10,40,120,300],ataque:.01},
    contratos:{vigor:[25,.8],recompensas:[{speed300:2},{presa:3,xp20:1},{insignia:3,mat1:1}],todos:{vigor10:1,speed300:1}},
    semana:{vigor:300,vitorias:20,recompensas:[{vigor25:1,mat2:1},{insignia:10,speed3600:1},{mat2:2,presa:10}],todos:{vigor25:1,mat3:1}},
    // Invasão: três dias por semana (a partir de sexta, em UTC) os covis surgem perto das cidades.
    invasao:{dia:4,duracaoMs:259200000,cicloMs:21600000,metas:[6,20,45],recompensas:[{vigor10:1,insignia:4},{speed3600:1,insignia:8,mat2:1},{vigor25:1,mat3:1,insignia:15}]},
    // Troca de troféus: limites por semana, para que troféu não vire moeda infinita.
    loja:[{id:'mat2',n:1,custo:{presa:10,insignia:5},semana:4},{id:'vigor25',n:1,custo:{presa:20},semana:2},{id:'speed3600',n:1,custo:{insignia:24},semana:1},
      {id:'mat3',n:1,custo:{insignia:36,presa:12},semana:2},{id:'buffAtk1',n:1,custo:{presa:24},semana:2},{id:'march25',n:1,custo:{presa:8},semana:4},{id:'mat4',n:1,custo:{insignia:30,runa:4},semana:1},{id:'mat5',n:1,custo:{runa:8,cinza:6},semana:1},
      {id:'stone1250',n:1,custo:{insignia:6},semana:8},{id:'iron625',n:1,custo:{insignia:8},semana:8}],
    historico:24,
  },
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
      {recursos:[800,800,0,0],acelerador:2},
      {recursos:[1500,1500,500,0],acelerador:3},
      {recursos:[3000,3000,1000,250],acelerador:4},
      {recursos:[5000,5000,2000,500],acelerador:6},
      {recursos:[10000,10000,4000,1000],acelerador:9},
      {recursos:[16000,16000,6000,2000],acelerador:15},
    ],
  },
  // Aceleração gratuita: que filas concluem de graça e até quanto tempo falta. Única fonte desta regra.
  // vip:'nivel' = vale o tempo do nível VIP, mesmo com o VIP parado; vip:'ativo' = só com o VIP ativo.
  // fator multiplica o tempo do nível naquela fila.
  // Horas de aceleração no prêmio do senhor, de cinco em cinco níveis: os primeiros seis (níveis 5 a 30) chegam todos na primeira semana
  // e pagam cerca de metade; do nível 35 em diante vale uma hora por degrau.
  senhor:{aceleracaoInicial:[.25,.5,.75,1,1.5,2]},
  // Agenda de obras: melhorias pagas que esperam uma fila livre. Lugares para todos e lugar extra com o VIP ativo.
  obras:{agendaCastelo:4,agenda:2,agendaVip:1},
  // folego: filas de lote (treino e cura) podem ser partidas em pedaços de poucos soldados. O tempo que uma conclusão grátis poupou
  // desconta do limite do lote seguinte e volta sozinho, um segundo por segundo: ninguém zera o relógio picando o lote.
  // Medido em ferramentas/medir-lotes.js; obra e estudo não se dividem e não têm fôlego.
  gratis:{segundosBase:60,filas:{build:{vip:'nivel',fator:1},tech:{vip:'nivel',fator:1},train:{vip:'ativo',fator:1,folego:true},heal:{vip:'ativo',fator:1,folego:true}}},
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
  // Território da cidade: que nível do castelo abre cada região. A planta (assets/cidade/plano.py) diz a que região pertence cada lote.
  // O recinto precisa comportar tudo o que existe até a primeira expansão: territorio-test.js refaz essa conta.
  territorio:{regioes:[
    {castelo:1,nome:'Recinto do castelo'},
    {castelo:8,nome:'Terraços do Carvalho'},
    {castelo:10,nome:'Baixada dos Lagos'},
  ]},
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
    // Degraus de 400, 600, 900, 1.400, 2.100, 3.100, 4.700, 7.000 e 10.600 pontos: cada um custa perto de uma vez e meia o anterior.
    // Nenhum limiar subiu em relação a versões antigas, então nenhuma partida perde nível e os pontos guardados valem como estão.
    niveis:[
      {n:1,pontos:0,gratisSeg:120,producao:.02,diario:{speed300:1}},
      {n:2,pontos:400,gratisSeg:150,producao:.03,diario:{speed300:1,wood100:1}},
      {n:3,pontos:1000,gratisSeg:180,producao:.04,diario:{speed300:1,wood100:1,food100:1}},
      {n:4,pontos:1900,gratisSeg:240,producao:.05,diario:{speed300:2,wood100:2,food100:2}},
      {n:5,pontos:3300,gratisSeg:300,producao:.06,diario:{speed300:2,wood500:1,food500:1}},
      {n:6,pontos:5400,gratisSeg:360,producao:.07,diario:{speed300:2,wood500:1,food500:1,stone250:1}},
      {n:7,pontos:8500,gratisSeg:480,producao:.08,diario:{speed300:3,wood500:2,food500:2,stone250:1}},
      {n:8,pontos:13200,gratisSeg:600,producao:.09,diario:{speed300:3,wood500:2,food500:2,stone250:1,iron125:1}},
      {n:9,pontos:20200,gratisSeg:720,producao:.1,diario:{speed3600:1,wood500:3,food500:3,stone250:2,iron125:1}},
      {n:10,pontos:30800,gratisSeg:840,producao:.12,diario:{speed3600:1,speed300:2,wood2500:1,food2500:1,stone250:2,iron125:2}},
    ],
    // Fontes gratuitas de pontos: poucas, pequenas e com ciclo. Cada uma credita no máximo uma vez por ciclo
    // (dia, semana ou única por identificador); não existe fonte repetível. Missões comuns não dão pontos.
    fontes:{
      presenca:{pontos:10,ciclo:'dia',nome:'Presença do dia'},
      dia:{pontos:10,horas:12,ciclo:'dia',nome:'Dia completo'},
      semana:{pontos:40,horas:48,ciclo:'semana',nome:'Semana completa'},
      capitulo:{pontos:[20,30,40,45,50,55],ciclo:'unica',nome:'Capítulo da jornada'},
      cacada:{pontos:10,ciclo:'semana',nome:'Semana de caça completa'},
      encontro:{pontos:[20,30],ciclo:'unica',nome:'Primeira queda de um chefe'},
      conquista:{pontos:15,ciclo:'unica',nome:'Conquista do reino'},
      evento:{pontos:15,ciclo:'semana',nome:'Invasão repelida'},
    },
    historico:40,
  },
  correio:{maximo:60,avisoEscudoMs:7200000},
  // Pacote de boas-vindas: um por jogador, sempre pelo correio. speed30 são as unidades de 30 s.
  boasVindas:{wood500:4,food500:4,stone250:2,iron125:2,speed30:4,speed300:3,build900:2,train900:1,shield24:1,recruit0:2,xp20:2,supplies:1},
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
    chefesAusenciaMs:7776000000, chefesHistoricoMs:1209600000, // campanha sem interação por 90 dias mantém as duas semanas finais
    // Turnos de administração da IA em campanhas locais abandonadas, depois da primeira semana.
    repouso:[{ate:604800000,passo:0},{ate:2592000000,passo:43200000},{ate:7776000000,passo:172800000},{ate:31536000000,passo:604800000},{ate:Infinity,passo:2592000000}],
    capitalRecuperacaoMs:604800000,  // além disto, numa ausência, novas disputas do trono esperam o retorno
    avancoMaximoMs:31536000000,  // ferramenta administrativa: até 365 dias por comando
    // Estoque de cada ponto de coleta por recurso (madeira, comida, pedra, ferro) e nível 1 a 5. Pontos altos pagam
    // uma viagem longa; pedra e ferro são mais raros, como na produção da cidade. Volta ao cheio em regeneracaoMs.
    estoque:[[1280,3200,8000,18000,36000],[1280,3200,8000,18000,36000],[1280,2560,4800,8400,14000],[1280,2560,3840,5120,7500]], regeneracaoMs:7200000,
  },
  // Perfil social e chat (social.ts). Nada aqui dá vantagem militar ou econômica.
  social:{
    // Influência pública: soma simples, sem valor militar. Curtidas recebidas, capítulos concluídos, conquistas e títulos liberados.
    influencia:{curtida:1,capitulo:5,conquista:3,titulo:2},
    // Antispam medido pelo relógio do servidor.
    chat:{max:240,intervaloMs:1200,porMinuto:15,repetidaMs:60000,historico:200,pagina:60,citacao:90},
    amizades:50,pedidos:30,bloqueios:100,
    denuncia:{texto:140,abertas:20},
    foto:{lado:256,bytes:40960},
    presencaMs:{online:90000,hoje:86400000},
  },
})
const VIP=RULES.vip
