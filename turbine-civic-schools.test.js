import test from 'node:test'
import assert from 'node:assert/strict'
import {buildMachines} from './src/machines.js'
import {buildSite} from './src/site.js'
import {featured,named,study} from './src/town-plans.js'
import {buildHome,homeBlocked} from './src/homes.js'
import {cityBlocked,houses} from './src/prypjat.js'
import {meshes} from './src/geometry.js'
import {chapters} from './src/chapters.js'

const catalog=new Set(Object.keys(meshes()))

function checkBatch(batch,label){
 for(const sets of [batch.sets,...(batch.rooms?.values()??[])]){
  for(const [k,a] of Object.entries(sets)){
   assert.ok(catalog.has(k),`${label}: unknown mesh "${k}"`)
   assert.equal(a.length%20,0,`${label}: misaligned buffer for "${k}"`)
   assert.ok(a.every(Number.isFinite),`${label}: non-finite vertex in "${k}"`)
  }
 }
}

test('Turbine hall separation bulkhead (2019) keeps portal and south aisle open',()=>{
 for(const era of [0,1,2]){
  const m=buildMachines(era)
  checkBatch(m.batch,`machines e${era}`)
  const hasWall=m.blocks.some(([x,z])=>x===62.5&&z<80)
  assert.equal(hasWall,era===2,`era ${era} bulkhead expectation`)
  const {barriers}=buildSite(era)
  for(let x=-99;x<=601;x+=4){
   assert.ok(!barriers.blocked({x:x-4,z:92.5},x,92.5),`south aisle blocked at x=${x} era ${era}`)
  }
  for(let z=55.32;z<=68.2;z+=1.0){
   assert.ok(!barriers.blocked({x:69,z:z-1},69,z),`gallery door approach blocked at z=${z} era ${era}`)
  }
  // Verify #maschinenhalle-1986 & #maschinenhalle-2019 viewpoints are clear.
  assert.ok(!barriers.blocked({x:54,z:93.2},54,93.2),`view 54,93.2 blocked e${era}`)
  assert.ok(!barriers.blocked({x:76,z:92.5},76,92.5),`view 76,92.5 blocked e${era}`)
 }
})

test('Miliz (84141706), Mebli (260103129), School 5 (7618286) and School 2 (2815251)',()=>{
 assert.equal(featured[37],84141706)
 assert.equal(featured[38],260103129)
 assert.equal(featured[39],7618286)
 assert.equal(featured[40],2815251)
 for(const [fi,roomChecks] of [
  [37,[[11,-3.3,20.6],[13,1.95,19.33]]],
  [38,[[0,-1.5,7.2]]],
  [39,[[9,-11.83,-3.0],[15,-3.94,-5.49]]],
  [40,[[3,-17.96,14.6]]]
 ]){
  const b=named(featured[fi])
  assert.ok(b,`missing featured[${fi}]`)
  const base=buildHome(b.key,0,0)
  checkBatch(base.batch,`home ${b.id} e0`)
  const m=study(b,0),open=m.doors.map(()=>1)
  for(const [ri,sx,sz] of roomChecks){
   const c=m.rooms[ri]
   assert.ok(c,`missing room ${ri} in ${b.id}`)
   assert.ok(!homeBlocked(base.barriers,c.x,c.z,open,{x:c.x,z:c.z,floor:0}),`center blocked ${b.id} r${ri}`)
   assert.ok(!homeBlocked(base.barriers,sx,sz,open,{x:sx,z:sz,floor:0}),`spawn blocked ${b.id} r${ri}`)
  }
  for(const era of [1,2]){
   const v=buildHome(b.key,0,era)
   checkBatch(v.batch,`home ${b.id} e${era}`)
   assert.deepEqual(v.barriers.obstacles,base.barriers.obstacles,`${b.id} obstacle mismatch e${era}`)
  }
 }
 // Verify Miliz patrol car never blocks any building entrance across all 3 eras.
 for(let era=0;era<=2;era++){
  assert.ok(cityBlocked(null,-326,515,era),'patrol car footprint should collide')
  for(const h of houses){
   assert.ok(!cityBlocked(null,h.entry.out.x,h.entry.out.z,era),`${h.id} entry.out blocked e${era}`)
  }
 }
 assert.ok(chapters.length>=32)
})
