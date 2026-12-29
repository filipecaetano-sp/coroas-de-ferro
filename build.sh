set -eu
if [ -f "${TS:-../sdk/package/bin/tsc}" ]; then
  node "${TS:-../sdk/package/bin/tsc}" --target es2022 --lib es2022,dom --outFile core.js rules.ts academia.ts catalog.ts provincias.ts economy.ts legado.ts plano.ts lotes.ts ruas.ts frontier.ts war.ts alliances.ts capital.ts inventory.ts activities.ts strategy.ts modifiers.ts military.ts combat.ts realm-ai.ts owner.ts admin.ts structures.ts equipment.ts rankings.ts mapa.ts marcha.ts coleta.ts vigor.ts relevo.ts cacadas.ts busca.ts loja-catalogo.ts relocation.ts ingresso.ts castelos-ia.ts entities.ts domain.ts agenda.ts recovery.ts perfil.ts loja.ts social.ts relatos.ts story.ts conselheiro.ts jornada.ts commands.ts gateway.ts
else
  node compile-core.cjs
fi
node geography-plan.cjs
node roads-plan.cjs
node pack.cjs
python3 - <<'PY'
from pathlib import Path
import base64, subprocess
Path('out/Coroas-de-Ferro.html').write_text(Path('index.html').read_text().replace('/*FONTES*/',Path('fontes.css').read_text()).replace('/*MENUSTYLE*/',Path('menu.css').read_text()+'\n'+Path('social.css').read_text()+'\n'+Path('movimento.css').read_text()+'\n'+Path('predios.css').read_text()+'\n'+Path('entrada.css').read_text()+'\n'+Path('central.css').read_text()+'\n'+subprocess.check_output(['node','cenarios.cjs']).decode()+Path('interface.css').read_text()).replace('/*SPLASH*/',"#loading .ld-arte,.en-fundo{background-image:url(data:image/webp;base64,"+base64.b64encode(Path('assets/narrativa/splash.webp').read_bytes()).decode()+")}.ld-marca .brasao,.en-marca .brasao{background-image:url(data:image/webp;base64,"+base64.b64encode(Path('assets/narrativa/logo.webp').read_bytes()).decode()+")}").replace('/*GAME*/',Path('out/textures.js').read_text()+'\n'+Path('sons-dados.js').read_text()+'\ndocument.currentScript.remove();\n</script>\n<script>\n"use strict";\n'+'\n'.join(Path(f).read_text() for f in ['core.js','cache.js','online.js','out/geography.js','out/animacoes.js','setores.js','narrativa-arte.js','arquitetura-geom.js','catalogo-arte.js','cidade-fx.js','sprites.js','castelo-arte.js','animacao.js','castelo-vida.js','heraldica.js','art.js','provincias-ui.js','realm-render.js','cacada-arte.js','tropas-mapa.js','ambience.js','cidade-copas.js','cidade.js','nevoa-dados.js','nevoa.js','vida.js','portao.js','patio.js','vozes.js','vozes-ui.js','placement.js','menu-ui.js','sons.js','fx.js','movimento.js','prestigio.js','visuais.js','loja-ui.js','telemetria.js','ui.js','diagnostico.js','predio-ui.js','anel-ui.js','operations-ui.js','academia-ui.js','marcha-ui.js','busca-ui.js','inventory-ui.js','structures-ui.js','alliance-ui.js','activities-ui.js','admin-ui.js','region.js','coleta-ui.js','requisitos-ui.js','frontier-ui.js','intro.js','perfil-ui.js','registro-ui.js','cacada-ui.js','jornada-ui.js','story-ui.js','vip-ui.js','correio-ui.js','chat-ui.js','ancoras-ui.js','feedback-ui.js','central-ui.js','entrada-ui.js'])))
PY

node pacote.cjs --dividir
