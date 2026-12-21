# Roadmap — Coroas de Ferro

Checklist real baseado na Seção 7 e nas prioridades pós-v0.32.0.

## Status dos itens da Seção 7
| Item | Status atual | Observações |
|---|---|---|
| 7.1 Câmera e zoom | Aprimorado nesta etapa | `fortressBounds()`, `townMinZoom()`, pan limitado ao perímetro, transições suaves, remoção de `hud()` por pixel e pinça mobile com clamp de fator. Validar em Android físico. |
| 7.2 Muralhas | Aprimorado nesta etapa | Escala/altura e sobreposição ampliadas em `fortressParts()` + sombra de contato em `drawFortressLayer()`. Perímetro e portão preservados. |
| 7.3 Névoa e expansão territorial | Aprimorado nesta etapa | Mantida exclusivamente interna, exterior visível. Composição otimizada (`scale` 0.58 / 0.42 eco, ~7 Hz, 10 anéis de transição alfa). Medir ganho real de FPS no POCO X6 Pro. |
| 7.4 Estradas e terreno | Aprimorado nesta etapa | `scenicTracks()` refatorado para curvas quadráticas suavizadas, variações determinísticas de largura/tonalidade, marcas de passagem e pedras marginais em cache estático. |
| 7.5 Progressão inicial e tempos | Aprimorado nesta etapa | Parâmetros centralizados em `ECONOMY` (`pioneerBuildBase`, `pioneerCastleSec`, `pioneerBuildGrowth`). Nível 1 leva segundos; escalonamento matemático até nv. 10. Revisar equilíbrio completo com `pioneer-test.js`. |
| 7.6 Aceleradores de construção | Verificado (funcional) | `inventory.ts` já valida posse, limites, tempo restante não negativo e fila compatível. Adicionado atalho direto (`⚡`) nas barras de obra no mapa. |
| 7.7 Barras de progresso | Aprimorado nesta etapa | Barra 6px arredondada com borda escura, preenchimento âmbar/dourado, etiqueta de fase condicional ao zoom e ícone de aceleração rápida em edifícios e no Portão/Muro. |
| 7.8 Trabalhadores e animações | Aprimorado nesta etapa | Pausa de carga/descarga, sincronização à distância percorrida e balanço sutil de passo sem rotação artificial para carrinho de mão e carroça. |

## Pendências técnicas prioritárias
1. **Gerar e assinar APK `0.32.1` (`versionCode="34"`)** com a keystore original (`KEY` e `KEY_PASSWORD_FILE`), preservando `br.com.valedouro.coroas.v2` (`python` + `cryptography 51.0.1` já instalados; `android/wrapper.zip` presente).
2. **Corrigir mock de `economy-ui-test.cjs`** (incluir stubs `architectureName`/`architectureRange` pré-existentes da v0.31/0.32).
3. **Validação física Android (POCO X6 Pro, 12 GB RAM)**:
   - FPS da névoa animada e das estradas/natureza em zoom amplo e próximo.
   - Ergonomia da pinça de zoom, arraste, seleção e posicionamento de prédios.
   - Atualização de APK preservando saves e assinatura original (v2).
3. **Evolução visual futura**:
   - Revisar sprites de `workfx_cart` para quadros de roda dedicada caso desejado em uma etapa de arte futura.
   - Detalhes arquitetônicos adicionais nos níveis pares de construções intermediárias.
4. **Evolução online futura**:
   - Migrar protótipo `lab/` (HTTP/SQLite) para backend autoritativo com autenticação real, permissões administrativas server-side, TLS e banco transacional.
