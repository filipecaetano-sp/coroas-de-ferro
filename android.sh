#!/usr/bin/env bash
set -eu
# Use the permanent private credentials saved separately from the project.
: "${KEY:?Informe o caminho do arquivo privado Coroas-de-Ferro-Assinatura.p12}"
: "${KEY_PASSWORD_FILE:?Informe o caminho do arquivo privado Coroas-de-Ferro-Senha-Assinatura.txt}"
if [ ! -f "$KEY" ] || [ ! -f "$KEY_PASSWORD_FILE" ]; then
  echo "Credenciais originais ausentes. Nenhuma chave nova será criada automaticamente." >&2
  exit 1
fi
bash build.sh
read -r CODE VERSION < <(python3 - <<'PY'
import xml.etree.ElementTree as ET
r=ET.parse('android/AndroidManifest.xml').getroot()
n='{http://schemas.android.com/apk/res/android}'
print(r.attrib[n+'versionCode'],r.attrib[n+'versionName'])
PY
)
B=${BUILD_TOOLS:-../sdk/android-15}
A=${ANDROID_JAR:-../sdk/android-35/android.jar}
if [ -x "$B/aapt2" ] && [ -x "$B/d8" ] && [ -x "$B/apksigner" ] && [ -x "$B/zipalign" ] && [ -f "$A" ] && [ -f "${ECJ:-../sdk/ecj.jar}" ]; then
  # Full native rebuild when the Android SDK is available.
  mkdir -p out/assets out/classes
  cp out/Coroas-de-Ferro.html out/assets/index.html
  "$B/aapt2" compile --dir android/res -o out/res.zip
  "$B/aapt2" link -I "$A" --manifest android/AndroidManifest.xml -A out/assets -o out/app.apk out/res.zip
  java -jar "${ECJ:-../sdk/ecj.jar}" -nowarn -1.8 -proc:none -bootclasspath "$A:$B/core-lambda-stubs.jar" -d out/classes android/Main.java
  "$B/d8" --lib "$A" --min-api 26 --output out $(find out/classes -name '*.class')
  (cd out;zip -q app.apk classes.dex)
  "$B/zipalign" -f 4 out/app.apk out/ready.apk
  "$B/apksigner" sign --ks "$KEY" --ks-type PKCS12 --ks-pass "file:$KEY_PASSWORD_FILE" --key-pass "file:$KEY_PASSWORD_FILE" --out Coroas-de-Ferro.apk out/ready.apk
  "$B/apksigner" verify --verbose Coroas-de-Ferro.apk
else
  # Only the game's HTML changes: use our existing compiled native wrapper.
  python3 android/repack.py build android/wrapper.zip out/Coroas-de-Ferro.html "$KEY" "$KEY_PASSWORD_FILE" Coroas-de-Ferro.apk --code "$CODE" --version "$VERSION"
fi
