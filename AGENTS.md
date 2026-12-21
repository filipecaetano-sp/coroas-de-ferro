# AGENTS.md — Coroas de Ferro

Regras permanentes para agentes que continuam o desenvolvimento deste repositório.

## Identificação
- Repositório oficial: `https://github.com/filipecaetano-sp/coroas-de-ferro` (`main`).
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
- Pacote HTML completo: `bash build.sh`.
- Android APK: `bash android.sh` (exige `KEY` e `KEY_PASSWORD_FILE` privados fora do repositório).
