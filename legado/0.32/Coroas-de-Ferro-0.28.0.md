# Coroas de Ferro 0.28.0 — Movimento e fumaça volumétrica
21/12/2026 · Atualização visual

## Novos assets
- 48 imagens originais: 16 poses de marreta, oito de picareta, oito de caminhada transportando madeira e 16 nuvens de poeira (densas, verticais, rasteiras e dispersas). Três atlas WebP com células uniformes e margens transparentes; PNGs individuais, pranchas originais e manifesto no pacote.
- Operários com pivô nos pés, escala uniforme por sequência e temporização não linear: preparação, levantamento, aceleração, contato, seguimento e recuperação. Não se misturam poses humanas por transparência, evitando membros duplicados. O deslocamento de transporte acelera/desacelera e os passos acompanham a distância percorrida.
- Fumaça volumosa proporcional ao edifício, em construção e demolição, com intensidades distintas por fase. Efeito de contato sincronizado com as ferramentas, deriva, expansão, transparência graduada e encerramento suave. Transição de fases com poeira, sem sobrepor duas arquiteturas. Muralha em reparo e chaminés também usam arte nova.
- Funciona nas 16 construções, respeitando os bloqueios de demolição existentes. Progressão e duração das obras não foram modificadas.

## Performance
- Três texturas novas em vez de 48 separadas; sem listas acumuladas de partículas, filtros de desfoque em tempo real ou simulação fora da câmera. Até seis nuvens contínuas por obra próxima (sete em desmonte), duas ao afastar a câmera, uma estática no movimento reduzido. Efeitos de golpe e transições têm limites separados.
- Cache de cidade reutilizado, rAF com relógio absoluto, agendamento 60/30 FPS sem deriva acumulada. Validação sintética para telas de 30, 60, 75, 90, 120, 144 e 165 Hz. Isso não é uma medição de FPS em aparelho físico.
- Crescimento do APK em 545.815 bytes (~0,52 MiB); os três WebPs novos ocupam 540.828 bytes.

## Pesquisa técnica aplicada
- MDN: https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame — movimento por timestamp, não contagem de quadros.
- MDN: https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas — reaproveitamento de texturas e cache.
- Unity: https://docs.unity.com/en-us/engine/6000.3/manual/visual-effects/particle-systems/particle-system-modules/part-sys-tex-sheet-anim-module — atlas divididos em regiões.
- Unity: https://docs.unity.com/en-us/engine/6000.7/manual/visual-effects/particle-systems/particle-system-modules/part-sys-color-over-life-module — opacidade durante a vida de cada partícula.
- Godot: https://docs.godotengine.org/pt-br/4.x/classes/class_spriteframes.html — duração distinta para quadros.
Princípios implementados no motor Canvas existente, sem migrar de engine.

## Validação
- 48 células WebP únicas, alfa e bordas, todos os quadros acessíveis, cadência, emissão limitada e movimento reduzido.
- 768 cenários de construção e 512 de demolição em Canvas; cidade com três obras, dano/reparo de muralha, máscaras de toque e liberação de lotes. Vídeo de oito segundos a 30 FPS renderizado pelo motor.
- Regressões de domínio, economia, progressão, mapa/estradas, localização e inventário aprovadas. Migração a partir do APK 0.27.0 aprovada no teste revision-test.cjs. APK conserva pacote, DEX e certificado; HTML interno coincide com versão independente.
- Não foi possível executar Chromium nesta sessão (binário indisponível), nem medir FPS no POCO X6 Pro. Testes gráficos com Canvas real através de biblioteca de renderização, não testes físicos de GPU/bateria.
