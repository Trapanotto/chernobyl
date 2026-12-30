import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {groups,groupOf,only,prune} from './src/surface-groups.js'
import {createProgress} from './src/assets.js'
import {materialFor} from './src/shaders.js'
import {Batch,surface} from './src/geometry.js'
import {instanceBands,sortOut,squares,partition,tileSize,gravelPatches,gravelDetail} from './src/visibility.js'
import {panorama,radiance,rgbeRows} from './src/sky.js'
import {compact} from './src/compact.js'
import {block} from './tools/preload.mjs'

test('small loading steps share a paint without postponing the next frame indefinitely',async t=>{
 let now=0,frames=0
 t.mock.method(performance,'now',()=>now)
 const prior=globalThis.requestAnimationFrame
 t.after(()=>{if(prior)globalThis.requestAnimationFrame=prior;else delete globalThis.requestAnimationFrame})
 globalThis.requestAnimationFrame=fn=>{frames++;queueMicrotask(fn)}
 const progress=createProgress(()=>{})
 await progress.breathe()
 assert.equal(frames,1)
 for(now=1;now<=8;now++)await progress.breathe()
 assert.equal(frames,2)
})
test('loading continues when a hidden page suspends animation frames',async t=>{
 let cancelled
 for(const name of ['requestAnimationFrame','cancelAnimationFrame']){
   const prior=globalThis[name]
   t.after(()=>{if(prior)globalThis[name]=prior;else delete globalThis[name]})
 }
 globalThis.requestAnimationFrame=()=>42
 globalThis.cancelAnimationFrame=id=>{cancelled=id}
 await createProgress(()=>{}).breathe()
 assert.equal(cancelled,42)
})
test('the page asks for every module at once',()=>{
 assert.ok(readFileSync('index.html','utf8').replaceAll('\r\n','\n').includes(block()),'run node tools/preload.mjs')
})
test('packed textures and sky exist and match their list',()=>{
 for(const name of compact)assert.ok(existsSync('assets/offline/'+name.replace('.jpg','.webp')),name)
 assert.equal(readdirSync('assets/offline').filter(n=>n.endsWith('.webp')).length,compact.size)
 const sky='assets/evening_road_01_puresky_2k.hdr';assert.ok(gunzipSync(readFileSync(sky+'.gz')).equals(readFileSync(sky)))
})
test('every surface belongs to one group',()=>{
 for(let k=-144;k<=54;k++)assert.ok(groups.includes(groupOf(k)))
 for(const g of groups)assert.equal(groupOf(g),g)
 assert.equal(groupOf(-20),0);assert.equal(groupOf(18),12);assert.equal(groupOf(19),19);assert.equal(groupOf(38),32);assert.equal(groupOf(50),48)
})
test('a group shader answers settled comparisons and keeps open ones',()=>{
 const source='float kind=mat.x;if(kind==50.)a();if(kind==49.||kind>25.5)b();if(kind<0.)c();if(kind==19.)d();'
 assert.equal(only(source,48),'float kind=mat.x;if(kind==50.)a();if(kind==49.||true)b();if(false)c();if(false)d();')
 assert.ok(only(source,19).startsWith('const float kind=19.;'))
 for(const g of groups){const text=materialFor(true,2,false,g);assert.ok(text.includes('void main'));if(![19,36,37,55,56].includes(g))assert.ok(!/kind==(19|36|37|55|56)\./.test(text))}
})
test('shader comparisons agree with every integer material in each range',()=>{
 const comparisons={'==':(x,n)=>x===n,'!=':(x,n)=>x!==n,'<':(x,n)=>x<n,'>':(x,n)=>x>n,'<=':(x,n)=>x<=n,'>=':(x,n)=>x>=n}
 for(const group of groups){
   const members=Array.from({length:257},(_,i)=>i-200).filter(k=>groupOf(k)===group)

   for(const [op,compare] of Object.entries(comparisons)){
     for(const n of [-201,-200,-199.5,-1,0,11,11.5,12,19,25,26,31,32,36,37,47,48,50,51,54,55,56]){
       const expr='kind'+op+n,values=members.map(k=>compare(k,n))
       const expected=values.every(Boolean)?'true':values.some(Boolean)?expr:'false'
       assert.equal(only(expr,group),expected,group+' / '+expr)
     }
   }
 }
})
test('sorting instances loses none and keeps their order',()=>{
 const data=new Float32Array(20*60);for(let i=0;i<60;i++){data[i*20]=1;data[i*20+3]=i%3*20;data[i*20+12]=i*7;data[i*20+16]=i}
 const lists=sortOut(data,(a,i)=>groupOf(a[i+3]));assert.deepEqual(lists.map(l=>l[0]).sort((a,b)=>a-b),[0,12,32])
 const storage=lists[0][1].buffer
 assert.notEqual(storage,data.buffer)
 assert.equal(storage.byteLength,data.byteLength)
 let offset=0
 for(const [,list] of lists){
   assert.equal(list.buffer,storage)
   assert.equal(list.byteOffset,offset)
   offset+=list.byteLength
 }
 assert.equal(offset,data.byteLength)
 for(const [,l] of lists)for(let i=20;i<l.length;i+=20)assert.ok(l[i+16]>l[i-4])
 assert.equal(squares(data,48),partition(data,48).groups.length)
 assert.equal(sortOut(data,()=>2)[0][1],data)
})

