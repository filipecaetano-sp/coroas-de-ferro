# Arte da narrativa

Abertura, prólogo, tutorial e crônicas (`intro.js`, `story-ui.js`). Dados e regras em `story.ts`.

## O que existe
- `python ferramentas/arte-narrativa.py` compõe `assets/narrativa/{loading_1..3,prologo_1..4,splash}.webp` (720×1280; splash
  270×480) e regrava `narrativa-arte.js`. Só usa arte própria: capital imperial, ladrilhos da cidade, vale e atlas. Depois, `node build-win.cjs`.
- Logotipo: emblema vetorial (coroa de ferro sobre escudo) em `index.html`.
- Retratos dos quatro personagens: **provisórios**, reaproveitados (`hero_iris`, `portrait_dinis`, `portrait_gil`, `portrait_raul`).
- Capítulos usam os medalhões `medal_city`, `medal_alliance`, `medal_army`, `medal_map`, `medal_crown`.

## Como substituir
- Retrato: salvar `assets/narrativa/retrato_<id>.webp` (`helena`, `aldric`, `edmund`, `varrick`; 384×448, fundo transparente),
  rodar o script e montar. A tela passa a preferi-lo sozinha.
- Pintura: salvar com o mesmo nome em `assets/narrativa/`, tirar o id de `CENAS` no script (senão ele a sobrescreve) e rodar.
  Vertical, assunto entre 20% e 65% da altura, terço inferior escuro (texto), sem letras na imagem.

## Prompts para os retratos
Base comum: "Retrato pintado de fantasia medieval realista, busto em três quartos, luz quente vinda da esquerda, fundo
transparente, sem contorno de desenho, sem texto. Personagem original."

- `retrato_helena`: "Conselheira real, cerca de 30 anos, cabelo loiro-cinza trançado, manto azul-noite com fecho de prata, olhar sereno."
- `retrato_aldric`: "Comandante da guarda, 55 anos, cabelo e barba grisalhos, cicatriz na sobrancelha, armadura de aço gasta e capa vinho."
- `retrato_edmund`: "Arquiteto real, 65 anos, capuz de lã marrom, barba branca curta, rolo de plantas e compasso de bronze."
- `retrato_varrick`: "Governante rival, 40 anos, cabelo negro puxado para trás, gola de pele, broche de ferro, meio sorriso frio."

## Prompts para as pinturas
Base comum: "Pintura digital vertical 9:16, fantasia medieval realista, cinematográfica, névoa e profundidade, assunto
central, terço inferior escuro, sem texto, mundo original."

- `loading_1`: "Capital murada branca de telhados azul-ardósia ao amanhecer, montanhas em camadas."
- `loading_2`: "Fortaleza em patamares num vale, quedas d'água e floresta de outono, vista alta ao amanhecer."
- `loading_3`: "Castelo de pedra sobre um penhasco sob lua cheia, tochas acesas, mar de névoa."
- `prologo_1`: "A queda da Coroa de Ferro: coroa de ferro escuro partida em duas sobre o palácio do antigo reino, luz de brasa."
- `prologo_2`: "Reinos fragmentados: três estandartes de casas rivais, hoste em silhueta, capital em chamas."
- `prologo_3`: "Montanhas à noite com fogueiras das tribos, fortaleza de fronteira tomada, estandartes rasgados, fumaça."
- `prologo_4`: "Chegada ao vale ao amanhecer: viajante diante de um salão de madeira em ruínas, raios de luz."

## Assets definitivos que faltam
As pinturas atuais do prólogo são composições provisórias por código. Faltam:
- Quatro retratos exclusivos (acima) e expressões alternativas opcionais (preocupado, satisfeito).
- Quatro pinturas do prólogo em 720x1280 (WebP, meta de até 80 KB cada).
- Orcs (ainda não desenhados de propósito). Base: "Guerreiro orc de fantasia sombria realista, pele cinza-oliva, presas curtas,
  armadura de couro e ferro saqueado, machado gasto, luz quente à esquerda, personagem original, fundo transparente."
  Variantes: batedor (arco curto, capa de pele), bruto (maça, ombreira de osso), chefe de tribo (elmo de ferro, estandarte
  rasgado). Acampamento: "Paliçada orc em projeção isométrica 2:1, fogueiras, peles e estacas, sombra de contato."
- Emblemas VIP pintados (hoje vetoriais em `vip-ui.js`) e um baú pintado para a celebração (hoje formas CSS).
