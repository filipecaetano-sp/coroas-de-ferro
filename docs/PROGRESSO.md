# Progresso do plano mestre

## Cofres da Coroa

Vitrine com três preços, troca de cofres animada e acesso pelo HUD, perfil e loja. Passaram node ferramentas/testes-relevantes.cjs (8 testes e 43 partidas), python3 cofres-test.py (320 × 568, 851 × 393 e 393 × 851), python3 loja-ui-test.py compra e node lab/teste-loja.cjs. Conferidos cancelamento, saldo, restauração, cotas, nova compra recusada, renovação no motor e movimento reduzido. Sem cobrança real.

Corrigidas a data de renovação e as cotas de três ofertas, mantendo preços e conteúdo. Regressão com 11 testes e 43 partidas antigas sem falhas. Passaram os testes da loja, incluindo 630 combinações de datas e limites, e a verificação da vitrine no navegador em 320×568, 393×851 e 851×393. Falta validar em aparelho físico.

## 0.83.2 · Movimento · Android 94

As janelas distinguem abertura, avanço e volta. A viagem usa nuvens em três planos. Recursos voam em curva e terminam em faíscas alinhadas à velocidade. O desfile ordena a formação apenas na abertura. Sem alteração de layout ou regras. Teste com python3 movimento-test.py no Chromium em 393 × 851, 851 × 393 e movimento reduzido. Passaram também motion-atlas-test.cjs, expansion-art-test.cjs e central-compat-test.cjs. Sem validação em aparelho físico. A suíte mais ampla da 0.83.1 registrou falhas em reino, caçadas, mundo vivo, estratégia, laboratório e território online. Não considerar aprovação geral.

## 0.83.1 · Candidata Android 93

A candidata local incorpora a economia até A22.10. A Central mantém leitura de servidores 0.83.0 sem alertas ou Gini. Verificação com node central-compat-test.cjs e node ferramentas/testes-relevantes.cjs. A primeira fase de bash ferramentas/testar.sh tudo passou em 43 testes CJS e 92 JS. O teste de compatibilidade foi executado também separadamente após a correção. A suíte completa ainda não foi atestada. Não houve implantação, publicação ou alteração nas curvas econômicas.

## Sinais econômicos

A Central indica situações para revisão humana. Conferir os critérios e a cobertura antes de investigar, sem sanção automática. [A22.10](evidencias/economia/A22.10.md)

## Riqueza por atividade

A Central agrega o caixa atual de cidades humanas por nível e por última atividade em 24 h, 7 e 30 dias. Essas janelas se sobrepõem e não formam um histórico de caixa. [A22.09](evidencias/economia/A22.09.md)

## Conferência de saldos

No ensaio, conferir cada titular antes de aceitar o total do reino. A auditoria local preserva o sigilo dos jogadores e não corrige saldos automaticamente. [A22.08](evidencias/economia/A22.08.md)

## Origem dos lançamentos

A22.07 separa as sete contas de movimento por origem na leitura e no simulador. Consulte [o contrato](economia/ORIGENS.md).

## Custos de filas

O [extrato de custos](economia/CUSTOS.md) liga o estorno ao pagamento da fila. A recuperação descarta cópias da mesma reserva.

## Mercado e saldos

[Valores da economia](economia/VALORES.md) inclui mérito, dívida, fundos e a diferença entre aceleração nominal e efetiva.

## Conciliação de itens

O [acervo](economia/ITENS.md) separa cartas, pilhas disponíveis e reserva técnica. A conferência do simulador usa ferramentas/conferir-itens.cjs.

## Transporte e entrega

O [livro de marchas](economia/MARCHAS.md) separa caixa, carga, reserva, saque e perdas por teto ou taxa.

## Contabilidade da etapa A

A [matriz](economia/MATRIZ.md) distingue concessão de estreia de produção. O [livro de estoques](economia/LOTES.md) registra as duas, separa consumo e retirada e mantém a unidade do caixa.

## Auditoria econômica · etapa A

[Inventário das 29 frentes](evidencias/economia/A00.02.md), [regressão inicial](evidencias/economia/A00.03.md) e [ensaios locais de produção, chat e retomada](evidencias/economia/A00.04.md). A busca dos rivais passou a consultar o índice do mapa e a conservar a ordem anterior em empates. Os 24 estados de referência permaneceram idênticos.

## 0.83.0 · Safra do reino · Android 92

[Safra](0.83.0/ECONOMIA.md) ajustou produção, custo produtivo, duração de obras, consumo, recuperação, coleta e VIP. [Resultados e tabelas](0.83.0/RESULTADOS.md) incluem as campanhas e testes de perdas.

## 0.82.0 · Conselho das alianças · Android 91

Entregues tesouro compartilhado, seis disciplinas com apoio, tarefas de período, vigília e cerco de torres, configuração de oficiais, nome e sigla editáveis, busca, identidade e loja com histórico. Os sistemas anteriores de reuniões, reforços, suprimentos, ajudas, pactos e três trilhas continuam disponíveis. Ver [Conselho](CONSELHO.md).

## 0.81.1 · Botões do reino · Android 90

Padronizados os comandos principais e secundários, os seletores e os atalhos das janelas. O toque produz uma pressão breve seguida de retorno. As ações principais refletem a luz ao soltar. O treino preserva as espadas quando muda a quantidade. [Testes da versão](TESTES_0.81.1.md).

## 0.81.0 · Interface medieval cinematográfica · Android 89

HUD com atalhos recolhíveis e quatro destinos, fichas ilustradas por tipo de construção, abas de estoque e produção, busca de itens, recursos no topo dos prédios e novo acabamento de botões, menus, chat, entrada e janelas. O fluxo de entrega inclui os cenários no HTML único. Veja [verificações](TESTES_0.81.0.md).

## 0.80.1 · Desempenho do chat · Android 88

O histórico reutiliza mensagens e exibe molduras estáticas. A cidade deixa de repintar durante a digitação em telas de toque. O teste de regressão cobre 50 mensagens, mudança de moldura, rascunho e retomada do desenho.

## 0.80.0 · Interface medieval contemporânea · 29/12/2026 · versionCode 87

- Navegação com emblema e ajuda por tela, ações em lista, controles de toque, contraste e hierarquia comuns ao jogo, à entrada e à administração.
- O Armazém reúne produção, estoque e coleta. O detalhe de proteção abre por recurso. A evolução aproxima o próximo objetivo e o prêmio de experiência. Ajustes reúne áudio, imagem e controles compactos.
- A tela ampla evita redesenhar a cidade encoberta. A distribuição descarta ornamentos de botões, placas e fundos antigos. [Testes e capturas](TESTES_0.80.0.md).

## 0.79.0 · Tutorial curto, cidade viva e castelos de IA · 29/12/2026 · versionCode 86

- **Tutorial até o castelo 4.** Depois disso nada aparece sozinho: os capítulos seguintes viram objetivos opcionais com prêmio, e Sir Aldric só dá dicas a quem tocar nele. Sem o passo do recinto. Quem perde a tropa sem quartel, enche o exército ou muda a cidade de lugar antes da primeira vitória não trava mais.
- **Tempos de marcha:** "45s", "2m 30s", "1h 15m"; ida, chegada e volta contadas pelo relógio do servidor. O contador sobre a tropa no mapa estava errado no fuso do Brasil.
- **Cidade:** ninguém mais pula de lado nas esquinas, monta guarda ou passeia dentro da névoa, nem fica escondido atrás de prédio. Sumiram os buracos escuros na praça, no largo e no memorial entre os castelos 8 e 31.
- **Molduras** mais finas, e a inicial sem animação.
- **Economia e VIP:** menos aceleradores no começo e minutos gratuitos menores em todos os níveis. [Números](BALANCEAMENTO.md)
- **Castelos de IA** saem do reino online na primeira partida do servidor novo; a Central cria, configura, move, ativa, desativa e remove, um a um ou em lote. A campanha do aparelho não muda.
- Sem migração nova no banco. Aplicativos 82 a 85 continuam aceitos. [Testes e limites](TESTES_0.79.0.md)

## 0.78.1 · Central Administrativa fluida e redesenhada · 29/12/2026 · versionCode 85

- **Causa da lentidão:** a cidade continuava sendo desenhada inteira por baixo da central, com mais dois laços de animação, e cada resposta refazia a tela toda. Agora a cena para enquanto a central está aberta; conexão, partida e alertas seguem.
- **Tela própria e opaca**, com barra de sete ícones, cartões, medidores, gráficos leves, fichas de situação e prioridade. No computador a barra vira trilho lateral.
- **Só muda o bloco cujo dado mudou.** Lista cresce por páginas sem refazer o que já está lá; formulário e ponto da rolagem ficam. Resposta de até 20 s é reaproveitada.
- **Moderação do chat** entrou na central. Moderadores continuam com a tela deles.
- **Todos os menus:** a paisagem de fundo (cerca de 1 MB em texto) deixou de ser recolocada a cada redesenho.
- Servidor, banco e regras iguais; aplicativos 82 a 84 continuam aceitos. [Medidas, testes e limites](TESTES_0.78.1.md)

## 0.78.0 · Central administrativa, feedback e monitoramento · 29/12/2026 · versionCode 84