test('A single scatter preserves shader and distance order, including the highest material',()=>{
 const data=new Float32Array(20*groups.length*6)
 for(let i=0;i<data.length/20;i++){
   data[20*i+3]=groups[i%groups.length]
   data[20*i+16]=i
   const band=Math.floor(i/groups.length)%3
   data[20*i+4*band]=[.05,.2,1][band]
 }
 const shaders=sortOut(data,(a,i)=>groupOf(a[i+3]))
 assert.deepEqual(instanceBands(data,false),shaders.map(([k,list])=>[k,list,Infinity]))
 const expected=shaders.flatMap(([k,list])=>sortOut(list,(a,i)=>Math.floor(a[i+16]/groups.length)%3)
   .map(([band,part])=>[k,part,[42,105,Infinity][band]]))
 assert.deepEqual(instanceBands(data,true),expected)
})

test('sorting raw geometry rounds material and distance thresholds exactly like a GPU buffer',()=>{
 const raw=[]
 for(const size of [.11999999999,.12,.12000001,.3999999999,.4,.40001]){
   for(const id of [-3,0,11.50000001,19,32,50.5,56,72]){
     raw.push(size,0,0,id,0,0,0,0,0,0,0,0,0,0,0,0,raw.length,0,0,1)
   }
 }
 const gpu=new Float32Array(raw)
 for(const sized of [true,false]){
   assert.deepEqual(instanceBands(raw,sized),instanceBands(gpu,sized))
   assert.ok(instanceBands(raw.slice(0,20),sized)[0][1] instanceof Float32Array)
 }
})

test('Compact offline edition embeds the complete mobile texture set and smaller HDR sky',()=>{
 const html=readFileSync('dist/Block-04-Kompakt.html','utf8')
 assert.ok(html.includes('data-textures="compact"'))
 assert.ok(html.includes('import "block04/main.js"'))
 assert.ok(!html.includes('src="src/main.js"'))
 const marker='<script>globalThis.embeddedTextures=',start=html.indexOf(marker)
 assert.ok(start>=0)
 const images=JSON.parse(html.slice(start+marker.length,html.indexOf('</script>',start)))
 const files=readdirSync('assets/mobile').filter(name=>name.endsWith('.webp'))
 for(const name of files){
   const data=images[name.replace('.webp','.jpg')]
   assert.ok(data?.startsWith('data:image/webp;base64,'),name)
   assert.ok(Buffer.from(data.split(',')[1],'base64').equals(readFileSync('assets/mobile/'+name)),name)
 }
 assertSky(images[panorama],'assets/mobile/')
})

function assertSky(uri,folder){
 const bytes=gunzipSync(Buffer.from(uri.split(',')[1],'base64'))
 assert.deepEqual(radiance(bytes),radiance(readFileSync(folder+panorama)))
}

