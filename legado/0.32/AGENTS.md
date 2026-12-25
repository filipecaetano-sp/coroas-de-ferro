# AGENTS.md — Coroas de Ferro

Regras permanentes para agentes que continuam o desenvolvimento deste repositório.

## Identificação
- Repositório oficial: `https://github.com/filipecaetano-sp/coroas-de-ferro` (`main`).
- Remote local `origin`: `https://filipecaetano-sp@github.com/filipecaetano-sp/coroas-de-ferro.git`.
- Caminho local oficial do repositório: `C:\Users\Filipe Windows 11\Documents\GitHub\coroas-de-ferro` (fora do OneDrive após desativação do backup de Documentos; a pasta antiga `OneDrive\Documentos\GitHub\coroas-de-ferro` ficou vazia e não deve ser usada).
- Versão base de continuidade: `0.32.0` (21/12/2026) — Vale fortificado e Farol.
- Identificador Android permanente: `br.com.valedouro.coroas.v2`.
- Idioma do jogo e da documentação: português brasileiro (PT-BR).
- Modelo atual: offline (com laboratório experimental HTTP/SQLite separado em `lab/`).

## Diretrizes obrigatórias
1. **Nunca reconstruir do zero.** Evoluir incrementalmente a partir dos arquivos existentes.
2. **Preservar assets e identidade visual.** Não descartar sprites WebP nem substituir construções por formas geométricas simples.
3. **Compatibilidade de saves e Android.** Preservar `schema`, `cityLayoutRevision`, `mapRevision`, migrações e o `applicationId` `br.com.valedouro.coroas.v2`. Nunca gerar nova keystore silenciosamente.
4. **Fonte única da verdade.** Parâmetros econômicos, tempos e limites ficam centralizados em `ECONOMY` (`catalog.ts`) e compartilhados entre cliente e servidor.
5. **Segurança e futuro online.**
   - Separar regras de domínio (`*.ts`), renderização (`art.js`, `ambience.js`, `realm-render.js`) e UI (`ui.js`, `menu-ui.js`, `inventory-ui.js`, etc.).
   - Não expor chaves privadas, keystores, senhas ou tokens no código ou no Git.
   - Nunca confiar no cliente para validar ações competitivas em produção.
6. **Eficiência de contexto.** Consulte `docs/PROJECT_STATE.md`, `docs/ROADMAP.md` e `docs/DECISIONS.md` antes de varrer o repositório. Prefira leituras e edições pontuais.
7. **Testes honestos.** Nunca inventar resultados de testes, builds ou push. Diferenciar testes automatizados, navegador e dispositivo físico (referência: POCO X6 Pro, 12 GB RAM).
8. **Controle de versão.** Nunca usar `force push`. Não versionar temporários, caches, `node_modules` ou credenciais.

## Compilação principal
- Domínio TS -> JS: `node compile-core.cjs` (ou `tsc` via `build.sh`).
- Pacote HTML completo: `bash build.sh` (ou `node build-win.cjs` no Windows).
- Android APK: `bash android.sh` (ou `build-win.ps1 -BuildApk` no Windows; exige `KEY` e `KEY_PASSWORD_FILE` privados fora do repositório).

## Entrega e organização de artefatos (Android)
- Plataforma principal de testes: **Android**.
- Sempre que realizar alterações no jogo: compilar, testar e gerar automaticamente o APK atualizado.
- Disponibilizar **somente o APK** como arquivo para download na resposta final.
- Padrão de nome automático conforme a versão do manifesto: `Coroas-de-Ferro-v<versão>.apk` (ex.: `Coroas-de-Ferro-v0.32.1.apk`).
- Pasta de entrega permanente: `%USERPROFILE%\Downloads\Coroas de Ferro`.
- Manter **somente o APK mais recente** na pasta principal; mover versões anteriores para a subpasta `Histórico` (`%USERPROFILE%\Downloads\Coroas de Ferro\Histórico`).
- Pasta de distribuição privada no OneDrive: resolver via Registro (`HKCU:\Software\Microsoft\OneDrive\Accounts\*` -> `UserFolder`), com fallback para `%OneDriveConsumer%`, `%OneDrive%` ou `%USERPROFILE%\OneDrive`, subpasta `Coroas de Ferro`. Sempre que gerar e validar um novo APK, copiar automaticamente também como `Coroas-de-Ferro-Latest.apk` nessa pasta, substituindo a versão anterior para download direto no Android.
- **Verificação honesta de nuvem:** nunca afirmar que o APK foi sincronizado no OneDrive sem confirmar que `OneDrive.exe` está instalado, autenticado e em execução (ou confirmar o arquivo diretamente no OneDrive Web).
- **Ambiente remoto validado (21/12/2026):** `OneDrive.exe` instalado e ativo (`Account=Personal`, `UserFolder=C:\Users\Filipe Windows 11\OneDrive`), sincronizando exclusivamente `Coroas de Ferro\Coroas-de-Ferro-Latest.apk` sem necessidade de navegador. Energia do Windows em `Desempenho Máximo`, com suspensão e hibernação desativadas (`STANDBYIDLE=0`, `HIBERNATEIDLE=0`).
- Nunca armazenar ou sincronizar chaves privadas, keystores ou senhas de assinatura na pasta do OneDrive.
- Não disponibilizar HTML, ZIP, código-fonte, relatórios ou documentação para download, salvo solicitação explícita do proprietário.
- Preservar a assinatura original, o identificador `br.com.valedouro.coroas.v2` e a compatibilidade com saves existentes.
- Identidade permanente de assinatura (autorizada a partir da `v0.32.1`): armazenada localmente fora do Git e do OneDrive em `%LOCALAPPDATA%\Coroas-de-Ferro-Signing` (`Coroas-de-Ferro-Assinatura.p12` e `Coroas-de-Ferro-Senha-Assinatura.txt`), reutilizada automaticamente por `build-win.ps1`. Nunca versionar ou copiar esses arquivos para o OneDrive.
- Atualizar automaticamente o GitHub (`main`, sem `force push`) após os testes.
- Nunca incluir credenciais ou chaves privadas no repositório.
- Formato da resposta final de entrega: apenas **versão**, **resumo curto das alterações**, **resultado dos testes**, **status do GitHub** e o **APK para download**.
- Em caso de falha na compilação ou assinatura: resolver autonomamente quando possível e **nunca** disponibilizar um APK inválido.
