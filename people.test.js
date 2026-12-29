import test from 'node:test'
import assert from 'node:assert/strict'
import {buildSite} from './src/site.js'
import {buildHome,homeBlocked} from './src/homes.js'
import {blocks,inhabitants,evacuation,trails,cityBlocked,cityDestinationBlocked} from './src/prypjat.js'
import {onDuty} from './src/staff.js'
import {height} from './src/walk.js'
import {guests} from './src/guests.js'
import {roads} from './src/city-data.js'
import {live,heard,trafficOnly} from './src/crowd.js'
import {Batch} from './src/geometry.js'
import {rot} from './src/math.js'
import {readFileSync,existsSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {cast,castFile,castLayers,layerFile,unpack,stance,BONES} from './src/cast.js'
import {person,figure,sleeper,swimmer} from './src/people.js'
import {worker,fireman} from './src/staff.js'
import {stackingChair} from './src/furniture.js'

// The walk itself shows nobody. The figures are kept in order all the same.
const shownInWalk=cast.shown
// The shapes that the page would download.
Object.assign(cast,unpack(new Uint8Array(gunzipSync(readFileSync('assets/'+castFile)))),{ready:true,shown:true})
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
test('The hall crew stands on the reactor lid, not in it',()=>{
 const crew=onDuty('route',()=>true),all=crew.still.filter(q=>q.z<24)
 live(crew,[0,1.7,0],.016,1)
 assert.ok(crew.still.some(q=>Math.hypot(q.x,q.z-1)<7.4))
 for(const q of all){const y=height({x:q.x,z:q.z,y:0},0);assert.equal(q.h,y);assert.equal(crew.groundAt(q.x,q.z),y)}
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
test('Skipping hidden people preserves traffic, shared routes and pigeons',()=>{
 const town=inhabitants(),fast=trafficOnly(roads,town.groundAt)
 assert.deepEqual(fast.cars,town.cars)
 assert.deepEqual(fast.flocks,town.flocks)
 const groups=plan=>plan.cars.map(c=>plan.cars.findIndex(other=>other.route===c.route))
 assert.deepEqual(groups(fast),groups(town))
 assert.equal(fast.walkers.length+fast.still.length,0)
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
  assert.equal(cityDestinationBlocked(q.x,q.z,1,true),true)
  assert.equal(cityDestinationBlocked(q.x,q.z,1,false),false)
  assert.equal(cityDestinationBlocked(q.x,q.z,0,true),false)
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
/** Lowest and highest point of everything a person wears, as the graphics card would place it. */
function extent(p,pose,at=[0,0,0],lod=0){
 const i16=new Int16Array(cast.vertices),u8=new Uint8Array(cast.vertices);let low=9,high=-9,wide=0
 figure((name,m,o,c)=>{
  if(name[0]!=='@')return
  const {first,lods}=cast.pieces[name.slice(1,-1)],[start,count]=lods[lod],row=m[0][0];assert.equal(c[4],56);assert.ok(c.every(Number.isFinite),name)
  for(let k=start;k<start+count;k+=3){const v=first+cast.index[k],q=[0,1,2].map(j=>i16[v*12+j]/4000),P=[0,0,0];for(let b=0;b<4;b++){const w=u8[v*24+20+b]/255,t=(row*BONES+u8[v*24+16+b])*12;if(w)for(let r=0;r<3;r++)P[r]+=w*(stance[t+r*4]*q[0]+stance[t+r*4+1]*q[1]+stance[t+r*4+2]*q[2]+stance[t+r*4+3])}
   assert.ok(P.every(Number.isFinite));low=Math.min(low,P[1]);high=Math.max(high,P[1]);wide=Math.max(wide,Math.hypot(P[0],P[2]))}
 },p,at,0,pose,lod);return {low,high,wide}
}
const kinds=['man','woman','gran','girl','boy']
test('The shapes of the people are whole: weights add up, triangles stay in their piece',()=>{
 const u8=new Uint8Array(cast.vertices),n=u8.length/24
 for(let i=0;i<n;i++){assert.equal(u8[i*24+20]+u8[i*24+21]+u8[i*24+22]+u8[i*24+23],255);for(let k=0;k<4;k++)assert.ok(u8[i*24+16+k]<BONES)}
 for(const [name,p] of Object.entries(cast.pieces)){assert.ok(p.layer<castLayers);for(const [start,count] of p.lods){assert.ok(count>0&&count%3===0,name);for(let k=start;k<start+count;k++)assert.ok(p.first+cast.index[k]<n,name)}}
 for(let i=0;i<castLayers;i++)assert.ok(existsSync('assets/'+layerFile(i)))
 for(const [kind,b] of Object.entries(cast.bodies)){assert.ok(kinds.includes(kind));for(const [dress,parts] of Object.entries(b.outfits))for(const part of parts)assert.ok(cast.pieces[kind+part],kind+' '+dress+' '+part);for(const h of b.hair)assert.ok(cast.pieces[kind+'Hair_'+h],kind+h)}
})
test('Whoever stands or walks has the soles on the ground and the height of a human',()=>{
 for(const kind of kinds)for(let i=0;i<5;i++){
  const p=person(.07+i*.19,kind),tall=p.size*1.72
  for(const lod of [0,1,2]){const {low,high}=extent(p,{time:i},[0,0,0],lod);assert.ok(Math.abs(low)<.03,kind+lod+' '+low);assert.ok(high>tall*.97&&high<tall+.12,kind+' '+high+' '+tall)}
  for(let f=0;f<6;f++){const {low}=extent(p,{walk:f,swing:.4,time:f},[0,0,0],1);assert.ok(Math.abs(low)<.05,kind+' walking '+low)}
 }
 for(const p of [worker(.1),worker(.3,'blue'),fireman(.6)])assert.ok(Math.abs(extent(p,{act:'work',time:2}).low)<.03)
})
test('On a bench nobody sinks into the ground, and every occupation of the hands stays near the body',()=>{
 for(const kind of kinds)for(const act of ['lap','clasp','fold','eat','drink','write','read','chin','rest']){const {low,high,wide}=extent(person(.4,kind),{sit:true,height:.46,act,time:3},[0,0,0],1);assert.ok(low>-.035,kind+' '+act+' '+low);assert.ok(high>.85&&high<1.55,kind+' '+high);assert.ok(wide<1.05,kind+' '+wide)}
 for(const act of ['hip','back','pocket','board','work','fold'])assert.ok(extent(person(.3,'man'),{act,time:3},[0,0,0],1).wide<.95,act)
})
test('Asleep one keeps the eyes shut, in the water one wears a cap',()=>{
 const worn=(fn,p,...a)=>{const names=[];fn(n=>names.push(n),p,...a);return names.join()}
 const s=worn(sleeper,person(.2,'woman'),[0,0,0],0);assert.match(s,/Asleep/);assert.doesNotMatch(s,/Eyes|Shoes/)
 const w={...person(.2,'man'),trunks:[.1,.1,.3,0,55,.8,0,0],cap:[1,1,1,0,55,.8,0,0],spray:[1,1,1,0,3,.3,0,0]};assert.match(worn(swimmer,w,[0,0,0],0,{time:1}),/Swimwear.*Calotte/)
})
test('School clothes and hairstyles exist for whoever wears them',()=>{
 let aprons=0,scarves=0;const missing=[]
 for(const kind of kinds)for(let i=0;i<120;i++){const p=person((i*.0137+.003)%1,kind),used=new Set();figure(name=>{if(name[0]==='@')used.add(name.slice(1,-1))},p,[0,0,0],0,{},0)
  if(p.apron){aprons++;assert.ok(used.has('girlApron'))}if(p.scarf){scarves++;assert.ok(used.has(kind+'Scarf'))}
  if(p.kind==='girl'&&used.has('girlHair_Plaits'))assert.ok(used.has('girlBows'))
  if(p.style!=='manScarf'&&![...used].some(n=>n.includes('Hair_')))missing.push(kind+i)}
 assert.deepEqual(missing,[]);assert.ok(aprons>20&&scarves>40)
})
test('The walk shows nobody: cars and pigeons stay, voices and steps are silent',()=>{
 assert.equal(shownInWalk,false);cast.shown=false
 try{for(const town of [inhabitants(),evacuation().town]){const {sets}=live(town,[62,1.65,-30],1/30,1,{range:150}),{voices,steps}=heard(town,[62,1.65,-30])
  for(const [name,{size}] of sets)if(size)assert.ok(!name.includes('@'),name);assert.ok([...sets].some(([name,{size}])=>name.includes('bird')&&size));assert.equal(voices.length+steps.length,0)}}finally{cast.shown=true}
})

test('Nearby engines keep stable ties, strict range and evacuation priority',()=>{
 const eye=[0,1.6,0],cars=[69,70,45,3,-3,12,4,-4].map(x=>({x,z:0,kind:'cars'}))
 const town={cars,still:[],walkers:[]}
 const pick=()=>heard(town,eye).cars.map(c=>c.x)
 assert.deepEqual(pick(),[3,-3,4])
 town.idling=[cars[1],cars[0],{x:null,z:0}]
 assert.deepEqual(pick(),[69])
 town.dark=true
 assert.deepEqual(pick(),[])
})

test('Indexed evacuation obstacles agree with a full scan near every parked vehicle',()=>{
 const {parked,blocked}=evacuation()
 function reference(x,z){
   return parked.some(q=>{
     const u=x-q.x,v=z-q.z,c=Math.cos(q.a),s=Math.sin(q.a)
     return Math.abs(u*c-v*s)<q.l+.2&&Math.abs(u*s+v*c)<1.52
   })
 }
 for(const q of parked){
   for(let i=-9;i<=9;i+=1.5)for(let j=-9;j<=9;j+=1.5){
     const x=q.x+i,z=q.z+j
     assert.equal(blocked(x,z),reference(x,z))
   }
 }
})
