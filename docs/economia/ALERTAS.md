# A22.10 · Triagem econômica

Abra a Central Administrativa, entre em Economia do reino e confira Sinais para revisão. O relatório JSON traz os limites e o agregado de cada ocorrência. A avaliação ocorre na consulta. Não grava sanções, nomes ou dados pessoais e não modifica a partida. Um painel vazio significa ausência de sinais dentro da cobertura disponível.

## Interpretação e resposta

| Sinal | Condição de revisão | Verificação manual |
|---|---|---|
| Emissão | Produção de lote orgânica efetiva de ontem UTC maior que o triplo da mediana dos cinco dias anteriores e que 12 h da taxa atual do reino humano. Exige os cinco dias positivos. | Dividir os dois totais de produção por unidadesPorRecurso. Conferir eventos, novos habitantes, recuperação offline e dia da liquidação. Não somar retirada, caravana, administração ou IA. |
| Acúmulo | Mais da metade das cidades elegíveis com taxa positiva tem caixa superior a 30 dias de sua própria produção atual do insumo. | Comparar estocagem antes de uma guerra, necessidades do próximo nível e gastos efetivos. Taxa zero não permite esta comparação. |
| Escassez | Mais da metade das elegíveis consome mais comida do que produz e possui, entre caixa, reserva pendente e lotes, até as horas de reserva definidas na Safra. | Inspecionar manutenção e recolhimento. Verificar itens, cartas, saques e transporte antes de concluir que falta alimento. |
| Possível duplicação | Segundo estorno positivo na mesma cidade, classe e identificação de pedido, inclusive entre cancelamento e recuperação. Cada pedido conta uma vez. | Conferir pagamento, recibos e reserva. Reproduzir em banco descartável seguindo [saldos](SALDOS.md). Nunca repetir a ordem no reino para investigar. |

Acúmulo e escassez usam pelo menos dez cidades humanas ativas nos últimos sete dias, a partir do castelo 5. O objetivo é observar uma maioria após o aprendizado inicial. A contagem mínima evita atribuir tendência do reino a uma ou duas contas. O limiar de 30 dias usa um ciclo mensal de produção como referência, distinto da prova longitudinal de consumo do protocolo. O triplo da mediana reduz a influência de picos pontuais e o piso de meio dia evita disparos sobre bases residuais. Parâmetros de triagem em servidor/alertas.cjs, sujeitos a revisão com dados reais.

A janela de estornos cobre o livro recente de cada cidade, limitado pelo motor a 300 lançamentos e pela presença de vínculo. Não detecta todo tipo de duplicação. Para pagamentos e itens, manter a conciliação e os testes de idempotência específicos. Contraprova sintética em [A22.10](../evidencias/economia/A22.10.md). Nenhuma conclusão automática sobre abuso.
