# Lotes, manutenção e tributos · A22.02

A conciliação usa o mesmo motor na campanha, no servidor e nos ensaios. Nenhum coeficiente de rendimento ou custo mudou. Não há campo novo no save. Os saldos fracionários são inteiros em unidades de 1/3.600.000 de recurso. Um décimo de unidade interna de `stockCarry` antigo é preservado à parte. `stock` é o agregado, `held` é o detalhamento. Não some os dois.

## Partidas de estoque

| Causa em estoques | Sinal | Significado | Contrapartida de caixa |
|---|---|---|---|
| estreia | + | Primeira obra do slot 1 ou 5. O segundo exige pioneiro. Uma reconstrução não concede a remessa. | Nenhuma |
| producao | + | Emissão efetiva, incluindo o que alimentou as tropas diretamente. Exclui o que não coube. | Nenhuma |
| sustento | − | Comida usada na origem ou retirada do saldo das fazendas | Nenhuma |
| retirada | − | Recolher uma ou várias construções | Coleta |
| tributo | + | Renda de fortes até o limite de 72 h por intervalo de acumulação | Nenhuma |
| arrecadacao | − | Baixa dos inteiros disponíveis, preservando a fração | Renda dos territórios |

Para cada recurso, `Δstock = estreia + producao + sustento + retirada`. Para territórios, use o saldo efetivo de `taxes(cidade,t)`, que inclui renda ainda não materializada, e confira `Δtaxes = tributo + arrecadacao`. As duas retiradas são transferências. Concilie o crédito de caixa mais eventual sobra pendente multiplicando por `HOURU`. Não conte como emissão a chegada ao caixa. Para uma obra em andamento mantenha o custo já pago.

A demanda alimentar é o consumo por hora multiplicado pelo tempo em milissegundos. Havendo produção suficiente, somente o excedente aumenta o estoque até o teto. No déficit, subtraia a produção obtida pela diferença de acumulados da taxa bruta desde a origem do reino. Depois use o estoque das fazendas em ordem de slot. A ordem é estável mesmo se outra ação dividir a ausência. Por fim transforme o restante em débito de caixa em unidades inteiras, carregando o resto em `foodCarry`. Ao atingir o piso protegido, a parcela inteira impagável é dispensada. A tropa sobrevive. O livro de caixa recebe apenas o pagamento efetivo como **Manutenção militar**. O débito não cria uma mensagem de histórico do jogador por sincronização.

Para conferir o consumo pago em recurso inteiro, some o oposto de `sustento / HOURU` ao oposto do lançamento de caixa. Para conferir a necessidade total, acrescente a variação de `foodCarry / HOURU` e o perdão de inteiros no piso. Não atribua o perdão a uma despesa nem a um prêmio. Os dois últimos valores são obtidos do cenário e dos estados do motor, não são colunas do agregado administrativo.

O motor corta a janela na expiração do VIP, do bônus ou em eventos de fila. A pesquisa de tributo liquida o período anterior pela taxa antiga e abre novo período na data da mudança, assim como a fortificação. Para ausências longas, o motor divide os produtos de taxa e tempo em trechos seguros, sem gerar viradas adicionais de atividade pelo corte numérico.

## Servidor e reprodução

`watchFlows(caixa, estoques)` permite observar as duas séries. O primeiro recebe vetor de caixa, causa e instante. O segundo recebe a cidade, causa, vetor fracionário e instante. O receptor deve tratar os dados como somente leitura. São movimentos do candidato. Descarte as observações de ordens recusadas e de transações abortadas, como em `servidor/mundo.cjs`.

A gravação usa o lote atômico existente de `jogo.gravar`. A tabela `jogo.fluxos` guarda caixa em unidades inteiras e reserva o prefixo `@estoque/` para frações. O painel recebe `fluxos` no contrato histórico e, no mesmo endpoint autenticado, `estoques` com os vetores em texto decimal e `unidadesPorRecurso`. Agregar antes de converter. O extrato tem sete dias de liquidação em UTC, por reino, sem conta ou nome. Se um intervalo cruzar a meia-noite, o lançamento fica no dia do fim daquele intervalo. Antes da atualização não existe série de estoques. Não preencha a lacuna com zeros.

No banco descartável, use a consulta com o identificador de reino parametrizado pelo chamador. Nunca agregue as duas escalas diretamente.

```sql
select dia, causa, madeira, comida, pedra, ferro
from jogo.fluxos
where reino = $1 and causa like '@fonte/organica/@estoque/%'
order by dia, causa;
```

Reproduza pelos [testes e resultados](../evidencias/economia/A22.02.md). Um servidor anterior somaria as duas escalas se lesse o novo histórico com a consulta antiga. Em uma reversão, mantenha a separação da leitura ou filtre `causa like '@fonte/organica/%' and causa not like '@fonte/organica/@%'` antes de habilitar o painel antigo. Preserve a tabela e os saves.
