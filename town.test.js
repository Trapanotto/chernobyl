import assert from 'node:assert/strict'
import test from 'node:test'
import {houses,blocks,cityBlocked,nearbyHouse} from './src/prypjat.js'
import {homeDoor,homeAction,homeBlocked,buildHome,crossFlight,homeSpawn,homeLeaves} from './src/homes.js'
import {study,exitRoute,roomAt,roomNames,roomType,featured,named} from './src/town-plans.js'
import {outlineLookup} from './src/spatial.js'
import {advance,spawn} from './src/walk.js'

test('Closed outlines have a street approach, usable entrance and connected wings',()=>{
 assert.equal(blocks.length,755)
 assert.equal(houses.length,702)
 assert.equal(houses.reduce((n,b)=>n+b.n,0),1967)
 for(const b of houses){
   const {out}=b.entry
   assert.ok(nearbyHouse(out)===b,'Entrance '+b.id)
   for(let i=0;i<3;i++)assert.ok(!cityBlocked(null,out.x,out.z,i),'Outside '+b.id)
   const m=study(b)
   assert.ok(m.gate&&m.rooms.length&&m.discarded===0,'Outline '+b.id)
   assert.equal(m.doors.length,m.rooms.length-1)
   for(const e of m.doors)assert.ok(m.rooms[e.u]&&m.rooms[e.v])
 }
})
function flood(m,d,f){
 const res=5,W=Math.ceil(m.E.w*res)+14,H=Math.ceil(m.E.d*res)+14
 const grid=new Uint8Array(W*H)
 const X=x=>x*res+W/2,Z=z=>z*res+H/2,at=(x,z)=>Math.round(X(x))+W*Math.round(Z(z))
 function fill([l,t,r,b],padding){
   for(let j=Math.ceil(Z(Math.min(t,b)-padding));j<=Math.floor(Z(Math.max(t,b)+padding));j++){
    grid.fill(1,Math.ceil(X(Math.min(l,r)-padding))+W*j,Math.floor(X(Math.max(l,r)+padding))+W*j+1)
   }
 }
 for(const item of d.walls)fill(item,.217)
 for(const item of d.obstacles)fill(item,.146)
 const s=m.stairs
 if(s)fill([s.l,s.t,s.r,s.b],0)
 const start=homeSpawn(m.b,f,m.gate.c)
 const todo=[at(start.x,start.z)]
 if(grid[todo[0]])return ['start',m.gate.c.i]
 grid[todo[0]]=2
 for(let j=0;j<todo.length;j++){
   const i=todo[j]
   for(const k of [i+1,i-1,i+W,i-W])if(grid[k]===0){grid[k]=2;todo.push(k)}
 }
 if(grid[0]===2)return ['leak']
 const reachable=(x,z)=>grid[at(x,z)]===2
 if(!f){
   const g=m.gate
   const p=homeSpawn(m.b)
   if(homeBlocked(d,p.x,p.z,[],p)||roomAt(m,p)!==g.c)return ['entry',g.c.i]
   p.yaw+=Math.PI
   if(!reachable(p.x,p.z)||homeAction(p)!=='street')return ['exit',g.c.i]
 }
 if(s&&(!reachable(s.l-.51,s.z)||!reachable(s.r+.51,s.z)))return ['stair']
 for(const c of m.rooms){
   const p=homeSpawn(m.b,f,c)
   if(!roomNames[roomType(m,c,f)]||roomAt(m,p)!==c)return ['room',c.i,c.k]
   if(homeBlocked(d,p.x,p.z,[],p)||!reachable(p.x,p.z))return ['cell',c.i,c.k]
 }
 return []
}
test('All model floors, furnished room centres, street exits and both stair landings',()=>{
 const errors=[]
 for(const b of houses){
   for(let f=0;f<b.n;f++){
     const m=study(b,f)
     const data=buildHome(b.key,f,0)
     const error=flood(m,data.barriers,f)
     if(error.length)errors.push([b.id,f,...error])
   }
 }
 assert.equal(errors.length,0,JSON.stringify(errors.slice(0,18)))
})
test('The stair flight works in both directions with ordinary walking input',()=>{
 for(const b of houses){
  const m=study(b),s=m.stairs
  if(!s)continue
  const p={...spawn(),...homeSpawn(b,0,s.room)}
  for(const delta of [1,-1]){
   const d=buildHome(b.key,p.floor,0).barriers
   const keys=new Set([delta===1?'KeyW':'KeyS'])
   let switched=false
   for(let j=0;j<192;j++){
     const x=p.x
     advance(p,keys,.017,d,d.plan.doors.map(()=>1),0,()=>{})
     if(crossFlight(p,x)){switched=true;break}
   }
   assert.ok(switched&&p.floor===(delta===1?1:0),'Flight '+b.id+' '+delta)
  }
 }
})
test('A classroom door opens from either side and clears the threshold',()=>{
 const b=named(3864267),m=study(b,1),c=m.rooms.find(r=>r.k==='class')
 const d=buildHome(b.key,1,0).barriers
 const i=m.doors.findIndex(e=>e.u===c.i||e.v===c.i),e=m.doors[i]
 assert.ok(!e.free)
 for(const direction of [1,-1]){
    const p={...spawn(),...homeSpawn(b,1,c),x:e.x,z:e.z+direction*1.17,yaw:direction===1?0:Math.PI}
    const open=m.doors.map(()=>0)
    assert.equal(homeDoor(p),i)
    assert.ok(homeBlocked(d,e.x,e.z,open,p))
    open[i]=direction
    assert.ok(!homeBlocked(d,e.x,e.z,open,p))
    for(let j=0;j<43;j++)advance(p,new Set(['KeyW']),.017,d,open,0,()=>{})
    assert.ok((p.z-e.z)*direction<-.5)
 }
})
test('Time switch does not move obstacles and all transforms are finite',()=>{
 for(const id of featured){
   const b=named(id),m=study(b),baseline=buildHome(b.key,0,0).barriers.obstacles
   for(let i=0;i<3;i++){
     const {batch,barriers}=buildHome(b.key,0,i)
     assert.deepEqual(barriers.obstacles,baseline)
     for(const mesh of [batch,homeLeaves(m,m.doors.map(()=>1),i)])for(const a of Object.values(mesh.sets)){
        assert.ok(a.length%20===0&&a.every(Number.isFinite))
     }
   }
 }
})

