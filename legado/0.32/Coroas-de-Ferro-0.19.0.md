# Coroas de Ferro — 0.19.0
20/12/2026 · Android versionCode 20

## Português brasileiro
- Catálogo integral de 32 itens com nomenclatura clara de estratégia medieval: pacotes de recursos, acelerações por atividade e duração, Escudo da Paz, kits, experiência, cartas de recrutamento e baús.
- Construções e recursos padronizados: Comida, Armazém, Campo de arqueiros, Mina de ferro e Oficina de cerco. Menus, missões, combate, defesa e informações de capacidade atualizados.
- O botão Itens distingue o inventário de baús consumíveis. Os baús mostram o conteúdo real; os itens de recrutamento indicam a construção exigida e a quantidade; acelerações indicam o tempo correto.
- Terminologia convencional do gênero, sem copiar catálogos ou descrições proprietárias. Equipamentos, universo, regras e imagens são originais do jogo.
- Os registros históricos de partidas anteriores são preservados sem reescrever mensagens já armazenadas.

## Correções
- Proteção por escudo corretamente identificada como Escudo da Paz, em vez de escudo inicial. Aviso e confirmação de perda da proteção ajustados; atalho de proteção na tela de defesa. A trégua e o campo protetor imperial continuam distintos.
- Campos de quantidade validam valores vazios, fracionários, negativos, acima do limite e mudanças de destino. Botão de uso desabilitado enquanto o valor é inválido.
- Rótulos acessíveis, controles de quantidade e filtros com nomes consistentes. Grade de duas colunas em telas estreitas para legibilidade de nomes maiores sem truncamento.
- Todos os códigos de erro de comandos têm mensagens em português, incluindo identificação repetida de pedido e falha de salvamento.
- Mantidas as 272 artes e otimizações do renderizador 0.18.0.

## Verificação
- 20 suítes automatizadas de domínio, modelos de interface, geografia e localização (incluída localization-test.cjs).
- Teste da migração a partir do APK real 0.18.0 nas campanhas clássica e Vale de Madeira, preservando recursos, inventário, tropas e edifícios.
- Comparação integral dos 32 itens antes/depois: IDs, quantidades, efeitos, raridades, requisitos e conteúdo dos baús inalterados.
- APK com assinatura e identificador originais, manifesto 0.19.0 e HTML idêntico à versão independente; wrapper nativo preservado.
- Não houve instalação ou medição de FPS num aparelho físico neste ambiente. Recomenda-se atualização sobre a instalação atual sem desinstalá-la e manter uma exportação de segurança.
