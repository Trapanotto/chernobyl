import {riverArt} from './src/murals.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {homes,openingArea} from './src/arrivals.js'
import {hotel,fromHotel,plazaBlock,diningView,teaView,diningAction,keyView,facesKey,receptionView,hotelTVView,bedsideView,facesNightstand,riverPrintView,facesRiverPrint} from './src/polissya.js'
import {named,study,roomType} from './src/town-plans.js'
import {homeSpawn,homeBlocked,buildHome,crossFlight,receiverInView} from './src/homes.js'
import {cityBlocked,nearbyHouse} from './src/prypjat.js'
import {recordAt} from './src/fieldbook.js'

const b=named(hotel.id)
test('Street entrance, hotel envelope and interior gate use the same axes',()=>{
 const m=study(b)
 for(const k of ['x','z','a','w','d'])assert.ok(Math.abs(m.E[k]-hotel[k])<.001)
 const [x,z]=fromHotel(m.gate.x,m.gate.z)
 assert.ok(Math.hypot(x-b.entry.x,z-b.entry.z)<.02)
 assert.equal(nearbyHouse(b.entry.out),b)
 for(const era of [0,1,2])assert.ok(!cityBlocked(null,b.entry.out.x,b.entry.out.z,era))
 assert.ok(plazaBlock(...fromHotel(-8,71)))
 assert.ok(!plazaBlock(...fromHotel(-.73,87.47)))
})
test('Five guest floors have 80 individually numbered rooms with private side rooms',()=>{
 let keys=new Set()
 for(let f=1;f<=5;f++){
   const plan=study(b,f)
   const rooms=plan.rooms.filter(r=>r.k==='hotel')
   assert.equal(rooms.length,16)
   for(const c of rooms)keys.add(f*100+c.guest)
   for(const c of plan.rooms.filter(r=>r.k==='bath'||r.k==='study')){
     const parents=plan.doors.filter(e=>e.u===c.i||e.v===c.i)
     assert.equal(parents.length,1)
     const e=parents[0],room=plan.rooms[e.u===c.i?e.v:e.u]
     assert.equal(room.guest,c.guest)
     assert.equal(room.k,'hotel')
   }
   assert.equal(recordAt(homeSpawn(b,f,rooms[0]),plan),5)
 }
 assert.equal(keys.size,80)
 assert.ok(keys.has(414))
 assert.equal(study(b,6).rooms.some(c=>c.guest),false)
})
test('Terrace uses the same shaft as the technical storey, with safe arrival and sightline',()=>{
 assert.equal(b.n,8)
 const m=study(b,7),t=m.stairs
 assert.equal(roomType(m,m.axis,7),'terrace')
 assert.equal(t.l,study(b,6).stairs.l)
 assert.equal(t.r,study(b,6).stairs.r)
 const p={...homeSpawn(b,6),flight:1,x:t.r+.01,z:t.z}
 assert.ok(crossFlight(p,t.r-.05))
 assert.equal(p.floor,7)
 for(const era of [0,1,2]){
   const {barriers}=buildHome(b.key,7,era)
   assert.ok(!homeBlocked(barriers,p.x,p.z,[],p))
   assert.ok(!homeBlocked(barriers,22.43,m.axis.b-.443,[],p))
   assert.ok(homeBlocked(barriers,22.43,m.axis.b-.1,[],p))
 }
 p.flight=-1;p.x=t.l-.04
 assert.ok(crossFlight(p,t.l+.05))
 assert.equal(p.floor,6)
})
test('Hotel furnishings do not obstruct doors or introduce non-finite geometry',()=>{
 for(let f=0;f<8;f++){
   const p=study(b,f)
   for(const era of [0,1,2]){
     const {batch,barriers}=buildHome(b.key,f,era)
     for(const data of Object.values(batch.sets))assert.ok(data.every(Number.isFinite))
     for(const e of p.doors){
       const pos={x:e.x,z:e.z,floor:f}
       assert.ok(!homeBlocked(barriers,e.x,e.z,p.doors.map(()=>1),pos),'Door '+e.u+'/'+e.v+' on '+f)
     }
   }
 }
})
test('Polissja restaurant retains the same settings across visits and clears the tables in 2019',()=>{
 const c=study(b,0).rooms.find(c=>c.k==='cafe')
 function dishes(era){
  const sets=buildHome(b.key,0,era).batch.sets
  const result=[]
  for(const kind of ['plate','mug','ring']){
   const data=sets[kind]||[]
   for(let i=0;i<data.length;i+=20){
    const x=data[i+12],z=data[i+14]
    if(x>c.l+1&&x<c.r-1&&z>c.t&&z<c.b)result.push([kind,x,data[i+13],z])
   }
  }
  return result
 }
 const first=dishes(0)
 assert.equal(first.filter(([k,,y])=>k==='mug'&&Math.abs(y-.827)<.001).length,32)
 assert.deepEqual(dishes(1),first)
 assert.deepEqual(dishes(2),[])
 assert.deepEqual(dishes(0),first)
})
test('Reception close-up keeps the hotel desk and the approach accessible',()=>{
 const c=study(b,0).rooms.find(c=>c.k==='foyer')
 const p={...homeSpawn(b,0,c),...receptionView(c)}
 const key={...p,...keyView(c)}
 assert.ok(facesKey(key,c))
 assert.ok(!facesKey(p,c))
 assert.ok(!facesKey({...key,yaw:Math.PI},c))
 for(const era of [0,1,2]){
  const {barriers}=buildHome(b.key,0,era)
  assert.ok(!homeBlocked(barriers,key.x,key.z,[],key))
  for(let z=p.z;z<=c.z;z+=.1)assert.ok(!homeBlocked(barriers,p.x,z,[],p))
  assert.ok(homeBlocked(barriers,p.x,c.t+2.41,[],p))
 }
})

