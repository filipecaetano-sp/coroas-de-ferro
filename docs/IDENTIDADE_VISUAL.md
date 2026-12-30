# Identidade visual

## 0.82.0 · Conselho das alianças · Android 91

A central reutiliza o salão do conselho, ações de lista ilustradas e botões de esmalte. As sete cores claras aparecem na sigla, no nome opcional e na influência isométrica. A sigla, o símbolo da torre, o texto da relação e o estado da construção permitem leitura sem distinguir a cor. A grade de prévia é limitada à ficha aberta. No mapa, cada área é um caminho no canvas em cache. Movimento e toque usam as transições e a preferência de movimento reduzido da interface existente.

## 0.81.1 · Botões do reino · Android 90

A ação principal usa esmalte rubi com um filete de ouro. A secundária usa vinho escuro e ouro fosco. Ambas usam Source Serif 4. Mantenha os detalhes e os números de apoio em Inter. O losango marca as extremidades das ações largas de melhoria, treino e coleta. Ajuda, retorno e saída usam o mesmo selo circular.

Use `btn` ou `go` para novas ações. O botão nativo já recebe o estilo secundário de `interface.css`. Aplique `premio-real` ao resgate e `perigo` às ações destrutivas. Preserve o desenho de medalhas, retratos, itens, interruptores e a marca de entrada do Google. O estado ativo das abas usa ouro sobre vinho.

A pressão e o retorno usam a propriedade `scale` em `fxBotao`, independente de `transform`. O brilho das ações principais acompanha a soltura do botão. Não use reflexos em ciclo. As preferências do aparelho e do jogo mantêm a resposta de cor sem o movimento.

## 0.81.0 · Interface medieval cinematográfica · Android 89

