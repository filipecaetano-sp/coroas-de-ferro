#!/usr/bin/env bash
# Testa Main.java num Android simulado. Exige Maven, JDK 17+ e acesso ao Maven Central e a dl.google.com. Argumentos extras vão ao Maven.
set -euo pipefail
cd "$(dirname "$0")"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; P=br/com/valedouro/coroas
mkdir -p "$T/src/main/java/$P" "$T/src/test/java/$P"; cp pom.xml "$T"; cp ../Main.java "$T/src/main/java/$P"; cp MainTest.java "$T/src/test/java/$P"
(cd "$T" && mvn -q -B "$@" test) && echo "casca Android OK"
