// Catálogo da Loja Real: moeda, pacotes, produtos, preços, limites e ganhos gratuitos. Só dados: nenhuma regra mora aqui.
// Mudou preço, conteúdo ou limite? É só aqui. `LOJA=<perfil>` em `ferramentas/progressao.js` refaz as contas e `loja-test.js` barra incoerência.
// Preços em reais são referência: a cobrança real está desligada até existir provedor credenciado (ver docs/LOJA_REAL.md).
const LOJA_VERSAO=2
const LOJA_RARIDADES={comum:'Comum',rara:'Rara',epica:'Épica',lendaria:'Lendária',imperial:'Imperial'}
const LOJA_CATEGORIAS=[
  {id:'pacotes',nome:'Pacotes Reais',arte:'pacote_ouro'},{id:'ofertas',nome:'Ofertas',arte:'oferta_obra'},{id:'recompensas',nome:'Recompensas especiais',arte:'loja_cesta'},
  {id:'molduras',nome:'Molduras de perfil',arte:'moldura_rubis'},{id:'governante',nome:'Governante',arte:'portrait_elmo_coroado'},{id:'cosmeticos',nome:'Cosméticos de marcha',arte:'marcha_ouro'},
  {id:'castelo',nome:'Estética do castelo',arte:'portao_vis_real'},{id:'estandartes',nome:'Estandartes',arte:'estandarte_vis_real'},{id:'aceleradores',nome:'Aceleradores',arte:'item_build3600'},
  {id:'suprimentos',nome:'Suprimentos',arte:'item_carga4'},{id:'teletransportes',nome:'Teletransportes',arte:'item_tpTarget'},{id:'protecoes',nome:'Proteções',arte:'item_shield24'},
]
// Valor de referência de cada item, em Moedas Reais. É o preço avulso, a base das ofertas e a régua dos pacotes.
const LOJA_VALOR:Record<string,number>={speed3600:18,speed28800:135,build3600:15,research3600:15,train3600:12,heal3600:8,march25:12,
  carga1:10,carga4:38,carga12:108,buffProd8:30,vigor25:18,vigor50:34,vigor100:64,shield8:40,shield24:105,repair:6,tpRandom:40,tpAlliance:80,tpTarget:180,bauTesouro:86}
// Horas de fila que cada item adianta: é por aqui que a cota de aceleração é cobrada, venha o item avulso ou em oferta.
const LOJA_HORAS:Record<string,number>={speed3600:1,speed28800:8,build3600:1,research3600:1,train3600:1,heal3600:1,bauTesouro:2}

