# Coroas de Ferro 0.23.0 — Estradas do Reino

## Rede viária original

- Reino 512 × 512: substituição das faixas paralelas por uma malha conectada de trilhas, estradas regionais de terra e calçadas reais de pedra.
- 6.804 cadeias de vias: 2.045 trilhas/acessos, 3.569 estradas regionais e 1.190 segmentos encadeados de via real.
- Planejamento determinístico A* em meia-célula, com 1.369 polos regionais, junções compartilhadas, simplificação de trechos e curvas arredondadas verificadas contra obstáculos.
- 13 cidades e 1.018 fortes/acampamentos conectados; todas as 86 pontes com cabeceiras de ambos os lados. Dois componentes terrestres conectados pelas travessias.
- 304 segmentos de ponta sem destino removidos. 21 ligações regionais diretas descartadas por obstáculos; as duas malhas terrestres permanecem conectadas.
- Montanhas, lagos, demais paisagens e reserva da capital mantidos fora das vias. A reserva de cabeceiras foi reforçada na geração do cenário.
- 874 elementos de estrada posicionados por semente estável: placas, marcos, muretas e carroças decorativas.
- Vias se unem por continuidade geométrica; não há repetição de tiras retas por toda uma linha de células.

## Assets e renderização

Seis novas texturas WebP: pavimento, mip de pavimento e quatro acessórios RGBA. Os dois PNG originais permanecem em assets/estradas. Terrenos, rio, ponte e demais ilustrações da versão 0.22.0 reutilizados. Índice espacial, visibilidade por zoom, materiais com mip e cache de cena evitam calcular caminhos a cada quadro. A rede não aparece como ruído no zoom de reino inteiro.

## Compatibilidade

APK 0.23.0 (versionCode 24), com mesmo identificador, certificado de assinatura e DEX da 0.22.0. A lógica de marchas, tempo de viagem, economia, evolução, recursos e dados de campanha não foi modificada. A denominação visual da célula de estrada agora segue a malha real. Instale por cima da versão anterior; a migração foi testada com dois estados de campanha.

## Validação

- 62.765 segmentos de vias verificados independentemente para não atravessar paisagens ou a reserva da capital; limites do reino e aproximações ao rio verificados.
- 6 texturas decodificadas; transparência dos acessórios e bordas periódicas dos materiais verificadas.
- Seis renderizações reais de Canvas em zooms e regiões diferentes, captura do cache.
- Suítes de domínio, economia, progressão, inventário, atividades, combate, capital, localização, câmera, artes, migração e API local aprovadas.
- Cache: 24 movimentos de câmera com zero novas renderizações estáticas; 18 mudanças graduais de zoom com uma nova renderização. Renderização direta do rio em laboratório: 47,42 ms na 0.22, 49,61 ms na 0.23; não é medição de FPS Android.
- APK validado em ZIP, payload HTML, DEX e assinatura v2, com versão confirmada.

Limite: a rede é visual/decorativa. Não foi alterado o trajeto de marchas do motor nem aplicado bônus de velocidade. Não foi possível medir FPS ou instalar num Android físico nesta sessão.
