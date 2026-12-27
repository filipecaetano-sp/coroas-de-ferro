# Continuidade da 0.73.0 em desenvolvimento
Base 375e9c4. Etapa 1. O motor compartilhado exige confirmação da perda exata, limita o lote pelo ganho e mantém o teto antigo só para leitura de excedentes. Conferidos bloqueios de carga, reparos, cura, bônus, tropas e baús.

Etapa 2. Academia no castelo 5 antes da exigência do 7, Ferraria no 6 e Salão no 12 após Embaixada no 8. Substituição gradual de até 10% da pedra por madeira e comida após o nível 16. Simulação anual em ferramentas/ano.sh.

Etapa 3. Tabela dos 40 níveis, grade adaptativa e 27 artes substituídas. Conferência das ilustrações e das telas em Chromium. Os seis pacotes da versão anterior foram mantidos.

Etapa 4. Movimento das rondas e criaturas, rastros, clima e quatro perfis gráficos mais Automático. Laboratório de desenvolvimento com vigor, visualização dos 40 níveis, indicadores e controle de clima. Teste de concorrência via HTTP aprovado, assim como o teste reinado-ui-test.py.

## Etapa 5. Verificações

- O motor passou em 36 suítes CJS e 78 JS. Os casos de vigor cobrem 100, excedente de 200, perda de 40, comando desatualizado, uso em lote e cota diária. O catálogo exerceu 58 itens e recusou nove materiais ou troféus de uso indireto.
- As 37 partidas de compatibilidade passaram. Registro, tutorial, interrupção, retorno, telas e opção de pular passaram em inicio-test.py.
- No laboratório HTTP, lab/admin-test.py simulou três envios concorrentes de um tônico de 25 com 93 de vigor, dois com o mesmo identificador. O estoque caiu em um e o vigor chegou a 100. A segunda conta não obteve privilégio administrativo. Pagamentos reais desligados.
- Em 393×851, 320×640 e 1280×800, refinamento-ui-test.py validou mapa, consulta por toque ou F1, seleção, Loja Real e retorno à marcha. Também passaram os roteiros de vigor, loja, mundo vivo e reinado. A fixture do inventário cheio usa modifyItem para registrar corretamente o acelerador de 30 segundos.
- loja-atlas-test.py verificou as 204 referências dos 103 produtos, 83 cosméticos, seis pacotes e 12 categorias. Foram carregadas [115 imagens diferentes](atlas.webp). O recorte dos três conjuntos originais substituiu nove artes de símbolos, cargas e ofertas, nove de estandartes, monumentos e chegadas e nove de fogo, portões e estrela.
- O Actions montou o [mesmo HTML](https://github.com/filipecaetano-sp/coroas-de-ferro/commit/af3690b37afca59070e0c4d497b7c3be24dac93f) incluído no APK. Conferidos manifesto, DEX, ZIP, alinhamento, conteúdo, certificado e assinatura v2. SHA-256 do APK de teste `d13d716bf9bd3b15c7443975e3d57c8b8303013505104de6344bdb2816ff9da2`.

## Capturas em Chromium

| Cidade anterior | Cidade em Alto | Mapa anterior | Chuva |
| --- | --- | --- | --- |
| ![](antes-0.webp) | ![](cidade-high.webp) | ![](antes-1.webp) | ![](chuva.webp) |
| Inventário | Confirmação | Cheio | Laboratório |
| ![](mochila.webp) | ![](confirmacao.webp) | ![](cheio.webp) | ![](laboratorio.webp) |
| Loja | Suprimentos | Ofertas | Estandartes |
| ![](loja.webp) | ![](suprimentos.webp) | ![](ofertas.webp) | ![](estandartes.webp) |

[Plano do castelo](plano.webp) · [Estética do castelo](castelo.webp)

## Desempenho

Chromium headless, 393×851, escala 1, conta de teste de nível 9, qualidade automática. Duas passagens intercaladas por versão em ordem ABBA, com outras tarefas no ambiente. Contagem de quadros da cidade e da camada dinâmica do mapa em janelas de 3,5 s. Para cada menu, mediana de nove aberturas até cálculo do layout. A tabela mostra a média dos dois resultados.

| Medida | 0.72.0 | 0.73.0 |
| --- | ---: | ---: |
| Cidade parada, FPS | 29,95 | 30,00 |
| Mapa parado, FPS | 30,00 | 30,00 |
| Inventário, ms | 1,75 | 1,70 |
| Loja, ms | 1,90 | 1,75 |
| Heap JS informado, MiB | 169 | 169 |
| HTML em bytes | 63.837.847 | 63.895.488 |

As diferenças de milissegundos são pequenas para concluir ganho de velocidade. Não são medidas do POCO X6 Pro. O heap não inclui toda a memória gráfica.

## Referências de progressão

Os guias comunitários de [Clash of Kings](https://boostroom.com/blog/clash-of-kings-castle-upgrade-guide-buildings-power-and-progression-tips), [King of Avalon](https://www.gamesguideinfo.com/king-of-avalon/building/120000101-University), [Rise of Kingdoms](https://heaven-guardian.com/rise-of-kingdoms-troop-capacity-march-queue-guide/) e [Lords Mobile](https://br1greenhouse.github.io/SentinelGameAcademy/games/lords-mobile/07-ricerca.html?lang=en) serviram de referência qualitativa para dependências de edifícios, capacidade de marchas e especialização de pesquisa. Os níveis escolhidos seguem os pré-requisitos do próprio motor. Os guias não comprovam retenção nem preços ou tempos oficiais.
