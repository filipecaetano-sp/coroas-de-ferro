> 0.71.0: 1.103 artes no pacote (eram 979 pela mesma contagem). As 124 novas foram feitas aqui (`ferramentas/arte-loja.py`, `assets/loja/modelo.py`): moeda em três tamanhos, seis baús, cinco ofertas, oito itens, a cesta, 50 molduras,
> quatro retratos, sete placas de título, cinco fundos, quatro símbolos, quatro marchas, quatro chegadas, cinco luzes, três portões, três monumentos, quatro estandartes e oito ícones da busca. O busto do Rei Fundador foi refeito para assentar no pedestal.

> 0.68.0: 855 artes no pacote (eram 759 pela mesma contagem). Todas as novas foram feitas aqui: 8 folhas de criaturas (544 quadros; cada espécie com repouso, gesto próprio, andar, golpe, ferimento e morte, a partir das três pinturas de cada uma,
> com esqueleto e malha), 37 folhas de tropas, carroças e ofícios modeladas em Blender (19 figuras, 1.968 quadros, oito direções), 27 peças de covis (vivo, panos e restos), 16 panos e bandeiras do castelo, 14 marcos e paragens das
> províncias, a folha de efeitos (fogo, fumaça, poeira, impacto, reparo), dois medalhões de VIP e o do chat. Saíram a ponte, a água e as margens do rio. Referência de qualidade: as pinturas da 0.67.0. Limites: as tropas são
> modelos 3D pequenos e, vistas muito de perto, têm menos detalhe que as pinturas das criaturas; o meio do golpe das criaturas usa rastro de movimento, e não uma pintura nova.

> 0.67.0: 749 artes no pacote. O pacote recebido tinha 208 imagens: 152 ilustrações, 16 poses de criaturas e 40 pinturas do castelo. Conferidas uma a uma (transparência, corte, resto de fundo, nitidez no tamanho de
> uso, escala e perspectiva): nenhuma rejeitada por defeito. As 152 ilustrações e as 16 poses estão em uso, reduzidas ao tamanho de tela. As 40 pinturas do castelo não entram inteiras: eram montagens
> com emendas, saltos de tamanho e peças repetidas, e foram desfeitas em 18 peças limpas que o jogo remonta por nível. As oito prévias animadas do pacote ficaram de fora por repetirem as mesmas poses. Feitos aqui: oito ícones
> de poções e troféus e quatro troféus em Blender. Substituídos: ícones de equipamento, itens, pesquisas, formações, medalhões do VIP, marca da abertura e ícone do aplicativo.

> 0.64.0: 533 artes no pacote (eram 638 na 0.45.0). Construções vêm de um catálogo único (`catalogo-arte.js`) e de 172 peças modeladas em `assets/arquitetura`; `era01_` a `era10_`, `royal_`, `imperial_` (menos a capital), `work_`, `demo_` e avulsas antigas saíram do pacote e seguem no repositório. `assets-audit.py` confere todo estágio, obra e desmontagem de cada tipo. As tabelas abaixo são históricas.

> 0.60.0: entraram `cidade_prof` (profundidade), `cidade_fx` (efeitos animados), 12 `decor_N`, e etapas de obra próprias do Mercado, Ferraria, Taverna (`work_*`), Salão, Poço e Tenda (`arq_*_obra_*`). Castelo 26–30, 31–35 e 36–40 usam `citadel_4`, `citadel_5` e `citadel_6`. Ainda faltam (opcionais): figura de corpo inteiro de um rei para a praça (hoje há um busto feito do retrato do governador) e guardas parados com mais poses.

> 0.59.0: 586 artes no pacote. Névoa, paliçada, muros, torres, pisos avulsos e outras 80+ artes sem uso saíram (lista em `arte-fora.cjs`).

# Auditoria de assets — Coroas de Ferro 0.45.0

Data: 23/12/2026. Base: as 638 texturas compiladas no jogo, as referências no código, 461 arquivos de imagem em `assets/` e inspeção visual por folhas de contato das construções, unidades e mapa. Ícones, terreno e população foram conferidos por referência, não um a um.

## Resumo

| Situação | Novos assets |
|---|---|
| Necessários para o que já funciona | **18** |
| Para estruturas pedidas e ainda sem regra no jogo | **68** |
| **Total** | **86** |

