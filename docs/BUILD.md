# Build, assinatura e versão

## 0.83.3 · Cofres da Coroa · Android 95

Mesma casca e identificador da 0.83.2. Inclui o catálogo 2 e as correções de renovação e cotas. Para compras online, sincronizar também o motor do servidor em operação separada.

## 0.83.2 · Movimento · Android 94

Casca mantida. Código 94, sem mudança de regras ou publicação do servidor. Branch de entrega apk/economia-0.83.1, revisão posterior à primeira montagem. Conferir o APK no fluxo Android oficial.

## 0.83.1 · Candidata Android 93

A versão local usa o pacote br.com.valedouro.coroas.v2, Android 93 e a mesma casca. A montagem limpa por bash build.sh e o empacotamento com as funções de android/repack.py passaram nas verificações de manifesto, alinhamento, DEX, CRC e HTML. O arquivo sem assinatura não instala no Android. A assinatura permanece reservada ao fluxo oficial e depende do envio autorizado da revisão ao GitHub.

## 0.83.0 · Safra do reino · Android 92

Versão 0.83.0, versionCode 92, revisão econômica 3. Sem DDL e sem alteração da versão mínima de conexão. Recomenda-se atualizar servidor e aplicativo em conjunto para os novos preços e prazos. Recriar a casca com `bash android/casca.sh`, montar com `node build-win.cjs --no-tests` e conferir assinatura pelo fluxo oficial `android-apk.yml` na main.

## 0.82.0 · Conselho das alianças · Android 91

Versão do cliente, manifesto, pacotes e servidor alinhados. Casca recompilada com `bash android/casca.sh`. Gerar o APK pelo fluxo manual `android-apk.yml` da main e conferir o certificado v2 e o arquivo de somas do artefato. Usar o mesmo identificador para instalar sobre a versão oficial anterior.

## 0.81.1 · Botões do reino · Android 90

A casca foi recompilada com `bash android/casca.sh`. A versão do cliente online acompanha o código 90. O pacote reutiliza as fontes, os cenários e os ícones locais da versão anterior. Confira o toque em `python3 botoes-test.py` depois de montar o HTML.

## 0.81.0 · Interface medieval cinematográfica · Android 89

A casca foi recompilada para o código 89. Os dois montadores usam `cenarios.cjs` para incorporar a Source Serif 4, os ícones e os fundos WebP antes de `interface.css`. A capa vertical em `assets/narrativa/splash.webp` é independente do gerador das cenas do prólogo. Não é preciso acessar a rede para carregar a interface.

Motor SHA-256 `c1abe9f65555fee1e0e0cc2f0a2a85cc7083bb3b0c978a865b59a1e87bf9a116`. O fluxo oficial recompõe as texturas antes de empacotar e assinar.

## 0.80.1 · Desempenho do chat · Android 88

Manifesto, casca recompilada e cliente online na versão 88. Motor e formato de save inalterados. HTML local com arte em cache de 63.097.231 bytes, SHA-256 `4e261dc44c6e6814751336f789785e5e4ad0d0e7126c4397d31ae71f5dc56d7d`. O fluxo oficial recompõe a arte antes de assinar.

## 0.80.0 · Android 87

- HTML autônomo recomposto com `node build-win.cjs --filtrar-arte` e as montagens seguintes, 63.095.154 bytes, SHA-256 `22af07b7a8b1da7861f574b4a078e9fe9f980478e32f6c49ecc476cff7066e07`. O fluxo oficial refaz a arte com ImageMagick. A codificação das imagens pode variar conforme o ambiente.
- `--filtrar-arte` aplica `arte-fora.cjs` ao catálogo já codificado. Use `--pack` quando houver imagens novas. As duas montagens incluem `interface.css` após as folhas específicas.
- Motor `c1abe9f65555fee1e0e0cc2f0a2a85cc7083bb3b0c978a865b59a1e87bf9a116`, regras `2027-01-06.1`, sem migração. `VERSAO_DO_REINO` permanece 82. Cliente online e manifesto indicam 87. A casca foi recompilada pela versão. Assinatura oficial pelo fluxo manual da main.

## 0.79.0 · Android 86

