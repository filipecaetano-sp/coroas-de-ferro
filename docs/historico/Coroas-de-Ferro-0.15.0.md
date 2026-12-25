# Coroas de Ferro — 0.15.0
**20/12/2026 · Android versionCode 16**

## Guerra do trono aprimorada
- Mantida a Capital Imperial original de 760 unidades, as 24 células protegidas e os sete cargos reais.
- Cada governador inscrito pode iniciar até três expedições por temporada. Intervalo mínimo de 90 segundos entre partidas e retorno obrigatório da expedição anterior. A marcha precisa chegar antes do fim da disputa.
- Retirada estratégica: o ocupante pode abandonar a capital, preservar o tempo de domínio acumulado e retornar com os soldados sobreviventes. Recolher uma marcha em trânsito consome a tentativa. Somente o próprio ocupante pode ordenar a retirada.
- Classificação com barras proporcionais, atualização da pontuação em tempo real, posição do jogador e indicação do ocupante. Em empate, prevalece a ordem de inscrição.
- Três fases claramente identificadas (inscrição, disputa e descanso), com cronômetro, quantidade de tentativas usadas, tempo de domínio e retorno/espera.
- O marcador do mapa indica a capital em disputa, ocupada ou defendida pelo jogador.
- Registro público limitado aos últimos 40 acontecimentos da temporada: partidas, ocupações, defesas, investidas repelidas, retiradas e coroação.
- Aba Crônicas: até oito temporadas concluídas processadas, vencedor, tempo de domínio e três primeiros colocados. Temporadas antigas que não ficaram no save não são inventadas. Temporadas totalmente puladas pelo limite da simulação offline não são reconstruídas.
- Regras de intervalo/limite são centralizadas no domínio. Os 15 + 30 + 15 minutos das fases permanecem para facilitar testes offline; são valores provisórios de balanceamento.

## Compatibilidade
- Migração automática de partidas anteriores: novas estruturas inicializadas sem apagar construções, inventário, economia ou progressão. É possível reconstruir o resultado da temporada concluída ainda registrada sem conceder prêmios repetidos.
- A API experimental converte IDs de cargos, ocupantes, tentativas, acontecimentos e crônicas para a perspectiva correta de cada conta. Retirada validada no domínio e no servidor, com recibos idempotentes.
- APK 0.15.0 gerado sobre o mesmo pacote Android, com o mesmo certificado anterior e mesmo DEX nativo. Conteúdo HTML offline idêntico ao arquivo standalone. Não é necessário acesso à rede para jogar o modo offline.

## Testes
- Regressão de domínio: economia, atividades, progressão do castelo até nível 10, loteamento, inventário, fronteiras, conselho e combate.
- Três tentativas, intervalo, retirada, retorno de tropas, acumulação de domínio, novo ciclo, ausência de prêmio duplicado, migração, limite de crônicas e rejeição de estado inválido.
- Templates de interface, seletores de arte, desenho de mapa em canvas simulado e 243 texturas empacotadas.
- API HTTP/SQLite: autorização de retirada, mudança de perspectiva entre as duas contas, atualizações públicas, idempotência, reinício, persistência, privacidade e validação.
- APK: verificação de assinatura v2, alinhamento, manifesto, ZIP, DEX e payload. Não foi feito teste de instalação em Android físico nem inspeção visual em Chromium real (executável não encontrado no ambiente). O teste visual permanece disponível no projeto.
- O jogo continua offline com IA e servidor local experimental; multiplayer de produção ainda não está publicado.
