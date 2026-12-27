import test from 'node:test'
import assert from 'node:assert/strict'
import {createGuidance} from './src/guidance.js'
import {levels,visit} from './src/blueprints.js'
import {houses} from './src/prypjat.js'
import {study,named} from './src/town-plans.js'
import {createMinimap} from './src/minimap.js'

test('Walking a Block 4 route shortens it at each doorway, backtracking restores it',()=>{
 let reveals=0
 const guide=createGuidance(()=>reveals++)
 const f=levels[3],p=visit(3,0)
 guide.enter(p)
 assert.equal(guide.read(p,{}),null)
 guide.enabled=true
 assert.equal(reveals,1)
 assert.equal(guide.read(p,{}).label,'Aufzug')
 const start=f.cells.find(c=>c.id==='305/2')
 Object.assign(p,{x:start.x,z:start.z})
 const route=guide.read(p,{})
 assert.ok(route.points.length>1)
 assert.match(route.label,/ m · Aufzug$/)
 const first=route.points[0]
 p.x=(p.x+first.x)/2
 assert.equal(guide.read(p,{}),route)
 const shorter=route.metres
 Object.assign(p,{x:start.x,z:start.z})
 assert.ok(guide.read(p,{}).metres>shorter)
 const next=f.cells[first.u===start.idx?first.v:first.u]
 Object.assign(p,{x:next.x,z:next.z})
 assert.equal(guide.read(p,{}).points.length,route.points.length-1)
 Object.assign(p,{x:start.x,z:start.z})
 assert.deepEqual(guide.read(p,{}).points,route.points)
 guide.enter({site:true})
 assert.equal(guide.enabled,false)
})

test('Indoor guidance follows floor changes, updates the target and stops at another building',()=>{
 const guide=createGuidance(()=>{})
 const b=named(357266685)
 for(const floor of [4,3,0]){
   const plan=study(b,floor),c=plan.rooms.at(-1)
   const p={house:b.key,floor,x:c.x,z:c.z}
   guide.enter(p)
   if(floor===4)guide.enabled=true
   const route=guide.read(p,{plan})
   assert.equal(route.name,floor?'Treppe':'Ausgang')
   assert.equal(route.points.at(-1),floor?plan.stairs:plan.gate)
 }
 const narrow=houses.find(q=>q.n>1&&!study(q,1).stairs)
 const plan=study(narrow,1),p={house:narrow.key,floor:1,x:plan.axis.x,z:plan.axis.z}
 guide.enter(p)
 assert.equal(guide.read(p,{plan}),null)
 guide.enabled=true
 assert.equal(guide.read(p,{plan}).label,'Etagenwahl')
 guide.clear()
 assert.equal(guide.read(p,{plan}),null)
})

test('A stationary radar refreshes when guidance starts or stops and draws the ordered door path',()=>{
 let count=0,line=[],path,arrow
 const g=new Proxy({
   clearRect(){count++},
   beginPath(){line=[]},moveTo(x,z){line.push([x,z])},lineTo(x,z){line.push([x,z])},
   setLineDash(d){if(d.length)path=line},
   fill(){if(this.fillStyle==='#87ffea')arrow=line},
   createRadialGradient(){return {addColorStop(){}}}
 },{get:(g,k)=>g[k]??(()=>{})})
 const update=createMinimap({width:440,height:440,getContext:()=>g})
 const p={plan:3,x:0,z:0,yaw:0},data={obstacles:[]}
 const route={points:[{x:2,z:3},{x:7,z:3}]}
 for(const [i,r] of [null,route,route,null].entries())update(p,data,[],null,0,i*50,r)
 assert.equal(count,3)
 assert.deepEqual(path,[[0,0],[2,3],[7,3]])
 assert.equal(arrow,undefined)
 update(p,data,[],null,0,250,{points:[{x:40,z:0}]})
 assert.equal(arrow.length,3)
 assert.ok(Math.abs(arrow[0][0]*88/17-81)<1e-8)
 assert.equal(arrow[0][1],0)
})