| Categoria | Existentes | Necessários agora | Planejados | Total novo |
|---|---|---|---|---|
| Castelo (throne 12, citadel 6, bases 4, capital imperial) | 35 | 0 | 0 | 0 |
| Muralhas, portões, torres de canto e faróis | 68 | 1 | 0 | 1 |
| Construções econômicas | 65 | 0 | 0 | 0 |
| Construções militares | 78 | 17 | 34 | 51 |
| Construções administrativas e civis | 73 | 0 | 34 | 34 |
| Obras, demolição e efeitos de construção | 117 | 0 | 0 | 0 |
| Tropas, marchas, NPCs e personagens | 37 | 0 | 0 | 0 |
| Mapa mundial: recursos, inimigos e relevo | 32 | 0 | 0 | 0 |
| Estradas, terreno e ambiente | 63 | 0 | 0 | 0 |
| Ícones, HUD, inventário e interface | 70 | 0 | 0 | 0 |
| **Total** | **638** | **18** | **68** | **86** |

## Regra de contagem

Cada construção padrão do projeto tem 17 imagens: 10 estágios (níveis 1–20, um a cada 2 níveis), 1 real (21–30), 1 imperial (31–40), 3 etapas de obra e 2 de demolição. Só entra na conta o que falta para completar esse conjunto, ou o que está visivelmente errado.

**Requisitos comuns** (valem para todos os itens novos): PNG com transparência real, sem chão fora da base; vista isométrica 3/4 igual à das artes atuais, mesma direção de luz e escala; uma única orientação (o jogo não gira construções). Lado maior recomendado: 410 px para construções, 350 px para obra e demolição.

## Necessários agora (18)

| Asset | Finalidade | Existe | Falta | Estágios / variações | Prioridade | Motivo |
|---|---|---|---|---|---|---|
| Tenda militar, prédio pronto | construção do jogador (aumenta treino) | 0 | 12 | era01–era10, royal, imperial (`era01_tenda` … `imperial_tenda`) | **Crítica** | usava o acampamento inimigo; agora mostra marcador "arte pendente" |
| Tenda militar, obra | canteiro | 0 | 3 | `work_tenda_1..3` | Média | usa etapas genéricas `stage_*` |
| Tenda militar, demolição | desmontagem | 0 | 2 | `demo_tenda_1..2` | Média | usa entulho genérico |
| `portao_6` | portão dos níveis do 6º estágio | 1 (incorreto) | 1 | 1 orientação, igual a `portao_5` e `portao_7` | **Alta** | desenhado de frente, fora da perspectiva isométrica |

## Planejados (68)

Pedidos na reformulação econômica e ainda sem regra no jogo (ver docs/COBERTURA.md). Não devem ser produzidos antes de o sistema ser confirmado.

| Estrutura | Finalidade prevista | Existe | Falta | O que falta | Prioridade |
|---|---|---|---|---|---|
| Mercado | envio de recursos | 12 (+ base) | 5 | 3 obra, 2 demolição | Média |
| Ferraria | equipamentos | 12 (+ base) | 5 | 3 obra, 2 demolição | Baixa |
| Taverna | heróis e missões | 10 (+ base) | 7 | royal, imperial, 3 obra, 2 demolição | Baixa |
| Salão de Guerra | ataque conjunto | 0 | 17 | conjunto completo | Média |
| Fortaleza de armadilhas | armadilhas | 0 | 17 | conjunto completo | Baixa |
| Poço dos desejos | recursos diários | 0 | 17 | conjunto completo | Baixa |

Prestígio/maravilha e lojas de evento não entram: não há níveis nem regra definidos para contar.

## Inventário por categoria

### Castelo (throne 12, citadel 6, bases 4, capital imperial)
- Finalidade: sede do reino. Existentes: 35.
- Estágios: 12 estágios do salão do trono (níveis 1–40). Orientações: 1. Resolução atual/recomendada: ~340×250 a 365×345.
- Transparência: obrigatória.
- Situação: Nada falta. `citadel_1..6` e `castelo_*` são reserva sem uso normal. Prioridade: —.

### Muralhas, portões, torres de canto e faróis
- Finalidade: defesa e vigilância. Existentes: 68.
- Estágios: muro, torre e portão: 10 estágios; farol: 12. Orientações: 1 por peça; o código espelha os lados. Resolução atual/recomendada: ~250×290.
- Transparência: obrigatória.
- Situação: Substituir `portao_6`. `torre_6` a `torre_8` trazem trechos de muro embutidos e destoam das demais. Prioridade: Alta.

### Construções econômicas
- Finalidade: produção e armazenagem. Existentes: 65.
- Estágios: 12 por construção; fazendas e minas extras repetem a arte (por projeto). Orientações: 1. Resolução atual/recomendada: ~250×220 a 320×280.
- Transparência: obrigatória.
- Situação: Pedreira, mina e armazém mudam pouco entre os estágios 1–10. Prioridade: Baixa.

