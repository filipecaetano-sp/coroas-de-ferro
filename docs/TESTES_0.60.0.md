# Testes e desempenho da 0.60.0

Executado em 25/12/2026 com `bash ferramentas/testar.sh tudo`, sobre o código da migração. Nenhum teste rodou em Android real.

| Conjunto | Resultado |
|---|---|
| Domínio, arte e interface (`*-test.cjs`) | 30 sem falha |
| Motor (`*-test.js`, inclui aleatórios e fluxo longo) | 61 sem falha |
| Navegador | 9 sem falha: e2e, reenvio, recuperação, embaixada, 400 telas sem problema, arte sem referência quebrada, 1.240 telas sem vazamento, memória, cidade (80 toques, castelo 1–40) |
| Partidas antigas | 16 de 16 (0.46–0.59): níveis, recursos e tropas iguais, válidas após mais um dia |
| Servidor local | 5 sem falha: 18 cenários de concorrência, administração, privacidade, capital, duas sessões |
| Atualização 0.59.0 → 0.60.0 no navegador | 3 casos iguais: castelo 18; castelo 30 com 66 obras (16 viram anexo); obra em andamento |
| Montagem | HTML e `core.js` com a mesma soma do APK entregue (`BUILD.md`) |

## Desempenho
Chromium sem placa de vídeo, 393×850 a 2,75×, CPU 4× mais lenta, castelo 25 cheio, 5 s por medida. Serve para comparar versões, não
para prever o aparelho. A máquina varia entre dias; comparar sempre lado a lado.

| | 0.59.0 (entrega) | 0.60.0 (entrega) | 0.59.0 (25/12) | 0.60.0 (25/12) |
|---|---|---|---|---|
| Parado, quadros/s | 35,6 | 35,4 | 35,6 | 35,6 |
| Arraste, quadros/s | 42 | 40,6 | 36,4–36,8 | 33,2–38,0 |
| Zoom, quadros/s | 49 | 49,8 | 45,6 | 42,0–45,8 |
| Pior trava no zoom | 120 ms | 126 ms | 126 ms | 136 ms |
| Desenho por quadro no arraste | 2,3 ms | 1,9 ms | 2,7–2,8 ms | 2,0–2,3 ms |
| Abertura | 0,91 s | 0,85 s | 0,88–0,90 s | 0,89–0,99 s |
| Memória do processo | 585 MB | 634 MB | 585 MB | 659–668 MB |
| Memória após coleta | ~395 MB | ~457 MB | 392 MB | 443–450 MB |

Em 25/12 foram duas medidas da 0.59.0 e três da 0.60.0. A pior (33,2 quadros/s, 10 tarefas longas de até 64 ms no arraste) foi a
primeira, isolada, e não se repetiu nas duas comparações lado a lado.

Repetir: `python3 ferramentas/desempenho.py 4 <html antigo> <html novo>`.

## Fora da suíte
Falham por serem anteriores às telas e regras atuais (lista em `ARQUIVOS.md`): `test.js`, `check.py`, `menu-test.py`, `pioneer.py`,
`play.py`, `regional.py`, `events.py`, `stress.py`, `inventory-browser.py`, `terrain-render.cjs`. Já falhavam antes da migração.
