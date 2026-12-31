import {createReachFilter,stationaryRange,createFrustum,visible} from './src/visibility.js'
import test from 'node:test'
import {createGovernor,pocket,renderScale} from './src/quality.js'
import assert from 'node:assert/strict'
import {textureProfile} from './src/device.js'
import {packReader,uploadBudget} from './src/assets.js'
import {indexSurfaces,proximity,colourLayer} from './src/near-textures.js'
import {getSettings} from './src/optics.js'
import {Batch,surface} from './src/geometry.js'

import {createGround} from './src/ground.js'

test('terrain probe follows grass quality, camera height and scene changes',()=>{
 let allocations=0,draws=0
 const gl=new Proxy({
   createFramebuffer(){allocations++;return {}},
   getExtension(){return null}
 },{get:(object,key)=>object[key]??(()=>{})})
 const quality={grass:0},ground=createGround(gl,()=>({}),quality,{})
 assert.equal(ground.prepareGrass().probe,undefined)
 const visit=(x,y)=>ground.probe([x,y,0],()=>({l:{}}),()=>draws++)
 visit(0,1)
 quality.grass=1
 const {probe,blades,weeds}=ground.prepareGrass()
 assert.ok(probe&&blades&&weeds)
 visit(0,46)
 assert.equal(allocations,0)
 visit(0,45);visit(4,1)
 assert.equal(draws,1)
 quality.grass=0
 visit(30,1)
 assert.equal(draws,1)
 quality.grass=3
 assert.equal(ground.prepareGrass().probe,probe)
 visit(30,1)
 ground.reset();visit(30,1)
 assert.equal(draws,3)
 assert.equal(allocations,1)
})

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
 assert.equal(getSettings({tier:5}).tier,5)
 assert.equal(getSettings({tier:6}).tier,-1)
})

test('Concurrent WebP reads share one download, keep offsets, and defer the second pack',async()=>{
 const requests=[]
 const load=packReader({a:{size:5,files:{one:[0,2],two:[2,3]}},b:{size:3,files:{three:[0,3]}}},
   async path=>{requests.push(path);return new Response(path==='a'?'12345':'678')})
 assert.equal(await load('assets/one'),null)
 assert.equal(load.preload('assets/one'),null)
 const first=load.preload('assets/mobile/one')
 assert.equal(load.preload('assets/mobile/two'),first)
 assert.deepEqual(requests,['a'])
 const pair=await Promise.all(['one','two'].map(name=>load('assets/mobile/'+name)))
 assert.deepEqual(requests,['a'])
 assert.ok(pair.every(part=>part instanceof Blob&&part.type==='image/webp'))
 assert.deepEqual(pair.map(part=>part.size),[2,3])
 assert.deepEqual(await Promise.all(pair.map(r=>r.text())),['12','345'])
 assert.equal(await (await load('assets/mobile/three')).text(),'678')
 assert.deepEqual(requests,['a','b'])
})

test('texture packs release their cache without invalidating pending slices',async()=>{
 let count=0
 const read=packReader({a:{size:3,files:{x:[1,2]}}},async()=>new Response('ab'+(++count)))
 const first=read('assets/mobile/x')
 read.clear()
 assert.equal(await (await first).text(),'b1')
 assert.equal(await (await read('assets/mobile/x')).text(),'b2')
 assert.equal(count,2)
})

