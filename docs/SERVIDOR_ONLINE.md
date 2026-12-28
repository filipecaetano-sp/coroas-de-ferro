# Servidor do reino online

Guia para colocar o reino no ar sem gastar nada e para cuidar dele depois. Os nomes dos botões dos painéis podem mudar; o caminho é o mesmo.

## O que cada parte faz
| Parte | Onde roda | Função |
|---|---|---|
| Aplicativo | celular do jogador | mostra o jogo e envia ordens; não decide nada |
| Servidor (`servidor/`) | máquina Linux gratuita | relógio, regras, combate, chat e gravação |
| Banco | Supabase, esquema `jogo` | guarda o reino; o aplicativo não tem acesso a ele |
| Identidade | Supabase Auth | e-mail, senha e Google |

A campanha do aparelho continua separada: nada dela entra no reino, e o reino não toca nela.

## Colocar no ar: uma etapa por vez

### 1. Tabelas no Supabase
No projeto oficial esta etapa já foi feita à mão em 28/12/2026; ver o aviso em [PENDENCIAS.md](PENDENCIAS.md) antes de ativar a aplicação automática.

O projeto está ligado ao GitHub. Se a opção **Deploy to production** estiver ativa na integração, o Supabase aplica sozinho os arquivos de `supabase/migrations` quando eles chegam à `main`.
1. Abra o projeto no Supabase e clique em **SQL Editor**.
2. Cole `select count(*) from jogo.reinos;` e aperte **Run**.
3. Apareceu `0`: as tabelas já existem, vá para a etapa 2.
4. Apareceu "does not exist": abra `supabase/migrations/20261228120000_reino_online.sql` no GitHub, copie tudo, cole no SQL Editor e aperte **Run**.

### 2. Endereços de retorno e e-mails
1. **Authentication**, **URL Configuration**: em **Redirect URLs**, confira que existe `coroasdeferro://auth/callback`.
2. **Authentication**, **Emails**: em **Confirm signup** e **Reset password**, cole o conteúdo de `supabase/templates/confirmacao.html` e `recuperacao.html`. Eles mostram o código de 8 dígitos que o jogo pede.
3. Sem SMTP próprio, o Supabase só envia e-mail para pessoas da equipe do projeto. Até configurar um, o cadastro por e-mail não serve ao público: use o Google. Não desligue a confirmação de e-mail.

### 3. Máquina gratuita
A opção indicada é a Oracle Cloud Always Free: máquina sempre ligada, sem depender do seu computador. A conta pede cartão para conferir identidade.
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

## Cuidar do reino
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
insert into jogo.papeis (conta, papel) select id, 'administrador' from auth.users where email = 'E-MAIL_DA_CONTA';
```
Depois, religue o serviço. `moderador` trata denúncias; `administrador` também bane e libera. Tudo fica em `jogo.auditoria`.

## Variáveis (`/etc/coroas/servidor.env`)
| Nome | Uso |
|---|---|
| `AMBIENTE` | `teste` ou `oficial`; um reino criado de um jeito não abre do outro |
| `REINO`, `REINO_NOME` | identificador e nome mostrado; com espaço, entre aspas |
| `SUPABASE_URL`, `SUPABASE_CHAVE_PUBLICA` | projeto e chave pública |
| `BANCO_URL`, `BANCO_CA` | conexão do usuário `coroas_servidor` e certificado raiz do Supabase |
| `URL_PUBLICA`, `ENDERECO` | endereço com `https://` e só o nome |
| `VAGAS` | cidades de jogadores abertas a novos, padrão 60 |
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

Não vale como promessa: a máquina ARM gratuita, a internet e o plano gratuito do banco (500 MB) não foram medidos. Por isso o padrão é 60 vagas. Suba só depois de medir no lugar.

## Conferência do código
Os testes precisam de um PostgreSQL local de ensaio (`TESTE_PG`), nunca o do projeto.
```bash
(cd servidor && npm ci)
```
```bash
bash ferramentas/testar.sh online
```
`entrada-test.cjs` usa o Supabase Auth de verdade, compilado do código aberto, e só roda com `GOTRUE` e `GOTRUE_MIGRACOES` apontando para ele. O ensaio de carga é `node servidor/testes/carga.cjs`.
