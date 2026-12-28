# Primeira sessão · 0.75.0

Cada duração começa de uma conta nova e termina com a última rodada de comandos. Medianas das sementes 1, 23 e 71. Perfil ativo, loja gratuita, sem pausa até o marco, decisões espaçadas de 20 a 120 segundos. As duas rotas registram o governante. A normal segue os alvos de Sir Aldric, com 2 segundos por ação e espera das filas. A outra usa a ordem de pular logo após o prólogo. Depois, as duas usam o roteiro automático. Ambas tentam usar o Poço quando disponível. A coluna de tutorial é o estado final observado. A disponibilidade de um prêmio depende da ação efetiva.

O saldo soma os quatro materiais da cidade. Pacotes contabilizam recursos de valor fixo, inclusive nos baús. As horas de produção guardadas são adicionais. A última coluna mede a entrada bruta pelas metas, antes dos gastos. Não equivale ao saldo. Os tempos são de simulação, sem espera humana para ler ou escolher.

| Minutos | Motor | Rota | Tutorial | Castelo | Tropas | Saldo | Reserva | Pacotes | Carga (h) | Metas |
|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| 15 | 0.74 | normal | concluido | 6 | 714 | 46.087 | 0 | 14.125 | 1 | 61.050 |
| 15 | 0.75 | normal | concluido | 5 | 490 | 10.932 | 0 | 12.625 | 1 | 21.444 |
| 15 | 0.74 | pular | pulado | 6 | 624 | 16.380 | 0 | 11.875 | 1 | 40.425 |
| 15 | 0.75 | pular | pulado | 6 | 213 | 5.521 | 0 | 3.375 | 1 | 18.104 |
| 60 | 0.74 | normal | concluido | 6 | 765 | 48.631 | 0 | 14.125 | 1 | 61.050 |
| 60 | 0.75 | normal | concluido | 8 | 1.065 | 53.596 | 0 | 15.950 | 0 | 76.923 |
| 60 | 0.74 | pular | pulado | 6 | 765 | 40.193 | 0 | 11.875 | 1 | 61.050 |
| 60 | 0.75 | pular | pulado | 8 | 1.245 | 38.329 | 0 | 17.000 | 0 | 76.923 |
| 180 | 0.74 | normal | concluido | 9 | 1.260 | 102.837 | 0 | 28.750 | 1 | 149.325 |
| 180 | 0.75 | normal | concluido | 9 | 1.238 | 41.823 | 0 | 16.950 | 0 | 78.243 |
| 180 | 0.74 | pular | pulado | 9 | 1.260 | 89.572 | 0 | 25.500 | 1 | 149.325 |
| 180 | 0.75 | pular | pulado | 9 | 1.575 | 58.121 | 0 | 6.300 | 0 | 108.561 |

## Reprodução

```sh
git show c5be7d79e2566a9bcc86e504fbd8d16b832c06f9:core.js > /tmp/coroas074.js
python3 ferramentas/primeiras-horas.py /tmp/coroas074.js
```
