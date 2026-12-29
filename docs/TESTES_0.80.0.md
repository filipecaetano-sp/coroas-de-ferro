# Interface de Coroas de Ferro 0.80.0

Base `6d5779b` da 0.79.0. Android 87. O [sistema visual](IDENTIDADE_VISUAL.md) reúne as variáveis, os componentes e as convenções de navegação.

## Comparação no Chromium

Capturas com área útil de 393 × 850 px, castelo 14, governante 11 e tarefas em curso. A produção e os relógios continuam durante a captura. Cada tela usa uma partida local de teste.

| Tela | 0.79.0 | 0.80.0 |
|---|---|---|
| Cidade | ![Cidade anterior](0.80.0/antes-cidade.webp) | ![Cidade](0.80.0/cidade.webp) |
| Armazém | ![Armazém anterior](0.80.0/antes-armazem.webp) | ![Armazém](0.80.0/armazem.webp) |
| Ajustes | ![Ajustes anteriores](0.80.0/antes-ajustes.webp) | ![Ajustes](0.80.0/ajustes.webp) |
| Evolução | ![Evolução anterior](0.80.0/antes-evolucao.webp) | ![Evolução](0.80.0/evolucao.webp) |

O painel anterior deixava 748 px visíveis. O atual ocupa 850 px. No Armazém o conteúdo passou de 1.365 para 850 px com os detalhes fechados. A proteção e o excedente ficam no limite de cada recurso. O teste toca a primeira expansão e confirma que a escolha resiste à atualização. Ajustes passou de 1.950 para 1.711 px. Na evolução com recompensa disponível, a altura foi de 1.348 para 923 px.

### Outras telas

| Exploração e cidade | Governante e bens | Reino e atividades |
|---|---|---|
| [Mapa](0.80.0/mapa.webp) | [Perfil](0.80.0/perfil.webp) | [Embaixada](0.80.0/embaixada.webp) |
| [Construções](0.80.0/construcoes.webp) | [Inventário](0.80.0/inventario.webp) | [Aliança](0.80.0/alianca.webp) |
| [Melhoria](0.80.0/melhoria.webp) | [VIP](0.80.0/vip.webp) | [Marchas](0.80.0/marchas.webp) |
| [Academia](0.80.0/academia.webp) | [Loja](0.80.0/loja.webp) | [Eventos](0.80.0/eventos.webp) |
| [Entrada](0.80.0/entrada.webp) | [Cadastro](0.80.0/cadastro.webp) | [Confirmação](0.80.0/confirmacao.webp) |

## Correções encontradas na revisão

- Em telas pequenas as quantidades do Armazém podiam ultrapassar a largura da ficha. As duas colunas agora admitem quebra de linha.
- Os atalhos de Sir Aldric e o seletor do Inventário receberam áreas de toque de 44 px. Abaixo de 366 px o Inventário distribui as categorias em mais de uma linha.
- A [recompensa](0.80.0/recompensa.webp) suspende a interação com o menu subjacente. O jogador volta à mesma posição depois de fechar o recibo. A barra de custos tem espaço próprio na ficha de construção do [Quartel](0.80.0/quartel.webp) e dos outros prédios. O corpo rola entre a barra e o título.
- A Central usa o mesmo interruptor dos Ajustes. A versão informada nas sessões online acompanha o código Android.

## Cobertura

- `interface-test.py` usa toque e teclado. Verifica quatro coletas e a ação coletiva, abertura e retorno da economia, interruptor de áudio, rotação, pausa e retomada da cena, confirmação, login, criação de conta, recuperação e escolha do governante. Defina `CAPTURAS` para gravar as telas em PNG.
- `ui-audit.py` abre menus, categorias, marchas, caçadas e as fichas de construção. Agora a ausência de uma função ou de seu painel reprova o roteiro. `nearby()` apenas consulta coordenadas e saiu da lista de janelas. A varredura preliminar com movimento reduzido encontrou e permitiu corrigir excesso de largura no cabeçalho de Eventos e nos valores da melhoria do Armazém. Na repetição, 462 aberturas sem falhas em 320 × 568, 393 × 850 e 860 × 412.
- `assets-audit.py` consulta a lista de arquivos do build. Na distribuição versionada, das 1.116 texturas da versão anterior, saíram 14 ornamentos. As outras 1.102 mantiveram os mesmos dados. `pacote-test.cjs` verifica a recomposição e rejeita catálogos incompletos ou misturados.
- `progression-ui-test.cjs` exercita a grade real de recompensas. `expansion-art-test.cjs` confere também a correspondência da versão Android, do cliente online e dos pacotes.
- `android/teste/testar.sh` passou em Robolectric, Android 14. Não houve teste em POCO X6 Pro físico. Dimensões do navegador não reproduzem a GPU, o teclado do fabricante e a temperatura do aparelho.

## Resultados da bateria