test('Full offline edition retains every sample of the high resolution sky',()=>{
 const html=readFileSync('dist/Block-04.html','utf8')
 const marker='"'+panorama+'":"data:application/gzip;base64,',start=html.indexOf(marker)
 assert.ok(start>=0)
 const data=start+marker.length
 assertSky('data:application/gzip;base64,'+html.slice(data,html.indexOf('"',data)),'assets/')
})

test('A missing or unreadable packed map falls back once and resizes the original',async t=>{
 const {picture}=await import('./src/assets.js')
 const file='blue_metal_plate_Diffuse.jpg',urls=[]
 let closed=0
 t.mock.method(globalThis,'fetch',async url=>{
  urls.push(url)
  if(url.endsWith('.jpg'))return new Response('original')
  return urls.length===1?new Response(null,{status:404}):new Response('broken')
 })
 t.after(()=>{delete globalThis.createImageBitmap})
 globalThis.createImageBitmap=async (source,options)=>{
  if(options)return [options.resizeWidth,options.resizeHeight]
  if(await source.text()!=='original')throw Error('decode')
  return {width:1024,height:1024,close(){closed++}}
 }
 for(let i=0;i<2;i++)assert.deepEqual(await picture(file,512),[512,512])
 assert.equal(closed,2)
 assert.deepEqual(urls,Array(2).fill(['assets/offline/blue_metal_plate_Diffuse.webp','assets/'+file]).flat())
})

test('Missing or damaged embedded assets never trigger external requests',async t=>{
 const {picture,panoramaBytes}=await import('./src/assets.js')
 const urls=[],native=Uint8Array.fromBase64
 if(native){
   Uint8Array.fromBase64=undefined
   t.after(()=>{Uint8Array.fromBase64=native})
 }
 t.mock.method(globalThis,'fetch',async url=>{urls.push(url);throw Error('damaged')})
 globalThis.embeddedTextures={'blue_metal_plate_Diffuse.jpg':'data:image/webp;base64,AA=='}
 t.after(()=>{delete globalThis.embeddedTextures})
 await assert.rejects(panoramaBytes('sky.hdr'),/Offline-Ausgabe/)
 await assert.rejects(picture('blue_metal_plate_Diffuse.jpg',512),/damaged/)
 assert.deepEqual(urls,['data:image/webp;base64,AA=='])
})

test('The compact offline plant worker can build every model without the page import map',async t=>{
 const html=readFileSync('dist/Block-04-Kompakt.html','utf8')
 const url=html.match(/globalThis\.embeddedPlantsWorker="([^"]+)"/)?.[1]
 assert.ok(url?.startsWith('data:text/javascript'))
 const {species}=await import('./src/flora.js')
 let result
 globalThis.self={postMessage(list,transfer){result={list,transfer}}}
 t.after(()=>{delete globalThis.self})
 await import(url)
 assert.equal(result.list.length,species.length)
 assert.deepEqual(result.transfer,result.list.flatMap(m=>[m.near.buffer,m.mid.buffer,m.nearIndices.buffer,m.midIndices.buffer]))
})

test('Tile selection matches full counts and contiguous batches upload without a copy',()=>{
 for(const n of [1,2,35,100,500]){
  const data=new Float32Array(20*n)
  for(let i=0;i<n;i++)data[20*i+12]=12*i-240
  assert.equal(partition(data,36).data,data)
  for(const vertices of [36,100,288,8192])for(const minimum of [3500,9000]){
   let side=36
   for(let count;side<300&&(count=squares(data,side))>1&&n*vertices/count<minimum;)side*=2
   assert.equal(tileSize(data,36,vertices,minimum),side)
  }
 }
 const mixed=new Float32Array(60)
 mixed[32]=120
 const packed=partition(mixed,36)
 assert.notEqual(packed.data,mixed)
 assert.equal(packed.data[52],120)
 assert.equal(mixed[32],120)
})

test('packing mixed long and short runs preserves all instance attributes in tile order',()=>{
 const tiles=[...Array(9).fill(-1),2,-1,...Array(8).fill(2),0,-1]
 const data=new Float32Array(tiles.length*20)
 tiles.forEach((tile,k)=>{data.fill(k,k*20,k*20+20);data[k*20+12]=tile*36})
 const expected=[-1,2,0].flatMap(tile=>tiles.flatMap((t,k)=>t===tile?[...data.slice(20*k,20*k+20)]:[]))
 for(const input of [data,Array.from(data)]){
   const packed=partition(input,36)
   assert.deepEqual([...packed.data],expected)
   assert.deepEqual(packed.groups.map(g=>[g.start,g.size]),[[0,11],[220,9],[400,1]])
 }
})