### Construções militares
- Finalidade: exército e cura. Existentes: 78.
- Estágios: 12 por construção. Orientações: 1. Resolução atual/recomendada: ~230×210 a 310×280.
- Transparência: obrigatória.
- Situação: Falta a tenda militar. Praça, campo de tiro e oficina quase iguais nos estágios 1–10. Prioridade: Crítica (tenda).

### Construções administrativas e civis
- Finalidade: pesquisa, aliança e cenário civil. Existentes: 73.
- Estágios: 12 por construção. Orientações: 1. Resolução atual/recomendada: ~250×230 a 410×340.
- Transparência: obrigatória.
- Situação: `era*_` de mercado, ferraria, taverna e capela estão sem uso (reaproveitáveis). Mercado, taverna e ferraria aparecem só como cenário. Prioridade: Média.

### Obras, demolição e efeitos de construção
- Finalidade: canteiro, desmonte, poeira. Existentes: 117.
- Estágios: 3 obra + 2 demolição por tipo, mais equipamentos. Orientações: 1. Resolução atual/recomendada: ~350×220 / 315×310.
- Transparência: obrigatória.
- Situação: Falta a sequência própria da tenda. Muro danificado usa só entulho por cima. Prioridade: Média.

### Tropas, marchas, NPCs e personagens
- Finalidade: combate, marcha e população. Existentes: 37.
- Estágios: 4 tropas, 8 marchas, 5 aldeões animados, 15 retratos. Orientações: marchas: 1 lado, espelhado. Resolução atual/recomendada: ~245×410 / atlas 768×768.
- Transparência: obrigatória.
- Situação: Não há níveis de tropa no jogo, portanto nada falta. Marchas não têm vista de frente/costas (opcional). Prioridade: Baixa.

### Mapa mundial: recursos, inimigos e relevo
- Finalidade: alvos do mundo. Existentes: 32.
- Estágios: recursos: 3 estágios × 4; acampamentos: 2; fortaleza e capital: 1. Orientações: 1. Resolução atual/recomendada: ~230×245; capital 1440×960.
- Transparência: obrigatória.
- Situação: Nada falta. `acampamento` é arte de inimigo (níveis 1–2) e agora só é usado assim. Prioridade: —.

### Estradas, terreno e ambiente
- Finalidade: chão, rios, névoa, caminhos. Existentes: 63.
- Estágios: sem evolução. Orientações: variações já existentes. Resolução atual/recomendada: texturas em ladrilho.
- Transparência: não se aplica aos ladrilhos; obrigatória nos objetos.
- Situação: Nada falta. Prioridade: —.

### Ícones, HUD, inventário e interface
- Finalidade: leitura e menus. Existentes: 70.
- Estágios: sem evolução. Orientações: 1. Resolução atual/recomendada: ~190–256 px.
- Transparência: obrigatória.
- Situação: Todas as referências resolvem. 8 `hud_*` antigos sem uso. Prioridade: —.

## Ausentes, incorretos, duplicados, provisórios e reaproveitados

- **Ausentes em referência:** nenhuma chamada do código aponta para textura inexistente após a correção.
- **Incorretos:** `portao_6` (perspectiva); acampamento inimigo como tenda (corrigido).
- **Provisório:** `pendente_tenda`, marcador desenhado pelo código e rotulado na tela. Não é arte final e não entra nas contagens.
- **Duplicados:** nenhum arquivo idêntico (MD5) e nenhum par de texturas quase igual.
- **Reaproveitados de propósito:** unidades múltiplas repetem a arte do tipo.
- **Sem uso no código (96):** 70 variantes `era01–era10` de castelo, muralha, torre de vigia, mercado, ferraria, taverna e capela; e 26 antigas: `castelo_nobre`, `castelo_real`, `ruinas`, `jazida`, `bau_ouro`, `alimento`, `ferro_pedra`, `hud_power`, `hud_mail`, `hud_army`, `hud_kingdom`, `hud_bag`, `hud_build`, `hud_queue`, `hud_settings`, `worker_mason`, `workfx_hammer0`, `workfx_hammer1`, `workfx_hammer2`, `workfx_hammer3`, `workfx_pick0`, `workfx_pick1`, `workfx_pick2`, `workfx_pick3`, `workfx_carry`, `plaza_stone`. Podem sair do pacote para reduzir o APK; nada foi removido.

## Coerência com Clash of Kings

Comparação qualitativa de direção de arte, sem cópia de imagens: a progressão madeira → pedra → imperial está clara no castelo, nos muros e nos estágios 21–40. O ponto fraco é a pouca variação entre os estágios 1–10 de várias construções, onde quase só o telhado e a alvenaria mudam. Melhorar isso é opcional e não está nas contagens.

## Atualização 0.46.0: indispensáveis e prompts

