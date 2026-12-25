# Coroas de Ferro 0.14.0 — Capital Imperial
**20/12/2026 · Android versionCode 15**

## Arte original e mapa
- Capital Imperial em PNG RGBA 1536 × 1024, com palácio, muralhas, canais, cascatas, pontes, arquitetura de pedra clara, telhados azuis, jardins e estandartes. Asset próprio; não extraído de outro jogo.
- Textura WebP 1440 × 960 empacotada sem dependência de rede, 243 texturas no total.
- Localização 64,64; um único sprite de 760 unidades de largura, cerca de 7,8 vezes a largura dos castelos de outros governadores. A região central tem 25 células, das quais 24 são reservadas à capital; o forte legado é preservado. A tecla Capital ajusta a câmera. Toque no sprite ou no distrito abre o conselho.
- Recursos e acampamentos não aparecem debaixo do distrito. Marchas antigas para células agora indisponíveis retornam preservando tropas.

## Política do reino
A guerra do trono já existente foi expandida: inscrição (15 min), disputa (30 min), descanso (15 min). O campeão por tempo total de ocupação é coroado. Em caso de empate, vence a inscrição anterior. Sem novo vencedor, permanecem os cargos anteriores. São tempos acelerados para testar o modo offline, não valores definitivos de um servidor online.
A cada coroação, os seis maiores pontuadores, excluindo o soberano vencedor, ocupam os demais cargos. A influência é poder + 100 por vitória + 250 por forte + 2 por segundo de domínio. Os pontos são registrados na coroação. O soberano nomeia/libera os seis ministros; o chanceler nomeia/libera os cinco abaixo dele, entre oito candidatos por influência. Cada jogador ocupa no máximo um cargo. Nomeações e efeitos são suspensos durante a guerra do trono. Permissões reais validadas no domínio e no servidor experimental; não dão controle administrativo.

| Cargo | Bônus quando ativo |
|---|---|
| Soberano | +5% ataque e defesa |
| Chanceler | -10% tempo de novas marchas |
| Marechal | -10% tempo de novo treinamento |
| Mestre das Obras | -10% tempo de nova construção |
| Sábio Real | -10% tempo de nova pesquisa |
| Intendente | +10% capacidade de carga |
| Guardião | +5% defesa |

## Compatibilidade e testes
- Testes do domínio de economia, grade, fronteiras, guerra, inventário, auditoria, progressão até nível 10, atividades e conselho: aprovados.
- Testes de templates de UI, seletores de arte e desenho de mapa em canvas simulado: aprovados; capital desenhada uma única vez, em tamanho correto, com alvo de toque.
- API experimental: duas contas, privacidade, autorização, recibos idempotentes e persistência SQLite: aprovado.
- Migração a partir do APK anterior: aprovada. Manifesto, ZIP, assinatura, DEX e HTML incorporado: aprovados.
- A tentativa de teste visual no Chromium local foi bloqueada porque o executável do navegador não está instalado. Não houve teste em aparelho Android físico. O script royal-browser.cjs está incluído para reprodução futura.
- O modo de jogo principal ainda é offline, com governadores IA; laboratório de servidor não foi publicado.

## Referência de mecânica
Pesquisa sobre o gênero: anúncio público da Elex sobre conquista da capital e nomeação de cargos pelo rei; histórico público de atualização do aplicativo sobre fases de preparação, disputa e recuperação e notas de versão históricas sobre suspensão de cargos durante a disputa. O Coroas de Ferro usa regras e balanceamento próprios, sem copiar arte/interface.
