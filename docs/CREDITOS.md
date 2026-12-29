# Créditos e licenças do áudio

Gerado por `assets/sons/montar.py` a partir de `assets/sons/catalogo.json`, conferido em 2026-12-27. A mesma lista aparece no jogo em Ajustes, Créditos dos sons.
Nenhum som foi tirado de outro jogo. Os originais usados estão em `assets/sons/fontes`; o jogo recebe só a mistura final (`sons-dados.js`).

| Material | Autor | Licença | Atribuição | Uso | Origem |
|---|---|---|---|---|---|
| RPG Audio | Kenney (kenney.nl) | CC0 1.0 | não exigida | Menus, baú, moedas, lenha e lâminas | https://kenney.nl/assets/rpg-audio |
| Impact Sounds | Kenney (kenney.nl) | CC0 1.0 | não exigida | Madeira, pedra, metal, colheita e passos | https://kenney.nl/assets/impact-sounds |
| Toques de trompa, trompete, tímpano e harpa | Coroas de Ferro, com instrumentos do FluidR3 GM de Frank Wen | Composição própria; banco de instrumentos sob licença MIT | obrigatória | Fanfarras, alertas, vitória, derrota e recompensas | https://packages.debian.org/source/stable/fluid-soundfont |
| Vento, água, fogo e pedrisco | Coroas de Ferro | Obra própria | não exigida | Ambiente da cidade e do reino, chuva, cachoeira, fogueiras e canteiros | projeto |
| Vozes das criaturas, flechas, golpes e poções | Coroas de Ferro | Obra própria | não exigida | Caçadas, chefes e itens de vigor | projeto |
| Madeira, pedra, ferro, palha e pano | Coroas de Ferro | Obra própria | não exigida | Coleta, obras, recebimento de recursos, equipamentos e estudos | projeto |
| Passos, vozes, cavalos e carros | Coroas de Ferro | Obra própria | não exigida | Marchas por tamanho e por tropa, feira, conversas e rondas | projeto |
| Pássaros, corvos, corujas, grilos e relinchos | Coroas de Ferro | Obra própria | não exigida | Natureza da cidade e do reino | projeto |

