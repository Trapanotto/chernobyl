import test from 'node:test'
import assert from 'node:assert/strict'
import {levels,visit,accessible,roomAt,count,liftRoute} from './src/blueprints.js'
import {buildBlock,blockWall,leaves,passage} from './src/block.js'
import {buildCity,cityBlocked,places,triangulate,cityGround} from './src/prypjat.js'
import {advance,spawn,nearest} from './src/walk.js'
import {water,buildings} from './src/city-data.js'
import {readFileSync} from 'node:fs'
import {radiance,panorama} from './src/sky.js'
function valid(batch){
 for(const a of [batch.sets,...(batch.rooms?.values()??[])].flatMap(Object.values)){
  assert.equal(a.length%20,0)
  assert.ok(a.every(Number.isFinite))
 }
}
// Flood the navigable surface in quarter-metre steps, including prop footprints.
function connected(f,data){
 const size=460,pass=new Uint8Array(size*size)
 const at=(x,z)=>Math.round((x+37)*4)+size*Math.round((z+46)*4)
 const span=(x,z,u,v,t)=>{
   const a=Math.ceil((Math.min(x,u)-t+37)*4),b=Math.floor((Math.max(x,u)+t+37)*4)
   for(let j=Math.ceil((Math.min(z,v)-t+46)*4);j<=Math.floor((Math.max(z,v)+t+46)*4);j++)pass.fill(1,j*size+a,j*size+b+1)
 }
 for(const a of data.walls)span(...a,.31)
 for(const a of data.obstacles)span(...a,.19)
 const todo=[at(f.cells[0].x,f.cells[0].z)]
 pass[todo[0]]=2
 for(let i=0;i<todo.length;i++){
  const k=todo[i]
  for(const q of [k-1,k+1,k-size,k+size]){
   if(pass[q]===0){pass[q]=2;todo.push(q)}
  }
 }
 assert.notEqual(pass[0],2,'escaped perimeter')
 return f.cells.filter(c=>accessible(c)&&pass[at(c.x,c.z)]!==2).map(c=>[c.id,c.name,c.x,c.z])
}
for(const [i,f] of levels.entries())test('Drawing '+f.h+' m, rooms and walkable connections',()=>{
 const data=buildBlock(i,0)
 valid(data.batch)
 const open=f.openings.map(()=>1)
 for(const c of f.cells){
   for(const a of f.cells)assert.ok(c===a||a.l>=c.r||a.r<=c.l||a.b<=c.t||a.t>=c.b,'overlap '+c.id)
   if(!accessible(c))continue
   const spawn=visit(i,c.idx)
   assert.equal(roomAt(spawn),c)
   assert.ok(!blockWall(data.barriers,spawn.x,spawn.z,[]),c.id+' direct entrance')
   assert.ok(!blockWall(data.barriers,c.x,c.z,open),c.id)
 }
 assert.deepEqual(connected(f,data.barriers),[])
 for(const e of f.openings){
   assert.ok(!blockWall(data.barriers,e.x,e.z,open),'door '+e.x+','+e.z)
   if(!e.free)assert.ok(blockWall(data.barriers,e.x,e.z,[]))
 }
 for(let era=1;era<=2;era++){
  const v=buildBlock(i,era)
  valid(v.batch);valid(leaves(f,open,era))
  assert.deepEqual(v.barriers.obstacles,data.barriers.obstacles)
 }
})
test('Plan totals exclude shafts and links to the separate hall',()=>{
 assert.equal(count,462)
 assert.equal(levels.filter(f=>f.cells[0].x>0).length,5)
 assert.equal(levels.filter(f=>f.cells[0].x<0).flatMap(f=>f.cells.filter(accessible)).length,381)
})
test('Door interaction and continuous movement work beyond the first rooms',()=>{
 const plan=3,f=levels[plan],data=buildBlock(plan,0).barriers
 const index=f.openings.findLastIndex(e=>!e.free)
 assert.ok(index>20)
 const e=f.openings[index],open=f.openings.map(e=>+e.free)
 const {x,z,a}=e,dx=Math.sin(a),dz=Math.cos(a)
 const p={...spawn(),x:x-1.17*dx,z:z-1.17*dz,y:0,yaw:Math.PI-a,plan}
 const walk=()=>{for(let j=0;j<31;j++)advance(p,new Set(['KeyW']),.02,data,open,0,()=>{})}
 const distance=()=>(p.x-x)*dx+(p.z-z)*dz
 assert.equal(nearest(p),index)
 walk()
 assert.ok(distance()<0)
 open[index]=1
 walk()
 assert.ok(distance()>.55)
})
test('City polygons, free spawns, 3 epochs',()=>{
 assert.equal(places.length,18)
 assert.ok(cityGround(-16.44+2*Math.sin(.563),-266.06+2*Math.cos(.563))>.5)
 for(const a of places)for(let i=0;i<3;i++)for(let j=0;j<7;j++)
  assert.ok(!cityBlocked(null,a.x+j*Math.sin(a.yaw),a.z-j*Math.cos(a.yaw),i),a.name)
 for(const p of [...water,...buildings.map(b=>b[3])])assert.ok(triangulate(p).length)
 for(let i=0;i<3;i++)valid(buildCity(i).batch)
})
test('HDR panorama decodes with physical highlight range',()=>{
 const {pixels,w,h}=radiance(readFileSync('assets/'+panorama))
 assert.equal(w,2*h)
 assert.ok(pixels.every(Number.isFinite))
 assert.ok(pixels.some(v=>v>8))
})

