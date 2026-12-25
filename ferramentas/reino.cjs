// Carrega o motor compilado e executa a simulação do reino.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const raiz=path.join(__dirname,'..')
vm.runInThisContext(fs.readFileSync(path.join(raiz,'core.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'reino.js'),'utf8'),{filename:'reino'})
