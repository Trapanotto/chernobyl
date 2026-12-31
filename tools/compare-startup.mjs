// Compare bundled sites in alternating order, with a fresh browser context per pair of visits.
// A visible HUD marks the first playable frame. This measures browser timings, not GPU time.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {parseArgs} from 'node:util'
const {chromium}=createRequire(import.meta.url)('playwright')
const {positionals:urls,values}=parseArgs({allowPositionals:true,options:{
 edge:{type:'boolean'},laptop:{type:'boolean'},desktop:{type:'boolean'},broadband:{type:'boolean'},repeat:{type:'boolean'},
 scene:{type:'string',default:'schichttasse'},tier:{type:'string',default:'-1'},runs:{type:'string',default:'2'}
}})
const tier=Number(values.tier),runs=Number(values.runs),desktop=!!values.desktop,mobile=!desktop&&!values.laptop
const broadband=desktop||!!values.broadband
assert.ok(!(desktop&&values.laptop),'Choose one device profile')
assert.ok(urls.length&&urls.every(url=>/^https?:/.test(url)),'Provide one or more bundled site URLs')
assert.ok([-1,0,1,2,3,4,5].includes(tier),'Expected --tier=-1 (Auto), 0, 1, 2, 3, 4 or 5')
assert.ok(Number.isInteger(runs)&&runs>0,'Expected a positive --runs count')
const browser=await chromium.launch({channel:values.edge?'msedge':undefined})
try{
 for(let run=1;run<=runs;run++){
  for(const url of run%2?urls:[...urls].reverse()){
   const target=new URL(url)
   target.hash=values.scene
   await measure(target.href,run)
  }
 }
}finally{await browser.close()}

async function measure(url,run){
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:720},
  isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?3:1})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
 const session=await page.context().newCDPSession(page)
 await session.send('Network.enable')
 if(!broadband)await session.send('Emulation.setCPUThrottlingRate',{rate:4})
 await session.send('Network.emulateNetworkConditions',{offline:false,latency:broadband?60:70,downloadThroughput:broadband?500000:200000,uploadThroughput:500000})
 await page.addInitScript(({mobile,tier,desktop,broadband})=>{
  if(!/^https?:$/.test(location.protocol))return
  localStorage.setItem('block04.optics.v1',JSON.stringify({tier}))
  Object.defineProperties(navigator,{
   deviceMemory:{value:mobile?2:desktop?8:4},hardwareConcurrency:{value:desktop?10:4},
   connection:{value:broadband?{downlink:4,effectiveType:'4g'}:{downlink:1.6,effectiveType:'3g'}}
  })
  // Every other refresh approximates 30 Hz on a 60 Hz host.
  const frame=requestAnimationFrame.bind(window)
  if(!broadband)window.requestAnimationFrame=fn=>frame(()=>frame(fn))
  performance.setResourceTimingBufferSize(1000)
  const result=window.startupMetrics={intervals:0,over40ms:0,maxTaskMs:0}
  let last
  new PerformanceObserver(list=>{
   for(const task of list.getEntries())if(!result.readyMs||task.startTime<result.readyMs)
    result.maxTaskMs=Math.max(result.maxTaskMs,task.duration)
  }).observe({type:'longtask',buffered:true})
  const observer=new MutationObserver(()=>{
   const canvas=document.querySelector('#view')
   if(!canvas)return
   if(!result.hudMs&&document.querySelector('#hud:not([hidden])')){
    result.hudMs=Math.round(performance.now())
    result.hudSize=[canvas.width,canvas.height]
    result.hudResourceBytes=performance.getEntriesByType('resource').reduce((sum,r)=>sum+r.encodedBodySize,0)
    result.profile=canvas.dataset.textures
    requestAnimationFrame(function sample(t){
     if(result.readyMs)return
     if(last!==undefined){
      result.intervals++
      if(t-last>40)result.over40ms++
     }
     last=t
     requestAnimationFrame(sample)
    })
   }
   if(!result.readyMs&&canvas.dataset.detail==='ready'){
    result.readyMs=Math.round(performance.now())
    result.readySize=[canvas.width,canvas.height]
   }
   if(result.readyMs&&result.hudMs)observer.disconnect()
  })
  observer.observe(document,{attributes:true,childList:true,subtree:true})
 },{mobile,tier,desktop,broadband})
 for(const visit of values.repeat?['cold','repeat']:['cold']){
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000})
  await page.waitForFunction(()=>window.startupMetrics.readyMs&&window.startupMetrics.hudMs&&
   performance.now()>window.startupMetrics.readyMs+750,null,{timeout:90000})
  const stats=await page.evaluate(()=>{
   const files=performance.getEntriesByType('resource')
   const gl=document.querySelector('#view').getContext('webgl2')
   return {...window.startupMetrics,resourceBytes:files.reduce((s,r)=>s+r.transferSize,0),
    glError:gl.getError(),lost:gl.isContextLost(),selected:Number(document.querySelector('[data-tier][aria-pressed="true"]')?.dataset.tier)}
  })
  console.log(JSON.stringify({url,run,visit,mobile,desktop,broadband,tier,...stats,errors}))
  assert.deepEqual(errors,[])
  assert.equal(stats.glError,0)
  assert.equal(stats.lost,false)
  assert.equal(stats.selected,tier)
  await page.goto('about:blank')
 }
 await page.close()
}
