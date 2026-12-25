# 0.29.0 — População animada e poeira intermitente

- population-atlas-test.cjs: 80 poses únicas, 5 atlas, regiões e alfa validados.
- crowd-behavior-test.cjs: 40 níveis, curvas, distribuição exata dos habitantes, caminhada/repouso, 5 perfis, rotas livres, limites de 200/140/85/45 candidatos e ocultação fora da câmera.
- motion-atlas-test.cjs: 48 poses anteriores, rajadas curtas, pausas sem partículas, ausência de poeira em modo reduzido e cadência 30/60.
- construction-city-test.cjs: renderização real Canvas com migração, obras, desmontagem, reparo e população; 7/118/144 pedestres visíveis nas três cenas.
- Regressões de domínio, itens, geografia, estradas, economia/progressão até o nível 40 e migração do APK 0.28.0 com duas campanhas. Certificado e conteúdo assinados validados; instalação e FPS reais em Android pendentes.

# 0.13.0 — Expansão visual
- expansion-art-test.cjs: 64 recortes, 242 texturas, correspondência entre os assets e seletores dinâmicos.
- expansion-ui-test.cjs: templates de comandantes, expedição, classificação, alianças e cidades rivais.
- expansion-scene-test.cjs: funções de renderização da cidade clássica no nível 10, obra e recursos do mapa com canvas de teste.
- Validação dos 64 arquivos PNG e WebP, todos transparentes e válidos.
- Regressões dos testes de domínio e API local, progressão até nível 10 e migração do APK 0.12.0 aprovadas.
- APK/HTML verificados; ausência de aparelho ou navegador real impede confirmar FPS, instalação e resultado visual no Android.

# 0.12.0 — Expansão de progressão e eventos
- progression-test.js: simulação da campanha até castelo 10 em 1.275,59 horas (~53 dias), sem aceleradores, itens, socorro, tropas ou administração. Coleta pontual, pré-requisitos, depósito e rivais simulados.
- activities-test.js: conclusão real de obras/treinos/pesquisas/expedições, cancelamento, chamada de volta, pontos, resgate idempotente, limite de itens, reinício diário/semanal, migração.
- activities-ui-test.cjs: menus, guias diária/semanal, estados bloqueado/disponível/resgatado e ações; validação de HTML em memória.
- android/revision-test.cjs: migração do APK 0.11.1 real.
- Testes de regressão de domínio, lotes, fronteiras, guerra, inventário e auditoria executados com sucesso.
- API HTTP/SQLite local: duas contas, privacidade, autorização, idempotência, persistência e reinício aprovados.
- Sem emulador ou aparelho Android neste ambiente; a validação visual interativa permanece pendente.

# Verificação 0.11.1 — 20/12/2026

9 suítes anteriores passaram; migração do APK 0.10.0, verificação criptográfica v2 (com rejeição de adulteração), estrutura ZIP e DEX/HTML passaram. Teste físico ainda pendente. Detalhes no relatório Android e android/README.md.

# Atualização 0.11.0 — 20/12/2026

Auditoria de economia, persistência, combate, menus e servidor local. Consulte Coroas-de-Ferro-Auditoria.md para resultados, correções e limitações desta versão. O HTML e o projeto foram atualizados; o APK anterior não foi substituído. O build aceita TypeScript local ou Node 24+ para transformar o código em JavaScript. A compilação Android exige o SDK e a chave de assinatura original.

## Histórico anterior

# Coroas de Ferro 0.7.0 · Verificação de 20/12/2026

