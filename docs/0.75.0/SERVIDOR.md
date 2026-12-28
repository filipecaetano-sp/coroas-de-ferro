# Reino local autoritativo

## Limites desta versão

O arquivo HTML e o WebView mantêm a partida local. O laboratório usa o mesmo motor em Node 24, com relógio, mundo e comandos decididos no processo do servidor. Só aceita o endereço 127.0.0.1. Não houve hospedagem, serviço público, credenciais em código, venda, cobrança ou contratação. O banco mantém de duas a treze vagas humanas. Aumentar o número de conexões não cria mais cidades.

## Operação isolada

Na raiz, com as dependências instaladas, usar um diretório privado fora do Git. Exemplo para três jogadores em um reino novo.

```sh
umask 077
mkdir -p ../reino-local
COROAS_PLAYERS=3 REALM_DB=../reino-local/reino.sqlite node lab/server.cjs
```

A página de entrada fica em `http://127.0.0.1:8177/`. O terminal do servidor mostra um convite por vaga livre, válido por 30 minutos e uma criação. O convite fica no fragmento, que a tela limpa logo ao abrir. Não compartilhar a saída do terminal. Abrir cada convite em um contexto separado no mesmo computador. Ao reiniciar, contas existentes usam a tela de entrada e convites não resgatados são substituídos. Manter a mesma quantidade de vagas. O processo recusa uma configuração inferior às contas vinculadas. A primeira pessoa a usar o convite de uma vaga antiga assume a cidade daquela vaga. Para importar um laboratório legado, fazer cópia e conferir a correspondência fora do jogo.

- Nome de acesso normalizado, UUID estável e senha de 12 a 128 caracteres. A senha é processada com [scrypt do Node](https://nodejs.org/api/crypto.html#cryptoscryptpassword-salt-keylen-options-callback), sal aleatório por conta e parâmetros N=32768, r=8, p=3. A [tabela da OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#scrypt) é a referência de custo. Há limite conjunto de tentativas e derivações simultâneas. Falta recuperação de senha.
- Uma sessão por conta por até 12 h. O banco guarda o resumo do token, a aba guarda o token em memória da sessão. Novo login e saída revogam a sessão anterior. As conexões de eventos são encerradas quando a credencial perde validade. Ordens pendentes usam a identidade persistente e um recibo evita execução repetida.
- O servidor separa chat, perfil, denúncias, bloqueios e fotos da partida. Há autenticação antes de consultar dados de jogador. O modo normal não concede acesso de moderação a nenhuma conta, inclusive a primeira. Uma operação real precisa de papéis separados, auditoria e equipe de moderação.
- Somente para testes descartáveis, `COROAS_TEST_LINKS=1` habilita os antigos links do laboratório. O banco com contas recusa esse modo. Exige ainda `COROAS_DEV_ADMIN=1` para autorizar o proprietário de ensaio. Não misturar arquivos desses ambientes. No HTML local as opções aparecem apenas com `?laboratorio` no protocolo de arquivo. Alterar o próprio HTML nunca dá permissão no servidor.

## Processamento e recuperação

1. A transação avança o tempo. Sem vencimentos de filas, IA, capital ou chefes, copia os campos que o relógio pode alterar. Eventos discretos continuam no caminho completo.
2. Onze ordens privadas usam uma cópia do ator. O restante, inclusive marcha, doação e administração, usa o mundo completo. A confirmação exige versão, autorização e validade do mundo. O teste de partições congela o original e compara os dois caminhos.
3. A escrita visita as entidades, serializa uma vez e compara com o corpo já persistido. Só as alteradas recebem novas revisões. A memória é atualizada após o commit. Ainda há varredura global, inclusive na validação. O processo único e o SQLite serializam escritas.
4. `GET /regiao?x=6&y=7` aceita índices entre 0 e 15 e autenticação da sessão. Cada setor tem 24 × 24 casas e devolve apenas base, nível de castelo e aliança das cidades. A tela atual ainda usa a projeção geral do reino. Antes de ampliar o número de assentos, particionar também a leitura de marchas por visibilidade e agendar vencimentos por região.

A cópia e a restauração usam diretórios novos. O arquivo social padrão tem sufixo `.social.sqlite`. Se houver uma origem social personalizada, informar a mesma variável `SOCIAL_DB` ao salvar.

```sh
node lab/backup.cjs salvar ../reino-local/reino.sqlite ../copia-01
node lab/backup.cjs restaurar ../copia-01 ../restaurado-01
COROAS_PLAYERS=3 REALM_DB=../restaurado-01/reino.sqlite node lab/server.cjs
```

Parar a instância anterior antes de usar a mesma porta. A ferramenta bloqueia escritas enquanto fotografa os dois bancos, elimina sessões, confere a integridade e valida os estados migrados. Restaurar confere as somas e rejeita destino existente. As somas detectam alteração acidental. Não autenticam quem forneceu uma cópia. Ela contém dados privados e verificadores de senha, sem criptografia própria. Manter acesso restrito e disco protegido. Voltar ao arquivo original em caso de erro.

## Carga e concorrência

Ensaio durante a implementação com `node lab/carga.cjs 2,6,13,50,100,250 6`. Treze assentos de teste, links de ensaio, limite de taxa elevado e tráfego misto por cerca de seis segundos por degrau. Servidor e gerador disputam a mesma máquina. Comandos de preparação são verificados. As requisições incluem leituras. As recusas de regra e de versão são respostas válidas, separadas de falha HTTP. A distribuição é aleatória e a amostra pequena.

| Conexões | Pedidos | Aceitos | Regra | Versão antiga | Falhas | p50 ms | p95 ms | RSS máx. MiB |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2 | 11 | 6 | 5 | 0 | 0 | 4,5 | 35,8 | 209 |
| 6 | 36 | 28 | 7 | 1 | 0 | 7,2 | 29,7 | 212 |
| 13 | 80 | 56 | 20 | 4 | 0 | 5,3 | 28,8 | 212 |
| 50 | 306 | 226 | 67 | 13 | 0 | 6,3 | 22,9 | 218 |
| 100 | 588 | 405 | 157 | 26 | 0 | 7,3 | 44,8 | 252 |
| 250 | 1.180 | 781 | 278 | 121 | 0 | 67,4 | 1.490,7 | 262 |

No último degrau a fila chegou a 114 pedidos pendentes. A primeira leitura de recuperação levou 28 ms. Reinício após interrupção forçada em 622 ms. As leituras não medem 250 identidades, TLS, latência de internet ou registro concorrente com scrypt. Tratar como sinal de saturação. Sem compromisso de capacidade pública.

## Próxima etapa de baixo custo

Manter um único escritor por reino e armazenamento durável. Medir duração da transação, profundidade da fila, atraso de vencimentos, memória por cidade, revisões e bytes por cliente. Testar carga sustentada por pelo menos uma hora com contas distintas, queda durante escrita e restauração em máquina limpa. Avaliar troca incremental de snapshots por setores, índices por cidade e relógio de vencimentos antes de adotar serviços distribuídos. Para uma futura hospedagem autorizada, prever TLS, origem configurada, limites de acesso e moderação, rotação de sessões, restauração externa testada e exportação dos dados. Nenhum desses serviços foi ativado.
