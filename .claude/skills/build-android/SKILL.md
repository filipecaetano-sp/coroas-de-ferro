---
name: build-android
description: Montar o HTML e, somente quando pedirem APK ou versão nova, gerar e verificar o APK Android assinado do Coroas de Ferro.
argument-hint: "[versão]"
---

# Build Android: $ARGUMENTS

Ler `docs/BUILD.md` antes. APK, versão nova ou publicação **só com pedido explícito**.

1. HTML (Windows): `node build-win.cjs` (`--pack` se a arte mudou; exige ImageMagick à frente de `System32`).
2. Versão nova: seguir "Nova versão" do `BUILD.md` (versionCode sempre maior).
3. `bash ferramentas/testar.sh tudo`.
4. APK oficial: GitHub Actions, fluxo manual `android-apk.yml` na `main` (`docs/BUILD.md`, "GitHub Actions"); os segredos já existem, não pedir de novo.
   Reserva, no Windows do dono: `powershell -NoProfile -ExecutionPolicy Bypass -File build-win.ps1 -BuildApk`; para publicar no Releases, acrescentar
   `-Publish` (o código precisa estar na main do GitHub).
5. O certificado precisa ser `048df817…430b`; o script descarta qualquer outro.
6. Chave e senha: nunca abrir, imprimir, copiar para o repositório ou criar chave nova.
7. Nunca sugerir desinstalar o app.
