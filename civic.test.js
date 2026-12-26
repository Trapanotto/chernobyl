import test from 'node:test'
import assert from 'node:assert/strict'
import {jupiter,council,avanhard,civicViews,civicExterior,inCivicArea} from './src/civic.js'
import {named,study,featured} from './src/town-plans.js'
import {homeSpawn,homeBlocked,buildHome,crossFlight} from './src/homes.js'
import {cityBlocked,nearbyHouse,places} from './src/prypjat.js'
import {recordAt,files,drawingFor} from './src/fieldbook.js'
import {Batch} from './src/geometry.js'

const jupB=named(jupiter.id)
const couB=named(council.id)
const avaB=named(avanhard.id)

test('Jupiter, council and Avanhard preserve building heights and featured indices',()=>{
 assert.equal(jupB.n,4)
 assert.equal(couB.n,4)
 assert.equal(avaB.n,2)
 assert.equal(featured[10],jupiter.id)
 assert.equal(featured[16],council.id)
 assert.equal(featured[17],avanhard.id)
 assert.equal(nearbyHouse(jupB.entry.out),jupB)
 assert.equal(nearbyHouse(couB.entry.out),couB)
 assert.equal(nearbyHouse(avaB.entry.out),avaB)
 assert.equal(inCivicArea(jupiter.x,jupiter.z),'jupiter')
 assert.equal(inCivicArea(council.x,council.z),'council')
 assert.equal(inCivicArea(avanhard.x,avanhard.z),'avanhard')
})

test('Civic exterior viewpoints stay clear across all epochs',()=>{
 for(const era of [0,1,2]){
  assert.ok(!cityBlocked(null,places[11].x,places[11].z,era),'Blocked Jupiter place era '+era)
  for(const [name,p] of Object.entries(civicViews)){
   assert.ok(!cityBlocked(null,p.x,p.z,era),'Blocked view '+name+' era '+era)
  }
 }
})

test('Jupiter, council and Avanhard interiors stay valid across eras',()=>{
 for(const b of [jupB,couB,avaB]){
  for(let f=0;f<b.n;f++){
   const m=study(b,f)
   assert.equal(m.discarded,0,'discarded '+b.id+' f='+f)
   assert.ok(m.stairs&&m.stairs.w>4,'stairs missing '+b.id)
   const base=buildHome(b.key,f,0).barriers.obstacles
   for(const era of [0,1,2]){
    const {batch,barriers}=buildHome(b.key,f,era)
    assert.deepEqual(barriers.obstacles,base)
    for(const a of Object.values(batch.sets))assert.ok(a.every(Number.isFinite))
    for(const c of m.rooms){
     const p=homeSpawn(b,f,c)
     assert.equal(recordAt(p,m),13)
     assert.ok(!homeBlocked(barriers,p.x,p.z,[],p),'Blocked spawn '+b.id+' '+c.k+' f='+f+' era '+era)
    }
    for(const e of m.doors)assert.ok(!homeBlocked(barriers,e.x,e.z,m.doors.map(()=>1)),'Blocked door '+b.id+' f='+f+' era '+era)
   }
  }
 }
 // Stair flight test on City Council.
 const m0=study(couB,0),s=m0.stairs,p={...homeSpawn(couB,0,s.room),x:s.l+.02,z:s.z}
 crossFlight(p,s.l-.02);assert.equal(p.flight,1)
 p.x=s.r+.02;assert.ok(crossFlight(p,s.r-.02));assert.equal(p.floor,1)
 p.x=s.r-.02;crossFlight(p,s.r+.02);assert.equal(p.flight,-1)
 p.x=s.l-.02;assert.ok(crossFlight(p,s.l+.02));assert.equal(p.floor,0)
})

test('Civic exteriors are deterministic and fieldbook tab 13 has valid SVG',()=>{
 for(const late of [false,true]){
  const a=new Batch(),b=new Batch()
  civicExterior(a,late);civicExterior(b,late)
  for(const [name,values] of Object.entries(a.sets)){
   assert.deepEqual(values,b.sets[name])
   assert.ok(values.every(Number.isFinite))
  }
 }
 assert.ok(files.length>=14)
 const svg=drawingFor(13)
 assert.ok(svg.startsWith('<svg')&&svg.includes('Jupiter')&&svg.includes('Stadtverwaltung')&&svg.includes('Awanhard'))
})
