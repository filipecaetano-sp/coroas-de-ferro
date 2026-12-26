# Identidade visual

- **Clima:** fantasia medieval realista, pintada, luz quente vinda da esquerda. Sem contorno de desenho animado, sem
  neon, sem emojis. Interface em madeira escura, couro, bronze e ouro envelhecido.
- **Projeção:** isométrica 2:1, células de 32×20 px. Toda peça nova usa o mesmo ângulo e recebe sombra de contato.
- **Cidade em patamares** (altura em px): castelo 232, praça e pátio das armas 112, encosta e leste 72, sul 48, bairro baixo 0,
  lagos −44, rio −84. A altura nunca cresce em direção à câmera.
- **Construções (0.64.0):** seis estágios (até os níveis 3, 8, 14, 20, 28 e 40): colmo, tábua, telha de barro, cantaria, cantaria nobre e real; salão
  e poço têm quatro (5, 14, 24 e 40). Cada peça traz o próprio terreno gasto e ocupa o lote inteiro, com três etapas de obra. O ofício se
  reconhece sem ler: toras e serra, silos e plantio, lona e cavaletes de armas, leitos e ervas.
- **Luz:** sol quente da esquerda, sombra fria, copas de outono pontuais. Verde e azul saturados só em vegetação, água e estandartes.
- **Tipografia:** Coroas Titulo (títulos em versalete), Coroas Serifa (subtítulos e botões) e Coroas Texto (corpo). Texto de tela com 11 px ou mais; no HUD, 10,5 px ou mais em 360 px de largura.
- **Selo GRÁTIS (0.65.0):** disco de 32 px encostado no alto do prédio, com etiqueta curta; área de toque de 48 px ou mais. O mesmo em obra, pesquisa e treino. Só existe quando a conclusão é grátis.
- **Estados:** disponível com borda dourada ou verde; bloqueado recua e perde cor; em curso acende; insuficiente em rubro. Nunca só pela cor: há sempre texto ou ícone.
- **Muralha:** de pedra, seis torres, portão no eixo da avenida. Muda com as etapas da cidade: rompida e coberta de mato, remendada com madeira e andaimes, refeita.
- **Etapas da cidade (0.65.0):** castelo 1–3 fortaleza abandonada (piso quebrado, mato, entulho, tendas e uma fogueira, sem estandartes nem tochas); 4–7 primeiros reparos (andaimes, paliçada,
  parte do piso, fonte de volta); 8–10 pedra refeita (sem o tapete da escadaria); 11 em diante a cidade de sempre. Mesma câmera, luz, caminhos e lotes em todas.
- **Castelo (0.67.0, `castelo-arte.js`):** quarenta aparências, uma por nível, em nove eras (salão arruinado, salão de madeira, casa-forte, castelo de pedra, castelo nobre, palácio fortificado, cidadela real,
  castelo ducal, trono imperial). Cada nível acrescenta algo ao anterior (torre, ala, telhado, estandarte, luz) sem trocar o corpo da mesma era. A receita vale igual na cidade, na prévia e no mapa.
- **Criaturas (0.67.0):** nível e vida em placa discreta sob os pés; cor da borda diz a dificuldade e o texto da ficha confirma. Silhueta muda com a faixa de nível. Covis de facções diferentes não dividem desenho.
- **Vigor (0.67.0):** barra verde sob o retrato do governante, com número; acima de 100, dourada.
- **Estátuas:** bronze escuro; tom próximo do piso faz a estátua sumir.
- **Bairros decorativos (13):** Jardim da Rainha, Jardim do Rei, Fonte Real, Mirante da Cachoeira, Praça do Rei Fundador, Pátio de
  Treino, Grande Carvalho, Memorial dos Guerreiros, Largo do Cavaleiro, Jardim do Espelho, Colunata dos Heróis, Jardim de Pedra, Recanto do Outono.
- **Narrador:** só Sir Aldric, com seis expressões (`aldric_*`). Nenhum outro personagem usa o rosto dele.
- **Heráldica:** campo na cor 1, símbolo na cor 2, com contraste mínimo verificado no motor. Símbolos: leão, águia, lobo, cervo, espada,
  torre, coroa, árvore, lis e sol. Catálogo em `PERFIL` (`perfil.ts`); ids nunca mudam.
- **Recompensa:** grade com no mínimo 78 px por cartão, ícone pintado, quantidade e nome; botão curto ("Receber"), nunca a lista no texto.
- **Tutorial:** um destaque fino, uma seta pequena e o cartão no rodapé; o cartão recolhe quando cobriria o alvo.
- **Movimento:** fases próprias por elemento; chama 16 quadros, panos 12, quedas 16, fonte e espuma 12.
- **Origem:** arte própria do projeto. Seis pinturas ficam congeladas em `assets/imagens-fixas` (Vale, Pioneiro e quatro aldeões).
- **Formato:** WebP em `sources`; arte sem uso no jogo entra em `arte-fora.cjs`. `assets-audit.py` acusa referência quebrada.
