# Coroas de Ferro — 0.18.0
**20/12/2026 · Android versionCode 19**

## Nova arte do mapa
- Integradas as duas texturas de pradaria e campo seco, originais de 1254 × 1254. Compilação do material com mistura irregular, transições suaves e continuidade das bordas. Dois níveis de detalhe WebP, adequados à escala de câmera.
- Os 16 recortes RGBA de vegetação, flores, capim, pedras, musgo, galhos e solo são selecionados deterministicamente em células vazias e fora de estradas, rios e distrito protegido. São visuais, sem colisão ou alvos extras.
- Preservados o reino 512 × 512, a capital de 1.600 unidades e o escudo com 653 posições reservadas. As 4.424 paisagens foram planejadas novamente com uma restrição adicional contra lagos/brejos sobre estradas (226 lagos e 202 brejos). Cidades, recursos, fortalezas, marchas e coordenadas lógicas não se movem.
- Visão regional com amostra de recursos e acampamentos reais, evitando um fundo vazio ao afastar. Total de 272 assets no jogo.

## Renderizador e desempenho
- Cena estática com cache delimitado por uma área de navegação maior que a tela. OffscreenCanvas quando disponível e canvas destacado como fallback; não depende de WebGPU, servidor, CDN ou conexão.
- A superfície é carregada na camada gráfica uma vez por reconstrução. Transformações CSS translate3d + scale movem a imagem durante pan e pinça. A camada de rótulos mantém texto em tamanho legível e os alvos são reprojetados para as novas coordenadas. A camada transparente de efeitos/marchas é atualizada separadamente, em até 30 FPS; efeitos decorativos pausam durante o gesto.
- Recompila a superfície só quando sai da margem do cache, muda significativamente o zoom/LOD, muda o conteúdo do mundo ou a escala de resolução. Sem reconstrução ou cópia de toda a superfície em frames ociosos. Máximo de aproximadamente 3,6 milhões de pixels por superfície de cache.
- Índice espacial para as 4.424 paisagens, tabela visual de tipo/nível compilada do motor para todas as 262.144 células, lotes de estradas, culling de marchas, cache limitado de versões menores de sprites, redução de sombras e de leituras de pixels não interativas.
- Atualização incremental das coordenadas e do minimapa em requestAnimationFrame, sem reconstruir todos os controles a cada gesto. Opções de qualidade Automática, Alta e Economia. Automática limita a resolução pelo orçamento de pixels e pode reduzir a escala após quedas sustentadas de cadência durante o gesto.
- A base continua Canvas 2D + compositor CSS com compatibilidade WebView; OffscreenCanvas aqui é usado no thread principal, não em um worker separado.

## Medição comparativa
Viewport de teste 412 × 915, DPR 1,5, renderizador Canvas nativo de laboratório; comparação com o código da versão 0.17.0. Cache inicialmente aquecido em ambas as medições:
- Arrastar: 24 frames/movimentos; reconstruções de 24 para 0; trabalho médio de CPU/Canvas de 28,30 ms para 0,32 ms.
- Pinça: 18 movimentos; reconstruções de 18 para 1; trabalho médio de 29,33 ms para 3,26 ms (inclui uma reconstrução).
- Arrastar na capital: 18 movimentos; reconstruções de 18 para 0; trabalho médio de 33,43 ms para 0,39 ms.
- A comparação nova mede o trabalho de CPU e Canvas de rótulos/cache, e não mede o tempo do compositor CSS/GPU real. Não representa uma promessa de FPS em smartphone. Uma reconstrução ao entrar em área nova ainda pode causar um pico pontual.
- Resultados brutos em Desempenho-0.18.0.json; validação em realm-cache-test.cjs.

## Validação e entrega
19 suítes de domínio e UI aprovadas; suíte adicional com Canvas real verificou correspondência das 262.144 células, reprojeção de clique, reutilização do cache, limites de tela, mudança de estado, níveis de zoom e limite de memória. Renderizadas cenas próximas, capital, região e reino inteiro. Duas suítes HTTP/SQLite e migração de duas campanhas do APK 0.17.0 aprovadas. APK assinado com o mesmo certificado e identificador, versão 19; HTML embutido correspondente. O progresso deve ser preservado por atualização direta; mantenha um backup por precaução.

Não foi possível rodar Chromium real (executável ausente no ambiente) nem instalar no Android físico. A qualidade real, a aceleração de composição e FPS no POCO X6 Pro serão verificados no aparelho pelo jogador.

## Referências técnicas consultadas
- MDN, Optimizing canvas: https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas
- MDN, Tiles and tilemaps: https://developer.mozilla.org/en-US/docs/Games/Techniques/Tilemaps
- MDN, OffscreenCanvas: https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas
- web.dev, high-performance CSS animations: https://web.dev/articles/animations-guide