- HTML autônomo em `out/Coroas-de-Ferro.html`, 63.278.447 bytes, SHA-256 `64662035c42f3ec0b2539193a30c0a0b98762f1376790c33f91f39d6d2edb9b6`.
- Motor `c1abe9f65555fee1e0e0cc2f0a2a85cc7083bb3b0c978a865b59a1e87bf9a116`, regras `2027-01-06.1`. Casca nativa igual; `wrapper.zip` recompilado só pela versão. Sem migração nova no banco.
- `VERSAO_DO_REINO` continua 82. APK oficial pelo GitHub Actions, a partir da `main`.

## 0.78.1 · Android 85

- HTML autônomo em `out/Coroas-de-Ferro.html`, 63.262.094 bytes, SHA-256 `9f24e449b922e882339120a5ce8d81fab43959498ba073c9e2e88a4661e0c057`.
- Motor igual ao da 0.78.0 (`48b93336…`), regras `2027-01-05.2`. Casca nativa igual; `wrapper.zip` recompilado só pela versão.
- `VERSAO_DO_REINO` continua 82. **APK oficial gerado no GitHub Actions** em 29/12/2026, commit `d227101`, execução 52433553095, certificado `048df817…430b` conferido pelo fluxo.

## 0.78.0 · Android 84

- HTML autônomo em `out/Coroas-de-Ferro.html`, 63.227.118 bytes, SHA-256 `8e189e0d9e7138ba6e79b833ab6da446bc059a279e16c11405a2892ce9f90657`.
- Motor `48b933363e68684b403cd277f959d7cbc8e5b20c266584240a5d925507695c1c`, regras `2027-01-05.2`. **Casca nativa nova**: `Main.java` ganhou `salvar`, que exporta JSON ou CSV pelo seletor do Android.
- `VERSAO_DO_REINO` continua 82: os aplicativos 82 e 83 entram no servidor novo.
- **APK oficial gerado no GitHub Actions** em 29/12/2026, a partir do commit `de155e5`, com o certificado `048df817…430b` conferido pelo próprio fluxo.

## 0.77.1 · Android 83

- HTML autônomo em `out/Coroas-de-Ferro.html`, 63.133.903 bytes, SHA-256 `6433f5af3cf875785e5070adfee86b1659e910293cdbde58624c5d626f024250`.
- Motor `6eb852afb50adf4b52925e2601d01972ebe00dcc55901664c122abe6acf09d4e`, regras `2027-01-05.2`. Casca nativa igual à da 0.77.0; `wrapper.zip` recompilado só pela versão.
- `VERSAO_DO_REINO` continua 82: o aplicativo 0.77.0 entra no servidor novo.
- Empacotado, alinhado e conferido pelo `apksigner` com chave descartável, já apagada. **APK oficial: só na máquina com a chave**, com o mesmo comando da 0.77.0, instalado por cima e sem limpar dados.

## 0.77.0 · Android 82

- HTML autônomo em `out/Coroas-de-Ferro.html`, 63.131.165 bytes, SHA-256 `68629bed9bb5155ba00625eaa4d97e2cb2a999b803351390fcd1f734aa19baa8`.
- Motor `96e690698b98c1c2c1d2bf3fa1a6475d7fb23804980d0e751271f4e9c22bbe0c`, regras `2027-01-05.1`. Casca nativa igual à da 0.76.2; `wrapper.zip` recompilado só pela versão.
- Empacotado, alinhado e conferido pelo `apksigner` com chave descartável, já apagada. **APK oficial: só na máquina com a chave**, com o comando abaixo, instalado por cima e sem limpar dados.
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File build-win.ps1 -BuildApk -SkipBuild
```

## 0.76.2 · Android 81

- HTML autônomo em `out/Coroas-de-Ferro.html`, 62.723.053 bytes, SHA-256 `990dbb2a7830594c546b9f904cef1c9e858b6b7bd16bc977f2acb3ae3882d4ce`.
- Motor `8e692ba33b9c9d9ca10cca19277721a333a327f8618edd0cb62fea729cdc30e0`, igual ao da 0.76.1. **Casca nativa nova** (`Main.java`, manifesto e `wrapper.zip`): parte da correção está nela, então é preciso o APK novo. Substituída pela 0.77.0; era assinada com o comando abaixo e instalada por cima, sem limpar dados nem desinstalar.
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File build-win.ps1 -BuildApk -SkipBuild
```

## 0.76.1 · Android 80

