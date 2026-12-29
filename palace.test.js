import test from 'node:test'
import assert from 'node:assert/strict'
import {axis,stageView,projectionView,projectionAction,musicianView,rigView,nextStageCue,auditoriumPosition,auditoriumView,aisles,frontDoor,outsideViews,palace,pitch,toPalace,toSquare,parked} from './src/energetik.js'
import {homes} from './src/arrivals.js'
import {Batch,meshes} from './src/geometry.js'
import {palaceExterior} from './src/palace-exterior.js'
import {named,study,roomAt} from './src/town-plans.js'
import {cityBlocked,cityGround,nearbyHouse} from './src/prypjat.js'
import {buildHome,homeBlocked,homeSpawn,crossFlight} from './src/homes.js'
import {recordAt} from './src/fieldbook.js'

const b=named(palace.id)
test('Energetik. Survey frame, elevation and entry use the same metre coordinates',()=>{
 const m=study(b)
 for(const k of ['x','z','a'])assert.ok(Math.abs(m.E[k]-palace[k])<1e-6)
 const g=m.gate
 assert.equal(g.c.k,'foyer')
 assert.equal(g.x,axis)
 assert.equal(g.z,palace.face)
 assert.ok(Math.abs(18*pitch-56.65)<.001)
 assert.ok(Math.hypot(...m.E.world(g.x,g.z).map((v,i)=>v-frontDoor[i]))<.001)
 assert.equal(nearbyHouse(b.entry.out),b)
 for(const u of [-13,0,14.65,43]){
   const [x,z]=toPalace(...toSquare(u,42))
   assert.ok(Math.abs(x-u)<1e-5&&Math.abs(z-42)<1e-5)
 }
})
test('Energetik. Central approach passes the cars, planted beds and steps in every era',()=>{
 for(const n of [0,1,2]){
   for(const p of Object.values(outsideViews))assert.ok(!cityBlocked(null,p.x,p.z,n))
   let y=0
   for(let v=94.2;v>35.36;v-=.125){
     const [x,z]=toSquare(axis,v)
     assert.ok(!cityBlocked(null,x,z,n),'Blocked at '+v)
     const ground=cityGround(x,z)
     assert.ok(ground>=y-.0001&&ground-y<.08)
     y=ground
   }
   assert.ok(y>.58)
   for(const [u,v] of parked)assert.equal(cityBlocked(null,...toSquare(u,v),n),n!==2)
 }
})
test('Energetik. Shared high halls and reachable galleries on three distinct storeys',()=>{
 const plans=[0,1,2].map(f=>study(b,f))
 assert.deepEqual(plans.map(p=>p.rooms.length),[15,13,12])
 const rooms=plans.flatMap(p=>p.rooms)
 for(const k of ['cinema','court','dance','plunge','tickets','boxing','stand','projection']){
   assert.equal(rooms.filter(c=>c.k===k).length,1,k)
 }
 assert.equal(plans[1].rooms.find(c=>c.k==='court').b,plans[2].rooms.find(c=>c.k==='stand').b)
 for(let f=0;f<3;f++){
   const m=plans[f],s=m.stairs
   assert.equal(m.discarded,0)
   assert.equal(s.x,axis)
   assert.ok(s.d>3.7)
   for(const n of [0,1,2]){
     const data=buildHome(b.key,f,n)
     const d=data.barriers
     for(const a of Object.values(data.batch.sets))assert.ok(a.every(Number.isFinite))
     for(const c of m.rooms){
       const p=homeSpawn(b,f,c)
       if(c.k==='cinema'){
         const lights=data.batch.sets.ceilingLamp
         assert.equal(lights.length/20,9*9*2)
         for(let i=0;i<lights.length;i+=20)assert.ok(lights[i+5]<0,'Lamp cap must face the audience')
         const strips=data.batch.sets.tornVelvet??[]
         assert.equal(strips.length/20,n===2?35:0)
         for(let i=0;i<strips.length;i+=20){
           const top=strips[i+13]+strips[i+5]/2
           assert.ok(Math.abs(top-9.08)<.01,'Curtain detached from upper rail')
         }
         const rig={...p,...rigView(c)}
         assert.equal(roomAt(m,rig),c)
         assert.ok(!homeBlocked(d,rig.x,rig.z,[],rig))
         assert.deepEqual(homes.lichtbruecke,[1,0,'cinema'])
         const stage={...p,...stageView(c)}
         assert.equal(roomAt(m,stage),c)
         assert.equal(stage.yaw,-Math.PI/2)
         for(let x=stage.x;x>=c.l+7.2;x-=.2)
           assert.ok(!homeBlocked(d,x,stage.z,[],stage),'Blocked stage approach in era '+n)
       }
       assert.equal(roomAt(m,p),c)
       assert.equal(recordAt(p,m),3)
       assert.ok(!homeBlocked(d,p.x,p.z,[],p),'Spawn '+c.k+' on '+f)
     }
     for(const e of m.doors)assert.ok(!homeBlocked(d,e.x,e.z,m.doors.map(()=>1)),'Door '+f+' near '+e.x)
     if(!f)assert.equal(d.obstacles.filter(([l,t,r,b])=>Math.abs(b-t-10.68)<.001).length,40)
   }
 }
})
test('Energetik. Both landings can be reached across the width of the staircase',()=>{
 for(const d of [-1.45,0,1.45])for(const f of [0,1]){
   const m=study(b,f),s=m.stairs,p={...homeSpawn(b,f,m.axis),z:s.z+d}
   p.x=s.l+.02
   crossFlight(p,s.l-.02)
   assert.equal(p.flight,1)
   p.x=s.r+.02
   assert.ok(crossFlight(p,s.r-.02))
   assert.equal(p.floor,f+1)
   p.x=s.r-.02
   crossFlight(p,s.r+.02)
   assert.equal(p.flight,-1)
   p.x=s.l-.02
   assert.ok(crossFlight(p,s.l+.02))
   assert.equal(p.floor,f)
 }
})
test('Energetik. Exterior geometry remains deterministic after switching time',()=>{
 for(const late of [false,true]){
   const mesh=new Batch()
   palaceExterior(mesh,late)
   const again=new Batch()
   palaceExterior(again,late)
   for(const [name,values] of Object.entries(mesh.sets)){
     assert.deepEqual(values,again.sets[name])
     assert.ok(values.every(Number.isFinite))
   }
 }
})
test('Energetik projection booth has two solid pedestals and an open centre aisle',()=>{
 const c=study(b,1).rooms.find(c=>c.k==='projection')
 const p=homeSpawn(b,1,c)
 for(const era of [0,1,2]){
  const {barriers}=buildHome(b.key,1,era)
  for(const side of [-1,1]){
   assert.ok(homeBlocked(barriers,c.l+1.48,c.z+side*2.08,[],p))
   assert.ok(homeBlocked(barriers,c.l+.69,c.z+side*7.36,[],p))
  }
  for(const aspect of [.5,1.8])for(const id of ['filmtisch','projektor']){
   const view=projectionView(c,id,aspect)
   assert.ok(!homeBlocked(barriers,view.x,view.z,[],p))
   assert.equal(projectionAction(view,c),id==='filmtisch'?'toProjector':'toBench')
   assert.equal(projectionAction({...view,yaw:0},c),undefined)
  }
  for(let z=c.t+1;z<c.b-1;z+=.2)assert.ok(!homeBlocked(barriers,c.x,z,[],p))
 }
})
test('Ticket office serves three accessible windows and loses its signs in 2019',()=>{
 const c=study(b,0).rooms.find(c=>c.k==='tickets')
 const p=homeSpawn(b,0,c)
 for(const era of [0,1,2]){
  const {barriers,batch}=buildHome(b.key,0,era)
  for(const offset of [-1.45,0,1.45]){
   assert.ok(homeBlocked(barriers,c.x-1.055,c.z+offset,[],p))
   assert.ok(!homeBlocked(barriers,c.x+.38,c.z+offset,[],p))
  }
  const sheets=batch.sets.sheet
  let signs=0
  for(let i=0;i<sheets.length;i+=20)if(sheets[i+3]===-94&&sheets[i+12]>c.l&&sheets[i+12]<c.r&&sheets[i+14]>c.t&&sheets[i+14]<c.b)signs++
  assert.equal(signs,era===2?0:3)
 }
})
test('All 60 aisle addresses in Energetik face the stage and stay clear across eras',()=>{
 const c=study(b,0).rooms.find(c=>c.k==='cinema')
 for(const era of [0,1,2]){
  const {barriers}=buildHome(b.key,0,era)
  const points=new Set()
  for(let row=1;row<=20;row++)for(const [i,name] of aisles.entries()){
   const slug='saal-'+row+'-'+name
   assert.deepEqual(homes[slug],[1,0,'cinema',row,i])
   const p={...homeSpawn(b,0,c),...auditoriumView(c,row,i)}
   assert.ok(!homeBlocked(barriers,p.x,p.z,[],p),slug)
   assert.ok(Math.abs(p.z-(c.l+5-p.x)/Math.tan(p.yaw)-c.z)<.001)
   assert.deepEqual(auditoriumPosition(p,c),{row,side:i})
   points.add(p.x+'/'+p.z)
  }
  assert.equal(points.size,60)
 }
})

