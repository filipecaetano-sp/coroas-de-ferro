# Coroas de Ferro — 0.24.0 (20/12/2026)

## Inventário e jogabilidade
- Revisão dos 32 itens, preservando identificadores, quantidades, recompensas dos baús e valores-base. A mesma regra calcula a quantidade máxima e a disponibilidade no inventário e no motor.
- Escudos da Paz acumulam duração até 72 horas e não podem ser ativados durante ataque em andamento. Equipamento repetido é convertido em 20 XP do comandante escolhido.
- Aceleração de marcha mantém a posição da expedição no instante do uso e não reduz indevidamente a duração do retorno. Cancelamento e retorno conservam o deslocamento efetivo.
- Limites, requisitos, alvos válidos, contagem, reserva de recursos, cura e reparo são verificados antes de consumir itens. Explicações em português indicam a causa do bloqueio.

## Área do desenvolvedor
Em Ajustes → Área do desenvolvedor, o painel abre sem senha ou código no modo offline. Inclui visão geral por cidade, edição de construções, pesquisas, tropas, recursos, itens, experiência e proteção; atalhos em lote, cura, reparo, conclusão de filas e histórico das alterações. O painel offline é uma ferramenta de desenvolvimento: qualquer pessoa que possua este APK pode abri-lo. No servidor experimental, a autorização do proprietário e a validação de comandos continuam ativas.

O painel Mapa permite adicionar até 12 castelos de teste em terreno livre, automaticamente perto da câmera ou com coordenadas informadas, e removê-los. As cidades de teste são apenas elementos visuais; não são contas, não disputam recursos e não criam jogadores reais. O renderizador também conecta endereços novos de cidades presentes no estado. O jogo ainda não dispõe de registro e colocação de contas online em produção.

## Estradas e mapa
- As vias locais terminam sob as entradas dos destinos, em vez de parar em terreno vazio; a rede principal é mantida em zoom estratégico compatível, com pontes coerentes.
- O planejador de acesso procura um caminho do castelo até um segmento real da rede, respeitando a capital protegida, rio, paisagens, construções e estradas existentes; suaviza curvas se não introduzir colisões. Terrenos sem acesso são recusados, não recebem estradas interrompidas. Recalcula somente ao mudar o conjunto de endereços.
- A revisão de apresentação suaviza bordas, ajusta a mistura dos materiais regionais de chão e reduz contornos fortes em torno de estruturas. Reutiliza os 386 assets empacotados da versão anterior; não acrescenta nova arte externa.
- Termos mais naturais: Plantação de trigo, Mina de ferro, Floresta, Terreno livre, Táticas militares, tropas de defesa, Histórico e Rei. As mensagens de erro são revisadas.

## Validação
- Testes de motor (inventário, economia, evolução até 40 níveis de castelo, 100 de jogador, combate, capital, migrações), templates de interface, painel administrativo, mapa e localização aprovados.
- 6.804 cadeias viárias, 63.787 segmentos verificados livres de paisagens e capital; 86 pontes com acessos nas duas margens; 13 cidades e 1.018 destinos locais conectados. Teste de novos acessos em cinco regiões (ambas as margens), verificação do ponto de junção, bloqueios, reutilização de cálculo e remoção.
- Renderização real com Canvas em sete cenas, validação dos 262.144 códigos de terreno, limites da câmera, transições de detalhe e cache. Em medição de uma mesma cena de rio renderizada diretamente, 47,27 ms na 0.23.0 e 38,79 ms na 0.24.0, em laboratório. O benchmark de deslocamento demonstra reutilização do cache em contraste com renderização direta; não representa comparação de FPS entre os APKs.
- Migração exercitada a partir do APK 0.23.0: duas campanhas, estoque fracionário, recursos, castelo, tropas e inventário preservados. APIs experimentais de duas contas e capital verificadas.
- APK: pacote Android br.com.valedouro.coroas.v2, versão 0.24.0, versionCode 25, assinatura original v2 verificada. Pode ser instalado por cima da 0.23.0 com a assinatura correspondente.
- Limitações: não foi possível executar testes de interface no Chromium nesta máquina (binário ausente), nem instalar o APK em um Android real. Os testes de interface foram feitos em ambiente JavaScript com o motor real, e as imagens do mapa são renderizações reais de Canvas. FPS no celular e comportamento completo dos gestos precisam de validação no dispositivo.
