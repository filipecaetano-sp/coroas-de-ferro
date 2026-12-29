# Entrega e testes da 0.78.1 (29/12/2026)

Central Administrativa sem travamento e com desenho novo. Servidor, banco, regras e economia não mudaram. Nada foi testado em aparelho real.

## Causa do travamento

1. A cidade continuava sendo desenhada inteira por baixo da central, mais dois laços contínuos (brilhos e estandartes) e as animações do painel da cidade.
2. Cada resposta do servidor refazia o HTML da tela toda, com medição de rolagem no mesmo passo.
3. A paisagem do fundo dos menus, cerca de 1 MB em texto, era recolocada a cada redesenho.
4. Abrir o teclado mudava o tamanho da janela, e a lona da cidade era refeita.
5. "Mostrar mais" refazia a lista inteira.

## Medida antes e depois

`servidor/testes/central-desempenho.cjs`: Chromium sem placa de vídeo, processador freado 6 vezes, tela 393×851 com densidade 2,75, 41 contas, 400 relatos, castelo 25. Uma versão de cada vez, máquina livre.

| Situação | FPS | Pior quadro (ms) | Tarefas longas | Processador ocupado |
|---|---|---|---|---|
| Abrir a central | 23,5 → 59,3 | 62 → 51 | 3 → 1 | 97% → 44% |
| Parada no início | 26,2 → 60 | 49 → 19 | 0 → 0 | 98% → 13% |
| Dez trocas de aba | 20,8 → 59,1 | 89 → 53 | 6 → 0 | 97% → 22% |
| 300 relatos e rolagem | 20,8 → 52,3 | 162 → 44 | 25 → 0 | 98% → 65% |
| Escrever 60 letras | 20,6 → 59,6 | 118 → 43 | 41 → 0 | 97% → 27% |
| Diagnóstico parado | 18,6 → 59,9 | 109 → 19 | 14 → 0 | 96% → 20% |
| Teclado abre e fecha | 16,9 → 57,5 | 176 → 93 | 15 → 0 | 98% → 30% |

- Tempo até os cartões aparecerem: 228 → 107 ms. Pedidos em dez trocas de aba: 12 → 5. Abrir faz 2 pedidos em vez de 1, porque o cartão do servidor já vem no início.
- Memória do JavaScript depois de fechar: 8 MB nas duas. Elementos na página com a lista longa: 17.052 → 4.777.
- A cidade sem painel tem o mesmo ritmo nas duas versões (cerca de 24 FPS neste freio, 12 nos primeiros 4 s depois de abrir). Ao fechar a central, volta a ele.

## O que mudou de teste

- `central-telas-test.cjs`: passou para a navegação nova (barra de ícones, fichas no lugar de listas de escolha, "Novo aviso" em subtela) e inclui a moderação. As provas são as mesmas. A preparação do aparelho saiu para `aparelho.cjs`.
- `central-cena-test.cjs`, novo: nenhum quadro da cidade com a central aberta e partida sincronizando; bloco sem mudança não é refeito; quinze idas e voltas com um laço só; botão voltar; teclado; 320 relatos sem perder o ponto da lista; rede cortada e reconexão; denúncia tratada na central; jogador comum recusado nas sete partes.
- `expansion-art-test.cjs`: só o número da versão.

## Resultado

- Motor, arte e domínio: 121 arquivos sem falha.
- Navegador, sem rede: 32 roteiros e `reino-test.py`. `cacadas-ui-test.py` falhou uma vez com quatro baterias juntas (espera uma fala em 5 s) e passou sozinha.
- Online: `banco`, `online`, `territorio`, `auditoria`, `convivencia`, `central`, `central-telas`, `central-cena`, `telas`, `operacao`, `render`, tutorial, entrada pelo Supabase Auth de ensaio e atualização. `render` falhou duas vezes dividindo a máquina (espera 10 s por 60 dias de recuperação) e passou sozinha em 13 s.
- Saves antigos e casca Android simulada (Robolectric) sem falha.
- Capturas conferidas em 320×568, 393×851 e 1366×768.

## Limites

- Fluidez no POCO X6 Pro não foi medida. O contador de FPS do sistema conta quadros novos: com a central parada pode mostrar número baixo sem haver travamento.
