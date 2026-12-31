// Static mode counts submitted WebGL work. --pan samples game frame intervals
// without wrapping draw calls. Neither measurement is a GPU timer.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
const {chromium}=createRequire(import.meta.url)('playwright')
const inputs=process.argv.slice(2).filter(arg=>!arg.startsWith('--'))
const scene=process.argv.find(arg=>arg.startsWith('--scene='))?.slice(8)||'saal-8-mitte'
const tier=Number(process.argv.find(arg=>arg.startsWith('--tier='))?.slice(7)??2)
assert.ok([0,1,2,3,4,5].includes(tier),'Expected --tier=0, 1, 2, 3, 4 or 5')
const pan=process.argv.includes('--pan')
const slow=process.argv.includes('--slow')
const sizes=slow?[[1280,720],[390,844]]:[[960,560],[390,780]]
const samples=Number(process.argv.find(arg=>arg.startsWith('--frames='))?.slice(9)??(pan?300:25))
assert.ok(Number.isInteger(samples)&&samples>=10&&samples<=10000,'Expected 10–10000 frames')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 for(const file of inputs.length?inputs:['dist/Block-04-Kompakt.html']){
  for(const [width,height] of sizes){
   const mobile=width<height
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:slow&&mobile?3:1,isMobile:mobile,hasTouch:mobile,offline:true})
   if(slow){
    const session=await page.context().newCDPSession(page)
    await session.send('Emulation.setCPUThrottlingRate',{rate:4})
    await page.addInitScript(({mobile,tier})=>{
     localStorage.setItem('block04.optics.v1',JSON.stringify({tier}))
     Object.defineProperty(navigator,'deviceMemory',{value:mobile?2:4})
     Object.defineProperty(navigator,'hardwareConcurrency',{value:4})
     // Skip alternate refreshes on the 60 Hz test host.
     const frame=requestAnimationFrame.bind(window)
     window.requestAnimationFrame=fn=>frame(()=>frame(fn))
    },{mobile,tier})
   }
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   if(!pan)await page.addInitScript(()=>{
    const proto=WebGL2RenderingContext.prototype
    let calls=0,triangles=0
    for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
     const original=proto[name],count=name.includes('Elements')?1:2,instanced=name.endsWith('Instanced')
     proto[name]=function(...args){
      calls++
      if(args[0]===this.TRIANGLES)triangles+=args[count]*(instanced?args.at(-1):1)/3
      return original.apply(this,args)
     }
    }
    window.readFrame=()=>{
     const frame={calls,triangles}
     calls=triangles=0
     return frame
    }
   })
   const url=pathToFileURL(file)
   url.search=process.argv.includes('--compact')?'lab&compact':'lab'
   url.hash=scene
   await page.goto(url.href)
   await page.waitForFunction(()=>window.lab&&lab.times.length>=5&&!document.querySelector('#loading').getClientRects().length,null,{timeout:60000})
   if(slow){
    await page.waitForSelector('#view[data-detail=ready]',{timeout:60000})
    await page.waitForTimeout(600)
   }
   const stats=await page.evaluate(async({pan,samples,tier})=>{
    const {profile}=await import('block04/device.js')
    Object.assign(lab.look,{bodycam:false,grain:0,scale:1,tier})
    const canvas=document.querySelector('#view')
    const metadata=()=>({profile,tier,size:[canvas.width,canvas.height]})
    if(pan){
     const player=lab.player(),start=player.yaw
     for(let i=0;i<15;i++)await new Promise(requestAnimationFrame)
     const offset=lab.times.length-1,submit=[],render=lab.renderer.render
     lab.renderer.render=(...args)=>{
      const start=performance.now()
      render(...args)
      submit.push(performance.now()-start)
     }
     for(let i=1;i<=samples;i++){
      player.yaw=start+Math.sin(2*Math.PI*i/samples)*Math.PI/4
      await new Promise(requestAnimationFrame)
     }
     lab.renderer.render=render
     submit.sort((a,b)=>a-b)
     const times=lab.times.slice(offset)
     const gaps=times.slice(1).map((time,i)=>time-times[i]).sort((a,b)=>a-b)
     const percentile=q=>Number(gaps[Math.ceil(q*gaps.length)-1].toFixed(2))
     return {...metadata(),samples:gaps.length,medianMs:percentile(.5),p95Ms:percentile(.95),
      renderMedianMs:submit[submit.length>>1],renderP95Ms:submit[Math.ceil(.95*submit.length)-1],
      over40Pct:Number((100*gaps.filter(dt=>dt>40).length/gaps.length).toFixed(1)),
      over33Pct:Number((100*gaps.filter(dt=>dt>33).length/gaps.length).toFixed(1))}
    }
    const frames=[]
    for(let i=0;i<15+samples;i++){
     await new Promise(requestAnimationFrame)
     const frame=window.readFrame()
     if(i>=15&&frame.calls)frames.push(frame)
    }
    const median=key=>frames.map(f=>f[key]).sort((a,b)=>a-b)[Math.floor(frames.length/2)]
    return {...metadata(),samples:frames.length,calls:median('calls'),triangles:median('triangles')}
   },{pan,samples,tier})
   assert.deepEqual(errors,[])
   if(pan)assert.ok(stats.samples===samples&&stats.medianMs>0&&stats.p95Ms>=stats.medianMs)
   else assert.ok(stats.samples>=10&&stats.triangles>0)
   console.log(file,scene,width,JSON.stringify(stats))
   await page.close()
  }
 }
}finally{await browser.close()}
