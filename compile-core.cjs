const fs=require('node:fs'),{stripTypeScriptTypes}=require('node:module')
const files=['rules','catalog','economy','plano','lotes','ruas','frontier','war','alliances','capital','inventory','activities','strategy','modifiers','military','combat','realm-ai','owner','admin','structures','equipment','rankings','mapa','coleta','vigor','relevo','cacadas','relocation','entities','domain','agenda','recovery','perfil','story','conselheiro','jornada','commands','gateway']
fs.writeFileSync('core.js',stripTypeScriptTypes(files.map(f=>fs.readFileSync(f+'.ts','utf8')).join('\n'),{mode:'transform'}))
