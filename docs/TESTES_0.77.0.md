# Testes da 0.77.0 (28/12/2026)

## Lotes por território

| Território | Castelo | Principais | Produtivos | Total | Acumulado |
|---|---|---|---|---|---|
| Recinto do castelo | 1 a 7 | 11 | 7 | 18 | 18 |
| Terraços do Carvalho | 8 | 4 | 7 | 11 | 29 |
| Baixada dos Lagos | 10 | 0 | 27 | 27 | 56 |

Até o castelo 7 o jogo libera 18 construções, exatamente o que cabe no recinto. O castelo e a muralha não ocupam lote.

![Castelo 2](0.77.0/castelo-02.webp) ![Castelo 7](0.77.0/castelo-07.webp) ![Castelo 8](0.77.0/castelo-08.webp) ![Castelo 9](0.77.0/castelo-09.webp) ![Castelo 10](0.77.0/castelo-10.webp)

As cidades das capturas saíram do percurso abaixo, não foram montadas à mão.

## A progressão gratuita é viável

`territorio-test.js` joga do castelo 1 ao 10 fazendo **só o que Sir Aldric manda**, sem compra nem Moeda Real: 366 toques, nenhum beco sem saída.

| Castelo | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|
| Horas de jogo | 0,3 | 2,3 | 2,5 | 3,3 | 4,2 | 17,4 | 26 | 91,6 |
| Lotes livres ao chegar | 3 | 3 | 2 | 2 | 2 | 9 | 8 | 35 |

É o ritmo de quem obedece ao guia e mais nada. Quem também joga por conta própria anda mais depressa: na simulação de 14 dias (`ferramentas/progressao.js`) o casual chega ao 8 em 2,07 dias, ao 10 em 2,54 e ao 11 em 6,07, igual ou melhor que na 0.76.2 ([tabela](BALANCEAMENTO.md)).

## O que cada prova cobre

| Prova | Ambiente | Resultado |
|---|---|---|
| Lotes, folga em todo nível, obra e mudança em chão fechado | motor (`territorio-test.js`, `lotes-test.js`) | passa |
| Tutorial em 60 ordens diferentes, ações antecipadas, seis crônicas | motor (`story-test.js`) | passa; maior espera 140 s |
| Suíte de motor, arte e domínio, 121 arquivos | Node | passa; `time-test.js` só com a máquina livre, como antes |
| Migração: 240 plantas geradas e duas partidas da 0.76.2 | motor | níveis, tropas, recursos e pesquisas idênticos; só muda de lugar o que ficou sob a névoa |
| Partidas de versões anteriores | motor e Chromium | abrem |
| 17 ordens forjadas (lote, território, cena, ferramentas) | servidor e PostgreSQL reais | todas recusadas |
| Reino gravado pela 0.76.2 aberto pela 0.77.0 | os dois servidores, mesmo banco | abre com todas as contas; aplicativo 81 recebe "atualize" |
| Expansão com queda no meio e dois aparelhos ao mesmo tempo | servidor | vale uma vez e sobrevive ao reinício |
| Névoa em cinco câmeras, toque, interface por cima | Chromium (`territorio-ui-test.py`) | presa ao cenário com erro menor que 1,2 px |
| Cena nos castelos 8 e 10: assistida, pulada, fechada no meio | Chromium | passa |
| Tutorial por toques reais, do cadastro à cerimônia | Chromium (`inicio-test.py`, `percurso-test.py`) | passa |
| Casca Android | Android 14 simulado (Robolectric) | passa |
| **Aparelho real (POCO X6 Pro)** | | **não testado** |

`loja-ui-test.py` em 1280x800 aponta três cartões de moldura cortados, defeito que já oscilava antes e não foi tocado.

## Defeito encontrado e corrigido

A conversão do roteiro só alcançava a primeira cidade do mundo. No reino publicado, o servidor novo teria recusado abrir: "estado inválido". O teste de virada entre as duas versões pegou o caso antes do envio.

## Desempenho

Chromium sem placa de vídeo, CPU freada em 4 vezes, castelo 7: arrastar com névoa rende 27 a 43 quadros por segundo, contra 51 a 55 sem ela. O custo é quase todo de composição, que no celular fica com a placa de vídeo; ali só dá para confirmar no aparelho. Sem o freio, 16,5 ms por quadro. Na qualidade econômica o véu que se move é desligado. Depois do castelo 10 a névoa sai da memória.

## Regras que mudaram de propósito nos testes

Tabela de lotes por castelo (19 degraus viraram 3), 48 lotes para 56, anexos esperados, 12 enfeites pintados para 10, um passo a mais no tutorial, orientação ainda na tela depois da cerimônia e obra antiga que muda de lote quando ficou sob a névoa.
