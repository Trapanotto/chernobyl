import test from 'node:test'
import assert from 'node:assert/strict'
import {hospital,reception,dutyView,atDutyDesk,triageView,cartView,cartPosition,procedureView,atOperatingLight,atLightbox,nextFilm,lightboxView,xrayView,hospitalBlock,hospitalViews,hospitalExterior,ambulances,inHospitalYard} from './src/hospital.js'
import {named,study,roomAt,featured} from './src/town-plans.js'
import {homeSpawn,homeBlocked,buildHome,crossFlight} from './src/homes.js'
import {cityBlocked,nearbyHouse,places} from './src/prypjat.js'
import {passageFor,carry,inDoorway,place} from './src/passages.js'
import {homes} from './src/arrivals.js'
import {recordAt} from './src/fieldbook.js'
import {Batch} from './src/geometry.js'

const mainB=named(hospital.id)
const recB=named(reception.id)

test('Hospital No. 126 keeps original building heights and featured indices intact',()=>{
 assert.equal(mainB.n,5)
 assert.equal(recB.n,1)
 assert.equal(featured[6],hospital.id)
 assert.equal(featured[12],reception.id)
 assert.equal(nearbyHouse(mainB.entry.out),mainB)
 assert.equal(nearbyHouse(recB.entry.out),recB)
 assert.ok(inHospitalYard(660,-78))
})

test('Forecourt approaches and views stay clear while ambulances block only in 1986',()=>{
 for(const era of [0,1,2]){
  assert.ok(!cityBlocked(null,mainB.entry.out.x,mainB.entry.out.z,era))
  assert.ok(!cityBlocked(null,recB.entry.out.x,recB.entry.out.z,era))
  assert.ok(!cityBlocked(null,places[9].x,places[9].z,era))
  for(const [name,p] of Object.entries(hospitalViews)){
   assert.ok(!cityBlocked(null,p.x,p.z,era),'Blocked view '+name+' era '+era)
  }
  for(const v of ambulances){
   assert.equal(hospitalBlock(v.x,v.z,era),era!==2,'Ambulance '+v.x+','+v.z+' era '+era)
  }
 }
 // Direct walk along the reception axis from places[9] / krankenhaus to reception door.
 for(let x=648;x<=683;x+=.5){
  for(const era of [0,1,2])assert.ok(!cityBlocked(null,x,-77.5,era),'Blocked approach at x='+x+' era '+era)
 }
})

test('Interior connecting passage between reception and main block aligns cleanly',()=>{
 const toMain=passageFor('toHospitalMain',{house:recB.key,floor:0},recB,0)
 const toRec=passageFor('toHospitalReception',{house:mainB.key,floor:0},mainB,0)
 assert.ok(toMain&&toRec)
 const recStudy=study(recB,0),mainStudy=study(mainB,0)
 const [rx,rz]=recStudy.E.world(toMain.from.x,toMain.from.z)
 const [mx,mz]=mainStudy.E.world(toMain.to.x,toMain.to.z)
 assert.ok(Math.hypot(rx-mx,rz-mz)<.3,'World gap '+Math.hypot(rx-mx,rz-mz))
 // Carrying a visitor stepping through the open doorway keeps them inside the reveal and aimed into the target room.
 const fromPos=place(toMain.from,0,-.46)
 const landed=carry(toMain,{x:fromPos[0],z:fromPos[1],y:0,yaw:0})
 assert.ok(inDoorway(toMain.to,landed.x,landed.z))
 const insideMain=place(toMain.to,0,.4)
 assert.equal(roomAt(mainStudy,{x:insideMain[0],z:insideMain[1]})?.k,'hall')
 const backPos=place(toRec.from,0,-.46)
 const backLanded=carry(toRec,{x:backPos[0],z:backPos[1],y:0,yaw:0})
 assert.ok(inDoorway(toRec.to,backLanded.x,backLanded.z))
 const insideRec=place(toRec.to,0,.4)
 assert.equal(roomAt(recStudy,{x:insideRec[0],z:insideRec[1]})?.k,'triage')
})

