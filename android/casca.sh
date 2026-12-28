#!/usr/bin/env bash
# Recompila android/wrapper.zip (manifesto, ícones e Java) só com pacotes livres. Necessário apenas quando Main.java, o manifesto ou res/ mudam.
#   apt-get install aapt dalvik-exchange default-jdk-headless
#   ANDROID_JAR: android.jar do SDK, API 30 ou maior, ou org.robolectric:android-all:12-robolectric-7732740 do Maven Central
#   (o próprio Android 12 compilado; o aapt2 do Ubuntu não lê os recursos do 14 em diante).
# A assinatura continua fora daqui: repack.py, com a chave do dono.
set -eu
cd "$(dirname "$0")/.."
: "${ANDROID_JAR:?Informe o caminho do android.jar}"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir "$T/classes" "$T/casca"
aapt2 compile --dir android/res -o "$T/res.zip"
aapt2 link -I "$ANDROID_JAR" --manifest android/AndroidManifest.xml -o "$T/base.apk" "$T/res.zip"
javac -nowarn --release 8 -cp "$ANDROID_JAR" -encoding UTF-8 -d "$T/classes" android/Main.java 2>&1 | grep -v "^Picked up\|^warning\|^Note\|^[0-9]* warning" || true
test -f "$T/classes/br/com/valedouro/coroas/Main.class"
dalvik-exchange --dex --min-sdk-version=26 --output="$T/classes.dex" "$T/classes"
( cd "$T/casca" && unzip -q ../base.apk && cp ../classes.dex . && find . -type f -exec touch -t 202601010000 {} + && rm -f ../w.zip && find . -type f | sed 's|^\./||' | LC_ALL=C sort | zip -q -X ../w.zip -@ )
cp "$T/w.zip" android/wrapper.zip
unzip -l android/wrapper.zip
