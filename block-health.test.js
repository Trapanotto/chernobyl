import test from 'node:test'
import assert from 'node:assert/strict'
import {levels,visit,accessible} from './src/blueprints.js'
import {buildBlock,blockWall,createRoomVisibility,roomsInView} from './src/block.js'
import {featured,named,study} from './src/town-plans.js'
import {buildHome,homeBlocked} from './src/homes.js'
import {cityBlocked} from './src/prypjat.js'
import {buildSite} from './src/site.js'
import {meshes} from './src/geometry.js'
import {files} from './src/fieldbook.js'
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

test('Unit 4 signature blueprint chambers (012/5..8, 012/13..16, 210/7, 305/2) across eras',()=>{
 for(const idx of [0,1,2,3]){
  const f=levels[idx],open=f.openings.map(()=>1)
  const base=buildBlock(idx,0)
  checkBatch(base.batch,`block L${idx} e0`)
  for(const era of [1,2]){
   const v=buildBlock(idx,era)
   checkBatch(v.batch,`block L${idx} e${era}`)
   assert.deepEqual(v.barriers.obstacles,base.barriers.obstacles,`L${idx} e${era} obstacle mismatch`)
  }
  const targets=f.cells.filter(c=>c.kind==='b'||c.id==='210/7'||c.id==='305/2')
  assert.ok(targets.length>0,`L${idx} should have target rooms`)
  for(const c of targets){
   assert.ok(accessible(c))
   assert.ok(!blockWall(base.barriers,c.x,c.z,open),`center blocked in ${c.id}`)
   const sp=visit(idx,c.idx)
   assert.ok(!blockWall(base.barriers,sp.x,sp.z,open),`visit blocked in ${c.id}`)
  }
 }
 // Verify custom hash viewpoints are unobstructed in their target eras.
 assert.ok(!blockWall(buildBlock(0,1).barriers,3,34.4,levels[0].openings.map(()=>1)),'barboter-1986 spawn')
 assert.ok(!blockWall(buildBlock(3,0).barriers,-1.5,2.2,levels[3].openings.map(()=>1)),'unterreaktor spawn')
 assert.ok(!blockWall(buildBlock(2,2).barriers,-3.0,-12.2,levels[2].openings.map(()=>1)),'korium-2019 spawn')
})

test('SES (84141779), Infection clinic (84141762) and Worker dorm (84141224) across eras',()=>{
 assert.equal(featured[34],84141779)
 assert.equal(featured[35],84141762)
 assert.equal(featured[36],84141224)
 for(const [fi,roomChecks] of [
  [34,[[11,0,-2.75],[13,5.55,-4.18]]],
  [35,[[11,-2.35,-4.1],[13,2.85,-7.32]]],
  [36,[[25,-1.95,-2.7],[27,2.12,-2.75],[29,6.35,-4.13]]]
 ]){
  const b=named(featured[fi])
  assert.ok(b,`missing featured[${fi}]`)
  for(let era=0;era<=2;era++){
   assert.ok(!cityBlocked(null,b.entry.out.x,b.entry.out.z,era),`${b.id} entry.out blocked in era ${era}`)
  }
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

test('NPP annex roof superstructures keep valid meshes and zero ground errors',()=>{
 for(let era=0;era<=2;era++)checkBatch(buildSite(era).batch,`site e${era}`)
 assert.equal(files.length,17)
 assert.equal(files[16].tab,'Gesundheit & Wohnheime')
 assert.ok(chapters.length>=30)
})

test('Block visibility follows door thresholds in either direction and reuses connected rooms',()=>{
 const visible=createRoomVisibility(),floor={openings:[{u:0,v:1,free:true},{u:1,v:2}]}
 const angles=[0,0],closed=visible(floor,0,angles)
 assert.deepEqual(closed,new Set([0,1]))
 angles[1]=.003
 assert.equal(visible(floor,1,angles),closed)
 angles[1]=-.004
 const opened=visible(floor,1,angles)
 assert.deepEqual(opened,new Set([0,1,2]))
 angles[1]=-1
 assert.equal(visible(floor,2,angles),opened)
 angles[1]=0
 assert.deepEqual(visible(floor,2,angles),new Set([2]))
 assert.deepEqual(visible(floor,0,angles),closed)
 assert.deepEqual(visible({openings:[]},0,angles),new Set([0]))
})

test('Cached visibility matches fresh traversal throughout Block 4',()=>{
 const visible=createRoomVisibility()
 for(const f of levels){
  const rooms=new Set(f.openings.flatMap(e=>[e.u,e.v]))
  for(const mode of [0,1,2]){
   const angles=f.openings.map((_,i)=>mode===2?i%2:mode)
   for(const i of rooms)assert.deepEqual(visible(f,i,angles),roomsInView(f,i,angles))
  }
 }
})