test('Block 4 cells preserve wall, jump and sliding door thresholds on either side of a grid line',()=>{
 const data={walls:[[4,-4,-4,-4]],obstacles:[[-5,3,-4,4,1]],openings:[
   {x:0,z:0,free:true},{x:-1,z:0,a:0},{x:1,z:0,a:1}
 ]}
 const open=[0,.84,-.85]
 assert.ok(blockWall(data,-4.31,-4.31,open))
 assert.ok(!blockWall(data,-4.311,-4.31,open))
 assert.ok(blockWall(data,-3.82,4.18,open,.349))
 assert.ok(!blockWall(data,-3.82,4.18,open,.35))
 assert.ok(!blockWall(data,-3.81,4.18,open))
 assert.ok(blockWall(data,-1.93,-.21,open))
 assert.ok(!blockWall(data,1.21,.93,open))
 open[1]=.85
 open[2]=-.84
 assert.ok(!blockWall(data,-1.93,-.21,open))
 assert.ok(blockWall(data,1.21,.93,open))
 assert.ok(!blockWall(data,0,0,open))
 assert.equal(passage(data,{x:0,z:0}),1)
 assert.equal(passage(data,{x:.01,z:0}),2)
 assert.equal(passage(data,{x:1,z:2.4}),-1)
 assert.equal(passage(data,{x:1,z:2.399}),2)
})

test('Every walkable Block 4 room has a shortest door route to its own lift',()=>{
 let total=0
 for(const f of levels){
   const lift=f.cells.find(c=>c.kind==='l')
   const distance=new Map([[lift.idx,0]])
   for(const [i,n] of distance){
     for(const e of f.openings){
       if(i!==e.u&&i!==e.v)continue
       const j=i===e.u?e.v:e.u
       if(!distance.has(j))distance.set(j,n+1)
     }
   }
   assert.equal(liftRoute(f,null),null)
   for(const c of f.cells){
     const route=liftRoute(f,c)
     if(!accessible(c)){assert.equal(route,null);continue}
     assert.equal(route.end,lift)
     assert.equal(route.doors.length,distance.get(c.idx))
     let i=c.idx
     for(const e of route.doors){
       assert.ok(f.openings.includes(e)&&(e.u===i||e.v===i))
       i=e.u===i?e.v:e.u
     }
     assert.equal(i,lift.idx)
     total++
   }
 }
 assert.equal(total,count)
})
