# Servidor do reino online

## Sinais econômicos

A Central indica situações para revisão humana. Conferir os critérios e a cobertura antes de investigar, sem sanção automática. [A22.10](evidencias/economia/A22.10.md)

## Riqueza por atividade

A Central agrega o caixa atual de cidades humanas por nível e por última atividade em 24 h, 7 e 30 dias. Essas janelas se sobrepõem e não formam um histórico de caixa. [A22.09](evidencias/economia/A22.09.md)

## Conferência de saldos

No ensaio, conferir cada titular antes de aceitar o total do reino. A auditoria local preserva o sigilo dos jogadores e não corrige saldos automaticamente. [A22.08](evidencias/economia/A22.08.md)

## Origem dos lançamentos

Consultar [origens](economia/ORIGENS.md) antes de usar jogo.fluxos. O prefixo @fonte/ antecede as contas documentadas abaixo. Manter a leitura compatível na reversão.

## Custos e reembolsos

Ler [custos](economia/CUSTOS.md) como classificação dos pagamentos e estornos. O campo custos inclui a parte restituída à reserva. Não somar à série de caixa.

## Saldos e taxas

Separar saldos, valores e escalaMercado do caixa. Ver [contas, unidades e reversão](economia/VALORES.md).

## Movimentos do acervo

Na consulta de economia, separar itens, reservas e acervo do caixa. Ver [unidades e reversão](economia/ITENS.md).

## Movimentos do mapa

A consulta de economia separa marchas do caixa e dos lotes. Seguir a [conciliação de carga](economia/MARCHAS.md) também ao reverter a versão.

## Contabilidade dos lotes

O endpoint administrativo mantém em séries distintas o caixa e os estoques. Antes de ler jogo.fluxos ou reverter versão, consulte [unidades, causas e procedimento de reversão](economia/LOTES.md).

## 0.83.0 · Safra do reino · Android 92

A leitura administrativa `/admin/central/economia` usa o mundo atual e jogo.fluxos. Retorna agregados por recurso e castelo, potencial por hora e lançamentos dos últimos sete dias. Não recebe saldos ou taxas do cliente. Sem alteração no banco. Antes de publicar, revisar [compatibilidade, backup e reversão](0.83.0/ECONOMIA.md).

## 0.82.0 · Conselho das alianças · Android 91

O deploy da main precisa incluir o motor e `servidor/` do mesmo commit do Android 91. Sem novas tabelas ou segredos. Manter o backup antes de atualizar. A fila global aplica doações, mudanças de comando, ajudas de outros jogadores e disputa por terreno com recibo persistente. Não incluir essas ordens na lista de alterações privadas de `particoes.cjs`. A verificação do crédito de conversa lê as mensagens do canal no espelho social. Em caso de recusa, conferir versão, dia UTC, filiação, resposta e autor antes de repetir. Não creditar manualmente. Testar restauração em banco isolado conforme [roteiro](TESTES_0.82.0.md).

Guia para colocar o reino no ar sem gastar nada e para cuidar dele depois. Os nomes dos botões dos painéis podem mudar; o caminho é o mesmo.

## O que cada parte faz
| Parte | Onde roda | Função |
|---|---|---|
| Aplicativo | celular do jogador | mostra o jogo e envia ordens; não decide nada |
| Servidor (`servidor/`) | Render, plano Free (ou máquina Linux própria) | relógio, regras, combate, chat e gravação |
| Banco | Supabase, esquema `jogo` | guarda o reino; o aplicativo não tem acesso a ele |
| Identidade | Supabase Auth | e-mail, senha e Google |

A campanha do aparelho continua separada: nada dela entra no reino, e o reino não toca nela.

## Colocar no ar: uma etapa por vez

### 1. Tabelas no Supabase
No projeto oficial esta etapa já foi feita à mão (as duas migrações, em 28 e 29/12/2026); ver o aviso em [PENDENCIAS.md](PENDENCIAS.md) antes de ativar a aplicação automática.

O projeto está ligado ao GitHub. Se a opção **Deploy to production** estiver ativa na integração, o Supabase aplica sozinho os arquivos de `supabase/migrations` quando eles chegam à `main`.
1. Abra o projeto no Supabase e clique em **SQL Editor**.
2. Cole `select count(*) from jogo.reinos;` e aperte **Run**.
3. Apareceu `0`: as tabelas já existem, vá para a etapa 2.
4. Apareceu "does not exist": abra `supabase/migrations/20261228120000_reino_online.sql` no GitHub, copie tudo, cole no SQL Editor e aperte **Run**.

