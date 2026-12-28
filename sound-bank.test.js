import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cues,rate} from './src/sound-bank.js'
import {water} from './src/city-data.js'
import {Soundscape,broadWater,shorelineSource} from './src/audio.js'

test('Each sound has an isolated region and a nonzero duration',()=>{
 let end=0
 for(const [key,[start,n]] of Object.entries(cues)){
   assert.ok(n>rate*.05,key)
   assert.ok(start-end>=rate*.09,key)
   end=start+n
 }
 assert.equal(Object.keys(cues).length,51)
})
test('Offline editions contain a byte-identical sound bank',()=>{
 const bank=readFileSync('assets/sound-v1.mp3')
 for(const name of ['Block-04','Block-04-Kompakt']){
   const page=readFileSync('dist/'+name+'.html','utf8')
   const data=page.match(/globalThis\.embeddedAudio="([^"]+)"/)
   assert.ok(data&&bank.equals(Buffer.from(data[1],'base64')))
 }
})
test('Footstep takes alternate without repeating the last take',()=>{
 const sound=new Soundscape()
 sound.clips={}
 let previous=''
 sound.play=key=>{
   assert.ok(Object.hasOwn(cues,key))
   assert.notEqual(key,previous)
   previous=key
 }
 for(const floor of ['room','paving','steel','concrete','soil']){
   for(let i=0;i<12;i++)sound.step(floor)
 }
})
test('The pump hall, accident and abandoned building have distinct ambience',()=>{
 const sound=new Soundscape(),active=new Set()
 sound.clips={}
 sound.layer=(id,name,gain)=>{
   assert.ok(Object.hasOwn(cues,name))
   if(gain)active.add(name)
   else active.delete(name)
 }
 sound.switch(0,false,'floor4')
 assert.deepEqual(active,new Set(['plant','pump']))
 sound.switch(1,false,'route')
 assert.deepEqual(active,new Set(['fire','siren']))
 sound.switch(2,false,'house33-1')
 assert.deepEqual(active,new Set(['empty']))
})

test('Water sound projects to the shore, fades with range and falls silent in flight',()=>{
 const banks=[[0,0,100,0,100,80,0,80,0,80]]
 const near=shorelineSource(banks,-1,[-5,1,30])
 assert.deepEqual(near.at,[0,-1,30])
 assert.ok(shorelineSource(banks,-1,[-45,1,30]).gain<near.gain)
 assert.equal(shorelineSource(banks,-1,[-5,60,30]),null)
 assert.equal(shorelineSource(banks,-1,[-60,1,30]),null)
})
test('The yacht club and river port have waves, small city basins stay quiet',()=>{
 const banks=water.filter(broadWater)
 const at=(x,z)=>shorelineSource(banks,-1.1,[x,1.6,z])
 assert.ok(at(1352,-168).at[0]>1360)
 assert.ok(at(612,-266).at[2]>-265)
 assert.equal(at(35,-22),null)
 assert.equal(at(0,0),null)
})
