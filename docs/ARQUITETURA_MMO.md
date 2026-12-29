# Arquitetura e migração para o jogo online (0.76.0)

## Reino online (0.76.0)

```
Aplicativo -- navegador do sistema --> Supabase Auth (Google, e-mail, PKCE)
    |  token de acesso
    v
Caddy (HTTPS) --> servidor/ (um processo por reino, motor core.js) --> PostgreSQL do Supabase, esquema jogo
```

- **Um escritor por reino.** As ordens entram numa fila, são decididas em lote sobre uma cópia do mundo e gravadas numa transação só (`jogo.gravar`). A resposta "aceito" sai depois da gravação. Se ela falhar, o mundo em memória não muda.
- **Um servidor de cada vez.** `reinos.escritor` guarda quem pode gravar. Quem perde o lugar encerra com o código 75.
- **Repetição segura.** Cada ordem tem um identificador e um recibo; cada gravação tem um lote. Resposta perdida é pedida de novo sem repetir o efeito.
- **Identidade.** O token é conferido no servidor (assinatura, emissor, público, validade, papel). A cidade vem da conta, nunca do pedido. Sessão encerrada, conta excluída ou banida perde o acesso mesmo com token válido.
- **O que o jogador recebe.** Só o que ele pode ver, por diferença: o primeiro estado vem inteiro, os seguintes trazem o que mudou. Se faltar uma peça, o aplicativo pede tudo de novo.
- **Mundo.** Posição 0 é uma cidade neutra protegida, 1 a 12 são os rivais fundadores, retirados do reino online na 0.79.0 (as vagas servem aos castelos de IA da Central), e as contas entram a partir da 13, no lugar livre mais adequado. Quem exclui a conta deixa uma cidade abandonada, sem nome. O teto físico é 600 posições já usadas.
- **Banco.** Tudo em `jogo` é fechado ao aplicativo: permissão retirada e RLS que nega por padrão. A única tabela legível é `public.reinos_publicos`, com nome e endereço do reino.
- **Fora do reino online:** comandos de administração, relógio ajustável, laboratório e Moeda Real paga.

O laboratório `lab/` continua como estava, para ensaio local. As seções abaixo registram o caminho até aqui.

## Situação

O WebView e o HTML autônomo mantêm a campanha no aparelho. O modo de várias contas roda em um processo separado, restrito a 127.0.0.1. O laboratório possui convites, autenticação, relógio e validação no servidor, sessões revogáveis, sincronização, isolamento de comandos administrativos e restauração de dois bancos. A campanha local não constitui prova de propriedade para uma temporada online.

[Operação, limites de carga e migração regional](0.75.0/SERVIDOR.md). A cópia parcial cobre onze ordens privadas e o avanço sem vencimentos. A rota regional ainda não substitui a leitura principal. As seções datadas registram os passos históricos.

## Camadas
| Camada | Arquivos | Usa tela ou armazenamento? |
|---|---|---|
| Configuração de regras | rules.ts, catalog.ts | não |
| Motor (economia, mapa, guerra, capital, itens, pesquisa, combate) | economy, plano, lotes, ruas, frontier, war, alliances, capital, inventory, activities, strategy, modifiers, military, combat, structures, equipment, rankings, mapa, relocation, entities, domain | não |
| IA (simula jogadores) | realm-ai, owner | não |
| Administração | admin.ts | não |
| Contrato de comandos e decisão | commands.ts | não |
| Persistência local | gateway.ts, recovery.ts | IndexedDB |
| Interface e desenho | *.js | sim |

Conferido: o motor não cita `document`, `localStorage`, `window`, `Math.random` nem `Date.now`.
Ressalva: os arquivos são concatenados num escopo único (sem módulos). Um servidor precisa carregá-los na mesma ordem
(`compile-core.cjs`) ou convertê-los para módulos.

## Contrato de comandos (commands.ts)
`{commandId, worldId, expectedVersion, type, payload}` → `decide(estado, pedido, respostaAnterior, privilegiado)`.
- Idempotência: mesmo `commandId` e conteúdo devolve a mesma resposta; conteúdo diferente → `REUSED_ID`.
- Concorrência: `expectedVersion` diferente → `STALE_VERSION`.
- Atomicidade: aplica numa cópia, valida (`valid`) e só então grava.
- Permissão: `admin` exige `privilegiado`. No servidor, isso vem da sessão autenticada, nunca do pedido.
- Coberto por `marchas-concorrencia-test.js` e `admin-time-test.js`.