- **Feedback no reino online:** medalha na cidade e no mapa, oito categorias, nota e imagem opcionais, protocolo, histórico e resposta. O rascunho sobrevive a queda e a fechar o jogo; repetir o envio devolve o mesmo protocolo.
- **Convite de Sir Aldric** uma única vez depois do tutorial, lembrado pelo servidor.
- **Contador verde** de pessoas no reino, uma por conta, pela conexão que já existia. Sem conexão mostra um traço, nunca zero.
- **Central Administrativa** em Ajustes, só para administradores: visão geral, feedbacks, jogadores, saúde, comunicação e configurações.
- **Chaves remotas** ligam e desligam cada novidade sem APK novo.
- **Diagnóstico** agrupado por versão, sem identidade; recusa de regra não conta como falha.
- Migração nova: `20261229120000_central.sql`. Sem ela o reino funciona e a central avisa. Aplicativos 82 e 83 continuam aceitos. [Testes e limites](TESTES_0.78.0.md)

## 0.77.1 · Auditoria do multiplayer · 28/12/2026 · versionCode 83

- **Telas que não funcionavam no reino online:** cidade de reino do jogo, embaixada, pacto e classificações. A tela pedia dados que o servidor não envia; agora recebe só o que pode mostrar.
- **Tutorial online:** o primeiro acampamento cai com os dez soldados prometidos em qualquer província.
- **Ordens:** recusa não parece mais queda, ordem aceita não vira "sem resposta" e nada se perde numa reconexão.
- **Contas no mesmo aparelho** não herdam câmera, relatórios lidos nem avisos uma da outra.
- **Servidor:** limpeza do banco também no Render Free, limite de mensagens por conexão, tempo parado cerca de 20% mais rápido de calcular.
- Aplicativo 82 continua aceito. [Achados, testes e limites](TESTES_0.77.1.md)

## 0.77.0 · Territórios e novo tutorial · 28/12/2026 · versionCode 82

- **Cidade em três territórios:** recinto do castelo (18 lotes, desde o 1), Terraços do Carvalho (mais 11, no 8) e Baixada dos Lagos (mais 27, no 10). São 56 lotes, oito novos no recinto. Tudo o que se libera até o 7 cabe nele.
- **Névoa** pintada para este relevo, em camadas, presa ao cenário por CSS, com cadeados que dizem o castelo pedido e, ao toque, a próxima obra.
- **Cena de expansão** nos castelos 8 e 10: câmera, dissipação, som próprio e fala. Pode ser pulada; vale uma vez por conta, em qualquer aparelho.
- **Tutorial refeito:** passo novo do recinto e seis crônicas que conduzem até o castelo 10. Reconhece o que já foi feito, nunca pede compra e pode ser recolhido ou dispensado. Falas próprias em mais sete castelos, até o 38.
- **Servidor:** território, cena e migração valem no motor, igual para todos. Aplicativo anterior à 82 recebe "atualize".
- **Aba Território** no modo de desenvolvimento: lotes, diagnóstico de impedimentos, simulação de nível, limites, ensaio da cena, névoa e reinício do tutorial.
- [Testes, capturas e limites](TESTES_0.77.0.md)

## 0.76.2 · Multiplayer estável · 28/12/2026 · versionCode 81

- **Escolha do reino sem efeito, causa corrigida.** A casca Android barrava toda navegação da página, e o WebView trata `location.reload()` como navegação: a recarga era cancelada sem erro. O mesmo valia para trocar de campanha, sair da conta e tentar de novo. Só recomeçar o processo resolvia, por isso limpar os dados "funcionava". Agora a casca libera a própria página, o jogo pede a reabertura ao aplicativo e um vigia de 12 s avisa se nada acontecer.
- **Entrada:** uma tela só, com as etapas (conectando, autenticando, despertando, carregando, sincronizando, reconectando, erro de conexão), resposta no primeiro toque, sem toque duplo e com saída quando demora.
- **Dados antigos:** sessão pela metade, reino ou câmera estragados e endereço que mudou são consertados sozinhos. A campanha do aparelho não é tocada.
- **Android:** motor da página encerrado pelo sistema não derruba mais o aplicativo; Keystore com falha não expulsa quem acabou de entrar, e a sessão nunca vai para texto aberto.
- **Rede:** com a conexão viva, o aparelho para de perguntar pelo chat a cada 4 s. Aparelho parado passou de 18 para 5 pedidos em 45 s. Em segundo plano, solta a conexão depois de 1 minuto.
- [Testes e limites](TESTES_0.76.2.md)

## 0.76.1 · Servidor no Render Free · 28/12/2026 · versionCode 80

- Porta, endereço e HTTPS da hospedagem gerenciada; `BANCO_URL` colada como o Supabase mostra, com a senha à parte e o usuário limitado.
- A porta abre antes de o mundo ser lido, a partida insiste se o banco estiver fora e o tempo parado é recuperado em fatias gravadas. Sem isso, uma semana de sono travaria o processo por 38 s.
- Troca de versão sem disputa pelo reino. Servidor substituído não responde com memória velha.
- O jogo avisa que o reino está despertando.
- Montagem do Render reduz a máquina a cerca de 7 MB. [Como publicar](SERVIDOR_ONLINE.md)

## 0.76.0 · Reino online · 28/12/2026 · versionCode 79

- **Conta:** tela de entrada, Google e e-mail pelo Supabase Auth com PKCE, código de confirmação, recuperação de senha, sessão renovada sozinha, saída e exclusão de conta. Outro aparelho com a mesma conta volta à mesma cidade.
- **Servidor autoritativo** em `servidor/`: mundo compartilhado sem o limite de 13 lugares, relógio próprio, ordens gravadas antes da resposta, estado por diferença, chat, alianças, moderação e banimento.
- **Banco** versionado em `supabase/migrations`, fechado ao aplicativo.
- **Android:** navegador do sistema para entrar, retorno `coroasdeferro://auth/callback` validado, sessão cifrada pelo Keystore, só conexões cifradas. A casca passou a ser recompilada por `android/casca.sh`.
- **Operação:** instalador para Ubuntu, HTTPS automático, vigia, cópia diária com restauração ensaiada e atualização que volta sozinha se falhar.
- A campanha do aparelho segue igual e separada.
- [Testes](TESTES_0.76.0.md) · [Como colocar no ar](SERVIDOR_ONLINE.md)

## 0.75.0 · 28/12/2026 · versionCode 78

- Estoque por material, controle de carregamentos, primeiras metas e Poço. Três projetos no castelo 40 com escolha semanal. Novos conselhos, indicadores e confirmação de investimento.
- Chuva de flechas, leitura tática e mutirão de três participantes. Viagens pelo portão, atividade hospitalar, evolução dos adornos, sons ligados às colunas e novos entrepostos. Cache do terreno na própria camada exibida.
- Contas por convite, sessões, permissões, persistência parcial, consulta por região e cópia recuperável dos bancos no laboratório. Android e campanha local seguem independentes do servidor.
- Catálogos de arte separados no Git, HTML único na distribuição. [Testes, dados de economia e capturas](TESTES_0.75.0.md).

## Correções visuais, animações e menus (28/12/2026, 0.74.0, versionCode 77)

- **Cores:** o tom de cidade e mapa passou do filtro para a própria textura. Está certo desde o primeiro quadro e não muda com zoom, troca de tela ou retomada; textos e ícones não são tocados.
- **Fogo:** todas as chamas da cidade nascem de braseiro, tocha, fogueira ou lareira, com base desenhada, brilho local e profundidade. Parede na frente cobre.
- **Portão:** ganhou folhas próprias. Abre antes de o morador chegar, espera o último e fecha. Povo e carroças vão até a estrada, em vez de dar meia-volta embaixo do arco.
- **Batedor a cavalo:** um cavaleiro com espera, partida, passo e galope, na ida e na volta, três vezes mais rápido que a infantaria (`RULES.rota.batedor`). A espionagem deixou de seguir a velocidade da tropa.
- **Menus de construção:** molde único para todos os tipos: imagem pequena, comparação em uma linha, recursos por ícone e barra fixa com tempo, custo, requisito e ação. Mover, demolir e detalhes ficam em "Mais opções".
- **Recompensas:** três marcos num fio só, ícones com quantidade, detalhe ao tocar e estados recebido, pronto, próximo e bloqueado.
- **Inventário:** saíram Presente diário (agora em Eventos), Reserva de recursos e Ajuda do reino (agora em Recursos).
- **Sir Aldric:** fim dos balões automáticos. O ícone conta as mensagens novas; a central separa por assunto, leva à tela certa e guarda as já lidas. O resumo da volta ao jogo virou a primeira mensagem.
- **Corrigido na auditoria:** balão de morador por cima dos botões; guia do tutorial apontando para botão coberto em tela pequena; agenda e "Ver a obra" empilhados na barra.
- [Capturas e testes](TESTES_0.74.0.md).

## Candidata de teste 0.73.0 (27/12/2026, versionCode 76)

- Tônicos com prévia e confirmação de perda. A recuperação respeita o limite normal, inclusive no servidor. Excedentes antigos continuam disponíveis.
- Academia no 5, Ferraria no 6 e Salão de Guerra no 12. O plano inclui estudos e alvos de caça. Obras avançadas passam a usar parte dos excedentes agrícolas.
- Inventário compacto, 27 artes novas na loja, quatro perfis de qualidade além do automático. Novos controles de teste e indicadores no laboratório.
- [Etapas e evidências](0.73.0/ETAPAS.md) · [Progressão](TABELAS.md) · [Economia](0.73.0/ECONOMIA.md)