- Os quatro sprites originais da população foram empacotados com fundo transparente. O teste visual motion-test.py percorreu uma cidade avançada simulada, verificou caminhos, aldeões, fumaça, progresso de construção, efeito de conclusão, correnteza, chuva, iluminação e modo reduzido. O vídeo de 8 segundos foi gravado no cliente real com tempo de obra simulado.
- Em Chromium, 412 × 915 com escala de pixels 2, 16 prédios, tropas e chuva, a janela de 2,4 segundos registrou 144 quadros (60 FPS) e 0,56 ms de tempo médio de submissão da renderização no CPU. Modo reduzido registrou 72 quadros (30 FPS). Esses números não incluem latência de apresentação da GPU e não representam o desempenho de um Android físico.
- Passaram os testes de regras, migração e colisão de lotes, campanha inicial e anterior, relatórios, guerra regional, torneio, território, duas contas, reinício do servidor e idempotência. A conferência de telas passou em 360 × 800, 412 × 915, 1366 × 768 e 2560 × 1440. Arraste e persistência passaram com toque emulado e mouse.
- O APK usa código de versão 7, assinatura v2/v3 e certificado idêntico à versão 6. Não houve mudança no esquema de salvamento nem na economia. O HTML interno corresponde byte a byte ao distribuído. Instalação e desempenho em aparelho Android físico ainda precisam de validação.

## Histórico

# Coroas de Ferro 0.6.0 · Verificação de 20/12/2026

- Testes de regra: criação e migração de 16 lotes, rejeição de colisão e posição inválida, cancelamento sem reserva residual, reposicionamento, rejeição de salvamento sobreposto e evolução progressiva.
- Chromium em 412×915 com toque emulado e 1366×768 com mouse: arraste verde/vermelho, bloqueio de confirmação, cancelamento sem custo, início de obra, recarga, posição persistida e mudança de local. Catálogo e todos os 16 edifícios testados em cidade avançada. Capturas da cidadela são estado simulado.
- Conferência em 360×800, 412×915, 1366×768 e 2560×1440. Missões, comércio de recursos, campanha anterior, territórios, torneio, combate e laboratório de duas contas testados. O servidor local mantém o layout anterior. Nenhuma alteração na economia da campanha de madeira.
- APK com código de versão 6, assinaturas v2/v3 e mesmo certificado da versão 5. HTML interno idêntico ao distribuído. Instalação e desempenho em aparelho Android físico ainda precisam ser verificados.

## Histórico

# Coroas de Ferro 0.5.0 · Verificação de 19/12/2026

- A simulação de economia e obras percorreu os pré-requisitos até o nível 5 sem recompensas, aceleradores, socorro ou tropas. Com coleta pontual e tempo virtual, os níveis 2, 3, 4 e 5 chegaram em 1,76 h, 14,07 h, 45,57 h e 102,59 h acumuladas. Essa simulação testa construções. Ela não cumpre cada missão de combate.
- O ensaio de toque no Chromium percorreu o início, quatro recompensas, recarga durante a ampliação do castelo e troca de partidas. A campanha nova voltou ao nível 2 depois da troca. Capturas da aldeia e do fortim usam tempo acelerado. A cidadela é uma configuração simulada.
- Conferência em 360 × 800, 412 × 915, 1366 × 768 e 2560 × 1440. O ensaio avançado verificou 19 alvos e 42 imagens em uso. Campanha anterior, regras territoriais, torneio, duas contas locais e reinício do servidor passaram. O Chromium foi executado com fontes DejaVu por incompatibilidade da fonte padrão do ambiente.
- APK código 5 com mesmo certificado e pacote da versão 0.4.0. Assinaturas v2 e v3 válidas e HTML interno idêntico ao arquivo entregue. O aplicativo aplica margens das barras de sistema ao contêiner nativo. Falta verificar visualmente em Android físico, inclusive navegação por três botões.

## Histórico

# Verificação de Coroas de Ferro 0.4.0 · 19/12/2026

- Compilação de 10 pranchas e 40 texturas. visual.py detectou as 40 em uso ao percorrer cidade, exército e reino. Os 16 nomes e os três atalhos abriram os respectivos painéis por toque em 360 e 412 px. Os níveis avançados foram simulados em memória.
- Chromium offline em 360 × 800, 412 × 915, 1366 × 768 e 2560 × 1440 sem exceções de página. Em 360 e 1366 px, a campanha com tempo acelerado passou por obra, recarga, treino, ataque, relatório e cura.
- test.js, war-test.js, frontier-test.js, regional.py, events.py e frontier.py passaram. O laboratório local validou duas contas, disputa de recurso, reinício e repetição de comando.
- stress.py validou comandos duplicados e rejeição de importação inválida. Com 30 marchas sintéticas e câmera parada, 90 quadros renderizados em média de 16,75 ms por quadro no Chromium de teste. Essa medida não prevê o desempenho em aparelhos Android ou durante movimentos de câmera.
- APK 0.4.0 código 4 com assinatura v2 e v3, mesmo pacote e certificado da versão 0.3.0. HTML interno idêntico ao entregue. Esquema 3 mantido. Instalação e atualização no Android físico ou em emulador Android ainda não testadas. Testes de toque em Chromium com emulação de viewport e entrada tátil.

