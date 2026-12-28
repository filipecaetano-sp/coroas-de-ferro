# 0.75.0 · Legado do reino

Etapa jogável de 28/12/2026. Referência `c5be7d79e2566a9bcc86e504fbd8d16b832c06f9`, Android 78, regras `2026-12-30.5`. O número das regras dá sequência à revisão .4 da base. [Auditoria por sistema e roteiro das próximas entregas](0.75.0/AUDITORIA.md).

## O que experimentar

- Na cidade, conferir no painel de cada material quanto ainda cabe, quanto está protegido e onde gastar o excedente. Abrir pacotes com pouco espaço. A tentativa recusada deve conservar o item.
- No castelo 40, abrir **Legado do reino** pelo castelo, pelo governante ou pelas missões. Comparar a carga extra com o tempo de cura e o de pesquisa. Confirmar uma obra, voltar à cidade e reabrir a partida. Uma escolha dura sete dias. Há seis marcos por projeto.
- Alternar entre reino e cidade durante uma missão. Conferir o portão, os trabalhadores e as marcas nos campos ocupados. Mandar pelo menos 40% de arqueiros com **Chuva de flechas** e conferir o relatório avançado.
- No [laboratório local](0.75.0/SERVIDOR.md), testar o mutirão com três governantes elegíveis. O ganho se restringe aos participantes. A campanha individual não simula as três assinaturas com rivais.

| Região de coleta na 0.74 | Mesma região na 0.75 |
|---|---|
| ![Reino antes](0.75.0/mapa-074.webp) | ![Reino depois](0.75.0/mapa-075.webp) |

| Câmara do Legado | Confirmação da obra | Entrada do laboratório |
|---|---|---|
| ![Escolher](0.75.0/legado.webp) | ![Confirmar](0.75.0/investimento.webp) | ![Conta](0.75.0/cadastro.webp) |

[Gravação em Chromium, 18,92 s](0.75.0/legado.mp4). Imagens obtidas durante o desenvolvimento. Os ensaios usam perfis sintéticos e, para níveis avançados, estados preparados.

## Economia

[Primeiras horas](0.75.0/INICIO.md) · [Balanço de dois anos, por semente, perfil e nível de castelo](0.75.0/ECONOMIA.md) · [Matriz de combate](0.75.0/COMBATE.md) · [Vigor, viagens e formações](0.75.0/RITMO.md)

Medianas de três sementes. Saldo disponível dos quatro materiais, sem inventário e sem reserva.

| Ensaio | 0.74 | 0.75 | Observação |
|---|---:|---:|---|
| Guia · 15 min | 46.087 | 10.932 | Castelo 6 e 5, respectivamente |
| Guia · 60 min | 48.631 | 53.596 | Pico a investigar. A rota nova chegou ao castelo 8 e resgatou mais etapas |
| Guia · 180 min | 102.837 | 41.823 | Castelo 9 em ambas |
| Ativo · 1 dia | 178.240 | 105.145 | Rotina longa |
| Ativo · 90 dias | 23.971.661 | 25.441.712 | A queda de saldo não é uniforme |
| Ativo · 365 dias | 843.044.672 | 76.979.635 | −90,9%. Sem investir, a nova versão ficou em 153.964.470 |
| Ativo · 730 dias | 5.404.564.260 | 165.924.865 | −96,9%. Sem investir, 485.254.881 |

O ensaio curto executou 36 sessões independentes, com registro, guia seguido ou pulado e comandos de 20 a 120 segundos após o guia. O ensaio longo manteve o roteiro de comparação com visitas e decisões de seis em seis minutos, sem reproduzir o registro e os toques do guia. As curvas não são continuação uma da outra. Os 30 ensaios longos incluem 18 na 0.75, nove na base e três sem financiar projetos. Os marcos são os dias 1, 7, 30, 60, 90, 180, 365 e 730.

A referência de 855 milhões veio do estudo anterior. O controle reexecutado aqui usa o motor da 0.74. A mediana de conclusão do castelo 40 foi de 261 dias no ativo, 369 no casual e 415 no retorno. A conta que parou no dia 7 permaneceu no 15. Não é previsão de retenção.

Aos 730 dias o ativo ainda possui 50.555.160 em itens de valor fixo, 110 horas em carregamentos e 1.614,9 horas de aceleração. A cota de abertura reduz a conversão imediata. O inventário continua sendo reserva de longo prazo. No perfil com compras simuladas essa exposição já chega a 234.932.719 em pacotes no primeiro ano. Pagamentos continuam desligados.

## Validação

