import test from 'node:test'
import assert from 'node:assert/strict'
import {busStation,postOffice,departmentStore,gastronom,pharmacy,olympia,commerceViews,commerceExterior,inCommerceArea} from './src/commerce.js'
import {named,study,featured} from './src/town-plans.js'
import {homeSpawn,homeBlocked,buildHome,crossFlight} from './src/homes.js'
import {cityBlocked,nearbyHouse,places} from './src/prypjat.js'
import {recordAt,files,drawingFor} from './src/fieldbook.js'
import {Batch} from './src/geometry.js'

const busB=named(busStation.id)
const postB=named(postOffice.id)
const shopB=named(departmentStore.id)

test('Bus station, post office and department store preserve heights and featured indices',()=>{
 assert.equal(busB.n,2)
 assert.equal(postB.n,3)
 assert.equal(shopB.n,1)
 assert.equal(featured[8],busStation.id)
 assert.equal(featured[9],postOffice.id)
 assert.equal(featured[11],departmentStore.id)
 assert.equal(nearbyHouse(busB.entry.out),busB)
 assert.equal(nearbyHouse(postB.entry.out),postB)
 assert.equal(nearbyHouse(shopB.entry.out),shopB)
 assert.equal(inCommerceArea(busStation.x,busStation.z),'station')
 assert.equal(inCommerceArea(postOffice.x,postOffice.z),'post')
 assert.equal(inCommerceArea(departmentStore.x,departmentStore.z),'shop')
})

test('Commerce exterior viewpoints stay clear across all epochs',()=>{
 for(const era of [0,1,2]){
  assert.ok(!cityBlocked(null,places[10].x,places[10].z,era),'Blocked bus station place era '+era)
  for(const [name,p] of Object.entries(commerceViews)){
   assert.ok(!cityBlocked(null,p.x,p.z,era),'Blocked view '+name+' era '+era)
  }
 }
})

test('Bus station, post office and department store interiors stay valid across eras',()=>{
 for(const b of [busB,postB,shopB]){
  for(let f=0;f<b.n;f++){
   const m=study(b,f)
   assert.equal(m.discarded,0,'discarded '+b.id+' f='+f)
   if(b.n>1)assert.ok(m.stairs&&m.stairs.w>4,'stairs missing '+b.id)
   const base=buildHome(b.key,f,0).barriers.obstacles
   for(const era of [0,1,2]){
    const {batch,barriers}=buildHome(b.key,f,era)
    assert.deepEqual(barriers.obstacles,base)
    for(const a of Object.values(batch.sets))assert.ok(a.every(Number.isFinite))
    for(const c of m.rooms){
     const p=homeSpawn(b,f,c)
     assert.equal(recordAt(p,m),12)
     assert.ok(!homeBlocked(barriers,p.x,p.z,[],p),'Blocked spawn '+b.id+' '+c.k+' f='+f+' era '+era)
    }
    for(const e of m.doors)assert.ok(!homeBlocked(barriers,e.x,e.z,m.doors.map(()=>1)),'Blocked door '+b.id+' f='+f+' era '+era)
   }
  }
 }
 // Stair flight test on Post Office.
 const m0=study(postB,0),s=m0.stairs,p={...homeSpawn(postB,0,s.room),x:s.l+.02,z:s.z}
 crossFlight(p,s.l-.02);assert.equal(p.flight,1)
 p.x=s.r+.02;assert.ok(crossFlight(p,s.r-.02));assert.equal(p.floor,1)
 p.x=s.r-.02;crossFlight(p,s.r+.02);assert.equal(p.flight,-1)
 p.x=s.l-.02;assert.ok(crossFlight(p,s.l+.02));assert.equal(p.floor,0)
})

test('Commerce exteriors are deterministic and fieldbook tab 12 has valid SVG',()=>{
 for(const late of [false,true]){
  const a=new Batch(),b=new Batch()
  commerceExterior(a,late);commerceExterior(b,late)
  for(const [name,values] of Object.entries(a.sets)){
   assert.deepEqual(values,b.sets[name])
   assert.ok(values.every(Number.isFinite))
  }
 }
 assert.ok(files.length>=13)
 const svg=drawingFor(12)
 assert.ok(svg.startsWith('<svg')&&svg.includes('Busbahnhof')&&svg.includes('Postamt')&&svg.includes('Kaufhaus'))
})

test('Everyday landmarks (Gastronom, pharmacy, Cafe Olympia) keep valid interiors across eras',()=>{
 assert.equal(featured[18],gastronom.id)
 assert.equal(featured[19],pharmacy.id)
 assert.equal(featured[20],olympia.id)
 for(const id of [gastronom.id,pharmacy.id,olympia.id]){
  const b=named(id)
  for(let f=0;f<b.n;f++){
   const m=study(b,f)
   assert.equal(m.discarded,0,'discarded '+id+' f='+f)
   const base=buildHome(b.key,f,0).barriers.obstacles
   for(const era of [0,1,2]){
    const {batch,barriers}=buildHome(b.key,f,era)
    assert.deepEqual(barriers.obstacles,base)
    for(const a of Object.values(batch.sets))assert.ok(a.every(Number.isFinite))
    const p=homeSpawn(b,f,m.rooms[0])
    assert.equal(recordAt(p,m),12)
    assert.ok(!homeBlocked(barriers,p.x,p.z,[],p),'Blocked spawn '+id+' f='+f+' era '+era)
   }
  }
 }
})
