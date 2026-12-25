# Coroas de Ferro 0.30.0 — Cidadela
21/12/2026

## Atualização
- Identidade visual original de estratégia medieval: bronze, aço, couro verde, 16 novos medalhões, seis cidadelas e quatro materiais.
- Recursos numéricos no HUD mais compacto; navegação ilustrada; nomes disponíveis por acessibilidade, toque prolongado e configuração de legendas. Textos de confirmação, custos, detalhes e estados vazios permanecem legíveis.
- Castelo: níveis 1–2, 3–6, 7–12, 13–20, 21–30 e 31–40. Área de 3×3 para 5×5; construção de outras estruturas não é permitida sobre o lote.
- Migração 0.29: mantém lotes compatíveis; reposiciona somente lotes conflitantes; preserva recursos, inventário, níveis, atividade em fila e tropas. Sem alterar as regras de economia e combate.
- Muro é o nome da construção em todos os níveis; pavimentação em pedra, identificadores numéricos e escudos existentes visíveis no reino.
- Assets novos recortados, WebP empacotado localmente, sem dependência de servidor de imagens. Total de 530 texturas.

## Validação executada
- APK compilado e assinado, estrutura ZIP, alinhamento, DEX, HTML e assinatura v2 verificados.
- Migração do APK anterior em duas partidas, mais cidade antiga de 16 edificações com lote em conflito.
- 26 artes validadas: dimensões, PNG e WebP, assinaturas únicas, seleção de seis fases.
- Templates reais HUD cidade e reino, cinco atalhos, 16 construções, filtros, inventário e zoom.
- 768 casos de construção + 512 de demolição com Canvas; população em 40 níveis e 80 quadros de pedestres.
- Rede de 6.804 cadeias, 86 pontes, 63.787 segmentos validados contra obstáculos e capital; cache de mapa e seleção.
- Regressões de economia, inventário, itens, guerra, atividades, progresso, fronteira, estratégia, interface e tradução.

## Limitações da validação
O teste do Canvas usa o renderizador real do jogo em ambiente de laboratório. Não houve execução no Android físico ou navegador Chromium. O layout interativo e FPS no POCO ainda precisam de confirmação real. Os recursos gráficos são originais, não extraídos do jogo comercial utilizado como referência de gênero.
