# Coroas de Ferro — auditoria 0.11.0

**Data:** 20/12/2026. Base: 0.10.0, recuperada da Biblioteca.

## Correções implementadas

| Área | Problema identificado | Correção |
|---|---|---|
| Economia | Bônus de 10% gerava estoque fracionário inválido na pedreira; a soma variava com os intervalos de atualização. | Acúmulo inteiro com resto em décimos; migração de estoques antigos; corte no limite de capacidade. |
| Coleta | A tela de uma construção recolhia todos os tipos de recursos. | Coleta seletiva com validação de índice, quantidade realmente transferível e atualização ao vivo; botão de coleta geral preservado. |
| Produção offline | O relógio dos governadores de IA podia ficar atrasado após longas ausências. | Sincronização de todos os governadores; limpeza de locais expirados. |
| Poder | O poder diminuía quando as tropas saíam da cidade mesmo sem perdas. | Contagem de tropas na cidade, marchas, feridos, cura e empréstimos aliados. |
| Hospital | Tropas em tratamento não ocupavam leitos no cálculo de disponibilidade. | Inclusão da fila de cura. |
| Socorro | Podia entregar novas tropas enquanto outras estavam feridas, em tratamento ou treinando. | Bloqueio do resgate nessas situações. |
| Filas | Muitos painéis de atividade podiam cobrir o mapa. | Central de atividades; dois cartões compactos no mapa; contadores e progresso, detalhes e confirmação de cancelamento/recolhimento. |
| Treinamento | Quantidade fixa de soldados. | Quantidade de 1–100, controle deslizante, máximo conforme recursos, custo, tempo e bloqueio de valores inválidos. O tutorial propõe 30 infantes. |
| Destinos | Favoritos, marchas e fortificações dependiam de uma variável global de seleção. | Coordenadas explícitas nos botões; validação de tropas e comandante no envio. |
| Inventário | Limite de abertura de baús desconsiderava capacidade de seus conteúdos; destino podia expirar com a tela aberta. | Verificação dos conteúdos e atualização da disponibilidade; temporizadores diários e do socorro. |
| Correio | Todos relatórios apareciam como novos; listas longas. | Marcação local de lidos, paginação de 20 relatórios e contador de não lidos. |
| Persistência | Mudanças inválidas podiam ser aceitas ou não produzir falha clara; cópia antiga corrompida podia impedir recuperação. | Validação antes da confirmação, rollback, migração persistida, checkpoint periódico e recuperação protegida. |
| Memória | Relatórios, registros de economia e recibos locais cresciam continuamente. | Limites de 200 relatórios, 300 lançamentos e 512 novos recibos locais; recibos do servidor preservados para idempotência. |
| Câmera e áudio | Configuração local corrompida podia impedir a inicialização; volumes inválidos podiam gerar exceções. | Valores padrão, limites e validação numérica. |
| Servidor local | Ações de reposicionamento ausentes da lista permitida, conexões concorrentes e autorização administrativa potencialmente expirada durante leitura. | Validação, coordenação da leitura de estado, rechecagem da sessão, tratamento de falhas e autenticação Bearer estrita. |

## Testes efetivamente executados nesta rodada

- `test.js`: economia, construção, expedições e regras fundamentais.
- `war-test.js`: guerra regional e torneio da capital.
- `frontier-test.js`: território e fronteiras.
- `pioneer-test.js`: progressão de castelo: 1,76 h, 14,07 h, 45,57 h e 102,59 h acumuladas para os níveis 2, 3, 4 e 5 com tempo virtual, coleta pontual e pré-requisitos.
- `grid-test.js`: migração, posicionamento, cancelamento e cidade completa.
- `inventory-test.js`: 32 itens, administração do domínio, consumo e migração. A fixture antiga da fila de treinamento tinha um identificador incompatível com a regra real; foi corrigida.
- `audit-test.js`: produção em intervalos irregulares, migração decimal, coleta seletiva, poder, hospital, validação de estado, 30 dias offline e histórico.
- `audit-ui-test.cjs`: validação lógica dos templates da central de atividades, coleta e treinamento (sem renderização visual).
- `lab/audit-api.py`: duas contas HTTP, privacidade, autorização negativa, recibos, persistência SQLite e reinício.
- Compilação HTML e análise sintática do JavaScript embutido.

## Limites e referência visual

A auditoria anterior inspecionou somente os metadados ZIP do APK de referência modificado. Foram encontradas entradas com cabeçalhos inconsistentes, impedindo uma análise confiável com as ferramentas Android. O APK não foi executado, e nenhum asset, código, tela ou nível proprietário foi copiado. O Coroas de Ferro conserva sua identidade medieval original, seus recursos próprios e seu ritmo de evolução.

O ambiente anterior foi automaticamente limpo antes de persistir a auditoria, incluindo a ferramenta de renderização, o SDK Android e a chave de assinatura. O projeto foi recuperado da Biblioteca e as correções foram reconstruídas. Não foi possível renderizar a nova versão em Chromium — o executável indicado pelo sistema não existe — nem validar a instalação em telefone físico. O APK existente permanece na versão anterior para evitar que uma assinatura diferente impeça a atualização ou provoque perda de progresso. O manifesto e a configuração de compilação Android estão preparados para 0.11.0 e a compilação exige a chave original. O HTML e o código-fonte já correspondem à 0.11.0.

O jogo continua offline; o servidor HTTP é um laboratório local de duas contas, não um serviço público pronto para produção. O controle administrativo offline não é resistente à adulteração de arquivos. A progressão balanceada vai até o nível 5, apesar de existirem assets originais para níveis futuros. Não é possível garantir ausência de todo bug ou superioridade sobre um jogo comercial sem testes extensivos e validação em dispositivos reais.

