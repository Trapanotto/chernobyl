import test from 'node:test'
import assert from 'node:assert/strict'
import {miniPoint,miniView,goalPoint,createMinimap} from './src/minimap.js'
import {floors,landing} from './src/levels.js'
import {spawn} from './src/walk.js'

test('Minimap remains centered and points along the viewing direction',()=>{
 for(let yaw=-Math.PI;yaw<=Math.PI;yaw+=.13){
   const p={x:169,z:-134,yaw}
   const [u,v]=miniPoint(p,p.x,p.z,4)
   assert.ok(Math.hypot(u,v)<1e-7)
   const [a,b]=miniPoint(p,p.x+Math.sin(yaw),p.z-Math.cos(yaw),4)
   assert.ok(Math.abs(a)<1e-7&&Math.abs(b+4)<1e-7)
 }
})
test('Minimap selects the gallery, staircase levels, turbine hall and exterior scale',()=>{
 const initial=spawn(),gallery=miniView(initial)
 assert.equal(gallery.h,35.5)
 for(const f of floors){
   const view=miniView(landing(f))
   assert.equal(view.h,f.h)
   assert.ok(view.tower&&view.radius<gallery.radius)
 }
 const hall=miniView({x:519,z:96,y:12,site:true})
 const yard=miniView({x:-169,z:-96,y:0,site:true})
 assert.ok(hall.machines&&!yard.machines&&yard.radius>hall.radius)
})

test('Prypjat radar preserves visible roads and buildings across cached pans and jumps',async()=>{
 const {cityMini}=await import('./src/atlas.js')
 const {blocks}=await import('./src/prypjat.js')
 const {roads}=await import('./src/city-data.js')
 const paths=[]
 const g={
  beginPath(){},moveTo(x,z){this.point=[x,z]},lineTo(){},fill(){},fillRect(){},
  stroke(){if(this.strokeStyle==='#6e817e'||this.strokeStyle==='#afbfb5')paths.push(this.point)}
 }
 for(const [x,z] of [[0,0],[64,-64],[65,-65],[1,-1],[-900,-300],[1433,1969],[0,0]]){
   paths.length=0
   cityMini(g,{x,z})
   const expected=[]
   for(const [,q] of roads){
     const xs=q.filter((_,i)=>!(i%2)),zs=q.filter((_,i)=>i%2)
     if(Math.min(...xs)<x+156&&Math.max(...xs)>x-156&&Math.min(...zs)<z+156&&Math.max(...zs)>z-156)expected.push(q.slice(0,2))
   }
   for(const a of blocks)if(a.l<x+215&&a.r>x-215&&a.t<z+215&&a.b>z-215)expected.push(a.p.slice(0,2))
   assert.deepEqual(paths,expected)
 }
})

test('Waypoints rotate with the viewer and stay inside the radar at any distance',()=>{
 const p={x:15,z:-20,yaw:0,waypoint:{x:15,z:-1020}}
 assert.deepEqual(goalPoint(p,1),[0,-74])
 p.yaw=Math.PI/2
 const [u,v]=goalPoint(p,1)
 assert.ok(Math.abs(u+74)<1e-8&&Math.abs(v)<1e-8)
 p.yaw=0
 p.waypoint={x:21,z:-12}
 assert.deepEqual(goalPoint(p,2),[12,16])
 p.waypoint={x:p.x,z:p.z}
 assert.deepEqual(goalPoint(p,1),[0,0])
})

test('Stationary radar skips vertical flight but refreshes for goals and changed doors',()=>{
 let frames=0
 const context=new Proxy({
   clearRect(){frames++},
   createRadialGradient(){return {addColorStop(){}}}
 },{get:(g,k)=>g[k]??(()=>{})})
 const update=createMinimap({width:200,height:200,getContext:()=>context})
 const p={...spawn(),city:true,site:true},barriers={},open=[0]
 let now=0
 const draw=()=>update(p,barriers,open,[],0,now+=50)
 draw()
 p.y+=25
 draw()
 assert.equal(frames,1)
 p.waypoint={x:250,z:100}
 draw()
 p.waypoint=null
 draw()
 open[0]=1
 draw()
 assert.equal(frames,4)
})

test('Indoor radar keeps edge geometry across turns, refreshes doors and drops distant furniture',()=>{
 const boxes=[],lines=[]
 const g=new Proxy({
   fillRect(x,z,w,d){if(this.fillStyle==='#233335')boxes.push([x,z,w,d])},
   moveTo(x,z){this.start=[x,z]},
   stroke(){if(this.strokeStyle==='#ffc260'||this.strokeStyle==='#72e4c9')lines.push([this.start,this.strokeStyle])},
   createRadialGradient(){return {addColorStop(){}}}
 },{get:(g,k)=>g[k]??(()=>{})})
 const update=createMinimap({width:440,height:440,getContext:()=>g})
 const p={house:2,floor:1,x:0,z:0,yaw:0},open=[.805,0]
 const data={plan:{rooms:[],doors:[{x:19,z:0,a:0,half:3},{x:60,z:0,a:0,half:.7}]},
   obstacles:[[16,1,17,2,1],[60,0,62,2]],walls:[]}
 let now=0
 function draw(){
   boxes.length=lines.length=0
   update(p,data,open,null,0,now+=50)
 }
 draw()
 assert.deepEqual(boxes,[[16,1,1,1]])
 assert.deepEqual(lines,[[[16,0],'#ffc260']])
 p.x=4;p.yaw=Math.PI/2
 open[0]=.81
 draw()
 assert.deepEqual(boxes,[[16,1,1,1]])
 assert.deepEqual(lines,[[[16,0],'#72e4c9']])
 p.x=61
 draw()
 assert.deepEqual(boxes,[[60,0,2,2]])
 assert.deepEqual(lines,[[[59.3,0],'#ffc260']])
})
