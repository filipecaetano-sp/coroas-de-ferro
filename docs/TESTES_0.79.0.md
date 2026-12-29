# Entrega e testes da 0.79.0 (29/12/2026)

Tutorial, tempos de marcha, moradores da cidade, molduras, economia, VIP e castelos de IA. Nada foi testado em aparelho real.

## O que estava errado e foi corrigido

| Onde | Defeito | Correção |
|---|---|---|
| Tutorial | sem quartel, sem espaço para tropa ou depois de mudar de lugar, pedia algo impossível | aponta a obra que falta; quem muda antes da primeira vitória recebe outro acampamento fácil perto |
| Marcha | contador sobre a tropa somava o fuso do aparelho | duração e hora marcada são funções separadas |
| Marcha online | tempo contado do instante em que a resposta chegava | relógio do servidor em cada resposta, com metade da viagem da rede descontada |
| Marcha vencida | ficava em "0s" até o ciclo seguinte | o servidor anda antes de responder |
| Moradores | pulo de lado nas esquinas; gente, guardas e rondas dentro da névoa ou de prédios | curva gradual, rotas e postos só em chão aberto |
| Cidade 8 a 31 | buracos escuros na praça, no largo e no memorial | peças aparecem junto com a pintura |
| Servidor | cidade migrada só era gravada quando alguém jogava | gravada no primeiro lote depois da partida |

## Testes novos

- `tutorial-test.js`: segue só o que o guia manda, na campanha e no reino online. 93 ações e 2,5 h até o castelo 4; 80 partidas com desvios, nenhuma parou.
- `tempo-marcha-test.cjs`: formatos, fuso de São Paulo, volta igual à ida, relógio do reino com rede lenta e aparelho dormindo.
- `castelos-ia-test.js` e `servidor/testes/castelos-ia-test.cjs`: criar, configurar, mover, ativar, desativar e remover, em lote; marcha, reforço e ocupação de jogador devolvidos; jogador comum e moderador recusados; auditoria; reinício.
- `crowd-behavior-test.cjs`: nenhum salto nas esquinas.

## Testes que mudaram, porque a regra mudou de propósito

- `vip-test.js`, `gameplay-test.js`, `reino-test.py`: minutos gratuitos e aceleradores novos.
- `story-test.js`, `territorio-test.js`, `territorio-ui-test.py`, `inicio-test.py`, `percurso-test.py`, `servidor/testes/tutorial-test.py`: sem o passo do recinto; depois do castelo 4, sem cartão na tela.
- `estrategia-ui-test.py`: formato de tempo "45s". `crown-ui`, `expansion-ui` e `strategy-ui`: funções de tempo no molde do ensaio.
- `auditoria`, `convivencia` e `telas` do servidor: os alvos do jogo agora são castelos de IA postos pela administração. `central-cena-test.cjs`: o início da Central tem seis blocos.

## Resultado

- Motor, arte e domínio: 124 arquivos sem falha.
- Navegador, sem rede: 32 roteiros e `reino-test.py`. `cacadas-ui-test.py` falhou duas vezes com a máquina ocupada (a abertura da luta passa sem ser desenhada) e passou duas vezes sozinho; `lab/multiplayer.py` falhou uma vez sob carga e passou nas duas seguintes.
- Online, servidor e PostgreSQL de ensaio: 15 roteiros sem falha, com aplicativo antigo, atualização, reinício e hospedagem do Render.
- Saves antigos, servidor de laboratório e casca Android: sem falha.
- Telas de castelos de IA vistas em 320, 393 e 860 px; as 60 molduras vistas lado a lado.

## Não provado

- Nada em aparelho real: toque, fluidez e sons no POCO X6 Pro.
- Custo de muitos castelos de IA no processador do Render gratuito.