- HTML autônomo em `out/Coroas-de-Ferro.html`, 62.712.504 bytes, SHA-256 `dfdf4b0ea1232d3683645b14611f8aae43e2f74aa86635b17b14f55150baedeb`.
- Motor `8e692ba33b9c9d9ca10cca19277721a333a327f8618edd0cb62fea729cdc30e0`, igual ao da 0.76.0. Casca nativa igual; só a versão muda ao empacotar.

## 0.76.0 · Android 79

- HTML autônomo em `out/Coroas-de-Ferro.html`, 62.712.022 bytes, SHA-256 `0f432f9121a9c769eeb9ca0bce331825928a58d751c6198c98ac9d7ad869d600`.
- Motor com SHA-256 `8e692ba33b9c9d9ca10cca19277721a333a327f8618edd0cb62fea729cdc30e0`.
- **Casca nativa nova.** `Main.java` e o manifesto mudaram (internet, retorno da entrada, cofre). `android/wrapper.zip` foi recompilado por `android/casca.sh`, só com pacotes do Ubuntu e o Android do Maven Central; não é preciso SDK para assinar.
- Empacotado, alinhado e conferido pelo `apksigner` com chave descartável, já apagada. **APK oficial: só na máquina com a chave**, com o comando abaixo. A 0.76.0 atualiza a 0.75.0 sem desinstalar. Exportar a partida antes, por precaução.
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File build-win.ps1 -BuildApk -SkipBuild
```

## 0.75.0 · Android 78

- HTML autônomo de distribuição em `out/Coroas-de-Ferro.html`, 62.666.487 bytes, SHA-256 `ee94985d7532db9b3d66c4999e2435ef62ab6569a27b92dfaecd6df1a3f2eee8`.
- Motor com SHA-256 `2801f334ecc173d78373475593c701794457bd3c92e7e05b1b8a939568cefa85`.
- Em clone limpo, `node build-win.cjs` recompila o motor e reaproveita os catálogos versionados. `node pacote.cjs --unico` recompõe apenas a distribuição, sem compilar. `node pacote-test.cjs` verifica a equivalência após a montagem.
- O HTML da raiz funciona com a pasta `pacote/` ao lado. Os catálogos têm até 10 MB cada para não depender do transporte de um único objeto de 60 MiB a cada ajuste de interface. Versionar os gerados juntos. Não enviar apenas a página da raiz ao aparelho.
- Para refazer os quatro recortes, `node build-win.cjs --oficios`. Para reprocessar toda a arte, `bash build.sh` com ImageMagick. A versão do codificador pode mudar os bytes.
- O Android recebe um HTML interno único. O empacotador também reconhece a página com catálogos usada pelo workflow. Montagem limpa e entrada do empacotador comparadas sem chave. Sem APK assinado nesta execução. Não substituir o certificado.

## 0.74.0 (Android 77)

A arte mudou: `bash build.sh`, ou `node build-win.cjs --pack` no Windows com ImageMagick. Sem refazer arte, `node build-win.cjs` chega à mesma soma, conferido em Linux.

- HTML `6c54dbfe8b981f8e59afc5a5c70a82f38cd8e2ec49ca3917d1924a3e11b8f6e7` (62.514.271 bytes)
- Motor `59ff7bc96043034e3ba21f543a433700bfbcfdf17e4b8bd8f30ec8bbda04ead1`
- APK de teste entregue em conversa com a chave temporária `08c86144…caef1` (a mesma dos testes da 0.69.0 à 0.71.0). Fora do Releases. Não atualiza instalação com outro certificado; exportar a partida antes.
- APK oficial: na máquina com a chave, `powershell -NoProfile -ExecutionPolicy Bypass -File build-win.ps1 -BuildApk -SkipBuild`.

## Teste 0.73.0

Android 76. Em clone limpo, `node build-win.cjs --loja --no-tests`. O HTML reproduzido no Actions tem SHA-256 `cf7ed895eb31c187d11291216e97827b9cda09fabec10356b4905a643b82ea19`.
Certificado v2 de teste `de36efbfdceaa58af0364e4ea39cd548db0734b0b43d8d2cddbd7dc23089643b`. A chave não faz parte do projeto. A identidade oficial não foi alterada.
O APK de teste não atualiza a instalação com certificado diferente. Exporte e guarde a partida fora do aplicativo antes de desinstalar.

## Montagem da 0.72.0

Em clone limpo, use `node build-win.cjs --loja` para incorporar as artes da Loja Real, preservando a codificação das demais imagens. A extração inclui os metadados de animação. Se outras artes mudarem, use a montagem completa. O empacotador só escreve o índice final de imagens depois de excluir as obsoletas.

- HTML `6ef21a0db076adc913acff7c649a7c1c1f50a05f74f6d0c7130928d8f1f46de4`
- Motor `3fb666cc496c960451348e9496b8b1adb25a013684fd4ac8798ee25086ebcea7`
- No Windows com a chave oficial, para testar sem publicar, use `powershell -NoProfile -ExecutionPolicy Bypass -File build-win.ps1 -BuildApk -SkipBuild` na raiz atualizada.

## Ambiente
Node 22.13+ (validado em 22.24.0), Python 3.12+ (validado em 3.13.18), ImageMagick com o comando `convert` (validado em 6.9.12-98).
`requirements.txt` cobre navegador e APK; `requirements-arte.txt` só é preciso para refazer arte.

## Montagem
- `bash build.sh` gera tudo a partir de `assets/`. Referência da 0.71.0:
  - `Coroas-de-Ferro.html` `aeed1733b4a672ef407a251165ef57c853819a54ab34fcee96b2a2549c19179c` (63.584.420 bytes)
  - `core.js` `226fb592d970444e5d60dc69798b85de28c6fd1bbab84e8e530c92eb9bd81ece`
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
Alterar `android/Main.java`, o manifesto ou recursos nativos exige recompilar a casca com `android/casca.sh` (Linux, sem SDK); HTML e JS não.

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

- **Chave temporária, fora da linha oficial:** os APKs de teste da 0.69.0 e da 0.70.0 entregues em conversa em 2026-12-27 têm o certificado `08c86144cddb7d36aff6e80ae3a4a7b58a94d426bee01d76612a6c0ceb2caef1`. Nunca foram publicados no
  Releases. O Android recusa instalar o APK oficial (`048d…`) por cima deles: é preciso exportar a partida em Ajustes, conferir que o arquivo foi salvo, remover o app de teste, instalar o oficial e importar. Quem tem a 0.60.0, 0.61.0 ou 0.62.0 do
  Releases atualiza direto.
- Troca decidida em 2026-12-25: quem tem um APK `f7e4…` instalado precisa desinstalá-lo, o que apaga o progresso salvo no
  aparelho. Para levar a partida: Ajustes → Exportar partida antes, Importar partida depois.
- A chave atual fica fora do repositório, em `%LOCALAPPDATA%\Coroas-de-Ferro-Signing`
  (`Coroas-de-Ferro-Assinatura.p12` e o arquivo de senha). Guardar cópia em outro lugar.
- Perder a chave atual impede atualizar o app instalado.
- `build-win.ps1` e o workflow conferem o certificado e descartam APK assinado com outra chave.

## GitHub Actions
**Caminho preferido para o APK oficial.** `android-apk.yml` é só manual: monta o jogo da `main`, assina com `APK_KEY_BASE64` e `APK_KEY_PASSWORD`, já cadastrados, e recusa qualquer outro certificado. Um push não gera APK. O computador do dono só entra se o fluxo falhar.

1. Versão pronta e enviada à `main`.
2. No GitHub, **Actions**, **APK Android**, **Run workflow**, `main`; ou `gh api -X POST repos/filipecaetano-sp/coroas-de-ferro/actions/workflows/android-apk.yml/dispatches -f ref=main`.
3. Leva cerca de três minutos. O registro precisa mostrar o certificado `048df817…430b`.
4. Baixar **Coroas-de-Ferro-APK** no fim da página da execução **em até um dia**, extrair e instalar por cima, sem limpar dados. O fluxo não publica no Releases.

## Nova versão
1. Atualize `GAME_BUILD` em `cache.js`, `versionCode` (+1) e `versionName` em `android/AndroidManifest.xml`, `ONLINE.versao` em `online.js` (igual ao código Android), `package.json`, os metadados em `servidor/package*.json` e `expansion-art-test.cjs`.
2. Mudou número de regra: `RULES_VERSION`. Mudou enquadramento: `CITY_CAMERA` (12, `art.js`). Mudou lote: `CITY_LAYOUT_REVISION` (12) com migração.
3. Montar, `bash ferramentas/testar.sh tudo`, registrar em `docs/PROGRESSO.md`, versionar o HTML junto do código.
