# Coroas de Ferro — 0.12.0 (20/12/2026)

## Pesquisa e implementação
As descrições oficiais de Clash of Kings destacam a evolução de castelo e economia, pesquisa, expedições, alianças e eventos temporários com recompensas por atividade. O Coroas de Ferro adota conceitos do gênero com regras, arquitetura, conteúdo e identidade visual originais. Nenhum asset do APK de terceiros foi reutilizado.

## Progressão da campanha
| Destino | Tempo da obra do castelo | Pré-requisitos adicionais aos anteriores |
|---|---|---|
| 6 | 2 dias | Muralha e depósito 5, academia e serraria 4 |
| 7 | 3 dias | Muralha e depósito 6, hospital 4, fazenda 5 |
| 8 | 4 dias | Muralha e depósito 7, academia e pedreira 6 |
| 9 | 5 dias | Muralha e depósito 8, quartel e mina 7 |
| 10 | 7 dias | Muralha e depósito 9, academia 8, oficina 7 |

A cidade continua começando de madeira com 200 madeira, sem tropas e com apenas o castelo. Mantidos custos e tempos de construção dos cinco primeiros níveis. A partir do nível 5 há maior capacidade de depósito, proteção de recursos com depósito 5+ (45% da capacidade por recurso) e trégua de 6 h após ataque de rival IA ao jogador na campanha pioneira avançada. O jogo continua offline. A IA cresce gradualmente, até um nível acima do jogador (mínimo anterior 5, teto 10).

As 16 construções usam artes originais de cinco eras, com evolução visual a cada dois níveis. Foram habilitados 40 sprites de evolução adicionais (100 no total), 178 texturas no pacote. Níveis 11–20 continuam fora da campanha jogável. A interface de pesquisa exibe benefício atual e próximo; a logística admite dois níveis (até três marchas) e economia/doutrina até o nível da academia. O tempo de reunião tem mínimo de três segundos.

## Atividades
Sete tarefas diárias: produção recolhida, obra concluída, treino concluído, pesquisa concluída, expedição retornada, vitória retornada, apoio à aliança. Três marcos de recompensa diária (20, 50, 90 pontos). Os eventos semanais alternam colheita, guarnição, expedições e vitórias. Cada um tem três marcos; as recompensas são itens do baú, não recursos ilimitados. Os períodos usam UTC. Itens são entregues atomicamente, respeitando capacidade; não há resgate repetido. Cancelamento e retirada antecipada não pontuam.

## Validação
- Testes de domínio, lotes, guerra, fronteiras, capital, inventário, auditoria e interface por templates aprovados.
- Simulação da campanha: castelo nível 5 em 102,59 h; 6 em 195,59 h; 7 em 331,59 h; 8 em 545,59 h; 9 em 868,59 h; 10 em 1.275,59 h (aprox. 53 dias). Coleta no momento necessário e sem aceleradores; não representa tempo garantido de jogadores reais.
- Teste de resgates, filas e cancelamentos, capacidade, reset de períodos e migração.
- Teste de API HTTP/SQLite local para duas contas: privacidade, autorização, idempotência, persistência e reinício.
- Teste de migração usando o código extraído dos APKs próprios 0.10.0 e 0.11.1: recursos, tropas, níveis, inventário e estoque preservados.
- APK 0.12.0 / versionCode 13, pacote br.com.valedouro.coroas.v2. Mesma assinatura v2 da versão 0.11.1. Integridade do ZIP, alinhamento, manifesto, identidade DEX e assinatura verificados; HTML interno idêntico ao HTML entregue. Todos os testes de código executados localmente.
- Sem navegador headless funcional, emulador ou celular conectado para teste visual ou instalação real. Não houve validação de FPS no aparelho. A campanha multiplayer pública não foi implantada.

## Atualização
Instale sobre 0.11.1 para manter o armazenamento local. Recomenda-se exportar a partida em Ajustes como segurança. Se estiver em 0.10.0, use o processo de exportar/importar por se tratar de identificador anterior distinto. Não desinstale sua versão atual antes de confirmar a partida.
