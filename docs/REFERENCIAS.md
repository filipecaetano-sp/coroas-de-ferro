# Referências da economia de Coroas de Ferro (0.44.0)

Data da consulta: 23/12/2026. Não há documentação oficial com tabelas e o APK de referência não estava acessível.
As fontes são wikis e guias de fãs, sem número de versão do jogo e com idades diferentes (cerca de 1 a 3 anos).
Por isso nenhum número deve ser tratado como oficial.

## Fontes
| Assunto | Fonte |
|---|---|
| Fazenda, serraria, mina de ferro, muralha | clash-of-kings.fandom.com/wiki/{Farm, Sawmill, Iron_Mine, Walls} |
| Quartel, arqueiros, estábulo, cerco | clash-of-kings.fandom.com/wiki/{Barracks, Range, Stable, Chariot_Plant}; official-clashofkings.fandom.com/wiki/{Farm, Ranges, Barracks} |
| Hospital, tenda, praça, armazém | clash-of-kings.fandom.com/wiki/{Hospital, Military_Tent, Drill_Grounds, Depot} |
| Academia, embaixada, torre, outros | clash-of-kings.fandom.com/wiki/{College, Embassy, Hall_of_War, Watchtower, Market, Fortress, Research, The_Kingdom} |
| Requisitos do castelo | mejoress.com (clash-of-kings-castle-upgrade-requirements); games.lol (guia de melhoria do castelo) |
| Marcha | clashofkingsplay.wordpress.com |
| Construtor único, conclusão grátis | en.namu.wiki (Clash of Kings) |
| Limites e estruturas únicas | clash-of-kings.org/en/building/list; poorthoughts.blogspot.com |
| Tropas / recursos | clashofkingswikia.blogspot.com; bstechreview (ferro no castelo 10, mithril no 15) |

## Correspondência de recursos
Madeira = madeira; comida = comida; **ferro do CoK = Pedra**; **mithril do CoK = Ferro**.

## Confirmado nas fontes (antes do ajuste de ritmo)
- Produção por hora da fazenda (1–30) e da mina de ferro do CoK (1–25).
- Parte dos custos e tempos de castelo, muralha, fazenda, quartel, hospital, tenda, praça, armazém, academia, embaixada e torre.
- Até 10 fazendas, serrarias, hospitais e tendas; produção acumulada de 10 horas.
- Torre de vigia exige fazenda; hospital exige tenda; marcha de 101.600 com praça 30.

## Estimado (sem fonte suficiente)
- Castelo em que cada unidade adicional é liberada.
- Consumo de comida por tropa (1, 1, 2 e 2 por hora).
- Custos de serraria, pedreira e mina de ferro; produção de Ferro (mithril).
- Custos de campo de arqueiros, estábulo e oficina (usam a tabela do quartel).
- Níveis ausentes nas tabelas (interpolação; acima do 30 o crescimento é contido).
- Curvas de proteção do armazém, leitos fora dos níveis 11–15, volume/velocidade das tendas e marcha intermediária.

## Indisponível
Recursos, construções e missões iniciais da conta; quantidades protegidas do armazém; limite compartilhado de terrenos.

## Ajustes próprios de Coroas (não são dados do CoK)
Ver `BALANCE` em `economy.ts`: tempos entre 8% e 45% e custos entre 4% e 12% (até o castelo 8) da tabela;
primeiro nível de fazenda e serraria grátis; filas extras de obra continuam gratuitas (o CoK tem um construtor, o segundo é pago);
estoque da cidade sem teto, com proteção pelo armazém.

## Onde ajustar
Todos os números ficam em `economy.ts`, separado da interface e do desenho, pronto para um servidor aplicar as mesmas regras.

## Consulta do plano mestre (23/12/2026, 0.46.0)