---

# Verificação · Coroas de Ferro 0.3.0 · 19/12/2026

## Resultado desta rodada

- Compilação TypeScript, criação do HTML autocontido e compilação Android concluídas. O HTML extraído do APK corresponde byte a byte ao HTML distribuído. Assinaturas v2 e v3 verificadas. O pacote br.com.valedouro.coroas manteve o certificado SHA-256 f14149f1d01d26701ff1929c64245a6a18ffa587dce8aab7653b202023bb11bc. O código de versão passou de 2 a 3. Sem permissão de Internet.
- Migração de fixture produzida pelo código 0.1.0 com serraria em construção e marcha para o primeiro posto. O estado converteu para esquema 3, completou os dois eventos, conservou os 20 soldados entre guarnição e hospital e preservou a produção.
- Suite original aprovada. Comparação de oito horas contínuas e retomadas, custos, repetição de pedido, cancelamento 1 ms antes do término, acelerador, retirada, coleta disputada, empate, projeção, níveis e cura.
- Novas regras aprovadas em war-test.js. Escudo inicial, confirmação, travessia da ponte, débito do saque no defensor, crédito só ao retornar, recursos protegidos, trégua, reparo, doação, ajuda única, defesa com reforços, retorno ao aliado, mobilização cancelada e vitoriosa, hospital cheio, duração da ocupação, expulsão, desempate, reinício de ciclo e prêmio sem duplicação.
- Chromium 134 headless em Linux, contexto offline. Toque emulado 360 × 800 e mouse 1366 × 768 passaram pela campanha inicial com relógio virtual, reabertura durante obra e marcha, vitória, retorno, cura e 30 infantes aptos. Sem exceções de página. Capturas também em 412 × 915 e 2560 × 1440.
- regional.py testou entrada em aliança, pedido de reforços, escolha de rival, cancelamento e aceitação do aviso de invasão, retorno após recarregar e leitura do relatório. events.py testou inscrição, marcha, ocupação, reabertura, resultado e forja. As capturas usam partidas simuladas para testes.
- Duas abas com o mesmo pedido após reinício registraram uma única obra e um débito. A importação inválida com saldo negativo foi rejeitada.
- Teste curto com 30 marchas injetadas, zoom 0,45 parado, 1366 × 768. Em 90 amostras, cerca de 60 FPS, 16,32 ms por quadro e 4,15 MB de heap JavaScript ao fim. Não mede GPU nem memória total do aplicativo.

## Territórios e servidor de teste

- A fixture da 0.2.0 preservou sua aliança, a obra e a expedição durante a migração para o esquema 3. A fixture da 0.1.0 também passou.
- frontier-test.js validou troca de proprietário, pacto ativo, término do pacto, proteção de forte, aumento de defesa, tributo proporcional, bloqueio de cobrança repetida e auxílio de uso único. frontier.py testou por toque a conquista em 68,64, reabertura e coleta.
- lab/multiplayer.py passou com Node 24.24, SQLite temporário e dois contextos Chromium independentes. O teste abriu duas sessões, iniciou uma obra somente em Valedouro, enviou duas marchas à jazida 61,59 e reiniciou o servidor enquanto viajavam. Verificou o bloqueio na queda, reconexão, repetição idempotente de favorito e recuperação após nova abertura. Valedouro recebeu 120 de madeira, Altamar encontrou a jazida esgotada e não recebeu saque duplicado. Os resumos dos demais jogadores não incluíam saldos, exército, correio ou histórico financeiro. O banco temporário não integra o pacote.
- As telas do laboratório vêm do mesmo HTML servido com um adaptador de rede. Os testes usaram Linux, não o lançador Windows.