## Tempo
- O estado guarda o tempo do mundo (`t`). `gameNow(t, clockOffset, relogio)` recebe um relógio injetável.
- `simulate(mundo, t)` processa os eventos agendados em ordem, com resolução mais grossa em ausências longas
  (`RULES.mundo.recuperacao`). Ausência longa é uma aproximação: os rivais decidem em janelas maiores.
- No servidor: relógio do servidor, fila de eventos por vencimento, sem salto grosso.

## O que precisa mudar para o online
1. Estado por entidade. Hoje há um objeto só (jogador + 12 rivais em `bots`). Separar em cidade, marcha, batalha,
   aliança, ponto do mapa e disputa, cada um com ID estável e versão própria.
2. Regras que ainda pressupõem um jogador local: `presentAt` (presença), capital com 13 lugares (`cup.totals`),
   sedes fixas dos rivais (`seats`), duas alianças (`clan` 0/1), líder de aliança simulado.
3. Transação por operação que toca duas cidades (saque, reforço, mobilização), com trava em ordem fixa de ID.
4. Fila de eventos persistente e reprocessável (um evento aplicado uma única vez).
5. Consultas por região do mapa; o cliente recebe só o que pode ver (hoje o estado dos rivais está no aparelho).
6. Autenticação, autorização por dono, limite de pedidos, auditoria e administração no servidor.
7. Migração de saves: decidir se contas de teste entram na temporada oficial. Recomendação: não entram; o save local
   fica como laboratório, porque o aparelho pode tê-lo alterado.

## Ordem sugerida
Módulos → armazenamento por entidade com o motor atual → servidor de referência local → autenticação → clientes reais.
Nada disso foi contratado ou publicado.

## Dados por entidade (etapa 8, `entities.ts`)
`toEntities` / `fromEntities` / `diffEntities`: reino, aliança, jogador, cidade, pesquisa, inventário, equipamento, exército, marcha, fila, relatórios, propriedades e território, cada um com identificador, dono e versão de esquema. A conversão é sem perdas (`entities-test.js`); o save local continua no formato de sempre.

## Servidor local de referência (etapa 9, `lab/server.cjs`)
- `node lab/server.cjs`: só `127.0.0.1`, mesmo motor do jogo, SQLite com tabelas de entidades, registro de operações, recibos (idempotência) e sessões. Relógio do servidor. Grava só o que mudou, em transação.
- De 2 a 13 vagas por `COROAS_PLAYERS`. Só bancos descartáveis de teste com `COROAS_TEST_LINKS=1` e `COROAS_DEV_ADMIN=1` concedem acesso de proprietário ao jogador 0.
- `GET /sync?since=N`: entidades alteradas desde a versão N, sem dados privados de outros jogadores.
- Testes: `node lab/teste-servidor.cjs` (35 cenários, entre eles: ataques simultâneos, coleta no mesmo ponto, ataque conjunto, reforços, envios, comandos repetidos e fora de ordem, reconexão, queda por SIGKILL, item usado duas vezes).

**Não é produção:** um processo, autenticação local por convite, sem TLS. A carga é sintética. As requisições simultâneas passam por uma fila de escrita.

## Limites de arquitetura conhecidos
- Posição e identidade são separadas: `base` muda (só por `relocateCity`), `seat` não. A validação recusa duas cidades na mesma casa e o servidor serializa os comandos, então só um ocupa um lote.
- `town()` e a checagem de destino percorrem todos os governadores (suficiente para 13; para milhares, índice espacial mantido por `relocateCity`). O mapa tem 384×384 casas.
- O motor percorre todos os governadores a cada evento; para milhares de jogadores, processar por entidade afetada.
- As simulações de 5.000 jogadores medem a economia do motor num processo, não a capacidade de um servidor.

## Capacidade medida do servidor local (2026-12-24, `lab/carga.cjs`)
Uma máquina de 2 núcleos, **gerador de carga e servidor juntos**, 13 contas registradas; cada conexão envia cerca de
1 pedido por segundo (estado 30%, sincronização 20%, reconexão 5%, comandos 45%). Conexões simultâneas não são contas
nem jogadores simulados.

