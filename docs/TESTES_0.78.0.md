# Entrega e testes da 0.78.0 (29/12/2026)

Central Administrativa, feedback, contador de pessoas, avisos e diagnóstico. Tudo provado em servidor e PostgreSQL de ensaio: o reino publicado não foi usado para teste destrutivo.

## O que mudou de regra ou de aviso

- `/admin/visao` passou a exigir o papel de administrador. Moderador continua com as denúncias do chat.
- Papel dado ou retirado no banco vale em até um minuto, sem religar o serviço.
- A conferência do painel da cidade (`crown-ui-test.cjs`) passou a carregar os dois indicadores novos; nenhuma asserção mudou.

## Decisões

- **Pessoas online** é o número de contas distintas com conexão autenticada aberta. Dois aparelhos da mesma conta contam uma vez; bots não têm conexão e nunca contam. Sessão vencida ou conexão morta sai na conferência periódica.
- **Sem dado não é zero.** O contador mostra um traço cinza quando não há como saber; a central escreve "Sem informação" ou "Sem amostra ainda".
- **O que a hospedagem não informa** está escrito na aba Saúde: horas gastas no mês, rede e erros anteriores à partida atual.
- **Agrupar repetidos** é calculado no aparelho de quem administra, entre os 100 relatos em aberto mais recentes. O administrador confirma cada junção.
- **Recusa de regra** (falta recurso, ponto ocupado) nunca é falha. Só entram defeito de tela, sincronização, gravação, queda, travamento e carregamento demorado.
- **Imagem do relato** é a cena do jogo ou um arquivo escolhido pela pessoa, sempre reduzida no aparelho e com metadados retirados no servidor.

## O que cada prova cobre

| Prova | Ambiente | Resultado |
|---|---|---|
| `central-test.cjs`: implantação sem migração, banco, permissões, presença, relatos, tratamento, jogadores, avisos, chaves, diagnóstico, auditoria, cópia e exclusão | servidor e PostgreSQL de ensaio | passa |
| `central-telas-test.cjs`: contador, convite, relato com queda e resposta perdida, seis abas, exportação, aviso, chaves remotas, advertência, suspensão e falhas, com três contas | Chromium e servidor de ensaio | passa |
| Banco, online, território, auditoria, convivência, telas, operação, Render | servidor e PostgreSQL de ensaio | passa |
| Tutorial online inteiro por toques | Chromium e servidor de ensaio | passa |
| Entrada e atualização de aparelho com dados antigos | Chromium, servidor e Supabase Auth de ensaio | passa |
| Aplicativo 0.77.1 (83) contra o servidor 0.78.0 | Chromium | passa; piso segue em 82 |
| Motor, arte e domínio, 121 arquivos | Node | passa |
| Partidas de versões anteriores | motor | abrem |
| Navegador e laboratório, 33 roteiros | Chromium | passa |
| Casca Android, com a exportação de arquivo | Android 14 simulado (Robolectric) | passa |
| APK 0.78.0 (84) | empacotado e conferido com chave descartável, já apagada | mesma identidade e número maior; não instalado |
| 15 contas num servidor com 0,1 CPU e 512 MB | ensaio de carga | consulta 6 ms, ordem 70 ms na metade dos casos; 109 MB; nenhum erro |
| **Aparelho real (POCO X6 Pro)** | | **não testado** |
| Reino publicado com a migração aplicada | | migração e APK aplicados pelo dono em 29/12/2026; uso ainda sem relato |

## Notas da rodada

- `crown-ui-test.cjs` falhou na primeira rodada por não conhecer as duas funções novas do painel; passou depois de carregá-las.
- `online-test.cjs` falhou uma vez ao criar o banco de ensaio junto com outros dois ("tuple concurrently updated", do PostgreSQL) e passou sozinho.
- A carga foi medida só até 15 contas nesta versão. Os números maiores em [SERVIDOR_ONLINE.md](SERVIDOR_ONLINE.md) são de versões anteriores.
