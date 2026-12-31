# Problemas conhecidos e pendências (0.83.0)

## Cofres da Coroa

A vitrine requer catálogo 2 no servidor para compras online. Sem implantação ou APK nesta alteração. Validar em aparelho físico.

## Sinais econômicos

A Central indica situações para revisão humana. Conferir os critérios e a cobertura antes de investigar, sem sanção automática. [A22.10](evidencias/economia/A22.10.md)

## Riqueza por atividade

A Central agrega o caixa atual de cidades humanas por nível e por última atividade em 24 h, 7 e 30 dias. Essas janelas se sobrepõem e não formam um histórico de caixa. [A22.09](evidencias/economia/A22.09.md)

## Conferência de saldos

No ensaio, conferir cada titular antes de aceitar o total do reino. A auditoria local preserva o sigilo dos jogadores e não corrige saldos automaticamente. [A22.08](evidencias/economia/A22.08.md)

## Origem dos lançamentos

Em consultas novas, remover primeiro o prefixo de [origem](economia/ORIGENS.md) para interpretar cada rubrica. Não somar legado à curva gratuita.

## Leitura dos dados econômicos

Separar os registros com prefixos `@estoque/`, `@marcha/`, `@reserva/`, `@item/`, `@valor/` e `@custo/` em qualquer exportação ou reversão. Os dados anteriores à mudança contêm somente caixa. O diário em [PROMPT_MESTRE_ECONOMIA.md](PROMPT_MESTRE_ECONOMIA.md) registra o primeiro item sem aprovação.

## Auditoria econômica

O [checklist central](PROMPT_MESTRE_ECONOMIA.md) define a ordem. Em I29, repetir em WebView físico a sequência moldura imperial, chat com histórico, teclado e digitação de “teste”. O ensaio Chromium de A00.04 não reproduziu os 1–3 FPS do relato. A prova local de chegada ao teto de produção também não avalia o retorno econômico da melhoria.

## 0.83.0 · Safra do reino · Android 92

Validar POCO X6 Pro, retomada após inatividade, saída do prólogo e tempo até o Castelo 5 no casual. A amostra ativa fez 250 dias de progresso no segundo ano. Medir regularidade móvel, inflação, origem de cargas de volta e estoque de aceleradores. Ampliar a amostra de 730 dias e o estudo de sensibilidade além de duração. O painel exporta e compara projeções, sem alteração de regras em tempo real. Faltam a decomposição contábil completa e o ensaio de migração em cópia autorizada do reino.

## 0.82.0 · Conselho das alianças · Android 91

Conferir atualização sobre 0.81.1, teclado, moldura, pan e zoom com vários domínios vizinhos em POCO X6 Pro físico. Monitorar custo das visões com muitas alianças e a economia dos créditos após o lançamento. O laboratório verifica concorrência funcional com quatro contas. A capacidade em produção ainda requer uma medição própria.

## 0.81.1 · Botões do reino · Android 90

Conferir em POCO X6 Pro físico a resposta ao toque e ao toque longo, o recorte superior, o teclado do Android, o gesto de voltar, a leitura dos quatro recursos, a troca de moldura antes de escrever no chat e o consumo após uso prolongado. O teste de salto de um ano no motor ainda excede o limite de quatro segundos nesta máquina.

## 0.80.0 · Interface

- Validar em POCO X6 Pro físico a atualização sobre a 0.79.0, o recorte da câmera, a navegação por gestos, o teclado em chat e cadastro, o tamanho de fonte do Android e a fluidez após vários minutos. A emulação de dimensões no Chromium e a casca em Robolectric não medem GPU, bateria nem temperatura do aparelho.
- Acompanhar o diagnóstico da Central no aparelho. Nas duas medições com o processador simulado seis vezes mais lento, a frequência média nessa tela caiu. O teste de salto de um ano excedeu 4 s na máquina de ensaio com o mesmo motor e teste da versão anterior. Veja [os resultados](TESTES_0.80.0.md).

