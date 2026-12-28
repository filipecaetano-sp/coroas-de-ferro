# Testes da 0.76.2 (28/12/2026)

## O defeito da escolha do reino

Na 0.76.0 e na 0.76.1, `android/Main.java` respondia "não" a toda navegação pedida pela página. O WebView consulta essa resposta também em `location.reload()`, e o cancelamento não gera erro. Escolher o reino gravava a escolha e pedia a recarga, que nunca acontecia. Ao abrir de novo o processo, a escolha já gravada valia; limpar os dados só ajudava por encerrar o processo.

| Prova | Ambiente | Resultado |
|---|---|---|
| Regra do cancelamento | código-fonte do Chromium 131, 140 e 144 | navegação partida da página consulta o aplicativo e é cancelada quando ele responde `true` |
| Página da 0.76.1 com a regra do WebView | Chromium | reproduz: a lista de reinos continua na tela, com o modo já gravado |
| Mesmo roteiro na 0.76.2 | Chromium | entra na partida |
| Casca nova | Android 14 simulado (Robolectric) | recarga da própria página segue; endereço alheio, outra página e quadro interno barrados; reabertura pelo aplicativo funciona |
| APK 0.76.1 no emulador oficial | Android 14, WebView 113, sem aceleração | instalou e abriu, mas o processador emulado derruba o motor da página: **sem conclusão** sobre a recarga. Mostrou que essa queda levava o aplicativo junto, tratado nesta versão |
| Aparelho real (POCO X6 Pro) | | **não testado** |

## Regressões pedidas

`servidor/testes/atualizacao-test.cjs`, em Chromium com as regras do WebView, Supabase Auth de verdade compilado aqui, PostgreSQL local e o servidor do reino. Nada tocou o Supabase nem o reino publicados.

| Caso | Resultado |
|---|---|
| Dados da 0.74.0, câmera, reino e sessão estragados | a entrada abre e o login conclui |
| Login e escolha do reino, com toque duplo, sem limpar dados | entra; a campanha continua idêntica, byte a byte |
| Fechar e reabrir, acesso vencido, validade ausente | volta direto à cidade |
| Sessão estragada de cinco formas | pede a entrada e volta sozinho ao mesmo reino |
| Duas contas ao mesmo tempo | cidades distintas; mensagem de chat chega na hora |
| Servidor suspenso | mostra "Despertando o servidor", entra sozinho, nada se perde |
| Endereço do reino mudou; internet caiu e voltou | segue para o novo; reconecta sozinho |
| Campanha do aparelho | abre com o progresso antigo, grava e volta ao reino |

O login do Google usa um provedor de imitação nesse ensaio.

## Auditoria do multiplayer

`servidor/testes/auditoria-test.cjs`: cada ordem vai ao servidor, muda o estado devolvido, aparece igual em outro aparelho da mesma conta e continua lá depois do reinício.

- Tutorial, obra, coleta da cidade, agenda, acelerador, cancelamento, pesquisa, treino, cura, armadilhas, forja, mercado, Poço e perfil.
- VIP, presente diário, metas, missão, capítulo e correio, sem repetir prêmio.
- Caçada com vigor, coleta no mapa, recuo, espionagem e relatórios.
- Aliança: fundação, entrada, contribuição, ajuda, caravana e diplomacia.
- Administração e pagamento fechados.

`online-test.cjs` cobre ataque entre contas, disputa de pontos, ordens repetidas e simultâneas, queda do banco, moderação e exclusão. A espionagem entre contas nele enviava tropa zero e pulava a conferência em silêncio: agora envia um batedor e exige o relatório.

Nenhuma ordem da interface altera só o aparelho. Todas passam pelo servidor, menos as ferramentas de desenvolvedor, que ele recusa. Ficam no aparelho apenas preferências e marcas de tela: gráficos, som, câmera, relatórios já abertos e medições locais.

## Tráfego e servidor

| Medida | 0.76.1 | 0.76.2 |
|---|---|---|
| Pedidos de um aparelho parado na cidade, 45 s | 18 (12 de chat) | 5 (nenhum de chat) |
| Aviso de mudança geral do reino | a cada 4 s | a cada 8 s; quem é atingido continua sabendo na hora |
| Relógio do mundo sem ninguém ligado | a cada 1 s | a cada 3 s; ordem recebida nunca espera |
| Aparelho em segundo plano | conexão aberta sem fim | solta após 1 minuto |

A conta de CPU em repouso já era baixa e mudou pouco: 0,33% para 0,29% de um núcleo desta máquina. O ganho está nos pedidos. As medidas são locais, não do Render.

## Suíte oficial

| Conjunto | Resultado |
|---|---|
| Motor, arte e domínio | 120 de 120 |
| Partidas salvas antigas | todas |
| Laboratório | 9 de 9 |
| Online, com o Supabase Auth compilado | 7 de 7 |
| Navegador | 25 de 26 |
| Casca Android simulada | passou |

O que falta é `loja-ui-test.py`, na conferência das molduras em 1280x800, tela que não existe no celular. Ela mede 120 ms depois de abrir e oscila: repetida sozinha três vezes em cada versão, falhou em três na 0.76.1 e em uma na 0.76.2. Não vem desta mudança; o teste não foi afrouxado.

## Regras de teste que mudaram de propósito

- `MainTest`: sem Keystore, a sessão agora vale enquanto o processo vive, só na memória. Continua proibido gravá-la em texto aberto.
- `entrada-test.cjs`: títulos novos das telas de ligação.
