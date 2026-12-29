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