| Conexões | p50 ms | p95 ms | p99 ms | pedidos/s | CPU | memória | falhas |
|---|---|---|---|---|---|---|---|
| 10 | 1,1 | 4,6 | 6,3 | 9,7 | 3% | 202 MB | 0 |
| 50 | 1,8 | 4,5 | 6,8 | 46,7 | 9% | 233 MB | 0 |
| 100 | 3,4 | 6,2 | 9,1 | 93 | 18% | 239 MB | 0 |
| 250 | 4,6 | 15,1 | 25,6 | 232 | 50% | 242 MB | 0 |
| 500 | 110 | 1.508 | 5.442 | 348 | 92% | — | 1 |
| 1.000 | 147 | 19.896 | 20.501 | 209 | 67% | — | 8 |

- Limite observado: cerca de 250 pedidos/s com folga; satura perto de 350/s (um núcleo, transações em fila). Em 1.000 o
  próprio gerador vira gargalo, então o valor não mede só o servidor.
- Otimização feita: a cópia do mundo por transação era 23% do tempo; cópia própria é 2,2× mais rápida (500 conexões:
  280 → 348/s).
- Queda forçada: reinício em 138 ms; banco de 4 MB.
- **Não há evidência de suporte a milhares de jogadores**: o mundo tem poucas contas e roda em um processo. Para escalar:
  processar por entidade (sem copiar o mundo inteiro por comando) e separar o reino em regiões.

## Telemetria local
- Tabela `flows` (dia de jogo, motivo, 4 recursos): só o que foi confirmado em disco, sem nomes.
- Tabela `oplog` (já existente): comando, autor e resultado.
- `node lab/metricas.cjs [banco] [--anexar historico.jsonl]`: níveis, poder, recursos, Gini, produção, consumo, tropas
  (disponíveis, treinando, feridas, curando), itens, peças, alianças, capital, territórios, comandos e fluxo por motivo.
- Parâmetros de equilíbrio continuam centralizados em `rules.ts`, `economy.ts` e `war.ts: PVP`.

## Segurança revisada
- O servidor escuta só em `127.0.0.1`; administração só com `COROAS_DEV_ADMIN=1` e só para o jogador 0.
- De outros jogadores saem apenas dados públicos; marchas hostis revelam tropas conforme o nível do Farol.
- `lab/seguranca.cjs`: milhares de comandos aleatórios e corpos hostis; nenhum 500, nenhum outro jogador alterado,
  nenhum privilégio obtido.
- Limites: sem autenticação de produção, contas alternativas não são detectáveis (imposto, limite diário e capacidade
  da Embaixada apenas reduzem o abuso). A rota de uma marcha hostil permite deduzir a origem antes do Farol 3.

## Pontos de coleta disputados (0.65.0)
- **Autoridade:** `march` com `action: 'gather'` ou `'attack'` só leva ponto, tropa e comandante. Ritmo, carga, chegada, ocupação, combate, baixas, divisão da carga e cartas são calculados no motor, no
  momento da chegada, com o estado das duas partes. O cliente não informa resultado, quantidade nem horário.
- **Ordem:** chegadas são eventos de `simulate`, em ordem de tempo; quem chega primeiro ocupa. O segundo coletor volta sem carga (`lab/multiplayer.py`, duas contas no mesmo bosque).
- **Uma vez só:** o ataque vira `back` ou `hold` ao ser resolvido, então reabrir, reenviar o comando (mesmo `commandId`) ou reiniciar o servidor não repete combate nem entrega.
- **Informação:** quem ocupa um ponto é visível a todos desde a 0.66.0 (posição e horário, com tropa e carga zeradas); quantas tropas há só aparece por batedor ou combate, nas faixas de `pontoIntel`. Quem tem tropa no ponto recebe o aviso do ataque a caminho, com o detalhe que a própria Torre de vigia alcança. O relatório de cada lado é montado no servidor com o que aquele lado pode saber.
- **Falta:** recuperação de contas, transporte seguro, processamento por ponto (o caminho dos comandos compartilhados ainda copia o mundo) e teste com muitas chegadas simultâneas ao mesmo ponto.