- boostroom.com, guias de castelo, tropas e iniciante (datados de 31/08/2026, secundários): degraus de tropa nos níveis 4, 7, 10, 13, 16, 19, 22, 26 e 30; recursos produzidos no castelo passam a ser seguros desde 04/03/2026; tendas definem volume e velocidade de treino; sem tabelas de custo nem proporção universal de tropas.
- Google Play, App Store e easyclashofkings: não foram abertos (a ferramenta de leitura recusou os endereços). Nada foi atribuído a eles nesta rodada.

## Disputa do trono (consulta em 24/12/2026; fontes de fãs, sem versão do jogo)
| Informação nas fontes | Fonte |
|---|---|
| Batalha de 24 h; é preciso segurar o trono 8 h seguidas, senão há prorrogação; o líder da aliança vencedora nomeia o rei | app4vn.com/archives/48805 |
| Vencer exige o castelo e as catapultas/torres em volta por 8 h | en.namu.wiki (Clash of Kings) |
| Participantes não podem usar escudo; há reforços e ataques conjuntos ao palácio | clash-of-kings.fandom.com/wiki/Updates |
| Rei: +15% ataque e defesa, +10% de tropas; nomeia cargos | official-clashofkings.fandom.com/wiki/King_Benefits |

**Decisão de Coroas (diferente de propósito):** rodada curta com pontuação por tempo (sem exigir 8 h seguidas), 2 torres,
bônus de rei menores e fadiga do campeão, para uma aliança não travar as disputas seguintes. Valores próprios, não são do CoK.

## Teletransporte, território e reinos (consulta em 24/12/2026; fontes de fãs)
| Informação | Fonte | Uso em Coroas |
|---|---|---|
| Teleporte aleatório e avançado (local escolhido) | bstechreview.blogspot.com/2017/01 | adotado |
| Teleporte de iniciante até o castelo 5–6 | bstechreview; pastebin.com/TFin9Nz1 | estreia até o castelo 5 |
| Avançado na loja da aliança por 400 mil pontos | en.namu.wiki; chaptercheats.com | só o conceito (custo próprio) |
| Troca de reino: castelo alto ou cartas de transferência, só em eventos | chaptercheats.com; touchtapplay.com | **não implementado** (há um reino) |
| Território da aliança: +20% protegido no depósito, +30% produção, +15% coleta | official-clashofkings.fandom.com/wiki/Alliances; app4vn.com/archives/48837 | Coroas usa só +15% de coleta |
| Depósito da aliança protege recursos do saque | boostroom.com | não implementado |

## Coleta, disputa de pontos e requisitos do castelo (consulta em 26/12/2026; páginas de fãs lidas por resumo de busca)
As páginas completas não abriram neste ambiente. Só entra como confirmado o que apareceu em mais de uma fonte ou na central de ajuda do jogo citado.

| Informação | Fonte | Situação | Uso em Coroas |
|---|---|---|---|
| A marcha colhe até a carga e volta sozinha; tropa diferente carrega diferente | boostroom.com (guia de recursos do CoK); riseofkingdomsguides.com; allclash.com | confirmado no gênero | adotado |
| Quem vai coletar um ponto ocupado dá meia-volta | hbogamessupport.wbgames.com (ajuda oficial de outro jogo do gênero) | confirmado no gênero | adotado, com carta |
| Ponto ocupado pode ser atacado e o coletor volta com o que colheu | riseofkingdomsguides.com; Total Battle FAQ (scorewarrior) | confirmado em jogos parecidos; **não confirmado no CoK** | regra própria |
| CoK: castelo 17, 18 e 19 pedem mina 16, muralha 17 e embaixada 18 | mejoress.com; boostroom.com (guia de castelo) | parcial, fontes de fãs | três níveis coincidem |
| Rise of Kingdoms: cada nível da prefeitura pede muralha e outra construção que varia | riseofkingdoms.fandom.com | fonte de fãs, outro jogo | ideia de revezamento |

Velocidade por tropa, teto do ponto, divisão do que foi colhido, informação nos relatórios e a tabela completa do castelo são **próprios**, não são dados do Clash of Kings.
