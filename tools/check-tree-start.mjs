// Check deferred tree atlas allocation and reuse across interior/exterior visits.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {species} from '../src/flora.js'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
async function measure(file,mobile,old=false){
 const page=await browser.newPage({viewport:mobile?{width:390,height:780}:{width:960,height:560},isMobile:mobile,hasTouch:mobile,offline:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(depth=>{
  window.treeBytes=0
  const proto=WebGL2RenderingContext.prototype,allocate=proto.texStorage3D
  proto.texStorage3D=function(target,levels,format,w,h,d){
   if(target===this.TEXTURE_2D_ARRAY&&levels===5&&format===this.RGBA8&&w===4*h&&d===depth){
    for(let i=0;i<levels;i++)window.treeBytes+=(w>>i)*(h>>i)*d*4
   }
   return allocate.apply(this,arguments)
  }
 },species.length*2)
 await page.goto(pathToFileURL(file).href+'?lab')
 await page.waitForFunction(()=>window.lab&&lab.times.length>=3&&document.querySelector('#loading').hidden)
 const samples=[]
 for(const slug of ['', 'zentrum','schichtbuch','zentrum']){
  if(slug)await page.evaluate(s=>{lab.arrival(s);lab.times.length=0},slug)
  await page.waitForFunction(()=>lab.times.length>=3)
  const state=await page.evaluate(()=>{
   const gl=document.querySelector('#view').getContext('webgl2')
   return {bytes:window.treeBytes,error:gl.getError(),lost:gl.isContextLost()}
  })
  assert.equal(state.error,0)
  assert.equal(state.lost,false)
  samples.push(state.bytes)
  if(process.env.CAPTURE&&samples.length===2)await page.screenshot({path:process.env.CAPTURE+'-'+mobile+'-'+old+'.jpg'})
 }
 await page.close()
 console.log(file,samples.map(bytes=>bytes/1048576),'MiB')
 assert.deepEqual(errors,[])
 assert.ok(samples[1]>0)
 assert.deepEqual(samples,[old?samples[1]:0,samples[1],samples[1],samples[1]])
 return samples[1]
}
try{
 const index=process.argv.indexOf('--compare')
 const old=index>=0&&await measure(process.argv[index+1],true,true)
 const bytes=await measure('dist/Block-04-Kompakt.html',true)
 if(old)assert.equal(bytes,old)
 await measure('dist/Block-04.html',false)
}finally{await browser.close()}
