# Identidade visual

- **Clima:** fantasia medieval realista, pintada, luz quente vinda da esquerda. Sem contorno de desenho animado, sem
  neon, sem emojis. Interface em madeira escura, couro, bronze e ouro envelhecido.
- **Projeção:** isométrica 2:1, células de 32×20 px. Toda peça nova usa o mesmo ângulo e recebe sombra de contato.
- **Cidade em patamares** (altura em px): castelo 232, praça e pátio das armas 112, encosta e leste 72, sul 48, bairro baixo 0,
  lagos −44, rio −84. A altura nunca cresce em direção à câmera.
- **Muralha:** única, de pedra, seis torres, portão no eixo da avenida. Não muda com o nível (pendência conhecida).
- **Castelo** (`sprites.js: CASTLE_SKINS`): 1–3 salão de madeira, 4–7 grande salão, 8–10 pedra, 11–15 nobre, 16–20 palácio fortificado,
  21–25 real, 26–30 cidadela real, 31–35 ducal, 36–40 imperial.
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
