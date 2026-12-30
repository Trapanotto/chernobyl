import test from 'node:test'
import assert from 'node:assert/strict'
import {order} from './src/workshop.js'

test('Stalled worker downloads fall back early while active geometry can finish',async t=>{
 const previous=globalThis.Worker
 t.after(()=>{if(previous)globalThis.Worker=previous;else delete globalThis.Worker})
 t.mock.timers.enable({apis:['setTimeout']})
 let worker
 globalThis.Worker=class {
   constructor(){worker=this;this.stopped=false}
   terminate(){this.stopped=true}
   postMessage(){throw Error('unavailable')}
 }
 const stalled=order('interior')
 t.mock.timers.tick(1801)
 assert.equal(worker.stopped,true)
 assert.equal(await stalled,null)
 const active=order('plants')
 worker.onmessage({data:'started'})
 t.mock.timers.tick(3000)
 assert.equal(worker.stopped,false)
 worker.onmessage({data:[42]})
 assert.deepEqual(await active,[42])
 assert.equal(worker.stopped,true)
 const hung=order('shapes')
 worker.onmessage({data:'started'})
 t.mock.timers.tick(12001)
 assert.equal(await hung,null)
 assert.equal(worker.stopped,true)
 assert.equal(await order('decals',1),null)
 assert.equal(worker.stopped,true)
})

test('embedded signs receive the requested resolution and can finish after the download timeout',async t=>{
 const saved=['Worker','embeddedTextures','embeddedDecalsWorker'].map(key=>[key,globalThis[key]])
 t.after(()=>{for(const [key,old] of saved)if(old===undefined)delete globalThis[key];else globalThis[key]=old})
 t.mock.timers.enable({apis:['setTimeout']})
 let worker
 globalThis.embeddedTextures={}
 globalThis.embeddedDecalsWorker='data:text/javascript,'
 globalThis.Worker=class{
  constructor(url,opts){worker=this;this.url=url;this.name=opts.name}
  postMessage(scale){this.scale=scale}
  terminate(){this.stopped=true}
 }
 assert.equal(await order('interior'),null)
 assert.equal(worker,undefined)
 const pending=order('decals',.5)
 assert.equal(worker.url,globalThis.embeddedDecalsWorker)
 assert.equal(worker.name,'decals')
 assert.equal(worker.scale,.5)
 worker.onmessage({data:'started'})
 t.mock.timers.tick(2200)
 assert.ok(!worker.stopped)
 worker.onmessage({data:'image'})
 assert.equal(await pending,'image')
 assert.ok(worker.stopped)
})

test('Inline startup resolves worker modules inside the versioned app directory',async t=>{
 const previous=globalThis.Worker
 t.after(()=>{if(previous)globalThis.Worker=previous;else delete globalThis.Worker})
 const base=new URL('https://example.org/chernobyl/app-test/')
 const workers=[]
 globalThis.Worker=class{
   constructor(url){workers.push(this);this.url=url.href}
   postMessage(config){this.config=config}
   terminate(){}
 }
 const jobs=[order('interior',null,base),order('decals',{size:512,scale:.5},base)]
 for(const worker of workers)worker.onmessage({data:null})
 await Promise.all(jobs)
 assert.deepEqual(workers.map(w=>w.url),['forge.js','decals-worker.js'].map(name=>base+name))
 assert.deepEqual(workers[1].config,{size:512,scale:.5})
})

test('Early geometry can reuse a generated worker entry URL',async t=>{
 const previous=globalThis.Worker
 t.after(()=>{if(previous)globalThis.Worker=previous;else delete globalThis.Worker})
 let entry
 globalThis.Worker=class{
   constructor(url){entry=url;queueMicrotask(()=>this.onmessage({data:[1]}))}
   terminate(){}
 }
 assert.deepEqual(await order('shapes',null,undefined,'blob:mesh'),[1])
 assert.equal(entry,'blob:mesh')
})

test('Offline geometry workers receive the shared sources, including late furniture',async t=>{
 const keys=['Worker','embeddedTextures','embeddedMeshWorker','embeddedMeshSources']
 const previous=keys.map(key=>[key,globalThis[key]])
 t.after(()=>{for(const [key,value] of previous)if(value===undefined)delete globalThis[key];else globalThis[key]=value})
 globalThis.embeddedTextures={}
 globalThis.embeddedMeshWorker='data:text/javascript,'
 globalThis.embeddedMeshSources=[['block04/forge.js','self.postMessage([])']]
 let worker
 globalThis.Worker=class{
  constructor(url,opts){worker=this;this.url=url;this.name=opts.name}
  postMessage(sources){this.sources=sources}
  terminate(){this.stopped=true}
 }
 for(const name of ['interior','shapes','furnishings']){
   const result=order(name)
   assert.equal(worker.url,globalThis.embeddedMeshWorker)
   assert.equal(worker.name,name)
   assert.equal(worker.sources,globalThis.embeddedMeshSources)
   worker.onmessage({data:[]})
   assert.deepEqual(await result,[])
   assert.ok(worker.stopped)
 }
})
