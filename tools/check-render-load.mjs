// Count submitted WebGL work across all passes. These are not GPU timings.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
const {chromium}=createRequire(import.meta.url)('playwright')
const inputs=process.argv.slice(2).filter(arg=>!arg.startsWith('--'))
const scene=process.argv.find(arg=>arg.startsWith('--scene='))?.slice(8)||'saal-8-mitte'
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 for(const file of inputs.length?inputs:['dist/Block-04-Kompakt.html']){
  for(const [width,height] of [[960,560],[390,780]]){
   const mobile=width<height
   const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,offline:true})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(()=>{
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
   url.search='lab&compact'
   url.hash=scene
   await page.goto(url.href)
   await page.waitForFunction(()=>window.lab&&lab.times.length>=5&&!document.querySelector('#loading').getClientRects().length,null,{timeout:60000})
   const stats=await page.evaluate(async()=>{
    Object.assign(lab.look,{bodycam:false,grain:0,scale:1,tier:2})
    const frames=[]
    for(let i=0;i<40;i++){
     await new Promise(requestAnimationFrame)
     const frame=window.readFrame()
     if(i>=15&&frame.calls)frames.push(frame)
    }
    const median=key=>frames.map(f=>f[key]).sort((a,b)=>a-b)[Math.floor(frames.length/2)]
    const canvas=document.querySelector('#view')
    return {size:[canvas.width,canvas.height],samples:frames.length,calls:median('calls'),triangles:median('triangles')}
   })
   assert.deepEqual(errors,[])
   assert.ok(stats.samples>=10&&stats.triangles>0)
   console.log(file,scene,width,JSON.stringify(stats))
   await page.close()
  }
 }
}finally{await browser.close()}
