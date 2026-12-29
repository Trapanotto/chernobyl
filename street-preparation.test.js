import assert from 'node:assert/strict'
import test from 'node:test'
import {life} from './src/prypjat.js'

test('Visiting town midway through idle preparation completes the same street plan once',async t=>{
 const town=await import('./src/prypjat.js?first-visit')
 const idle=[],frames=[]
 const previous=[globalThis.requestIdleCallback,globalThis.requestAnimationFrame]
 t.after(()=>{
   for(const [i,name] of ['requestIdleCallback','requestAnimationFrame'].entries()){
     if(previous[i])globalThis[name]=previous[i]
     else delete globalThis[name]
   }
 })
 globalThis.requestIdleCallback=fn=>idle.push(fn)
 globalThis.requestAnimationFrame=fn=>frames.push(fn)
 town.warmStreets()
 assert.equal(idle.length,1)
 idle.shift()({timeRemaining:()=>0})
 assert.equal(frames.length,1)
 frames.shift()()
 idle.shift()({timeRemaining:()=>1.01})
 assert.equal(frames.length,1)
 const items=town.life.items
 assert.deepEqual(items,life.items)
 frames.shift()()
 idle.shift()({timeRemaining:()=>10})
 assert.equal(frames.length,0)
 assert.equal(town.life.items,items)
 town.warmStreets()
 assert.equal(idle.length,0)
})