test('Indexed entrance lookup matches a full scan across approaches and tile boundaries',()=>{
 function reference(x,z){
   let best=3.55,at
   for(const b of houses){
     const e=b.entry,d=Math.min(Math.hypot(e.x-x,e.z-z),Math.hypot(e.out.x-x,e.out.z-z)+.65)
     if(d<best){best=d;at=b}
   }
   return at
 }
 for(const {entry} of houses)for(const {x,z} of [entry,entry.out]){
   for(const [u,v] of [[x,z],[x-3.54,z],[x,z+3.56],[x+2.89,z],[x,Math.round(z/64)*64],[Math.round(x/64)*64,z]]){
     assert.equal(nearbyHouse({x:u,z:v}),reference(u,v))
   }
 }
})

test('City outline lookup preserves nearby buildings and order across grid edges',()=>{
 const nearby=outlineLookup(houses,3)
 for(const b of houses){
   for(const [x,z] of [[b.l-3,b.t-3],[b.r+3,b.b+3],[b.entry.x,b.entry.z]]){
     const covers=h=>x>=h.l-3&&x<=h.r+3&&z>=h.t-3&&z<=h.b+3
     assert.deepEqual(nearby(x,z).filter(covers),houses.filter(covers))
   }
 }
 assert.deepEqual(nearby(10000,10000),[])
})