test('All floors, special rooms, numbered wards and obstacles are valid across all eras',()=>{
 const recPlan=study(recB,0)
 assert.equal(recPlan.discarded,0)
 for(const k of ['triage','sluice','clinic','duty','pharmacy']){
  assert.ok(recPlan.rooms.some(c=>c.k===k),'Missing reception room '+k)
 }
 const recBase=buildHome(recB.key,0,0).barriers.obstacles
 for(const era of [0,1,2]){
  const {batch,barriers}=buildHome(recB.key,0,era)
  assert.deepEqual(barriers.obstacles,recBase)
  const boxes=batch.sets.box
  for(let i=0;i<boxes.length;i+=20){
   const width=Math.hypot(...boxes.slice(i,i+3))
   assert.ok(Math.abs(width-2.45)>1e-5||Math.abs(boxes[i+5]-1.5)>1e-5,
    'Driveway facade must not cover the indoor windows')
  }
  for(const a of Object.values(batch.sets))assert.ok(a.every(Number.isFinite))
  for(const c of recPlan.rooms){
   const p=homeSpawn(recB,0,c)
   if(c.k==='triage'){
    const view={...p,...triageView(c)}
    assert.equal(roomAt(recPlan,view),c)
    assert.ok(!homeBlocked(barriers,view.x,view.z,[],view))
   }
   assert.equal(recordAt(p,recPlan),7)
   assert.ok(!homeBlocked(barriers,p.x,p.z,[],p),'Blocked rec spawn '+c.k+' era '+era)
  }
  for(const e of recPlan.doors)assert.ok(!homeBlocked(barriers,e.x,e.z,recPlan.doors.map(()=>1)),'Blocked rec door era '+era)
 }

 const wards=new Set()
 for(let f=0;f<5;f++){
  const m=study(mainB,f)
  assert.equal(m.discarded,0)
  assert.ok(m.stairs&&m.stairs.w>4)
  if(f===0)for(const k of ['foyer','hall','surgery','xray','duty','pharmacy','ward'])assert.ok(m.rooms.some(c=>c.k===k),'Missing EG room '+k)
  if(f>0)for(const c of m.rooms)if(c.k==='ward')wards.add(f*100+c.ward)
  const base=buildHome(mainB.key,f,0).barriers.obstacles
  for(const c of m.rooms.filter(c=>c.k==='ward')){
   const beds=base.filter(([l,t,r,b])=>l>=c.l&&r<=c.r&&t>=c.t&&b<=c.b&&Math.abs(r-l-1.02)<.001&&Math.abs(b-t-2.1)<.001)
   assert.equal(beds.length,c.w>12?3:2,'Beds in ward '+c.ward)
   if(f>0){
    const p=homeSpawn(mainB,f,c)
    assert.ok(beds.some(([l,t,r,b])=>{
     const dx=(l+r)/2-p.x,dz=(t+b)/2-p.z
     return dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw)>.94*Math.hypot(dx,dz)
    }),'Bed visible from room '+(100*f+c.ward))
   }
   for(const [,t,,b] of beds)assert.ok((c.t>=0?c.b-b:t-c.t)>.35,'Radiator clearance')
  }
  for(const era of [0,1,2]){
   const {batch,barriers}=buildHome(mainB.key,f,era)
   assert.deepEqual(barriers.obstacles,base)
   const ends=barriers.plan.walls.filter(w=>w.outer&&w.side%2)
   assert.ok(ends.length>0&&ends.every(w=>w.window===false),'Solid gables must not contain windows')
   assert.ok(barriers.lamps.windows.every(({pos})=>Math.abs(pos[0])<hospital.w/2-.01))
   // Exterior stand-ins must never sit across the playable floor's windows.
   const boxes=batch.sets.box,rows=new Set()
   for(let i=0;i<boxes.length;i+=20){
    if(Math.abs(Math.abs(boxes[i])-(hospital.w/32-.42))>1e-5||
       Math.abs(boxes[i+5]-(hospital.h-1.6))>1e-5)continue
    const y=boxes[i+13]
    assert.ok(y<0||y>hospital.h,'Exterior window blocks floor '+f)
    rows.add(Math.floor(y/hospital.h))
   }
   assert.equal(rows.size,mainB.n-1)
   if(era===2){
    // The renderer partitions indoor batches above 2500 instances.
    const count=name=>(batch.sets[name]?.length??0)/20
    const large=count('bit0')+count('bit1')+count('bit2')+count('bit3')
    assert.ok(count('grit0')>large,'Most plaster chips should use the lighter mesh on floor '+f)
    for(const name of ['bit0','bit1'])assert.ok(count(name)>2500,'Sparse rubble batch '+name+' on floor '+f)
   }
   for(const a of Object.values(batch.sets))assert.ok(a.every(Number.isFinite))
   for(const c of m.rooms){
    const p=homeSpawn(mainB,f,c)
    if(c.k==='surgery'){
     const cart=cartPosition(c)
     assert.ok(homeBlocked(barriers,cart.x,cart.z,[],p))
     for(const aspect of [.45,1.8]){
      const close={...p,...cartView(c,aspect)}
      assert.equal(roomAt(m,close),c)
      assert.ok(!homeBlocked(barriers,close.x,close.z,[],close))
     }
     const view={...p,...procedureView(c)}
     const lamp=barriers.lamps.surgical
     assert.equal(atOperatingLight(view,lamp),era!==2)
     assert.ok(!atOperatingLight({...view,yaw:view.yaw+Math.PI},lamp))
     assert.ok(!atOperatingLight({...view,...cartView(c)},lamp))
     assert.equal(roomAt(m,view),c)
     assert.ok(!homeBlocked(barriers,view.x,view.z,[],view))
    }
    if(c.k==='xray'){
     const viewer={...p,...lightboxView(c)}
     assert.deepEqual(homes.leuchtkasten,[6,0,'xray'])
     assert.equal(roomAt(m,viewer),c)
     const box=barriers.lamps.lightbox
     for(const aspect of [.38,.5,1,1.8]){
      const pose={...p,...lightboxView(c,aspect)}
      assert.ok(!homeBlocked(barriers,pose.x,pose.z,[],pose))
      assert.equal(atLightbox(pose,box),era!==2)
     }
     assert.equal(atLightbox(viewer,box),era!==2)
     assert.equal(atLightbox({...viewer,yaw:-Math.PI/2},box),false)
     if(box){
      let mode=box[3]
      for(const expected of [1,2,0,3]){
       mode=nextFilm[mode]
       assert.equal(mode,expected)
      }
     }
     assert.ok(!homeBlocked(barriers,viewer.x,viewer.z,[],viewer))
     const view={...p,...xrayView(c)}
     assert.equal(roomAt(m,view),c)
     assert.ok(!homeBlocked(barriers,view.x,view.z,[],view))
     assert.ok(homeBlocked(barriers,c.l+2.08,c.b-.95,[],view),'Console edge')
    }
    assert.equal(recordAt(p,m),7)
    assert.ok(!homeBlocked(barriers,p.x,p.z,[],p),'Blocked main spawn '+c.k+' f='+f+' era '+era)
   }
   for(const e of m.doors)assert.ok(!homeBlocked(barriers,e.x,e.z,m.doors.map(()=>1)),'Blocked main door f='+f+' era '+era)
  }
  if(f<4){
   const s=m.stairs,p={...homeSpawn(mainB,f,m.stairs.room),x:s.l+.02,z:s.z}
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
 }
 assert.equal(wards.size,36)
 assert.ok(wards.has(101)&&wards.has(409))
})

