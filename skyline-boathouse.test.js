import test from 'node:test'
import assert from 'node:assert/strict'
import {Batch,meshes} from './src/geometry.js'
import {INSTANCE} from './src/flora.js'
import {houses,inside,segments,cityBlocked} from './src/prypjat.js'
import {named,featured} from './src/town-plans.js'
import {buildHome} from './src/homes.js'
import {buildSite} from './src/site.js'
import {skylineExterior,skylineViews} from './src/skyline.js'

const catalog=new Set(Object.keys(meshes()))

function assertValidBatch(batch,label){
 for(const [name,arr] of Object.entries(batch.sets)){
  assert.ok(catalog.has(name),label+' unknown mesh '+name)
  assert.equal(arr.length%20,0,label+' stride '+name)
  assert.ok(arr.every(Number.isFinite),label+' non-finite '+name)
 }
}

test('Skyline tower crests, slogan trusses and boathouse emit valid finite meshes',()=>{
 const towers=houses.filter(h=>h.n===16)
 assert.equal(towers.length,7)
 for(const late of [false,true]){
  const b=new Batch()
  skylineExterior(b,late,{houses,inside,segments})
  assertValidBatch(b,'skyline '+late)
  assert.ok((b.sets.ring?.length||0)/20>=28,'Expected twin rings on 7 towers + lifebuoys')
  assert.ok((b.sets.globe?.length||0)/20>=28,'Expected twin beacons on 14 crests')
  assert.ok((b.sets.box?.length||0)/20>100)
 }
 assert.ok(!cityBlocked(null,skylineViews.bootshaus.x,skylineViews.bootshaus.z,0))
 assert.ok(!cityBlocked(null,skylineViews.bootshaus.x,skylineViews.bootshaus.z,2))
})

test('Boathouse 279285777 has identical obstacles across eras and clear entrance',()=>{
 const bh=named(featured[26])
 assert.equal(bh.id,279285777)
 for(const era of [0,1,2]){
  assert.ok(!cityBlocked(null,bh.entry.out.x,bh.entry.out.z,era))
 }
 const obs=[0,1,2].map(era=>buildHome(bh.key,0,era).barriers.obstacles)
 assert.deepEqual(obs[0],obs[1])
 assert.deepEqual(obs[0],obs[2])
 for(const era of [0,2])assertValidBatch(buildHome(bh.key,0,era).batch,'boathouse '+era)
})

test('Kindergarten 84141641 renders child pastel play tables, blocks and plush toys in spawn room',()=>{
 const kg=named(featured[22])
 assert.equal(kg.id,84141641)
 const home=buildHome(kg.key,0,0)
 assertValidBatch(home.batch,'kindergarten')
 const c=home.barriers.plan.rooms.find(r=>r.k==='nursery')
 // Both flanking play-table obstacle boxes must sit inside the spawn room (nz === 1 regression).
 const tables=home.barriers.obstacles.filter(o=>o[0]>c.l&&o[2]<c.r&&o[1]>c.t&&o[3]<c.b&&Math.abs((o[2]-o[0])-1.334)<.02)
 assert.ok(tables.length>=2,'Expected at least 2 child play tables in nursery spawn room, got '+tables.length)
 // Plush bear body uses 'pillow', head & ears use 'globe'.
 assert.ok((home.batch.sets.pillow?.length||0)/20>=2,'Expected plush bear pillows in nursery')
 assert.ok((home.batch.sets.globe?.length||0)/20>=6,'Expected plush bear globes in nursery')
})

test('Red Forest trees turn scorched ginger-red in era 1 while staying green in era 0',()=>{
 const countRed=era=>{
  const {batch}=buildSite(era),data=batch.flora.data
  let red=0,yard=0
  for(let i=0;i<data.length;i+=INSTANCE){
   const x=data[i],z=data[i+2],tr=data[i+8],tb=data[i+10]
   if(x>-100&&x<760&&z>-60&&z<60)yard++
   if(x<-260&&Math.abs(z)<180&&tr>1.3&&tb<.5)red++
  }
  return {red,yard}
 }
 const e0=countRed(0),e1=countRed(1)
 assert.equal(e0.yard,0)
 assert.equal(e1.yard,0)
 assert.equal(e0.red,0)
 assert.ok(e1.red>40,'Expected scorched Red Forest trees west of Unit 4 in era 1, got '+e1.red)
})