// ---------- cosméticos ----------
// [grupo do perfil, id, nome, raridade, preço em moedas, descrição, arte]. Preço 0 = exclusivo de um pacote, nunca avulso.
// Nenhum cosmético muda número de combate, produção ou tempo.
const LOJA_COSMETICOS=([
  ['molduras','carvalho','Carvalho antigo','comum',30,'Tábuas de carvalho presas por cantoneiras de ferro.'],
  ['molduras','freixo','Freixo claro','comum',30,'Madeira clara com roseta de bronze em cada canto.'],
  ['molduras','palicada','Paliçada','comum',45,'Estacas apontadas e amarradas, como a primeira cerca do vale.'],
  ['molduras','rebites','Ferro rebitado','comum',40,'Chapa escura fechada por quarenta rebites.'],
  ['molduras','bronzeantigo','Bronze antigo','comum',55,'Bronze coberto pelo azinhavre dos séculos.'],
  ['molduras','estanho','Estanho polido','comum',35,'Cantos largos e frisos gêmeos de estanho.'],
  ['molduras','cobre','Cobre martelado','comum',45,'Marcas de martelo do mestre caldeireiro.'],
  ['molduras','couro','Couro de sela','comum',50,'Couro costurado à mão, com quatro fivelas.'],
  ['molduras','corda','Cordame','comum',40,'Três cabos torcidos e presos por grampos de ferro.'],
  ['molduras','pedra','Pedra de cantaria','comum',60,'Blocos assentados sem argamassa.'],
  ['molduras','tijolo','Olaria do vale','comum',50,'Tijolo cozido com cantos de pedra.'],
  ['molduras','vime','Colheita trançada','comum',80,'Vime trançado com quatro feixes de trigo.'],
  ['molduras','nobre','Prata nobre','rara',140,'Prata lavrada com flor-de-lis no alto.'],
  ['molduras','cavaleiro','Cavaleiro','rara',180,'Aço de armadura, espadas cruzadas e escudo rubro.'],
  ['molduras','fortaleza','Fortaleza','rara',160,'Muralha com ameias e quatro torreões.'],
  ['molduras','floresta','Floresta','rara',120,'Galhos vivos, folhas de carvalho e frutos vermelhos.'],
  ['molduras','inverno','Inverno','rara',150,'Prata fria, flocos nos cantos e pingentes de gelo.'],
  ['molduras','mercador','Mercador','rara',170,'Nogueira escura forrada de moedas.'],
  ['molduras','explorador','Explorador','rara',130,'Rosa dos ventos e escala de navegação.'],
  ['molduras','guardiao','Guardião','rara',160,'Quatro escudos azuis e uma torre de ouro.'],
  ['molduras','galhada','Galhada','rara',110,'Nogueira com galhadas e âmbar.'],
  ['molduras','vinhedo','Vinhedo','rara',100,'Ramos de videira carregados de uva.'],
  ['molduras','esmeraldas','Esmeraldas','epica',340,'Ouro cravejado de verde. Um brilho percorre as pedras.'],
  ['molduras','rubis','Rubis','epica',360,'Ouro cravejado de vermelho, com luz pulsando nas pedras.'],
  ['molduras','safiras','Safiras','epica',350,'Prata cravejada de azul, com cintilação lenta.'],
  ['molduras','gloria','Glória militar','epica',420,'Louros, espadas e a águia no escudo. Faíscas sobem do metal.'],
  ['molduras','trigal','Trigal dourado','epica',300,'Espigas de ouro e sol da colheita. Folhas ao vento.'],
  ['molduras','falcao','Asas do falcão','epica',400,'Asas abertas de prata. Penas caem de leve.'],
  ['molduras','vitral','Vitral','epica',280,'Vidro de catedral, com luz que atravessa as cores.'],
  ['molduras','mare','Maré','epica',320,'Ondas de prata e pérolas, com reflexo de água.'],
  ['molduras','chamas','Chamas','lendaria',900,'Ferro negro em fogo vivo.'],
  ['molduras','gelo','Gelo eterno','lendaria',850,'Cristais que nunca derretem, sob neve fina.'],
  ['molduras','obsidiana','Obsidiana','lendaria',800,'Vidro de vulcão com lava correndo por dentro.'],
  ['molduras','tempestade','Tempestade','lendaria',1000,'Nuvem carregada e relâmpagos nos cantos.'],
  ['molduras','dragao','Dragão','lendaria',1200,'Duas cabeças de escama verde e olhos em brasa.'],
  ['molduras','ouroimperial','Ouro imperial','lendaria',700,'Ouro de lei, coroa, águia e louros, com brilho corrido.'],
  ['molduras','coroareal','Coroa Real','imperial',2400,'A coroa sobre veludo, safiras e raios de luz.'],
  ['molduras','diamantes','Diamantes','imperial',2800,'Trinta e oito diamantes e luz de prisma.'],
  ['molduras','solimperial','Sol da Coroa de Ferro','imperial',2000,'O sol do reino atrás da coroa de ferro.'],
  ['molduras','eclipse','Eclipse','imperial',1600,'As fases da lua em platina, com halo violeta.'],
  ['retratos','elmocoroado','Elmo coroado','rara',180,'Aço polido sob uma coroa de rubis.','portrait_elmo_coroado'],
  ['retratos','elmogelo','Vigia do inverno','epica',320,'Elmo de aço azul e olhos de gelo.','portrait_elmo_gelo'],
  ['retratos','elmoobsidiana','Cavaleiro das cinzas','epica',360,'Elmo negro com brasa no olhar.','portrait_elmo_obsidiana'],
  ['retratos','elmosolar','Rosto do sol','lendaria',0,'Elmo de ouro com coroa de raios.','portrait_elmo_solar'],
  ['simbolos','estrela','Estrela','comum',40,'Símbolo de oito pontas para o brasão.','simbolo_estrela'],
  ['simbolos','chave','Chave','comum',50,'A chave da cidade, para o brasão.','simbolo_chave'],
  ['simbolos','machados','Machados','comum',60,'Machados cruzados, para o brasão.','simbolo_machados'],
  ['simbolos','chama','Chama','rara',100,'A chama do altar, para o brasão.','simbolo_chama'],
  ['cores_titulo','prata','Título em prata','comum',60,'O título honorífico escrito em prata.','titulo_cor_prata'],
  ['cores_titulo','esmeralda','Título em esmeralda','rara',120,'O título honorífico em verde vivo.','titulo_cor_esmeralda'],
  ['cores_titulo','safira','Título em safira','rara',120,'O título honorífico em azul vivo.','titulo_cor_safira'],
  ['cores_titulo','rubi','Título em rubi','rara',120,'O título honorífico em vermelho vivo.','titulo_cor_rubi'],
  ['cores_titulo','ouro','Título em ouro','epica',280,'O título honorífico em ouro, com brilho.','titulo_cor_ouro'],
  ['cores_titulo','bronze','Título em bronze','rara',0,'O título honorífico em bronze velho.','titulo_cor_bronze'],
  ['cores_titulo','aurora','Título da aurora','lendaria',620,'As cores da aurora correm pelo título.','titulo_cor_aurora'],
  ['fundos','alvorada','Alvorada no vale','rara',140,'O sol nasce atrás do castelo.','fundo_alvorada'],
  ['fundos','poente','Último sol','rara',150,'Céu de brasa sobre as serras.','fundo_poente'],
  ['fundos','tempestade','Noite de tempestade','epica',280,'Um raio cai atrás das torres.','fundo_tempestade'],
  ['fundos','aurora','Aurora do norte','epica',340,'Véus de luz sobre a neve.','fundo_aurora'],
  ['fundos','luar','Luar sobre o castelo','epica',0,'Lua cheia, estrelas e janelas acesas.','fundo_luar'],
  ['marchas','folhas','Outono em marcha','rara',150,'Folhas de outono seguem as suas marchas.','marcha_folhas'],
  ['marchas','brasas','Rastro de brasas','epica',320,'Brasas sobem do chão por onde a tropa passa.','marcha_brasas'],
  ['marchas','neve','Ventos do norte','epica',320,'Flocos de neve acompanham a coluna.','marcha_neve'],
  ['marchas','ouro','Cortejo dourado','lendaria',650,'Pó de ouro cai atrás do estandarte.','marcha_ouro'],
  ['chegadas','clarins','Toque de clarins','rara',160,'Raios de luz abrem quando a tropa chega.','chegada_clarins'],
  ['chegadas','petalas','Chuva de pétalas','rara',180,'O reino recebe os seus com flores.','chegada_petalas'],
  ['chegadas','relampago','Relâmpago','epica',380,'Um raio cai no ponto de chegada.','chegada_relampago'],
  ['chegadas','coroa','Coroação','lendaria',700,'A coroa surge sobre a tropa vitoriosa.','chegada_coroa'],
  ['luzes','azul','Fogo azul','rara',140,'Braseiros e tochas da cidade em azul.','luz_azul'],
  ['luzes','verde','Fogo esmeralda','rara',140,'Braseiros e tochas da cidade em verde.','luz_verde'],
  ['luzes','rubra','Fogo rubro','rara',150,'Braseiros e tochas da cidade em vermelho.','luz_rubra'],
  ['luzes','violeta','Fogo violeta','epica',290,'Braseiros e tochas da cidade em violeta.','luz_violeta'],
  ['luzes','diamante','Fogo de diamante','lendaria',0,'Chama branca, quase prata.','luz_diamante'],
  ['portoes','panos','Portão em festa','rara',180,'Dois panos com o seu brasão no portão.','portao_vis_panos'],
  ['portoes','lanternas','Portão das lanternas','rara',160,'Um cordão de lanternas acesas sobre a entrada.','portao_vis_lanternas'],
  ['portoes','real','Portão real','lendaria',750,'Panos com o brasão, lanternas e coroa de luz.','portao_vis_real'],
  ['pracas','estatua','Estátua do fundador','epica',300,'Bronze antigo com coroa de ouro, na praça.','praca_estatua'],
  ['pracas','fonte','Fonte dos lírios','epica',340,'Água corrente e flor-de-lis de ouro, na praça.','praca_fonte'],
  ['pracas','obelisco','Obelisco da vitória','lendaria',680,'Pedra negra, ouro e rubis, na praça.','praca_obelisco'],
  ['estandartes_vivos','franja','Franja dourada','rara',120,'Borda e franja de ouro no estandarte.','estandarte_vis_franja'],
  ['estandartes_vivos','geada','Estandarte da geada','epica',300,'Flocos em volta do estandarte.','estandarte_vis_geada'],
  ['estandartes_vivos','brasas','Estandarte em brasas','epica',300,'Fagulhas em volta do estandarte.','estandarte_vis_brasas'],
  ['estandartes_vivos','real','Estandarte real','lendaria',0,'Franja de ouro e estrelas que cintilam.','estandarte_vis_real'],
] as any[]).map(([grupo,id,nome,raridade,preco,descricao,arte])=>({grupo,id,nome,raridade,preco,descricao,arte:arte||'moldura_'+id}))
// Categoria da loja onde cada grupo aparece e nome do espaço que o cosmético ocupa.
const LOJA_GRUPOS={molduras:['molduras','Moldura'],retratos:['governante','Retrato'],cores_titulo:['governante','Cor do título'],fundos:['governante','Fundo do perfil'],marchas:['cosmeticos','Aparência de marcha'],chegadas:['cosmeticos','Chegada da tropa'],
  luzes:['castelo','Iluminação'],portoes:['castelo','Portão'],pracas:['castelo','Monumento'],simbolos:['estandartes','Símbolo do brasão'],estandartes_vivos:['estandartes','Estandarte vivo']}

