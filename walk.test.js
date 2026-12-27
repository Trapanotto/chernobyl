import test from 'node:test'
import assert from 'node:assert/strict'
import {buildWorld,doorLeaves,doors} from './src/world.js'
import {advance,spawn,nearest,height,locationName} from './src/walk.js'

import {shortcuts} from './src/directory.js'
import {transfer,floors,landing,controlY,wings,crossings} from './src/levels.js'
for(const epoch of [0,1,2]){
 const {batch,barriers}=buildWorld(epoch)
 test('Valid transforms and materials in phase '+epoch,()=>{
   for(const part of [batch,doorLeaves([.45,-1,0,.22],epoch)])for(const a of Object.values(part.sets)){
    assert.equal(a.length%20,0)
    assert.ok(a.every(Number.isFinite))
   }
 })
 test('All lifts, map targets and doors are reachable and off the walls · '+epoch,()=>{
    for(const f of floors){
      const p={...spawn(),...landing(f)}
      assert.equal(height(p,epoch),p.y)
      p.x=1.38
      assert.equal(transfer(p),'lift')
    }
    for(const [name,x,z,y,yaw,pitch,site] of shortcuts){
      const p={...spawn(),x,y,z,yaw,pitch,site}
      assert.ok(Math.abs(height(p,epoch)-y)<.001,name)
      if(!site)for(const [l,t,r,b,base] of barriers)if(Math.abs(y-base)<.1)assert.ok(x<l||x>r||z<t||z>b,name)
    }
    for(const [key,[x,z,y,yaw,site]] of Object.entries(crossings)){
      assert.ok(Math.abs(height({x,z,y,yaw,site},epoch)-y)<.1,key)
    }
 })
 test('Entire corridor on foot, including all wings and main entrance, round trip · '+epoch,()=>{
    const p={...spawn(),x:0,z:48.8,y:controlY},open=doors.map(()=>0)
    function go(x,z){
      const dt=.056
      for(let i=0;i<3300;i++){
        const dist=Math.hypot(x-p.x,z-p.z)
        if(dist<.125)break
        p.yaw=Math.atan2(x-p.x,p.z-z)
        advance(p,new Set(dist<.8?['KeyW']:['KeyW','ShiftLeft']),dt,barriers,open,epoch,()=>{})
      }
      for(let i=0;i<15;i++)advance(p,new Set(),dt,barriers,open,epoch,()=>{})
      assert.ok(Math.hypot(x-p.x,z-p.z)<.3,JSON.stringify({x,z,p}))
    }
    for(const wing of wings){
      const {x}=wing
      go(x,48.8);go(x,48)
      const i=nearest(p)
      assert.equal(doors[i]?.x,x)
      p.yaw=0
      for(let k=0;k<17;k++)advance(p,new Set(['KeyW']),.06,barriers,open,epoch,()=>{})
      assert.ok(p.z>46.4)
      open[i]=1
      go(x,38.64)
      assert.equal(locationName(p),wing.name+' · Block '+wing.unit)
      go(x,48.8)
    }
    go(780,48.8);go(780,71.65)
    assert.equal(transfer(p),'forecourt')
    assert.equal(p.y,-35.5)
    go(780,48.8);go(0,48.8)
    assert.ok(Math.abs(p.y-controlY)<.01)
 })
 for(const dt of [1/100,1/24,.08])test('Walk gallery → all floors → galleries and both exits → basement → gallery, phase '+epoch+', timestep '+dt,()=>{
   const p=spawn(),open=doors.map(()=>0)
   const step=keys=>advance(p,new Set(keys),dt,barriers,open,epoch,()=>{})
   function go(x,z){
     for(let i=0;i<35/dt;i++){
       const dist=Math.hypot(x-p.x,z-p.z)
       if(dist<.18)break
       p.yaw=Math.atan2(x-p.x,p.z-z)
       step(dist>1?['KeyW','ShiftLeft']:['KeyW'])
     }
     for(let i=0;i<1/dt;i++)step([])
     assert.ok(Math.hypot(x-p.x,z-p.z)<.43,JSON.stringify({x,z,p}))
   }
   go(9.62,13.54);go(9.62,.31)
   assert.ok(p.y<.1)
   go(7.64,.31);go(7.64,18.3);go(0,18.3)
   p.yaw=Math.PI
   for(let i=0;i<2/dt;i++)step(['KeyW'])
   assert.equal(nearest(p),0)
   assert.ok(p.z<22)
   open[0]=-1
   go(0,26)
   function flight(s){
     const z=s===-1?24.5:27.5
     go(0,z);go(-8.49,z);go(-8.49,52-z);go(0,52-z);go(0,26)
   }
   for(let j=8;j>=0;j--){
     const f=floors[j]
     assert.ok(Math.abs(f.y-p.y)<.01,'Expected '+f.y+' got '+p.y)
     if(f.h===10){
       go(0,38);assert.equal(locationName(p),'Verbindungsgang')
       go(1.89,38);assert.equal(nearest(p),1)
       open[1]=1;go(7.89,38);assert.equal(locationName(p),'Leitwarte')
       go(-1.78,38);assert.equal(nearest(p),3)
       open[3]=-1;go(-16.5,38);assert.equal(locationName(p),'Pumpenhalle')
       go(0,38);go(0,44.24);assert.equal(nearest(p),2)
       open[2]=-1;go(0,48.8);assert.match(locationName(p),/Goldener/)
       go(69,48.8);go(69,52.76);assert.equal(transfer(p),'machines')
       go(69,48.8);go(0,48.8);go(0,26)
     }else if(j<8){
       const z=f.north?24.53:27.4
       go(0,z);const i=nearest(p)
       assert.equal(doors[i]?.y,f.y)
       open[i]=1
       if(!f.h){
          go(0,32);go(124,32);go(124,-34)
          assert.equal(transfer(p),'outside')
          go(124,32);go(0,32)
       }else go(0,f.h===-5?80:f.north?5.5:46)
       go(0,26)
     }
     if(j>0)flight(-1)
   }
   for(let j=1;j<9;j++){
     flight(1)
     assert.ok(Math.abs(floors[j].y-p.y)<.01)
   }
   go(0,18.3);go(7.64,18.3);go(7.64,.31);go(9.62,.31);go(9.62,14);go(5.78,13.5)
   assert.ok(p.y>6)
 })
}
test('The camera remains over the shield in all phases',()=>{
 const p={...spawn(),y:0,x:0,z:1}
 for(const era of [0,1,2])assert.ok(height(p,era)>0)
})

test('Idle and axis-aligned movement only probe collisions on moving axes',()=>{
 const p={...spawn(),site:true,x:0,z:0,y:0,yaw:0},keys=new Set()
 const checks=[]
 const barriers={blocked:(p,x,z)=>{checks.push([x,z]);return false}}
 for(let i=0;i<60;i++)advance(p,keys,1/60,barriers,[],0,()=>{})
 assert.equal(checks.length,0)
 keys.add('KeyW')
 advance(p,keys,1/60,barriers,[],0,()=>{})
 assert.equal(checks.length,1)
 assert.equal(checks[0][0],0)
 assert.ok(checks[0][1]<0)
})
