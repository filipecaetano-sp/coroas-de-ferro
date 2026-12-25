# Problemas conhecidos e pendências (0.63.0)

**Sem validação**
- Aparelho Android real (POCO X6 Pro): desempenho, memória, gestos e atualização sobre a versão instalada. Tudo foi medido em Chromium.
- `build-win.ps1` e o workflow foram ajustados nesta migração, mas não executados no Windows nem no GitHub.
- `build.sh` (com ImageMagick) não foi executado no Windows; aqui a montagem usa `build-win.cjs`.

**Problemas conhecidos**
- Memória cerca de 50–80 MB acima da 0.59.0 (arte e efeitos novos).
- A pintura da muralha não muda com o nível.
- A estátua do Rei Fundador é um busto feito do retrato do governador.
- Recursos acumulam no fim de jogo (mediana ~125 M no dia 730 simulado): falta consumo com retorno estratégico.
- Rivais simulados não cobrem capital, diplomacia e ataque conjunto nas simulações longas.
- Relógio e partida são do aparelho: no modo local o jogador pode alterá-los.

**Identidade e início (0.63.0)**
- Perfil é local: não há conta, autenticação nem verificação de idade. A faixa de idade é declarada e só limita a descrição pública.
- Denúncia, bloqueio e moderação entre jogadores **não existem**. Há só o que os antecede: ids estáveis, `perfilPublico()` sem dado privado e
  filtro local de nomes. Os outros reinos são do jogo e não há conversa; construir isso depende do servidor online.
- Não existe moeda premium no jogo; o pacote de boas-vindas não a inclui.
- Arraste da cidade em densidade 2,75: a 0.63.0 ficou cerca de 6% abaixo da 0.62.0 em Chromium sem placa de vídeo, dentro da oscilação da
  máquina e sem trabalho a mais identificado (`TESTES_0.63.0.md`). Confirmar no aparelho.
- `time-test.js` ("salto lento") exige 4 s e falha em máquina lenta, também na 0.62.0.

**Multiplayer** (detalhes em `ARQUITETURA_MMO.md`)
- O servidor copia o mundo inteiro por comando e atende num processo só; satura perto de 350 pedidos/s. Falta processar por entidade.
- Faltam contas e autenticação, TLS, divisão por regiões e capital de temporada. Capacidade para milhares de jogadores não foi demonstrada.

**Repositório**
- O histórico já soma centenas de MB porque o HTML (~30 MB) é versionado a cada versão. Avaliar Git LFS ou deixar de versioná-lo;
  hoje ele é necessário para o build no Windows sem ImageMagick.
- O repositório é público: código e arte ficam visíveis a qualquer pessoa.
- As melhorias visuais da linha 0.32.1–0.32.4 não foram fundidas: a cidade foi refeita na 0.59.0 e elas perderam o alvo. Os arquivos
  dessa linha estão no histórico do Git e, os que só existiam nela, em `legado/0.32`.
