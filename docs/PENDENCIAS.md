# Problemas conhecidos e pendências (0.60.0)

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

**Multiplayer** (detalhes em `ARQUITETURA_MMO.md`)
- O servidor copia o mundo inteiro por comando e atende num processo só; satura perto de 350 pedidos/s. Falta processar por entidade.
- Faltam contas e autenticação, TLS, divisão por regiões e capital de temporada. Capacidade para milhares de jogadores não foi demonstrada.

**Repositório**
- O histórico já soma centenas de MB porque o HTML (~30 MB) é versionado a cada versão. Avaliar Git LFS ou deixar de versioná-lo;
  hoje ele é necessário para o build no Windows sem ImageMagick.
- O repositório é público: código e arte ficam visíveis a qualquer pessoa.
- As melhorias visuais da linha 0.32.1–0.32.4 não foram fundidas: a cidade foi refeita na 0.59.0 e elas perderam o alvo. Os arquivos
  dessa linha estão no histórico do Git e, os que só existiam nela, em `legado/0.32`.
