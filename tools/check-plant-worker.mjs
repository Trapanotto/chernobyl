// Optional browser check for interior startup, blocked workers and the first trip to town.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const root=process.argv.find(s=>/^https?:/.test(s))||'http://127.0.0.1:4173/_site/index.html'
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
async function run(url,mode){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(mode=>{
  const initial=window.Worker
  window.Worker=class extends initial{
   constructor(url,opts){
    if(opts?.name==='plants'){
     window.started=performance.now()
     if(mode==='blocked')throw Error('Worker unavailable')
    }
    super(url,opts)
   }
  }
  new MutationObserver(()=>{
   if(!window.first&&document.querySelector('#hud:not([hidden])'))window.first=performance.now()
   if(!window.full&&document.querySelector('#view[data-detail=ready]'))window.full=performance.now()
  }).observe(document,{attributes:true,subtree:true})
 },mode)
 const session=await page.context().newCDPSession(page)
 await session.send('Network.enable')
 await session.send('Network.emulateNetworkConditions',{offline:false,latency:70,downloadThroughput:1250000,uploadThroughput:500000})
 const target=new URL(url)
 target.searchParams.set('lab','')
 if(mode==='outside')target.hash='zentrum'
 if(mode==='window')target.hash='hotelzimmer'
 await page.goto(target.href,{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>window.full&&window.first&&window.started,null,{timeout:60000})
 const result=await page.evaluate(async verifySlots=>{
  const before=performance.now(),city=lab.player().city
  if(!city)lab.arrival('zentrum')
  for(let n=0;n<2;n++)await new Promise(requestAnimationFrame)
  const gl=document.querySelector('#view').getContext('webgl2')
  const transition=city?0:performance.now()-before
  if(verifySlots){
   const slots=['maps','horizon','canopy','shore','skyProbe','roomProbe','stance','albedo','details','roughness','signs','mirror','soil','soilNormals']
   let checked=0
   for(const shader of Object.values(lab.renderer.programs)){
    if(!shader.fixedUnits)continue
    for(const [unit,name] of slots.entries()){
     if(!shader.loc[name])continue
     if(gl.getUniform(shader.program,shader.loc[name])!==unit)throw Error('Unexpected texture unit for '+name)
     checked++
    }
   }
   if(!checked)throw Error('No active material samplers')
  }
  return {first,full,started,transition,city:lab.player().city,error:gl.getError(),lost:gl.isContextLost()}
 },mode!=='before')
 console.log(mode,Object.fromEntries(Object.entries(result).map(([k,v])=>[k,typeof v==='number'?Math.round(v):v])))
 if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'-'+mode+'.jpg',scale:'css'})
 await page.close()
 assert.deepEqual(errors,[])
 assert.equal(result.city,true)
 assert.equal(result.lost,false)
 assert.equal(result.error,0)
 assert.equal(result.started<result.first,mode==='outside'||mode==='window'||mode==='before')
}
try{
 const compare=process.argv.indexOf('--compare')
 const rounds=compare>=0?3:1
 for(let i=0;i<rounds;i++){
  if(compare>=0)await run(process.argv[compare+1],'before')
  await run(root,'interior')
 }
 for(const mode of ['outside','window','blocked'])await run(root,mode)
}finally{await browser.close()}
