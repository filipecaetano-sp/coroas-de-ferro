# Testes e desempenho da 0.64.0

Executado em 26/12/2026, em Linux com Chromium sem placa de vídeo. **Nenhum teste rodou em Android real** e o áudio não foi ouvido.

| Conjunto | Resultado |
|---|---|
| Motor (`*-test.js`) | 64 sem falha. `time-test.js` roda sozinho: o salto de dez anos leva 4,07 s (4,37 s na 0.63.0) com outro processo ao lado e o limite é 4 s |
| Domínio, arte e interface (`*-test.cjs`) | 30 sem falha |
| Navegador | 11 sem falha: os 10 anteriores (`ui-audit.py`: 400 telas sem problema) e `polimento-test.py` |
| Partidas antigas | 22 de `ferramentas/fixtures` (0.46.0 a 0.63.0) válidas, com níveis, recursos e tropas iguais |
| Atualização 0.63.0 → 0.64.0 no navegador | 3 casos com níveis, tropas, pesquisas, itens, filas e lotes iguais. A produção sobe 1,8% porque todo reino passa a ter o VIP 1 ativo |
| Servidor local | 5 sem falha |

## Teste novo (`polimento-test.py`)
Partes: `agrupamento`, `indicadores`, `quadro`, `antigos`, `interrompe`; aceita os nomes como argumento.
- quatro tipos erguidos nos lotes sugeridos formam grupo; mudança manual move só a escolhida e continua valendo depois de novas obras e de recarregar;
- contador preso ao prédio em 4 zooms e 4 posições; GRÁTIS com toque de 48 px ou mais, sem sobreposição, um toque conclui e o selo some; treino nunca é grátis;
- arraste de 60 quadros com poucas repinturas, sem borda vazia e com as duas camadas alinhadas; quatro níveis de qualidade; anúncio único que não captura toque;
- partidas da 0.62.0 e da 0.63.0 com o VIP novo; aba fechada no meio de obra e de movimento de câmera.

## Testes alterados de propósito
Ligados à arte (`crown-art`, `valley-art`, `realm-cache`, `crown-ui`, `fortress-art`, `expansion-art`, `late-art`, `construction`): as construções vêm do catálogo, e
não mais das pinturas `era*`. `vip-test.js`: regra nova do VIP. `lotes-test.js` e `building-test.js`: agrupamento. `cidade-test.py` e `inicio-test.py`: ids da arte e formato do selo GRÁTIS.
O detector de "texto em coluna" contava como linhas os textos de elementos filhos; agora conta só o próprio texto (continua acusando uma coluna real).

## Desempenho
`ferramentas/desempenho.py 4` (processador freado 4×), 393×850 a 2,75×, castelo 25 cheio, 3 pares alternados. Faixa e, entre parênteses, mediana:

| | 0.63.0 | 0.64.0 |
|---|---|---|
| Abertura | 0,88–1,00 s (0,91) | 0,78–1,09 s (1,06) |
| Arraste, quadros/s | 21,8–22,8 (22,2) | 27,5–41,8 (40,3) |
| Arraste, tarefas longas em 5 s | 27–44 (44) | 3–33 (10) |
| Zoom, quadros/s | 27,9–31,9 (29,5) | 35,4–39,8 (36,5) |
| Zoom, pior quadro | 149–162 ms (150) | 92–123 ms (117) |
| Parado, quadros/s (limite 30) | 28,0–30,0 (30,0) | 25,4–28,6 (26,5) |
| Memória após coleta | 452–469 MB (453) | 476–492 MB (478) |
| HTML | 32.452.072 bytes | 27.661.096 bytes |

- **Correção no medidor:** até a 0.63.0 a taxa de quadros incluía 0,9 s de espera e saía 18% maior; a tabela da `TESTES_0.63.0.md` não é comparável com esta.
- **Arraste:** antes a cidade inteira era repintada a cada quadro; agora só é deslocada, e 60 quadros de arraste repintam no máximo algumas vezes.
- **Parado:** os efeitos novos custam cerca de 1 ms por quadro no traçado por software. Sem freio, o custo por quadro empata (4,9–5,2 ms de composição nas duas),
  porque o laço deixou de pedir quadros que não desenha. A qualidade automática reduz efeitos se o aparelho não acompanha.
- **60 quadros/s não foram demonstrados.** O alvo depende de medir num aparelho com placa de vídeo.