| Ambiente | Cobertura e resultado |
|---|---|
| Node 24 · montagem limpa | 39 testes CJS e 80 JS passaram. Incluem regras, arte, partições, relógio, eventos, conservação, combate, migração, integração, pacotes e permissões. Execução por arquivo com quatro processos e o salto de tempo isolado |
| Partidas antigas | 39 amostras na rotina de compatibilidade, inclusive uma da versão de referência. A verificação inclui avanço de 24 horas |
| Chromium · interface | 154 aberturas em cada um dos tamanhos 320×568, 360×740, 393×851, 412×860, 860×412 e 1366×768. Foram 924 verificações, sem problemas ou erros registrados |
| Chromium · jornadas | Registro, tutorial, retomada, pulo, retorno, loja, VIP, itens, coleta, batedor, caça, chat local e servidor, guerra, reconstrução, posicionamento, zoom, recuperação e recarga. O percurso do Legado validou confirmação e persistência em três resoluções |
| Servidor de referência | Nove rotinas, incluindo 35 cenários HTTP, contas, chat, loja de ensaio, perfis, moderação, reconexão e concorrência. Conferidos também convite concorrente, troca de sessão, saída, permissões, consulta regional e recuperação da cópia |
| Carga sintética | 2, 6, 13, 50, 100 e 250 conexões em até 13 vagas de teste. Zero falhas HTTP no ensaio. O p95 passou de 44,8 ms com 100 para 1.490,7 ms com 250. A fila atingiu 114 pedidos. [Detalhes e recusas de regra](0.75.0/SERVIDOR.md) |
| Arte | [1.113 texturas decodificadas](0.75.0/ARTE.md). Os quatro entrepostos de 224×224 não têm pixels opacos na borda. A revisão artística individual de todos os quadros continua pendente |
| Distribuição | Reconstrução a partir dos arquivos versionados, sem cache de montagem. Mesmos bytes do motor, da página e do arquivo autônomo. Entrada do empacotador Android comparada ao HTML de distribuição. [Somas e instruções](BUILD.md) |
| Android | Sem assinatura, sem instalação, sem emulador, sem medição no POCO X6 Pro ou em aparelho de entrada. Não houve criação de chave, exposição de serviço ou cobrança |

### Falhas encontradas e verificações repetidas

O teste de cena precisava de uma superfície de Canvas para desenhar o solo novo. A bancada passou a oferecer essa superfície. O salto de dez anos excedeu o orçamento de tempo com simulações concorrentes e passou isolado com o mesmo limite. A viagem do batedor detectou dois saltos de desenho, inclusive em uma rodada isolada. O desenho agora usa a hora de composição da camada e suaviza pequenas diferenças de sincronização. A simulação e a hora de chegada não mudaram. Quatro viagens completas passaram após a correção, incluindo uma com a camada estática final. As suítes de navegador foram executadas por grupos ao longo da etapa. Após a última alteração da camada, foram repetidos o mapa, o gesto de câmera, o mundo vivo, a memória, a entrada e o Legado. O número de aberturas não equivale a 924 telas distintas.

## Desempenho observado

Chromium headless, 393×850, densidade 2,75, qualidade média, castelo 25. Freio de CPU de 4× na janela de desenho. Uma passagem por versão, mesma máquina. Abertura e memória são sensíveis à coleta do navegador. O ensaio não serve para inferir FPS no aparelho ou provar pequenas diferenças.

| Cena e métrica | 0.74 | 0.75 |
|---|---:|---:|
| Cidade · abertura da partida preparada | 1,30 s | 1,57 s |
| Cidade · memória do processo após coleta | 519 MiB | 516 MiB |
| Cidade · FPS em repouso / arraste / zoom | 29,5 / 53,9 / 54,9 | 28,5 / 52,6 / 51,3 |
| Mapa · FPS em repouso / arraste / zoom | 29,1 / 18,3 / 32,8 | 29,0 / 18,9 / 32,4 |
| Mapa · p95 do intervalo no arraste | 159 ms | 119 ms |
| Mapa · memória da página na entrada / 8 / 16 idas e voltas | 683 / 704 / 706 MiB | 674 / 698 / 700 MiB |
| Mapa · todos os processos observados após 16 voltas | 958 MiB | 951 MiB |

O mapa evita uma cópia de até 3,6 milhões de pixels por repintura de terreno. A segunda metade das trocas elevou a memória da página em 2 MiB. Uma janela tão curta não exclui vazamento. A abertura ficou mais lenta nesta passagem, o zoom da cidade perdeu quadros e o arraste no reino continua longe da meta. O próximo ensaio deve alternar as versões várias vezes e observar aquecimento e consumo em aparelho. Antes de adotar WebGL, medir repinturas, recortes de profundidade e a decodificação em WebView com aceleração.

Reprodução com o HTML autônomo de cada versão.

```sh
node build-win.cjs
bash ferramentas/testar.sh motor
bash ferramentas/testar.sh saves
bash ferramentas/testar.sh servidor
bash ferramentas/testar.sh navegador
git show c5be7d79e2566a9bcc86e504fbd8d16b832c06f9:Coroas-de-Ferro.html > /tmp/074.html
QUALIDADE=medium MAPA=1 python3 ferramentas/desempenho.py 4 /tmp/074.html out/Coroas-de-Ferro.html
QUALIDADE=medium python3 ferramentas/desempenho.py 4 /tmp/074.html out/Coroas-de-Ferro.html
```
