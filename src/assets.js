// Downloads with honest progress. Pictures are decoded off the main thread.
import {compactTextures} from './device.js'
import {compact} from './compact.js'
const embedded=()=>globalThis.embeddedTextures
const mobileURL=file=>'assets/mobile/'+file.replace('.jpg','.webp')
/** Small copies for phones, tightly packed ones for everybody else. tools/pack-textures.mjs writes them. */
function address(file,high=false){
 const images=embedded()
 if(images){
  if(!images[file])throw Error('Datei fehlt in der Offline-Ausgabe: '+file)
  return images[file]
 }
 if(file.startsWith('people/'))return 'assets/'+file
 if(compactTextures&&!high)return mobileURL(file)
 if(compact.has(file))return 'assets/offline/'+file.replace('.jpg','.webp')
 return 'assets/'+file
}
/**
 * Progress of the start in weighted steps. The number never runs backwards.
 * `show` receives 0…1 and the name of the current step.
 */
export function createProgress(show){
 const parts=new Map();let best=0,label='',resumed=-Infinity
 const report=()=>{
  let sum=0,all=0
  for(const {weight,share} of parts.values()){sum+=weight*share;all+=weight}
  best=Math.max(best,sum/all);show(best,label)
 }
 return {
  plan(list){for(const [name,weight] of Object.entries(list))parts.set(name,{weight,share:0})},
  set(name,share){const p=parts.get(name);if(p&&share>p.share){p.share=Math.min(1,share);report()}},
  say(text){label=text;report()},
  // Several small loading steps can share one frame, especially at 30 Hz.
  // Keep the first paint and a timeout for pages with suspended animation.
  async breathe(){
   if(performance.now()-resumed<8)return
   await new Promise(done=>{
    const timer=setTimeout(()=>{cancelAnimationFrame(frame);done()},60)
    const frame=requestAnimationFrame(()=>{clearTimeout(timer);setTimeout(done,0)})
   })
   resumed=performance.now()
  }
 }
}
async function get(file,url=address(file)){
 // Avoid parsing megabytes of inline image data as a URL. Older browsers
 // still decode the same embedded data URL through fetch.
 if(embedded()&&Uint8Array.fromBase64&&url.startsWith('data:')){
   const comma=url.indexOf(',')
   if(comma>12&&url.slice(comma-7,comma)===';base64'){
     const bytes=Uint8Array.fromBase64(url.slice(comma+1))
     // Native decoders accept a Blob directly. A Response here would copy
     // the bytes into a stream, just to collect them into another Blob.
     return new Blob([bytes],{type:url.slice(5,comma-7)})
   }
 }
 const response=await fetch(url)
 if(!response.ok)throw Error('Datei fehlt: '+file)
 return response
}
// A stale or incomplete web deployment can lack a packed copy. Retry the
// original once, before resizing. Standalone files must never request siblings.
export function packReader(manifest,request,reconnect){
 const entries=new Map(),pending=new Map()
 for(const [path,{size,files}] of Object.entries(manifest)){
   for(const [file,[offset,length]] of Object.entries(files)){
     entries.set('assets/mobile/'+file,{path,size,offset,length})
   }
 }
 async function fetchPack({path,size}){
   const response=await request(path)
   if(!response.ok)return null
   const blob=await response.blob()
   return blob.size===size?blob:null
 }
 function download(entry){
   const {path}=entry
   if(!pending.has(path))pending.set(path,fetchPack(entry).catch(async()=>{
     // Keep a single promise for all slices, even across a network change.
     const wait=reconnect?.()
     if(!wait)return null
     await wait
     return fetchPack(entry).catch(()=>null)
   }))
   return pending.get(path)
 }
 async function read(url){
   const entry=entries.get(url)
   if(!entry)return null
   const {offset,length}=entry,blob=await download(entry)
   // Hand the slice directly to the image decoder. Wrapping every slice in
   // a Response and reading it back as a Blob adds a stream per texture.
   return blob&&blob.slice(offset,offset+length,'image/webp')
 }
 read.preload=url=>{
   const entry=entries.get(url)
   return entry?download(entry):null
 }
 // Clearing the cache leaves slices already handed to decoders intact.
 read.clear=()=>pending.clear()
 return read
}
const manifest=globalThis.document?.getElementById?.('texturePacks')
// Only pause optional detail packs once the visitor can already move.
// Startup failures and missing or malformed packs keep their normal fallback.
function reconnectDetails(){
 if(!preview||navigator.onLine!==false||document.getElementById('hud')?.hidden!==false)return
 return new Promise(resolve=>window.addEventListener('online',resolve,{once:true}))
}
const packed=manifest&&packReader(JSON.parse(manifest.textContent),path=>fetch(path),reconnectDetails)
// All web profiles share one bootstrap pack. Its keys always refer to
// mobile files, even when the final layers come from the HD directory.
const start=!embedded()&&globalThis.document?.getElementById?.('previewPack')
const previewIndex=start&&JSON.parse(start.textContent)
export const preview=previewIndex&&packReader(previewIndex,path=>fetch(path))
// A completed link preload may still be waiting for the main thread to
// process its fetch callbacks. Only trust a same-sized, finished transfer.
export function previewDownloaded(){
 if(!preview||!performance.getEntriesByName)return false
 const [path,entry]=Object.entries(previewIndex)[0]
 const url=new URL(path,document.baseURI).href
 return performance.getEntriesByName(url,'resource').some(r=>r.responseEnd>0&&r.decodedBodySize===entry.size)
}
// Start a packed download without extracting or decoding any images.
export function preloadPack(file){
 return packed?.preload(address(file))
}
export function releasePacks(){
 packed?.clear()
}
export async function firstPicture(file,size){
 if(preview){
   const part=await preview(mobileURL(file))
   if(part)try{return await createImageBitmap(part,{resizeWidth:size,resizeHeight:size,resizeQuality:'low'})}catch{}
 }
 return picture(file,size)
}
export async function firstSky(file,decode){
 if(preview){
   const part=await preview(mobileURL(file))
   if(part)try{return decode(new Uint8Array(await part.arrayBuffer()))}catch{}
 }
 return decode(await panoramaBytes(file))
}
async function loadVariant(file,decode,high=false){
 const url=address(file,high),original='assets/'+file
 if(packed&&!embedded()&&!high){
   const part=await packed(url)
   if(part)try{return await decode(part)}catch{} // Retry the standalone WebP.
 }
 try{return await decode(await get(file,url))}
 catch(error){
  if(embedded()||url===original)throw error
  return decode(await get(file,original))
 }
}
const bitmap=async source=>createImageBitmap(source instanceof Blob?source:await source.blob())
/** Load a texture as size × size pixels. */
export async function picture(file,size,high=false){
 const image=await loadVariant(file,bitmap,high)
 if(image.width===size&&image.height===size)return image
 try{return await createImageBitmap(image,{resizeWidth:size,resizeHeight:size,resizeQuality:'high'})}
 finally{image.close()}
}
async function unzip(source){
 const stream=source instanceof Blob?source.stream():source.body
 return new Uint8Array(await new Response(stream.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
}
/** Unpack a .gz file of ours. */
export const archive=async file=>unzip(await get(file))
export async function panoramaBytes(file){
 if(manifest&&!embedded()&&globalThis.DecompressionStream){
   try{return await unzip(await get(file,address(file)+'.d2.gz'))}catch{}
 }
 const zip=!embedded()&&!compactTextures&&!!globalThis.DecompressionStream
 if(zip)try{return await unzip(await get(file+'.gz'))}catch{}
 if(embedded()?.[file]?.startsWith('data:application/gzip;'))return archive(file)
 return loadVariant(file,async response=>new Uint8Array(await response.arrayBuffer()))
}

// Gate decoded mobile images by upload cost. A large image gets a frame to
// itself, and smaller layers behind it cannot starve it by jumping the queue.
export function uploadBudget(limit,frame=requestAnimationFrame,pressure=()=>false){
 const pending=[]
 let rested=false
 function flush(){
   // Give the renderer one frame to catch up after a stall. Always grant
   // the next slot even if every frame is slow.
   const busy=pressure()
   if(busy&&!rested){rested=true;frame(flush);return}
   rested=false
   let used=0
   while(pending.length&&(!used||!busy&&used+pending[0].size<=limit)){
     const {size,resolve}=pending.shift()
     used+=size
     resolve()
   }
   if(pending.length)frame(flush)
 }
 return size=>new Promise(resolve=>{
   if(!pending.length)frame(flush)
   pending.push({size,resolve})
 })
}
