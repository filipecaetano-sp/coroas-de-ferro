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
4. APK: `python -I android/repack.py build android/wrapper.zip Coroas-de-Ferro.html <chave.p12> <senha.txt> <saida.apk> --code N --version X`
   e `python -I android/repack.py verify <saida.apk>`.
5. O certificado precisa ser `f7e4d9e9…92cf`. Outro: descartar o APK. Há duas chaves antigas, uma com o mesmo nome de arquivo.
6. Chave e senha: passar só o caminho; nunca abrir, imprimir, copiar para o repositório ou criar chave nova.
7. Nunca sugerir desinstalar o app.
