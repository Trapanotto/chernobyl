import test from 'node:test'
import assert from 'node:assert/strict'
import {createGuidance,roomWaypoint,bearing,turnAhead,doorHint} from './src/guidance.js'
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

test('A room goal leads from the ground floor up the stairs and finishes once inside the chosen room',()=>{
 const messages=[],guide=createGuidance(()=>{},msg=>messages.push(msg))
 const b=named(357266685),hotel=study(b,4),room=hotel.rooms.find(c=>c.guest===14)
 guide.enter({house:b.key})
 guide.choose(4,room,'Zimmer 414',room)
 for(const floor of [0,1,3,5,4]){
   const plan=study(b,floor),p={house:b.key,floor,x:plan.axis.x,z:plan.axis.z}
   guide.enter(p)
   const path=guide.read(p,{plan})
   if(floor!==4){
     assert.equal(path.points.at(-1),plan.stairs)
     assert.equal(path.name,floor<4?'Treppe ↑ 4. OG':'Treppe ↓ 4. OG')
   }else{
     assert.equal(path.points.at(-1),room)
     assert.equal(path.name,'Zimmer 414')
     Object.assign(p,{x:room.x,z:room.z})
     for(let i=0;i<3;i++)assert.equal(guide.read(p,{plan}),null)
     assert.equal(guide.target,null)
   }
 }
 assert.deepEqual(messages,['Ziel · Zimmer 414','Ziel erreicht · Zimmer 414'])
})

test('A destination across Block 4 levels first visits the lift and can be cancelled mid-route',()=>{
 const guide=createGuidance(()=>{})
 const c=levels[4].cells.find(c=>c.id==='402/4')
 const start=visit(3,0)
 guide.enter(start)
 guide.choose(4,c,'Pumpen',visit(4,c.idx))
 assert.equal(guide.read(start,{}).name,'Aufzug → +12,50 m')
 const floor=visit(4,0)
 guide.enter(floor)
 const path=guide.read(floor,{})
 assert.equal(path.name,'Pumpen')
 assert.ok(path.points.length>1)
 guide.clear()
 assert.equal(guide.read(floor,{}),null)
 assert.equal(guide.target,null)
})

test('All 702 street arrivals face the selected door and keep the room goal until entry',()=>{
 for(const b of houses){
   const guide=createGuidance(()=>{})
   const {x,z,out}=b.entry
   const approach=(x-out.x)*Math.sin(out.yaw)-(z-out.z)*Math.cos(out.yaw)
   assert.ok(Math.abs(approach-Math.hypot(x-out.x,z-out.z))<1e-6,b.id)
   const floor=b.n-1,room=study(b,floor).rooms.at(-1)
   const p={...out,waypoint:roomWaypoint(b,floor,room,'Ziel',room)}
   guide.enter(p)
   assert.equal(guide.enabled,false)
   assert.equal(p.waypoint.x,out.x)
   assert.equal(p.waypoint.z,out.z)
   Object.assign(p,{house:b.key,city:false,floor:0})
   guide.enter(p)
   assert.equal(p.waypoint,null)
   assert.equal(guide.target.floor,floor)
   assert.equal(guide.target.room,room)
 }
})

test('Passing through another house does not activate the wrong floor plan',()=>{
 const guide=createGuidance(()=>{}),b=named(357266685)
 const c=study(b,4).rooms.at(-1)
 const p={city:true,waypoint:roomWaypoint(b,4,c,'Hotelzimmer',c)}
 guide.enter(p)
 Object.assign(p,{city:false,house:named(9198635).key,floor:0})
 guide.enter(p)
 assert.equal(guide.enabled,true)
 assert.equal(guide.target,null)
 assert.equal(p.waypoint.roomGoal.house,b.key)
 Object.assign(p,{city:true,house:null})
 guide.enter(p)
 assert.equal(p.waypoint.roomGoal.room,c)
 p.city=false
 guide.enter(p)
 assert.equal(p.waypoint,null)
})

test('A room in another building guides down to the street before switching to the new interior',()=>{
 for(const b of houses){
   const dest=named(b.id===357266685?9198635:357266685)
   const room=study(dest,1).rooms.at(-1)
   const goal=roomWaypoint(dest,1,room,'Testzimmer',room)
   const guide=createGuidance(()=>{})
   for(const floor of new Set([b.n-1,0])){
     const plan=study(b,floor)
     const p={house:b.key,waypoint:goal,floor,x:plan.axis.x,z:plan.axis.z}
     guide.enter(p)
     const route=guide.read(p,{plan})
     assert.equal(route.points.at(-1),floor?plan.stairs||plan.axis:plan.gate,b.title)
     assert.match(route.name,floor?/↓ EG · .*Testzimmer$/:/^Ausgang · .*Testzimmer$/)
     assert.equal(p.waypoint,goal)
   }
   const street={city:true,waypoint:goal}
   guide.enter(street)
   assert.equal(guide.enabled,false)
   assert.equal(street.waypoint,goal)
   const arrival={house:dest.key,floor:0,waypoint:goal}
   guide.enter(arrival)
   assert.equal(arrival.waypoint,null)
   assert.equal(guide.target.room,room)
 }
})

test('HUD bearing follows the radar through full rotations and hides at the waypoint',()=>{
 const p={x:0,z:0,yaw:0}
 assert.equal(bearing(p,{x:0,z:-4}),0)
 assert.equal(bearing(p,{x:4,z:0}),90)
 assert.equal(bearing(p,{x:0,z:4}),180)
 assert.equal(bearing(p,{x:-4,z:0}),270)
 p.yaw=Math.PI*8+Math.PI/2
 assert.equal(bearing(p,{x:4,z:0}),0)
 assert.equal(bearing(p,{x:0,z:-4}),270)
 assert.equal(bearing(p,p),null)
 assert.equal(bearing(p,null),null)
})

test('Turn announcements measure along the path and ignore heading and straight subdivisions',()=>{
 const p={x:0,z:0,yaw:Math.PI},a={x:0,z:-5},b={x:0,z:-11}
 assert.equal(turnAhead(p,[a,b,{x:5,z:-11}]),'In 11 m rechts')
 assert.equal(turnAhead(p,[a,b,{x:-5,z:-11}]),'In 11 m links')
 assert.equal(turnAhead(p,[a,p]),'In 5 m wenden')
 assert.equal(turnAhead(p,[{x:1,z:0},{x:1,z:8}]),'Jetzt rechts')
 assert.equal(turnAhead(p,[{x:0,z:-41},{x:10,z:-41}]),'')
 assert.equal(turnAhead(p,[a,b]),'')
 assert.equal(turnAhead(p,[p]),'')
})

test('Door distance and state follow the next opening even when standing still',()=>{
 const p={x:0,z:0},door={x:3,z:4}
 const path={points:[door],doorIndex:1}
 assert.equal(doorHint(p,path,[1,0]),'Tür in 5 m')
 assert.equal(doorHint(p,path,[0,1]),'Offene Tür in 5 m')
 door.free=true
 assert.equal(doorHint(p,path,[0,1]),'Durchgang in 5 m')
 assert.equal(doorHint(door,path,[0,1]),'Durchgang · unter 1 m')
 path.doorIndex=-1
 assert.equal(doorHint(p,path,[]),'')
})