test('Hospital exterior geometry is finite and deterministic',()=>{
 for(const late of [false,true]){
  const a=new Batch(),b=new Batch()
  hospitalExterior(a,late)
  hospitalExterior(b,late)
  for(const [name,values] of Object.entries(a.sets)){
   assert.deepEqual(values,b.sets[name])
   assert.ok(values.every(Number.isFinite))
  }
 }
})

test('Hospital ground floors remain above exterior plinths in both buildings',()=>{
 for(const building of [mainB,recB])for(const era of [0,1,2]){
  const data=buildHome(building.key,0,era).batch.sets.box
  for(let i=0;i<data.length;i+=20){
   const [w,,a,,,h,,,b,,d,,x,y,z]=data.slice(i,i+15)
   if(Math.abs(x)>1||Math.abs(z)>2||Math.abs(w)<30||Math.abs(d)<4||Math.abs(a)+Math.abs(b)>.01)continue
   assert.ok(y-h/2>=1||y+h/2<.001,'Exterior intersects ground floor of '+building.id)
  }
 }
})

test('Hospital directory matches all 36 numbered rooms on the upper floors',()=>{
 for(let f=1;f<=4;f++){
  const rooms=study(mainB,f).rooms.filter(c=>c.k==='ward')
  for(let n=1;n<=9;n++){
   const key='station-'+(100*f+n)
   assert.deepEqual(homes[key],[6,f,'ward',n])
   assert.equal(rooms.filter(c=>c.ward===n).length,1)
  }
 }
 for(const n of [100,110,410,501])assert.equal(homes['station-'+n],undefined)
})

test('Duty desk views face the panel from a clear position on each ward floor',()=>{
 for(let f=1;f<=4;f++){
  const c=study(mainB,f).rooms.find(c=>c.k==='duty')
  const p=homeSpawn(mainB,f,c)
  for(const era of [0,1,2]){
   const {barriers}=buildHome(mainB.key,f,era)
   for(const aspect of [.5,1.7]){
    const view=dutyView(c,aspect)
    assert.ok(!homeBlocked(barriers,view.x,view.z,[],p))
    assert.ok(atDutyDesk(view,c))
    assert.ok(!atDutyDesk({...view,yaw:0},c))
   }
  }
 }
})
