import test from 'node:test'
import assert from 'node:assert/strict'
import {buildWorld} from './src/world.js'
import {levels} from './src/blueprints.js'
import {buildBlock,blockWall} from './src/block.js'
import {featured,named,study} from './src/town-plans.js'
import {buildHome,homeBlocked} from './src/homes.js'
import {meshes} from './src/geometry.js'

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

test('Reactor hall pools & fuel brackets preserve barriers; drum separators 804/4 & 804/3 stay valid',()=>{
 const w0=buildWorld(0)
 checkBatch(w0.batch,'world e0')
 assert.ok(w0.barriers.length>170)
 for(const era of [1,2]){
  const w=buildWorld(era)
  checkBatch(w.batch,`world e${era}`)
  assert.ok(w.barriers.length>170,`world barriers count unexpected e${era}`)
 }
 const b0=buildBlock(8,0),open=levels[8].openings.map(()=>1)
 checkBatch(b0.batch,'block L8 e0')
 assert.ok(!blockWall(b0.barriers,-15.8,-18.5,open),'separatoren spawn blocked')
 for(const era of [1,2]){
  const b=buildBlock(8,era)
  checkBatch(b.batch,`block L8 e${era}`)
  assert.deepEqual(b.barriers.obstacles,b0.barriers.obstacles,`L8 e${era} obstacle mismatch`)
 }
})

test('School 4, canteen, ATP depot and specialist house complete all 5 Prypjat schools',()=>{
 assert.equal(featured[41],2815667)
 assert.equal(featured[42],84141864)
 assert.equal(featured[43],84141738)
 assert.equal(featured[44],209650391)
 for(const id of [291269234,2815251,3864267,2815667,7618286]){
  assert.ok(featured.includes(id),`missing school ${id} in featured`)
 }
 for(const [fi,roomChecks] of [
  [41,[[6,-12.99,-3.8],[10,-4.33,-7.55]]],
  [42,[[0,10.5,2.5]]],
  [43,[[0,-2.0,8.5]]],
  [44,[[3,2.37,2.25]]]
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
})