## 0.79.0 · Tutorial, cidade e castelos de IA

- **Falta conferir no POCO X6 Pro:** tutorial até o castelo 4, contadores de marcha, molduras finas e a tela Castelos de IA.
- Castelo de IA custa processador do servidor gratuito como qualquer cidade. O limite é 60; ao pôr muitos, acompanhar "Tempo de resposta" no Diagnóstico.
- Aplicativo 85 ou anterior continua com o tutorial comprido e mostra castelos de IA com nome e rosto genéricos; atualizar resolve.

## 0.78.1 · Central fluida

- Fluidez medida só em Chromium com processador freado. **Falta conferir no POCO X6 Pro**: abrir a central, rolar os feedbacks e escrever uma resposta.
- Contador de FPS do sistema (Game Turbo e parecidos) conta quadros novos na tela. Com a central parada nada precisa ser redesenhado, e ele pode mostrar número baixo sem travamento; a leitura vale enquanto se rola ou toca.
- Gráficos de memória e de consulta do Diagnóstico guardam amostras só enquanto o jogo está aberto: o servidor gratuito não mantém histórico.

## 0.78.0 · Central administrativa

- Feito em 29/12/2026, informado pelo dono do projeto: migração `20261229120000_central.sql` executada, papel de administrador concedido e APK 0.78.0 instalado no Android. O APK saiu do GitHub Actions com o certificado oficial (execução 52424478093, conferida no registro). **Não pedir estes passos de novo.**
- Falta relato de uso no aparelho: feedback, contador, avisos e as abas da central no reino publicado.
- Exportar pela central usa o seletor de arquivos do Android: conferido em Android simulado, não em aparelho.
- Aviso não é notificação do sistema: só aparece com o jogo aberto.
- Um travamento que fecha o aplicativo só é percebido na abertura seguinte, e aplicativo morto pelo Android em segundo plano não conta.

## 0.77.1 · Auditoria do multiplayer

- O APK 0.77.1 foi substituído pelo 0.78.0 (acima).
- **Várias pessoas ao mesmo tempo no reino publicado** e o aparelho real continuam sem prova. O que existe é ensaio com contas distintas num servidor igual, e Chromium.
- Os limites de conexão por endereço dependem do cabeçalho `cf-connecting-ip`, ainda não conferido no Render.

## 0.77.0 · Territórios

- O APK 0.77.0 foi substituído pelo 0.78.0 (acima). O reino publicado exige a versão 82: até lá, o aplicativo 0.76.2 mostra "atualize" ao entrar no reino online. A campanha do aparelho continua abrindo nele.
- **Nunca visto em aparelho real.** Névoa, cena e som foram medidos no Chromium. Conferir no POCO X6 Pro a fluidez ao arrastar e dar zoom na beira da névoa e o volume do som da expansão.
- Conta antiga com muitas obras entre os castelos 1 e 9 pode ficar com anexos até o território abrir. Funcionam normalmente; só dividem o lote.

## 0.76.0 · Reino online

**Depende do dono do projeto** (passo a passo em [SERVIDOR_ONLINE.md](SERVIDOR_ONLINE.md))
1. Feito em 28/12/2026: tabelas criadas pelo SQL Editor e conferidas de fora (lista de reinos só para leitura, esquema `jogo` inacessível). Não ativar **Deploy to production** na integração com o GitHub antes de registrar essa migração como já aplicada (`supabase migration repair --status applied 20261228120000 20261229120000`), senão a primeira seria aplicada de novo e falharia.
2. Feito: serviço no Render publicado e login do Google concluído num aparelho com a 0.76.1.
3. Substituído pelo APK 0.78.0 (acima). Conferir a escolha do reino, a troca para a campanha e a saída da conta: são os pontos que a casca antiga travava.
4. Colar os dois modelos de e-mail e, quando houver público, configurar um SMTP. Até lá só o Google serve a quem não é da equipe do projeto. A confirmação de e-mail continua ligada.
5. Tirar o OAuth do Google de "Testando" antes de abrir ao público: até lá só entram as contas de teste.

