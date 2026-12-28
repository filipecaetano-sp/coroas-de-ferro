# Auditoria e testes da 0.77.1 (28/12/2026)

A auditoria comparou o que a tela oferece com o que o servidor do reino aceita, com contas distintas, quedas e reinícios. Tudo em banco e servidor de ensaio: o reino publicado não foi usado para teste destrutivo.

## Defeitos encontrados e corrigidos

| Defeito | Causa | Onde |
|---|---|---|
| Tocar numa cidade de reino do jogo não abria nada no online | a tela calculava temperamento e relação com dados que o servidor não envia | `tratoCom` em `realm-ai.ts`, `visao.cjs` |
| Embaixada, pacto e classificações quebravam ou vinham zeradas | mesma causa | `rankings.ts`, `frontier-ui.js` |
| Primeiro acampamento do tutorial vencia o jogador fora do vale | a dificuldade da província pesava também no posto do tutorial: 14 guardas contra os 10 soldados que ele manda enviar | `challengeGuard` em `strategy.ts` |
| Botão de ataque escondido contra iniciante que tinha agredido | o servidor não enviava a agressão recente | `visao.cjs` |
| Ordem aceita aparecia como "Sem resposta do reino" | defeito de tela posterior à resposta era tratado como queda | `ui.js` |
| Pedido inválido parecia queda de rede, com quatro repetições | recusa 4xx tratada como falta de conexão | `online.js` |
| Ordem guardada podia se perder numa reconexão | descartada em 429 e 503, ou não retomada | `online.js` |
| Ordem antiga repetida respondia "sem rede" | identificador já gravado no banco, mas fora da memória | `mundo.cjs` |
| Limpeza do banco nunca rodava no Render Free | ela só acontecia após horas ligado, e o serviço dorme antes | `principal.cjs` |
| Conta nova no mesmo aparelho herdava câmera, relatórios lidos, busca e avisos de VIP | a lembrança do aparelho usava só a data do reino, igual para todos | `contaMarca` em `online.js` |
| "Ver a cidade" e rótulos dos ícones davam erro, também na campanha | função e variável que não existiam mais | `predio-ui.js`, `menu-ui.js` |
| Salvar a idade mostrava falsa queda | rascunho apagado antes do uso | `perfil-ui.js` |
| Escudo de cidade neutra mostrava bilhões de horas; "Conta de teste" para gente de verdade; "Área do desenvolvedor" no online | textos da campanha e do laboratório | `region.js`, `ui.js` |

A força e o desenvolvimento dos outros aparecem **aproximados** (`~`, faixas de 15%) nas classificações do online. Quem escondeu os números no perfil não entra nessas duas.

## Segurança

- As 81 ordens que o servidor aceita são exercidas por contas de ensaio, com repetição, formato errado, valores forjados e alvos de outros jogadores. Mais de 100 mil ordens sorteadas não produziram estado inválido nem recurso fora do livro.
- A conexão ao vivo ganhou limite de mensagens por aparelho.
- O tipo de ordem desconhecido não vai mais para o banco como o cliente escreveu.
- Ferramentas de desenvolvedor não existem no reino: o servidor recusa e a tela não oferece. Pagamentos seguem desligados.
- Nenhuma migração nova no Supabase.

## Desempenho

- Cálculo do tempo parado, feito quando o Render acorda: cerca de 20% mais rápido, com o mundo resultante idêntico byte a byte. Vem de `tile`, `inRealm` e do retrato do reino.
- Com 30 contas, em máquina de 4 núcleos: 0,85 ms por segundo de relógio, 7 ms por ordem comum, 13 ms por ordem que toca o reino, 114 MB. Mudança enviada a cada aparelho: 0,1 KB.
- O estado inteiro, enviado só na entrada, passou de 4 para 5 KB comprimidos por causa das classificações.

## O que cada prova cobre

| Prova | Ambiente | Resultado |
|---|---|---|
| Motor, arte e domínio, 121 arquivos | Node | passa |
| Partidas de versões anteriores | motor | abrem |
| Banco, online, território, auditoria, convivência, operação, Render | servidor e PostgreSQL de ensaio | passa |
| Quatro contas: disputa do mesmo ponto, ataques cruzados, reforço, cerco, aliança, chat, reinício (`convivencia-test.cjs`) | servidor e PostgreSQL de ensaio | passa |
| Telas do reino com duas pessoas, resposta perdida, defeito de tela (`telas-test.cjs`) | Chromium e servidor de ensaio | passa |
| Tutorial online inteiro por toques, com reinício no meio e segundo aparelho no fim (`tutorial-test.py`) | Chromium e servidor de ensaio | passa |
| Entrada e atualização de um aparelho com dados antigos | Chromium, servidor e Supabase Auth de ensaio | passa |
| Aplicativo 0.77.0 contra o servidor 0.77.1 | Chromium | passa, sem erro; piso segue em 82 |
| Suíte de navegador e laboratório | Chromium | passa; `reino-test.py` e `loja-ui-test.py` falharam na primeira rodada, ver abaixo |
| Casca Android | Android 14 simulado (Robolectric) | passa |
| APK por cima do anterior | empacotamento com chave descartável | mesma identidade e número maior; a instalação em aparelho não foi feita |
| **Aparelho real (POCO X6 Pro)** | | **não testado** |
| **Reino publicado com várias pessoas ao mesmo tempo** | | **não testado** |

`time-test.js` tem limite de 4 segundos por salto de dez anos. Nesta máquina o motor da 0.77.0 passa dele, e o da 0.77.1 fica em cima: passa em parte das rodadas. O limite não foi alterado.

`reino-test.py` falhou nos sons de coleta com a máquina carregada (janela de 0,7 s) e passou sozinho, sem mudança. `loja-ui-test.py` apontava três molduras cortadas em 1280x800, defeito que vinha da 0.77.0: o brilho passava 1 px do cartão, e a moldura foi de 66 para 64 px.

## Carga no molde do Render Free

Servidor limitado a 0,1 CPU e 512 MB, cada conta com uma consulta e uma ordem a cada 2 segundos. Nenhum erro.

| Contas ao mesmo tempo | Consulta p50 | Ordem p50 | Ordem p95 | Memória |
|---:|---:|---:|---:|---:|
| 5 | 3 ms | 15 ms | 69 ms | 86 MB |
| 15 | 3 ms | 58 ms | 396 ms | 108 MB |
| 30 | 160 ms | 507 ms | 1,4 s | 121 MB |
