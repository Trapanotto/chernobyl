import test from 'node:test'
import assert from 'node:assert/strict'
import {Batch,meshes} from './src/geometry.js'
import {INSTANCE} from './src/flora.js'
import {houses,inside,segments,cityBlocked} from './src/prypjat.js'
import {named,featured} from './src/town-plans.js'
import {buildHome} from './src/homes.js'
import {buildSite} from './src/site.js'
import {mosaicsExterior,mosaicsViews} from './src/mosaics.js'

const catalog=new Set(Object.keys(meshes()))

function assertValidBatch(batch,label){
 for(const [name,arr] of Object.entries(batch.sets)){
  assert.ok(catalog.has(name),label+' unknown mesh '+name)
  assert.equal(arr.length%20,0,label+' stride '+name)
  assert.ok(arr.every(Number.isFinite),label+' non-finite '+name)
 }
}

test('Mosaics featured indices 31..33 stay intact with identical obstacles across eras',()=>{
 const expected=[[31,231386602,1],[32,231386601,1],[33,84141649,2]]
 for(const [idx,id,floors] of expected){
  const b=named(featured[idx])
  assert.equal(b.id,id)
  assert.equal(b.n,floors)
  for(const era of [0,1,2]){
   assert.ok(!cityBlocked(null,b.entry.out.x,b.entry.out.z,era),'Blocked entry.out for '+id+' era '+era)
  }
  const obs=[0,1,2].map(era=>buildHome(b.key,0,era).barriers.obstacles)
  assert.deepEqual(obs[0],obs[1],'Obstacle drift 0 vs 1 for '+id)
  assert.deepEqual(obs[0],obs[2],'Obstacle drift 0 vs 2 for '+id)
  for(const era of [0,2])assertValidBatch(buildHome(b.key,0,era).batch,id+' era '+era)
 }
})

test('Prospekt Lenina mosaic exterior emits 6 attic sheets plus Kinderwelt sign and clear views',()=>{
 for(const late of [false,true]){
  const b=new Batch()
  mosaicsExterior(b,late,{houses,inside,segments})
  assertValidBatch(b,'mosaicsExterior '+late)
  assert.ok((b.sets.sheet?.length||0)/20>=7,'Expected 6 Lenina mosaics + Kinderwelt sign')
 }
 for(const [name,v] of Object.entries(mosaicsViews)){
  for(const era of [0,2]){
   assert.ok(!cityBlocked(null,v.x,v.z,era),name+' blocked in era '+era)
  }
 }
})

test('Phase 3 Cooling Tower 1 crane, clear spawn and 2019 interior trees preserve yard===0',()=>{
 const s0=buildSite(0),s2=buildSite(2)
 assertValidBatch(s0.batch,'site 0')
 assertValidBatch(s2.batch,'site 2')
 assert.ok(!s0.barriers.blocked({x:2102,z:75},2144,-8),'kuehlturm blocked in era 0')
 assert.ok(!s2.barriers.blocked({x:2102,z:75},2144,-8),'kuehlturm blocked in era 2')
 const stats=batch=>{
  const data=batch.flora.data
  let yard=0,insideTower=0
  for(let i=0;i<data.length;i+=INSTANCE){
   const x=data[i],z=data[i+2]
   if(x>-100&&x<760&&z>-60&&z<60)yard++
   if(Math.hypot(x-2188,z+44)<42)insideTower++
  }
  return {yard,insideTower}
 }
 const t0=stats(s0.batch),t2=stats(s2.batch)
 assert.equal(t0.yard,0)
 assert.equal(t2.yard,0)
 assert.equal(t0.insideTower,0)
 assert.ok(t2.insideTower>=10,'Expected >=10 self-sown trees inside Cooling Tower 1 in 2019, got '+t2.insideTower)
})
