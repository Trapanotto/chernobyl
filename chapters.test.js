import test from 'node:test'
import assert from 'node:assert/strict'
import {files} from './src/fieldbook.js'
import {chapters,routeStop,createHints,arrivalEra,recordDestination} from './src/chapters.js'
import {parkViews} from './src/park.js'
import {hospitalViews} from './src/hospital.js'
import {cafeViews} from './src/cafe.js'
import {cinemaViews} from './src/cinema.js'
import {fireViews} from './src/firehouse.js'
import {places,cityBlocked} from './src/prypjat.js'
import {named,study,featured} from './src/town-plans.js'
import {homeSpawn,homeBlocked,buildHome} from './src/homes.js'
import {instrumentViews,planTableView} from './src/arrivals.js'
import {controlY} from './src/levels.js'
import {buildWorld,doors} from './src/world.js'
import {blocked} from './src/walk.js'

test('Curated chapters have unique IDs, valid eras and clear target positions',()=>{
 const ids=new Set()
 assert.equal(chapters.length,75)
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

test('Instrument close-ups remain in the clear aisle across all three eras',()=>{
 const addresses=files.flatMap(tab=>tab.places.map(([slug])=>slug))
 for(const era of [0,1,2]){
  const {barriers}=buildWorld(era)
  for(const [slug,view] of Object.entries({...instrumentViews,plantisch:planTableView})){
   const p={...view,y:controlY,landing:true}
   assert.ok(addresses.includes(slug))
   assert.ok(!blocked(p,p.x,p.z,barriers,doors.map(()=>0)),slug+' '+era)
  }
 }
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

test('Direct links and dated archive entries open the advertised era exactly once',()=>{
 for(const chapter of chapters)assert.equal(arrivalEra(chapter.slug),chapter.era,chapter.slug)
 for(const current of [0,1,2]){
   for(const file of files)for(const [id] of file.places){
     const {slug,at}=recordDestination(id,current)
     assert.doesNotMatch(slug,/-(1986|2019)-2019/)
     if(id.endsWith('-2019'))assert.deepEqual({slug,at},{slug:id,at:2})
     if(id.endsWith('-1986'))assert.deepEqual({slug,at},{slug:id,at:1})
   }
   assert.equal(recordDestination('unfallnacht',current).at,1)
   assert.equal(recordDestination('schutzhuelle',current).at,2)
   assert.equal(recordDestination('fensterfront',current).at,2)
   assert.equal(recordDestination('prometej',current).at,0)
   assert.equal(recordDestination('hotelzimmer',current).at,current)
 }
})

test('Interactive detours keep their route position at each date',()=>{
 for(const [destination,origin] of [['schichttasse','schichtbuch'],['gaestebuch','reisewecker'],['projektor','filmtisch'],['station-106','dienstzimmer'],['ruftaster-1','dienstzimmer'],['rettungsring','sporttasche']]){
  for(const suffix of ['','-1986','-2019']){
   assert.equal(routeStop(destination+suffix),origin)
   assert.equal(routeStop(origin+suffix),origin)
  }
 }
 assert.equal(routeStop('galerie'),undefined)
 assert.equal(routeStop('station-109'),undefined)
})
