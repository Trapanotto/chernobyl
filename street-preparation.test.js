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

test('Street collisions include the corners of rotated cars across cell boundaries',()=>{
 const {items,blocked}=life
 let crossings=0
 for(const {x,z,a,kind} of items){
   assert.ok(blocked(x,z),kind)
   if(kind!=='car')continue
   const c=Math.cos(a),s=Math.sin(a)
   for(const u of [-2.29,2.29])for(const v of [-.94,.94]){
     const X=x+c*u+s*v,Z=z-s*u+c*v
     if(Math.floor(X/8)!==Math.floor(x/8)||Math.floor(Z/8)!==Math.floor(z/8))crossings++
     assert.ok(blocked(X,Z))
   }
 }
 assert.ok(crossings>0)
})

test('A landing check during mobile preparation finishes the same evacuation plan',async()=>{
 const {cityInParts,evacuation,cityDestinationBlocked}=await import('./src/prypjat.js?mobile-convoy')
 const finish=work=>{
   for(;;){
     const step=work.next()
     if(step.done)return step.value
   }
 }
 const city=cityInParts(0,false,true)
 // The loading screen can only service input between generator steps.
 for(const progress of [.12,.24,.36,.48,.6]){
   let pauses=0,step
   while(!(step=city.next()).done&&step.value===undefined)pauses++
   assert.equal(step.value,progress)
   assert.ok(pauses>1,'city stage ending at '+progress+' must be interruptible')
 }
 const {batch}=finish(city)
 assert.equal(batch.convoy,undefined)
 const work=batch.buildConvoy()
 assert.equal(work.next().done,false)
 const plan=evacuation(),bus=plan.parked.find(q=>q.kind==='bus')
 assert.equal(cityDestinationBlocked(bus.x,bus.z,1,true),true)
 assert.equal(cityDestinationBlocked(bus.x,bus.z,1,false),false)
 const convoy=finish(work)
 assert.equal(evacuation(),plan)
 assert.ok(convoy.sets.box.length>0)
 assert.deepEqual(convoy.sets,finish(batch.buildConvoy()).sets)
})

test('Clearance includes long washing lines beyond the query cell on both axes',()=>{
 const {items,near}=life
 const axes=new Set()
 for(const {kind,x,z} of items){
   if(kind!=='washing')continue
   for(const d of [-4.8,4.8]){
     if(Math.floor((x+d)/16)!==Math.floor(x/16)){
       assert.ok(near(x+d,z,1.6))
       axes.add('x')
     }
     if(Math.floor((z+d)/16)!==Math.floor(z/16)){
       assert.ok(near(x,z+d,1.6))
       axes.add('z')
     }
   }
 }
 assert.equal(axes.size,2)
 assert.equal(near(-3000,-3000,1.6),false)
})

test('Integrated graphics can build the pavement after the playable city',async()=>{
 const {cityInParts}=await import('./src/prypjat.js')
 const finish=work=>{
  for(;;){
   const step=work.next()
   if(step.done)return step.value
  }
 }
 const {batch}=finish(cityInParts(2,false,true,true))
 const original=batch.small.sets.box.length
 assert.equal(batch.pavement.next().done,false)
 const details=finish(batch.pavement)
 assert.ok(details.sets.box.length>0)
 assert.ok(details.sets.gravel0.length>0)
 assert.equal(batch.small.sets.box.length,original)
})