## Refinamento de mapa, marchas e inventário (27/12/2026, 0.72.0, versionCode 75)

- O cache da cena atualiza o governante pelo assento estável. O brasão de uma cópia conserva a identidade. A chave do mapa inclui o desenho heráldico e o cosmético.
- Cartão de marcha com destino localizável, efetivo, composição expansível e controles por ícone. O cartão é montado quando a chave muda. Cronômetro e barra continuam vivos. Aceleração unitária ou em lote no mesmo comando.
- Acesso direto à ficha de compra, com preço e confirmação. O saldo continua no livro-razão. Pagamentos reais desligados.
- Vigor no mapa inclusive antes de liberar a caça, recuperação e atalhos para poções. Fartura redistribuída pelas três primeiras vitórias regulares.
- Inventário sem moldura metálica, atalhos compactos, lupa, seis pacotes e novos ícones. 18 ilustrações originais em 19 arquivos WebP, incluindo o tamanho pequeno da moeda. Foram substituídos 18 arquivos e acrescentada a lupa. As molduras de retrato foram preservadas.
- Ajuda com 27 tópicos, busca por palavras sem acentos e atalhos nos cabeçalhos. Toque prolongado ou F1 e Alt+I no controle em foco. Diálogos para a guarda, sentinelas e soldados com respostas por personalidade.
- [Capturas, testes, desempenho e simulação](TESTES_0.72.0.md).

## Busca, vozes da cidade, Moeda Real e Loja Real (2026-12-27, 0.71.0, versionCode 74)
- **Busca do reino:** refeita para o celular: cinco grupos com medalhões próprios, faixa de nível, "Recomendados" pela força real, dificuldade em palavra e traços, filtros recolhidos e lista curta com "Mostrar mais". Tocar localiza;
  alvo que sumiu é conferido na hora e trocado com aviso. Favoritos, compartilhar e navegação continuam.
- **Vozes da cidade:** quatorze ofícios falam e pensam conforme o que acontece na cidade, mais de 3.500 falas possíveis cada, escritas para o jogo e sem inteligência artificial. Até dois balões, sem sobreposição nem repetição,
  com ajuste para reduzir ou desligar. Sir Aldric segue como único narrador.
- **Moeda Real:** livro-razão com origem, destino e número único em cada movimento; saldo sempre igual à soma do livro; ganhos gratuitos por feito e evento; ambientes local, ensaio e produção que não se misturam.
- **Loja Real:** doze categorias, 103 produtos e seis pacotes, com prévia, requisitos, confirmação, limite, histórico e proteção contra compra repetida. Itens novos com efeito real: acelerações de 1 h por fila e carregamentos.
- **Aparências:** 50 molduras novas (40 à venda, 10 só por mérito), retratos, símbolos, cores de título, fundos, marchas, chegadas, luzes, portões, monumentos e estandartes vivos, com prévia na própria cidade ou no mapa e guarda-roupa.
  Aparecem no perfil, chat, aliança, classificações, mapa e cidade. Nenhuma dá poder.
- **Pagamentos:** fluxo completo só em ensaio, no servidor local: pedido, comprovante assinado, confirmação, entrega, reembolso, conciliação e livro permanente. **Nenhuma cobrança real; no aparelho não há botão de compra.**
- **Corrigido:** partida com um contador, contrato do dia, poço ou mercado estragado ficava irrecuperável; busto do Rei Fundador parecia flutuar; teste aleatório de comandos terminava sem falhar mesmo quando achava erro.
- Regras `2026-12-30.1` (os números de `rules.ts` não mudaram; os da loja têm versão própria em `LOJA_VERSAO`). Save: `schema` 3, campos novos opcionais (`SAVES.md`).
- Preços, conteúdos e o que falta para cobrar: `LOJA_REAL.md`. Simulações: `BALANCEAMENTO.md`. Testes: `TESTES_0.71.0.md`. Não testado: aparelho real, pagamento verdadeiro, multiplayer online.
- Fechamento: integrada à `main`, com guia de passagem em `CONTINUIDADE.md`. Situação do APK oficial em `PENDENCIAS.md`.

## Imersão, cidade viva, som, VIP e refinamento (2026-12-27, 0.70.0, versionCode 73)
- **VIP:** GRÁTIS de 2, 3, 4, 5, 7, 9, 11, 14, 17 e 20 min; vale para obra, estudo, treino e agora cura (treino e cura pedem ativação). Curva de pontos nova, sem rebaixar ninguém, com duas fontes gratuitas a mais. Partir lotes não
  burla o tempo. Tela com barra, situação do que é permanente e do que pede ativação, comparação com o próximo nível e prévia dos demais.
- **Construção automática:** menu, missão e tutorial escolhem o melhor terreno sozinhos, junto das irmãs. Terreno tocado antes tem preferência; mover por toque longo continua.
- **Tutorial:** refeito de ponta a ponta pela tela, sem pedir terreno e sem depender dos 5 min antigos. Orientações de hospital, pátio, coleta, VIP, proteção e Academia chegam uma a uma, quando fazem sentido.
- **Sir Aldric:** cinco fases do reinado, do castelo 1 ao 40; conselhos por acontecimento real, orientação por fase, lembranças, histórico, três graus de conversa nos ajustes e retrato que respira e pisca.
- **Som:** motor de mistura novo (prioridade, distância, lado, teto de vozes, segundo plano) e 105 sons: coleta e recebimento próprios de cada recurso, equipamentos, estudo, obra e cura, oito espécies e chefes, tropas em três
  tamanhos, ambiente sorteado da cidade e do mapa. A fanfarra saiu das recompensas comuns. Chuva, aves e feira de licença não confirmada foram trocadas por síntese própria.
- **Acampamentos:** 33% a menos, com pelo menos 3 passos entre eles e longe de cidades fundadoras; 9% dos fortes, os desenhados um sobre o outro, também saíram, com troca automática para quem os possuía.
- **Mapa:** criaturas e guardas não pisam em construções, castelos, árvores, rochas e lagos; quem passa por trás fica escondido. Passo das colunas pela velocidade real; cavalaria a passo na marcha comum.
- **Pátio militar e comandante:** até 58 figuras pela tropa que está na cidade, na composição real; o personagem escolhido no início, de corpo inteiro, inspeciona, conversa e saúda. Toque abre o painel do exército.
- **Cidade viva:** guardas e rondas em 3D com oito direções, colunas que saem e voltam, carroças, material das obras, macas até o hospital e conversas. **Castelo** com a porta no eixo da escadaria nos 40 níveis.
- Regras `2026-12-30.1`. Save: `schema` 3, lotes e mapa iguais, campos novos opcionais (`SAVES.md`).
- Testes e medições em `TESTES_0.70.0.md`. Não testado: aparelho real, áudio ouvido por alguém, multiplayer online. APK não gerado.

## Refinamento do mundo, estratégia, Academia e social (2026-12-27, 0.69.0, versionCode 72)
- **Reino de 384×384** com as dez províncias, sedes, marcos e estradas refeitos na nova medida; pontos de coleta 12,9% mais raros por casa, sem tocar nos de nível 1. Partidas antigas migram uma vez, cada cidade para um
  lugar equivalente da mesma província.
- **Inimigos por perto:** o nível segue a força de marcha das cidades vizinhas (alvo 25/45/20/10), fica congelado no nascimento e é o mesmo para todos. Ficha com dificuldade, poder recomendado, risco, requisitos e
  prêmios antes de marchar. Tamanho cresce sem degrau com o nível.
- **Busca do reino:** onze categorias, filtros, ordens, próximo e anterior, favoritas, compartilhar no chat e volta rápida ao castelo.
- **Marchas interativas:** toque na tropa, cartão com tempo e composição, acelerar, estandarte, recuar, mudar destino, repetir, seguir com a câmera e painel geral.
- **Academia:** de 16 para 49 estudos em seis árvores, todos ligados a contas reais do motor, com requisitos, tetos e validação automática; tela em árvore e resumo dos bônus em vigor.
- **Perfil social:** vitrine, estatísticas reais, marcos com data, oito conquistas, seis títulos e quatro molduras novas por feito, cartão de perfil no chat.
- **Corrigido:** chama solta nos acampamentos; foto e moldura diferentes entre cabeçalho, perfil, chat e classificações; tremor do mapa e da cidade no zoom e no arraste; nome de província por baixo dos botões de zoom;
  folhas de animação e telas do mapa presas na memória depois de voltar para a cidade.
- Regras `2026-12-28.1`. Save: `schema` 3, lotes iguais, mapa na revisão 4 com migração (`SAVES.md`).
- Testes e medições em `TESTES_0.69.0.md`. Não testado: aparelho real, áudio, multiplayer online. APK não gerado.

## Mundo vivo, identidade social e dez províncias (2026-12-26, 0.68.0, versionCode 71)
- **Motor de animação** (`animacao.js`): um lugar só para estados, ritmo e início sorteados, quadros, luz local, partículas, sombra e limites por qualidade. Oito criaturas com esqueleto e seis ações cada
  (parado, especial, andar, atacar, ferido, morrer), tropas, ofícios, carroças e máquinas modelados em 3D com oito direções.
