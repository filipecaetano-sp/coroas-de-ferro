const fs=require('node:fs'),{stripTypeScriptTypes}=require('node:module')
const files=['catalog','grid','frontier','war','capital','inventory','activities','strategy','owner','admin','domain','gateway']
fs.writeFileSync('core.js',stripTypeScriptTypes(files.map(f=>fs.readFileSync(f+'.ts','utf8')).join('\n'),{mode:'transform'}))