### 2. Endereços de retorno e e-mails
1. **Authentication**, **URL Configuration**: em **Redirect URLs**, confira que existe `coroasdeferro://auth/callback`.
2. **Authentication**, **Emails**: em **Confirm signup** e **Reset password**, cole o conteúdo de `supabase/templates/confirmacao.html` e `recuperacao.html`. Eles mostram o código de 8 dígitos que o jogo pede.
3. Sem SMTP próprio, o Supabase só envia e-mail para pessoas da equipe do projeto. Até configurar um, o cadastro por e-mail não serve ao público: use o Google. Não desligue a confirmação de e-mail.

### 3. Render (hospedagem escolhida)
No Render, **New**, **Web Service**, ligue o repositório `filipecaetano-sp/coroas-de-ferro` e preencha:

| Campo | Valor |
|---|---|
| Language | `Node` |
| Branch | `main` |
| Region | `Virginia (US East)`: a mais próxima do banco, que fica em São Paulo |
| Root Directory | vazio: o servidor usa o `core.js`, que fica na raiz |
| Build Command | `bash infra/render-montar.sh` |
| Start Command | `node --max-old-space-size=320 servidor/principal.cjs` |
| Instance Type | `Free` |
| Health Check Path | `/saude` |

| Environment Variable | Valor |
|---|---|
| `NODE_VERSION` | `24.24.0` |
| `AMBIENTE` | `teste` |
| `SUPABASE_URL` | `https://bnfpmlyxfrcfcabwtijs.supabase.co` |
| `SUPABASE_CHAVE_PUBLICA` | a chave `sb_publishable_` do projeto |
| `BANCO_URL` | Supabase, **Connect**, **Session pooler**: a linha como aparece, sem trocar `[YOUR-PASSWORD]` |
| `BANCO_SENHA` | a senha criada pelo comando abaixo |

A senha do servidor nasce no seu computador, na pasta do projeto atualizada:
```bash
node servidor/senha.cjs --passos
```
Ele mostra uma linha para o SQL Editor do Supabase, que leva só o resumo, e a senha para `BANCO_SENHA`. O servidor troca sozinho o usuário `postgres` pelo `coroas_servidor`, que só alcança o jogo. Rodar de novo cria outra senha: repita os dois passos.

Não crie `PORT`, `URL_PUBLICA`, `ESCUTA` nem `BANCO_CA`: o Render e o servidor cuidam deles. Não cadastre a senha do `postgres`, a `service_role` nem o Client Secret do Google.

Em **Settings**, **Build Filters**, **Included Paths**, coloque `core.js`, `servidor/**` e `infra/**`. Assim, mudar só arte ou documento não reinicia o reino.

Deu certo quando o registro (**Logs**) mostra `"evento":"atendendo"` e o endereço do serviço seguido de `/saude` responde `"ok":true`, com a versão publicada em `versao`. O reino publica o próprio endereço para o aplicativo.

| No registro | O que fazer |
|---|---|
| `Falta a variável ...` | criar a variável com esse nome |
| `BANCO_URL precisa ser a linha do Session pooler` | copiar a linha certa, porta 5432 |
| `password authentication failed` ou `Tenant or user not found` | refazer os dois passos da senha |
| `banco_sem_resposta` | o servidor insiste sozinho; veja se o projeto do Supabase está pausado |

#### Como o plano gratuito se comporta
- **Dorme** depois de cerca de 15 minutos sem ninguém jogando e leva perto de um minuto para voltar. O jogo mostra "Despertando o servidor" e entra sozinho. Nada se perde: toda ordem aceita já está no banco.
- **Ao voltar**, põe o mundo em dia: obras, marchas, ataques e rivais acontecem com a hora certa. Medido com 0,1 CPU, 30 cidades: um dia parado leva 14 s; sete dias, 46 s; trinta, 138 s. Enquanto dorme ninguém é avisado de um ataque; o relatório aparece na volta.
- **Memória:** o servidor usou até 136 MB dos 512, sem depender do disco, que o Render apaga.
- **Capacidade:** o padrão aqui é 30 vagas. Ver "Capacidade medida".
- **Atualização:** cada envio à `main` publica de novo. O servidor novo assume o reino, e o antigo fica quieto até ser desligado.
- **Horas:** 750 por mês, somadas entre os serviços gratuitos da conta. Um serviço só cabe mesmo ligado o mês todo. Não cadastre cartão nem mude de plano.