- **Luta contra criaturas:** antecipação, golpe, projétil, impacto, reação, mudança pela vida que resta, morte própria, dissolução e despojos.
- **Castelos vivos** no mapa: panos, chaminés, tochas, janelas, sentinelas, rondas, comércio, portão que abre para as marchas, obra e prestígio conforme o nível. **Cerco, incêndio, estrago e reparo** seguem o dano
  gravado, no mapa e dentro da própria cidade, e voltam depois de reabrir.
- **Covis** com fogueira de luz viva, fumaça, panos, sentinelas, moradores em volta, alarme, destruição e reconstrução.
- **Marchas:** coluna montada pela composição, objetivo, carga e desfecho; coleta com ofício próprio por recurso; volta vitoriosa, derrotada, destroçada ou em recuo, com maca, feridos e carroça quebrada; desfile na chegada.
- **Mapa:** o rio saiu; toda marcha segue a reta entre origem e destino, em distância, tempo e desenho. Reino de 768×768 com dez províncias persistentes, capital protegida no centro, navegação e minimapa.
- **VIP e prestígio** (`prestigio.js`), **microanimações** (`movimento.js`), **perfil social** e **chat** com quatro canais (`social.ts`, `chat-ui.js`, `lab/social.cjs`).
- **Caçadas mais leves:** ninguém morre contra criatura comum enquanto houver leito; as duas primeiras vitórias do dia rendem cinco vezes mais recursos (`BALANCEAMENTO.md`).
- **Corrigido:** "undefined" no aviso de chefe pelo chat; atalhos do perfil desalinhados; barra do chat por cima da missão; roteiros do servidor com coordenadas do mapa antigo;
  luta que começava pelo meio porque a chegada da marcha era notada até 0,8 s depois; zoom do mapa lento; quadros do golpe sem a cabeça da criatura; botão de acelerar por baixo da missão; toque perdido quando a tela era redesenhada com o dedo encostado.
- **Mais leve onde dava:** folhas de animação entram depois da primeira tela, em tempo ocioso; camada viva do mapa acompanha a câmera durante o gesto.
- Regras `2026-12-27.5`. Save: `schema` 3, lotes iguais, mapa na revisão 3 com migração (`SAVES.md`).
- Testes e medições em `TESTES_0.68.0.md`. Não testado: aparelho real, áudio ouvido por alguém, multiplayer online. APK não gerado.

## Integração artística, vigor e caçadas (2026-12-26, 0.67.0, versionCode 70)
- **Arte:** as 152 imagens do pacote recebido estão em uso (retratos, conquistas, títulos, formações, medalhões, eventos, capítulos, tropas, patentes, VIP, criaturas, covis, marca e ícone do aplicativo); oito
  ícones de poções e troféus foram feitos aqui. Quatro troféus novos em Blender.
- **Castelo:** quarenta aparências na cidade, na prévia e no mapa, montadas por receita (`castelo-arte.js`), com prévia do próximo nível e transformação.
- **Vigor** (`vigor.ts`): 100 pontos, 1 a cada 5 min, só para caçar; indicador junto do retrato, painel e poções.
- **Caçadas** (`cacadas.ts`): seis espécies e quatro covis no mapa, dois chefes do reino com vida única, fases, assalto conjunto e partilha por dano; invasão orc, contratos, desafio da semana, bestiário e troca de
  troféus. Rivais caçam pelas mesmas regras.
- **Luta à vista** no mapa: posições, golpes, projéteis, feridos, fuga e queda do chefe (`cacada-arte.js`).
- **Sir Aldric** apresenta caçadas, vigor, invasão e chefes, e conta quatro lendas novas; três tópicos novos na ajuda.
- **Sons:** 13 novos (43 no total), entre eles chuva, aves e feira.
- **Corrigido no servidor local:** criaturas feridas e chefes não chegavam à visão de cada conta.
- Regras `2026-12-26.3`. Save: `schema` 3, lotes iguais, campos novos opcionais (`SAVES.md`).
- Testes e medições em `TESTES_0.67.0.md`. Não testado: aparelho real, áudio ouvido por alguém, multiplayer online. APK não gerado.

## Auditoria, correções e progressão de longo prazo (2026-12-26, 0.66.0, versionCode 69)
- **Economia:** curva própria de custo e tempo, estoque dos pontos por recurso e nível, tudo em tabelas ajustáveis; simulação de jogador casual e ativo em `ferramentas/progressao.js` (`BALANCEAMENTO.md`).
- **Agenda de obras** (`agenda.ts`): com as filas ocupadas, a próxima melhoria fica paga e começa sozinha, também com o jogo fechado.
- **Troca no Mercado:** madeira e comida paradas viram pedra e ferro, com taxa e limite por dia; vale igual para os rivais.
- **VIP sem pagar:** o terceiro baú do dia e da semana renova a ativação, que antes vencia no dia 30 sem volta.
- **Coleta:** o relatório oferece mandar de novo ao mesmo ponto. **Saque:** o mesmo rival espera 3 dias depois de vencer.
- **Corrigido no motor:** forja que terminava com o arsenal cheio parava o tempo do reino; fila de forja ilegível era aceita; recuperação perdia os materiais da forja; conquista de ponto não contava como
  batalha; os dois lados recebiam cartas contraditórias quando todos morriam; sobrevivente voltava com mais carga do que aguenta; campo apagado por um comando continuava até reabrir; relógio parava quando
  o aparelho recusava guardar preferências.
- **Corrigido nas telas:** Livro do reinado e cartão de capítulo concluído não abriam desde a 0.64.0; ajuda sobre o Armazém; botão quebrado em duas linhas; diálogo do sistema na tela do desenvolvedor.
- **Corrigido no servidor local:** comandos de narrativa, perfil, VIP e correio recusados; contas além da primeira sem ficha própria; ponto ocupado e ataque a caminho invisíveis; recibos sem limite.
- **Desempenho do motor:** retorno depois de 30 dias cerca de 25% mais rápido, com o mesmo resultado.
- Regras `2026-12-26.2`. Save: `schema` 3, lotes iguais, campos novos opcionais (`SAVES.md`).
- Testes e medições em `TESTES_0.66.0.md`. Não testado: aparelho real, áudio ouvido por alguém, multiplayer online. APK não gerado.

## Reconstrução do reino, coleta com permanência e disputa de pontos (2026-12-26, 0.65.0, versionCode 68)
- **Cadastro:** Governador à esquerda (inicial) e Governadora à direita; tratamento automático, sem botão; prévia do brasão e do estandarte no espaço liberado.
- **GRÁTIS:** selo de 32 px preso ao prédio com toque de 48 px; vale também para treinamento, só com VIP ativo. Regra por fila em `RULES.gratis.filas`; a tela diz por que não vale.
- **Coleta:** a tropa fica no ponto até encher a carga, esgotar ou ser chamada; ritmo e carga por tropa; ponto ocupado visível, que pode ser atacado; carta para os dois lados
  conforme o que cada um pode saber. Rivais disputam com as mesmas funções (`coleta.ts`).
- **Mover construção:** toque longo ou mouse, com grade, estados e confirmação.
- **Castelo:** exigências estratégicas do 2 ao 40 em `RULES.castelo.requisitos`, com plano dos próximos níveis.
- **Sir Aldric** acompanha o reino depois do tutorial, com conselhos tirados do estado real e lembranças da história (`conselheiro.ts`).
- **Reconstrução:** cidade em quatro aparências (abandonada, primeiros reparos, pedra refeita, restaurada) e salão entre ruínas nos dois primeiros níveis. Do castelo 11 em diante, a cidade de sempre.
- **Som:** 30 sons com licença conferida (`CREDITOS.md`), ambiente conforme a câmera, volumes de efeitos, ambiente e música, silenciar.
- **Corrigido:** conselho antigo que cobria o rodapé; passo do tutorial que podia apontar um ponto já ocupado; botões menores que 44 px no balão.
- Regras `2026-12-26.1`. Save: `schema` 3, lotes iguais, sem campo obrigatório novo.
- Testes e medições em `TESTES_0.65.0.md`. Não testado: aparelho real e áudio ouvido por alguém. APK não gerado.

## Polimento visual, agrupamento e VIP refeito (2026-12-26, 0.64.0, versionCode 67)
- **Construções:** 19 tipos modelados em Blender com terreno próprio, até seis estágios e três etapas de obra. Tenda militar, serraria,
  fazenda e hospital foram refeitos do zero; `catalogo-arte.js` passou a ser a única fonte de arte, estágio, âncora e escala.
- **Cidade viva:** nova luz sobre a pintura (`luz.py`), copas ao vento, folhas, pólen e vaga-lumes, fumaça e fogo nos pontos certos de cada
  prédio, ofícios à vista (`vida.js`).
- **Urbanismo:** construção nova entra perto das irmãs (`clusterScore`); o que já existe nunca muda sozinho.
- **Indicadores:** contador e selo GRÁTIS presos ao prédio; elegibilidade só em `freeFinish`.
- **VIP:** nível, pontos, ativação, vencimento, benefícios e histórico separados; começa no VIP 1 com 0 ponto e 30 dias. Números em `BALANCEAMENTO.md`.
- **Interface:** sistema visual único em `menu.css`, três fontes do pacote, pesquisas em cartões, filtros com nome, diálogos do próprio jogo
  no lugar dos do sistema, anúncios de progresso sem bloquear, resposta tátil.
