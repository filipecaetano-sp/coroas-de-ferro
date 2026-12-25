# Coroas de Ferro 0.29.0 — Cidade habitada
21/12/2026 · APK versionCode 30.

## Construção e demolição
A emissão contínua de poeira foi substituída por rajadas com envelope de opacidade suave e dispersão rente ao solo: obra padrão 1,18 s a cada 5,30–6,34 s (pelo menos 4,12 s limpos), desmontagem 1,50 s e acabamento 0,82 s, com intervalos ainda maiores. Cada obra tem fase temporal própria. No modo econômico/reduzido não é emitida poeira de obra. A fumaça discreta de estruturas concluídas (chaminés) continua separada. Impactos, marretas, transporte e transições de estágio foram preservados.

## População
- 80 novas poses originais distribuídas em cinco atlas transparentes, com ciclos de caminhada de frente e de costas, passos alternados, mudança de direção, repouso, gestos, transporte de cestos/caixas e patrulhas.
- Castelo: nível 1 = 6; 2 = 7; 5 = 33; 10 = 153; 20 = 711; 30 = 1.720; 40 = 3.200 habitantes. A curva é monotônica e o total é mostrado na tela de evolução do governante.
- Percursos são recalculados quando a cidade muda. Os caminhos conectam lotes, com passeios adicionais para distritos mais desenvolvidos; personagens usam trajetos, velocidades e fases individuais determinísticos. As silhuetas das construções ocultam corretamente figuras atrás delas.
- 3.200 habitantes virtuais no máximo, não 3.200 desenhos simultâneos. Por quadro, selecionam-se no máximo 200 candidatos em zoom normal, 140 no intermediário, 85 panorâmico e 45 em modo reduzido (poses fixas); culling descarta os fora da câmera. O total não adiciona consumo de recursos, tropas ou novas regras econômicas.
- Cinco WebP com 80 quadros; o empacotamento completo contém 504 texturas. 

## Testes e limitações
Teste das 40 fases de crescimento, 80 quadros únicos e transparências, todos os perfis e estados, caminhos válidos, oclusão, orçamento de renderização e modo reduzido. Teste real via Canvas da cidade: 7 pedestres no nível 2; 118 no nível 40, visão ampla; 144 em aproximação, nas cenas de validação. Teste temporal: períodos sem uma única partícula de obra; limites de 30/60 FPS na cadência do renderizador, não uma medição física. Regressões de domínio, inventário, geografia, estrada, progressão e demolição aprovadas. Migração real de duas campanhas salvas do APK 0.28.0 aprovada. APK assinado com o certificado original e HTML interno verificado. Nenhum aparelho Android utilizado para medir FPS ou instalação física; prévias geradas com o renderizador Canvas a partir dos assets de produção.