**Cópias no Render.** Não há disco nem tarefa agendada no plano gratuito. De tempos em tempos, no seu computador, na pasta do projeto, com o PowerShell:
```powershell
npm ci --prefix servidor --omit=dev
```
```powershell
$env:BANCO_URL='LINHA_DO_SESSION_POOLER'; $env:BANCO_SENHA=(Read-Host 'BANCO_SENHA'); node servidor/copia.cjs gravar "$HOME\Copias-Coroas" 60
```
Guarde a pasta fora do projeto. Para restaurar, suspenda o serviço no Render e siga "Cópias e recuperação".

As etapas 4 e 5 e a tabela de comandos adiante são só para máquina própria. No Render, vá direto à etapa 6.

### 3b. Alternativa: máquina própria
O cadastro gratuito da Oracle não foi aceito para pessoa física no Brasil em 28/12/2026. O caminho abaixo segue válido para qualquer Ubuntu.

A Oracle Cloud Always Free oferece uma máquina sempre ligada, sem depender do seu computador. A conta pede cartão para conferir identidade.
1. Crie a conta e escolha a região **Brazil East (São Paulo)**. A região não pode ser trocada depois.
2. Fique na conta gratuita. Não aceite **Upgrade to Pay As You Go**.
3. **Compute**, **Instances**, **Create instance**. Imagem: **Canonical Ubuntu 24.04**. Formato: **VM.Standard.A1.Flex**, 1 OCPU e 6 GB, com a etiqueta **Always Free-eligible**. Sem vaga nesse formato, tente mais tarde.
4. Baixe a chave de acesso (**Save private key**) e guarde fora do projeto.
5. Na rede da instância, **Security Lists**, **Add Ingress Rules**: origem `0.0.0.0/0`, protocolo TCP, portas `80` e `443`.
6. Anote o **Public IP address**.

A Oracle pode recolher máquinas gratuitas ociosas. O servidor mantém uso constante, mas baixo: acompanhe os avisos por e-mail e mantenha as cópias em dia. Qualquer outra máquina com Ubuntu 22.04 ou 24.04 serve para o mesmo instalador.

### 4. Endereço com cadeado
1. Entre em `https://www.duckdns.org`, crie um nome (exemplo: `coroasdeferro`) e coloque o IP da máquina.
2. O endereço fica `coroasdeferro.duckdns.org`. O certificado é pedido e renovado sozinho.

### 5. Instalação
No painel da Oracle, abra o terminal da máquina (ou entre por SSH com a chave) e rode, um de cada vez:
```bash
curl -fsSLo instalar.sh https://raw.githubusercontent.com/filipecaetano-sp/coroas-de-ferro/main/infra/instalar.sh
```
```bash
sudo bash instalar.sh
```
Ele pergunta o endereço, a linha **Session pooler** (Supabase, botão **Connect**), a chave pública e se o reino é de teste ou oficial. Comece por **teste**. A senha do banco é criada na própria máquina: o instalador mostra uma linha para colar no SQL Editor, que contém só o resumo da senha. No fim, diz o que está certo e o que falta.

### 6. Entrar
Instale o aplicativo assinado, toque em **Entrar com Google** e escolha a conta de teste. O reino aparece sozinho na lista.

## Cuidar do reino em máquina própria
| Para | Comando na máquina |
|---|---|
| Ver o que está certo e o que falta | `sudo bash /opt/coroas/jogo/infra/conferir.sh` |
| Atualizar (faz cópia antes e volta sozinho se falhar) | `sudo bash /opt/coroas/jogo/infra/atualizar.sh` |
| Ver se está ligado | `systemctl status coroas` |
| Ler o registro de hoje | `journalctl -u coroas --since today` |
| Religar | `sudo systemctl restart coroas` |
| Fazer uma cópia agora | `sudo systemctl start coroas-copia` |
| Ver as cópias | `sudo ls -l /var/lib/coroas/copias` |

