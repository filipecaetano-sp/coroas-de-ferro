# Testes e desempenho da 0.70.0

Executado em 27/12/2026, em Linux com Chromium sem placa de vídeo. **Nenhum teste rodou em Android real** e **ninguém ouviu os sons**: o que se diz deles aqui é medida, não avaliação de ouvido.

| Conjunto | Resultado |
|---|---|
| Motor, domínio, arte e interface (`*-test.js` 76, `*-test.cjs` 35) | 110 de 111 sem falha; a exceção é `time-test.js` (abaixo) |
| Navegador | 19 roteiros sem falha sobre o arquivo final, com o novo `percurso-test.py` |
| Auditoria de telas (`ui-audit.py`) | 5 tamanhos (320×568 a 1366×768) sem corte, sobreposição nem erro de console |
| Partidas antigas | 35 de `ferramentas/fixtures` (0.46.0 a 0.69.0) válidas, com um dia simulado depois |
| Servidor local | 5 roteiros sem falha; `teste-servidor.cjs` com 35 cenários |
| Simulação de progressão | casual e ativo com duas sementes, intensivo com uma, em 7, 30, 60 e 90 dias, contra a 0.69.0 (`BALANCEAMENTO.md`) |

- `time-test.js` exige que dez anos de ausência sejam calculados em 4 s. Passou nas rodadas do começo do dia; na bateria final a máquina estava mais lenta e o limite estourou **nas duas versões** (tempos abaixo). A asserção não foi
  mudada.
- `assets-audit.py` falhou uma vez porque conferia as imagens enquanto as folhas de animação ainda chegavam. Agora espera o pacote inteiro (antes via uma parte) e passou nas três repetições.

## Testes novos
- `percurso-test.py`: uma conta só, do cadastro ao reinício: tutorial inteiro, hospital sem escolher terreno, treino, cura grátis, vencimento e volta da ativação VIP, seis trocas entre cidade e mapa, os quatro recursos, marchas de
  quatro tamanhos, pátio com muita e com pouca tropa, comandante, Sir Aldric e reabertura com tudo igual.
- `vip-test.js` (ampliado): os dez tempos nas quatro filas no segundo exato do limite, ativação vencida, subir de nível com fila em curso, lote partido, pedido repetido, pontos e migração.
- `acampamentos-test.js`: quantidade por província, distância mínima, fortes sem sobreposição, tutorial preservado, marcha antiga e troca do forte possuído.
- `castelo-eixo-test.cjs`: a porta dos 40 castelos no eixo da escadaria, medida no desenho.
- `patio-test.cjs`: faixas do pátio, composição, quem sai e volta, comandante de cada personagem e nenhum uso da foto do jogador.
- `mundo-vivo-test.py`, partes `profundidade` e `passos`: quem passa por trás some ponto a ponto; pé parado no chão durante a passada.
- `reino-test.py`, parte `mesa`: teto de vozes, repetição, distância, segundo plano, laços, memória e coleta dos quatro recursos.
- `som-test.cjs`: mesa de som com um áudio de mentira: prioridade, teto de vozes, distância e lado, agrupamento de resgates, segundo plano, variação das coletas, todo som chamado existe e nenhum tem licença incerta.
- Fixtures `save-069` e `save-069-cheia`, gravadas pelo motor da 0.69.0.

## Testes ajustados porque a regra mudou de propósito
- Tempo grátis e cura: `gameplay-test.js`, `economy-ui-test.cjs`, `polimento-test.py`.
- Construir não pede terreno: `e2e.py`, `lab/multiplayer.py`, `lotes-test.js`.
- Conquista do reino também dá pontos VIP: `cacadas-test.js`. Conselhos em três graus: `inicio-test.py`.
- `estrategia-ui-test.py`: a espera antes de recarregar ficou maior, porque com três navegadores a missão acabava durante a recarga. A asserção é a mesma.

