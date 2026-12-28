import test from 'node:test'
import assert from 'node:assert/strict'
import {textureProfile} from './src/device.js'
import {packReader} from './src/assets.js'
import {indexSurfaces,proximity,colourLayer} from './src/near-textures.js'
import {getSettings} from './src/optics.js'
import {Batch,surface} from './src/geometry.js'

test('Choose textures without changing controls or overriding the offline edition',()=>{
 const auto={online:true,mobile:false}
 assert.equal(textureProfile(auto),'auto')
 for(const hints of [{mobile:true},{memory:4},{economy:true},{connection:{saveData:true}},
   {connection:{effectiveType:'3g'}},{connection:{downlink:2}}]){
   assert.equal(textureProfile({...auto,...hints}),'compact')
   assert.equal(textureProfile({...auto,...hints,hd:true}),'hd')
 }
 assert.equal(textureProfile({...auto,hd:true,compact:true}),'compact')
 assert.equal(textureProfile({online:false,memory:2,economy:true}),'hd')
 assert.equal(textureProfile({online:false,compact:true,hd:true}),'compact')
 assert.equal(getSettings({tier:3}).tier,3)
 assert.equal(getSettings({tier:4}).tier,-1)
})

test('Concurrent WebP reads share one download, keep offsets, and defer the second pack',async()=>{
 const requests=[]
 const load=packReader({a:{size:5,files:{one:[0,2],two:[2,3]}},b:{size:3,files:{three:[0,3]}}},
   async path=>{requests.push(path);return new Response(path==='a'?'12345':'678')})
 assert.equal(await load('assets/one'),null)
 const pair=await Promise.all(['one','two'].map(name=>load('assets/mobile/'+name)))
 assert.deepEqual(requests,['a'])
 assert.equal(pair[0].headers.get('content-type'),'image/webp')
 assert.deepEqual(await Promise.all(pair.map(r=>r.text())),['12','345'])
 assert.equal(await (await load('assets/mobile/three')).text(),'678')
 assert.deepEqual(requests,['a','b'])
})

test('Missing, truncated and interrupted packs fall back to separate textures',async()=>{
 for(const fetch of [async()=>new Response(null,{status:404}),async()=>new Response('x'),async()=>{throw Error('offline')}]){
   const load=packReader({a:{size:2,files:{test:[0,2]}}},fetch)
   assert.equal(await load('assets/mobile/test'),null)
 }
})

test('Nearby texture selection follows floor heights, large walls and negative coordinates',()=>{
 const b=new Batch()
 b.box(-5,2,0,12,3,.1,surface(0xffffff,2))
 const upper=new Batch()
 upper.box(3,16,3,6,.2,6,surface(0xffffff,26))
 b.rooms=new Map([[0,upper.sets]])
 const near=indexSurfaces(b)
 assert.equal(near([-10,2,0]),1<<2)
 assert.equal(near([0,2,0]),1<<2)
 assert.equal(near([3,16,3]),1<<17)
 assert.equal(near([3,8,3]),0)
 assert.equal(near([33,0,0]),0)
 assert.equal(colourLayer(-1),-1)
 assert.equal(colourLayer(21),12)
 assert.equal(colourLayer(19),15)
})

test('A pending upgrade never queues a previous room and failed layers do not loop',async()=>{
 const started=[]
 let finish
 const visit=proximity(i=>{started.push(i);return new Promise((resolve,reject)=>{finish=reject})})
 visit(()=>3,[],0)
 visit(()=>4,[],1)
 assert.deepEqual(started,[0])
 finish(Error('optional'))
 await new Promise(resolve=>setImmediate(resolve))
 visit(()=>1,[],2)
 visit(()=>4,[],3)
 assert.deepEqual(started,[0,2])
 finish(Error('done'))
})