**Nunca exercitado de verdade**
- A 0.76.2 em aparelho real. A casca passou num Android 14 simulado (sem WebView nem Keystore de verdade) e o jogo, num Chromium que imita as regras do WebView. O emulador oficial, sem aceleração nesta máquina, derruba o motor do WebView e não serviu de prova.
- Keystore com falha e memória cheia encerrando a página: tratados, só simulados.
- No Render publicado, falta conferir o cabeçalho `cf-connecting-ip`, usado no limite de pedidos por jogador, e o tempo real para acordar.
- Conexão do usuário `coroas_servidor` pelo Session pooler, certificado do Let's Encrypt, máquina ARM da Oracle e systemd de verdade. O instalador rodou inteiro num Ubuntu 24.04 com um systemd de imitação.
- Carga pela internet e por horas seguidas. Os números publicados são de uma máquina só.

**Limites conhecidos**
- No Render Free o reino dorme sem jogadores: nenhum aviso de ataque nesse período, e a primeira entrada espera cerca de um minuto. Cópia de segurança só à mão.
- Reino sem ninguém por meses demora mais para acordar, porque o tempo parado é calculado na volta. Sete dias sem uso também podem pausar o projeto gratuito do Supabase; aí é preciso reativá-lo no painel.
- Cada reino comporta 600 posições já usadas, contando rivais e cidades abandonadas: vaga de conta excluída não é reaproveitada. Reino cheio pede outro reino, com outro processo.
- Acima de cerca de 200 contas em ação ao mesmo tempo, um núcleo não basta e a espera cresce.
- O plano gratuito do Supabase tem 500 MB e pausa projetos parados. Fotos e conversas são podadas, mas o tamanho deve ser acompanhado.
- Excluir a conta deixa a cidade no mapa, abandonada e sem nome.
- Não há migração da campanha do aparelho para o reino, por decisão.
- A Oracle pode recolher máquina gratuita ociosa. Manter cópia fora dela.

## 0.75.0 · Ordem de trabalho

1. Assinar com o certificado oficial em ambiente autorizado. Medir a atualização sobre uma partida preservada, gestos de 15 minutos, memória, bateria e temperatura no POCO X6 Pro e num aparelho de entrada. O arraste do reino é o maior gargalo medido em Chromium.
2. Investigar o pico do minuto 60, o valor futuro das cargas guardadas, aceleradores sem uso, o intervalo para recompor tropas e o benefício do mercado em contas relacionadas. Os números anuais são de automação. Testar novas escolhas após os dezoito marcos.
3. Migrar o cliente para a projeção regional e medir mais identidades independentes. Tratar a fila de escrita, recuperação de acesso, política de moderação e cópias externas. Não publicar este laboratório.
4. Concluir estágios de pontes e bairros, poses direcionais dos chefes, formações por objetivo, clareza do HUD, talentos, fortalezas e temporadas. Ver [auditoria e critérios por etapa](0.75.0/AUDITORIA.md).

Os apontamentos abaixo são históricos. A avaliação atual prevalece.

**Entrega da 0.74.0**
- Aparelho real: conferir no POCO X6 Pro as cores na abertura, o portão, os menus novos e o consumo de memória. Tudo foi medido em Chromium.
- APK oficial: só onde está a chave `048df817…430b`. O pacote de teste usa outra chave e não atualiza a instalação; exportar a partida antes.
- Resolvido na 0.75.0 o trânsito das marchas pelo portão. Conferir o cruzamento com caravanas civis no aparelho.
- Na fortaleza abandonada (castelo 1 a 3) só a fogueira acende; os braseiros entram com os primeiros reparos (`ETAPAS_CIDADE`).

## 0.73.0 em validação

