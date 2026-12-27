# Testes e desempenho da 0.71.0

Executado em 27/12/2026, em Linux com Chromium sem placa de vídeo. **Nenhum teste rodou em Android real e nenhum pagamento verdadeiro foi feito**: o fluxo de compra só existe em ensaio, no servidor local.

| Conjunto | Resultado |
|---|---|
| Motor, domínio, arte e interface (`*-test.js` 77, `*-test.cjs` 36) | 113 de 113 sem falha |
| Navegador | 20 roteiros sem falha, com o novo `loja-ui-test.py` |
| Auditoria de telas (`ui-audit.py`) | 154 telas em 5 tamanhos (320×568 a 1366×768) sem corte, sobreposição, rolagem lateral nem erro de console |
| Partidas antigas | 37 de `ferramentas/fixtures` (0.46.0 a 0.70.0) válidas, com um dia simulado depois |
| Servidor local | 8 roteiros sem falha: 35 cenários gerais, 9 de pagamento em ensaio, comandos hostis e as telas com várias contas |
| Simulação da loja | 180 dias, cinco gastos, três rotinas; três sementes nos extremos (`BALANCEAMENTO.md`) |

- `cacadas-ui-test.py` falhou uma vez com simulações ocupando a máquina: a marca que ele procura só existe no primeiro instante da luta, e esse instante passou sem quadro. Com a máquina livre passou inteiro.
- Depois da rodada de navegador só mudou o conteúdo de três pacotes; motor, telas, loja, imagens, saves e pagamentos foram repetidos sobre o arquivo final.

## Testes novos
- `loja-test.js`: catálogo sem item proibido, faixas de preço por raridade, compra única, saldo insuficiente, cotas, ofertas, pacotes por entrega do servidor, limite, idade, estorno, ambientes, ganhos gratuitos, partida antiga,
  carteira adulterada e 3.000 lançamentos aleatórios que fecham a conta.
- `loja-ui-test.py`: comprar, cancelar, dez toques seguidos, preço adulterado, onze tipos de aparência comprados e vestidos sem mudar o poder, reabertura, três tamanhos de tela, prévias em cena e balões dos moradores
  (repetição, sobreposição, limite de dois, custo por quadro e silêncio com painel, mapa ou ajuste desligado).
- `lab/teste-loja.cjs`: nove cenários do servidor: pedido, repetição, comprovante falso, outra conta, queda entre pagar e entregar, reembolso, conciliação e troca de ambiente recusada.
- `lab/loja-ui-test.py`: ensaio pelo navegador com duas contas e o administrador, com queda na confirmação e resposta perdida.
- `vozes-test.cjs`: conta as falas possíveis por ofício (mínimo exigido: 2.000), confere lacunas, contexto, tamanho, repetição e a ausência de tropa, recurso ou plano alheio.
- `fuzz-test.js` ampliado: comandos da loja e de aparência no meio dos outros, com o livro conferido a cada passo. **Antes ele só imprimia o que achava e terminava como se tivesse passado; agora falha.**
- Fixtures `save-070` e `save-070-cheia`, gravadas pelo motor da 0.70.0.

## Testes ajustados
- `estrategia-ui-test.py`: a busca mudou de propósito. Os toques seguem o caminho novo (grupo, categoria, faixa de nível, item inteiro como botão), com mais conferências: todas as categorias alcançadas sem texto cortado, busca por
  nome, polegares que não se cruzam e ponto ocupado que sai da lista sozinho.
- `patio-test.cjs`, `perfil-test.js`: os quatro retratos da loja são elmos, trancados para quem não tem, e o comandante segue com o corpo do personagem escolhido.
- `realm-cache-test.cjs`, `strategy-ui-test.cjs`, `construction-test.cjs` e `crowd-behavior-test.cjs` passaram a carregar os módulos novos; nenhuma asserção mudou.
- `inventory-test.js` e `localization-test.cjs`: 67 itens no catálogo (eram 59).
- `invariants-test.js`: a conta de tropa acompanha a cidade quando um teleporte muda a sua posição (a chave da conta é a posição).
- `ui-audit.py`: mais 28 telas (loja, carteira, guarda-roupa e cada categoria da busca).

