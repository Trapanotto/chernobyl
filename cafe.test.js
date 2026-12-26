import test from 'node:test'
import assert from 'node:assert/strict'
import {cafe,riverPort,cafePier,cafeViews,cafeExterior,fromPier,onCafePierDeck,inCafePier,inCafeArea} from './src/cafe.js'
import {named,study,featured} from './src/town-plans.js'
import {homeSpawn,homeBlocked,buildHome,crossFlight} from './src/homes.js'
import {cityBlocked,cityGround,nearbyHouse,places} from './src/prypjat.js'
import {recordAt,files,drawingFor} from './src/fieldbook.js'
import {buildWorld} from './src/world.js'
import {Batch} from './src/geometry.js'

const cafeB=named(cafe.id)
const portB=named(riverPort.id)

test('Cafe Prypjat and river landing preserve building heights and featured indices',()=>{
 assert.equal(cafeB.n,2)
 assert.equal(portB.n,1)
 assert.equal(featured[5],cafe.id)
 assert.equal(featured[13],riverPort.id)
 assert.equal(portB.kind,'station')
 assert.equal(nearbyHouse(cafeB.entry.out),cafeB)
 assert.equal(nearbyHouse(portB.entry.out),portB)
 assert.ok(inCafeArea(625,-235))
})

test('Landing pier is walkable over the river, elevated and guarded by rails',()=>{
 for(const era of [0,1,2]){
  assert.ok(!cityBlocked(null,places[8].x,places[8].z,era))
  for(const [name,p] of Object.entries(cafeViews)){
   assert.ok(!cityBlocked(null,p.x,p.z,era),'Blocked view '+name+' era '+era)
  }
  // Walk all the way from shore abutment to the far end over water.
  for(let v=cafePier.start-.5;v>=cafePier.end+1;v-=1.5){
   const [x,z]=fromPier(0,v)
   assert.ok(inCafePier(x,z))
   assert.ok(onCafePierDeck(x,z))
   assert.ok(!cityBlocked(null,x,z,era),'Pier blocked at v='+v+' era '+era)
   assert.equal(cityGround(x,z),cafePier.deckY)
  }
  // Guardrails at both sides and far end block falling into the water.
  const [lx,lz]=fromPier(-cafePier.halfW+.1,-14)
  const [rx,rz]=fromPier(cafePier.halfW-.1,-14)
  const [ex,ez]=fromPier(0,cafePier.end+.1)
  assert.ok(cityBlocked(null,lx,lz,era),'Left rail open')
  assert.ok(cityBlocked(null,rx,rz,era),'Right rail open')
  assert.ok(cityBlocked(null,ex,ez,era),'End rail open')
 }
})

test('Cafe Prypjat floors, stairs, furnishings and obstacles stay valid across eras',()=>{
 for(const f of [0,1]){
  const m=study(cafeB,f)
  assert.equal(m.discarded,0)
  assert.ok(m.stairs&&m.stairs.w>4)
  assert.ok(m.rooms.some(c=>c.k==='cafe'))
  const base=buildHome(cafeB.key,f,0).barriers.obstacles
  for(const era of [0,1,2]){
   const {batch,barriers}=buildHome(cafeB.key,f,era)
   assert.deepEqual(barriers.obstacles,base)
   for(const a of Object.values(batch.sets))assert.ok(a.every(Number.isFinite))
   for(const c of m.rooms){
    const p=homeSpawn(cafeB,f,c)
    assert.equal(recordAt(p,m),4)
    assert.ok(!homeBlocked(barriers,p.x,p.z,[],p),'Blocked cafe spawn '+c.k+' f='+f+' era '+era)
   }
   for(const e of m.doors)assert.ok(!homeBlocked(barriers,e.x,e.z,m.doors.map(()=>1)),'Blocked cafe door f='+f+' era '+era)
  }
 }
 // Stairway between EG and 1. OG.
 const m0=study(cafeB,0),s=m0.stairs,p={...homeSpawn(cafeB,0,s.room),x:s.l+.02,z:s.z}
 crossFlight(p,s.l-.02);assert.equal(p.flight,1)
 p.x=s.r+.02;assert.ok(crossFlight(p,s.r-.02));assert.equal(p.floor,1)
 p.x=s.r-.02;crossFlight(p,s.r+.02);assert.equal(p.flight,-1)
 p.x=s.l-.02;assert.ok(crossFlight(p,s.l+.02));assert.equal(p.floor,0)

 // River port pavilion.
 const pm=study(portB,0)
 assert.equal(pm.discarded,0)
 const pBase=buildHome(portB.key,0,0).barriers.obstacles
 for(const era of [0,1,2]){
  const {batch,barriers}=buildHome(portB.key,0,era)
  assert.deepEqual(barriers.obstacles,pBase)
  for(const a of Object.values(batch.sets))assert.ok(a.every(Number.isFinite))
 }
})

test('Cafe exterior geometry is finite and deterministic',()=>{
 for(const late of [false,true]){
  const a=new Batch(),b=new Batch()
  cafeExterior(a,late);cafeExterior(b,late)
  for(const [name,values] of Object.entries(a.sets)){
   assert.deepEqual(values,b.sets[name])
   assert.ok(values.every(Number.isFinite))
  }
 }
})

test('Power plant and cafe source notes include valid SVG drawings and ruined hall stays finite',()=>{
 assert.equal(files.length,10)
 for(const idx of [4,8,9]){
  const svg=drawingFor(idx)
  assert.ok(svg.startsWith('<svg')&&svg.endsWith('</svg>'),'Missing SVG for tab '+idx)
 }
 for(const era of [0,1,2]){
  const {batch}=buildWorld(era)
  for(const a of Object.values(batch.sets))assert.ok(a.every(Number.isFinite))
 }
})
