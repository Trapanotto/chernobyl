// Orders work from forge.js. Browsers without module workers and the offline file do it themselves.
/** Resolves to what the worker made, or to null when it has to be done here. */
export function order(name){
 if(globalThis.embeddedTextures||!globalThis.Worker)return Promise.resolve(null)
 return new Promise(done=>{
  try{
   const worker=new Worker(new URL('./forge.js',import.meta.url),{type:'module',name})
   const finish=data=>{worker.terminate();done(data)}
   worker.onmessage=e=>finish(e.data);worker.onerror=e=>{e.preventDefault?.();finish(null)};worker.onmessageerror=()=>finish(null)
  }catch{done(null)}
 })
}
