import test from 'node:test'
import assert from 'node:assert/strict'
import {chapters,createHints} from './src/chapters.js'
import {parkViews} from './src/park.js'
import {hospitalViews} from './src/hospital.js'
import {cafeViews} from './src/cafe.js'
import {cinemaViews} from './src/cinema.js'
import {fireViews} from './src/firehouse.js'
import {places,cityBlocked} from './src/prypjat.js'
import {named,study,featured} from './src/town-plans.js'
import {homeSpawn,homeBlocked,buildHome} from './src/homes.js'
import {controlY} from './src/levels.js'
import {buildWorld,doors} from './src/world.js'
import {blocked} from './src/walk.js'

test('Curated chapters have unique IDs, valid eras and clear target positions',()=>{
 const ids=new Set()
 assert.equal(chapters.length,64)
 for(const c of chapters){
  assert.ok(!ids.has(c.id),'Duplicate chapter id '+c.id)
  ids.add(c.id)
  assert.ok([0,1,2].includes(c.era),c.id)
  assert.equal(typeof c.day,'boolean')
  assert.ok(c.title&&c.eraLabel&&c.summary)
 }
 // Verify outdoor chapter viewpoints are unobstructed.
 assert.ok(!cityBlocked(null,places[0].x,places[0].z,0))
 assert.ok(!cityBlocked(null,places[0].x,places[0].z,1))
 assert.ok(!cityBlocked(null,places[5].x,places[5].z,2))
 assert.ok(!cityBlocked(null,parkViews.prypjat.x,parkViews.prypjat.z,0))
 assert.ok(!cityBlocked(null,parkViews.prypjat.x,parkViews.prypjat.z,2))
 assert.ok(!cityBlocked(null,cafeViews.anleger.x,cafeViews.anleger.z,0))
 assert.ok(!cityBlocked(null,cinemaViews.prometej.x,cinemaViews.prometej.z,0))
 assert.ok(!cityBlocked(null,fireViews.feuerwache.x,fireViews.feuerwache.z,1))
 assert.ok(!cityBlocked(null,hospitalViews.notaufnahme.x,hospitalViews.notaufnahme.z,1))
 // Verify indoor chapter spawns are clear.
 for(const [fi,f,k] of [[18,0,'shop'],[14,1,'rehearsal'],[16,2,'rehearsal']]){
  const b=named(featured[fi]),m=study(b,f),c=m.rooms.find(r=>r.k===k)
  const p=homeSpawn(b,f,c),barriers=buildHome(b.key,f,fi===16?1:0).barriers
  assert.ok(!homeBlocked(barriers,p.x,p.z,[],p),'Blocked chapter spawn '+fi+' '+k)
 }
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
