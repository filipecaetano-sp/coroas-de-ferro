# Coroas de Ferro 0.13.0 — Expansão de artes (20/12/2026)

## Auditoria do APK 0.12.0
A assinatura e os bytes do APK próprio existente foram verificados. O cliente anterior continha 178 texturas: 100 de arquitetura, 32 de inventário e as demais para tropas, cenário, recursos e população. Lacunas prioritárias: rostos dos comandantes e governantes, emblemas das alianças, ícones do HUD, níveis visuais dos recursos do mapa, estágios materiais da obra e representações de marchas. A biblioteca de 10 eras arquitetônicas de níveis 1–20 já existia; as cinco eras acessíveis (níveis 1–10) foram mantidas sem alterar os requisitos e custos. Os 100 sprites de eras futuras continuam no projeto, não carregados no APK atual.

## Arte original integrada
Quatro pranchas PNG RGBA de aproximadamente 1250×1250, com uma grade 4×4 cada. 64 recortes transparentes individuais, também disponíveis como PNGs sem redimensionamento no pacote complementar. O jogo incorpora versões WebP otimizadas (limite de 192px para ícones, 256px para retratos e 320px para mapas e obras). Total no APK: **242 texturas**.

| Prancha | Quantidade | Uso |
|---|---:|---|
| Recursos do reino | 16 | Bosques, trigo, pedra e ferro em três graus visuais (níveis 1–2, 3–4, 5); ruína de acampamento, ponte, rocha e acampamento avançado. Recursos esgotados ainda preservam seu tipo visual. |
| Interface e heráldica | 16 | Poder, madeira, alimento, pedra, ferro, correio, exército, reino, baú, três brasões de aliança, construir, fila, eventos, ajustes. |
| Governantes e comandantes | 16 | Lia, Breno, Íris, governante e 12 rivais fictícios; exibição em comandantes, escolha de oficial, cidades rivais, classificação e ajustes. |
| Obras e marchas | 16 | Fundação, armação de madeira, obra de pedra, trabalhador com carrinho, infantaria/arqueiros/cavalaria/cerco em formação, carroça de coleta, batedor, invasão, reforço aliado e quatro decorações. |

As artes foram criadas especificamente para o jogo, com identidade visual própria, inspiradas no gênero de estratégia medieval isométrica; nenhum asset de jogo de terceiros foi extraído ou copiado.

## Correções
- Campanha Clássica: dimensões do castelo acima do nível 5 agora são válidas, inclusive no nível 10.
- Estados da obra: fundação e estrutura reais, com cache atualizado só ao mudar o estágio. Melhorias exibem a construção existente junto à obra adequada ao material.
- Marchas: formações e veículos contextualizados; direção da marcha na volta corrigida.
- HUD: ícones ilustrados, pedra e ferro diferenciados, brasões originais, controles compactos.
- Corrigidas menções incorretas ao tempo do escudo e da trégua; ajustes exibem versão atual.
- A economia, o posicionamento, o ritmo da campanha, inventário, regras militares e persistência continuam os mesmos da 0.12.0.

## Testes
- 64 recortes PNG RGBA e WebP com transparência, dimensões válidas e objetos não vazios.
- 242 texturas empacotadas e correspondência dos seletores dinâmicos, sem IDs duplicados.
- Templates de comandantes, seleção de oficial, classificação, cidade rival e alianças.
- Funções de renderização do mapa do reino e da campanha clássica nível 10 em canvas de teste.
- Regressão de economia, combate, lotes, fronteiras, inventário, eventos, progressão até nível 10 (~53 dias), UI por templates e API local de duas contas.
- Migração executada a partir do APK 0.12.0 anterior e verificação da integridade e assinatura.
- Android 0.13.0, versionCode 14, mesmo pacote br.com.valedouro.coroas.v2 e mesma assinatura v2. HTML interno coincide com o entregue.
- Não havia navegador com renderização real, emulador ou celular conectado. O teste de canvas verifica as operações, IDs e dimensões; não é um teste de FPS ou inspeção visual do jogo no aparelho.

## Entrega
O APK pode ser instalado por cima da 0.12.0. Recomenda-se exportar a partida antes da atualização. O pacote de assets complementares contém pranchas, arquivos JSON de recorte e PNGs individuais. O projeto contém todas as artes anteriores e as novas, código e testes, sem a chave de assinatura privada.
