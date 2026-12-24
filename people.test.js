import test from 'node:test'
import assert from 'node:assert/strict'
import {buildSite} from './src/site.js'
import {buildHome,homeBlocked} from './src/homes.js'
import {blocks,inhabitants,evacuation,trails,cityBlocked} from './src/prypjat.js'
import {onDuty} from './src/staff.js'
import {guests} from './src/guests.js'
import {live,heard} from './src/crowd.js'
import {Batch} from './src/geometry.js'
import {rot} from './src/math.js'
import {stackingChair} from './src/furniture.js'

const finite=sets=>{let n=0;for(const {data,size} of sets.values()){for(let i=0;i<size;i++)assert.ok(Number.isFinite(data[i]));n+=size}return n}
const body=[[0,0],[.28,0],[-.28,0],[0,.28],[0,-.28]]
test('A chair remembers where one sits and which way one looks',()=>{
 const b=new Batch();b.group(3,0,4,rot(Math.PI/2),()=>stackingChair(b,[1,1,1,0,1,0,1,0]))
 assert.equal(b.seats.length,1);const {x,y,z,yaw}=b.seats[0]
 assert.deepEqual([x,y,z].map(v=>+v.toFixed(6)),[3,0,4]);assert.ok(Math.abs(Math.sin(yaw)+1)<1e-9)
})
test('The day shift stands clear of machines and stays finite while it moves',()=>{
 const {barriers}=buildSite(0),free=(x,z)=>body.every(([u,v])=>!barriers.blocked({x:-320,z:-421},x+u,z+v)),shift=onDuty('yard',free)
 assert.ok(shift.walkers.length>20&&shift.still.length>20)
 for(const q of shift.still)assert.ok(free(q.x,q.z),q.x+', '+q.z)
 for(let i=0;i<120;i++){const {sets}=live(shift,[44,13.65,94],1/30,i/30,{range:90});if(i%40===0)assert.ok(finite(sets)>0)}
})
test('Guests sit on chairs or stand in the clear, in every kind of building',()=>{
 const kinds=new Set()
 for(const [key,b] of blocks.entries()){
  if(!b.entry||kinds.has(b.type+b.n)||kinds.size>24)continue
  kinds.add(b.type+b.n);const {barriers:r}=buildHome(key,0,0),closed=r.plan.doors.map(()=>0),free=(x,z)=>!homeBlocked(r,x,z,closed),g=guests({seats:r.seats,rooms:r.plan.rooms,seed:b.id},free)
  for(const q of g.still){if(q.mode==='stand')assert.ok(free(q.x,q.z),b.title);else assert.ok(r.seats.some(c=>c.x===q.x&&c.z===q.z))}
  finite(live(g,[b.entry.x,1.6,b.entry.z],1/30,1,{range:34}).sets)
 }
})
test('Voices and engines come from the people and cars nearby',()=>{
 const town=inhabitants(),eye=[50,1.65,60];live(town,eye,1/30,0,{range:150})
 const {voices,cars,steps}=heard(town,eye);assert.ok(voices.length&&voices.length<=4&&cars.length<=3&&steps.length<=2)
 for(const q of [...voices,...cars])assert.ok(Math.hypot(q.x-50,q.z-60)<70)
})
test('The buses of 27 April leave each other and the houses room, and nobody stands inside one',()=>{
 const {parked,luggage,blocked,town}=evacuation(),buses=parked.filter(q=>q.kind==='bus')
 assert.ok(buses.length>60&&luggage.length>100&&town.still.length>300)
 for(const [i,q] of buses.entries()){
  assert.ok(!cityBlocked(null,q.x,q.z),q.x+', '+q.z)
  for(const r of buses.slice(i+1))assert.ok(Math.hypot(q.x-r.x,q.z-r.z)>3,q.x+', '+q.z)
 }
 for(const q of town.still)if(q.mode==='stand')assert.ok(!blocked(q.x,q.z)&&!cityBlocked(null,q.x,q.z),q.x+', '+q.z)
 for(let i=0;i<60;i++){const {sets}=live(town,[112,1.65,30],1/30,i/30,{range:120});if(i%30===0)assert.ok(finite(sets)>0)}
})
test('Beaten paths stay finite, narrow and clear of the houses',()=>{
 const {spots,ways}=trails();assert.ok(spots.length>200&&ways.length>10)
 for(const q of spots){assert.ok(q.every(Number.isFinite));assert.ok(q[4]>0&&q[4]<6&&q[5]>0&&q[5]<=1.2)}
 for(const line of ways)for(const [x,z] of line)assert.ok(!cityBlocked(null,x,z),x+', '+z)
})
