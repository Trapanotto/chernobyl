// Offline pages carry a self-contained plant worker. Meshes use the main thread there.
/** Resolve to null when the browser blocks a worker or it stops responding. */
export function order(name,scale){
 const plants=name==='plants',decals=name==='decals'
 if(!globalThis.Worker||globalThis.embeddedTextures&&(!plants||!globalThis.embeddedPlantsWorker))return Promise.resolve(null)
 return new Promise(done=>{
  try{
   const url=globalThis.embeddedTextures?globalThis.embeddedPlantsWorker:new URL(decals?'./decals-worker.js':plants?'./plants-worker.js':'./forge.js',import.meta.url)
   const worker=new Worker(url,{type:'module',name})
   const finish=data=>{clearTimeout(timer);worker.terminate();done(data)}
   const timer=setTimeout(()=>finish(null),decals?1800:12000)
   worker.onmessage=e=>finish(e.data)
   worker.onerror=e=>{e.preventDefault?.();finish(null)}
   worker.onmessageerror=()=>finish(null)
   if(decals)worker.postMessage(scale)
  }catch{done(null)}
 })
}
