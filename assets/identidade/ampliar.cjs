// Amplia 2x os recortes pintados com o modelo ESRGAN (MIT, @upscalerjs/esrgan-thick), localmente. Só para quem refaz a arte:
//   numa pasta fora do projeto: npm i @tensorflow/tfjs-node @upscalerjs/esrgan-thick
//   nela: node <projeto>/assets/identidade/ampliar.cjs x2 entrada.png saida.png [entrada saida ...]
const fs=require('fs'),path=require('path'),tf=require(require.resolve('@tensorflow/tfjs-node',{paths:[process.cwd()]}))
class MultiplyBeta extends tf.layers.Layer{constructor(){super({});this.beta=.2}call(i){return tf.mul(Array.isArray(i)?i[0]:i,this.beta)}static get className(){return 'MultiplyBeta'}}
class PixelShuffle extends tf.layers.Layer{constructor(c){super({});this.scale=c.scale}computeOutputShape(s){return [s[0],null,null,3]}call(i){return tf.depthToSpace(Array.isArray(i)?i[0]:i,this.scale,'NHWC')}getConfig(){return {...super.getConfig(),scale:this.scale}}}
for(const n of [2,3,4,8]){const K={['PixelShuffle'+n+'x']:class extends PixelShuffle{constructor(){super({scale:n})}static get className(){return 'PixelShuffle'+n+'x'}}}['PixelShuffle'+n+'x'];tf.serialization.registerClass(K)}
tf.serialization.registerClass(MultiplyBeta)
;(async()=>{
 const [,,f,...io]=process.argv
 const m=await tf.loadLayersModel('file://'+path.resolve('node_modules/@upscalerjs/esrgan-thick/models/'+f+'/model.json'))
 for(let k=0;k<io.length;k+=2){
  const t0=Date.now(),x=tf.node.decodePng(fs.readFileSync(io[k]),3).toFloat().expandDims(0)
  let y=m.predict(x);y=y.squeeze().clipByValue(0,255).round().toInt()
  fs.writeFileSync(io[k+1],await tf.node.encodePng(y));console.log(io[k+1],y.shape,(Date.now()-t0)+'ms')
 }
})().catch(e=>{console.error(e);process.exit(1)})
