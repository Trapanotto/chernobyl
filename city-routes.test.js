import test from 'node:test'
import assert from 'node:assert/strict'
import {walkingPath} from './src/walking-route.js'
import {cityDestinationBlocked,houses,places} from './src/prypjat.js'

// The evacuation buses change collisions independently of the era.
for(const [era,day,label] of [[0,true,'25 April'],[1,false,'26 April'],[1,true,'evacuation'],[2,true,'2019']]){
 test('Central square to every entrance · '+label,()=>{
   const blocked=(x,z)=>cityDestinationBlocked(x,z,era,day)
   const failures=[]
   assert.equal(houses.length,702)
   for(const b of houses){
     const goal=b.entry.out,search=walkingPath(places[0],goal,blocked)
     let step
     do{step=search.next()}while(!step.done)
     if(!step.value){failures.push([b.id,'no path',blocked(goal.x,goal.z)]);continue}
     let a=places[0]
     for(const q of step.value){
       const n=Math.ceil(Math.hypot(q.x-a.x,q.z-a.z)/.055)
       for(let i=1;i<=n;i++){
         const x=a.x+(q.x-a.x)*i/n,z=a.z+(q.z-a.z)*i/n
         if(blocked(x,z)){failures.push([b.id,x,z]);break}
       }
       a=q
     }
     assert.deepEqual(a,{x:goal.x,z:goal.z})
   }
   assert.deepEqual(failures,[])
 })
}