- **Desempenho:** cidade em camada com folga movida por transformação; laço que não pede quadro à toa; HTML 4,8 MB menor (artes sem uso saíram do pacote).
- **Corrigido:** arraste que repintava a cidade a cada quadro (pendência da 0.63.0); tutorial sem
  destaque com o menu contextual aberto sobre o castelo; "0% de bônus" e "1 marchas" nas pesquisas; missão com pulso perpétuo que mantinha a tela compondo a 60 quadros/s.
- Regras `2026-12-25.4`. Save: `s.vip` versão 2, `schema` 3, lotes iguais.
- Testes e medições em `TESTES_0.64.0.md`. Não testado: aparelho real e áudio. APK não gerado.

## Identidade do governante, narrador único e início refeito (2026-12-25, 0.63.0, versionCode 66)
- **Registro:** nome do governante, personagem, um de 12 retratos, tratamento, nome do reino, brasão, estilo opcional e data de
  nascimento opcional. A data vira faixa de idade na hora e não é gravada. Partidas existentes não passam pelo registro.
- **Perfil** (`perfil.ts`): brasão com 10 símbolos, 11 cores, 4 escudos, partições, ornamentos e estandarte; molduras, títulos,
  conquistas em destaque e 7 estilos só cosméticos. O brasão aparece nos panos da cidade, no mapa, nas marchas, nos relatórios, na
  classificação e na aliança.
- **Narrativa:** Sir Aldric é o único narrador, com 6 expressões. Introdução de 3 falas sobre a cidade; a "História da Coroa" virou
  opcional. Seis capítulos cobrem o tutorial; as crônicas seguem de VII a XI e só abrem depois dele.
- **Tutorial:** 14 objetivos no lugar de 17 passos, reconhecidos pelo estado real em qualquer ordem. O destino de cada passo é
  calculado a cada momento (falta recurso, obra em fila, treino em curso), então retoma, pula e volta sem ficar preso.
- **Telas:** Jornada do reino (categorias, próximo castelo, Receber tudo), proteção, central de ajuda, Livro do reinado, retorno
  após ausência, cerimônia com baú animado, medalhão GRÁTIS e grade única de recompensas.
- **Corrigido:** presentes em coluna de letras (a grade caía na coluna do retrato do cartão de tutorial); botões sobrepostos;
  missões que pediam o impossível; perda da proteção de iniciante e da trégua sem aviso (só o escudo avisava); preço de
  aceleração sem distinção de grátis; VIP 0 mostrando 0 s de conclusão grátis (a regra é 5 min); toque repetido; painel de treino fora da tela em celular baixo; reinos do jogo com o rosto do narrador.
- Regras `2026-12-25.3`. Save: campo opcional `s.perfil`, `story.versao` 2, `schema` 3.
- Testes e medições em `TESTES_0.63.0.md`. Não testado: aparelho real e áudio.

## VIP, correio, recompensas e refinamento (2026-12-25, 0.62.0, versionCode 65)
- VIP 1-10 (tabela em `BALANCEAMENTO.md`), correio com anexos, pacote de boas-vindas, botão GRÁTIS sob a obra,
  celebração do tutorial, prólogo com os orcs e `BESTIARIO` (só dados). Sem missão PvE: faltam assets.
- Save: campos opcionais, `schema` 3. Jogadores com progresso recebem VIP 1 e o pacote uma vez.
- Medido em Chromium de mesa (393x873), mediana de 3, 0.61.0 -> 0.62.0: abertura 993 -> 987 ms (CPU 4x 3386 -> 3347);
  reabertura 775 -> 780 ms (4x 2881 -> 2824); memória JS 69-83 MB nas duas.
- Testado: motor, navegador, saves, atualização de 0.61.0, servidor local e percurso do tutorial. Não testado: aparelho e áudio.

## Abertura, prólogo, tutorial e capítulos (2026-12-25, 0.61.0, versionCode 64)
- Carregamento com andamento real, prólogo de 4 cenas, cinemática da cidade, tutorial guiado por ações reais e 5 capítulos.
  Motor em `story.ts`; telas em `intro.js` e `story-ui.js`; arte em `narrativa-arte.js` (ver `NARRATIVA_ARTE.md`).
- Save: campo opcional `s.story`, `schema` 3. Partidas com progresso entram sem prólogo nem tutorial.
- Regra mudada: a 1ª fazenda do início pioneiro entrega 350 de comida (antes 115), para o tutorial alcançar o castelo 2.
- Medido em Chromium de mesa (393x873), mediana de 3, até a cidade tocável, 0.60.0 -> 0.61.0: 886 -> 931 ms; com CPU 4x,
  3303 -> 3325 ms; reabertura 742 -> 761 ms (4x: 2548 -> 2851 ms). Memória JS 70-82 MB nas duas. HTML +524 KB.
- Testado: motor, 9 testes de navegador, saves, atualização de 0.60.0 e servidor local. Não testado: aparelho real e áudio.
- Pendente: 4 retratos exclusivos (os atuais são retratos já existentes) e pinturas no lugar das composições.

## Migração para o Claude Code (2026-12-25, 0.60.0 sem mudança de versão)
Sem alteração de gameplay e sem APK. Código 0.60.0 colocado sobre o histórico do repositório (linha 0.32.4) no ramo `migracao-0.60.0`;
build independente de arquivos externos (`assets/imagens-fixas`, `ferramentas/fixtures`), executor único de testes, `CLAUDE.md` e
documentos por tema. O HTML montado tem a mesma soma do que está no APK entregue. Caminhos `/tmp/...` citados abaixo eram do
ambiente anterior e não existem mais.

## Polimento artístico, urbanismo e animações (2026-12-24, 0.60.0, versionCode 63)
Linha de base: `/tmp/cdf-v59`. A arquitetura da 0.59.0 foi mantida (patamares, escadarias, lagos, muralha, posição do castelo).

**Auditoria dos lotes**
- 14 estruturas únicas precisam de lote (Armazém, Farol, Quartel, Academia, Arqueiros, Taverna, Estábulo, Ferraria, Mercado, Oficina,
  Poço, Embaixada, Salão, Praça de reunião) e 6 tipos são repetíveis (Fazenda, Serraria, Hospital e Tenda até 10; Pedreira e Mina até 5).
- Nenhum requisito do jogo pede mais de uma unidade do mesmo tipo (`typeRequirements` usa o maior nível do tipo).
- Capacidade: 14 lotes **principais** (um por estrutura única, cada um aberto no nível em que ela passa a existir) + 34 **produtivos**,
  divididos entre os repetíveis. Total **48** (eram 66).
- Prova: partida simulada até o castelo 40 com uma fila só: 4.468 dias (0.59.0: 4.465); castelo 25 em 413 dias (426). Com 34 unidades
  repetíveis cabem todos os produtores que a simulação usa; ninguém fica sem espaço para o obrigatório.
- Referência externa: jogos do gênero também dividem os terrenos de fora do castelo entre produção, hospital e tenda e liberam por nível.
  Não foi encontrada fonte confiável com o número oficial de terrenos do Clash of Kings; o 48 é decisão do projeto, não dado oficial.

| Castelo | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 10 | 12 | 14 | 16 | 18 | 20 | 22 | 24 | 26 | 28 | 30–40 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lotes | 6 | 8 | 12 | 15 | 16 | 19 | 20 | 23 | 26 | 28 | 30 | 32 | 34 | 37 | 40 | 43 | 45 | 47 | 48 |

A tabela tem uma fonte só: os lotes de `assets/cidade/plano.py` (nível, uso e bairro), que gera `plano.ts`. Nível novo acima de 30 é só
acrescentar lote ali.

**Regras** (`lotes.ts`, iguais para jogador, rivais e servidor)
- `lotRoom`: um tipo repetível ainda sem nenhuma unidade tem vaga reservada; a primeira unidade nunca é barrada.
- Save com mais obras que lotes: a excedente vira **anexo** (`layout[i] = -k`, divide o lote da construção k do mesmo tipo). Continua
  produzindo, melhora, demole e pode ser movida para um lote que abrir. Ao desocupar o lote, o primeiro anexo o herda.
- Conversão determinística (revisão 12) a partir da 0.59.0 e de todas as grades antigas.

**Espaços decorativos:** 13 (`plano.py: DECOR`), sem lote, cadeado, toque ou bônus: Jardim da Rainha, Jardim do Rei, Fonte Real, Mirante
da Cachoeira, Praça do Rei Fundador, Pátio de Treino, Grande Carvalho, Memorial dos Guerreiros, Largo do Cavaleiro, Jardim do Espelho,
Colunata dos Heróis, Jardim de Pedra, Recanto do Outono. As peças altas (`decor_N`) entram na mesma ordem de profundidade das obras.

**Profundidade** (`cidade_prof` + `cidade.js: depthMap`): o Blender exporta a posição de cada ponto da pintura; o jogo soma as
silhuetas das construções. Gente, panos e chamas são escondidos ponto a ponto por torres, muros, árvores, estátuas e obras.

**Animações** (`cidade_fx`, uma folha): chama 2×16 quadros, panos 4×12, quedas 3×16, fonte 12, espuma 12, ondulação e margem. Tudo com
fase própria, só desenha o que está na tela, e na economia de energia fica parado.