O registro é uma linha por acontecimento, sem senha, token, e-mail ou texto de conversa.

- **Queda:** o serviço religa sozinho em 5 segundos e com a máquina. Só é respondido "aceito" o que já está gravado.
- **Vigia:** a cada minuto confere `/saude`. Três faltas seguidas religam. Para receber aviso no celular, acrescente `AVISO_URL=` em `/etc/coroas/servidor.env` com um tópico secreto do ntfy. O vigia mora na mesma máquina: se ela inteira cair, quem avisa é um monitor externo gratuito apontado para `https://ENDERECO/saude`.
- **Dois servidores:** o mais novo assume e o antigo para com o código 75, de propósito.

## Cópias e recuperação
Uma cópia por dia às 4h20, 14 dias guardados, conferida antes de apagar as antigas. O plano gratuito do Supabase não guarda cópias para você: baixe uma de tempos em tempos ou informe `COPIA_URL` (endereço de envio de um armazenamento, terminado em `/`) para mandar uma segunda via para fora.

A cópia não contém e-mails nem senhas: a identidade fica no Supabase Auth. Contém conversas e dados das cidades, então guarde em lugar reservado.

Para restaurar, com o servidor parado e a linha de conexão do usuário `postgres` do projeto:
```bash
sudo systemctl stop coroas
```
```bash
sudo RESTAURAR_URL='LINHA_DO_POSTGRES' BANCO_CA=/opt/coroas/jogo/infra/supabase-ca.crt /opt/coroas/node/bin/node /opt/coroas/jogo/servidor/copia.cjs restaurar /var/lib/coroas/copias/ARQUIVO --substituir
```
```bash
sudo systemctl start coroas
```
A restauração é tudo ou nada. Se faltarem contas no projeto de destino, ela recusa e explica.

## Moderação e administração
Não existe comando de administração no jogo online nem senha no aplicativo. O papel é dado por SQL, no painel, a uma conta que já entrou no reino:
```sql
insert into jogo.papeis (conta, papel) select id, 'administrador' from auth.users where email = 'E-MAIL_DA_CONTA' on conflict do nothing;
```
Vale em até um minuto, sem religar nada; feche e abra o jogo para o botão aparecer. Para retirar: `delete from jogo.papeis where conta = (select id from auth.users where email = 'E-MAIL_DA_CONTA');`. `moderador` trata denúncias do chat; `administrador` também abre a central, bane e libera. Nenhum aplicativo ou rota concede papel. Tudo fica em `jogo.auditoria`.

### Central Administrativa
No aplicativo 84 ou maior: **Ajustes**, **Central Administrativa**. O servidor confere o papel em cada pedido; mostrar o botão à força não abre nada.

| Aba | Para quê |
|---|---|
| Início | pessoas online, contas, atividade, vagas, castelos, tutorial, satisfação |
| Feedbacks | ler, classificar, responder, juntar repetidos, exportar JSON ou CSV |
| Jogadores | procurar, advertir, suspender com prazo ou sem, desfazer |
| Diagnóstico | memória, tempos, fila, conexões, banco, erros e falhas por versão |
| Avisos | publicar aviso, agendar, dar validade, cancelar |
| Moderação | denúncias do chat, contas silenciadas e fotos ocultas |
| Ajustes | últimas ações da equipe; ligar e desligar feedback, convite, pesquisa, contador e avisos, sem APK novo |

**Castelos de IA** (aplicativo 86): em **Início**, linha **Castelos de IA**. Criar de 1 a 20 por vez, com nível, jeito de jogar, província ou posição; marcar um ou vários para ativar, desativar, editar, mover ou remover. Só administradores, com confirmação, e cada ordem fica em **Ajustes**, últimas ações. O reino publicado perde os castelos de campanha na primeira partida da versão 0.79.0; nenhuma cidade de jogador é tocada.

As tabelas vêm de `supabase/migrations/20261229120000_central.sql`. A ordem não importa: sem elas o reino funciona igual e a central avisa o que falta; até um minuto depois de aplicadas, tudo liga sozinho. O arquivo pode ser rodado de novo sem dano.

**O que se guarda e por quanto tempo**