## Defeitos achados nesta versão, corrigidos
- Um contador de feitos, contrato do dia, poço, comércio ou mercado com número estragado tornava a partida inteira irrecuperável. Vinha de antes da 0.70.0.
- Busto do Rei Fundador desenhado com folga em cima do pedestal.
- Busca: "1 casas".
- Chegada e rastro de marcha não apareciam no mapa quando a última marcha acabava.
- O comprovante guardado no aparelho usava um pedaço da chave de sessão no nome; agora usa um número derivado.
- Compra de pacote por quem declarou de 13 a 17 anos era aceita no ensaio; agora é recusada.

## Desempenho
`ferramentas/desempenho.py 4` (processador freado 4×), 393×850 a 2,75×, castelo 25, `QUALIDADE=medium`, versões alternadas, sem outro processo pesado. A máquina estava mais lenta que na medição da 0.70.0: compare só dentro da tabela.

| Cidade, dois pares de rodadas | 0.70.0 | 0.71.0 |
|---|---|---|
| Abertura | 1,68 · 1,69 s | 1,70 · 1,74 s |
| Parado, quadros/s (limite 30) | 28,4 · 29,3 | 30,0 · 28,9 |
| Parado, desenho por quadro | 6,3 · 5,9 ms | 5,6 · 5,9 ms |
| Arraste, quadros/s | 44,4 · 42,3 | 42,3 · 45,0 |
| Zoom contínuo, quadros/s | 43,7 · 38,7 | 40,0 · 42,6 |
| Memória após coleta | 519 · 529 MB | 521 · 523 MB |

| Mapa, dois pares de rodadas | 0.70.0 | 0.71.0 |
|---|---|---|
| Parado, quadros/s | 29,6 · 29,6 | 16,5 · 28,4 |
| Parado, desenho por quadro | 10,0 · 8,5 ms | 15,8 · 11,2 ms |
| Arraste, quadros/s | 10,3 · 15,1 | 11,7 · 13,3 |
| Zoom contínuo, quadros/s | 26,2 · 25,0 | 21,9 · 23,5 |
| Memória da página no mapa | 683 · 680 MB | 689 · 704 MB |
| Depois de 16 idas e voltas | 695 · 694 MB | 702 · 716 MB |

- **Cidade:** sem diferença, já com os balões dos moradores ligados. Cada balão é pintado uma vez e depois só carimbado (menos de 0,5 ms por quadro no teste).
- **Mapa parado:** a primeira tabela sugeria piora. Repetido só esse trecho, com três rodadas alternadas e doze janelas de 2,5 s por versão, o desenho por quadro deu **12,6 ms na 0.70.0 e 12,3 ms na 0.71.0**: era variação da máquina.
- **Memória:** de 6 a 24 MB a mais no mapa (até 3,5%), sem crescer nas idas e voltas.
- **Saltos de tempo:** 30 dias, um ano e dez anos levam o mesmo nas duas versões (dez anos: 6,4 e 6,7 s na 0.70.0; 6,7 e 5,9 s na 0.71.0, em tempo de processador). `time-test.js` estourou o limite de 4 s enquanto simulações ocupavam a
  máquina, também com o motor da 0.70.0, e passou com ela livre. A asserção não mudou.

| Pacote | 0.70.0 | 0.71.0 |
|---|---|---|
| HTML | 60.676.957 bytes | 63.584.420 bytes (+4,8%) |

## Não executado
- Aparelho Android (toque, bateria, memória, atualização sobre a versão instalada), APK e build no Windows.
- Pagamento em provedor real, servidor publicado e jogadores pela internet.
- Leitura humana de todas as falas e avaliação de jogadores sobre preço e ritmo.