test('Web sky preserves every mobile HDR sample and rejects truncated planes',async()=>{
 const {deltaSky}=await import('./tools/pack-sky.mjs')
 const source=readFileSync('assets/mobile/'+panorama),packed=deltaSky(source)
 assert.ok(packed.subarray(0,14).toString().startsWith('#?BLOCK04-D2\n'))
 const raw=rgbeRows(source),decoded=rgbeRows(packed)
 for(let y=0;y<raw.h;y++)assert.deepEqual(decoded.read(y),raw.read(y))
 assert.deepEqual(radiance(packed),radiance(source))
 assert.throws(()=>radiance(packed.subarray(0,-1)),/HDR-Daten/)
})

test('Legacy sky rows and green residuals preserve wraparound and restart independently',async()=>{
 const {deltaSky}=await import('./tools/pack-sky.mjs')
 const legacy=Buffer.concat([Buffer.from('#?BLOCK04-D1\n-Y 2 +X 2\n'),
   Buffer.from([255,1,0,255, 0,255,255,1, 128,128,1,254, 127,1,128,255])])
 for(const data of [legacy,deltaSky(legacy)]){
   const {read}=rgbeRows(data)
   assert.deepEqual([...read(1)],[0,255,255,0,1,255,128,127])
   assert.deepEqual([...read(0)],[255,0,0,255,128,0,127,128])
 }
})

test('HD web sky tries the lossless pack, then the original gzip on damaged downloads',async t=>{
 const previous=globalThis.document
 globalThis.document={getElementById:id=>id==='texturePacks'?{textContent:'{}'}:null}
 t.after(()=>{if(previous===undefined)delete globalThis.document;else globalThis.document=previous})
 const {panoramaBytes}=await import('./src/assets.js?hd-sky')
 const requests=[]
 t.mock.method(globalThis,'fetch',async url=>{
   requests.push(url)
   return new Response(url.endsWith('.d2.gz')?'broken':readFileSync(url))
 })
 const data=await panoramaBytes(panorama)
 assert.deepEqual(requests,['assets/'+panorama+'.d2.gz','assets/'+panorama+'.gz'])
 assert.ok(readFileSync('assets/'+panorama).equals(data))
})

test('offline sign painter loads without an import map and falls back without OffscreenCanvas',async t=>{
 const html=readFileSync('dist/Block-04-Kompakt.html','utf8')
 const url=html.match(/globalThis\.embeddedDecalsWorker="([^"]+)"/)?.[1]
 assert.ok(url?.startsWith('data:text/javascript'))
 const messages=[],old=globalThis.self
 globalThis.self={postMessage:value=>messages.push(value)}
 t.after(()=>{if(old===undefined)delete globalThis.self;else globalThis.self=old})
 await import(url)
 await self.onmessage({data:.5})
 assert.deepEqual(messages,['started',null])
})

test('native offline decoding preserves file type and bytes without URL requests',async t=>{
 const {picture,archive}=await import('./src/assets.js')
 const prior=Uint8Array.fromBase64,bitmap=globalThis.createImageBitmap
 t.after(()=>{
   delete globalThis.embeddedTextures
   if(prior)Uint8Array.fromBase64=prior;else delete Uint8Array.fromBase64
   if(bitmap)globalThis.createImageBitmap=bitmap;else delete globalThis.createImageBitmap
 })
 Uint8Array.fromBase64=base64=>new Uint8Array(Buffer.from(base64,'base64'))
 t.mock.method(globalThis,'fetch',()=>assert.fail('Unexpected fetch'))
 t.mock.method(Response.prototype,'blob',()=>assert.fail('Inline bytes should go directly into a Blob'))
 const compressed=gzipSync(Buffer.from([1,2,3,255])).toString('base64')
 globalThis.embeddedTextures={'test.jpg':'data:image/webp;base64,AP8B','test.gz':'data:application/gzip;base64,'+compressed}
 assert.deepEqual([...await archive('test.gz')],[1,2,3,255])
 globalThis.createImageBitmap=async blob=>{
   assert.equal(blob.type,'image/webp')
   assert.deepEqual([...new Uint8Array(await blob.arrayBuffer())],[0,255,1])
   return {width:8,height:8}
 }
 assert.equal((await picture('test.jpg',8)).width,8)
})