## Verificações em aberto

Sem Android físico ou emulador nesta rodada. Ainda faltam instalação limpa, atualização sobre versões anteriores, gestos do sistema, seleção de arquivos e desempenho no POCO X6 Pro. As partidas testadas usam o relógio virtual e não substituem sessões prolongadas. Não houve teste de distribuição pública, de PostgreSQL ou de rede entre aparelhos.

### 0.8.0 — Arte por era
- Testes de domínio, guerra, região, fronteira, economia, migração e colisão passaram.
- Pioneiro: simulação até nível 5 em 102,59 h, preservando curva existente.
- Navegador offline em 360, 412, 1366, 2560 px sem erros de página.
- 16 lotes e toques corretos; posicionamento verde/vermelho, cancelamento, confirmação, recarga e realocação (412/1366).
- Ambiente animado, obra, água, clima e preferência de movimento reduzido permanecem funcionais.
- Seleção visual 1–2, 3–4, 5–6 testada para todos os 16 tipos; diferentes níveis em uma mesma cidade, prévia do próximo estágio e modelos presentes na memória.
- APK assinado com a mesma chave anterior e verificado pelo apksigner. Não testado em dispositivo físico neste ambiente.
- Desempenho em cidade madura sintética: 144 quadros/2,4 s (60 FPS) no modo completo e 72 quadros/2,4 s (30 FPS) no modo reduzido. Teste de estresse separado: 56,37 FPS, ~35,7 MB de heap JS (sem contabilizar memória nativa das texturas).
- Testes play.py em 360/1366 e stress.py passaram.
- HTML dentro do APK idêntico byte a byte ao HTML standalone.

### 0.9.0 — Inventário e proprietário
- 32 itens com identificadores únicos, atlas RGBA, 40 px de corredor transparente, quantidade rastreada e uso validado.
- Teste unitário: itens, consumo/rejeição sem débito, reserva, filas, aceleração de marcha, equipamentos, tropas, proteção, cura, reparo, migração, concessão e remoção administrativas, auditoria e provisão diária.
- Teste em navegador offline (360, 412, 1366): galeria, uso e persistência, senha errada, desbloqueio, concessão, bloqueio, recarga, tentativa não autorizada.
- Teste HTTP com duas contas: conta secundária não autentica proprietário mesmo com chave correta, token administrativo de outra conta não funciona, conta principal sem chave rejeitada, alteração autorizada e registrada, revogação, inventários isolados.
- Campanha, domínio, guerra, capital, fronteira, lotes e posicionamento, evolução visual e servidor de duas contas (reconexão/idempotência) testados sem regressão.
- APK assinado e verificado; não realizado teste com aparelho Android físico.

### 0.10.0 — Interface real
- menu-test.py: 13 telas navegadas em 320×640, 360×800, 412×915, 740×400 e 1366×768. Verifica a barra inferior, dimensões/overflow, filtro de construções, funcionamento de Escape, foco e modo de movimento reduzido.
- Testes de domínio mantidos: test.js, war-test.js, frontier-test.js, pioneer-test.js, grid-test.js, inventory-test.js.
- Navegação e ações reais: play.py (360/1366), pioneer.py, placement-test.py (412/1366), regional.py, events.py, frontier.py, inventory-browser.py (360/412/1366), lab/multiplayer.py e lab/admin-test.py.
- check.py: 360, 412, 1366 e 2560 px, sem erros de página. Inspeção visual de capturas da cidade, catálogo, inventário, construção, exército, aliança e ajustes. Corrigido o agrupamento dos botões do rodapé e restaurado o destaque do botão do mapa.
- APK 0.10.0 versionCode 10, compilado com o mesmo pacote e certificado da versão anterior. HTML standalone e HTML do APK conferidos byte a byte. Não testado em Android físico nesta rodada.

## 0.14.0
Validados: 24 células imperiais, preservação do forte, renderização única do sprite imperial, sete cargos, ranqueamento, autorização de rei/chanceler, suspensão de benefícios, migração sem prêmio duplicado, retorno seguro de marchas antigas, templates do conselho e abas, testes de regressão e APK assinado. Ver relatório 0.14.0. O teste de navegador real não executou devido ao Chromium ausente; não há teste físico Android.

