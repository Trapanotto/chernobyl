import test from 'node:test'
import assert from 'node:assert/strict'
import {yaniv,trainPos,yanivViews,yanivExterior,yanivBlock,inYanivArea} from './src/yaniv.js'
import {radiationLevel,Soundscape} from './src/audio.js'
import {named,study,featured} from './src/town-plans.js'
import {homeSpawn,homeBlocked,buildHome} from './src/homes.js'
import {cityBlocked,nearbyHouse} from './src/prypjat.js'
import {recordAt,files,drawingFor} from './src/fieldbook.js'
import {Batch} from './src/geometry.js'

const yanB=named(yaniv.id)

test('Bahnhof Janow and everyday landmark featured indices stay intact',()=>{
 assert.equal(yanB.n,1)
 assert.equal(featured[21],yaniv.id)
 assert.equal(featured[22],84141641)
 assert.equal(featured[23],84141661)
 assert.equal(featured[24],84141285)
 assert.equal(featured[25],84141463)
 assert.equal(nearbyHouse(yanB.entry.out),yanB)
 assert.ok(inYanivArea(yaniv.x,yaniv.z))
})

test('Yaniv station view stays clear while DR1A train blocks siding in all eras',()=>{
 for(const era of [0,1,2]){
  assert.ok(!cityBlocked(null,yanivViews.bahnhof.x,yanivViews.bahnhof.z,era))
  assert.ok(yanivBlock(trainPos.x,trainPos.z))
  assert.ok(cityBlocked(null,trainPos.x,trainPos.z,era))
 }
})

test('Yaniv, kindergarten, greenhouse and clinics stay valid across all eras',()=>{
 for(const id of [yaniv.id,84141641,84141661,84141285,84141463]){
  const b=named(id)
  for(let f=0;f<b.n;f++){
   const m=study(b,f)
   assert.equal(m.discarded,0,'discarded '+id+' f='+f)
   const base=buildHome(b.key,f,0).barriers.obstacles
   for(const era of [0,1,2]){
    const {batch,barriers}=buildHome(b.key,f,era)
    assert.deepEqual(barriers.obstacles,base)
    for(const a of Object.values(batch.sets))assert.ok(a.every(Number.isFinite))
    const p=homeSpawn(b,f,m.rooms[0])
    assert.equal(recordAt(p,m),14)
    assert.ok(!homeBlocked(barriers,p.x,p.z,[],p),'Blocked spawn '+id+' f='+f+' era '+era)
   }
  }
 }
})

test('Dosimeter radiation proxy scales near Unit 4 and shuts off outside 1986 accident era',()=>{
 assert.equal(radiationLevel({site:true,x:8,z:-2},0),0)
 assert.equal(radiationLevel({site:true,x:8,z:-2},2),0)
 const close=radiationLevel({site:true,x:10,z:0},1)
 const far=radiationLevel({site:true,x:400,z:300},1)
 assert.ok(close>far&&far>0)
 assert.ok(radiationLevel({house:1},1,783440881,'sluice')>radiationLevel({house:1},1,783440881,'triage'))
 assert.ok(radiationLevel({house:1},1,11578989,'pharmacy')>0)
 assert.equal(radiationLevel({house:1},1,84141647,'flat'),0)
})

test('Yaniv exterior is deterministic and fieldbook tab 14 has valid SVG',()=>{
 for(const late of [false,true]){
  const a=new Batch(),b=new Batch()
  yanivExterior(a,late);yanivExterior(b,late)
  for(const [name,values] of Object.entries(a.sets)){
   assert.deepEqual(values,b.sets[name])
   assert.ok(values.every(Number.isFinite))
  }
 }
 assert.ok(files.length>=15)
 const svg=drawingFor(14)
 assert.ok(svg.startsWith('<svg')&&svg.includes('Janow')&&svg.includes('ДР1А'))
})

test('Sound startup skips muted sessions and cleans up failed graphs before retry',async t=>{
 const saved=globalThis.AudioContext
 t.after(()=>{if(saved)globalThis.AudioContext=saved;else delete globalThis.AudioContext})
 let created=0,closed=0
 globalThis.AudioContext=class{
   constructor(){created++}
   async resume(){throw Error('blocked')}
   async close(){closed++}
 }
 const sound=new Soundscape()
 sound.muted=true
 await sound.start()
 assert.equal(created,0)
 sound.muted=false
 await assert.rejects(sound.start(),/createGain/)
 assert.equal(sound.ctx,null)
 assert.equal(sound.muted,true)
 assert.equal(closed,1)
 sound.initialize=()=>{}
 sound.muted=false
 await assert.rejects(sound.start(),/blocked/)
 assert.equal(closed,2)
 assert.equal(sound.ctx,null)
 globalThis.AudioContext=class{state='running'}
 sound.muted=false
 await sound.start()
 assert.equal(sound.ctx.state,'running')
})
