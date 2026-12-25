---
name: sincronizar-github
description: Commit, push e integração à main do Coroas de Ferro no GitHub. Usar quando pedirem para enviar, sincronizar ou publicar no repositório.
argument-hint: "[branch]"
---

# Sincronizar: $ARGUMENTS

Só com pedido. Repositório **público**. Nunca `force push`, reescrita de histórico ou `--no-verify`.

1. Credencial (uma vez por clone): `git config --local credential.https://github.com.username filipecaetano-sp`
   (há duas contas no Git Credential Manager; sem isso o seletor abre a cada operação).
2. `git status`; conferir que não há chave, senha ou token no que vai subir.
3. Commit em branch próprio, nunca direto na `main`.
4. `python ferramentas/enviar-github.py <branch>`: valida o acesso sem abrir janela, divide envios grandes em lotes
   (evita HTTP 408), limita tentativas e confirma o commit remoto. `--simular` mostra o tamanho.
5. Integrar: `git fetch`; `git switch main`; `git merge --ff-only origin/main`; `git merge --ff-only <branch>`;
   `git push origin main`. Se não for avanço direto, parar e explicar: há commits remotos a integrar.
6. Confirmar com `git ls-remote origin` que `main` está no commit local.

Falha de autenticação: não repetir. Pedir um `git push` manual no terminal do usuário.
