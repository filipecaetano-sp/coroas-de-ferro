# Coroas de Ferro — 0.16.0
**20/12/2026 · Android versionCode 17**

## Mapa ampliado
- 512 × 512 posições (262.144), contra 128 × 128 (16.384). Área lógica 16 vezes maior.
- Capital Imperial em 256,256, no centro do reino. Arte original preservada, largura de desenho de 1.600 unidades (antes 760; aproximadamente 2,1 vezes maior).
- 653 posições exclusivamente imperiais: a região inclui toda a projeção do castelo e escudo, mais margem para telhados, árvores, pontes, recursos, fortalezas e acampamentos adjacentes. Nenhuma cidade, fortaleza, árvore, acampamento ou nó de recursos é gerado dentro da área; a capital é desenhada por último.
- O campo protetor tem um domo translúcido azul quando a capital está protegida e muda para âmbar durante o evento de disputa. Mesmo durante a guerra, só a expedição imperial autorizada pode entrar no centro. Ataques comuns, coleta ou exploração do distrito são recusados no domínio. Rotas comuns desviam da área.
- O mapa é original. O APK anexado foi reconhecido como referência; nenhum código ou asset dele foi incorporado.

## Câmera e desempenho
- Zoom do reino de 0,003× a 4,5× (antes 0,45× a 2,4×), com toda a faixa acessível por gesto de pinça, roda do mouse e botões de zoom.
- Atalhos de capital, cidade, fortalezas e reino inteiro; busca 0–511; minimapa reposicionado para a escala de 512. Zoom da cidade também ampliado no limite superior para 4,5×, mantendo o encaixe mínimo no terreno.
- Renderização do mapa detalhado limitada às células visíveis, rios e animações com recorte por câmera. Em zoom distante, regiões agregadas, cidades, fortes ocupados e um único marcador da capital substituem a renderização de milhares de sprites. Não é criada uma textura gigantesca do mapa.
- Limites corrigidos nas bordas e salvamento de câmera com revisão de mapa.

## Migração
- Migração automática da região antiga para o novo mapa, preservando distâncias locais, identidade dos recursos, economia, tropas, favoritos, relatórios, alianças, tratados, obras e posições das cidades em relação umas às outras.
- Fortalezas anteriormente na área agora protegida são realocadas na fortaleza disponível mais próxima do mesmo nível, preservando rank, tempo de domínio e tributação. As coordenadas migram uma vez. Marchas ativas para a capital passam a apontar para 256,256; permanecem os timers já iniciados. Marchas comuns com alvo incompatível retornam em segurança.
- A região inicial foi deslocada para 220,252, fora do escudo. Novos tempos de marcha refletem as novas distâncias.

## Testes
Aprovados: domínio, recursos, progressão até nível 10, inventário, fronteiras, lotes, guerra do trono, conselho, migração do APK 0.15.0 com guarnição ativa e fortaleza realocada no mesmo nível, 653 posições protegidas, desvios de rota, coordenadas, extremos do zoom em canvas simulado, templates e API HTTP/SQLite com duas contas.
- APK assinado sobre o mesmo pacote Android e certificado, com DEX nativo e HTML incorporado conferidos.
- Não houve teste de instalação em um aparelho Android nem inspeção visual em Chromium real devido à ausência do executável do navegador neste ambiente.
- Modo principal permanece offline, com governadores IA e laboratório de servidor não publicado.
