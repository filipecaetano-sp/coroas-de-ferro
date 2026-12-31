# A22.08 · Conferência de saldos

Execute `node servidor/testes/contabilidade-saldos-test.cjs` com PostgreSQL local de ensaio. A bancada usa duas contas temporárias, uma aliança e tempo controlado. As cópias contêm dados locais e são removidas no encerramento. Nunca restaure uma cópia de teste em produção.

O módulo interno `servidor/conciliacao.cjs` fotografa cada cidade presente e cada fundo. Use as mesmas vagas e titulares nos dois cortes. Não publica saldos individuais. Em um intervalo sem mudança de janela do relatório, compare:

- `residuos(inicio.titulares, fim.titulares, lancamentos)` contra as operações observadas por titular na bancada.
- `residuos(inicio.reino, fim.reino, movimentos(painelFinal), movimentos(painelInicial))` contra lançamentos persistidos de todas as origens.

O resultado deve ser uma lista vazia. Diferença positiva significa saldo final maior que o explicado. A fórmula por chave é saldo final menos inicial menos a variação dos lançamentos acumulados. Os inteiros decimais são exatos. Um valor ausente equivale a zero na série coberta. Uma janela incompleta torna a comparação inválida.

Não misturar recursos inteiros, estoque e tributos fracionários, itens, carteira, dívida ou mérito. Carga em viagem pertence ao remetente até a entrega. Pedidos, custos, taxas descritivas e tempo não são novos saldos. O agregado persistido não permite reconstruir titulares anteriores. Para validar uma operação por titular, use o ensaio controlado, sem inferir o destino por diferenças agregadas.

[Resultado e comandos](../evidencias/economia/A22.08.md)