- A auditoria com animações completou 924 aberturas, 154 por resolução, sem erro em 320 × 568, 360 × 740, 393 × 851, 412 × 860, 860 × 412 e 1366 × 768. O roteiro por toque encontrou problemas adicionais de tamanho de alvo e de sobreposição no treino. Após as correções, passaram as seis partes de `inicio-test.py`, inclusive tutorial contínuo e retomada em 360 × 640.
- `leak-test.py` completou 1.240 telas sem indício de vazamento. `cidade-test.py` verificou 84 toques, câmera, treino e aparências do castelo de 1 a 40. `polimento-test.py quadro` indicou desvio no arraste em execução concorrente. As cinco verificações de quadro passaram ao repetir isoladamente, sem mudar tolerâncias.
- Motor e testes Node da raiz tiveram 41 êxitos em CJS e 83 em JS. `time-test.js` ultrapassou o teto de 4 s ao simular o salto de um ano, inclusive na repetição isolada. O teste e o motor têm os mesmos bytes que em `6d5779b`. O limite foi mantido e esse resultado continua em aberto.
- A suíte foi retomada em partes após a interrupção do ambiente. Os 28 roteiros do navegador passaram, considerando as repetições dos casos afetados. No ciclo concorrente houve falhas de tempo e de animação em Reino, Caçadas e Mundo vivo. Passaram separadamente `reino-test.py mesa`, `reino-test.py etapas`, `cacadas-ui-test.py cacar`, `cacadas-ui-test.py castelos` e `mundo-vivo-test.py folhas`. O último conferiu 127 ações de tropa, 4.368 quadros e 48 ações de criatura.
- A verificação final de prédios cobriu os estados de obra em 393 × 851 e 360 × 640. A repetição rápida de 462 aberturas após separar a barra de custos também passou. O percurso integrado confirmou cadastro, cerimônia, hospital, treino, cura, VIP, trocas, coleta, marcha, pátio, conselhos e persistência após reinício. O chat passou em campanha e com duas contas.
- As 41 partidas antigas em `ferramentas/fixtures` abriram e avançaram um dia sem falha de validação. Passaram os nove testes do laboratório, inclusive multiplayer com reinício e repetição de comandos.
- Os 15 roteiros do reino online passaram em ambiente de ensaio local, com PostgreSQL 17 e GoTrue. Incluem as sete áreas administrativas, recusa de acesso a jogadores comuns, persistência do progresso em dois clientes, autenticação, recuperação de senha, atualização de cliente, perda e recuperação de rede e separação entre campanha e reino. O teste de entrada foi repetido após um tempo limite na navegação durante a primeira execução concorrente. Nenhum teste usou contas de produção.

## Desempenho em Chromium

Uma rodada por versão na mesma máquina, 393 × 850 px, escala 2,75, qualidade média e sem desaceleração artificial. Foram usados os HTMLs autônomos e `ferramentas/desempenho.py 1`, primeiro na cidade e depois com `MAPA=1`. Valores em quadros por segundo.

| Cena | Versão | Parada | Arraste | Zoom |
|---|---|---:|---:|---:|
| Cidade | 0.79.0 | 27,5 | 53,3 | 54,9 |
| Cidade | 0.80.0 | 29,4 | 57,3 | 55,8 |
| Mapa | 0.79.0 | 29,0 | 50,8 | 51,6 |
| Mapa | 0.80.0 | 29,5 | 49,5 | 53,7 |

O arraste do mapa ficou 1,3 FPS abaixo da referência nesta rodada. A memória de todos os processos depois de 16 idas e voltas foi de 965 MB na base e 957 MB na versão nova. Esses números são amostras de laboratório e variam com a carga da máquina.

A Central foi medida com `node servidor/testes/central-desempenho.cjs 6`, em duas ordens. Em ambas, a cidade coberta não desenhou nenhum quadro. A tela de diagnóstico parada teve queda nas duas medições e deve ser conferida no aparelho. A vantagem durante as trocas variou com a ordem.

| Ensaio | 0.79.0 | 0.80.0 |
|---|---:|---:|
| Dez trocas de aba, base primeiro | 41,4 FPS | 47,1 FPS |
| Dez trocas de aba, nova primeiro | 45,5 FPS | 42,0 FPS |
| Diagnóstico parado, base primeiro | 55,4 FPS | 50,7 FPS |
| Diagnóstico parado, nova primeiro | 59,5 FPS | 57,2 FPS |

## Correção local posterior à 0.80.0 · digitação no chat

Na base `7e6d773`, cada mensagem com moldura animada recebia um canvas, inclusive fora da área visível. As mudanças de altura da WebView podiam repintar a cidade a cada etapa da abertura do teclado. O histórico também era reconstruído ao receber mensagens ou fotos.

A correção mantém as molduras do histórico estáticas e preserva as linhas intactas. No toque e no Android, o campo em foco suspende o desenho do cenário e os brilhos. A partida e a rede continuam. A cena retoma 250 ms após a perda de foco, usando as dimensões finais.

`python3 chat-desempenho.py` simula 50 mensagens com moldura imperial, teclado em dez etapas e digitação de “teste”. Verifica também troca da moldura de uma mensagem, reaproveitamento das demais linhas, rascunho e retomada do desenho. Para comparar, passe os dois HTMLs autônomos em ordem como argumentos.

No Chromium com toque simulado em 393 × 850 e escala 2,75, a comparação dos HTMLs autônomos registrou 44 e 58 FPS da interface, com intervalo máximo de 133 e 50 ms. Repinturas da cidade durante o ensaio passaram de nove para zero e os canvas de brilho no histórico de 50 para zero. Os testes de chat local e com duas contas, de interface e de prestígio passaram. A queda a 1–3 FPS não foi reproduzida nesta máquina. Falta conferir no POCO X6 Pro físico.
