# Validação da versão 0.72.0

27/12/2026 · Android 75 · base 0acae54 · Chromium headless em Linux. Nenhum teste desta entrega em aparelho físico.

## Evidências visuais

| Inventário | Marcha | Vigor |
| --- | --- | --- |
| ![Inventário cheio](0.72.0/inventario-cheio.webp) | ![Marcha](0.72.0/marcha-compacta.webp) | ![Vigor](0.72.0/vigor-393.webp) |

[Mapa](0.72.0/mapa-393.webp) · [Pacotes](0.72.0/pacotes-393.webp) · [Aceleradores](0.72.0/aceleradores-393.webp) · [Toque longo](0.72.0/detalhe-393.webp) · [Central de ajuda](0.72.0/ajuda-393.webp) · [Reserva e presente](0.72.0/inventario-393.webp)

## O que foi verificado

- Motor reconstruído com Node 24. Passaram 36 suítes CJS e 77 JS, incluindo composição de três acelerações, repetição de recibo, recuo, conservação de tropas, reservas e limites. A versão de referência do teste de arte acompanhou o manifesto. A ficha de marcha expandida continua passando pelas verificações de conteúdo. O teste de tamanho mede o cartão fechado.
- 37 saves de compatibilidade, incluindo partidas cheias e do laboratório. Banco CoroasVale e schema 3 preservados. Os testes que exigem os APKs antigos 0.10.0 e 0.15.0 não rodaram por falta desses binários.
- Em uma mesma origem do Chromium, a 0.71.0 salvou uma conta de teste e foi reaberta. O HTML mudou para a 0.72.0 e o navegador abriu a nova versão duas vezes. Castelo 16, perfil, tropas, lotes, saldo de 1.000 moedas, quatro aceleradores de marcha e 31 de vigor permaneceram iguais.
- Servidor local com sete suítes aprovadas, incluindo pagamento de ensaio, conciliação e rejeição de crédito falso. Sem servidor público e sem pagamento real.
- Chromium em 320×640, 393×851 e 1280×800. Em cada tamanho, 24 iterações de zoom e deslocamento com retornos à cidade, comparação de estandartes de objetos clonados em duas escalas, HUD sem marcha, inventário, toque ou F1, busca, ajuda sem acentos e acesso ao produto de vigor. Ver refinamento-ui-test.py. Houve também compra simulada de march25 com confirmação, retorno à mesma marcha, saldo debitado uma vez e item preservado. Nenhum erro de console nesses cenários.
- Testes dirigidos de marchas, desvio, vigor e Loja Real, incluindo reabertura da carteira. Auditoria do pacote com 1.104 texturas, zero referências literais ausentes, imagens vazias ou faltas em execução. Os 103 produtos foram abertos sem estouro horizontal ou valor indefinido em 393×851.
- ui-audit.py abriu 154 telas em cinco resoluções (320×568, 360×740, 412×860, 860×412 e 1366×768). As 770 aberturas terminaram sem falha detectada pelo auditor e sem exceção na página. As capturas foram inspecionadas por amostra.
- inicio-test.py passou nos seis cenários de registro, tutorial completo em 119 segundos, interrupção, pulo, telas e retorno.
- Vozes com 28.665 textos distintos enumerados entre 14 perfis. O banco inclui opções contextuais e variações que não são escolhidas para todas as profissões.
- O HTML reproduzido em [GitHub Actions](https://github.com/filipecaetano-sp/coroas-de-ferro/actions/runs/52164125958) teve o mesmo SHA-256 local. A [assinatura oficial](https://github.com/filipecaetano-sp/coroas-de-ferro/actions/runs/52164337625) parou por falta da configuração de assinatura. Nenhuma chave alternativa, APK ou publicação em Releases.

## Vigor

A [versão 4.23 de Clash of Kings](https://www.ipa4fun.com/history/14072/18/) já mencionava capacidade ampliável. A [5.26](https://www.ipa4fun.com/history/14072/15/) menciona itens de vigor no ataque a monstros. São notas históricas arquivadas. Não foi possível confirmar uma tabela oficial atual de custos e intervalos. Os parâmetros abaixo são próprios do Coroas de Ferro.

Simulação reproduzível com `cat core.js ferramentas/simular-vigor.js | node`. Um dia de aquecimento e 30 dias medidos. A mesma espécie é atacada até faltar vigor. A coluna de poções usa 24 visitas e 150 pontos adicionais por dia, cenário de teto que não pressupõe oferta ilimitada na loja.

| Espécie e nível | Custo | Barra cheia | Min desde zero | 1 visita/dia | 3 visitas/dia | 24 visitas/dia | Com poções | Recursos base | Por ponto | XP governante |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Lobo 1 | 5 | 20 | 25 | 20 | 57,6 | 57,6 | 87,6 | 26 | 5,2 | 5 |
| Guerreiro 8 | 8 | 12 | 40 | 12 | 36 | 36 | 54,77 | 2.561 | 320,13 | 8 |
| Ogro 15 | 12 | 8 | 60 | 8 | 24 | 24 | 36,5 | 13.500 | 1.125 | 12 |
| Chefe 15 | 14 | 7 | 70 | 7 | 20 | 20,6 | 31,3 | 15.750 | 1.125 | 14 |
| Gigante 18 | 20 | 5 | 100 | 5 | 13,5 | 14,4 | 21,9 | 58.320 | 2.916 | 20 |
| Rei 22 | 25 | 4 | 125 | 4 | 10,5 | 11,5 | 17,5 | 108.900 | 4.356 | 25 |

São oportunidades por vigor, supondo alvos e tropas disponíveis. Só equivalem a abates quando uma tentativa basta. Nos encontros contam assaltos, e a distribuição real depende de participação, dano e carga. O valor base precede carga, bônus e troféus. A pesquisa Trilhas de caça acrescenta 3% por nível até 30%. O VIP não muda diretamente o relógio ou os custos. As compras na Loja Real continuam sujeitas às cotas. As poções gratuitas incluem contratos, trocas e primeiras vitórias.

100 pontos e 5 minutos por ponto já existiam. São 288 pontos naturais por dia sem perda pelo teto. Preservar o ritmo permite três visitas espaçadas de oito horas. A Fartura passou de duas vitórias comuns com recursos 5× para três com 3×. Com alvos idênticos e carga suficiente, as três primeiras rendem 9 bases em lugar de 11, redução de 18,2%. O excedente do bônus diário cai de oito para seis bases. A terceira passa a ignorar a carga, como as outras vitórias com Fartura. Em tropas pequenas o retorno líquido pode subir. Reavaliar com telemetria de partidas reais. Não há dedução dupla no recuo. O servidor local usa o tempo da simulação e o modo offline ainda depende do relógio do aparelho.

## Desempenho

Medianas de três passagens por versão em 412×915, escala 2, adaptando benchmark-browser.cjs com 50 quadros de observação em repouso por cena. Quadros desenhados por segundo obtidos por diferença de sceneFrames sobre duração. Abertura até artReady e estado disponível. O heap JS é uma estimativa arredondada do navegador, sem memória gráfica.

| Medida | 0.71.0 | 0.72.0 |
| --- | ---: | ---: |
| Cidade parada | 30,0 | 29,5 |
| Mapa parado | 29,5 | 29,6 |
| Arraste | 56,6 | 57,7 |
| Zoom | 39,5 | 39,5 |
| Arraste na capital | 56,3 | 55,6 |
| Abertura | 1.192 ms | 1.102 ms |
| Heap JS | 177 MB | 177 MB |
| HTML | 63.584.420 bytes | 63.837.847 bytes |

Em 393×851, mediana de 15 chamadas até cálculo do layout, sem aguardar animação. Loja 1,10 → 1,00 ms, inventário com os 67 itens do catálogo 4,20 → 4,40 ms e ida e volta ao mapa 11,40 → 11,60 ms. Oscilações pequenas nesta amostra. A abertura individual variou de 1.070 a 1.573 ms na nova versão. O auditor estima 730 MB se todo o pacote for decodificado. É preciso medir a memória residente no Android.
