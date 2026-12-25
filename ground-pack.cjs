// Original aerial materials, prepared once at build time. Symmetric edge
// blending makes arbitrary tile boundaries seamless; mip levels are built offline.
const fs=require('node:fs'),{execFileSync}=require('node:child_process')
const dir='assets/terreno',newDir='assets/terra-viva',out='out/textures',atlas=JSON.parse(fs.readFileSync(dir+'/atlas.json'))
fs.mkdirSync(out,{recursive:true})
function convert(args){execFileSync('convert',args,{maxBuffer:8e6})}
const sources={}
function add(key,src,args=[],quality=91,filename=key){
 const dst=out+'/'+filename+'.webp'
 if(!fs.existsSync(dst)||[src,__filename].some(f=>fs.statSync(f).mtimeMs>fs.statSync(dst).mtimeMs))
   convert([src,...args,'-strip','-quality',String(quality),'-define','webp:alpha-quality=100',dst])
 sources[key]='data:image/webp;base64,'+fs.readFileSync(dst).toString('base64')
}
function seamless(name,source,size,mod){
 const dst='out/'+name+'-seamless.png',x='out/'+name+'-wrap-x.png',a='out/'+name+'-base.png'
 if(!fs.existsSync(dst)||[source,__filename].some(f=>fs.statSync(f).mtimeMs>fs.statSync(dst).mtimeMs)){
   convert([source,'-resize',size+'x'+size+'!','-modulate',mod,a])
   convert([a,'-fx','u*(1-0.5*max(0,1-min(i,w-1-i)/(w*.065)))+u.p{w-1-i,j}*(0.5*max(0,1-min(i,w-1-i)/(w*.065)))',x])
   convert([x,'-fx','u*(1-0.5*max(0,1-min(j,h-1-j)/(h*.065)))+u.p{i,h-1-j}*(0.5*max(0,1-min(j,h-1-j)/(h*.065)))',dst])
 }
 return dst
}
const meadow=seamless('pradaria-viva',newDir+'/Pradaria.png',1024,'108,86,100')
const water=seamless('rio-vivo',newDir+'/Agua.png',768,'110,88,100')
const dirt=seamless('caminho-vivo',newDir+'/Cascalho.png',512,'104,82,100')
// Verde de campo, sem saturação de néon: combina com a relva da cidade.
const campo=['-modulate','98,58,94']
add('realm_ground',meadow,campo,92)
add('realm_ground_mip',meadow,[...campo,'-resize','384x384!'],88)
add('realm_water',water,[],91)
add('realm_water_mip',water,['-resize','256x256!'],87)
add('realm_earth',dirt,[],89)
add('realm_earth_mip',dirt,['-resize','192x192!'],85)
// New stone crossing replaces the old bridge at the same map coordinates.
// Keep its old public asset ID, but store the new file under a distinct name.
add('map_bridge',newDir+'/Ponte.png',['-trim','+repage','-resize','768x768>'],94,'realm_bridge_v2')
const banks=[['reeds',0,0],['stones',627,0],['gravel',0,627],['bush',627,627]]
for(const [id,x,y] of banks)add('terrain_bank_'+id,newDir+'/Margens.png',['-crop','627x627+'+x+'+'+y,'+repage','-trim','+repage','-resize','256x256>'],94)
for(const [id,e] of Object.entries(atlas.frames)){
 const {x,y,w,h}=e.frame
 add('terrain_'+id.replaceAll('-','_'),dir+'/03-Atlas-Vegetacao.png',['-crop',w+'x'+h+'+'+x+'+'+y,'+repage','-resize','256x256>'])
}
// Estradas de terra batida (ver roads-texture.py) e detalhes de beira de estrada.
for(const [id,file,half] of [['realm_trail','Trilha','192x48!'],['realm_trail_core','Miolo','192x48!'],['realm_trail_node','Entroncamento','60x44!']]){
 add(id,'assets/estradas/'+file+'.png',[],92)
 add(id+'_mip','assets/estradas/'+file+'.png',['-resize',half],90)
}
const props=[['sign',0,0],['milestone',656,0],['wall',0,599],['cart',656,599]]
for(const [id,x,y] of props)add('terrain_road_'+id,'assets/estradas/Acessorios.png',['-crop','656x599+'+x+'+'+y,'+repage','-trim','+repage','-resize','256x256>'],94)
module.exports=sources
