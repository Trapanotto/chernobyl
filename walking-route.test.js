import assert from 'node:assert/strict'
import test from 'node:test'
import {createWalkingRoute,walkingPath} from './src/walking-route.js'
import {cityDestinationBlocked,places} from './src/prypjat.js'

function finish(search){
 let result
 do{result=search.next()}while(!result.done)
 return result.value
}
function verify(a,points,blocked){
 for(const b of points){
   // Independently probe at the maximum stride of the walking simulation.
   const steps=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.055)
   for(let i=1;i<=steps;i++){
     const x=a.x+(b.x-a.x)*i/steps,z=a.z+(b.z-a.z)*i/steps
     assert.ok(!blocked(x,z),'Obstructed segment at '+x+', '+z)
   }
   a=b
 }
}

test('Walking directions from the central square reach all 17 other landmarks in each era',()=>{
 for(const era of [0,1,2]){
   const blocked=(x,z)=>cityDestinationBlocked(x,z,era,true)
   for(const goal of places.slice(1)){
     const path=finish(walkingPath(places[0],goal,blocked))
     assert.ok(path,goal.name)
     assert.deepEqual(path.at(-1),{x:goal.x,z:goal.z})
     verify(places[0],path,blocked)
   }
 }
})

test('Street navigation yields, reroutes, cancels and never restores an obsolete goal',()=>{
 const blocked=(x,z,era,day)=>era===1&&day&&x>=5&&x<=17&&Math.abs(z)<12
 let t=0
 const walk=createWalkingRoute(blocked,()=>t+=1)
 const p={city:true,x:0,z:0,waypoint:{x:100,z:0}}
 assert.equal(walk.update(p,0,true),null)
 assert.ok(walk.searching)
 p.waypoint={x:30,z:0}
 function ready(){
   let path
   for(let i=0;i<500&&!path;i++)path=walk.update(p,1,true)
   assert.ok(path)
   verify(p,path.points,(x,z)=>blocked(x,z,1,true))
   return path
 }
 const first=ready()
 assert.ok(first.metres>30)
 assert.deepEqual(first.points.at(-1),p.waypoint)
 assert.equal(walk.current(p,1,false),null)
 assert.equal(walk.current(p,2,true),null)
 Object.assign(p,{x:0,z:24})
 assert.equal(walk.update(p,1,true),null)
 assert.notEqual(ready(),first)
 p.fly=true
 assert.equal(walk.update(p,1,true),null)
 p.fly=false
 assert.equal(walk.update(p,1,false),null)
 assert.ok(walk.searching)
 p.waypoint=null
 assert.equal(walk.update(p,1,false),null)
 assert.ok(!walk.searching)
})

test('An obstructed destination falls back to bearing without retrying every frame',()=>{
 let checks=0
 const walk=createWalkingRoute(()=>{checks++;return true})
 const p={city:true,x:0,z:0,waypoint:{x:10,z:0}}
 for(let n=0;n<100;n++)assert.equal(walk.update(p,0,true),null)
 assert.equal(checks,1)
 assert.equal(walk.searching,false)
})

test('Reaching a turn advances the waypoint even after a final short step',()=>{
 const blocked=(x,z)=>x>6&&x<22&&Math.abs(z)<9
 const walk=createWalkingRoute(blocked,()=>0)
 const p={city:true,x:0,z:0,waypoint:{x:36,z:0}}
 for(let n=0;n<500;n++){
   const path=walk.update(p,0,true)
   if(!path){assert.ok(walk.searching);continue}
   if(path.metres<.5)return
   const next=path.points[0],dx=next.x-p.x,dz=next.z-p.z
   const len=Math.hypot(dx,dz)
   assert.ok(len>0)
   const stride=Math.min(.25,len)
   p.x+=dx*stride/len
   p.z+=dz*stride/len
   assert.ok(!blocked(p.x,p.z))
 }
 assert.fail('Did not reach destination')
})
