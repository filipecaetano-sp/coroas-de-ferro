# Custos e estornos · A22.06

O extrato da cidade e os recibos de comando mantêm o vetor de caixa `d` e a descrição original. O campo opcional `custo` classifica a operação sem alterar preço, prazo ou taxa.

| Classe | Pagamento e referência | Baixa possível |
| --- | --- | --- |
| build, tech, train, heal, trap | ID local da fila | Cancelamento parcial. Na cura os feridos voltam ao hospital |
| demolicao | Fila com custo zero | Nunca gera pagamento por desfazer a obra antiga |
| agenda | ID do pedido pago, preservado em pedido na fila que inicia depois | Parcial por desistência, integral por inviabilidade |
| forge | ID da fila, quantidade e tipo do material | Cancelamento parcial em recursos, integral em materiais. Arsenal cheio na conclusão devolve tudo |
| promote, specialize, enhance, repair | Débito imediato no recibo do comando | Sem fila reembolsável. Aprimoramento registra também o material |
| legado | Fila danificada sem classe reconhecível | Recuperação pelo custo legível dentro dos limites existentes |

A chave de conciliação é cidade, classe e origem. O evento pagamento debita o custo da ordem aceita. Em cancelamento, inviavel, arsenal ou recuperacao o recibo registra pago e restituido por material. O piso é aplicado separadamente sobre cada componente pago, com a taxa vigente de 80% no cancelamento voluntário. Não se recalcula o custo atual da obra. O valor restituído cobre caixa mais eventual excesso enviado à reserva. Nunca somar o valor restituído ao vetor de caixa como uma segunda entrada.

A referência sobrevive à compactação do extrato porque a própria fila contém o custo e o identificador necessários. Para filas antigas que já haviam saído da agenda sem guardar a referência, a origem disponível é o ID da fila ativa. Não inventar referência retroativa. Pedidos ainda aguardando usam seu ID original. Na recuperação de agenda corrompida, cópias com a mesma chave são ignoradas, inclusive se o pedido já aparece na fila ativa. Sem ID válido a recuperação usa os campos legíveis para agrupar as cópias e atribui uma referência local de reparação.

Materiais de forja que não caibam na mochila do jogador ficam em um anexo do correio identificado pela fila. A regra normal de resgate exige espaço e impede receber duas vezes. O uso de item de reparo pertence ao livro de itens. O conserto de torres usa o fundo coletivo. Os estornos da loja preservam a referência do pedido da carteira.

A consulta de economia agrupa valores em `custos` por dia UTC e evento/classe, em madeira, comida, pedra e ferro. O prefixo SQL é `@custo/`. Essa série resume os valores integrais e não identifica pessoas. Os vínculos individuais ficam no extrato e nos recibos. O simulador exporta `custosFilas` com a mesma convenção de sinais. Para caixa puro filtrar `causa like '@fonte/organica/%' and causa not like '@fonte/organica/@%'`. Sem alteração de esquema. Ao reverter, preservar extratos, cartas, filas, filtros e recibos. Uma versão anterior perde a classificação de novos movimentos e pode voltar a truncar devoluções. Não reaplicar estornos.
