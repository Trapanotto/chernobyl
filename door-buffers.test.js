import test from 'node:test'
import assert from 'node:assert/strict'
import {createDoorUpload} from './src/door-buffers.js'
import {doorLeaves,doors} from './src/world.js'
import {homeLeaves} from './src/homes.js'
import {study,named} from './src/town-plans.js'
import {leaves} from './src/block.js'
import {levels} from './src/blueprints.js'

function instances(batch){
 const result=[]
 for(const [mesh,values] of Object.entries(batch.sets)){
   for(let i=0;i<values.length;i+=20)result.push(mesh+':'+values.slice(i,i+20).join(','))
 }
 return result
}
test('Splitting active leaves preserves each mesh, material and transform in every era',()=>{
 const hotel=study(named(357266685),4),floor=levels[3]
 for(const [list,build] of [[doors,doorLeaves],[hotel.doors,homeLeaves.bind(null,hotel)],[floor.openings,leaves.bind(null,floor)]]){
   const open=list.map((_,i)=>i%2?.61:-.47)
   for(const era of [0,1,2]){
     const all=instances(build(open,era))
     const moving=instances(build(open,era,i=>i%2))
     const still=instances(build(open,era,i=>!(i%2)))
     assert.ok(moving.length&&still.length)
     assert.deepEqual(moving.concat(still).sort(),all.sort())
   }
 }
})

test('Stationary door buffers survive consecutive frames and reset on a capture or a change in moving leaves',()=>{
 const live=new Set()
 const update=createDoorUpload(batch=>{
   const part={batch}
   live.add(part)
   return [part]
 },parts=>{for(const p of parts)assert.ok(live.delete(p))})
 const moving=new Set([1])
 let builds=0
 const frame=()=>update('moving',moving,()=>++builds)
 const first=frame()
 assert.equal(first[0],frame()[0])
 assert.ok(!live.has(first[1]))
 moving.add(2)
 assert.equal(frame()[0].batch,2)
 moving.delete(1)
 assert.equal(frame()[0].batch,3)
 moving.delete(2);moving.add(3)
 assert.equal(frame()[0].batch,4)
 update('comparison')
 assert.equal(live.size,1)
 assert.equal(frame()[0].batch,5)
 const settled=update('settled')
 assert.deepEqual([...live],settled)
 assert.equal(settled.length,1)
})