A direção segue a opção 09 com botões simétricos. Use vinho imperial (#650D20), rubi (#941C32) e um filete ouro (#E8B95F) nas ações principais. Reserve ouro claro (#FFE1A3) para destaques, marfim (#F8EBD2) para leitura e esmeralda (#69BC91) para ganhos. Os fundos variam de carvão (#171619) a obsidiana (#0D0C10).

Cinzel identifica a marca. Source Serif 4 dá forma aos títulos e ações de destaque. Inter mantém números e texto corrido alinhados. As fontes têm licença OFL em `assets/fontes/`.

- A tela do castelo usa a vista panorâmica. A imagem encolhe na gestão de filas e fica compacta em ajustes e inventário. Com o teclado em foco, o chat libera espaço para as mensagens.
- Use `abasReais`, `glifoReal`, `navegacaoReal` e `faixaRecursos` nos painéis correspondentes. Separe o conteúdo com espaço. Ao iniciar obra, mostre tempo e avanço reais da fila.
- Coloque os WebP de cenário em `cenarios/` e ícones transparentes em `cenarios/icones/`. Use nomes em letras minúsculas sem acentos. A compilação associa cada arquivo ao seletor correspondente. Abertura de menu em 180 ms e saída em 140 ms respeitam a preferência de movimento reduzido.

## 0.80.0 · Sistema da interface

O cenário e os emblemas trazem a identidade medieval. A interface usa a paisagem nas aberturas, ícones do próprio reino nas ações e superfícies de verde quase preto. Reserve o dourado para a ação principal, progresso especial e seleção.

| Uso | Variável em `interface.css` | Valor |
|---|---|---|
| Fundo, painel e controles | `--ink`, `--panel`, `--surface` | #101614, #18221e, #1b2924 |
| Texto e detalhes | `--text`, `--muted` | #f2ede2, #abb9b1 |
| Acento e ação secundária | `--ouro`, `--acao` | #d4b477, #27483a |
| Sucesso e erro | `--sucesso`, `--erro` | #83c89d, #ef9f96 |
| Ritmo, raio e toque dos controles principais | `--e1` a `--e5`, `--raio`, `--toque` | 4, 8, 12, 16, 24 px · 8 px · 44 px |

Use `cabecalhoTela` e `menuBanner` para identificar a tela, `listAction` para destinos com ilustração, `statStrip` para valores relacionados e `perguntar` para confirmar. Agrupe por espaço. Preserve contraste de foco, texto para tecnologias assistivas e a indicação de seleção. Abas extensas usam `data-rola`, detalhes que devem sobreviver à atualização usam `data-persistir`. Ações breves ficam em `telasBreves`.

Transições de menu usam opacidade e deslocamento curto. A preferência de movimento reduzido do aparelho e a do jogo desligam a animação de entrada. Teste inclusive com fonte local, sem rede e durante uma atualização de dados.

## 0.75.0 · Locais de extração

A matriz original `assets/11-Oficios.png` e os recortes do JSON correspondente geram quatro variações de jazidas ricas. O material escolhe a vegetação, o tom de solo e os objetos de borda. A posição determina a variante, inclusive durante o gesto. Marcas de ocupação e trabalhadores refletem a coleta em curso. A cidade mantém os patamares e distribui ornamentos ao longo da evolução. [Inventário de texturas](0.75.0/ARTE.md) e [comparação no navegador](TESTES_0.75.0.md).

- **Clima:** fantasia medieval realista, pintada, luz quente vinda da esquerda. Sem contorno de desenho animado, sem
  neon, sem emojis. Madeira, couro e bronze pertencem à cena e à arte dos itens.
- **Projeção:** isométrica 2:1, células de 32×20 px. Toda peça nova usa o mesmo ângulo e recebe sombra de contato.
- **Cidade em patamares** (altura em px): castelo 232, praça e pátio das armas 112, encosta e leste 72, sul 48, bairro baixo 0,
  lagos −44, rio −84. A altura nunca cresce em direção à câmera.
- **Construções (0.64.0):** seis estágios (até os níveis 3, 8, 14, 20, 28 e 40): colmo, tábua, telha de barro, cantaria, cantaria nobre e real; salão
  e poço têm quatro (5, 14, 24 e 40). Cada peça traz o próprio terreno gasto e ocupa o lote inteiro, com três etapas de obra. O ofício se
  reconhece sem ler: toras e serra, silos e plantio, lona e cavaletes de armas, leitos e ervas.
- **Luz:** sol quente da esquerda, sombra fria, copas de outono pontuais. Verde e azul saturados só em vegetação, água e estandartes.
- **Tipografia:** Cinzel nos títulos importantes, Inter nos botões, textos e números. A serifa da cena continua disponível. Texto de tela com 11 px ou mais; no HUD, 10,5 px ou mais em 360 px de largura.
- **Selo GRÁTIS (0.65.0):** disco de 32 px encostado no alto do prédio, com etiqueta curta; área de toque de 48 px ou mais. O mesmo em obra, pesquisa e treino. Só existe quando a conclusão é grátis.
- **Estados:** ação principal em dourado, secundária em verde; bloqueado recua e perde cor; em curso acende; insuficiente em rubro. Nunca só pela cor: há sempre texto ou ícone.
- **Muralha:** de pedra, seis torres, portão no eixo da avenida. Muda com as etapas da cidade: rompida e coberta de mato, remendada com madeira e andaimes, refeita.
- **Etapas da cidade (0.65.0):** castelo 1–3 fortaleza abandonada (piso quebrado, mato, entulho, tendas e uma fogueira, sem estandartes nem tochas); 4–7 primeiros reparos (andaimes, paliçada,
  parte do piso, fonte de volta); 8–10 pedra refeita (sem o tapete da escadaria); 11 em diante a cidade de sempre. Mesma câmera, luz, caminhos e lotes em todas.
- **Castelo (0.67.0, `castelo-arte.js`):** quarenta aparências, uma por nível, em nove eras (salão arruinado, salão de madeira, casa-forte, castelo de pedra, castelo nobre, palácio fortificado, cidadela real,
  castelo ducal, trono imperial). Cada nível acrescenta algo ao anterior (torre, ala, telhado, estandarte, luz) sem trocar o corpo da mesma era. A receita vale igual na cidade, na prévia e no mapa.
- **Criaturas (0.67.0):** nível e vida em placa discreta sob os pés; cor da borda diz a dificuldade e o texto da ficha confirma. Silhueta muda com a faixa de nível. Covis de facções diferentes não dividem desenho.
- **Movimento de gente e bicho (0.68.0):** pernas, patas, braços, arma, pano e roda têm quadros próprios. Balançar, encolher ou girar a imagem inteira não conta como animação. Cada um começa num ponto sorteado e
  tem ritmo próprio; ninguém anda no compasso do vizinho. Golpe tem preparo, peso e recuperação; quem apanha reage.
- **Unidades (0.68.0):** modelos 3D em oito direções, mesma luz e mesmo ângulo da cidade, com manto e escudo tingidos na cor do reino. Carroça vazia, cheia por recurso e quebrada são desenhos diferentes.
- **Fogo e estrago (0.68.0):** nascem no telhado, com fuligem que desce pela parede; a força segue o dano gravado. Castelo inteiro não arde.
- **Marchas (0.68.0):** reta tracejada que anda no sentido da tropa. Laranja para ataque, verde para coleta, violeta para espionagem, azul para reforço, âmbar para caçada, ouro para a capital, creme para a volta, vermelho vivo para quem vem
  contra a sua cidade e cinza para as dos outros reinos (`MARCHA_CORES`).
- **Províncias (0.68.0):** nome em versalete com filete, na cor da província, só de longe; divisa em tracejado fino. O terreno muda de tom e de vegetação sem emenda.
- **Academia (0.69.0):** emblemas redondos no mesmo metal dos dezesseis antigos (`ferramentas/arte-academia.py`). Cinza com cadeado: bloqueado; aro dourado: disponível; azul: em curso; verde: aprendido; ouro cheio: completo.
- **Retrato (0.80.0)** · Foto e moldura usam `retratoMoldura`. O cadastro e o HUD com a moldura padrão mostram o rosto em círculo. O perfil e a loja preservam os cosméticos do jogador.
- **VIP (0.68.0):** 1–2 ferro e bronze com reflexo raro; 3–4 bronze polido; 5–6 prata e safira; 7–8 ouro e rubi com pó de ouro; 9 ouro imperial, louros e aura; 10 coroa e aura cheia. Vencido, o emblema fica apagado e parado.
  VIP, poder e castelo têm lugar, forma e cor próprios e nunca se misturam.
- **Painéis (0.68.0):** entram com profundidade e saem em 170 ms; o toque vale antes de a animação acabar. Tudo que dura mais de um segundo pode ser pulado com um toque. "Reduzir movimento" troca tudo por mudança direta.
- **Vigor (0.67.0):** barra verde sob o retrato do governante, com número; acima de 100, dourada.
- **Estátuas:** bronze escuro; tom próximo do piso faz a estátua sumir.
- **Bairros decorativos (13):** Jardim da Rainha, Jardim do Rei, Fonte Real, Mirante da Cachoeira, Praça do Rei Fundador, Pátio de
  Treino, Grande Carvalho, Memorial dos Guerreiros, Largo do Cavaleiro, Jardim do Espelho, Colunata dos Heróis, Jardim de Pedra, Recanto do Outono.
- **Narrador:** só Sir Aldric, com seis expressões (`aldric_*`). Nenhum outro personagem usa o rosto dele.
- **Heráldica:** campo na cor 1, símbolo na cor 2, com contraste mínimo verificado no motor. Símbolos: leão, águia, lobo, cervo, espada,
  torre, coroa, árvore, lis e sol. Catálogo em `PERFIL` (`perfil.ts`); ids nunca mudam.
- **Recompensa:** grade com no mínimo 78 px por cartão, ícone pintado, quantidade e nome; botão curto ("Receber"), nunca a lista no texto.
- **Tutorial:** um destaque fino, uma seta pequena e o cartão no rodapé; o cartão recolhe quando cobriria o alvo.
- **Castelo e escadaria (0.70.0):** a porta dos 40 castelos fica no eixo da escadaria (`CASTELO_EIXO`, `ESCADARIA_X`, `castelo-arte.js`): a arte só desliza, nunca gira nem deforma. O terraço tem um largo redondo entre a porta e o topo da
  escada, na pintura (`assets/cidade/plano.py`). `trecho.py` refaz só os ladrilhos tocados; `castelo-eixo-test.cjs` mede os 40.
- **Pátio e comandante (0.70.0):** soldados, oficiais, estandartes e os retratos de corpo inteiro saem de `assets/unidades/patio.py`. O comandante é sempre o personagem do catálogo; foto enviada pelo jogador nunca vira modelo.
- **Sir Aldric vivo (0.70.0):** respiração leve e piscar com pálpebra pintada (`ferramentas/arte-piscar.py`); com movimento reduzido fica parado.
- **Movimento:** fases próprias por elemento; chama 16 quadros, panos 12, quedas 16, fonte e espuma 12.
- **Origem:** arte própria do projeto. Seis pinturas ficam congeladas em `assets/imagens-fixas` (Vale, Pioneiro e quatro aldeões).
- **Formato:** WebP em `sources`; arte sem uso no jogo entra em `arte-fora.cjs`. `assets-audit.py` acusa referência quebrada.
- **Moeda Real (0.71.0):** ouro velho com coroa em relevo e serrilha, sempre a mesma arte (`moeda_real`, e `moeda_real_p` ao lado de número). Não usar o ícone de ouro de outros lugares para ela.
- **Pacotes (0.71.0):** seis baús que sobem de material: madeira, ferro, bronze, prata, ouro e diamante. A cor da borda do cartão é a raridade (cinza, azul, violeta, âmbar e vermelho).
- **Molduras da loja (0.71.0):** o material conta a raridade antes do brilho. Comuns não brilham; raras têm reflexo; épicas, pedra; lendárias, partícula; imperiais, coroa e aura. Mérito tem insígnia própria e não aparece na loja.
- **Aparências em cena (0.71.0):** só tingem ou acompanham o que existe (fogo, coluna, portão, praça); nenhuma cobre placa, relógio de obra ou linha de marcha. Com movimento reduzido ficam paradas.
- **Fogo (0.74.0):** toda chama nasce de um suporte desenhado (braseiro, tocha, fogueira ou lareira) e entra na profundidade da cidade; parede na frente cobre. Brilho pequeno e local, sem mancha solta.
- **Cor (0.74.0):** cidade e mapa claros e vivos, com o tom gravado na textura. Nada de filtro sobre a interface.
- **Menus de construção (0.74.0):** imagem pequena, uma linha de comparação, recursos por ícone e ação principal sempre à vista no rodapé. Caixa só quando separa coisas diferentes.
- **Balões dos moradores (0.71.0):** pergaminho claro, letra de texto, até duas linhas; pensamento em nuvem e fala com ponta. Menores que o balão de Sir Aldric e sem retrato, para não parecer narração.
- **Busca (0.71.0):** medalhões próprios (garra, tenda, ferramenta, castelo e marco); quatro traços de dificuldade ao lado da palavra, nunca só a cor.