const LOJA={
  versao:LOJA_VERSAO,
  moeda:{nome:'Moeda Real',plural:'Moedas Reais',arte:'moeda_real',artePequena:'moeda_real_p',livro:200,historico:120},
  // Conquistas excepcionais, uma vez na vida da conta: [id, nome, exigência do perfil, quanto, moedas].
  feitos:([
    ['c10','Castelo 10','castelo',10,20],['c15','Castelo 15','castelo',15,30],['c20','Castelo 20','castelo',20,50],['c25','Castelo 25','castelo',25,80],['c30','Castelo 30','castelo',30,120],['c35','Castelo 35','castelo',35,160],['c40','Castelo 40','castelo',40,300],
    ['gigante','Gigante de granito derrubado','gigante',1,30],['rei','Rei das Cinzas derrubado','reicinzas',1,60],['trono','Primeira coroa da capital','capital',1,100],
    ['sabio','Cem níveis de pesquisa','estudos',100,40],['mestre','Duzentos níveis de pesquisa','estudos',200,80],['cacador','Cem caçadas vencidas','cacadas',100,20],['lenda','Quinhentas caçadas vencidas','cacadas',500,60],
    ['guerra','Cinquenta batalhas vencidas','batalhas',50,40],['baluarte','Vinte e cinco ataques repelidos','defesas',25,30],['celeiro','Dez milhões trazidos do mapa','colheita',10000000,50],
  ] as any[]).map(([id,nome,tipo,n,moedas])=>({id,nome,tipo,n,moedas})),
  // Eventos com participação de verdade: cada um conta a partir da criação da carteira e tem teto por mês (30 dias).
  eventos:[
    {id:'ev_rei',nome:'Queda do Rei das Cinzas',tipo:'reicinzas',moedas:15,porMes:2,arte:'busca_chefes'},
    {id:'ev_capital',nome:'Vitória na disputa da capital',tipo:'capital',moedas:40,porMes:2,arte:'imperial_capital'},
  ],
  // Sem servidor, o relógio é do aparelho: moedas de evento param neste total para a vida inteira da partida local.
  tetoEventosLocal:600,
  cesta:{id:'cesta',nome:'Cesta do intendente',arte:'loja_cesta',itens:{carga1:1,build900:2,research900:2,heal900:2,vigor10:1}},
  // Cotas por período, somando avulsos e ofertas. Pacotes têm limite próprio por mês.
  cotas:{aceleracao:{nome:'aceleração',unidade:'h',semana:20,mes:60},suprimento:{nome:'carregamentos',unidade:'h de produção',semana:36},vigor:{nome:'vigor',unidade:'pontos',semana:300},protecao:{nome:'proteção',unidade:'h',semana:48}},
  // Horas de aceleração por 30 dias comprando tudo: 296, já com os baús. Mais que isso passava de 25% de vantagem no perfil casual (BALANCEAMENTO.md).
  // ordem = do mais barato ao mais caro. `exige` é o castelo mínimo; `mes` é o limite de compras em 30 dias.
  pacotes:[
    {id:'madeira',nome:'Pacote Madeira',arte:'pacote_madeira',raridade:'comum',centavos:260,moedas:100,exige:3,mes:4,itens:{speed3600:1,build3600:1,carga1:2},descricao:'Um baú rústico para começar.'},
    {id:'ferro',nome:'Pacote Ferro',arte:'pacote_ferro',raridade:'comum',centavos:790,moedas:320,exige:5,mes:3,itens:{speed3600:2,build3600:2,train3600:2,heal3600:2,carga4:1,vigor25:2},descricao:'Cofre reforçado com placas de ferro.'},
    {id:'bronze',nome:'Pacote Bronze',arte:'pacote_bronze',raridade:'rara',centavos:1490,moedas:650,exige:8,mes:2,itens:{bauTesouro:1,speed3600:4,build3600:3,research3600:3,train3600:3,heal3600:3,vigor50:1,tpAlliance:1},cosmetico:['cores_titulo','bronze'],descricao:'Baú entalhado, com cor de título exclusiva.'},
    {id:'prata',nome:'Pacote Prata',arte:'pacote_prata',raridade:'epica',centavos:2990,moedas:1400,exige:10,mes:2,itens:{bauTesouro:2,speed3600:8,build3600:6,research3600:6,train3600:5,heal3600:5,carga12:1,vigor50:2,shield8:1,tpAlliance:1},cosmetico:['fundos','luar'],descricao:'Cofre nobre prateado, com fundo de perfil exclusivo.'},
    {id:'ouro',nome:'Pacote Ouro',arte:'pacote_ouro',raridade:'lendaria',centavos:5990,moedas:3000,exige:12,mes:1,itens:{bauTesouro:4,speed28800:2,speed3600:4,build3600:8,research3600:8,train3600:6,heal3600:6,carga12:2,vigor100:2,shield24:1,tpTarget:1},cosmetico:['estandartes_vivos','real'],descricao:'Tesouro real, com estandarte vivo exclusivo.'},
    {id:'diamante',nome:'Pacote Diamante',arte:'pacote_diamante',raridade:'imperial',centavos:11990,moedas:6400,exige:15,mes:1,itens:{bauTesouro:8,speed28800:4,speed3600:8,build3600:14,research3600:14,train3600:10,heal3600:10,carga12:5,vigor100:4,shield24:2,tpTarget:2},cosmetico:['retratos','elmosolar'],extra:['luzes','diamante'],descricao:'Tesouro imperial, com retrato e iluminação exclusivos.'},
  ],
  // Quem já tem o cosmético do pacote recebe isto no lugar, em cada nova compra.
  cosmeticoRepetido:{bauTesouro:1},
  // Avulsos: [categoria, item, máximo por semana, cota, quanto da cota cada unidade gasta]. O preço é LOJA_VALOR.
  avulsos:[
    ['aceleradores','speed3600',10,'aceleracao',1],['aceleradores','speed28800',2,'aceleracao',8],['aceleradores','build3600',10,'aceleracao',1],['aceleradores','research3600',10,'aceleracao',1],['aceleradores','train3600',10,'aceleracao',1],['aceleradores','heal3600',10,'aceleracao',1],['aceleradores','march25',10],
    ['suprimentos','carga1',10,'suprimento',1],['suprimentos','carga4',6,'suprimento',4],['suprimentos','carga12',3,'suprimento',12],['suprimentos','vigor25',6,'vigor',25],['suprimentos','vigor50',4,'vigor',50],['suprimentos','vigor100',2,'vigor',100],['suprimentos','buffProd8',3],
    ['teletransportes','tpRandom',2],['teletransportes','tpAlliance',2],['teletransportes','tpTarget',1],
    ['protecoes','shield8',4,'protecao',8],['protecoes','shield24',2,'protecao',24],['protecoes','repair',20],
  ] as any[],
  // Ofertas: sempre abertas, sem contagem regressiva. O desconto é sobre a soma dos avulsos, calculada na hora a partir de LOJA_VALOR.
  ofertas:[
    // Coleção da Coroa. Uma aquisição por ciclo, usando a mesma cota de horas dos avulsos.
    {id:'of_muralha',cofre:true,nome:'Vigília da Torre',arte:'pacote_bronze',raridade:'rara',desconto:10,mes:1,itens:{build3600:1,heal3600:1},descricao:'Uma hora de construção e uma de cura.'},
    {id:'of_chanceler',cofre:true,nome:'Legado do Chanceler',arte:'pacote_ouro',raridade:'epica',desconto:15,mes:1,itens:{build3600:2,research3600:2,speed3600:1},descricao:'Duas horas de construção, duas de pesquisa e uma universal.'},
    {id:'of_soberano',cofre:true,nome:'Tesouro do Soberano',arte:'pacote_diamante',raridade:'imperial',desconto:20,mes:1,itens:{speed28800:1,train3600:2,heal3600:2},descricao:'Oito horas universais, duas de treino e duas de cura.'},
    {id:'of_obra',nome:'Canteiro completo',arte:'oferta_obra',raridade:'comum',desconto:15,semana:2,itens:{build3600:4,carga4:1},descricao:'Para uma obra que não pode esperar.'},
    {id:'of_estudo',nome:'Mesa dos sábios',arte:'oferta_estudo',raridade:'comum',desconto:15,semana:2,itens:{research3600:4,buffProd8:1},descricao:'Quatro horas de pesquisa e uma bênção da colheita.'},
    {id:'of_campanha',nome:'Mochila de campanha',arte:'oferta_campanha',raridade:'rara',desconto:15,semana:2,itens:{vigor50:2,march25:2,heal3600:2},descricao:'Vigor, passo rápido e cura para uma semana de caça.'},
    {id:'of_mudanca',nome:'Mudança segura',arte:'oferta_mudanca',raridade:'rara',desconto:12,semana:1,itens:{tpTarget:1,shield8:1},descricao:'Muda a cidade e protege a chegada.'},
    {id:'of_cavaleiro',nome:'Conjunto do cavaleiro',arte:'oferta_cavaleiro',raridade:'epica',desconto:20,cosmeticos:[['molduras','cavaleiro'],['retratos','elmocoroado'],['chegadas','clarins'],['simbolos','machados']],descricao:'Moldura, retrato, chegada e símbolo. O que já é seu sai da conta.'},
  ] as any[],
}
