// Offline pages supply their own worker URLs. A blocked worker uses the same fallback as online.
/** Resolve to null when the browser blocks a worker or it stops responding. */
export function order(name,options,base=import.meta.url,entry=null){
 const plants=name==='plants',decals=name==='decals'
 const embedded=plants?globalThis.embeddedPlantsWorker:decals?globalThis.embeddedDecalsWorker:globalThis.embeddedMeshWorker
 if(!globalThis.Worker||globalThis.embeddedTextures&&!embedded)return Promise.resolve(null)
 return new Promise(done=>{
  let worker,timer
  function finish(data){
   clearTimeout(timer)
   worker?.terminate()
   done(data)
  }
  try{
   const url=globalThis.embeddedTextures?embedded:entry??new URL(decals?'./decals-worker.js':plants?'./plants-worker.js':'./forge.js',base)
   worker=new Worker(url,{type:'module',name})
   // A worker whose module never arrives should not hold the loading
   // screen for the entire computation timeout. Slow CPUs still get time.
   timer=setTimeout(()=>finish(null),1800)
   worker.onmessage=({data})=>{
     if(data!=='started')return finish(data)
     clearTimeout(timer)
     timer=setTimeout(()=>finish(null),12000)
   }
   worker.onerror=e=>{e.preventDefault?.();finish(null)}
   worker.onmessageerror=()=>finish(null)
   if(decals)worker.postMessage(options)
   else if(embedded&&!plants)worker.postMessage(globalThis.embeddedMeshSources)
  }catch{finish(null)}
 })
}
