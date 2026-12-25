# Coroas de Ferro 0.27.0 — Construção e demolição animadas
21/12/2026 · Atualização visual original

## Artes e movimento
- 48 novos sprites inéditos em três pranchas: 16 edifícios parcialmente desmontados, 16 estados de entulho/fundação, oito poses de operários (quatro com marreta e quatro com picareta), quatro sprites de transporte (carrinho cheio em dois passos, vazio e trabalhador levando madeira) e quatro materiais/decalques (telhas, pedras, vigas e solo).
- Total do pipeline: 110 texturas de obras e demolição (62 da versão 0.26.0 + 48 novas); 496 texturas gerais. PNGs transparentes e WebP incorporados ao APK.
- Quatro quadros de ação por ferramenta com pés ancorados e impactos; trajetórias de transporte; remoção de entulho, guindaste com elevação, névoa de impacto, transição curta de fases e desaparecimento de decalques no fim. As obras fora da câmera não animam.
- Quatro fases da demolição: preparação, desmontagem, remoção de materiais e limpeza. Níveis altos preservam a arquitetura da era original durante o desmonte, em vez de substituir o edifício por uma ruína genérica de baixo nível. Se a obra reduz o nível sem eliminar a construção, a arquitetura de destino é revelada no acabamento. Edifícios de nível 1 que podem ser removidos mostram os dois estágios específicos de demolição.
- Muralhas com dano grave nas eras intermediárias exibem arte danificada; vigas/entulho em outras eras. Reparos, demolições concluídas e obras novas canceladas acionam efeitos breves. Reparo permanece instantâneo na simulação, como na 0.26.0.

## Demolição jogável e segura
A partir do Castelo 3, o menu de cada edifício elegível oferece “Demolir um nível”, com confirmação específica, sem reembolso de recursos. A ação ocupa uma fila de obra, dura 12% do tempo de construção do nível retirado (mínimo 15 s, máximo 4 h), aceita os aceleradores de obras e pode ser cancelada. O nível só muda após concluir; ao chegar a zero, o lote é liberado. O castelo e o nível mínimo de estruturas essenciais são protegidos. A arte de demolição do castelo é incluída no catálogo e no pacote de assets, não permite voluntariamente demolir o castelo no jogo. Bloqueios protegem pré-requisitos, pesquisas, limites de tropas, estoque, leitos, territórios e atividades em andamento. Revalidação na conclusão interrompe a demolição se o estado mudou. Reconstruir um nível demolido não permite repetir experiência, progresso de atividade ou bônus de primeira construção.
Economia e progressão anteriores preservadas. Não há incêndios, destruição aleatória de edifícios nem perda automática de níveis por ataque; dano segue a regra existente da muralha.

## Validação
- 768 cenários Canvas real de construção, 512 de demolição, todos os tipos e fases, modos normal/econômico; 110 texturas originais e derivadas com alfa verificadas.
- Testes de cidade real: três obras, estágios de demolição, toque por máscaras de alfa, lote liberado, dano e reparação de muralha. As transições são calculadas no relógio visual sem reconstruir a camada estática a cada quadro.
- Teste de domínio: confirmação, fila, cancelamento, conclusão offline, downgrade, liberação do lote, proteção de capacidade e pesquisa, XP não duplicado e validação do save.
- Regressão de domínio/mapa/interface e API de duas contas; migração do APK 0.26.0; assinatura v2 e DEX idênticos; HTML independente e embarcado idênticos; arquivo ZIP íntegro.
- APK: 20.024.049 → 21.679.231 bytes (cerca de 1,66 MB a mais). Package br.com.valedouro.coroas.v2, versionCode 28.
- Não foi executado em dispositivo Android físico nem medido FPS no POCO X6 Pro. As imagens e o vídeo são renderizações reais do motor no ambiente de testes, não capturas de um celular.

## Arquivos
- Demolicoes-0.27.0.png: catálogo dos quatro estágios de todos os edifícios.
- Construcoes-0.27.0.png: catálogo de construção atualizado.
- Cidade-Demolicao-0.27.0.png: canteiro da cidade renderizado.
- Obras-Animadas-0.27.0.mp4: comparação de construção e demolição.
- assets/demolicao: originais, recortes e manifesto. compile-demolicao.py reproduz os recortes; pack.cjs gera WebP.