- Testar no Android real após exportar o save. O APK de teste tem outra assinatura. A chave oficial permanece externa.
- Cobrir o restante da direção de arte, especialmente títulos, fundos, retratos, medalhas e diferenças entre animações imperiais e lendárias. Manter os IDs de propriedade.
- Aumentar a variedade de turnos, treino em duplas, montaria e rotinas de trabalhadores. Ainda não há todos os estados e poses solicitados.
- Ampliar o laboratório com simulação de confrontos e progressão, edição de produção, feridos e concessão individual de cosméticos em ambiente de teste. Não alterar a autorização das rotas públicas.
- Repetir a economia com múltiplas sementes, PVP humano, perdas e perfis reais. Validar fontes de consumo depois do castelo 40. Faltam a revisão de todos os requisitos fora dos edifícios, dos atalhos do tutorial e os testes prolongados de consumo de memória e gestos no aparelho.

**Entrega da 0.72.0**
- Confirmar no POCO X6 Pro a instalação sobre o jogo, o save real, o uso de memória e os gestos. Emulamos telas no navegador.
- Continuar a revisão editorial dos menus secundários. Dicas genéricas ainda usam o rótulo do controle quando faltam metadados de efeito ou origem. As ilustrações existentes de poções, escudos e teleportes foram mantidas.
- Medir o impacto da terceira vitória com Fartura sobre tropas com pouca carga. Ver TESTES_0.72.0.md.

**Entrega da 0.71.0**
- APKs de teste da 0.69.0 e da 0.70.0 têm outro certificado; o oficial não instala por cima deles (`BUILD.md`, "Assinatura").

**Sem validação**
- Aparelho Android real (POCO X6 Pro): desempenho, memória, gestos e atualização sobre a versão instalada. Tudo foi medido em Chromium.
- O workflow do GitHub monta o jogo, mas não assina: faltam os segredos da chave (`BUILD.md`).
- `build.sh` (com ImageMagick) não foi executado no Windows; aqui a montagem usa `build-win.cjs`.

**Problemas conhecidos**
- Memória cerca de 50–80 MB acima da 0.59.0 (arte e efeitos novos).
- A estátua do Rei Fundador é um busto feito do retrato do governador (assentado no pedestal na 0.71.0).
- Madeira e comida ainda sobram no fim de jogo; a troca do Mercado (0.66.0) dá destino a uma parte, com limite por dia. Pedra e ferro seguem sendo o freio do castelo 24 em diante.
- Rivais simulados não cobrem capital, diplomacia e ataque conjunto nas simulações longas.
- Relógio e partida são do aparelho: no modo local o jogador pode alterá-los.

**Identidade e início (0.63.0)**
- Perfil é local: não há conta, autenticação nem verificação de idade. A faixa de idade é declarada e só limita a descrição pública.
- Denúncia, bloqueio, silêncio e retirada de mensagem existem no servidor local (0.68.0). Falta gente para moderar e um serviço publicado; no aparelho sozinho os outros reinos são do jogo e não conversam.
- O pacote de boas-vindas não inclui Moeda Real.
- `time-test.js` ("salto lento") exige 4 s por salto e oscila nesta máquina: o salto de dez anos leva de 3,6 a 4,7 s. A 0.67.0 também oscilou. Um mês fora custa de 1,1 a 1,7 s de cálculo na volta; reduzir isso pede mudar o passo da simulação.

**Polimento visual e VIP (0.64.0)**
- 60 quadros/s não foram demonstrados: no Chromium sem placa de vídeo e com freio de 4× o arraste fica perto de 40. Falta medir no aparelho.
- Cena parada: 25 a 29 quadros/s nessa mesma condição, contra 28 a 30 na 0.63.0, por causa dos efeitos novos. O modo automático recua sozinho.
- Vibração, sons e áreas seguras (recorte da câmera) só foram exercitados em navegador.
- Pessoas que passam podem cobrir por instantes a placa de nível, como até a 0.62.0.
- Arte antiga das construções segue no repositório, fora do pacote (`ARQUIVOS.md`).

