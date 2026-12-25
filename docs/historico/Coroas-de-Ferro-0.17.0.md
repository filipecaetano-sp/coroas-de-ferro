# Coroas de Ferro — 0.17.0
**20/12/2026 · Android versionCode 18**

## Paisagem e mapa
- Mundo original de 512 × 512 posições preservado. Arte nova: 9 sprites transparentes, com duas colinas pequenas, duas montanhas médias, duas cordilheiras grandes, bosque, lago alpino e brejo.
- 4.424 paisagens planejadas deterministicamente: 2.193 colinas, 562 montanhas médias, 465 cordilheiras grandes, 749 bosques e 455 áreas aquáticas.
- Formações com dimensões e perfis variados e regiões climáticas; árvores, recursos e caminhos existentes preservados. O planejamento respeita cidades, fortalezas, pontes, águas, distrito imperial e recursos. Nenhuma decoração é colocada numa posição lógica ocupada; decorações não bloqueiam cliques, marchas ou coleta.
- Textura de relevo sem repetição quadrada visível, variações regionais de vegetação, altitude, umidade e tons de solo, rios sinuosos, estradas mais discretas e movimento ambiental de aves e água.
- Capital de 1.600 unidades, campo protetor e as 653 posições imperiais reservadas da versão anterior inalterados. A geografia não cria prédios ou árvores no escudo.
- Três texturas geográficas pré-calculadas mais nove sprites; 255 imagens no pacote. Todos os arquivos-fonte originais do novo atlas estão incluídos no ZIP.

## Câmera e ajuste visual
- Visão regional e estratégica continua usando o terreno e as ilustrações reais, em vez de quadrados abstratos de cor. A quantidade de elementos exibidos é reduzida por nível de detalhe; os grandes marcos são destacados no zoom distante.
- Limite de zoom afastado encaixa o reino inteiro de acordo com a largura e altura da tela; a câmera recentraliza no extremo. Limite superior 4,5× preservado.
- Botões de zoom mais graduais, gesto de pinça e roda do mouse preservados. Navegação do mapa mais compacta.
- Minimapa geográfico com marcadores da cidade, da capital e das coordenadas atuais.

## Verificação
- 19 suítes automatizadas de domínio e interface aprovadas; testes específicos de geografia (todas as 4.424 posições vazias e sem invasão do distrito protegido), câmera em quatro formatos de tela, integração dos 255 assets, disparo de ações e limite de recursos.
- Renderizações reais da cena em Canvas: capital, montanhas, região e reino inteiro. Após pré-calcular fundo e minimapa, a primeira cena no renderizador de validação levou aproximadamente 0,47 s (antes, aproximadamente 6 s com geração de relevo em tempo de execução). Esses tempos não são um benchmark do celular.
- Migração do APK 0.16.0: duas campanhas, construções, tropas, recursos, inventário e estoque fracionário preservados. Duas suítes de API HTTP/SQLite aprovadas, contemplando duas contas, permissões, idempotência e persistência.
- APK com mesma identidade Android e certificado anterior, versão 18, código nativo preservado, HTML incorporado conferido. Projeto continua offline; servidor de laboratório não publicado.
- Não foi possível instalar e executar a aplicação em um aparelho Android físico neste ambiente. O encaixe do HUD e o desempenho real no POCO ainda precisam de validação em dispositivo.
