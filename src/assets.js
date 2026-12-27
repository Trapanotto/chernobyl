// Downloads with honest progress. Pictures are decoded off the main thread.
import {compactTextures} from './device.js'
import {compact} from './compact.js'
const embedded=()=>globalThis.embeddedTextures
/** Small copies for phones, tightly packed ones for everybody else. tools/pack-textures.mjs writes them. */
function address(file){
 const images=embedded()
 if(images){
  if(!images[file])throw Error('Datei fehlt in der Offline-Ausgabe: '+file)
  return images[file]
 }
 if(file.startsWith('people/'))return 'assets/'+file
 if(compactTextures)return 'assets/mobile/'+file.replace('.jpg','.webp')
 if(compact.has(file))return 'assets/offline/'+file.replace('.jpg','.webp')
 return 'assets/'+file
}
/**
 * Progress of the start in weighted steps. The number never runs backwards.
 * `show` receives 0…1 and the name of the current step.
 */
export function createProgress(show){
 const parts=new Map();let best=0,label=''
 const report=()=>{
  let sum=0,all=0
  for(const {weight,share} of parts.values()){sum+=weight*share;all+=weight}
  best=Math.max(best,sum/all);show(best,label)
 }
 return {
  plan(list){for(const [name,weight] of Object.entries(list))parts.set(name,{weight,share:0})},
  set(name,share){const p=parts.get(name);if(p&&share>p.share){p.share=Math.min(1,share);report()}},
  say(text){label=text;report()},
  /** Let the browser paint the bar before the next long step. A hidden page does not paint. */
  breathe:()=>new Promise(done=>{const t=setTimeout(done,60);requestAnimationFrame(()=>setTimeout(()=>{clearTimeout(t);done()},0))})
 }
}
async function get(file,url=address(file)){
 const response=await fetch(url)
 if(!response.ok)throw Error('Datei fehlt: '+file)
 return response
}
// A stale or incomplete web deployment can lack a packed copy. Retry the
// original once, before resizing. Standalone files must never request siblings.
async function loadVariant(file,decode){
 const url=address(file),original='assets/'+file
 try{return await decode(await get(file,url))}
 catch(error){
  if(embedded()||url===original)throw error
  return decode(await get(file,original))
 }
}
const bitmap=async response=>createImageBitmap(await response.blob())
/** Load a texture as size × size pixels. */
export async function picture(file,size){
 const image=await loadVariant(file,bitmap)
 if(image.width===size&&image.height===size)return image
 try{return await createImageBitmap(image,{resizeWidth:size,resizeHeight:size,resizeQuality:'high'})}
 finally{image.close()}
}
const unzip=async response=>new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
/** Unpack a .gz file of ours. */
export const archive=async file=>unzip(await get(file))
export async function panoramaBytes(file){
 const zip=!embedded()&&!compactTextures&&!!globalThis.DecompressionStream
 if(zip)try{return await unzip(await get(file+'.gz'))}catch{}
 if(embedded()?.[file]?.startsWith('data:application/gzip;'))return archive(file)
 return loadVariant(file,async response=>new Uint8Array(await response.arrayBuffer()))
}