test('Every indoor route crosses adjoining doors to the exit or floor selector',()=>{
 for(const b of houses)for(let f=0;f<b.n;f++){
   const m=study(b,f)
   for(const c of m.rooms){
     const {doors,end}=exitRoute(m,f,c)
     let i=c.i
     for(const e of doors){
       assert.ok(e.u===i||e.v===i)
       i=e.u===i?e.v:e.u
     }
     assert.equal(i,(f?m.axis:m.gate.c).i)
     assert.equal(end,f?m.stairs||m.axis:m.gate)
   }
 }
})

test('Indoor cells preserve padded edges, low obstacles and moving doors across cell boundaries',()=>{
 const data={walls:[[-4,4,-8,4]],obstacles:[[4,0,3,-1,1]],plan:{doors:[
   {x:0,z:4,a:1,half:.8},{x:8,z:-4,a:0,half:.6},{x:8,z:8,a:1,half:.8,free:true}
 ]}}
 const open=[0,.81,0]
 const blocked=(x,z,p)=>homeBlocked(data,x,z,open,p)
 assert.ok(blocked(-3.8,3.8))
 assert.ok(!blocked(-3.78,3.8))
 assert.ok(blocked(4.14,.14))
 assert.ok(!blocked(4.15,.14))
 assert.ok(!blocked(4.14,.14,{x:3.9,z:0}))
 assert.ok(blocked(4.14,.14,{x:3.9,z:0,landing:true}))
 assert.ok(!blocked(4.14,.14,{x:5,z:0,hop:.35}))
 assert.ok(blocked(-.16,3.21))
 assert.ok(!blocked(8.59,-3.84))
 assert.ok(!blocked(8,8))
 open[0]=-.81
 open[1]=.80
 assert.ok(!blocked(-.16,3.21))
 assert.ok(blocked(8.59,-3.84))
})

test('Door prompts match a full scan on both sides of passages and at the reach limit',()=>{
 for(const [id,floor] of [[357266685,4],[3864267,1],[9198635,0]]){
   const b=named(id),m=study(b,floor)
   for(const door of m.doors)for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
     const sx=Math.sin(yaw),cz=Math.cos(yaw)
     for(const offset of [-1.98,-1.979,-.4,0,.4,1.979,1.98]){
       const p={house:b.key,floor,yaw,x:door.x+offset*sx,z:door.z-offset*cz}
       let best=1.98,expected=-1
       for(const [i,q] of m.doors.entries()){
         const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)
         if(!q.free&&d<best&&dx*sx-dz*cz>(id===357266685?d*.27:-.08)){
           best=d
           expected=i
         }
       }
       assert.equal(homeDoor(p),expected)
     }
   }
 }
})

test('Window views preserve road order, geometry and nearby planting exclusions across districts',async()=>{
 const {districtRoads}=await import('./src/district-roads.js')
 const {roads}=await import('./src/city-data.js')
 const {segments}=await import('./src/prypjat.js')
 for(const b of houses.filter((_,i)=>i%57===0)){
   const {x,z}=study(b).E,draw=[],avoid=[]
   for(const [w,p] of roads){
     segments(p,(l,t,r,u,length,angle)=>{
       const mx=(l+r)/2,mz=(t+u)/2
       if(Math.hypot(mx-x,mz-z)<430)draw.push([mx,mz,length,w,angle])
     })
     for(let i=2;i<p.length;i+=2){
       const [l,t,r,u]=p.slice(i-2,i+2)
       if(Math.max(l,r)>x-95&&Math.min(l,r)<x+95&&Math.max(t,u)>z-95&&Math.min(t,u)<z+95)avoid.push([l,t,r-l,u-t,w])
     }
   }
   const {visible,near}=districtRoads(x,z)
   assert.deepEqual(visible.map(q=>[q.mx,q.mz,q.length,q.width,q.angle]),draw)
   assert.deepEqual(near.map(q=>[q.x,q.z,q.dx,q.dz,q.width]),avoid)
 }
})
