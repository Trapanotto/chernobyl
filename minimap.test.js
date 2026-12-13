import test from 'node:test'
import assert from 'node:assert/strict'
import {miniPoint,miniView} from './src/minimap.js'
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
