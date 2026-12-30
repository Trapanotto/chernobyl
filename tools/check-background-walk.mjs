// Walk through the preview and the final detail handoff on the public build.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const root=process.argv.find(s=>/^https?:/.test(s))||'http://127.0.0.1:4173/_site/index.html'
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 for(const mobile of [true,false]){
  const page=await browser.newPage(mobile?{viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true}:{viewport:{width:1366,height:768}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const session=await page.context().newCDPSession(page)
  await session.send('Emulation.setCPUThrottlingRate',{rate:3})
  await page.addInitScript(mobile=>{
   Object.defineProperty(navigator,'hardwareConcurrency',{value:4})
   Object.defineProperty(navigator,'deviceMemory',{value:mobile?2:4})
   const proto=WebGL2RenderingContext.prototype,send=proto.texSubImage2D
   window.strips=[]
   proto.texSubImage2D=function(...args){
    if(args.length===9&&args[5]===24&&window.lab)strips.push(lab.times.length)
    return send.apply(this,args)
   }
  },mobile)
  await page.goto(root+'?lab'+(mobile?'':'&igpu=1')+'#zentrum-2019',{waitUntil:'domcontentloaded'})
  await page.waitForSelector('#loading',{state:'hidden',timeout:90000})
  if(mobile){await page.tap('#touchSound');await page.tap('#enter');await page.waitForSelector('#touch')}
  const start=await page.evaluate(()=>{
   const {x,z}=lab.player()
   return {x,z,frame:lab.times.length,detail:document.querySelector('#view').dataset.detail}
  })
  assert.equal(start.detail,'loading')
  const touch=(type,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:77,y}]:[]})
  if(mobile){await touch('touchStart',570);await touch('touchMove',530)}
  else await page.keyboard.down('w')
  await page.waitForSelector('#view[data-detail=ready]',{timeout:90000})
  const result=await page.evaluate(({x,z,frame})=>{
   const p=lab.player(),view=document.querySelector('#view'),gl=view.getContext('webgl2')
   const times=lab.times.slice(frame),gaps=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
   return {metres:Math.hypot(x-p.x,z-p.z),frames:times.length,p95:gaps[Math.ceil(.95*gaps.length)-1],max:gaps.at(-1),
    strips:strips.length,stripFrames:new Set(strips).size,error:gl.getError(),lost:gl.isContextLost()}
  },start)
  if(mobile)await touch('touchEnd')
  else await page.keyboard.up('w')
  console.log(mobile?'Touch':'Laptop',result)
  assert.ok(result.metres>.1&&result.frames>5)
  assert.ok(result.strips>1&&result.strips===result.stripFrames)
  assert.equal(result.lost,false)
  assert.equal(result.error,0)
  assert.deepEqual(errors,[])
  await page.close()
 }
}finally{await browser.close()}
