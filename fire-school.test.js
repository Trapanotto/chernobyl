import test from 'node:test'
import assert from 'node:assert/strict'
import {firehouse,fireViews,firehouseExterior,firehouseBlock,fromFire,inFireArea} from './src/firehouse.js'
import {school,schoolViews,schoolExterior,inSchoolArea} from './src/school.js'
import {named,study,featured} from './src/town-plans.js'
import {homeSpawn,homeBlocked,buildHome,crossFlight} from './src/homes.js'
import {cityBlocked,nearbyHouse} from './src/prypjat.js'
import {recordAt,files,drawingFor} from './src/fieldbook.js'
import {Batch} from './src/geometry.js'

const fireB=named(firehouse.id)
const schB=named(school.id)

test('Fire station and school preserve building heights and featured indices',()=>{
 assert.equal(fireB.n,1)
 assert.equal(schB.n,4)
 assert.equal(featured[7],school.id)
 assert.equal(featured[15],firehouse.id)
 assert.equal(nearbyHouse(fireB.entry.out),fireB)
 assert.equal(nearbyHouse(schB.entry.out),schB)
 assert.ok(inFireArea(firehouse.x,firehouse.z))
 assert.ok(inSchoolArea(school.x,school.z))
})

test('Fire station apron views stay clear while engines park only in 1986',()=>{
 for(const era of [0,1,2]){
  assert.ok(!cityBlocked(null,fireViews.feuerwache.x,fireViews.feuerwache.z,era),'Blocked fire view era '+era)
  assert.ok(!cityBlocked(null,schoolViews.schule.x,schoolViews.schule.z,era),'Blocked school view era '+era)
 }
 // Hose tower plinth blocks in every epoch.
 const [tx,tz]=fromFire(-12.0,-11.5)
 for(const era of [0,1,2])assert.ok(firehouseBlock(tx,tz,era),'Tower missing era '+era)
 // Apron fire engines block only in 1986 (era 0/1), clear in 2019 (era 2).
 const [ex,ez]=fromFire(5.5,15.8)
 assert.ok(firehouseBlock(ex,ez,0))
 assert.ok(firehouseBlock(ex,ez,1))
 assert.ok(!firehouseBlock(ex,ez,2))
})

test('Fire station interior, truck bay and obstacles stay valid across eras',()=>{
 const m=study(fireB,0)
 assert.equal(m.discarded,0)
 assert.ok(m.rooms.some(c=>c.k==='work')&&m.rooms.some(c=>c.k==='foyer')&&m.rooms.some(c=>c.k==='locker'))
 const base=buildHome(fireB.key,0,0).barriers.obstacles
 for(const era of [0,1,2]){
  const {batch,barriers}=buildHome(fireB.key,0,era)
  assert.deepEqual(barriers.obstacles,base)
  for(const a of Object.values(batch.sets))assert.ok(a.every(Number.isFinite))
  for(const c of m.rooms){
   const p=homeSpawn(fireB,0,c)
   assert.equal(recordAt(p,m),11)
   assert.ok(!homeBlocked(barriers,p.x,p.z,[],p),'Blocked fire spawn '+c.k+' era '+era)
  }
  for(const e of m.doors)assert.ok(!homeBlocked(barriers,e.x,e.z,m.doors.map(()=>1)),'Blocked fire door era '+era)
 }
})

test('Secondary School No. 3 floors, stairs, classroom door and obstacles stay valid',()=>{
 for(const f of [0,1,2,3]){
  const m=study(schB,f)
  assert.equal(m.discarded,0,'school discarded f='+f)
  assert.ok(m.stairs&&m.stairs.w>4)
  if(f===1){
   const cls=m.rooms.find(r=>r.k==='class')
   const d=m.doors.find(e=>e.u===cls.i||e.v===cls.i)
   assert.ok(d&&!d.free&&d.a===0,'First class door on f=1 must be horizontal and hinged')
  }
  const base=buildHome(schB.key,f,0).barriers.obstacles
  for(const era of [0,1,2]){
   const {batch,barriers}=buildHome(schB.key,f,era)
   assert.deepEqual(barriers.obstacles,base)
   for(const a of Object.values(batch.sets))assert.ok(a.every(Number.isFinite))
   for(const c of m.rooms){
    const p=homeSpawn(schB,f,c)
    assert.equal(recordAt(p,m),11)
    assert.ok(!homeBlocked(barriers,p.x,p.z,[],p),'Blocked school spawn '+c.k+' f='+f+' era '+era)
   }
   for(const e of m.doors)assert.ok(!homeBlocked(barriers,e.x,e.z,m.doors.map(()=>1)),'Blocked school door f='+f+' era '+era)
  }
 }
 // Stairway between EG and 1. OG.
 const m0=study(schB,0),s=m0.stairs,p={...homeSpawn(schB,0,s.room),x:s.l+.02,z:s.z}
 crossFlight(p,s.l-.02);assert.equal(p.flight,1)
 p.x=s.r+.02;assert.ok(crossFlight(p,s.r-.02));assert.equal(p.floor,1)
 p.x=s.r-.02;crossFlight(p,s.r+.02);assert.equal(p.flight,-1)
 p.x=s.l-.02;assert.ok(crossFlight(p,s.l+.02));assert.equal(p.floor,0)
})

test('Fire station and school exteriors are deterministic and fieldbook tab 11 has valid SVG',()=>{
 for(const late of [false,true]){
  for(const fn of [firehouseExterior,schoolExterior]){
   const a=new Batch(),b=new Batch()
   fn(a,late);fn(b,late)
   for(const [name,values] of Object.entries(a.sets)){
    assert.deepEqual(values,b.sets[name])
    assert.ok(values.every(Number.isFinite))
   }
  }
 }
 assert.ok(files.length>=12)
 const svg=drawingFor(11)
 assert.ok(svg.startsWith('<svg')&&svg.includes('СВПЧ-6')&&svg.includes('Mittelschule'))
})
