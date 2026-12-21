# Geografia original
Atlas RGBA 1536 × 1024, nove artefatos: duas colinas, duas montanhas médias, duas cordilheiras grandes, bosque, lago alpino e brejo. Imagem gerada originalmente para Coroas de Ferro. Coordenadas de recorte baseadas nas silhuetas alfa do atlas, com corredores independentes. WebP com alfa para o jogo. Nenhum elemento externo de outros jogos.

A distribuição regional é calculada por geography-plan.cjs. O arquivo locais.json registra a posição, largura e identidade de cada ilustração. O plano respeita alvos existentes, cidades, recursos, fortes, a zona imperial e demais decorações. A geografia é camada visual: não altera a economia, as rotas nem o estado salvo.

As três imagens pré-calculadas (02-Relevo, 03-Grama, 04-Minimapa) são geradas pelo próprio algoritmo visual do reino antes da distribuição e comprimidas em WebP durante o build. Para regenerar, execute `node terrain-render.cjs --regenerate` em ambiente com @napi-rs/canvas e as texturas compiladas; então execute `bash build.sh`. Nenhuma dependência Canvas externa é necessária durante o jogo.

Atualização 0.18.0: o material 03-Grama legado não é carregado no jogo. O mapa utiliza os originais de assets/terreno e o material compilado em ground-pack.cjs. O comando de regeneração histórico da versão 0.17.0 não se aplica à nova textura. A tabela de classificação e nível das células é compilada pelo planejador a partir do domínio.