**Refazer a arte:** `cenario.py prof` → `cenario.py decor` → `cenario.py 1.5 28` → `panos.py` → `mapas.py` → `acabamento.py` →
`efeitos.py` → `plano.py`. Etapas de obra: `assets/arquitetura/blender/obras.py` e `assets/construcao/compor-obras.py`.

**Medição** (Chromium sem placa de vídeo, 393×850 a 2,75×, CPU 4× mais lenta, castelo 25 cheio; não é aparelho real)
| | 0.59.0 | 0.60.0 |
|---|---|---|
| Parado | 35,6 q/s | 35,4 q/s |
| Arraste | 42 q/s, sem tarefa longa | 41 q/s, sem tarefa longa |
| Zoom | 49 q/s, pior trava 120 ms | 50 q/s, pior trava 126 ms |
| Desenho por quadro (arraste) | 2,3 ms | 1,9 ms |
| Abertura | 0,91 s | 0,85 s |
| Memória do processo em uso | 585 MB | 634 MB |

A memória subiu cerca de 50–60 MB (arte e efeitos novos); ainda abaixo dos 684 MB da 0.58.0. Em movimento, a camada viva é redesenhada
um quadro sim, outro não, e no intervalo só acompanha a câmera.

**Testes novos:** `lotes-test.js` (48 lotes, decoração não é lote, progressão sem impasse em três estratégias, anexos);
`cidade-test.py` (decoração sem toque, postos e rondas no piso certo e visíveis, oclusão por torre, aparências 1–40).
**Pendências:** aparelho Android real; a pintura não muda com o nível da muralha; GitHub não vinculado (sem commit).

## Reconstrução arquitetônica da cidade (2026-12-24, 0.59.0, versionCode 62)
Linha de base: `/tmp/cdf-v58`. Substitui a cidade em patamares da 0.58.0 e toda orientação anterior sobre névoa interna.

**Decisões**
- A cidade é uma pintura única, modelada em 3D sobre uma planta (`assets/cidade/plano.py`): castelo no alto (232 px), fosso,
  praça e pátio das armas (112), encosta e leste (72), sul (48), bairro baixo (0), lagos (−44) e rio (−84). A altura nunca
  cresce em direção à câmera, então nenhum patamar esconde o de trás. Muralha única de pedra, seis torres, portão no eixo da avenida.
- Construção em **lotes permanentes**: 66 (30 liberados no castelo 1; 34, 40, 44, 50, 56, 60 e 66 nos níveis 12 a 24).
  `s.layout[construção]` guarda o número do lote; a posição desenhada vem só da planta. Requisitos das construções não mudaram.
- Saves: `lotes.ts: migrateCityLayout` (revisão 11) converte todas as grades antigas, sempre com o mesmo resultado.
- Ruas são um grafo fixo (`ruas.ts`); obra nova acende o acesso do próprio lote. Carroças não sobem escada.
- Desenho (`cidade.js`): 30 ladrilhos guardados + camada animada. Só o ladrilho tocado por uma obra é repintado.

**Causas do travamento (0.58.0)**
1. Sair da folga da cena repintava a cidade inteira num quadro só (até ~0,88 s com CPU 4× mais lenta).
2. Névoa: até 90 imagens grandes por atualização, recorte, máscara e muralha redesenhada por cima a cada quadro.
3. Três películas de tela cheia por quadro, sombras com desfoque e degradês criados a cada quadro nos selos.
4. `hud()` chamado a cada movimento do dedo; chave da cena com `JSON.stringify` por quadro; animação CSS de `filter`.
5. Leitura e validação da partida a cada 0,55 s também durante o arraste (agora espera o gesto).

**Medição** (Chromium sem placa de vídeo, 393×850 a 2,75×, CPU 4× mais lenta, castelo 25 cheio, 5 s cada; não é aparelho real)
| | 0.58.0 | 0.59.0 |
|---|---|---|
| Parado | 25 q/s | 36 q/s |
| Arraste | 7 q/s, pior trava 862 ms | 40 q/s, nenhuma tarefa longa |
| Zoom | 10 q/s, pior trava 811 ms | 51 q/s, pior trava 113 ms |
| Memória do processo | 684 MB | 585 MB |
| Abertura | 1,23 s | 0,89 s |

**Removido:** `relevo.js`, `grid.ts`, `roads.ts`, névoa, paliçada, muros/torres por estágio, desenho da cidade clássica, cenas e
testes desses sistemas, capturas antigas da raiz. 84 artes a menos no pacote (`arte-fora.cjs` é a lista usada pelo empacotador e testes).
**Cache:** `cache.js` compara `GAME_BUILD` e descarta só câmera e cópias de página; nunca o banco `CoroasVale`. A página é lida do
próprio APK a cada abertura: não havia arte antiga guardada em disco.
**Castelo:** saiu a torre com cerca de madeira (`castelo_madeira`); faixas 1–3, 4–7, 8–10, 11–15, 16–20, 21–25, 26–40.

**Testes novos:** `lotes-test.js`; `cidade-test.py` refeito (toques, lotes, etapas de obra, gestos reais, limites da câmera).
**Pendências:** aparelho Android real; arte própria de obra das cinco construções civis e da tenda; castelo 26–40 com a mesma
aparência; a pintura não muda com o nível da muralha (só estandartes e fogos); GitHub não vinculado (sem commit).



## Reformulação visual (2026-12-24, 0.58.0, versionCode 61)
Linha de base: `/tmp/cdf-v0`. Regras, saves e grade não mudaram: tudo abaixo é apresentação.
- [x] **Cidade em patamares** (`relevo.js`): cada setor tem altura própria (3 a 0 degraus, sempre descendo para a frente),
  muros de contenção, arcadas com canal, pilares, cascatas, escada em todo ponto onde a rua cruza um desnível, praça com
  fonte, jardins, braseiros, estandartes e tropas em formação. Enfeites só em chão livre; obra nova os substitui.
- [x] **Peças modeladas em 3D** (`assets/arquitetura/blender/*.py`, Blender via `pip install bpy`), no ângulo exato do jogo
  e com as pedras pintadas do projeto. Refazer: `blender/*.py` → `render/` → `acabamento.py` → `frames/` e `arquitetura-geom.js`.
- [x] **Castelo** (`sprites.js: CASTLE_SKINS`): 1–2, 3–5, 6–7, 8–10, 11–15, 16–20, 21–25, 26–40, sobre plataforma em quatro
  estágios. Voltaram as quatro ilustrações originais que estavam sem uso (torre senhorial, pedra, nobre e real).
- [x] Salão de Guerra, Poço dos Desejos e tenda militar com arte própria em quatro estágios; 12 itens e 6 peças de equipamento
  com ícone próprio (fim da arte desenhada por código).
- [x] Interface: HUD, barra inferior, selos com tempo, molduras forjadas, menu contextual (`anel-ui.js`), Ferraria refeita,
  molduras por raridade. Câmera com inércia, transições e limite nas muralhas. Qualidade baixa/média/alta/automática.
- [x] Cena guardada com folga: arrastar desloca a imagem pronta (`art.js: baseView`). Zoom 16 → 42 quadros/s, arraste ~17 → ~18
  no navegador sem placa de vídeo; parado 60.
- [x] Servidor local: todo jogador tem planta de cidade e vê a mesma cidade nova.
- [x] **Corrigido:** o painel de treino era trocado por "Recolher desta construção · 0" após 0,5 s (`operations-ui.js: liveMenu`),
  impedindo treinar pela tela.

Testes novos: `relevo-test.cjs`, `cidade-test.py`. Memória do processo do jogo: 191 → 213 MB (Chromium de mesa).

**Pendências:** aparelho Android real; arte da obra em andamento das cinco construções civis e da tenda (usa etapas genéricas);
castelo 31–40 repete a aparência imperial; sons continuam sintetizados; consumo de fim de jogo; GitHub não vinculado.

## Consolidação multiplayer (2026-12-24, 0.57.0)

Ordem: 1 teleporte · 2 economia/desigualdade · 3 militar · 4 inventário · 5 alianças · 6 capital · 7 simulações · 8 servidor · 9 carga · 10 segurança · 11 memória · 12 visual · 13 testes/documentos.
Linha de base: cópia `/tmp/cdf-c0`.

