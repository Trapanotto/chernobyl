import test from 'node:test'
import assert from 'node:assert/strict'
import {Batch,meshes} from './src/geometry.js'
import {parkMeshes} from './src/park-meshes.js'
import {rides,rideOutlines,wheel,cabin,canopy,track,cars,seatAt,toPark,localPark,promenade,parkViews} from './src/park.js'
import {cityBlocked,cityGround,triangulate} from './src/prypjat.js'
import {amusementPark} from './src/park-rides.js'

test('Park map and scene use the same axes and metre grid',()=>{
 for(const m of [...rides,canopy]){
   const [x,z]=toPark(m,3.14,-1.162)
   const [u,v]=localPark(m,x,z)
   assert.ok(Math.abs(u-3.14)<1e-10&&Math.abs(v+1.162)<1e-10)
 }
 assert.equal(triangulate(promenade).length,promenade.length/2-2)
 const outline=rideOutlines[rides.indexOf(track)]
 const edge=i=>Math.hypot(outline[i]-outline[i+2],outline[i+1]-outline[i+3])
 assert.ok(Math.abs(edge(0)-8.7)<.01&&Math.abs(edge(2)-24.15)<.01)
 assert.ok(canopy.w>track.w&&canopy.d>track.d)
})

test('All swept surfaces have finite unit normals and fit the visibility bounds',()=>{
 const shapes={}
 parkMeshes(shapes)
 for(const [name,data] of Object.entries(shapes)){
   assert.ok(data.length>0&&data.length%33===0,name)
   for(let i=0;i<data.length;i+=11){
     const v=data.slice(i,i+11)
     assert.ok(v.every(Number.isFinite),name)
     assert.ok(v.slice(0,3).every(a=>Math.abs(a)<=.501),name)
     assert.ok(Math.abs(Math.hypot(...v.slice(3,6))-1)<.001,name)
   }
 }
})

test('Twenty cabins reach 26 m with a missing shade in 2019, twelve cars are retained',()=>{
 const geo=meshes()
 for(const late of [false,true]){
   const b=new Batch()
   amusementPark(b,late)
   const groups=b.sets
   for(const [name,data] of Object.entries(groups)){
     assert.ok(geo[name]&&data.every(Number.isFinite),name)
   }
   assert.equal(groups.cabSkirt.length/40,20)
   assert.equal(groups.cabShade.length/20,late?19:20)
   assert.equal(groups.coach.length/20,12)
   assert.equal(groups.tyre.length/20,12)
   const heights=groups.cabShade.filter((_,i)=>i%20===13)
   assert.ok(Math.abs(Math.max(...heights)+.546/2-26)<.002)
 }
 const [x,y]=cabin(0)
 assert.equal(x,0)
 assert.ok(Math.abs(y-1.9-cityGround(...toPark(wheel,0,2)))<.02)
})

test('The park walk, stairs and all three track entrances remain clear in each era',()=>{
 for(const era of [0,1,2]){
   for(const [name,p] of Object.entries(parkViews))assert.equal(cityBlocked(null,p.x,p.z,era),false,name)
   function walk(m,x,z,u,v){
     const n=Math.ceil(Math.hypot(x-u,z-v)*10)
     for(let i=0;i<=n;i++)assert.equal(cityBlocked(null,...toPark(m,x+(u-x)*i/n,z+(v-z)*i/n),era),false,m.id+' '+i)
   }
   walk(wheel,0,10,0,1.7)
   walk(track,0,14,0,-11.84)
   for(const j of [-1,1])walk(track,j*5.8,.7,j*3.8,.7)
 }
 assert.equal(seatAt(parkViews.gondel).kind,'gondola')
 assert.equal(seatAt({...parkViews.gondel,yaw:Math.PI-wheel.a}),null)
 assert.equal(seatAt(parkViews.lenkrad).kind,'dodgem')
 assert.equal(seatAt(parkViews.autodrom),null)
 assert.equal(seatAt({...parkViews.lenkrad,city:false}),null)
})

test('A continuous walk from the entrance reaches a seat in every bumper car',()=>{
 const seen=new Set(),reached=new Set(),queue=[[0,56]]
 for(let i=0;i<queue.length;i++){
   const [u,v]=queue[i],key=u+128*v
   if(seen.has(key)||Math.abs(u)>21||Math.abs(v)>60)continue
   seen.add(key)
   const [x,z]=toPark(track,u/5,v/5)
   if(cityBlocked(null,x,z,2))continue
   for(const car of cars){
     if(reached.has(car.i)||Math.hypot(car.x-u/5,car.z-v/5)>1.61)continue
     const [cx,cz]=toPark(track,car.x,car.z)
     const seat=seatAt({x,z,yaw:Math.atan2(cx-x,z-cz),city:true})
     if(seat&&Math.abs(seat.yaw+track.a+car.a)<.0001)reached.add(car.i)
   }
   queue.push([u+1,v],[u-1,v],[u,v+1],[u,v-1])
 }
 assert.equal(reached.size,12)
 for(const car of cars)assert.equal(cityBlocked(null,...toPark(track,car.x,car.z)),true)
})

test('The shared 1986 park scene blocks the same equipment on both dates',()=>{
 for(const [u,v] of [[-15.5,14.5],[-11.4,9.2],[10.9,14.2],[2.6,8.2]]){
   const [x,z]=toPark(wheel,u,v)
   assert.deepEqual([0,1,2].map(era=>cityBlocked(null,x,z,era)),[true,true,false])
 }
})
