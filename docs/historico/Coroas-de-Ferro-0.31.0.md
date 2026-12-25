# Coroas de Ferro 0.31.0 — A fortaleza por dentro
21/12/2026

## Recinto e progressão
A vista da cidade representa o interior da fortaleza do jogador. O edifício real é agora o **Salão do trono**; o castelo externo continua sendo exibido no mapa do reino. A cidade tem muralhas contínuas, torres, portão clicável e zonas de expansão. O muro mantém seu próprio nível e suas funções de defesa e reparo; o perímetro inicial de madeira existe antes do primeiro melhoramento.

O terreno interno possui grade de 80×80. Do nível 1 ao 11, o recinto inicial oferece 676 células dentro da margem de segurança; nos níveis 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38 e 40 aumenta automaticamente. No nível 40, são 5.476 células no recinto. São células, não 5.476 edificações: os limites de construções dependem do catálogo e do tamanho de cada lote. As áreas bloqueadas são protegidas contra construções e exibem o nível necessário ao tocar. O salão e o muro têm posição fixa. O jogador pode afastar a câmera ou centralizar a sede real.

## Arte original
86 recortes novos: 12 salões do trono, 12 trechos de muralha, 12 torres, 12 portões, 6 massas de névoa e 32 construções/elementos decorativos de eras real e imperial. São 12 estágios arquitetônicos para os 40 níveis, com 40 receitas graduais de altura e escala das muralhas, não 40 ilustrações independentes de cada edifício. As artes das construções anteriores continuam disponíveis; os 16 tipos do catálogo têm seleção visual por nível.

A névoa cinza densa é animada, com transição suave ao liberar regiões. Novos distritos incluem praças, caminhos e pequenas edificações decorativas; estas não consomem lotes nem geram recursos, e cedem espaço quando uma construção funcional ocupa o local. As animações de pedestres, obras e demolições existentes foram preservadas.

## Implementação e testes
- Cache de terreno e muralhas estáticas, limite adaptativo de partículas e opção de movimento reduzido.
- 616 texturas WebP no pacote final de execução.
- Migração do APK 0.30.0: preservação das construções, níveis e progresso; reposicionamento somente quando necessário.
- 40 níveis, 15 expansões, restrições de lotes, 16 construções migradas, 86 recortes verificados e 40 receitas de muralhas.
- Renderização em Canvas real nos níveis 2, 12 e 40, com captura visual do palácio imperial; ausência de névoa ao atingir o nível 40.
- 1.280 cenários de construção e demolição; múltiplas obras simultâneas, população adaptativa e testes de regressão.
- APK 0.31.0 (versionCode 32) verificado estrutural e criptograficamente com o mesmo certificado da 0.30.0.

Não houve execução em Android físico ou medição direta de FPS no aparelho. Os resultados não constituem garantia de desempenho em todos os dispositivos.
