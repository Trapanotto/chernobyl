import test from 'node:test'
import assert from 'node:assert/strict'
import {buildHome,homeSpawn,homeBlocked} from './src/homes.js'
import {buildBlock,blockWall} from './src/block.js'
import {study,named,roomAt as homeRoom} from './src/town-plans.js'
import {levels,roomAt,visit,accessible} from './src/blueprints.js'
import {planRoute,createGuidance,doorHint} from './src/guidance.js'

function verify(p,route,blocked){
 assert.ok(route)
 assert.equal(route.approximate,false)
 assert.deepEqual(route.points.filter(q=>q.u!=null&&q.v!=null),route.doors)
 let a=p
 for(const q of route.points){
   const n=Math.ceil(Math.hypot(a.x-q.x,a.z-q.z)/.04)
   for(let j=1;j<=n;j++){
     const x=a.x+(q.x-a.x)*j/n,z=a.z+(q.z-a.z)*j/n
     if(blocked(x,z))assert.fail('Collision at '+x+', '+z)
   }
   a=q
 }
}

test('Block 4 · check all accessible room-to-lift paths against actual walls and furniture',()=>{
 for(const [f,plan] of levels.entries()){
   const data=buildBlock(f,0).barriers,open=plan.openings.map(()=>1)
   for(const c of plan.cells.filter(accessible)){
     const p=visit(f,c.idx)
     verify(p,planRoute(p,plan,roomAt(p),null,data),(x,z)=>blockWall(data,x,z,open))
   }
 }
})

test('Hotel and palace · stairs and exits remain reachable past furniture',()=>{
 for(const id of [357266685,9198635]){
   const b=named(id)
   for(const f of [0,1,2]){
     const plan=study(b,f),data=buildHome(b.key,f,0).barriers,open=plan.doors.map(()=>1)
     for(const c of plan.rooms){
       const p=homeSpawn(b,f,c)
       verify(p,planRoute(p,plan,homeRoom(plan,p),null,data),(x,z)=>homeBlocked(data,x,z,open))
     }
   }
 }
})

test('Following a detour advances to the real door and retains its distance and state',()=>{
 const p=visit(3,1),data=buildBlock(3,0).barriers
 const guide=createGuidance(()=>{})
 guide.enter(p);guide.enabled=true
 const route=guide.read(p,data)
 const door=route.first
 assert.ok(route.doorIndex>=0)
 assert.ok(route.toDoor>0)
 const expected=levels[3].openings[route.doorIndex]
 assert.equal(door,expected)
 const open=levels[3].openings.map(()=>1)
 assert.match(doorHint(p,route,open),/Durchgang|Offene Tür/)
 const length=route.points.length
 for(let i=0;i<length&&route.points[0]!==door;i++){
   const {x,z}=route.points[0]
   Object.assign(p,{x,z})
   guide.read(p,data)
 }
 assert.equal(route.points[0],door)
 assert.equal(route.toDoor,0)
})
