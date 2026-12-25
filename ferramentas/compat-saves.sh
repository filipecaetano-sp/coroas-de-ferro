#!/bin/sh
# Abre com o motor atual partidas gravadas pelos motores antigos (ferramentas/fixtures/save-*.json.gz).
cd "$(dirname "$0")/.." || exit 1
A=$(mktemp); trap 'rm -f "$A"' EXIT; falhas=0
cat > "$A" <<'J'
{const raw=JSON.parse(require('zlib').gunzipSync(require('fs').readFileSync(process.env.SAVE)).toString()),w=migrate(structuredClone(raw))
const ok=valid(w)&&JSON.stringify([w.levels.slice(0,raw.levels.length).map((v,i)=>i===13&&!raw.levels[i]?0:v),w.r,w.army])===JSON.stringify([raw.levels,raw.r,raw.army])&&w.levels.slice(raw.levels.length).every(v=>v===0);let depois=false
if(ok){simulate(w,w.t+86400000);depois=valid(w)}
console.log(ok&&depois?'ok':'FALHA valid='+valid(w)+' depois='+depois)}
J
for f in ferramentas/fixtures/save-*.json.gz; do
  r=$(cat core.js "$A" | SAVE="$f" timeout 60 node 2>&1 | grep -E '^ok|FALHA|Error' | head -1)
  echo "$(basename "$f" .json.gz) ${r:-sem resposta}"; [ "$r" = ok ] || falhas=1
done
exit $falhas
