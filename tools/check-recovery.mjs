// Force startup failure and GPU loss without depending on the host graphics driver.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.context().setOffline(true)
 await page.addInitScript(()=>{
   if(window.name)return
   window.name='retry'
   const get=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(type,...args){
     return type==='webgl2'?null:get.call(this,type,...args)
   }
 })
 const url=new URL('../dist/Block-04-Kompakt.html?lab&mobile#schwimmbad',import.meta.url).href
 const retry=async()=>{
   await Promise.all([page.waitForEvent('load'),page.tap('#retry')])
   await page.waitForSelector('#hud',{timeout:90000})
   assert.equal(page.url(),url)
   assert.equal(await page.isVisible('#failure'),false)
 }
 await page.goto(url)
 await page.waitForSelector('#failure')
 assert.match(await page.textContent('#failure-reason'),/WebGL2/)
 await retry()
 // Force loss just before a queued game frame. The browser dispatches
 // webglcontextlost later, so the retry dialog is still closed in this tick.
 await page.evaluate(()=>{
   const gl=document.querySelector('#view').getContext('webgl2')
   const loss=gl.getExtension('WEBGL_lose_context')
   const frame=window.requestAnimationFrame
   window.requestAnimationFrame=callback=>{
     if(callback.name!=='tick')return frame.call(window,callback)
     window.requestAnimationFrame=frame
     return frame.call(window,t=>{
       window.lostFrameCalls=[]
       const watched=['getProgramParameter','drawArrays','drawElements','drawElementsInstanced']
       for(const name of watched){
         const original=gl[name]
         gl[name]=function(...args){
           window.lostFrameCalls.push(name)
           return original.apply(this,args)
         }
       }
       loss.loseContext()
       try{callback(t)}finally{for(const name of watched)delete gl[name]}
     })
   }
 })
 await page.waitForSelector('#failure')
 assert.match(await page.textContent('#failure-reason'),/Grafikkarte/)
 assert.deepEqual(await page.evaluate(()=>window.lostFrameCalls),[])
 await page.keyboard.press('Escape')
 await page.keyboard.press('f')
 assert.equal(await page.evaluate(()=>!!lab.player().fly),false)
 assert.equal(await page.isVisible('#hud'),false)
 await retry()
 await page.waitForSelector('#view[data-detail="ready"]')
 assert.deepEqual(errors,[])
 console.log('Offline-Neustart nach WebGL-Startfehler und Kontextverlust geprüft.')
}finally{await browser.close()}