| Dado | Limite |
|---|---|
| Relatos | 5 por hora e 15 por dia por conta; encerrados saem depois de 365 dias |
| Imagem do relato | uma, até 120 KB, reduzida no aparelho e sem metadados; 60 dias, ou 14 depois de o relato ser encerrado; no máximo 300 |
| Falhas técnicas | somadas por versão, sem dizer de quem vieram; 30 dias e no máximo 400 linhas |
| Avisos | 365 dias depois de encerrados |
| Última atividade | dia e hora, versão e sistema de cada conta |

Nenhum texto de conversa, e-mail, senha ou token entra nessas tabelas. Quem exclui a conta leva junto os próprios relatos. O jogador pode desligar o envio de falhas em Ajustes.

"Abandonado", no tutorial, é uma definição nossa: em andamento e sem voltar há 3 dias. O aviso **Atualização obrigatória** só informa; quem barra versão antiga é `VERSAO_MINIMA`.

## Variáveis (painel do Render ou `/etc/coroas/servidor.env`)
| Nome | Uso |
|---|---|
| `AMBIENTE` | `teste` ou `oficial`; um reino criado de um jeito não abre do outro |
| `REINO`, `REINO_NOME` | identificador e nome mostrado; com espaço, entre aspas |
| `SUPABASE_URL`, `SUPABASE_CHAVE_PUBLICA` | projeto e chave pública |
| `BANCO_SENHA` | senha à parte, para colar `BANCO_URL` como o Supabase mostra |
| `BANCO_URL`, `BANCO_CA` | conexão do usuário `coroas_servidor` e certificado raiz do Supabase |
| `URL_PUBLICA`, `ENDERECO` | endereço com `https://` e só o nome |
| `VAGAS` | cidades de jogadores abertas a novos, padrão 60 (30 no Render) |
| `VERSAO_MINIMA` | versão do aplicativo abaixo da qual o jogo pede atualização |
| `AVISO_URL`, `COPIA_URL`, `COPIA_DIAS` | opcionais |

O Client Secret do Google e a chave `service_role` não são usados pelo servidor e não devem ir para esta máquina.

## Capacidade medida
Ensaio de `servidor/testes/carga.cjs` numa máquina de 4 núcleos, com o gerador ao lado, cada conta fazendo uma consulta e uma ordem a cada 2 segundos, aproximadamente. É bem mais do que uma pessoa faz.

| Contas ao mesmo tempo | Consulta p50 | Ordem p50 | Um núcleo |
|---:|---:|---:|---:|
| 120 | 4 ms | 170 ms | 69% |
| 200 | 110 ms | 700 ms | 107% |
| 300 | 317 ms | 1,7 s | 142% |

No molde do Render Free (0,1 CPU e 512 MB impostos ao processo), com o mesmo ritmo:

| Contas ao mesmo tempo | Consulta p50 | Ordem p50 | Memória |
|---:|---:|---:|---:|
| 5 | 3 ms | 13 ms | 84 MB |
| 15 | 5 ms | 104 ms | 116 MB |
| 30 | 155 ms | 600 ms | 122 MB |
| 60 | 0,9 s | 2,3 s, com consultas passando de 14 s | 136 MB |

O limite é o processador, não a memória. Some a isso a viagem até o banco, que no Render atravessa o continente.

Não vale como promessa: a máquina ARM gratuita, a internet e o plano gratuito do banco (500 MB) não foram medidos. Por isso o padrão é 60 vagas. Suba só depois de medir no lugar.

## Conferência do código
Os testes precisam de um PostgreSQL local de ensaio (`TESTE_PG`), nunca o do projeto.
```bash
(cd servidor && npm ci)
```
```bash
bash ferramentas/testar.sh online
```
`auditoria-test.cjs` exerce por uma conta os sistemas que a interface oferece e reinicia o servidor no fim. `convivencia-test.cjs` põe quatro contas em disputa e exige que toda ordem do servidor tenha prova. `telas-test.cjs` e `tutorial-test.py` usam a tela de verdade contra o servidor. `atualizacao-test.cjs` parte de um aparelho com dados antigos. Este e `entrada-test.cjs` usam o Supabase Auth de verdade, compilado do código aberto, e só rodam com `GOTRUE` e `GOTRUE_MIGRACOES` apontando para ele. O ensaio de carga é `node servidor/testes/carga.cjs`.
