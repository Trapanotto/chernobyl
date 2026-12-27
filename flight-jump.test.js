import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn,advance,blocked,height,takeOff,land,flightSpeed,eyeHeight,camera} from './src/walk.js'
import {buildWorld,doors} from './src/world.js'
import {parkBlocked,toPark,wheel,track} from './src/park.js'
import {cafeBlock,fromPier,cafePier} from './src/cafe.js'
import {buildHome,homeBlocked,homeHeight} from './src/homes.js'
import {named,featured,study} from './src/town-plans.js'
import {seamlessTransition,inRouteInterior} from './src/seamless.js'
import {blocks,houses} from './src/prypjat.js'
import {hotel} from './src/polissya.js'
import {datum} from './src/levels.js'

test('Flight mode (fly=true) moves freely in 3D, ignores walls and falls cleanly on exit',()=>{
 const {barriers}=buildWorld(0),open=doors.map(()=>0)
 const p={...spawn(),fly:true,yaw:0,pitch:.5}
 assert.equal(blocked(p,999,999,barriers,open),false)
 const startY=p.y,startZ=p.z
 for(let i=0;i<30;i++)advance(p,new Set(['KeyW']),1/60,barriers,open,0,()=>{})
 assert.ok(p.z<startZ-1.5,'Forward flight did not move north')
 assert.ok(p.y>startY+.8,'Pitch-up forward flight did not climb')
 const yAfterW=p.y
 for(let i=0;i<30;i++)advance(p,new Set(['Space']),1/60,barriers,open,0,()=>{})
 assert.ok(p.y>yAfterW+1.5,'Space in flight mode did not ascend')
 const yAfterUp=p.y
 for(let i=0;i<30;i++)advance(p,new Set(['ShiftLeft']),1/60,barriers,open,0,()=>{})
 assert.ok(p.y<yAfterUp-1.5,'ShiftLeft in flight mode did not descend')
 // Turn off flight mode above ground: player should fall smoothly back onto the surface.
 p.x=0;p.z=14.2;p.y=10.4
 const g=height(p,0)
 assert.ok(land(p,barriers,open,0))
 assert.equal(p.hop+p.y,10.4)
 assert.equal(Math.hypot(p.vx,p.vy,p.vz),0)
 for(let i=0;i<180;i++)advance(p,new Set(),1/60,barriers,open,0,()=>{})
 assert.equal(p.hop,0,'Player did not land after leaving flight mode')
 assert.ok(Math.abs(p.y-g)<.05,'Player did not settle on ground after flight')
})

test('Jumping (Space) clears 1.1 m peak height and lands cleanly',()=>{
 const {barriers}=buildWorld(0),open=doors.map(()=>0)
 const p={...spawn(),x:0,z:14.2,y:6.4}
 p.wish=.16
 let peak=0
 for(let i=0;i<120;i++){
  advance(p,new Set(),1/60,barriers,open,0,()=>{})
  if(p.hop>peak)peak=p.hop
 }
 assert.ok(peak>1.1,'Expected jump peak > 1.10 m, got '+peak.toFixed(3))
 assert.equal(p.hop,0,'Expected player to land with hop=0')
})

test('Reactor hall gallery railing blocks walking but can be vaulted by jumping',()=>{
 const {barriers}=buildWorld(0),open=doors.map(()=>0)
 const walk={...spawn(),yaw:0,pitch:0}
 for(let i=0;i<90;i++)advance(walk,new Set(['KeyW']),1/60,barriers,open,0,()=>{})
 assert.ok(walk.z>=13.2,'Walking without jumping crossed gallery railing: z='+walk.z)

 const vault={...spawn(),yaw:0,pitch:0}
 vault.wish=.16
 for(let i=0;i<200;i++)advance(vault,new Set(i<45?['KeyW']:[]),1/60,barriers,open,0,()=>{})
 assert.ok(vault.z<13.0,'Jumping forward failed to vault over gallery railing: z='+vault.z)
 assert.ok(vault.y<.5,'Vaulted player did not drop onto Reactor Hall floor: y='+vault.y)
 assert.equal(vault.hop,0,'Vaulted player did not settle on hall floor')
})

test('Amusement park fences and Cafe Prypjat pier guardrails are vaultable while jumping',()=>{
 const [wx,wz]=toPark(wheel,2.5,1.74)
 assert.equal(parkBlocked(wx,wz,0),true,'Ferris wheel fence should block walking')
 assert.equal(parkBlocked(wx,wz,.6),false,'Ferris wheel fence should be vaultable at hop=0.6')

 const [ax,az]=toPark(track,4.35,5.0)
 assert.equal(parkBlocked(ax,az,0),true,'Autoscooter rail should block walking')
 assert.equal(parkBlocked(ax,az,.6),false,'Autoscooter rail should be vaultable at hop=0.6')

 const [px,pz]=fromPier(cafePier.halfW-.1,-6)
 assert.equal(cafeBlock(px,pz,0,0),true,'Pier side guardrail should block walking')
 assert.equal(cafeBlock(px,pz,0,.6),false,'Pier side guardrail should be vaultable at hop=0.6')
})