A tenda agora usa 4 estágios desenhados por código (provisórios), no lugar do marcador "arte pendente". As contagens finais acima não mudam. Os quatro primeiros assets a produzir da tenda cobrem as faixas de nível 1–10, 11–20, 21–30 e 31–40.

Padrão para todos: PNG com fundo transparente, vista isométrica 2:1 (mesma dos prédios atuais), luz vindo do alto à esquerda, sombra curta à direita, sem texto. Referência de estilo: `assets/03-Militares.png`.

| Nome técnico | Finalidade | Prioridade | Dimensões | Referência |
|---|---|---|---|---|
| `tenda_1` | níveis 1–10 | Crítica | 512×384 | 03-Militares |
| `tenda_2` | níveis 11–20 | Crítica | 512×384 | `tenda_1` |
| `tenda_3` | níveis 21–30 | Alta | 512×384 | `tenda_2` |
| `tenda_4` | níveis 31–40 | Alta | 512×384 | `tenda_3` |
| `portao_6` | portão do 6º estágio | Alta | 365×260 | `assets/muralhas/portao-5.png` e `folhas/estagio-6.png` |

Prompts individuais:

- `tenda_1`: "Isometric 2:1 medieval military tent, single small undyed canvas ridge tent on packed dirt, one wooden crate, one small red pennant, hand-painted mobile strategy game style matching the reference, light from upper left, transparent background, no text, no people."
- `tenda_2`: "Same camera and style as the reference: two canvas military tents on packed dirt, spear rack, crate, red pennant, transparent background, no text."
- `tenda_3`: "Same camera and style: two large red campaign tents with cream trim on a low stone platform, wooden palisade on the back edges, weapon rack, blue and red banners, transparent background, no text."
- `tenda_4`: "Same camera and style: royal military encampment, one grand and two smaller crimson tents with gold trim on a dressed stone platform, stone balustrade, tall banners, transparent background, no text."
- `portao_6`: "Isometric 2:1 stone gatehouse seen in the same three-quarter angle as the portao-5 reference, keeping the materials of stage 6: two octagonal towers with slate conical roofs, arched wooden double door with portcullis, crenellations, light from upper left, transparent background, no text, no ground."

## Ícones desenhados por código (provisórios; pendem de arte pintada)
| Asset | Finalidade | Tamanho | Estilo |
|---|---|---|---|
| item_tpStart, item_tpRandom, item_tpAlliance, item_tpTarget | itens de teleporte | 256×256 px, fundo transparente | medalhão com castelo sobre portal, mesma pintura dos itens atuais |
| item_buffProd8, item_buffAtk1, item_buffDef4 | bônus temporários | 256×256 px | feixe de trigo, estandarte vermelho, escudo azul |

## Auditoria visual das telas (2026-12-24, capturas 390×780)
Conferidas: mercado, salão de guerra, taverna, poço, ferraria, inventário (inclusive teletransporte e catálogo), aliança,
capital, ranking, comandantes, expedição, territórios, embaixada, farol, correio, metas, cidade rival e mapa.
Sem erro de console e sem arte ausente. Corrigido: números sem separador de milhar e decimais com ponto; painel
Fronteiras vazio sem explicação.

Destoam do restante e continuam provisórios (desenhados por código):
| Asset necessário | Finalidade | Dimensões | Estilo |
|---|---|---|---|
| salao_guerra (4 estágios) | prédio do Salão de Guerra no mapa e na tela | 512×384 px, transparente | mesma pintura isométrica da taverna e da ferraria: pedra, telhado vermelho, estandartes |
| poco_desejos (4 estágios) | prédio do Poço dos Desejos | 512×384 px, transparente | poço de pedra com cobertura de madeira, água azul, mesma luz dos demais prédios |

Reaproveitamento apontado: o ícone do cabeçalho das telas de construção é o mesmo medalhão para todos os prédios
(funciona, mas não identifica o prédio); ícones próprios de 128×128 px resolveriam.

## Atualização 0.58.0
- As duas tabelas de "provisórios" acima (ícones por código, Salão de Guerra e Poço) estão **resolvidas** por peças modeladas.
- Padrão artístico oficial: prancha `01-Castelos` e série de eras (pedra bege, telhado azul-ardósia, estandarte vermelho).
- Aparências do trono preservadas no projeto, mas fora da cidade: throne_3 a throne_9 e throne_11 (resolução menor ou
  arquitetura civil neoclássica, que quebrava a evolução).
- Etapas de obra próprias de mercado, salão, ferraria, taverna, poço e tenda: **resolvidas** na 0.60.0;
  uma aparência de castelo exclusiva para os níveis 31–40 (560×560 px, mesmo ângulo).
