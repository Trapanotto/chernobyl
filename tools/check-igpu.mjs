// Smoke test the integrated GPU preset and framebuffer changes at fixed size.
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 const page=await browser.newPage({viewport:{width:1920,height:1080}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'hardwareConcurrency',{value:8})
  Object.defineProperty(navigator,'deviceMemory',{value:8})
  const observer=new MutationObserver(()=>{
   if(document.querySelector('#hud')?.hidden===false&&window.lab?.times.length){
    window.playable=performance.now()
    observer.disconnect()
   }
  })
  observer.observe(document,{subtree:true,attributes:true,attributeFilter:['hidden']})
  let calls=0,triangles=0
  const proto=WebGL2RenderingContext.prototype
  for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
   const original=proto[name]
   proto[name]=function(...args){
    calls++
    if(args[0]===this.TRIANGLES)triangles+=args[name.includes('Elements')?1:2]*(name.endsWith('Instanced')?args.at(-1):1)/3
    return original.apply(this,args)
   }
  }
  window.readLoad=()=>{const result={calls,triangles};calls=triangles=0;return result}
 })
 const url=new URL(process.argv.slice(2).find(a=>a.startsWith('http'))||pathToFileURL('dist/Block-04-Kompakt.html'))
 url.search='lab&igpu=1';url.hash='zentrum-2019'
 await page.goto(url.href)
 await page.waitForSelector('#view[data-detail=ready]',{timeout:90000})
 if(url.protocol.startsWith('http')){
  const start=await page.evaluate(()=>{
   const packs=performance.getEntriesByType('resource').filter(r=>r.name.includes('/assets/')&&r.startTime<window.playable)
   return {playable:window.playable,files:packs.map(r=>new URL(r.name).pathname.split('/').pop()),bytes:packs.reduce((sum,r)=>sum+r.decodedBodySize,0)}
  })
  console.log(start)
  assert.ok(start.playable>0)
  assert.equal(start.files.length,1)
  assert.match(start.files[0],/^start-.*[.]bin$/)
  assert.ok(start.bytes>0&&start.bytes<=128*1024)
 }
 const loads=[]
 for(const tier of [4,0,1,4]){
  if(loads.length)await page.evaluate(t=>document.querySelector('[data-tier="'+t+'"]').click(),tier)
  const result=await page.evaluate(async()=>{
   const canvas=document.querySelector('#view'),gl=canvas.getContext('webgl2')
   for(let i=0;i<25;i++)await new Promise(requestAnimationFrame)
   readLoad()
   await new Promise(requestAnimationFrame)
   return {...readLoad(),tier:lab.look.tier,size:[canvas.width,canvas.height],error:gl.getError(),lost:gl.isContextLost()}
  })
  console.log(result)
  assert.equal(result.tier,tier)
  assert.deepEqual(result.size,[1920,1080])
  assert.equal(result.error,0)
  assert.equal(result.lost,false)
  assert.ok(result.triangles>10000)
  loads.push(result)
 }
 assert.ok(loads[0].calls<loads[1].calls&&loads[0].triangles<loads[1].triangles)
 assert.ok(!new URL(page.url()).searchParams.has('igpu'))
 assert.deepEqual(errors,[])
}finally{await browser.close()}
