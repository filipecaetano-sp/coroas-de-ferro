set -eu
if [ -f "${TS:-../sdk/package/bin/tsc}" ]; then
  node "${TS:-../sdk/package/bin/tsc}" --target es2022 --lib es2022,dom --outFile core.js catalog.ts grid.ts frontier.ts war.ts capital.ts inventory.ts activities.ts strategy.ts owner.ts admin.ts domain.ts gateway.ts
else
  node compile-core.cjs
fi
node geography-plan.cjs
node roads-plan.cjs
node pack.cjs
python3 - <<'PY'
from pathlib import Path
Path('Coroas-de-Ferro.html').write_text(Path('index.html').read_text().replace('/*MENUSTYLE*/',Path('menu.css').read_text()).replace('/*GAME*/','"use strict";\n'+'\n'.join(Path(f).read_text() for f in ['core.js','out/textures.js','out/geography.js','sprites.js','art.js','realm-render.js','ambience.js','placement.js','menu-ui.js','ui.js','operations-ui.js','inventory-ui.js','activities-ui.js','admin-ui.js','region.js','frontier-ui.js'])))
PY