**Reconstrução do reino (0.65.0)**
- Os sons foram conferidos por medida e por decodificação no navegador; ninguém os ouviu num aparelho.
- A disputa de pontos é contra os rivais do jogo. No servidor local a chegada, a ocupação e a volta passam pelas mesmas funções, mas não há serviço online nem jogadores reais.
- As etapas da cidade mudam em quatro aparências, não a cada nível; entre elas mudam as construções, o salão e a decoração. No mapa do reino muda o castelo, não o terreno em volta.
- O toque longo, a vibração e o áudio só foram exercitados em Chromium.
- O tutorial com toques automáticos passou de 1 para 2 minutos, por causa da permanência no bosque.

**Auditoria e progressão (0.66.0)**
- Os números de progressão vêm de jogadores simulados (`ferramentas/progressao.js`), não de pessoas. Hábitos, erros e abandono reais podem mudar o ritmo.
- O simulador não usa caravanas, reunião de guerra, capital nem disputa de território; quem usa tende a avançar um pouco mais rápido.
- A agenda aceita só melhorias, porque uma construção nova precisa de um lote na hora.
- Conselhos com identificador desconhecido no save invalidam a narrativa, que então é recuperada da cópia; não acontece com saves feitos pelo jogo.

**Caçadas, vigor e castelos (0.67.0)**
- O ícone novo do aplicativo foi conferido só pelas ferramentas do Android; ninguém o viu num aparelho.
- O HTML cresceu 18% (36,1 para 42,7 MB), quase tudo arte e som novos. A memória medida subiu de 3% a 5%.

**Mundo vivo, províncias e chat (0.68.0)**
- **Aparelho real:** as animações foram vistas e medidas só em Chromium. Se o aparelho atrasar, o modo automático reduz bichos, tropas e efeitos sozinho; Ajustes permite fixar a qualidade ou reduzir movimento.
- **Tamanho:** o HTML passou de 42,7 para 55,9 MB, quase tudo folhas de animação (criaturas, unidades, covis, panos e fogo).
- **Criaturas em um ângulo:** as oito foram articuladas sobre a pintura original, vistas de um lado e espelhadas para o outro. Não têm costas; quando sobem o mapa, seguem de perfil. Tropas e carroças têm oito direções.
- Quem luta com criatura é desenhado em grupo pequeno: a contagem é proporcional, não um boneco por soldado.
- As dez províncias diferem em terreno, cor, vegetação, sede, marco e nome dos lugares; não há bônus por província (não foi pedido) nem construção exclusiva.
- **Mortes de guerra:** quase todas vêm de ataque a cidade e reunião, não de caçada. O custo desse tipo de guerra não foi alterado; decidir se deve cair é escolha de projeto (`BALANCEAMENTO.md`).
- **Chat e perfil social** funcionam de verdade só entre contas do servidor local. No aparelho sozinho, curtir, pedir amizade e enviar mensagem aparecem desligados, com a razão escrita.
- O filtro de palavras é uma lista curta em português; ofensa disfarçada passa e depende de denúncia.

**Mundo, estratégia, Academia e social (0.69.0)**
- **Aparelho real:** a câmera, os toques e o desempenho foram medidos só em Chromium, com o processador freado. Falta confirmar no POCO X6 Pro.
- Os números da Academia, da distribuição de inimigos e da lotação do reino são estimativas próprias, conferidas com jogadores simulados, não com pessoas.
- A lotação (perto de 370 cidades) é conta de espaço, pontos e criaturas. O servidor local continua com os mesmos limites de antes.
- Castelo de 13 a 18 com exército pequeno ainda encontra de 10% a 15% de criaturas fora de alcance por perto; há sempre pelo menos catorze que dá para vencer a até 20 casas.
- Marcha contra outro reino não muda de destino, por decisão de regra: a Torre de vigia do alvo perderia o aviso.
- Em partida antiga, conquista comprovada pelo estado aparece sem data quando o registro não a guardava.
- A memória do jogo no mapa segue perto da 0.68.0; caiu a que ficava presa ao voltar para a cidade.

