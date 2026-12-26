# Créditos e licenças do áudio

Gerado por `assets/sons/montar.py` a partir de `assets/sons/catalogo.json`, conferido em 2026-12-26. A mesma lista aparece no jogo em Ajustes, Créditos dos sons.
Nenhum som foi tirado de outro jogo. Os originais usados estão em `assets/sons/fontes`; o jogo recebe só a mistura final (`sons-dados.js`).

| Material | Autor | Licença | Atribuição | Uso | Origem |
|---|---|---|---|---|---|
| RPG Audio | Kenney (kenney.nl) | CC0 1.0 | não exigida | Menus, baú, moedas, lenha e lâminas | https://kenney.nl/assets/rpg-audio |
| Impact Sounds | Kenney (kenney.nl) | CC0 1.0 | não exigida | Madeira, pedra, metal, colheita e passos | https://kenney.nl/assets/impact-sounds |
| Toques de trompa, trompete, tímpano e harpa | Coroas de Ferro, com instrumentos do FluidR3 GM de Frank Wen | Composição própria; banco de instrumentos sob licença MIT | obrigatória | Fanfarras, alertas, vitória, derrota e recompensas | https://packages.debian.org/source/stable/fluid-soundfont |
| Vento, água, fogo e pedrisco | Coroas de Ferro | Obra própria | não exigida | Ambiente da cidade e do reino, fogueiras e canteiros | projeto |
| Soft Rain Loop | _lynks (Freesound) | CC0 1.0 (declarada) | não exigida | Chuva na cidade e no mapa | https://freesound.org/people/_lynks/sounds/595717/ |
| Morning Birdsong and Distant Dog Bark in the Park | WhisperingEarth (Freesound) | CC0 1.0 (declarada) | não exigida | Aves de dia, perto das árvores | https://freesound.org/people/WhisperingEarth/sounds/799143/ |
| Indoor Market crowd | mrrap4food (Freesound) | CC0 1.0 (declarada) | não exigida | Movimento da praça da cidade reconstruída | https://freesound.org/people/mrrap4food/sounds/619072/ |
| Vozes das criaturas, flechas, golpes e poções | Coroas de Ferro | Obra própria | não exigida | Caçadas, chefes e itens de vigor | projeto |

