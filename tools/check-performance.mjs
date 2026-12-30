// Optional Playwright check against the bundled site, with a fresh cache for each run.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const root=process.argv.find(s=>/^https?:/.test(s))||'http://127.0.0.1:4173/_site/index.html'
// --slow (phone) and --laptop run two cold starts with throttled CPU and network.
// Skipping every other refresh approximates 30 Hz on a 60 Hz host.
const laptop=process.argv.includes('--laptop')
const slow=laptop||process.argv.includes('--slow')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 for(const mode of laptop?['desktop','laptopCity']:slow?['mobile','outside']:['desktop','fast','mobile','outside','missingStart','fallback']){
   const mobile=mode==='mobile'||mode==='outside'||mode==='missingStart'
   const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:laptop?720:800},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:slow&&mobile?3:1})
   await page.emulateMedia({reducedMotion:mode==='missingStart'?'reduce':'no-preference'})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
   if(slow)await page.addInitScript(()=>{
     const frame=requestAnimationFrame.bind(window)
     window.requestAnimationFrame=fn=>frame(()=>frame(fn))
     let previous
     window.maxGap=0
     window.loadingFrames=0
     window.lateFrames=0
     let last
     requestAnimationFrame(function loading(t){
       if(window.full)return
       if(window.first){
         if(last!==undefined){
           window.loadingFrames++
           if(t-last>40)window.lateFrames++
         }
         last=t
       }
       requestAnimationFrame(loading)
     })
     frame(function measure(t){
       if(previous!==undefined)window.maxGap=Math.max(maxGap,Math.round(t-previous))
       previous=t
       if(!window.first)frame(measure)
     })
   })
   await page.addInitScript(mode=>{
     if(mode==='fallback')localStorage.setItem('block04.optics.v1',JSON.stringify({tier:3}))
     if(mode==='fallback'||mode==='mobile'){
       const Worker=window.Worker
       window.Worker=class extends Worker{
         constructor(url,options){
           if(mode==='fallback'&&options?.name==='decals')throw Error('Worker blocked')
           super(url,options)
           if(options?.name==='decals')this.addEventListener('message',({data})=>{
             if(data?.paintings)window.paintings=data.paintings
           })
         }
       }
     }
     const gl=WebGL2RenderingContext.prototype,send=gl.texImage2D
     // The fallback starts in economy mode. Count optional passes through
     // two trips to higher quality, including programs compiled after start.
     if(mode==='fallback'){
       const source=gl.shaderSource
       window.optionalPasses=[]
       gl.shaderSource=function(shader,text){
         const pass=text.match(/uniform (?:float (shutter)|bool (spread)|int (steps));/)
         if(text.includes('uniform vec4 area;uniform float y;'))window.optionalPasses.push('pool')
         if(pass)window.optionalPasses.push(pass[1]||pass[2]||pass[3])
         return source.apply(this,arguments)
       }
     }
     const createArray=gl.createVertexArray
     window.initialVaos=0
     gl.createVertexArray=function(){
       if(!window.first)window.initialVaos++
       return createArray.apply(this,arguments)
     }
     const blit=gl.blitFramebuffer
     window.crownCopies=0
     gl.blitFramebuffer=function(x,y,w,h){
       if(!window.first&&w===512&&h===256)window.crownCopies++
       return blit.apply(this,arguments)
     }
     const storage=gl.texStorage3D
     window.materialArrays=[]
     gl.texStorage3D=function(target,levels,format,w,h,layers){
       if(levels>1&&layers>12)materialArrays.push({early:!window.first,w,layers})
       return storage.apply(this,arguments)
     }
     gl.texImage2D=function(...args){
       if(args.length===6&&args[5]?.width>=2048)window.decals=args[5].constructor.name
       return send.apply(this,args)
     }
     if(mode==='desktop'||mode==='laptopCity'){
       // Count area programs before the HUD separately from background warm-up.
       const source=gl.shaderSource
       window.initialMaterials=0
       gl.shaderSource=function(shader,text){
         if(!window.first&&text.includes('void lit_main()')&&text.includes('const int zone='))window.initialMaterials++
         return source.apply(this,arguments)
       }
       Object.defineProperty(navigator,'deviceMemory',{value:4})
       Object.defineProperty(navigator,'hardwareConcurrency',{value:4})
     }
     if(mode==='fast'){
       Object.defineProperty(navigator,'connection',{value:{downlink:20,effectiveType:'4g'}})
       Object.defineProperty(navigator,'deviceMemory',{value:8})
     }
     if(mode==='mobile'){
       // Count decoded pixel area held between bitmap creation and close.
       // This is a proxy for temporary image memory, not driver memory.
       const decode=window.createImageBitmap.bind(window),close=ImageBitmap.prototype.close,images=new WeakMap()
       window.bitmapPixels={live:0,peak:0}
       window.createImageBitmap=async(...args)=>{
         const image=await decode(...args)
         if(window.first){
           images.set(image,image.width*image.height)
           bitmapPixels.live+=images.get(image)
           bitmapPixels.peak=Math.max(bitmapPixels.peak,bitmapPixels.live)
         }
         return image
       }
       ImageBitmap.prototype.close=function(){
         if(images.has(this)){bitmapPixels.live-=images.get(this);images.delete(this)}
         return close.call(this)
       }
       // Track submitted RGBA8 bytes, not physical GPU allocations.
       const proto=WebGL2RenderingContext.prototype,upload=proto.texSubImage3D
       const make=proto.createShader,source=proto.shaderSource,vertices=new Set(),texts=new Set()
       const inspect=proto.getActiveUniform,seen=new WeakMap()
       window.uniformReads={total:0,duplicates:0}
       proto.getActiveUniform=function(program,index){
         if(!seen.has(program))seen.set(program,new Set())
         const indices=seen.get(program)
         if(indices.has(index))uniformReads.duplicates++
         indices.add(index);uniformReads.total++
         return inspect.apply(this,arguments)
       }
       window.vertexStages={count:0,unique:0}
       proto.createShader=function(type){
         const shader=make.apply(this,arguments)
         if(type===this.VERTEX_SHADER)vertices.add(shader)
         return shader
       }
       proto.shaderSource=function(shader,text){
         if(vertices.has(shader)){
           texts.add(text);window.vertexStages.count++;window.vertexStages.unique=texts.size
         }
         return source.apply(this,arguments)
       }
       const buffer=proto.bufferData
       window.staticBytes=0
       proto.bufferData=function(target,data,usage){
         if(!window.first&&target===this.ARRAY_BUFFER&&usage===this.STATIC_DRAW&&data instanceof Float32Array)window.staticBytes+=data.byteLength
         return buffer.apply(this,arguments)
       }
       let frameBytes=0,chains=0
       window.mipFrames={total:0,peak:0,shared:0}
       window.peakUpload=0
       requestAnimationFrame(function reset(){
         frameBytes=chains=0
         if(!window.full)requestAnimationFrame(reset)
       })
       window.previewBytes=0
       const mip=proto.generateMipmap,colors=[]
       window.colorPasses=[]
       proto.generateMipmap=function(target){
         if(target===this.TEXTURE_2D_ARRAY&&window.first&&!window.full){
           mipFrames.total++
           mipFrames.peak=Math.max(mipFrames.peak,++chains)
           if(frameBytes)mipFrames.shared++
         }
         if(target===this.TEXTURE_2D_ARRAY&&colors.length&&colorPasses.length<2){
           colorPasses.push({time:performance.now(),layers:colors.splice(0)})
         }
         return mip.apply(this,arguments)
       }
       proto.texSubImage3D=function(target,level,x,y,z,width,height,depth,format){
         if(window.first&&!window.full&&target===this.TEXTURE_2D_ARRAY){
           if(chains)mipFrames.shared++
           if(colorPasses.length<2)colors.push(z)
           frameBytes+=width*height*depth*(format===this.RED?1:4)
           window.peakUpload=Math.max(window.peakUpload,frameBytes)
         }
         if(!window.first&&level===2)window.previewBytes+=width*height*4
         return upload.apply(this,arguments)
       }
     }
     performance.setResourceTimingBufferSize(500)
     window.progressSamples=[]
     new MutationObserver(()=>{
       const bar=document.getElementById('loading')
       if(!window.first&&bar){
         const value=Number(bar.getAttribute('aria-valuenow'))
         const text=document.getElementById('percent')?.textContent
         if(text&&progressSamples.at(-1)?.value!==value){
           progressSamples.push({value,text,stage:document.getElementById('step')?.textContent})
         }
       }
       if(!window.first&&document.querySelector('#hud:not([hidden])')){
         window.first=Math.round(performance.now())
         const canvas=document.querySelector('#view')
         window.initialPixels=[canvas.width,canvas.height]
         const loader=document.querySelector('#loading')
         window.fade=loader.hidden?0:parseFloat(getComputedStyle(loader).transitionDuration)
       }
       if(!window.full&&document.querySelector('#view[data-detail=ready]'))window.full=Math.round(performance.now())
     }).observe(document,{subtree:true,attributes:true})
   },mode)
   if(mode==='missingStart')await page.route('**/start-*.bin',route=>route.fulfill({body:'truncated'}))
   if(mode==='fallback')await page.route('**/*.hdr.d2.gz',route=>route.fulfill({body:'truncated'}))
   if(mode==='fallback')await page.route('**/base-*.bin',route=>route.fulfill({body:'truncated'}))
   let session,peakBytes=0
   if(mode==='desktop'||mobile||laptop){
     session=await page.context().newCDPSession(page)
     await session.send('Network.enable')
     if(slow)await session.send('Emulation.setCPUThrottlingRate',{rate:4})
     await session.send('Network.emulateNetworkConditions',{offline:false,latency:70,downloadThroughput:slow?200000:1250000,uploadThroughput:500000})
   }
   const routes={desktop:laptop?'#leitwarte':'',laptopCity:'#zentrum',fallback:'?compact#zentrum',outside:'#zentrum',mobile:slow?'#schichttasse':''}
   await page.goto(root+(routes[mode]||''),{waitUntil:'domcontentloaded'})
   if(slow){
     // Sample the JS heap and external storage together up to the first HUD.
     // These are browser-reported samples, excluding GPU and worker memory.
     let running=true
     const sample=async()=>{
       while(running){
         const {usedSize,backingStorageSize}=await session.send('Runtime.getHeapUsage')
         peakBytes=Math.max(peakBytes,usedSize+backingStorageSize)
         await new Promise(resolve=>setTimeout(resolve,60))
       }
     }
     const wait=page.waitForFunction(()=>window.first,null,{timeout:60000})
     await Promise.all([wait.finally(()=>{running=false}),sample()])
     assert.ok(peakBytes>0)
   }
   await page.waitForFunction(()=>window.first&&window.full,null,{timeout:60000})
   const info=await page.evaluate(()=>{
     const files=performance.getEntriesByType('resource')
     const base=files.find(f=>f.name.includes('/base-')),nature=files.find(f=>f.name.includes('/nature-'))
     const finish=files.find(f=>f.name.includes('/finish-')),foliage=files.find(f=>f.name.includes('/foliage-'))
     const details=files.find(f=>f.name.includes('/details-'))
     const canvas=document.querySelector('#view')
     return {initialMaterials:window.initialMaterials,first,full,fade,initialPixels,detailPixels:[canvas.width,canvas.height],startEnd:files.find(f=>f.name.includes('/start-'))?.responseEnd,baseStart:base?.startTime,initialVaos:window.initialVaos,mipFrames:window.mipFrames,colorPasses:window.colorPasses,finishStart:finish?.startTime,finishEnd:finish?.responseEnd,crownCopies,materialArrays,decals:window.decals,detailsStart:details?.startTime,detailsEnd:details?.responseEnd,natureEnd:nature?.responseEnd,foliageStart:foliage?.startTime,foliageEnd:foliage?.responseEnd,
       peakUpload:window.peakUpload,bitmapPixels:window.bitmapPixels,uniformReads:window.uniformReads,staticBytes:window.staticBytes,vertexStages:window.vertexStages,previewBytes:window.previewBytes,baseBytes:base?.encodedBodySize,baseEnd:base?.responseEnd,natureStart:nature?.startTime,profile:document.querySelector('#view').dataset.textures,requests:files.length,
       MiB:+(files.reduce((n,f)=>n+f.transferSize,0)/1048576).toFixed(2),
       extras:files.filter(f=>/fieldbook-|map-dialog-|photo-dialog-/.test(f.name)).length,
       early:files.filter(f=>/\/(base-|finish-|foliage-|nature-|details-|.*\.hdr)/.test(f.name)&&f.startTime<first-1).length,
       skyBytes:files.find(f=>f.name.endsWith('.hdr.d2.gz'))?.encodedBodySize,
       rawSky:files.some(f=>f.name.endsWith('.hdr')),
       startBytes:files.find(f=>f.name.includes('/start-'))?.encodedBodySize,
       packs:files.filter(f=>f.name.endsWith('.bin')).length,
       singles:files.filter(f=>f.name.includes('/mobile/')&&f.name.endsWith('.webp')).length}
   })
   const samples=await page.evaluate(()=>window.progressSamples)
   assert.equal(samples.at(-1)?.value,100)
   for(const [i,{value,text}] of samples.entries()){
     assert.equal(text,value+' %')
     if(i)assert.ok(value>samples[i-1].value,'Progress moved backwards')
   }
   // A cold start under explicit network throttling must show module progress.
   if(slow)assert.ok(samples.some(({stage,value})=>stage?.startsWith('Programm · ')&&value>0&&value<=20))
   console.log(mode,info)
   if(slow)console.log('Simulated '+(laptop?'laptop':'mobile')+' (4x CPU slowdown, 1.6 Mbps, 70 ms)',{
     scene:new URL(page.url()).hash,firstHudMs:info.first,sampledJsPeakMiB:Math.round(peakBytes/1048576),
     initialPixels:info.initialPixels,detailPixels:info.detailPixels,
     ...await page.evaluate(()=>({loadingFrames,lateFrames})),
     backgroundMs:info.full-info.first,allDetailsMs:info.full,maxFrameGapMs:await page.evaluate(()=>window.maxGap)
   })
   const quick=mobile||mode==='fallback'
   assert.equal(info.fade,mode==='missingStart' ? 0 : quick ? .12 : .4)
   if(mode==='desktop'||mode==='laptopCity'){
     if(laptop&&mode==='desktop'){
       // The control room can wait until after the first frame for outdoor materials.
       assert.ok(info.initialMaterials>0&&info.initialMaterials<=6,info.initialMaterials+' startup materials')
     }
     assert.equal(info.profile,'compact')
     assert.ok(info.startBytes>0&&info.startBytes<=128*1024)
     assert.ok(info.natureStart>=info.first-1&&info.detailsStart>=info.first-1)
     await page.emulateMedia({reducedMotion:'reduce'})
     const durations=await page.locator('#loading,#loading i').evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).transitionDuration))
     assert.deepEqual(durations,['0s','0s'])
     await page.emulateMedia({reducedMotion:'no-preference'})
   }
   assert.ok(info.requests<80&&info.MiB<15)
   assert.equal(info.extras,0)
   assert.equal(info.packs,info.profile==='compact'?6:5)
   if(mode==='fallback'){assert.ok(info.rawSky);assert.ok(info.singles>0);assert.equal(info.decals,'HTMLCanvasElement')}
   else assert.equal(info.singles,0)
   if(mode==='fast'){
     assert.equal(info.profile,'auto')
     await page.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('/offline/')))
   }
   if(mode==='mobile'){
     // Only the common colour archive can overlap the control room build.
     // No high-resolution layer may be published before the first HUD.
     assert.ok(info.startEnd<=info.baseStart&&info.baseStart<info.first)
     assert.equal(info.early,1)
     assert.ok(info.finishStart>=info.first-1&&info.colorPasses[0].time>=info.first-1)
     assert.ok(info.peakUpload>0&&info.peakUpload<=4*1024*1024)
     assert.equal(info.bitmapPixels.live,0)
     assert.ok(info.bitmapPixels.peak>0&&info.bitmapPixels.peak<=2*1024*1024)
     assert.ok(info.skyBytes>0&&info.skyBytes<640*1024&&!info.rawSky)
     assert.deepEqual(info.materialArrays.map(a=>a.early),[true,false,false])
     assert.ok(info.materialArrays.slice(1).every(a=>a.layers<=info.materialArrays[0].layers-4))
     assert.ok(info.staticBytes>0&&info.staticBytes<6*1024*1024)
     assert.equal(info.decals,'ImageBitmap')
     // Each of the four painted layers should be released after GPU upload.
     assert.deepEqual(await page.evaluate(()=>window.paintings?.map(image=>image.width)),[0,0,0,0])
     assert.ok(info.uniformReads.total>0)
     assert.equal(info.uniformReads.duplicates,0)
     assert.ok(info.vertexStages.unique>0)
     assert.equal(info.vertexStages.count,info.vertexStages.unique)
     assert.equal(info.previewBytes,(4*256*256+8*128*128)*4)
     assert.ok(info.baseBytes>0&&info.baseBytes<240*1024)
     assert.deepEqual(info.mipFrames,{total:10,peak:1,shared:0})
     const [common,remaining]=info.colorPasses
     assert.ok(common.time>=info.baseEnd&&common.time<remaining.time&&remaining.time>=info.finishEnd)
     assert.deepEqual(common.layers.concat(remaining.layers).sort((a,b)=>a-b),Array.from({length:18},(_,i)=>i))
     assert.ok(info.baseEnd<=info.finishStart&&info.finishEnd<=info.detailsStart&&info.detailsEnd<=info.foliageStart&&info.foliageEnd<=info.natureStart)
     assert.ok(info.startBytes>0&&info.startBytes<=128*1024)
   }
   if(mode==='outside'){
     // Only the two colour packs may overlap outdoor geometry preparation.
     assert.ok(info.startEnd<=info.baseStart&&info.baseStart<info.first)
     assert.ok(info.early>=1&&info.early<=2&&info.natureStart>=info.first-1)
     assert.ok(info.baseEnd<=info.finishStart&&info.finishEnd<=info.foliageStart&&info.foliageEnd<=info.natureStart&&info.natureEnd<=info.detailsStart)
     // Avoid configuring every distant city tile before the first view.
     assert.ok(info.initialVaos>0&&info.initialVaos<2000)
     assert.ok(info.crownCopies>0&&info.crownCopies<=56)
   }
   if(mode==='missingStart')assert.ok(info.early>0)
   if(mobile)assert.equal(info.profile,'compact')
   if(mode==='mobile'){
     // A late map download must respect Escape and remain usable afterwards.
     const mapResponse=page.waitForResponse(r=>r.url().includes('/map-dialog-'))
     await page.route('**/map-dialog-*.js',async route=>{
       await page.keyboard.press('Escape')
       await route.continue()
     })
     await page.keyboard.press('m')
     await (await mapResponse).finished()
     await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
     assert.equal(await page.locator('#plan').isVisible(),false)
     await page.keyboard.press('m')
     await page.waitForSelector('#plan[data-mode="yard"]:visible')
     await page.keyboard.press('Escape')
     // Cancel while the module is in flight, then reopen from the same view.
     const pending=page.waitForResponse(r=>r.url().includes('/photo-dialog-'))
     await page.route('**/photo-dialog-*.js',async route=>{
       await page.keyboard.press('Escape')
       await route.continue()
     },{times:1})
     await page.keyboard.press('x')
     const response=await pending
     await response.finished()
     await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
     assert.equal(await page.locator('#compare').evaluate(d=>d.open),false)
     await page.keyboard.press('x')
     await page.waitForSelector('#compare[open]:not(.busy)')
     assert.ok(await page.locator('#earlyView').evaluate(canvas=>canvas.width>0))
     await page.keyboard.press('Escape')
   }
   await page.keyboard.press('q')
   await page.waitForSelector('#archive[open]')
   await page.keyboard.press('Escape')
   await page.keyboard.press('u')
   await page.waitForSelector('#houseSearch')
   await page.keyboard.press('Escape')
   await page.keyboard.press('i')
   await page.click('[data-tier="3"]')
   assert.equal(await page.getAttribute('[data-tier="3"]','aria-pressed'),'true')
   if(mode==='fallback'){
     const check=async(tier,expected)=>{
       await page.click('[data-tier="'+tier+'"]')
       const result=await page.evaluate(async()=>{
         await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
         return {passes:window.optionalPasses.slice().sort(),error:document.querySelector('#view').getContext('webgl2').getError()}
       })
       assert.deepEqual(result,{passes:expected,error:0})
     }
     assert.deepEqual(await page.evaluate(()=>window.optionalPasses),[])
     await check(0,['steps'])
     const all=['pool','shutter','spread','steps']
     await check(2,all)
     await check(3,all)
     await check(1,all)
   }
   assert.deepEqual(errors,[])
   await page.close()
 }
}finally{await browser.close()}
