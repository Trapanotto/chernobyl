import test from 'node:test'
import assert from 'node:assert/strict'
import {Batch,meshes} from './src/geometry.js'
import {cityBlocked} from './src/prypjat.js'
import {named,featured} from './src/town-plans.js'
import {buildHome} from './src/homes.js'
import {buildWorld,doors} from './src/world.js'
import {controlY} from './src/levels.js'
import {blocked} from './src/walk.js'
import {districtsExterior,districtsViews} from './src/districts.js'
import {drawingFor} from './src/fieldbook.js'

const catalog=new Set(Object.keys(meshes()))

function assertValidBatch(batch,label){
 for(const [name,arr] of Object.entries(batch.sets)){
  assert.ok(catalog.has(name),label+' unknown mesh '+name)
  assert.equal(arr.length%20,0,label+' stride '+name)
  assert.ok(arr.every(Number.isFinite),label+' non-finite '+name)
 }
}

test('Districts featured indices 27..30 stay intact with identical obstacles across eras',()=>{
 const expected=[[27,291269234,4],[28,84141921,4],[29,84141360,1],[30,84141709,9]]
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

test('District exterior cranes, rubble and viewpoints are clear and valid',()=>{
 for(const late of [false,true]){
  const b=new Batch()
  districtsExterior(b,late)
  assertValidBatch(b,'districtsExterior '+late)
  assert.ok((b.sets.box?.length||0)/20>30)
 }
 for(const [name,v] of Object.entries(districtsViews)){
  for(const era of [0,2]){
   assert.ok(!cityBlocked(null,v.x,v.z,era),name+' blocked in era '+era)
  }
 }
})

test('Golden Corridor 2019 includes bulkhead & Khodemchuk memorial carnations and clear spawn',()=>{
 const {batch,barriers}=buildWorld(2)
 assertValidBatch(batch,'world 2')
 assert.ok((batch.sets.bedBlooms0?.length||0)/20>=4,'Expected 4 red carnations on memorial shelf')
 const p={x:54.4,z:49.4,y:controlY,yaw:-1.02,pitch:-.03}
 assert.ok(!blocked(p,p.x,p.z,barriers,doors.map(()=>1)))
})

test('Fieldbook tab 15 emits valid SVG drawing',()=>{
 const svg=drawingFor(15)
 assert.ok(svg.startsWith('<svg')&&svg.includes('</svg>'))
 assert.ok(svg.includes('КБ-403')&&svg.includes('СПТУ-25'))
})