- [x] 1 Teleporte e posicionamento dinâmico (`relocation.ts`, `teleporte-test.js`, cenário 13 do servidor). Corrigido junto: raridade "epic" aparecia como "undefined" no inventário. Ícones próprios para teleportes e bônus.
- [x] 2 Economia: a "riqueza" medida é quase toda recurso parado (saques respondem por ±0,02 do Gini; sumidouros de preço fixo reduzem mais o estoque dos pobres que o dos ricos em termos relativos). Castelo p10–p90 continua 28–31. Sem mudança de custos; pesquisa dos rivais deixou de parar enquanto guardam para a obra. O acúmulo de fim de jogo continua aberto.
- [x] 3 Viabilidade militar: o exército dependia do número de acessos (lote durava menos de 1 h). Lote máximo passa a 40% da capacidade (mesmo custo e tempo por soldado).
- [x] 4 Inventário: `items-test.js` usa os 51 itens (consumo único, reenvio, recusa sem consumo, vencimento).
- [x] 5 Alianças: pacto exige aceite (antes um líder ficava intocável sozinho); cenário com quatro clientes reais no servidor.
- [x] 6 Capital: só 4 rivais disputavam com 35 soldados (2 venciam 99%); agora há rodízio e força por castelo (`capital-dominio-test.js`).
- [x] 7 Cobertura de sistemas (`ferramentas/cobertura.js`: 13 jogadores, 60 dias, mesmos comandos do servidor): 0 estados inválidos, 0 exceções. Achado: jogador humano não conseguia reforçar aliado (só a IA). Implementado (`assist-test.js`, cenário no servidor). Nunca aceitos, por desenho: planta/demolição/tutorial (tela), `join` (legado), `support`/`pact`/`offer` (só com aliados ou rivais da IA).
- [x] 8 Servidor autoritativo: telemetria local (`flows`, `lab/metricas.cjs`); cenários de concorrência (saques
  simultâneos com queda no meio, reuniões, disputa de forte, reconexão após 30 dias): 18 no total.
- [x] 9 Carga: 10 a 1.000 conexões; folga até ~250 pedidos/s, saturação ~350/s. Cópia do mundo 2,2× mais rápida.
- [x] 10 Segurança: `lab/seguranca.cjs` (comandos aleatórios e corpos hostis) sem falha; privacidade revisada.
- [x] 11 Memória: processo do jogo 270 → 192 MB no Chromium de mesa (textos base64 soltos, bloco de texturas
  removido do documento, menos decodificação antecipada). `memoria-test.py` guarda os orçamentos.
- [x] 12 Auditoria visual (ver `AUDITORIA_ASSETS.md`).
- [x] 13 Testes, simulações (10 execuções, 0 falhas) e documentos.

**Pendências abertas (ponto de retomada):** (1) consumo de fim de jogo (estoque quadruplica do dia 365 ao 730);
(2) arte própria do Salão de Guerra, Poço dos Desejos e dos ícones desenhados; (3) escala do servidor: processar por
entidade em vez de copiar o mundo por comando; (4) teste em aparelho Android; (5) GitHub não vinculado (sem commit).
Sem APK/ZIP, versão 0.57.0.

## Economia avançada, conteúdo e multiplayer (2026-12-24, 0.57.0)

Ordem do pedido: 1 economia · 2 níveis · 3 estruturas · 4 equipamentos · 5 combate · 6 alianças · 7 capital/rankings/mapa · 8 dados · 9 servidor local · 10 simulações · 11 otimização · 12 documentação.
Linha de base: cópia `/tmp/cdf-eco0`.

- [x] 1 Economia: diagnóstico e consumo militar (regras 2026-12-24.2). Ver `BALANCEAMENTO.md`.
- [x] 2 Níveis 1–30: todo nível libera algo (`TABELAS.md`, zero alertas); 28 abre a Maestria de cerco.
- [x] 3 Estruturas: Mercado, Salão de Guerra, Ferraria, Taverna, Poço dos Desejos (motor, telas e uso pelos rivais). Testes: `estruturas-test.js`.
- [x] 4 Equipamentos: 6 peças, 4 linhas, 5 qualidades, 5 degraus, conjuntos, tetos, forja, aprimoramento, fusão e desmanche; migração do equipamento antigo. Testes: `equipamento-test.js`.
- [x] 5 Balanceamento militar: ciclo de vantagens e formações (`BALANCEAMENTO.md`, `MATRIZ_COMBATE.md`).
- [x] 6 Alianças: fundar, pedir, convidar, cargos, liderança, diplomacia (pacto e guerra), histórico e classificação; rivais usam os mesmos comandos. Testes: `alliance-test.js`.
- [x] 7 Capital (torres, reforço, ataque conjunto, fadiga), classificações e mapa (regiões, ruínas, território). Testes: `torres-`, `rankings-`, `mapa-test.js`.
- [x] 8 Dados por entidade (`entities.ts`, `entities-test.js`).
- [x] 9 Servidor local de referência (`lab/server.cjs`, `lab/teste-servidor.cjs`, 12 cenários).
- [x] 10 Simulações de 50 a 5.000 jogadores, até 730 dias (`BALANCEAMENTO.md`).
- [x] 11 Memória no navegador de teste: 886 → 832 MB (imagens em script próprio). Meta de redução maior não alcançada.
- [x] 12 Documentos.
- [x] Itens: bônus temporários de produção, ataque e defesa (`bonus-test.js`); catálogo com 47 itens.
- [ ] Itens de teleporte: **não feito**. Exige posição própria por cidade no lugar da tabela fixa de assentos.

Verificado em 2026-12-24: testes do motor e `.cjs`, fluxo sem achados, servidor (4 suítes), navegador (e2e, reenvio,
recuperação, embaixada, 400 telas, artes, vazamento) e saves 046–057. Sem Android real, sem GitHub vinculado, sem APK/ZIP, versão 0.57.0.

**Próximos passos:** posição própria de cidade (abre teleporte e mapa grande); ralo de recursos e materiais no fim de jogo;
rever retorno da estratégia militar; arte própria dos 3 itens de bônus; medir desempenho em aparelho Android.

### Medições das etapas 3 e 4 (100 jogadores, 365 dias, `ferramentas/reino.cjs`)

| Indicador no dia 365 | Antes | Depois |
|---|---|---|
| Recursos acumulados, mediana | 46,4 M | 28,2 M |
| Recursos p10 / p90 | 17,7 / 73,9 M | 13,1 / 58,8 M |
| Castelo, mediana | 32 | 29 |
| Fila de obra ociosa, castelo 26–30 | 75% | 49% |
| Falhas do motor | 0 | 0 |

Custo: a mediana de castelo caiu 3 níveis, porque os rivais agora gastam com as estruturas novas e as escolas de tropas.

Corrigido nesta etapa: rivais nunca erguiam arqueiros nem cavalaria (só infantaria, defeito anterior);
avanço longo do relógio voltou a caber no limite do teste; ícones próprios para os materiais de forja.

Verificado: testes do motor, suítes `.cjs`, navegador (e2e, reenvio, recuperação, embaixada, telas, artes,
vazamento, 10 sessões) e saves 0.46–0.57. Não testado em Android real.

## Auditoria e estabilização (0.57.0, sem APK/ZIP, versão mantida)

**Corrigido** (problema → causa → correção):
| Gravidade | Problema | Causa | Correção |
|---|---|---|---|
| Crítica | Um registro corrompido bloqueava todas as ações para sempre | `valid` falhava a cada leitura, sem reparo | `recovery.ts`: repara só o defeito, guarda o original em `quarantine`, recorre ao `backup` |
| Alta | Tela da Embaixada quebrava ao abrir (sem pactos nem propostas) | variável inexistente `w` em `frontier-ui.js: diplomacyUI` | usa `s` |
| Alta | Exceção ao concluir fila ou em turno de rival travava a partida | sem isolamento em `simulate` | modo seguro: descarta só a fila com defeito (com reembolso) ou pula o turno |
| Alta | Rivais estagnavam no castelo 10–11 | não ampliavam a produção | investem no produtor que se paga mais rápido (`realm-ai.ts: bestProducer`) |
| Alta | Ataques entre rivais paravam após o dia 3 | exército fixo pequeno; marcha ignorava a Praça de reunião; mesmo alvo reprovado repetido; Capital consumia as tropas | efetivo por capacidade (só a partir do castelo 9), `botMarchArmy` usa `marchSize`, Conquistador/Saqueador erguem a Praça, alvo reprovado fica 24 h de lado, Capital exige exército recomposto |
| Média | Texto importado chegava ao HTML sem limpeza | importação só validava | `scrubText` e oferta de cópia reparada |
| Média | Teste de progressão falhava sob carga | limite de 25 s do executor para um teste de ~19 s | limite 120 s; dois gargalos removidos (`same`, `balanceHeld`) |
| Média | Ajuste caro de estoque repetido a cada passo | sobra de arredondamento nunca fechava | sobra repartida |
| Baixa | Divisão 0/0 possível em batalha com reforço | `war.ts: cityArrival` | guarda |
| Baixa | Comando sem dados devolvia erro técnico | `act` | `INVALID` |
| Baixa | Ajustes mostrava v0.32.0 | rótulo fixo | v0.57.0 (teste atualizado) |

**Testes novos:** recovery-, rivals-, time-, building-test.js; recovery-test.py, diplomacy-ui-test.py, ui-audit.py, sessions.py.

**Resultados:** suítes CJS e 38 JS sem falhas; fluxo e aleatório sem achados; e2e sem falhas, ~60 fps; 60 sessões aleatórias (1.738 toques) sem problema; 375 telas em 5 resoluções sem problema; combate: 20.000 sorteios sem número inválido.

**Simulação longa** (parado, forte, agressor; 4 sementes): invariantes íntegros. Rivais: castelo 8 (dia 1), 11 (3), 13–14 (7), 16 (15), 18–19 (30), 22 (60), 24–25 (90). Contra um jogador rico que não se defende: até ~3 saques/dia entre os dias 60 e 90.

**Compatibilidade:** saves gerados pelos núcleos 0.46–0.57 carregam sem alteração de níveis e recursos.