## Defeitos achados nesta versão, corrigidos
- Partir treino ou cura em lotes mínimos zeraria a espera com o GRÁTIS. Agora o tempo poupado desconta do lote seguinte.
- Fortes desenhados um sobre o outro no mapa (416 casos) e covis em ruínas de espécie trocada.
- `relevo.ts` ficou uma montagem atrás da paisagem depois do corte de fortes, e criaturas nasciam sobre a mata. A bateria final acusou; o arquivo foi refeito e gerá-lo de novo dá o mesmo resultado.
- No mapa afastado, com mais criaturas do que o limite do quadro, algumas viravam só a placa do nível (com qualidade média, 9 de 21 na tela de um celular). Vinha da 0.69.0. Agora a criatura sempre aparece e o limite corta só companheiros
  e guardas.
- Abrir uma folha de animação prendia o quadro por cerca de 138 ms com o processador freado; agora ela é decodificada fora do quadro e o maior bloco no arraste da cidade é de 15 ms.
- Recolorir a tropa na cor do reino guardava a folha inteira de cada arma; agora só o rumo que aparece.

## Áudio, por medida
- 105 sons, nenhum saturado; pico e volume médio conferidos na montagem (`assets/sons/montar.py`). Doze vozes ao mesmo tempo no máximo, sete em qualidade baixa.
- A demonstração de 43 s com 20 sons tem pico 0,75 e média 0,063.
- Timbre, naturalidade e cansaço não foram avaliados por ninguém.

## Desempenho
`ferramentas/desempenho.py 4` (processador freado 4×), 393×850 a 2,75×, castelo 25, versões alternadas na mesma máquina, sem outro processo pesado, com `QUALIDADE=medium`: na automática a resolução e os efeitos mudam a cada rodada.

| Mapa, dois pares de rodadas | 0.69.0 | 0.70.0 |
|---|---|---|
| Parado, quadros/s (limite 30) | 28,7 · 29,2 | 30,0 · 30,2 |
| Parado, desenho por quadro | 5,2 · 4,9 ms | 6,5 · 6,7 ms |
| Arraste, quadros/s | 21,8 · 20,6 | 24,3 · 22,7 |
| Arraste, pior quadro | 240 · 351 ms | 185 · 186 ms |
| Zoom contínuo, quadros/s | 37,9 · 38,7 | 40,0 · 39,0 |
| Memória da página no mapa | 680 · 689 MB | 678 · 676 MB |
| Depois de 16 idas e voltas | 690 · 701 MB | 692 · 687 MB |

| Cidade, dois pares de rodadas | 0.69.0 | 0.70.0 |
|---|---|---|
| Abertura | 0,97 · 0,98 s | 1,04 · 0,93 s |
| Parado, quadros/s (limite 30) | 30,1 · 29,6 | 30,0 · 30,0 |
| Arraste, quadros/s | 58,9 · 59,1 | 57,9 · 59,5 |
| Zoom contínuo, quadros/s | 53,9 · 57,9 | 53,9 · 58,4 |
| Memória após coleta | 486 · 487 MB | 517 · 516 MB |

| Pacote | 0.69.0 | 0.70.0 |
|---|---|---|
| HTML | 56.084.416 bytes | 60.676.957 bytes (+8,2%) |

- **Mapa:** memória igual, sem crescer nas idas e voltas; arraste um pouco melhor. Esconder quem passa por trás custa cerca de 1,5 ms por quadro no processador freado; o recorte só acontece onde há tinta na frente da figura.
- **Cidade:** mesmos quadros por segundo com até 58 soldados, guardas, rondas e comandante. A memória sobe 30 MB (6%): folhas da gente nova, sons e o pacote maior.
- **Saltos de tempo** (`time-test.js`): um ano e dez anos levam o mesmo nas duas versões (dez anos: 4,5 a 5,3 s na 0.69.0 e 4,8 a 5,4 s na 0.70.0, na mesma máquina).
- Quadros por segundo com o processador freado e sem placa de vídeo servem para comparar versões, não para prever o aparelho.

## Não executado
- Aparelho Android (toque, vibração, áudio, bateria, atualização sobre a versão instalada), APK e build no Windows.
- Multiplayer online: só contas locais, em `127.0.0.1`, num processo.