test('Reserved city batches grow without losing transforms or uploading spare capacity',()=>{
 const plain=new Batch(),packed=new Batch({box:1,pipe:10})
 const paint=surface(0x667788,3,.37,.18)
 for(const b of [plain,packed]){
   for(let i=0;i<1030;i++)b.box(i*.17,.25,-i*.3,1.2,2.4,.2,paint)
   b.shape('pipe',1,2,3,4,5,6,paint)
   b.shape('globe',1,2,3,4,5,6,paint)
   b.finishInstances()
 }
 assert.deepEqual(Object.keys(packed.sets),Object.keys(plain.sets))
 for(const key of ['box','pipe']){
   assert.deepEqual(packed.sets[key],new Float32Array(plain.sets[key]))
   assert.deepEqual(instanceBands(packed.sets[key],true),instanceBands(plain.sets[key],true))
 }
 assert.deepEqual(packed.sets.globe,plain.sets.globe)
})

test('Tile uploads may borrow old buffers but never overwrite source instances',()=>{
 const input=new Float32Array(60)
 input[12]=3;input[32]=40;input[52]=7
 const original=input.slice(),expected=partition(input,20)
 const scratch=new Float32Array(100).fill(-1)
 const packed=partition(input,20,scratch)
 assert.equal(packed.data.buffer,scratch.buffer)
 assert.equal(scratch[60],-1)
 assert.deepEqual(packed,expected)
 for(const unavailable of [input,input.subarray(0),scratch.subarray(0,59)]){
   const result=partition(input,20,unavailable)
   assert.deepEqual(result,expected)
   assert.notEqual(result.data.buffer,unavailable.buffer)
 }
 assert.deepEqual(input,original)
})

test('A packed city mesh can stage successive tile uploads without corrupting later bands',()=>{
 const mesh=new Float32Array(6*20)
 for(let i=0;i<6;i++){
   mesh[i*20+3]=i%2?12:0
   mesh[i*20+12]=[3,4,50,55,7,9][i]
 }
 const bands=instanceBands(mesh,true)
 assert.equal(bands.length,2)
 const expected=bands.map(([,values])=>partition(values,20))
 for(const [i,[,values]] of bands.entries()){
   const upload=partition(values,20,mesh)
   assert.equal(upload.data.buffer,mesh.buffer)
   assert.deepEqual(upload,expected[i])
 }
})

test('Native half-float sky uploads preserve every sample in both panorama sizes',async()=>{
 const {skyForUpload}=await import('./src/sky.js')
 for(const folder of ['assets/mobile/','assets/']){
   const bytes=readFileSync(folder+panorama)
   const original=radiance(bytes),upload=skyForUpload(bytes)
   assert.equal(upload.pixels.byteLength,original.pixels.byteLength/(globalThis.Float16Array?2:1))
   assert.equal(upload.pixels.findIndex((value,i)=>value!==original.pixels[i]),-1)
 }
})

test('Preparing the hall in slices preserves geometry and collisions across a second visit',async()=>{
 const {buildWorld,worldInParts}=await import('./src/world.js')
 const work=worldInParts(0)
 assert.deepEqual(work.next(),{done:false,value:undefined})
 // Building a different era must not disturb a paused visit.
 buildWorld(2)
 let step,pauses=1
 while(!(step=work.next()).done){
   assert.equal(step.value,undefined)
   pauses++
 }
 assert.ok(pauses>1)
 const expected=buildWorld(0)
 assert.deepEqual(step.value.batch.sets,expected.batch.sets)
 assert.deepEqual([...step.value.barriers],[...expected.barriers])
})

