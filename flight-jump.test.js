import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn,advance,blocked,height} from './src/walk.js'
import {buildWorld,doors} from './src/world.js'
import {parkBlocked,toPark,wheel,track} from './src/park.js'
import {cafeBlock,fromPier,cafePier} from './src/cafe.js'
import {buildHome,homeBlocked,homeHeight} from './src/homes.js'
import {named,featured,study} from './src/town-plans.js'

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
 p.x=0;p.z=14.2;p.y=10.4;p.fly=false
 const g=height(p,0)
 p.hop=p.y-g;p.y=g;p.rise=0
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
