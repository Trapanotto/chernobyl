import test from 'node:test'
import assert from 'node:assert/strict'
import {cinema,musicSchool,prometheusPos,cinemaViews,cinemaExterior,prometheusMonument,inCinemaArea} from './src/cinema.js'
import {named,study,featured} from './src/town-plans.js'
import {homeSpawn,homeBlocked,buildHome,crossFlight} from './src/homes.js'
import {cityBlocked,nearbyHouse,places} from './src/prypjat.js'
import {recordAt,files,drawingFor} from './src/fieldbook.js'
import {buildSite} from './src/site.js'
import {buildWorld} from './src/world.js'
import {Batch,meshes} from './src/geometry.js'
import {buildCity} from './src/prypjat.js'

const cinB=named(cinema.id)
const musB=named(musicSchool.id)

test('Kino Prometej and music school keep building heights and featured indices',()=>{
 assert.equal(cinB.n,3)
 assert.equal(musB.n,2)
 assert.equal(featured[4],cinema.id)
 assert.equal(featured[14],musicSchool.id)
 assert.equal(nearbyHouse(cinB.entry.out),cinB)
 assert.equal(nearbyHouse(musB.entry.out),musB)
 assert.ok(inCinemaArea(392,-225))
 assert.ok(inCinemaArea(320,-210))
})

test('Prometheus plinth blocks forecourt across eras and statue moves to NPP in 2019',()=>{
 for(const era of [0,1,2]){
  assert.ok(!cityBlocked(null,places[7].x,places[7].z,era))
  for(const [name,p] of Object.entries(cinemaViews)){
   assert.ok(!cityBlocked(null,p.x,p.z,era),'Blocked view '+name+' era '+era)
  }
  assert.ok(cityBlocked(null,prometheusPos.x,prometheusPos.z,era),'Plinth must block forecourt era '+era)
 }
 // Compare cinema forecourt statue count: 1986 has statue, 2019 leaves bare plinth.
 const a=new Batch(),b=new Batch()
 prometheusMonument(a,{withStatue:true,late:false})
 prometheusMonument(b,{withStatue:false,late:true})
 assert.ok((a.sets.box?.length||0)>(b.sets.box?.length||0))

 // NPP main entrance gets relocated statue only in era 2.
 const s0=buildSite(0),s2=buildSite(2)
 assert.ok(!s0.barriers.blocked({x:770,z:98},765,98))
 assert.ok(s2.barriers.blocked({x:770,z:98},765,98))
})

test('Kino Prometej floors, projection booth and obstacles stay valid across eras',()=>{
 for(const f of [0,1,2]){
  const m=study(cinB,f)
  assert.equal(m.discarded,0,'cinema discarded f='+f)
  assert.ok(m.stairs&&m.stairs.w>4)
  if(f===0)assert.ok(m.rooms.some(c=>c.k==='cinema')&&m.rooms.some(c=>c.k==='foyer'))
  if(f===1)assert.ok(m.rooms.some(c=>c.k==='projection'))
  const base=buildHome(cinB.key,f,0).barriers.obstacles
  for(const era of [0,1,2]){
   const {batch,barriers}=buildHome(cinB.key,f,era)
   assert.deepEqual(barriers.obstacles,base)
   for(const a of Object.values(batch.sets))assert.ok(a.every(Number.isFinite))
   for(const c of m.rooms){
    const p=homeSpawn(cinB,f,c)
    assert.equal(recordAt(p,m),10)
    assert.ok(!homeBlocked(barriers,p.x,p.z,[],p),'Blocked cinema spawn '+c.k+' f='+f+' era '+era)
   }
   for(const e of m.doors)assert.ok(!homeBlocked(barriers,e.x,e.z,m.doors.map(()=>1)),'Blocked cinema door f='+f+' era '+era)
  }
 }
 // Stairway between EG and 1. OG.
 const m0=study(cinB,0),s=m0.stairs,p={...homeSpawn(cinB,0,s.room),x:s.l+.02,z:s.z}
 crossFlight(p,s.l-.02);assert.equal(p.flight,1)
 p.x=s.r+.02;assert.ok(crossFlight(p,s.r-.02));assert.equal(p.floor,1)
 p.x=s.r-.02;crossFlight(p,s.r+.02);assert.equal(p.flight,-1)
 p.x=s.l-.02;assert.ok(crossFlight(p,s.l+.02));assert.equal(p.floor,0)
})

test('Music school floors, concert hall and obstacles stay valid across eras',()=>{
 for(const f of [0,1]){
  const m=study(musB,f)
  assert.equal(m.discarded,0,'music discarded f='+f)
  assert.ok(m.stairs&&m.stairs.w>4)
  if(f===1)assert.ok(m.rooms.some(c=>c.k==='rehearsal'))
  const base=buildHome(musB.key,f,0).barriers.obstacles
  for(const era of [0,1,2]){
   const {batch,barriers}=buildHome(musB.key,f,era)
   assert.deepEqual(barriers.obstacles,base)
   for(const a of Object.values(batch.sets))assert.ok(a.every(Number.isFinite))
   for(const c of m.rooms){
    const p=homeSpawn(musB,f,c)
    assert.equal(recordAt(p,m),10)
    assert.ok(!homeBlocked(barriers,p.x,p.z,[],p),'Blocked music spawn '+c.k+' f='+f+' era '+era)
   }
   for(const e of m.doors)assert.ok(!homeBlocked(barriers,e.x,e.z,m.doors.map(()=>1)),'Blocked music door f='+f+' era '+era)
  }
 }
})

test('Cinema exterior is deterministic and fieldbook tab 10 has valid SVG',()=>{
 for(const late of [false,true]){
  const a=new Batch(),b=new Batch()
  cinemaExterior(a,late);cinemaExterior(b,late)
  for(const [name,values] of Object.entries(a.sets)){
   assert.deepEqual(values,b.sets[name])
   assert.ok(values.every(Number.isFinite))
  }
 }
 assert.ok(files.length>=11)
 const svg=drawingFor(10)
 assert.ok(svg.startsWith('<svg')&&svg.includes('Prometej')&&svg.includes('Musikschule'))
})

test('All meshes emitted by site, city and custom landmark interiors exist in geometry catalog',()=>{
 const known=new Set(Object.keys(meshes()))
 const verify=(label,batch)=>{
  for(const key of Object.keys(batch.sets)){
   assert.ok(known.has(key),'Unknown mesh "'+key+'" in '+label)
  }
 }
 for(const era of [0,1,2]){
  verify('world-'+era,buildWorld(era).batch)
  verify('site-'+era,buildSite(era).batch)
  verify('city-'+era,buildCity(era).batch)
 }
 for(const id of featured){
  const b=named(id)
  for(let f=0;f<b.n;f++)for(const era of [0,1,2]){
   verify('home-'+id+'-f'+f+'-e'+era,buildHome(b.key,f,era).batch)
  }
 }
})