test('Lasurnyj 1st-floor gallery railing is vaultable down to the pool level',()=>{
 const b=named(featured[0]),m=study(b,1),poolRoom=m.rooms.find(r=>r.k==='pool')
 const {barriers}=buildHome(b.key,1,0)
 const rimZ=poolRoom.z+poolRoom.d/2-2.56
 const p={house:b.key,floor:1,x:poolRoom.x,z:rimZ+.8,y:0,hop:0}
 assert.equal(homeBlocked(barriers,p.x,rimZ-.5,[],p),true,'Gallery rail should block walking')
 p.hop=.6
 assert.equal(homeBlocked(barriers,p.x,rimZ-.5,[],p),false,'Gallery rail should be vaultable when jumping')
 const dropY=homeHeight({house:b.key,floor:1,x:poolRoom.x,z:poolRoom.z})
 assert.ok(dropY<-2,'Expected pool void drop below gallery floor, got '+dropY)
})

test('Seamless flight connects Reactor Hall, Blueprints, Prypjat buildings, ChNPP site and Prypjat city',()=>{
 // Disabled outside flight mode.
 assert.equal(seamlessTransition({...spawn(),fly:false,y:40}),null)
 assert.equal(inRouteInterior(0,5,0),true)

 // 1) Reactor Hall roof -> ChNPP outdoor site above 71.5 m ridge.
 const roof=seamlessTransition({...spawn(),fly:true,x:0,y:37,z:0})
 assert.ok(roof&&roof.player.site&&!roof.player.city&&roof.player.y>=72.5,'Roof exit failed: '+JSON.stringify(roof))

 // 2) Reactor Hall west wall -> west outside Block 4 shell.
 const west=seamlessTransition({...spawn(),fly:true,x:-14,y:6.4,z:0})
 assert.ok(west&&west.player.site&&west.player.x<=-32,'West wall exit failed')

 // 3) Golden Corridor south -> Turbine Hall in outdoor site.
 const corr=seamlessTransition({...spawn(),fly:true,x:100,y:-25.5,z:56})
 assert.ok(corr&&corr.player.site&&Math.abs(corr.player.y-10)<1,'Corridor exit failed: '+JSON.stringify(corr))

 // 4) Re-enter Reactor Hall from outdoor site & verify no oscillation hysteresis.
 const backIn=seamlessTransition({site:true,city:false,house:null,plan:null,fly:true,x:0,y:52,z:0,yaw:0})
 assert.ok(backIn&&!backIn.player.site&&Math.abs(backIn.player.y-(52-datum))<.01,'Re-entry failed')
 assert.equal(seamlessTransition({...backIn.player,yaw:0}),null,'Immediate bounce-back detected!')

 // 5) Unit 4 Blueprint (plan 9) -> ChNPP outdoor site.
 const bp=seamlessTransition({site:false,city:false,house:null,plan:9,fly:true,x:-60,y:1,z:0,yaw:0})
 assert.ok(bp&&bp.player.site&&bp.player.plan===null,'Blueprint exit failed')

 // 6) Hotel Polissja & Lasurnyj interiors -> Prypjat city at exact world coords.
 for(const id of [hotel.id,featured[0]]){
  const hi=blocks.findIndex(b=>b.id===id),m=study(blocks[hi],0)
  const out=seamlessTransition({site:false,city:false,house:hi,floor:0,plan:null,fly:true,x:m.E.w/2+2,y:1.5,z:0,yaw:0})
  const [ex,ez]=m.E.world(m.E.w/2+2,0)
  assert.ok(out&&out.player.city&&out.player.site&&out.player.house===null,'House exit failed for '+id)
  assert.ok(Math.hypot(out.player.x-ex,out.player.z-ez)<.01,'City coordinate mismatch for '+id)
 }

 // 7) ChNPP <-> Prypjat bidirectional airspace transitions.
 const toCity=seamlessTransition({site:true,city:false,house:null,plan:null,fly:true,x:-290,y:18,z:0,yaw:0})
 assert.ok(toCity&&toCity.player.city&&toCity.player.site,'ChNPP->Prypjat failed')
 const toPlant=seamlessTransition({site:true,city:true,house:null,plan:null,fly:true,x:1490,y:18,z:1940,yaw:0})
 assert.ok(toPlant&&toPlant.player.site&&!toPlant.player.city,'Prypjat->ChNPP failed')
})

test('Flight speed presets cap combined controls and preserve partial stick input',()=>{
 for(const site of [false,true])for(const speedMode of [0,1,2]){
  const p={...spawn(),site,speedMode,pitch:.75,hop:.7,wish:.16,flight:1}
  takeOff(p)
  assert.equal(p.y,6.4+.7)
  assert.equal(p.flight+p.wish+p.hop,0)
  const speed=(site?[6,22,60]:[2,7.5,15])[speedMode]
  assert.equal(flightSpeed(p),speed)
  const keys=new Set(['KeyW','KeyD','Space'])
  for(let i=0;i<120;i++)advance(p,keys,1/60)
  assert.ok(Math.abs(Math.hypot(p.vx,p.vy,p.vz)-speed)<1e-6)
  keys.clear();keys.stick=[.4,0]
  for(let i=0;i<120;i++)advance(p,keys,1/60)
  assert.ok(Math.abs(Math.hypot(p.vx,p.vy,p.vz)-.4*speed)<1e-6)
 }
})