**Imersão, cidade viva, som e VIP (0.70.0)**
- **Som:** conferido por medida (pico, repetição, vozes, laços, memória, segundo plano), não de ouvido: este ambiente não tem saída de áudio. Timbre, volume relativo e cansaço pedem uma pessoa com o aparelho.
- **Aparelho real:** pátio, comandante, profundidade no mapa e gestos foram vistos e medidos só em Chromium.
- Muita gente atrás de construções ao mesmo tempo passa do teto de recortes do mapa (10, 16 ou 32 por quadro, conforme a qualidade); a partir daí a figura excedente aparece por cima, como antes.
- Coluna de cerco é lenta: abaixo de 45% da cadência natural o pé escorrega até 20%, para o passo não virar câmera lenta.
- O pátio mostra no máximo 58 figuras e um engenho; acima de 27 mil soldados o número fica igual e o painel diz a conta.
- O GRÁTIS menor do VIP 1 (de 5 para 2 min, como pedido) rende menos ações por visita: jogadores simulados vencem de 9% a 20% menos caçadas. Castelo e poder não atrasam (`BALANCEAMENTO.md`).

**Multiplayer** (detalhes em `ARQUITETURA_MMO.md`)
- O caminho compartilhado ainda copia o mundo. Onze ordens privadas e intervalos sem vencimentos já usam cópia parcial. A capacidade atual está em [SERVIDOR](0.75.0/SERVIDOR.md). Falta processar por entidade.
- Faltam contas e autenticação, TLS, divisão por regiões e capital de temporada. Capacidade para milhares de jogadores não foi demonstrada.

**Repositório**
- O histórico já soma centenas de MB porque o HTML (~30 MB) é versionado a cada versão. Avaliar Git LFS ou deixar de versioná-lo;
  hoje ele é necessário para o build no Windows sem ImageMagick.
- O repositório é público: código e arte ficam visíveis a qualquer pessoa.
- As melhorias visuais da linha 0.32.1–0.32.4 não foram fundidas: a cidade foi refeita na 0.59.0 e elas perderam o alvo. Os arquivos
  dessa linha estão no histórico do Git e, os que só existiam nela, em `legado/0.32`.

**Busca, vozes, Moeda Real e Loja Real (0.71.0)**
- **Pagamentos reais desligados.** Faltam servidor publicado, provedor oficial, credenciais, contas verificadas, consentimento de responsável, termos, nota fiscal e revisão jurídica (`LOJA_REAL.md`). O fluxo só rodou em ensaio, no
  servidor local, sem cobrança.
- **Preço mínimo da plataforma e texto da lei não foram conferidos na fonte:** as páginas da Google e do Planalto não abrem neste ambiente. Confirmar antes de publicar preço, sobretudo os R$ 2,60 do Pacote Madeira.
- **Partida só do aparelho:** relógio e arquivo são do jogador; quem os altera altera o próprio saldo. Por isso carteira local nunca vale como produção.
- Idade é declarada, não verificada; quem não a informou consegue seguir no ensaio.
- **Moeda sobrando:** quem compra todo o limite todo mês junta mais moeda do que há para gastar em cerca de três meses, porque as cotas seguram o que dá avanço. A tela avisa antes da compra.
- Preços, cotas e ganhos são estimativas próprias, conferidas com jogadores simulados, não com pessoas.
- Os balões dos moradores foram lidos por amostra; ninguém leu as mais de 28 mil falas distintas uma a uma.
- A tropa do perfil casual que compra tudo variou de +8% a +53% sobre o gratuito nas simulações: vigiar com jogadores reais (`BALANCEAMENTO.md`).
- As aparências foram vistas e medidas só em Chromium.