## 0.15.0
Aprovados: regressão completa de domínio e templates; limite de três expedições, intervalo de 90 s, retirada autorizada sem perda da pontuação, retorno, crônicas limitadas, recompensas não duplicadas, migração, consistência do estado; integração HTTP/SQLite com duas contas e perspectiva correta; desenho simulado da capital e 243 texturas; APK 0.15.0 íntegro e assinado com o mesmo certificado. Sem Chromium real e sem aparelho físico neste ambiente.

## 0.16.0
Validados: 262.144 posições, centro 256,256, 653 células reservadas sem construções, escudo e restrições de comando, marcha imperial autorizada, desvios de rotas não imperiais, limites, zoom total e detalhado em canvas simulado, migração de fortaleza real do APK anterior com mesmo nível/rank/renda e guarnição ativa, regressão de domínio e interface, HTTP/SQLite, APK assinado. Sem teste físico ou navegador Chromium real.


## 0.26.0 — Canteiros de obras
768 cenários de Canvas real em construction-test.cjs, 62 texturas únicas com alfa, 16 tipos e quatro estágios, movimentação de ferramentas, guindaste, modo econômico. construction-city-test.cjs verifica a cidade real, três canteiros, atualização de máscaras e remoção ao cancelar/concluir. 34 testes anteriores, migração 0.25.0, HTTP/SQLite e assinatura APK aprovados. Sem teste Android físico.


## 0.27.0 — Construção e demolição
1.280 cenários de Canvas e 110 texturas de obras/demolições. construction-city-test.cjs verifica fases, hit masks, dano, reparo e limpeza de lote. demolition-test.js testa confirmação, cancelamento, conclusão offline, limites, XP e persistência. Testes de regressão, migração APK 0.26.0 e API passaram. Sem teste Android físico.


## 0.28.0 — Fumaça e movimento
48 células com alfa, 7 taxas de atualização simuladas, emissão limitada e movimento reduzido (motion-atlas-test.cjs). 1.280 cenários de construção e demolição, cidade com três obras, migração 0.27.0, regressão de economia/domínio/mapa e integridade do APK. Chromium indisponível; teste opcional city-motion-browser.cjs não executado. Sem Android físico.


## 0.30.0 — Cidadela e interface ilustrada
Testes crown-art, crown-ui e crown-layout: 26 artes e seis fases, HUD cidade/reino, catálogo de 16 construções, inventário, migração de lote real 5×5 com preservação de níveis, recursos e filas. 1.280 casos Canvas de construção/demolição e cidade real com três obras; população adaptativa nos 40 níveis. Regressões de domínio, navegação, geografia, estradas, cache, itens, economia e progressão; migração do APK 0.29.0 e verificação estrutural/criptográfica do APK 0.30.0. Não executado em Android físico nem Chromium; o teste visual dos menus foi por templates, não por captura de navegador.


## 0.31.0 — Interior da fortaleza e expansão
fortress-domain-test, fortress-art-test e fortress-render-test: 40 níveis, 15 expansões, 676 a 5.476 células, bloqueio de lotes e migração da versão 0.30.0; 86 artes, 616 texturas, 40 receitas de muralhas, níveis 2/12/40 em Canvas real e ausência de névoa no nível 40. Regressões de domínio e interface, 1.280 cenários de obras/demolições, população e múltiplas obras aprovados. APK verificado e assinado com o certificado anterior. Sem Android físico nem medição de FPS no aparelho.


## 0.32.0 — Vale fortificado e Farol
valley-domain-test, valley-art-test, valley-render-test e valley-api-test: 40 níveis, 15 expansões, 1.051–5.786 células edificáveis, 31 células de ponte, geometria fixa, migração do APK 0.31.0, 24 recortes originais e 640 texturas, 14 marcos de inteligência e snapshots HTTP nos níveis 1, 8, 40. 5 renderizações reais, sem névoa no nível 40. 1.280 cenários de construção/demolição, população e testes de domínio aprovados; APK com assinatura idêntica à anterior. Não testado em Android físico.
