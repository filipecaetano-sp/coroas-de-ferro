# Coroas de Ferro — 0.25.0: campanha e guerra

Atualização de 20/12/2026. Projeto original, com referências ao gênero de estratégia medieval 4X. O foco desta versão é aprofundar decisões militares, vida útil da progressão, alianças e coleta; a identidade visual e os salvamentos foram mantidos.

## Combate e campanha

- Quatro formações: equilibrada, muralha de escudos, investida montada e linha de cerco. Cada formação especializada depende da composição real das tropas e tem modificadores específicos. Se os requisitos não forem satisfeitos, prevalece a equilibrada. Ataque e defesa são calculados pelo mesmo motor usado na prévia; a prévia de PvP depende da última espionagem e não garante o resultado.
- Formação de defesa da cidade selecionável. Formação da marcha selecionada independentemente; efeitos aplicados também a batalhas de mobilização e na capital.
- A partir do nível 5 do castelo, os acampamentos comuns permitem selecionar desafios do nível 5 até o nível atual do castelo, limitado a 40. O primeiro acampamento do tutorial permanece inalterado. Guarnição, saque, recuperação do local e prêmio crescem com o desafio. As primeiras 8 vitórias de desafio por dia recebem bônus adicional de XP, créditos (se associado a uma aliança) e itens, para impedir acúmulo ilimitado de bônus.
- Localizador dos acampamentos disponíveis perto da cidade; relatório de espionagem com formação configurada, defesa e quantidade de recursos expostos no momento da inspeção. Espionagem exige exatamente um batedor.
- IA começa a diversificar tropas após nível 5 conforme edifícios disponíveis e orçamento. Marchas maiores usam composição proporcional; invasões da IA avançada evitam castelos mais de dois níveis abaixo.

## Economia, coleta e aliança

- Coleta em etapas a partir do nível 5: ida, trabalho no local e retorno. A capacidade de carga continua limitando a recompensa; o temporizador depende da quantidade e da logística. É possível retornar com o que foi efetivamente coletado sem duplicar recursos. O início do tutorial mantém coleta rápida.
- Doações: até seis por dia, intervalo de 15 minutos, custo adaptado ao nível da cidade e créditos pessoais limitados a 5.000. A pesquisa compartilhada para rotas permanece limitada ao nível máximo, mas a contribuição pessoal não fica inutilizável após completá-la.
- Loja da aliança com onze ofertas; compra diária limitada por item, nível do castelo, saldo de créditos e espaço de inventário. Não há compra com dinheiro real. A Embaixada aumenta o tempo que cada ajuda pode poupar, ainda limitado a uma vez por tarefa.
- Sete novos itens utilizáveis: pacotes de 2.500 madeira, 2.500 comida, 1.250 pedra e 625 ferro; aceleração de 8 h; Escudo da Paz de 24 h; Baú de campanha com recursos, aceleração e experiência. Total de 39 itens. Os 32 itens antigos mantêm IDs e valores-base. As novas variantes reutilizam as ilustrações originais da mesma família; não foram geradas sete artes inéditas.

## Visual e interface

- Painéis de formações, campanhas próximas e loja, com cartões ilustrados, saldos, requisitos, estados indisponíveis e horários.
- Seletores de formação e dificuldade, distribuição rápida de tropas (máximo, proporcional e limpar), prévia de perdas quando há dados suficientes, e progresso de coleta no mapa e na fila.
- Acessível por Exército → Formações e campanhas e Aliança → Loja da aliança. Novo menu segue a identidade original dos 386 assets; mapas, rios, capital protegida, ruas e castelos da 0.24.0 foram preservados. Sem grandes alterações às texturas nessa versão.

## Testes e compatibilidade

- 34 scripts automatizados de motor, interface, arte, economia, itens, progressão, capital, mapa e estabilidade passaram; inclui testes novos de formações, desafios, créditos, limites diários, baús e coleta parcial. Também passaram regressões de APIs de duas contas e de capital.
- Migração exercitada a partir do APK 0.24.0, preservando recursos, estoque fracionário, tropas, inventário, estruturas e as duas campanhas.
- 262.144 posições de mapa verificadas; 4.410 elementos geográficos, 6.804 cadeias de estradas, 86 pontes com ligação nas duas margens e 63.787 segmentos verificados. Sete cenas renderizadas em Canvas.
- APK Android 0.25.0, versionCode 26, pacote br.com.valedouro.coroas.v2; usa o mesmo certificado privado e o mesmo DEX da versão anterior.
- Limites: Chromium não possui executável real no ambiente; testes de interface são de templates com o motor real e a renderização de mapa foi realizada em Canvas. Não houve instalação em celular físico nem medição de FPS Android. O modo de jogo continua offline; servidor local experimental de duas contas não equivale a um MMORPG publicado. A futura versão online exigirá cadastro, colocação de jogadores, persistência de produção, autenticação, sincronização e proteção contra abuso. Os quatro tipos de tropa não são ainda um sistema de unidades individuais T1–T12.

## Referência de gênero
A descrição pública do jogo Clash of Kings destaca desenvolvimento do reino, pesquisa, quatro famílias de tropas, formações e coordenação das alianças. A implementação de Coroas de Ferro mantém suas próprias regras, itens, nomes, código e arte.
https://play.google.com/store/apps/details?id=com.hcg.cok.gp
