import test from 'node:test'
import assert from 'node:assert/strict'
import {atmosphere,advanceSky,weatherNames} from './src/atmosphere.js'
import {exposure,Soundscape} from './src/audio.js'
function simulate(state,seconds,mode,day=true,era=0,fps=30){
 for(let i=0;i<seconds*fps;i++)advanceSky(state,mode,1/fps,day,era)
 return state
}
for(const [mode,name] of weatherNames.entries())test(name+' stays within physical bounds over a full cycle',()=>{
 const state=atmosphere(true,{cycle:true})
 for(let i=0;i<360;i++){
   const before=state.drift
   simulate(state,1,mode)
   assert.ok(state.drift>before)
   for(const k of ['rain','mist','light','wind','wet'])assert.ok(state[k]>=0&&state[k]<=1,k)
 }
})
test('Rain stops before the pavement dries, gusts speed up evaporation',()=>{
 const wet=simulate(atmosphere(true),16,1)
 assert.ok(wet.wet>.96)
 const dry=simulate({...wet},15,0),wind=simulate({...wet},15,4)
 assert.ok(dry.rain<.001&&dry.wet>.5&&wind.wet<dry.wet)
 assert.ok(simulate(dry,220,0).wet<.01)
})
test('Mist and gusts do not imply rain',()=>{
 const fog=simulate(atmosphere(true),20,3),gust=simulate(atmosphere(true),20,4)
 assert.ok(fog.mist>.99&&fog.wind<.1&&gust.wind>.5)
 assert.equal(fog.wet+gust.rain,0)
})
test('Changing weather brings fog, rain and a dry interval',()=>{
 const s=atmosphere(true)
 simulate(s,6,2);assert.ok(s.mist>.5)
 simulate(s,50,2);assert.ok(s.rain>.99)
 simulate(s,90,2);assert.ok(s.rain<.01)
})
test('Day and night blend without changing the evacuation timeline',()=>{
 const s=atmosphere(true,{cycle:true})
 simulate(s,90,0);assert.ok(s.light>.4&&s.light<.65)
 simulate(s,90,0);assert.ok(s.light<.001)
 simulate(s,180,0);assert.ok(s.light>.99)
 simulate(s,200,0,true,1);assert.ok(s.light>.99)
 simulate(s,180,0,false,1);assert.ok(s.light<.001)
})
test('Weather resumes deterministically and rejects invalid storage values',()=>{
 const a=simulate(atmosphere(false,{cycle:true}),82,2)
 const b=atmosphere(false,JSON.parse(JSON.stringify(a)))
 assert.deepEqual(simulate(a,11,2),simulate(b,11,2))
 assert.deepEqual(atmosphere(true,{age:Infinity,wind:'5',light:NaN,cycle:'x',drift:1e33}),atmosphere(true))
})
test('Transition rate is independent of frame rate',()=>{
 const a=simulate(atmosphere(true),47,2,true,0,20),b=simulate(atmosphere(true),47,2,true,0,90)
 for(const k of ['rain','wind','wet','mist'])assert.ok(Math.abs(a[k]-b[k])<.01)
})
test('Buildings attenuate weather according to era and door opening',()=>{
 const at=[0,1,82],room=(era,door)=>exposure('house0-0',false,era,at,door)
 assert.ok(room(0,0)<room(2,0)&&room(2,0)<room(2,.5)&&room(2,.5)<room(2,1))
 assert.equal(exposure('floor2',false,0,at),0)
 assert.ok(exposure('yard',true,0,at)<exposure('yard',true,0,[0,40,82]))
})
test('Wet steps add splashes on paving, indoor steps stay dry',()=>{
 const s=new Soundscape(),events=[]
 s.clips={};s.play=(...args)=>events.push(args)
 s.step('room',1);assert.equal(events.length,1)
 s.step('paving',1);assert.equal(events.length,3)
 s.muted=true;s.step('soil',1);assert.equal(events.length,3)
})