test('Missing, truncated and interrupted packs fall back to separate textures',async()=>{
 for(const fetch of [async()=>new Response(null,{status:404}),async()=>new Response('x'),async()=>{throw Error('offline')}]){
   const load=packReader({a:{size:2,files:{test:[0,2]}}},fetch)
   assert.equal(await load.preload('assets/mobile/test'),null)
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

test('Mobile Auto holds 30 Hz, sharpens on faster phones and still backs off under load',()=>{
 const g=createGovernor(3,pocket)
 for(let i=0;i<300;i++)g.sample(1/30)
 assert.equal(g.level,3)
 for(let i=0;i<110;i++)g.sample(1/60)
 assert.equal(g.level,4)
 for(let i=0;i<100;i++)g.sample(.05)
 assert.ok(g.level<3)
 const pixels=390*844
 assert.equal(renderScale(true,-1,1.15,1,pixels),1)
 assert.ok(renderScale(true,2,1,3,pixels)>renderScale(true,-1,1.15,3,pixels))
 assert.equal(renderScale(false,2,1,2,pixels),2)
 assert.equal(renderScale(true,3,.72,1,pixels),.72)
})

test('A phone capped at 30 Hz can leave emergency resolution after loading, without cycling',()=>{
 const g=createGovernor(3,pocket)
 const run=(ms,count)=>{for(let i=0;i<count;i++)g.sample(ms/1000)}
 run(60,100)
 assert.equal(g.level,0)
 run(1000/30,1000)
 assert.equal(g.level,3)
 run(60,100)
 run(1000/30,1000)
 assert.equal(g.level,0)
})

test('Completed detail uploads let Auto recover only on a steady phone',()=>{
 const g=createGovernor(3,pocket)
 const run=(ms,n)=>{for(let i=0;i<n;i++)g.sample(ms/1000)}
 run(60,100);run(1000/30,1000);run(60,100)
 assert.equal(g.level,0)
 g.detailReady()
 run(1000/30,45)
 assert.equal(g.level,0)
 run(1000/30,170)
 assert.equal(g.level,3)
 run(60,100);run(1000/30,1000)
 assert.equal(g.level,0)
 const weak=createGovernor(1,pocket)
 weak.detailReady()
 for(let i=0;i<260;i++)weak.sample(.05)
 assert.equal(weak.level,0)
 const laptop=createGovernor(1)
 laptop.detailReady()
 for(let i=0;i<100;i++)laptop.sample(1/30)
 assert.equal(laptop.level,1)
})

test('Mobile uploads share a frame budget and oversized layers cannot stall the queue',async()=>{
 const frames=[],done=[]
 const reserve=uploadBudget(4,fn=>frames.push(fn))
 const requests=[1,3,4,5,1,1,2].map(async(size,i)=>{await reserve(size);done.push(i)})
 await Promise.resolve()
 assert.deepEqual(done,[])
 for(const end of [2,3,4,7]){
   assert.equal(frames.length,1)
   frames.shift()()
   await Promise.resolve()
   assert.equal(done.length,end)
 }
 await Promise.all(requests)
 assert.deepEqual(done,[0,1,2,3,4,5,6])
 assert.equal(frames.length,0)
})

test('Laptop Auto keeps low detail sharp at a steady 30 Hz but reacts to missed frames',()=>{
 const g=createGovernor(2)
 for(let i=0;i<600;i++)g.sample(i%40===0?.05:i%2?.0334:.0333)
 assert.equal(g.level,2)
 for(let i=0;i<200;i++)g.sample(i%5===0?.05:1/30)
 assert.equal(g.level,0)
 for(let i=0;i<700;i++)g.sample(1/30)
 assert.equal(g.level,2)
 for(let i=0;i<100;i++)g.sample(.06,true)
 for(let i=0;i<700;i++)g.sample(1/30)
 assert.equal(g.level,0)
})

test('Finishing laptop uploads separates startup stalls from the steady 30 Hz sample',()=>{
 const g=createGovernor(2)
 for(let i=0;i<34;i++)g.sample(i%8===0?.066:1/30)
 g.detailReady()
 for(let i=0;i<150;i++)g.sample(1/30)
 assert.equal(g.level,2)
 for(let i=0;i<16;i++)g.sample(.06)
 assert.equal(g.level,0)
 // A slow GPU must still trigger the 16-frame emergency response.
 const struggling=createGovernor(2)
 for(let i=0;i<15;i++)struggling.sample(.06)
 struggling.detailReady()
 struggling.sample(.06)
 assert.equal(struggling.level,0)
 const slow=createGovernor(2)
 slow.detailReady()
 for(let i=0;i<50;i++)slow.sample(i%5===0?.05:1/30)
 assert.equal(slow.level,1)
})

test('Only the first borderline 30 Hz window after uploads needs confirmation',()=>{
 for(const misses of [3,6,7,12]){
  const g=createGovernor(2)
  for(let i=0;i<30;i++)g.sample(1/30)
  g.detailReady()
  const measure=()=>{for(let i=0;i<50;i++)g.sample(i<misses?.05:1/30)}
  measure()
  if(misses<=6){
   assert.equal(g.level,2)
   measure()
  }
  assert.ok(g.level<2)
 }
})

test('Remembered emergency resolution recovers gradually on a capped laptop',()=>{
 const g=createGovernor(0)
 for(let i=0;i<199;i++)g.sample(1/30)
 assert.equal(g.level,0)
 g.sample(1/30)
 assert.equal(g.level,1)
 for(let i=0;i<600;i++)g.sample(1/30)
 assert.equal(g.level,2)
})

test('Outdoor tile selection keeps every reachable part across walks, jumps and convoy loads',()=>{
 const select=createReachFilter(),tile=(x,z,reach)=>({box:{min:[x,-1,z],max:[x+8,10,z+8]},reach})
 const edge=tile(58,0,42),permanent=tile(900,0,Infinity),unbounded={box:null,reach:1}
 const scene=[edge,permanent,unbounded]
 for(let x=-800;x<=800;x+=32)for(let z=-500;z<=500;z+=32)scene.push(tile(x,z,105))
 const first=select(scene,[0,1,0])
 assert.ok(first.length<scene.length)
 assert.ok(first.includes(edge))
 assert.equal(select(scene,[16,1,-16]),first)
 const bus=tile(-8,-8,520)
 scene.unshift(bus)
 assert.equal(select(scene,[0,1,0])[0],bus)
 for(const [x,z] of [[-16,16],[-17,16],[-32,32],[712,-350],[728,-366],[741,-371],[0,0]]){
   const candidates=select(scene,[x,2,z])
   const inRange=({box,reach})=>!box||Math.hypot(Math.max(0,box.min[0]-x,x-box.max[0]),Math.max(0,box.min[2]-z,z-box.max[2]))<=reach
   assert.deepEqual(candidates.filter(inRange),scene.filter(inRange))
 }
 const room=[unbounded]
 assert.equal(select(room,[0,0,0]),room)
})

test('Prepared planes match single-box culling across view changes and boundary contacts',()=>{
 const prepare=createFrustum(),mirror=createFrustum()
 const m=Float32Array.of(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1)
 const original=m.slice(),reflected=mirror(m)
 for(const angle of [0,.4,1.8,3.2,5.7]){
   m[0]=m[10]=Math.cos(angle);m[2]=Math.sin(angle);m[8]=-m[2]
   const testBox=prepare(m)
   for(const x of [-3,-2,-1,0,1,1+Number.EPSILON,2])for(let z=-4;z<=4;z++){
     const box={min:[x,-.4,z],max:[x+1,.7,z+1]}
     assert.equal(testBox(box),visible(box,m))
     assert.equal(reflected(box),visible(box,original))
   }
 }
})

test('Interrupted optional texture packs share one retry after reconnection',async()=>{
 let count=0,waiting=0,back
 const online=new Promise(resolve=>{back=resolve})
 const load=packReader({a:{size:4,files:{x:[0,2],y:[2,2]}}},async()=>{
   if(++count===1)throw Error('disconnected')
   return new Response('abcd')
 },()=>{waiting++;return online})
 const first=load('assets/mobile/x'),second=load('assets/mobile/y')
 await Promise.resolve()
 await Promise.resolve()
 assert.equal(count,1)
 assert.equal(waiting,1)
 back()
 assert.equal(await (await first).text(),'ab')
 assert.equal(await (await second).text(),'cd')
 assert.equal(count,2)
})

test('An interrupted pack retries at most once and HTTP errors never wait for reconnection',async()=>{
 for(const status of [0,404,200]){
   let count=0,waiting=0
   const load=packReader({a:{size:4,files:{x:[0,2]}}},async()=>{
     count++
     if(!status)throw Error('disconnected')
     return new Response('x',{status})
   },()=>{waiting++;return Promise.resolve()})
   assert.equal(await load('assets/mobile/x'),null)
   assert.equal(count,status?1:2)
   assert.equal(waiting,status?0:1)
 }
})

test('Mobile Auto confirms recurring missed refreshes at 30 Hz before reducing resolution',()=>{
 const g=createGovernor(3,pocket)
 const window=period=>{for(let i=0;i<50;i++)g.sample(i%period===0?.05:1/30,true)}
 window(5)
 window(25)
 window(5)
 assert.equal(g.level,3)
 window(5)
 assert.equal(g.level,2)
 for(let i=0;i<300;i++)g.sample(1/30)
 assert.equal(g.level,3)
})

test('Pan cache needs an unchanged eye, detail level, scene and convoy',()=>{
 const state=stationaryRange(),parts=[{}],eye=[1,2,3]
 const check=(list,level,column)=>{
  assert.equal(state(list,eye,level,column),'moving')
  assert.equal(state(list,[...eye],level,column),'build')
  assert.equal(state(list,eye,level,column),'reuse')
 }
 check(parts,.5,false)
 for(let i=0;i<3;i++){eye[i]+=.001;check(parts,.5,false)}
 check(parts,.35,false)
 check(parts,.35,true)
 parts.unshift({})
 check(parts,.35,true)
 check([...parts],.35,true)
})

test('Pressure leaves a frame for input without starving queued detail work',async()=>{
 const frames=[],done=[]
 let busy=true
 const reserve=uploadBudget(4,fn=>frames.push(fn),()=>busy)
 const tasks=[1,1,Infinity,2,2].map((bytes,i)=>reserve(bytes).then(()=>done.push(i)))
 for(const count of [0,1,1,2,2,3]){
  frames.shift()()
  await Promise.resolve()
  assert.equal(done.length,count)
 }
 busy=false
 frames.shift()()
 await Promise.all(tasks)
 assert.deepEqual(done,[0,1,2,3,4])
 assert.equal(frames.length,0)
})
