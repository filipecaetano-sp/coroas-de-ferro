# Testes e desempenho da 0.71.0

Executado em 27/12/2026, em Linux com Chromium sem placa de vídeo. **Nenhum teste rodou em Android real e nenhum pagamento verdadeiro foi feito**: o fluxo de compra só existe em ensaio, no servidor local.

| Conjunto | Resultado |
|---|---|
| Bateria final | em andamento nesta gravação; os resultados entram no próximo commit |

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
- `ui-audit.py`: mais 24 telas (loja, carteira, guarda-roupa e cada categoria da busca).

## Defeitos achados nesta versão, corrigidos
- Um contador de feitos, contrato do dia, poço, comércio ou mercado com número estragado tornava a partida inteira irrecuperável. Vinha de antes da 0.70.0.
- Busto do Rei Fundador desenhado com folga em cima do pedestal.
- Busca: "1 casas".
- Chegada e rastro de marcha não apareciam no mapa quando a última marcha acabava.
- O comprovante guardado no aparelho usava um pedaço da chave de sessão no nome; agora usa um número derivado.
- Compra de pacote por quem declarou de 13 a 17 anos era aceita no ensaio; agora é recusada.

## Desempenho
Medição contra a 0.70.0 em andamento.

## Não executado
- Aparelho Android (toque, bateria, memória, atualização sobre a versão instalada), APK e build no Windows.
- Pagamento em provedor real, servidor publicado e jogadores pela internet.
- Leitura humana de todas as falas e avaliação de jogadores sobre preço e ritmo.