## Arquivos e conferência da licença
- **RPG Audio** (`kenney_beltHandle1.mp3`, `kenney_bookClose.mp3`, `kenney_bookFlip2.mp3`, `kenney_bookOpen.mp3`, `kenney_chop.mp3`, `kenney_cloth1.mp3`, `kenney_creak1.mp3`, `kenney_creak2.mp3`, `kenney_doorOpen_1.mp3`, `kenney_drawKnife1.mp3`, `kenney_drawKnife2.mp3`, `kenney_drawKnife3.mp3`, `kenney_dropLeather.mp3`, `kenney_handleCoins.mp3`, `kenney_handleCoins2.mp3`, `kenney_handleSmallLeather.mp3`, `kenney_knifeSlice.mp3`, `kenney_knifeSlice2.mp3`, `kenney_metalLatch.mp3`). Pacote npm game-sound-effects 0.2.6 (README: 606 sons de Kenney em CC0 1.0; a contagem das pastas de Kenney confere). Nomes de arquivo iguais aos do pacote original.
- **Impact Sounds** (`kenney_footstep_concrete_000.mp3`, `kenney_footstep_grass_001.mp3`, `kenney_footstep_grass_002.mp3`, `kenney_footstep_grass_003.mp3`, `kenney_impactMetal_heavy_000.mp3`, `kenney_impactMetal_light_002.mp3`, `kenney_impactMetal_light_004.mp3`, `kenney_impactMetal_medium_001.mp3`, `kenney_impactMining_000.mp3`, `kenney_impactMining_001.mp3`, `kenney_impactPlank_medium_000.mp3`, `kenney_impactPlank_medium_002.mp3`, `kenney_impactPlate_heavy_000.mp3`, `kenney_impactPlate_light_001.mp3`, `kenney_impactPlate_medium_002.mp3`, `kenney_impactSoft_medium_000.mp3`, `kenney_impactWood_heavy_001.mp3`, `kenney_impactWood_heavy_003.mp3`, `kenney_impactWood_light_000.mp3`, `kenney_impactWood_medium_000.mp3`). Pacote npm game-sound-effects 0.2.6 (README: 606 sons de Kenney em CC0 1.0; a contagem das pastas de Kenney confere). Nomes de arquivo iguais aos do pacote original.
- **Toques de trompa, trompete, tímpano e harpa** (toques próprios). /usr/share/doc/fluid-soundfont-gm/copyright do Ubuntu: Copyright (c) 2000-2002, 2008 Frank Wen; Copyright (c) 2008 Toby Smithe, licença MIT.
- **Vento, água, fogo e pedrisco** (vento próprio, água própria, fogo próprio, pedrisco próprio). Sintetizado por assets/sons/montar.py.
- **Vozes das criaturas, flechas, golpes e poções** (criaturas próprias). Síntese em montar.py; nenhuma gravação de terceiros.
- **Madeira, pedra, ferro, palha e pano** (matéria própria). Síntese em montar.py; nenhuma gravação de terceiros.
- **Passos, vozes, cavalos e carros** (gente própria). Síntese em montar.py; nenhuma gravação de terceiros.
- **Pássaros, corvos, corujas, grilos e relinchos** (bichos próprios). Síntese em montar.py; nenhuma gravação de terceiros.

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
106 sons: `toque`, `abrir`, `fechar`, `confirma`, `nega`, `pegar`, `soltar`, `obra`, `canteiro`, `pronta`, `evolucao`, `treino`, `tropa`, `saida_p`, `saida_m`, `saida_g`, `chegada`, `retorno`, `marcha`, `galope`, `combate`, `alerta`, `vitoria`, `derrota`, `madeira1`, `madeira2`, `madeira3`, `comida1`, `comida2`, `comida3`, `pedra1`, `pedra2`, `pedra3`, `ferro1`, `ferro2`, `ferro3`, `rec0`, `rec1`, `rec2`, `rec3`, `moedas`, `equip`, `estudo`, `cura`, `receber`, `bau`, `premio`, `nivel`, `pagina`, `passos_p`, `passos_m`, `passos_g`, `cascos`, `rodas`, `turba`, `lobo_dor`, `batedor`, `batedor_dor`, `guerreiro`, `guerreiro_dor`, `arqueiro`, `arqueiro_dor`, `ogro`, `ogro_dor`, `chefe`, `chefe_dor`, `gigante_dor`, `rei`, `rei_dor`, `uivo`, `rosnado`, `pedra`, `flechas`, `golpe`, `pancada`, `tombo`, `berrante`, `pocao`, `combate_g`, `batalha_longe`, `bigorna`, `martelo`, `serrote`, `conversa`, `riso`, `ronda`, `carroca`, `cavalo`, `corvo`, `passaro1`, `passaro2`, `passaro3`, `coruja`, `grilos`, `galho`, `folhas`, `uivo_longe`, `sino`, `expansao`, `chuva`, `aves`, `feira`, `cachoeira`, `vento`, `agua`, `fogo`.

Volumes separados de Efeitos, Ambiente e Música, mais Silenciar tudo, gravados no aparelho. Nenhum áudio começa antes do primeiro toque. No máximo doze vozes ao
mesmo tempo, com prioridade; uma fanfarra só entra sobre outra se for mais importante, e cada som tem intervalo mínimo (`SOM_REGRAS`, em `sons.js`).

Até a 0.69 chuva, aves e feira eram gravações do Freesound com licença apenas declarada. Como a página não pôde ser conferida, a 0.70 trocou as três por síntese própria.

## Pendências
- Os níveis foram equilibrados por medida (RMS e pico). Ninguém ouviu o resultado em aparelho.

## Interface cinematográfica 0.81.0

Cenários, ícones de navegação e pintura vertical de entrada gerados com a ferramenta de imagens da OpenAI para Coroas de Ferro. Source Serif 4 Latin 700 do pacote @fontsource/source-serif-4 6.0.2, Copyright 2014 The Source Serif 4 Project Authors. Licença SIL Open Font License 1.1 em `assets/fontes/OFL-source-serif-4.txt`.