## Arquivos e conferência da licença
- **RPG Audio** (`kenney_beltHandle1.mp3`, `kenney_bookClose.mp3`, `kenney_bookFlip2.mp3`, `kenney_bookOpen.mp3`, `kenney_chop.mp3`, `kenney_cloth1.mp3`, `kenney_creak1.mp3`, `kenney_creak2.mp3`, `kenney_doorOpen_1.mp3`, `kenney_drawKnife1.mp3`, `kenney_drawKnife2.mp3`, `kenney_drawKnife3.mp3`, `kenney_dropLeather.mp3`, `kenney_handleCoins.mp3`, `kenney_handleCoins2.mp3`, `kenney_handleSmallLeather.mp3`, `kenney_knifeSlice.mp3`, `kenney_knifeSlice2.mp3`, `kenney_metalLatch.mp3`). Pacote npm game-sound-effects 0.2.6 (README: 606 sons de Kenney em CC0 1.0; a contagem das pastas de Kenney confere). Nomes de arquivo iguais aos do pacote original.
- **Impact Sounds** (`kenney_footstep_concrete_000.mp3`, `kenney_footstep_grass_001.mp3`, `kenney_footstep_grass_002.mp3`, `kenney_footstep_grass_003.mp3`, `kenney_impactMetal_heavy_000.mp3`, `kenney_impactMetal_light_002.mp3`, `kenney_impactMetal_light_004.mp3`, `kenney_impactMetal_medium_001.mp3`, `kenney_impactMining_000.mp3`, `kenney_impactMining_001.mp3`, `kenney_impactPlank_medium_000.mp3`, `kenney_impactPlank_medium_002.mp3`, `kenney_impactPlate_heavy_000.mp3`, `kenney_impactPlate_light_001.mp3`, `kenney_impactPlate_medium_002.mp3`, `kenney_impactSoft_medium_000.mp3`, `kenney_impactWood_heavy_001.mp3`, `kenney_impactWood_heavy_003.mp3`, `kenney_impactWood_light_000.mp3`, `kenney_impactWood_medium_000.mp3`). Pacote npm game-sound-effects 0.2.6 (README: 606 sons de Kenney em CC0 1.0; a contagem das pastas de Kenney confere). Nomes de arquivo iguais aos do pacote original.
- **Toques de trompa, trompete, tímpano e harpa** (toques próprios). /usr/share/doc/fluid-soundfont-gm/copyright do Ubuntu: Copyright (c) 2000-2002, 2008 Frank Wen; Copyright (c) 2008 Toby Smithe, licença MIT.
- **Vento, água, fogo e pedrisco** (vento próprio, água própria, fogo próprio, pedrisco próprio). Sintetizado por assets/sons/montar.py.
- **Soft Rain Loop** (`ambiente_chuva.ogg`). Origem e licença como declaradas no LEIA-ME do pacote de arte recebido em 2026-12-26. A página do Freesound não abriu neste ambiente; falta conferir.
- **Morning Birdsong and Distant Dog Bark in the Park** (`ambiente_aves.ogg`). Origem e licença como declaradas no LEIA-ME do pacote de arte recebido em 2026-12-26. A página do Freesound não abriu neste ambiente; falta conferir.
- **Indoor Market crowd** (`ambiente_feira.ogg`). Origem e licença como declaradas no LEIA-ME do pacote de arte recebido em 2026-12-26. A página do Freesound não abriu neste ambiente; falta conferir.
- **Vozes das criaturas, flechas, golpes e poções** (criaturas próprias). Síntese em montar.py; nenhuma gravação de terceiros.

As páginas do Kenney não abriram neste ambiente (rede restrita). A conferência usou a declaração de licença que acompanha o pacote npm de onde os arquivos
vieram, com nomes e contagem iguais aos dos pacotes originais. Texto da CC0 1.0: https://creativecommons.org/publicdomain/zero/1.0/.

## Aviso obrigatório: FluidR3 GM (instrumentos das fanfarras)
```
Copyright (c) 2000-2002, 2008 Frank Wen
Copyright (c) 2008 Toby Smithe

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"),
to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense,
and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
IN THE SOFTWARE.
```

## Sons no jogo
43 sons: `toque`, `abrir`, `fechar`, `confirma`, `nega`, `pegar`, `soltar`, `obra`, `canteiro`, `pronta`, `evolucao`, `treino`, `tropa`, `marcha`, `combate`, `alerta`, `vitoria`, `derrota`, `coleta0`, `coleta1`, `coleta2`, `coleta3`, `receber`, `bau`, `premio`, `nivel`, `pagina`, `uivo`, `rosnado`, `rugido`, `pedra`, `flechas`, `golpe`, `pancada`, `tombo`, `berrante`, `pocao`, `chuva`, `aves`, `feira`, `vento`, `agua`, `fogo`.

Volumes separados de Efeitos, Ambiente e Música, mais Silenciar tudo, gravados no aparelho. Nenhum áudio começa antes do primeiro toque. No máximo seis vozes ao
mesmo tempo; uma fanfarra só entra sobre outra se for mais importante, e cada som tem intervalo mínimo (`SOM_REGRAS`, em `sons.js`).

## Pendências
- Chuva, aves e feira vieram do pacote de arte da 0.67.0, que declara CC0 1.0. As páginas do Freesound não abriram neste ambiente: conferir a licença nelas antes de publicar o jogo em loja.
- Os níveis foram equilibrados por medida (RMS e pico). Ninguém ouviu o resultado em aparelho.