test('Compact hall buffers preserve GPU values and barriers in all three eras',async()=>{
 const {buildWorld}=await import('./src/world.js')
 for(const era of [0,1,2]){
   const normal=buildWorld(era),packed=buildWorld(era,true)
   assert.ok(packed.batch.sets.box instanceof Float32Array)
   assert.deepEqual(Object.keys(packed.batch.sets),Object.keys(normal.batch.sets))
   for(const [key,values] of Object.entries(normal.batch.sets)){
     assert.deepEqual(Float32Array.from(packed.batch.sets[key]),Float32Array.from(values),key)
   }
   assert.deepEqual([...packed.barriers],[...normal.barriers])
 }
})

test('Material variants skip only unreachable bodies while preserving nested else and macros',()=>{
 const source='if(false){a();if(x){b();}/* } */}else if(x){if(false){c();}else{d();}}'
 assert.equal(prune(source),'if(false){}else if(x){if(false){}else{d();}}')
 for(const keep of ['if(false||x){live();}','if(false){\n#define N 3\n}','if(false){']){
   assert.equal(prune(keep),keep)
 }
 assert.equal(only('kind==33.||kind==32.',33),'true||false')
 for(const group of [...groups,33]){
   const shader=materialFor(false,0,group===33,group)
   assert.ok(shader.length<85000)
   assert.ok(shader.includes('const int zone=0;'))
   assert.ok(materialFor(true,2,group===33,group).includes('const int zone=2;'))
 }
})

test('Street gravel patches keep every instance inside its parent GPU span',()=>{
 const data=new Float32Array(240*20)
 for(let i=0;i<240;i++){
  const offset=i*20
  data[offset]=data[offset+5]=data[offset+10]=.125
  data[offset+12]=(i%3-1)*36+((i*7)%32)
  data[offset+14]=(i*13)%32
  data[offset+19]=i
 }
 const packed=partition(data,36)
 const before=packed.data.slice()
 gravelPatches(packed.data,packed.groups)
 for(const g of packed.groups){
  assert.ok(g.patches.length>1)
  let cursor=g.start
  const ids=new Set()
  for(const patch of g.patches){
   assert.equal(patch.start,cursor)
   for(let k=0;k<patch.size;k++,cursor+=20){
    const id=packed.data[cursor+19]
    ids.add(id)
    assert.deepEqual(packed.data.slice(cursor,cursor+20),data.slice(id*20,id*20+20))
    for(let axis=0;axis<3;axis++){
     const position=packed.data[cursor+12+axis]
     assert.ok(patch.min[axis]<=position&&patch.max[axis]>=position)
    }
   }
  }
  assert.equal(cursor,g.start+g.size*20)
  assert.equal(ids.size,g.size)
  for(let i=g.start;i<cursor;i+=20)assert.ok(ids.has(before[i+19]))
 }
})

test('Pavement detail follows the nearest patch edge on both economy tiers',()=>{
 const patch={min:[-9,0,-9],max:[0,1,0]}
 for(const fine of [.5,.35])for(const loose of [false,true]){
  const detail=(x,y,z)=>gravelDetail(patch,[x,y,z],fine,loose)
  const near=(loose?15:38)*fine
  assert.equal(detail(-3,.5,-3),2)
  assert.equal(detail(near,1,0),2)
  assert.equal(detail(near+.01,1,0),1)
  assert.equal(detail(40*fine,1,0),1)
  assert.equal(detail(40*fine,1,1),0)
  assert.equal(detail(0,2+40*fine,0),0)
 }
})

test('Streaming HDR reuses a bounded strip and preserves the final partial row group',async()=>{
 const {skyStrips,skyForUpload}=await import('./src/sky.js')
 const bytes=readFileSync('assets/mobile/'+panorama)
 const {pixels}=skyForUpload(bytes),{w,h,next}=skyStrips(bytes,23)
 let buffer
 for(let y=0;y<h;y+=23){
  const strip=next()
  assert.equal(strip.top,y)
  assert.equal(strip.height,Math.min(23,h-y))
  buffer??=strip.pixels.buffer
  assert.equal(strip.pixels.buffer,buffer)
  assert.deepEqual(strip.pixels,pixels.subarray(y*w*4,(y+strip.height)*w*4))
 }
})
