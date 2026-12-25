# Coroas de Ferro — 0.26.0: Canteiros de obras
21/12/2026 · Atualização visual original

## Conteúdo
- 48 ilustrações inéditas com transparência: três estágios para cada uma das 16 construções evoluíveis.
- 12 ilustrações complementares: andaime alto, cavalete, guindaste, blocos, bancada de madeira, carrinho de mão, treliças, palha/sacos e quatro poses de pedreiro/carpinteiro. O guindaste foi separado em rig e carga (duas texturas derivadas), totalizando 62 novos arquivos WebP no runtime e 448 texturas no jogo.
- Estágios visuais vinculados ao progresso real de cada obra: 0–24% fundação, 24–57% estrutura, 57–88% acabamento, 88–100% finalização. A conclusão efetiva continua sendo definida pela simulação.
- Quando uma construção já existe, a obra mantém a arquitetura anterior enquanto os materiais e andaimes são montados; na fase de acabamento é exibida a arquitetura do próximo nível. As eras de construção já existentes (1–40) foram preservadas. A tela da fila apresenta a ilustração e a etapa de obra, atualizadas durante a espera.
- Trabalhadores de pedreiro e carpinteiro alternam poses com martelos. Há transporte de materiais, caminhadas, poeira de impacto e guindastes com elevação de carga nas melhorias pertinentes. As atividades e os materiais variam por prédio: madeira, pedra, palha, oficina, estruturas e equipamentos.
- O cache da cidade só refaz a camada imóvel quando a etapa muda; as poses e materiais em movimento são renderizados separadamente. Apenas obras visíveis animam. Modo econômico: um trabalhador por obra, sem transporte animado, sem partículas ou guindaste em movimento. Sem mudanças no mapa mundial, nas regras econômicas, na quantidade de filas, na duração ou no custo das obras.
- Os 48 estágios são artes de fase específicas do tipo de construção, não 48 novas arquiteturas finais nem um conjunto diferente por cada nível. Nas evoluções, a arquitetura anterior e a próxima são as artes de era do jogo, combinadas aos equipamentos e atividades.

## Validação
- 768 casos reais de Canvas: 16 tipos, seis níveis (0, 1, 2, 9, 19, 39), quatro fases e dois modos; 62 WebP distintos com transparência; alternância das poses, animação e imobilidade de guindaste no modo econômico.
- Cidade real: três obras simultâneas, fundamentos, estrutura, acabamento, transição de sprite e máscaras de toque, caminhos, cancelamento/conclusão e limpeza do canteiro.
- 34 scripts existentes de domínio, mapa e interface; migração do APK 0.25.0; testes HTTP de duas contas, autorização e persistência passaram.
- APK v0.26.0 (versionCode 27), mesmo pacote br.com.valedouro.coroas.v2 e mesmo certificado v2; DEX nativo idêntico; HTML embarcado byte a byte igual ao HTML independente; ZIP íntegro.
- Aumento do APK: 17.543.489 → 20.024.049 bytes (aproximadamente 2,48 MB). Nenhum download externo necessário.
- Não houve teste em dispositivo Android físico nem teste de FPS real nesse dispositivo. O vídeo é uma visualização do renderer de produção em ambiente de teste, não uma gravação de celular.

## Arquivos
- Construcoes-0.26.0.png: catálogo de estágios e edifícios.
- Cidade-Obras-0.26.0.png: cidade com três obras simultâneas, renderizada pelas funções reais.
- Obras-Animadas-0.26.0.mp4: animação de quatro canteiros de exemplo.
- assets/construcao: pranchas originais, PNGs recortados e manifesto. O pack.cjs gera o WebP otimizado.
