import test from 'node:test'
import assert from 'node:assert/strict'
import {chapters,createHints} from './src/chapters.js'
import {parkViews} from './src/park.js'
import {hospitalViews} from './src/hospital.js'
import {places,cityBlocked} from './src/prypjat.js'
import {controlY} from './src/levels.js'
import {buildWorld,doors} from './src/world.js'
import {blocked} from './src/walk.js'

test('Curated chapters have unique IDs, valid eras and clear target positions',()=>{
 const ids=new Set()
 assert.ok(chapters.length>=8)
 for(const c of chapters){
  assert.ok(!ids.has(c.id),'Duplicate chapter id '+c.id)
  ids.add(c.id)
  assert.ok([0,1,2].includes(c.era),c.id)
  assert.equal(typeof c.day,'boolean')
  assert.ok(c.title&&c.eraLabel&&c.summary)
 }
 // Verify outdoor chapter viewpoints are unobstructed.
 for(const slug of ['zentrum','evakuierung']){
  assert.ok(!cityBlocked(null,places[0].x,places[0].z,slug==='evakuierung'?1:0))
 }
 for(const [name,p] of Object.entries(parkViews)){
  if(name==='prypjat')assert.ok(!cityBlocked(null,p.x,p.z,0))
 }
 assert.ok(!cityBlocked(null,hospitalViews.notaufnahme.x,hospitalViews.notaufnahme.z,1))
 // Verify Control Room 4 spawn for #leitwarte is free.
 const {barriers}=buildWorld(0)
 const lw={x:7.2,z:38,y:controlY,yaw:Math.PI/2,pitch:-.04}
 assert.ok(!blocked(lw,lw.x,lw.z,barriers,doors.map(()=>1)))
})

test('Discovery hints fire at most once per key per session',()=>{
 const shown=[]
 const h=createHints(text=>shown.push(text))
 assert.equal(h.hint('welcome','First'),true)
 assert.equal(h.hint('welcome','Second'),false)
 assert.equal(h.hint('landmark','Q'),true)
 assert.equal(h.has('welcome'),true)
 assert.equal(h.has('other'),false)
 assert.deepEqual(shown,['First','Q'])
})
