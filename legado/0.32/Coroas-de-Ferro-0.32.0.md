# Coroas de Ferro 0.32.0 — Vale fortificado e Farol
21/12/2026

## Conceito

A fortaleza inteira existe desde o começo. O jogador explora e libera distritos dentro de um recinto amuralhado de contorno irregular, com 22 pontos de mudança de direção. O ambiente externo é um vale natural contínuo; a névoa não cobre o exterior. O portão e o perímetro permanecem nas mesmas coordenadas durante os 40 níveis. As muralhas mantêm seus próprios níveis de defesa.

Grade de 104×104 células, incluindo exterior, água e áreas não edificáveis. São 1.051 células edificáveis inicialmente e 5.786 ao nível 40; 15 expansões pares dos níveis 12 a 40. Células não equivalem a edifícios: o catálogo continua a ter 16 tipos funcionais. Os novos bairros e elementos de paisagem são decorativos. A ponte permite passagem de pedestres, não construção sobre o rio. O rio, o lago e as margens são reservados. O mapa preserva as construções de versões anteriores, reposicionando somente parcelas que entram em conflito com a geometria nova.

## Arte e renderização

24 recortes originais: 12 Faróis, 4 bosques (folhagem, coníferas e outono), 3 formações de rocha/colina, 1 lago, 2 pontes, 1 pequena cascata e 1 margem de riacho. Total de 640 texturas WebP no pacote; 12 modelos arquitetônicos para os 40 níveis do Farol. Recortes com alfa e remoção do fundo de composição verificados. Névoa animada fica exclusivamente dentro do contorno; seu limite interior tem transição gradual via composição de alfa. Camadas de névoa são reutilizadas, atualizadas aproximadamente 11 vezes por segundo ou congeladas no modo de movimento reduzido.

A vegetação e o terreno são posicionados de forma determinística. Caminhos são conectados às entradas das construções. O curso da água é contínuo, com pontes reais no mapa, zonas edificáveis bloqueadas e caminhos permitidos sobre as travessias. O visual usa cache do terreno estático, descarte de objetos fora da câmera e sprites WebP.

## Farol

Cada castelo começa com um Farol de nível 1. Partidas antigas sem Farol recebem o primeiro nível automaticamente, sem consumo de recursos nem XP duplicado. O Farol recebe melhoramentos próprios, limitados pelo nível do castelo; o último nível não pode ser demolido. Uma construção antiga de Farol em andamento é preservada. A vigilância acompanha marchas hostis reais, avisa por mensagem/áudio/ícone e identifica novos ataques pela identidade da marcha, inclusive na perspectiva do jogador secundário.

| Nível | Inteligência |
|---|---|
| 1 | Aviso e previsão de chegada |
| 2 | Identidade do invasor |
| 3 | Coordenadas de origem |
| 4 | Faixa aproximada de tropas |
| 6 | Quantidade exata |
| 8 | Composição por classe |
| 12 | Formação de combate |
| 16 | Comandante |
| 20 | Bônus ofensivo |
| 24 | Duração total da marcha |
| 28 | Dano potencial ao muro |
| 32 | Nível do castelo inimigo |
| 36 | Aliança |
| 40 | Força ofensiva e estimativa de risco |

A estimativa de risco não garante o resultado da batalha. O protótipo de API também prepara informações militares compatíveis com o nível de vigilância antes de responder: o número e as classes exatas não são enviados no nível baixo. Não houve publicação online; o jogo continua offline por padrão.

## Testes

- Migração do APK 0.31.0: duas campanhas, recursos, inventário, tropas, níveis, filas e fração de estoque preservados; concessão do Farol a castelos antigos.
- Geometria nos 40 níveis, 15 expansões, portão fixo, 31 células de ponte, bloqueio de água e terrenos não desbloqueados.
- 24 recortes únicos com transparência, verificação da remoção de rosa, 640 texturas e 40 seletores de Farol.
- Canvas real: níveis 2, 12 e 40, cinco imagens; variação entre quadros, ausência de névoa no nível 40.
- 14 marcos de inteligência e testes HTTP/SQLite do nível 1, 8 e 40, sem vazamento das classes e bônus abaixo do nível requerido.
- 1.280 cenários de construção e demolição, população adaptativa e regressões de domínio.
- APK 0.32.0 versionCode 33, assinatura v2 idêntica à versão anterior.

Não foi testado em aparelho Android físico. A medição de FPS no telefone e a validação visual em uma instalação real ficam pendentes.
