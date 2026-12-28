# Testes da 0.76.0 (28/12/2026)

Tudo rodou num contêiner Linux de 4 núcleos, com Chromium, Node 22.24 e PostgreSQL 16. **Nada foi conferido em aparelho real, e o reino não está publicado.**

## Reino online
| Teste | O que prova |
|---|---|
| `servidor/testes/banco-test.cjs` | 30 objetos do banco fechados ao aplicativo, gravação por lote sem repetição, um escritor só, exclusão e auditoria |
| `servidor/testes/online-test.cjs` | 14 credenciais falsas recusadas; ingresso, diferença de estado, coleta disputada, guerra, aliança, chat; 12 cortes de rede do banco sem perda nem repetição; reinício após 3 dias; dois servidores disputando; moderação, banimento, exclusão e limites de pedidos |
| `servidor/testes/entrada-test.cjs` | O HTML em Chromium com ponte Android simulada, contra o Supabase Auth real compilado aqui: Google com provedor de mentira, cancelamento, retorno falso, cadastro com código, recuperação de senha, dois jogadores, queda do servidor, renovação, troca de aparelho, campanha separada e conta excluída |
| `servidor/testes/operacao-test.cjs` | Senha já em resumo SCRAM, conferência da instalação, morte súbita, SIGTERM, código 75, cópia e restauração idêntica em todas as tabelas |
| `online-cliente-test.cjs` | PKCE, validação do retorno, renovação única, reenvio da mesma ordem, diferença fora de ordem e ausência de segredo no cliente |
| `android/teste/testar.sh` | `Main.java` num Android 14 simulado: só o retorno exato é aceito, uma vez; só o endereço do Auth abre no navegador; sem Keystore nada é guardado em texto aberto |

**Instalador:** rodado inteiro num Ubuntu 24.04, com systemd de imitação. HTTPS por Caddy com certificado local, limite por origem que não se deixa enganar por cabeçalho forjado, vigia religando um processo travado, atualização boa e atualização quebrada com volta automática.

**Projeto Supabase real:** responde; assina com ES256; Google e e-mail ligados; confirmação de e-mail ativa; acesso anônimo desligado; o pedido de entrada segue para o Google; o esquema `jogo` não é exposto. Depois da migração, a chave pública lê a lista de reinos e tem gravação, alteração e exclusão recusadas.

**Casca Android:** recompilada, empacotada com chave descartável e aceita pelo `apksigner` (esquema v2).

**Carga:** ver a tabela em [SERVIDOR_ONLINE.md](SERVIDOR_ONLINE.md).

## Regressões
- Motor, arte e domínio: 119 de 120. `time-test.js` passou do limite de 4 s no salto de dez anos na suíte. Repetido sozinho duas vezes em cada versão: a 0.76.0 passou em uma, a `main` anterior em nenhuma. É a velocidade desta máquina.
- Navegador, partidas salvas e laboratório: 36 roteiros, 34 aprovados na primeira passada.
  - `cacadas-ui-test.py`: falhou no instante curto da luta com a máquina cheia e passou sozinho.
  - `loja-ui-test.py`: acusa corte de texto nas molduras a 1280×800 de forma intermitente. Passou sozinho; com a máquina cheia, a `main` anterior falha igual. Não é desta versão e continua sem correção.
- A bateria de navegador rodou na montagem que difere da final apenas no número da versão. Caçadas, entrada online, início ao fim (`e2e.py`) e partidas salvas foram repetidos na final.

Nenhuma asserção foi afrouxada. `expansion-art-test.cjs` acompanhou o número da versão.

## Acréscimo da 0.76.1: Render Free

Imitação do Render nesta máquina: clone sem as pastas de arte, montado por `infra/render-montar.sh`, Node 24, `RENDER=true`, processo limitado a 0,1 CPU e 512 MB, PostgreSQL local. **O Render de verdade ainda não foi usado.**

| O que foi conferido | Resultado |
|---|---|
| Variáveis do painel, recusa de linha errada do banco, usuário limitado | passou |
| Banco fora na partida: porta aberta, "acordando", entrada sozinha depois | passou |
| Desligamento por sinal e morte sem aviso: nada do que foi aceito se perde | passou |
| 60 dias dormindo, com queda no meio da recuperação | passou, recomeça de onde parou |
| Troca de versão com os dois processos no ar | passou, sem disputa |
| Endereço forjado em `x-forwarded-for` não escapa do limite | passou |
| Tela "O reino está despertando" e entrada sozinha | passou no navegador |

Partida com 30 cidades: porta aberta em 1,5 s e reino atendendo em 2,5 s, mais o tempo de recuperar a ausência: 14 s para um dia, 46 s para sete, 138 s para trinta. Encerra em até 0,2 s.