## Contas e registros do servidor local (0.66.0)
- **Ficha por conta:** cada jogador humano tem tutorial, perfil, VIP e correio próprios (`fichaPessoal`), criados na primeira execução e gravados na entidade `player:N`. Outras contas recebem só o que `visible()` libera.
- **Comandos aceitos** agora incluem `agenda`, `agendaCancelar`, `troca`, `vip`, `post`, `story` e `perfil`, com a mesma validação do aparelho.
- **Recibos:** 512 por conta, com o resumo SHA-256 do pedido no lugar do texto; registro de operações com as últimas 20 mil linhas. Um comando mais velho que isso não tem recibo, mas é recusado por
  `STALE_VERSION`, porque a versão esperada já passou.
- **O que ainda falta para o online:** recuperação de contas, TLS, limite de pedidos antes da autenticação, estado por entidade com transação por operação (hoje o mundo inteiro é copiado por
  comando, num processo), recuperação automática de um banco danificado e cópia de segurança, mais de 13 governadores e migração de esquema do banco. Nada disso foi contratado ou publicado.

## Perfil social, chat e cerco no servidor local (0.68.0)
- **Banco à parte** (`lab/social.cjs`): mensagens, curtidas, amizades, bloqueios, denúncias e fotos ficam fora do mundo do jogo, com gravação atômica e 200 mensagens por canal.
- **Quem pode ler e escrever** é decidido no servidor, por canal: Local pela província da cidade, Aliança pelo grupo atual, Privado só pelos dois. Trocar de província ou de aliança muda o acesso na hora.
- **Uma vez só:** cada envio tem identificador próprio; repetir por queda de conexão devolve a mensagem já gravada. A página pede o que falta desde a última que recebeu.
- **Antispam** pelo relógio do servidor, silêncio e retirada pela administração, bloqueio que vale nos dois sentidos.
- **Foto:** o aparelho corta em 256×256 e recodifica, o que tira os metadados; o servidor confere tipo, dimensão e 40 KB antes de guardar, e só entrega a quem a privacidade permite.
- **Cerco:** golpe, queda, reparo e estrago saem iguais para todas as contas; tropa e recurso dos outros, não.
- **Provado com contas locais:** duas a quatro contas ao mesmo tempo em `lab/teste-servidor.cjs` e `chat-ui-test.py servidor`. **Não provado:** internet, muitas contas, moderação humana. O chat não faz parte de um serviço publicado.
- **Troca de transporte:** as telas falam só com `socialTransporte` (`chat-ui.js`), que hoje tem o servidor local e o aparelho sem conexão.

## Caçadas e chefes no servidor local (0.67.0)
- **Autoridade:** `march` com `action:'cacar'` leva só ponto, tropa e comandante. Nível, vida, vigor, resultado, baixas, prêmio e respawn são do motor; o cliente que mente sobre o alvo é recusado.
- **Vida única:** feridas de criaturas e chefes ficam em `w.cacadas`, no mundo, e não na conta. Dois ataques no mesmo instante são resolvidos em ordem; o segundo encontra o que sobrou.
- **Uma vez só:** vigor, prêmio e partilha são gravados na mesma transação da luta. Repetir o comando ou reiniciar o servidor não cobra nem paga de novo.
- **O que sai para cada conta:** criaturas feridas e chefes, com dano por governador trocado para a numeração de quem olha. Vigor, registro de caçador e tropa em marcha dos outros não saem.
- **Falta:** o mesmo das outras seções. Chefe do reino foi exercitado com contas locais e rivais simulados, nunca com jogadores pela internet.

## Pagamentos em ensaio no servidor local (0.71.0; `lab/pagamentos.cjs`, regras em `LOJA_REAL.md`)
- **Cinco etapas separadas:** abrir pedido, pagar no provedor simulado, confirmar, entregar e registrar. O cliente só diz qual pacote quer; preço e conteúdo são do servidor.
- **Uma vez só:** o pedido entregue, as moedas e os itens entram na mesma transação do banco. Confirmação repetida, resposta perdida e aviso duplicado do provedor devolvem o mesmo resultado.
- **Ambiente gravado no banco:** ensaio e produção não se misturam; `producao` recusa iniciar enquanto não houver provedor.
- **Administração:** pedidos, livro permanente, eventos, conciliação e reembolso, só para a conta de administrador. A carteira de cada um não sai para as outras contas; as aparências saem.
- **Falta para cobrar:** servidor publicado, provedor oficial, conta verificada, consentimento de responsável e revisão jurídica.