test('Every numbered Polissja address opens a distinct guest room in each era',()=>{
 for(let f=1;f<=5;f++){
  const m=study(b,f)
  for(const era of [0,1,2]){
   const {barriers}=buildHome(b.key,f,era),seen=new Set()
   for(let n=1;n<=16;n++){
    const slug='zimmer-'+(100*f+n)
    assert.deepEqual(openingArea(slug+(era===2?'-2019':'')),[false,3])
    assert.deepEqual(homes[slug],[2,f,'hotel',n])
    const c=m.rooms.find(c=>c.k==='hotel'&&c.guest===n)
    const p=homeSpawn(b,f,c)
    assert.ok(!homeBlocked(barriers,p.x,p.z,[],p),slug)
    seen.add(c)
   }
   assert.equal(seen.size,16)
  }
 }
 for(const invalid of [100,117,2010,601])assert.equal(homes['zimmer-'+invalid],undefined)
})

test('The receiver in room 414 is within reach from its own viewpoint in all eras',()=>{
 assert.deepEqual(homes.hotelfernseher,[2,4,'hotel',14])
 const c=study(b,4).rooms.find(c=>c.k==='hotel'&&c.guest===14)
 const p={...homeSpawn(b,4,c),...hotelTVView(c)}
 for(const era of [0,1,2]){
  const {barriers}=buildHome(b.key,4,era)
  assert.ok(!homeBlocked(barriers,p.x,p.z,[],p))
  assert.equal(receiverInView(p,barriers.receivers)?.room.guest,14)
 }
})

test('Room 414 has one framed river print in 1986 and an empty wall in 2019',()=>{
 const c=study(b,4).rooms.find(c=>c.guest===14)
 const [u,v,w,h,,,,layer]=riverArt()
 assert.ok(v>800/1024&&v+h<1&&u>0&&u+w<1)
 for(const era of [0,1,2]){
   const data=buildHome(b.key,4,era).batch.sets.sheet||[]
   let found=0
   for(let i=0;i<data.length;i+=20){
     if(data[i+3]!==53||data[i+15]!==layer||data[i+16]!==u||data[i+17]!==v)continue
     assert.ok(data[i+12]<c.r&&data[i+12]>c.r-.2)
     assert.ok(data[i+14]>c.t+1&&data[i+14]<c.b-1)
     found++
   }
   assert.equal(found,era===2?0:1)
 }
})

test('The river print can be examined from the aisle without triggering the TV',()=>{
 const c=study(b,4).rooms.find(c=>c.guest===14)
 const p={...homeSpawn(b,4,c),...riverPrintView(c)}
 assert.ok(facesRiverPrint(p,c))
 assert.ok(!facesRiverPrint({...p,yaw:p.yaw+Math.PI},c))
 assert.ok(!facesRiverPrint({...p,z:c.b+.1},c))
 for(const era of [0,1,2]){
  const {barriers}=buildHome(b.key,4,era)
  assert.ok(!homeBlocked(barriers,p.x,p.z,[],p))
  assert.ok(!receiverInView(p,barriers.receivers))
 }
})

test('Only looking down at the nightstand in 414 offers the reception shortcut',()=>{
 const room=study(b,4).rooms.find(c=>c.guest===14)
 const view=bedsideView(room)
 assert.ok(facesNightstand(view,room))
 for(const p of [hotelTVView(room),riverPrintView(room),{...view,pitch:0},{...view,yaw:0},{...view,z:view.z-2}]){
   assert.equal(facesNightstand(p,room),false)
 }
})

test('Samovar and aisle views stay accessible across dates and screen sizes',()=>{
 const c=study(b,0).rooms.find(c=>c.k==='cafe'),p=homeSpawn(b,0,c)
 for(const era of [0,1,2]){
  const {barriers,batch}=buildHome(b.key,0,era)
  assert.equal((batch.sets.urn||[]).length,era===2?0:20)
  for(const aspect of [.56,1.75]){
   const tea=teaView(c,aspect),aisle=diningView(c)
   for(const view of [tea,aisle])assert.ok(!homeBlocked(barriers,view.x,view.z,[],p))
   assert.equal(diningAction(tea,c),'toDining')
   assert.equal(diningAction(aisle,c),'toTea')
   assert.equal(diningAction({...tea,yaw:Math.PI},c),undefined)
  }
 }
})