**Desempenho:** simulação de 90 dias de ~63 s para ~35 s (cenário agressor, após os dois gargalos); validação 0,5 ms e turno completo 3 ms no computador de teste.

**Riscos residuais:** sem aparelho Android; sem GitHub vinculado; APKs já instalados (0.53–0.57) mantêm o travamento do relatório de espionagem; painel de desenvolvedor abre sem senha na versão offline (decisão existente); relógio do aparelho pode ser adiantado (inerente ao modo offline); rivais agem só nas primeiras 24 h de ausência; a pressão dos rivais sobre o jogador no fim de jogo é nova e pode precisar de ajuste após jogar.

---

## Expansão estratégica (sobre a 0.57.0, sem APK/ZIP, versão não incrementada)

**Concluído:**
- Correção crítica: relatório de espionagem parcial (torre do alvo maior) deixava o save inválido e travava todas as ações (presente na 0.53.0–0.57.0). `gateway.ts: valid`; saves afetados voltam a funcionar.
- Rivais: pesquisa por perfil, relação (−100 a 100) e histórico, espionagem antes de atacar com avaliação de risco, propostas de pacto, pedido de reforço, embaixada, treino em lotes pagáveis, acampamentos só com vitória provável. Aviso de espião avistado (farol 2+).
- Mapa: estoque finito por ponto (nível × 1.280), regenera em 2 h, retorno parcial devolve o resto; busca de alvos por tipo e nível. Valores Coroas, estimados.
- Toque: um identificador por comando e um reenvio se a versão mudou.

**Arquivos:** realm-ai.ts, war.ts, domain.ts, frontier.ts, frontier-ui.js, strategy.ts, gateway.ts, region.js, ui.js, menu.css; testes ai-, world-sim-, map-, spy-test.js e stale-test.py.

**Decisões:** mesmas regras e custos para rivais; dados do mapa em `veins` (opcional, sem migração); nada em nome do Clash of Kings sem fonte.

**Pendente:** Mercado, Salão de Guerra, Ferraria, Taverna, Poço dos Desejos (avaliar arte); disputa de ponto ocupado, monstros e ruínas; reunião de aliança e território; capital; missões e eventos; balanceamento longo (24 h, semana, mês por estratégia). Sem teste em aparelho e sem GitHub vinculado.

**Próxima ação:** Mercado (troca de recursos com taxa por nível) e Salão de Guerra (capacidade de reunião).

---

**Fase atual:** 3 em andamento (0.57.0: postos na aliança e 3 pesquisas de aliança; comando recusado por versão atrasada agora é reenviado uma vez, causa da falha rara ao construir/mover. Regras de aliança são Coroas, estimadas. 0.56.0: árvore da Academia com pré-requisitos em 3 ramos e 3 pesquisas novas (marcha, cofres, armadilhas); corrida do teste de navegador corrigida (e2e.py agora no projeto). 0.55.0: rivais lembram do ataque por 24 h e revidam; Saqueador escolhe o alvo com mais recursos expostos. 0.54.0: pacto de não agressão responde ao perfil do rival; regra Coroas, preços estimados. 0.53.0: espionagem em três níveis pela Torre de vigia; regra Coroas, valores estimados). Antes: 3 iniciada (0.52.0). Anterior: 2 iniciada (0.49.0). Anterior: 0 concluída no código (falta aparelho Android e repositório); 1 em andamento (0.47.0 coleta por construção; 0.48.0 motor de modificadores, fases e categorias).

**Feito na 0.46.0:** relógio atrasado não congela filas (`gateway.ts: gameNow`); painel protegido/exposto; tenda com 4 estágios provisórios (`sprites.js: paintTent`); texto de reembolso usa `ECONOMY.refundRate`; testes antigos atualizados (1 aposentado em `lab/aposentados`); MATRIZ.md.

**Feito na 0.47.0:** acúmulo, teto de 10 h e coleta por construção (`domain.ts: held, collectUnit`), migração automática, `units-test.js`.

**Feito na 0.48.0:** `modifiers.ts` (fontes de produção, ataque, defesa, carga e tempos; resultados idênticos aos anteriores), fases e categorias em `economy.ts`, painel "Bônus ativos", filtros por categoria, contador de construções corrigido (/17).

**Feito na 0.49.0:** `military.ts` (degraus 1–10 por classe, promoção, registro único de tropas), combate considera o degrau, bots promovem, migração.

**Feito na 0.50.0:** `combat.ts` (motor puro sem sorteio, registro por rodada), armadilhas (capacidade pelo muro, fila, consumo, espionagem, bots).

**Feito na 0.51.0:** especializações de infantaria, arqueiros e cavalaria (`military.ts: BRANCHES`), teste do excedente do hospital. Fase 2 concluída no escopo adaptado (degrau único por classe; bots não se especializam).

**Feito na 0.52.0:** `realm-ai.ts` (4 perfis de reino, especialização e armadilhas por perfil, estados de marcha), perfil visível no governante e na espionagem.

**Decisões:** a personalidade deriva da posição do reino, sem novo campo no save.  um degrau por classe (degraus não convivem na mesma classe); multiplicadores e custos estimados.  `stock` segue como total por recurso e `held` guarda a parte de cada produtor; portão 6 aguarda arte.

**Pendente:** bônus de formação, clã e tendas ainda fora do motor central; portão 6; arte final da tenda; itens Parcial/Ausente da MATRIZ.md.

**Próxima ação:** Teste em aparelho; depois completar a Fase 3 (mapa vivo; rivais ainda não propõem pactos).

## Auditoria avançada (0.57.0, sem APK/ZIP)

Linha de base desta etapa: /tmp/cdf-audit1. Sem GitHub conectado.

Corrigido:
- Recuperação de saves (recovery.ts): registro duplicado devolvia tropas/recursos de graça; castelo ilegível rebaixava
  todas as construções; um número ruim na disputa da capital trocava o rival inteiro; vários campos pequenos deixavam o
  save irrecuperável. Cópia preservada em `quarantine` e histórico em `recoveryLog`.
- Rivais decidiam a cada 15 min e chegavam ao Castelo 24–25 em 90 dias; a regra de diferença de nível deixava o jogador
  comum praticamente sem sofrer saques. Agora há três ritmos (1 h, 4 h, 8 h).
- Proteção e agressividade centralizadas em `PVP` (war.ts): trégua 8/16/24 h, perda pesada, um ataque a caminho por vez,
  castelo mínimo 8, rotação do atacante; atacar encerra a própria trégua.
- Arqueiro perdia para a infantaria que deveria contra-atacar: ataque 14→16, vida 19→22, vantagem +20%→+70%.
  Guarnição de acampamentos ajustada para manter a mesma dificuldade.
- `DEV_TOOLS` (admin.ts): chave única para desativar as ferramentas numa versão de produção (ligada).

Testes novos: invariants, recovery-fuzz, admin, protection, balance, march-stock; leak-test.py, assets-audit.py,
balance-sim.js (perfis de jogador: `cat core.js balance-sim.js | PERFIL=casual SEMENTE=0 DIAS=180 node`).
Correções em testes: building-test nunca demolia nada; recovery-test exigia o reembolso indevido.
Aviso: a simulação da etapa anterior dava tropas de graça e truncava recursos; o "3 saques por dia" veio dela.

Resultados: suíte completa sem falhas; 120 sessões de navegador (3.444 toques) sem problemas; 375 telas; saves
0.46–0.57 carregam sem alteração de níveis/recursos; simulação de 60 dias 20,7 s → 5,5 s; 1 dia offline 357 → 109 ms.

Pendente/limites: sem aparelho Android; rivais não avançam além de 1 dia de ausência (desenho existente); perfis com
exército não são atacados (rivais recusam luta perdida); horário é do aparelho (sem servidor).

## Orientação a MMO (0.57.0, regras 2026-12-24.1, sem APK/ZIP, sem GitHub)
Linha de base: /tmp/cdf-mmo0.
Feito: regras centralizadas (rules.ts); comandos separados da persistência (commands.ts); proteções universais, redução
de saque e combate rebalanceado; marcha refeita; avanço de tempo no painel; rivais evoluem em ausências longas;
catálogo de itens com origem; arte decodificada sob demanda; simulador de reino; documentos ARQUITETURA_MMO,
REGRAS_DO_JOGO, BALANCEAMENTO, PESQUISA_MMO, TABELAS, MATRIZ_COMBATE.
Testes novos: admin-time-test.js, marchas-concorrencia-test.js.
**Próximo ponto de retomada**: (1) ralo de recursos tardio; (2) estado por entidade e módulos; (3) aliança humana e
capital de temporada; (4) equipamento completo; (5) teste em aparelho Android.

Verificação final (24/12/2026): todos os *-test.cjs, 46 testes de motor, fluxo-test; navegador: e2e, stale, recovery,
diplomacy-ui, ui-audit (375 telas), assets-audit, leak-test (sem vazamento), 30 sessões aleatórias sem problemas (a
rodada de 40 foi cortada por tempo); saves gerados por 0.46–0.57 abrem sem alterar recursos, tropas e níveis (o farol
é concedido automaticamente) e seguem válidos após 1 dia (`ferramentas/compat-saves.sh`, usa as cópias em /tmp).
Arte sob demanda (Chromium de mesa emulando celular): abertura 4–5 s → 1,6–1,9 s; memória do navegador ~1,2 GB → 0,83 GB.