test('Plan exit keeps forward velocity aligned with the camera',()=>{
 for(const yaw of [0,.4,-1.2,Math.PI]){
  const {player:p}=seamlessTransition({...spawn(),fly:true,plan:9,x:-60,y:1,z:0,yaw,vx:Math.sin(yaw),vz:-Math.cos(yaw)})
  assert.ok(Math.hypot(p.vx-Math.sin(p.yaw),p.vz+Math.cos(p.yaw))<1e-8)
 }
})

test('City flights remain in town over every mapped building and leave at the southeast approach',()=>{
 const p={...spawn(),site:true,city:true,fly:true,y:50,vx:60}
 for(const b of blocks)assert.equal(seamlessTransition({...p,x:b.r,z:b.b}),null,b.id)
 for(const [x,z] of [[1490,1940],[1433,2020]]){
  const next=seamlessTransition({...p,x,z}).player
  assert.equal(next.city,false)
  assert.equal(next.vx,0)
  assert.equal(seamlessTransition(next),null)
 }
})

test('A rejected landing keeps flight state intact, even inside an obstacle allowing walking escape',()=>{
 const p={...spawn(),fly:true,x:0,z:0,y:8,vx:7}
 const obstacle=[[-1,-1,1,1,0]]
 assert.equal(blocked({...p,y:0,fly:false},0,0,obstacle,[]),false)
 const before={...p}
 assert.equal(land(p,obstacle,[],0),false)
 assert.deepEqual(p,before)
 assert.equal(land({...p,plan:9,x:-150},null,[],0),false)
 const home=named(featured[0]),plan=study(home,0)
 assert.equal(land({...p,house:home.key,floor:0,x:plan.E.w},{plan},[],0),false)
})

test('Vertical flight through every Prypjat storey preserves camera height and direction in both directions',()=>{
 let count=0
 for(const b of houses){
  const {h}=study(b,0)
  for(let floor=1;floor<b.n;floor++){
   count++
   for(const bodycam of [false,true])for(const up of [false,true]){
    const from=up?floor-1:floor,to=up?floor:floor-1
    const p={...spawn(),house:b.key,floor:from,fly:true,x:0,z:0,vy:up?4:-4,
      y:(up?h+.01:-.19)-eyeHeight(bodycam)}
    const [eye,dir]=camera(p,bodycam)
    const next=seamlessTransition(p,0,bodycam)
    assert.ok(next,b.id+' floor '+floor)
    const q={...p,...next.player}
    assert.equal(q.floor,to)
    assert.equal(q.house,b.key)
    assert.equal(q.vy,p.vy)
    const [newEye,newDir]=camera(q,bodycam)
    assert.ok(Math.abs(eye[1]+from*h-newEye[1]-to*h)<1e-8)
    assert.deepEqual(newDir,dir)
    assert.equal(seamlessTransition(q,0,bodycam),null)
    assert.equal(seamlessTransition(q,0,!bodycam),null)
   }
  }
 }
 assert.equal(count,1265)
})

test('High-rise flight visits each floor once, then exits above the roof in city coordinates',()=>{
 const b=named(84141390),{h,E}=study(b,0)
 const p={...spawn(),house:b.key,floor:0,fly:true,speedMode:2,x:0,z:0,y:0}
 const keys=new Set(['Space']),seen=[0]
 for(let i=0;i<100&&!p.city;i++){
   advance(p,keys,.08)
   const next=seamlessTransition(p)
   if(!next)continue
   const y=p.floor*h+p.y
   Object.assign(p,next.player)
   if(p.city)assert.equal(p.y,y)
   else seen.push(p.floor)
 }
 assert.deepEqual(seen,Array.from({length:b.n},(_,i)=>i))
 assert.ok(p.city&&p.site&&p.fly&&p.house===null)
 assert.deepEqual([p.x,p.z],E.world(0,0))
 assert.ok(p.y+eyeHeight(false)>b.n*h)
})

test('An extended touch stick runs on foot without triggering descent in flight',()=>{
 const {barriers}=buildWorld(0),open=doors.map(()=>0)
 const keys=new Set(['TouchRun'])
 keys.stick=[0,1]
 const p={...spawn(),pitch:0,yaw:0}
 for(let i=0;i<12;i++)advance(p,keys,1/60,barriers,open,0,()=>{})
 assert.ok(-p.vz>4.5)
 takeOff(p)
 const y=p.y
 for(let i=0;i<30;i++)advance(p,keys,1/60,barriers,open,0,()=>{})
 assert.equal(p.y,y)
 keys.add('ShiftLeft')
 advance(p,keys,1/60,barriers,open,0,()=>{})
 assert.ok(p.y<y)
})
