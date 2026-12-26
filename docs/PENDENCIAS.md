# Problemas conhecidos e pendências (0.65.0)

**Sem validação**
- Aparelho Android real (POCO X6 Pro): desempenho, memória, gestos e atualização sobre a versão instalada. Tudo foi medido em Chromium.
- `build-win.ps1` e o workflow foram ajustados nesta migração, mas não executados no Windows nem no GitHub.
- `build.sh` (com ImageMagick) não foi executado no Windows; aqui a montagem usa `build-win.cjs`.

**Problemas conhecidos**
- Memória cerca de 50–80 MB acima da 0.59.0 (arte e efeitos novos).
- A estátua do Rei Fundador é um busto feito do retrato do governador.
- Recursos acumulam no fim de jogo (mediana ~125 M no dia 730 simulado): falta consumo com retorno estratégico.
- Rivais simulados não cobrem capital, diplomacia e ataque conjunto nas simulações longas.
- Relógio e partida são do aparelho: no modo local o jogador pode alterá-los.

**Identidade e início (0.63.0)**
- Perfil é local: não há conta, autenticação nem verificação de idade. A faixa de idade é declarada e só limita a descrição pública.
- Denúncia, bloqueio e moderação entre jogadores **não existem**. Há só o que os antecede: ids estáveis, `perfilPublico()` sem dado privado e
  filtro local de nomes. Os outros reinos são do jogo e não há conversa; construir isso depende do servidor online.
- Não existe moeda premium no jogo; o pacote de boas-vindas não a inclui.
- `time-test.js` ("salto lento") exige 4 s e falha em máquina lenta, também na 0.62.0.

**Polimento visual e VIP (0.64.0)**
- 60 quadros/s não foram demonstrados: no Chromium sem placa de vídeo e com freio de 4× o arraste fica perto de 40. Falta medir no aparelho.
- Cena parada: 25 a 29 quadros/s nessa mesma condição, contra 28 a 30 na 0.63.0, por causa dos efeitos novos. O modo automático recua sozinho.
- Vibração, sons e áreas seguras (recorte da câmera) só foram exercitados em navegador.
- A ativação VIP de 30 dias não tem como ser renovada dentro do jogo; faltam as fontes (eventos). Os níveis 5 a 10 dependem delas.
- Pessoas que passam podem cobrir por instantes a placa de nível, como até a 0.62.0.
- Arte antiga das construções segue no repositório, fora do pacote (`ARQUIVOS.md`).
- A tela do desenvolvedor ainda usa o `confirm()` do sistema.

**Reconstrução do reino (0.65.0)**
- Os sons foram conferidos por medida e por decodificação no navegador; ninguém os ouviu num aparelho. Chuva, animais e multidão ficaram de fora por falta de arquivo com licença conferida.
- A disputa de pontos é contra os rivais do jogo. No servidor local a chegada, a ocupação e a volta passam pelas mesmas funções, mas não há serviço online nem jogadores reais.
- As etapas da cidade mudam em quatro aparências, não a cada nível; entre elas mudam as construções, o salão e a decoração. No mapa do reino muda o castelo, não o terreno em volta.
- O toque longo, a vibração e o áudio só foram exercitados em Chromium.
- O tutorial com toques automáticos passou de 1 para 2 minutos, por causa da permanência no bosque.

**Multiplayer** (detalhes em `ARQUITETURA_MMO.md`)
- O servidor copia o mundo inteiro por comando e atende num processo só; satura perto de 350 pedidos/s. Falta processar por entidade.
- Faltam contas e autenticação, TLS, divisão por regiões e capital de temporada. Capacidade para milhares de jogadores não foi demonstrada.

**Repositório**
- O histórico já soma centenas de MB porque o HTML (~30 MB) é versionado a cada versão. Avaliar Git LFS ou deixar de versioná-lo;
  hoje ele é necessário para o build no Windows sem ImageMagick.
- O repositório é público: código e arte ficam visíveis a qualquer pessoa.
- As melhorias visuais da linha 0.32.1–0.32.4 não foram fundidas: a cidade foi refeita na 0.59.0 e elas perderam o alvo. Os arquivos
  dessa linha estão no histórico do Git e, os que só existiam nela, em `legado/0.32`.
