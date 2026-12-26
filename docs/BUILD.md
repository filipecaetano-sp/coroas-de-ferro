# Build, assinatura e versão

## Ambiente
Node 22.13+ (validado em 22.24.0), Python 3.12+ (validado em 3.13.18), ImageMagick com o comando `convert` (validado em 6.9.12-98).
`requirements.txt` cobre navegador e APK; `requirements-arte.txt` só é preciso para refazer arte.

## Montagem
- `bash build.sh` gera tudo a partir de `assets/`. Referência da 0.68.0:
  - `Coroas-de-Ferro.html` `0e251387cd3408a0fe7f7b26fee03fcee181cb66ffba1029bfcd514e5021b3dd` (55.878.227 bytes)
  - `core.js` `a3937f9d60772f9f875f3d49a53bebe4cdf0c8b6c5ca2225c65b68d1cb5044ff`
- Outra versão do ImageMagick pode codificar as imagens com bytes diferentes; o jogo é o mesmo, a soma não.
- Windows: `node build-win.cjs` reaproveita as texturas do HTML versionado e chega à mesma soma. Alterou arte: `--pack`, com o
  ImageMagick antes de `System32` no PATH (o `convert.exe` do Windows é outro programa).

## APK (só quando pedido)
No Windows, um comando monta, assina, confere o certificado e publica no GitHub Releases:
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File build-win.ps1 -BuildApk -Publish
```
Sem `-Publish`, só gera o APK em `Downloads\Coroas de Ferro`. `-SkipBuild` empacota o HTML já montado. A publicação
(`ferramentas/publicar-release.py`; `--simular` só confere) exige o commit na `main` do GitHub e não substitui versão publicada.
Fora do Windows, `android.sh` usa `KEY` e `KEY_PASSWORD_FILE`. Nenhum script cria chave.
Alterar `android/Main.java` ou recursos nativos exige o SDK; HTML e JS não.

### Ícone (0.67.0)
- Ícone adaptável: `android/res/drawable-nodpi/icone_{fundo,frente}.webp`, `drawable/icone_mono.xml` (tema monocromático) e `drawable-anydpi-v26/icone.xml`. O manifesto aponta para `@drawable/icone`.
- `android/wrapper.zip` já traz os recursos compilados com `aapt2`; o `repack.py` copia tudo o que está em `res/`. Mudou o ícone: recompilar com `aapt2 compile` e `aapt2 link` e trocar `resources.arsc` e `res/` do
  pacote, sem tocar no `dex`. Conferido com `aapt2 dump`; um APK de teste da 0.67.0, com chave própria de teste, foi gerado e conferido em 26/12/2026; com o certificado oficial, ainda não.

## Assinatura
O Android só atualiza o app se o certificado for o mesmo. Existem três identidades no mesmo pacote `br.com.valedouro.coroas.v2`:

| SHA-256 do certificado | Usada em |
|---|---|
| `048df8173fb96d08755f9a04212b0bffb1778ea2d8c77cfd9a69e072e04a430b` | **atual**: 0.60.0 republicada em 2026-12-25 em diante (e, antes, 0.32.1–0.32.4) |
| `f7e4d9e955fa7b3277b58b609ba363f38e7b29987177a366f59ffd3e02e492cf` | 0.33.0–0.60.0 anteriores; chave não localizada |
| `d83bca8c6c8b4d23231386ffad46e94674b7d6869c89f5a0e74565f757b9d7c5` | 0.11.1–0.32.0 |

- Troca decidida em 2026-12-25: quem tem um APK `f7e4…` instalado precisa desinstalá-lo, o que apaga o progresso salvo no
  aparelho. Para levar a partida: Ajustes → Exportar partida antes, Importar partida depois.
- A chave atual fica fora do repositório, em `%LOCALAPPDATA%\Coroas-de-Ferro-Signing`
  (`Coroas-de-Ferro-Assinatura.p12` e o arquivo de senha). Guardar cópia em outro lugar.
- Perder a chave atual impede atualizar o app instalado.
- `build-win.ps1` e o workflow conferem o certificado e descartam APK assinado com outra chave.

## GitHub Actions
`android-apk.yml` agora é só manual. Antes, cada push em `main` gerava um APK e, sem segredos, criava chave temporária. Para usá-lo,
os segredos `APK_KEY_BASE64` e `APK_KEY_PASSWORD` precisam conter a chave atual. Ainda não foi executado depois da mudança.

## Nova versão
1. `cache.js` (`GAME_BUILD`), `android/AndroidManifest.xml` (`versionCode` + 1 e `versionName`), `package.json` e `expansion-art-test.cjs`.
2. Mudou número de regra: `RULES_VERSION`. Mudou enquadramento: `CITY_CAMERA` (12, `art.js`). Mudou lote: `CITY_LAYOUT_REVISION` (12) com migração.
3. Montar, `bash ferramentas/testar.sh tudo`, registrar em `docs/PROGRESSO.md`, versionar o HTML junto do código.