test('Energetik lighting cycles from the central aisle only while the hall has power',()=>{
 const c=study(b,0).rooms.find(c=>c.k==='cinema')
 for(const era of [0,1,2]){
  const {stage}=buildHome(b.key,0,era).barriers.lamps
  for(const view of [stageView(c),rigView(c),auditoriumView(c,20,1)]){
   assert.equal(nextStageCue({...view,yaw:0},stage,era),null)
   assert.equal(nextStageCue({...view,floor:1},stage,era),null)
   if(era===2)assert.equal(nextStageCue(view,stage,era),null)
   else for(const code of [-10,-11,-9]){
    assert.equal(nextStageCue(view,stage,era)[1],code)
    stage[3]=code
   }
  }
  assert.equal(nextStageCue(auditoriumView(c,2,0),stage,era),null)
 }
})

test('The portable stage organ has five octaves and a top C, and is gone in 2019',()=>{
 for(const era of [0,1,2]){
  const {batch,barriers}=buildHome(b.key,0,era)
  const [front,,z]=barriers.lamps.stage
  const boxes=batch.sets.box
  const keys=[]
  for(let i=0;i<boxes.length;i+=20){
   if(Math.abs(boxes[i+12]-(front-1.64))>.65||Math.abs(boxes[i+14]-(z+3.95))>.65)continue
   const width=Math.hypot(boxes[i],boxes[i+2])
   if(Math.abs(width-.022)<1e-5&&Math.abs(boxes[i+5]-.031)<1e-5)keys.push('white')
   if(Math.abs(width-.014)<1e-5&&Math.abs(boxes[i+5]-.03)<1e-5)keys.push('black')
  }
  assert.equal(keys.filter(k=>k==='white').length,era===2?0:36)
  assert.equal(keys.filter(k=>k==='black').length,era===2?0:25)
 }
})

test('Musician cameras retain a clear return point in the central aisle',()=>{
 const c=study(b,0).rooms.find(c=>c.k==='cinema')
 const base=stageView(c)
 for(const era of [0,1,2]){
  const {barriers}=buildHome(b.key,0,era)
  for(const id of ['buehnenorgel','schlagzeug'])for(const aspect of [.5,1.8]){
   const p={...homeSpawn(b,0,c),...musicianView(c,id,aspect)}
   assert.ok(!homeBlocked(barriers,p.x,p.z,[],p))
   assert.equal(p.seated.instrument,id)
   assert.ok(p.seated.x<barriers.lamps.stage[0]&&p.seated.y>2)
   assert.deepEqual({x:p.x,z:p.z,yaw:p.seated.oldYaw,pitch:p.seated.oldPitch},base)
  }
 }
})

test('The 800 wooden backs and 840 armrests use the lightweight theatre profiles',()=>{
 const shapes=meshes(),{batch}=buildHome(b.key,0,0)
 for(const [key,count,limit] of [['theatreBack',800,36],['armrest',840,28]]){
  assert.equal(batch.sets[key].length/20,count)
  assert.ok(shapes[key].length>0&&shapes[key].length/33<=limit)
 }
})
