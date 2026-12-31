import test from 'node:test'
import assert from 'node:assert/strict'
import {createQuality,renderScale,tiers} from './src/quality.js'
import {createTargets} from './src/targets.js'

test('Auto starts conservatively and only promotes stable desktop frames to Ultra',()=>{
 const saved={getItem:()=>'7',setItem(){throw Error('storage unavailable')}}
 const desktop=createQuality(false,false,saved)
 assert.equal(desktop.select(-1).tier,2)
 const run=(count,miss=0)=>{for(let i=0;i<count;i++)desktop.pace(miss&&i%miss===0?1/30:1/60,false)}
 run(500,10)
 assert.equal(desktop.select(-1).tier,2)
 run(400)
 assert.equal(desktop.select(-1).tier,5)
 for(let i=0;i<100;i++)desktop.pace(.05,true)
 assert.ok(desktop.select(-1).tier!==5)
 assert.equal(createQuality(false,true,saved).select(-1).tier,4)
 assert.equal(createQuality(true,true,saved).select(-1).tier,3)
 assert.equal(renderScale(false,5,1,2,1920*1080),2)
 assert.ok(renderScale(false,2,1,2,1920*1080)<2)
 assert.ok(renderScale(true,5,1,3,1920*1080)<1.1)
})

// Record storage ownership without requiring WebGL in the Node test suite.
function mockBuffers(){
 const textures=new Set(),frames=new Set()
 const add=set=>{const item={};set.add(item);return item}
 const texture=()=>add(textures)
 const gl=new Proxy({
   getParameter:()=>4096,createFramebuffer:()=>add(frames),
   deleteFramebuffer:f=>assert.ok(frames.delete(f)),
   deleteTexture:t=>assert.ok(textures.delete(t)),
   checkFramebufferStatus:()=>1,FRAMEBUFFER_COMPLETE:1,
   RGBA16F:2,RG16F:3,DEPTH_COMPONENT24:4,COLOR_ATTACHMENT0:10
 },{get:(gl,key)=>gl[key]??(()=>{})})
 return {buffers:createTargets(gl,texture,false),counts:()=>[textures.size,frames.size]}
}
test('Lean targets discard surface data and reallocate only on a layout change',()=>{
 const {buffers,counts}=mockBuffers()
 function resize(tier,blur=.5,width=1280,height=720){
   return buffers.resize(width,height,1,{blur,scale:1},{...tiers[tier],tier,scale:1})
 }
 const first=resize(4),live=counts()
 assert.equal(buffers.shadowSize,1024)
 assert.equal(first.frame.extra[0],null)
 assert.ok(first.frame.extra[1])
 for(const key of ['blurred','mirror','bounce'])assert.equal(first[key],undefined)
 assert.equal(resize(4),first)
 const medium=resize(1)
 assert.equal(medium.mirror.w,422)
 assert.equal(medium.blurred.tex,medium.current.tex)
 assert.notEqual(medium.blurred.fb,medium.current.fb)
 const high=resize(2,0)
 assert.equal(high.mirror.w,640)
 assert.equal(high.blurred,undefined)
 const ultra=resize(5)
 assert.equal(ultra.mirror.w,960)
 assert.equal(buffers.shadowSize,3072)
 assert.ok(ultra.frame.extra[0]&&ultra.bounce)
 assert.equal(resize(5,.5,8192,512).frame.w,4096)
 resize(4)
 assert.deepEqual(counts(),live)
})
