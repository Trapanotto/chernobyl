// Optional Playwright check against the bundled site, with a fresh cache for each run.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const root=process.argv.find(s=>/^https?:/.test(s))||'http://127.0.0.1:4173/_site/index.html'
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 for(const mode of ['desktop','fast','mobile','fallback']){
   const mobile=mode==='mobile'
   const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
   await page.addInitScript(mode=>{
     if(mode==='fast'){
       Object.defineProperty(navigator,'connection',{value:{downlink:20,effectiveType:'4g'}})
       Object.defineProperty(navigator,'deviceMemory',{value:8})
     }
     performance.setResourceTimingBufferSize(500)
     new MutationObserver(()=>{
       if(!window.first&&document.querySelector('#hud:not([hidden])'))window.first=Math.round(performance.now())
       if(!window.full&&document.querySelector('#view[data-detail=ready]'))window.full=Math.round(performance.now())
     }).observe(document,{subtree:true,attributes:true})
   },mode)
   if(mode==='fallback')await page.route('**/base-*.bin',route=>route.fulfill({body:'truncated'}))
   if(mode==='desktop'||mobile){
     const session=await page.context().newCDPSession(page)
     await session.send('Network.enable')
     await session.send('Network.emulateNetworkConditions',{offline:false,latency:70,downloadThroughput:1250000,uploadThroughput:500000})
   }
   await page.goto(root+(mode==='fallback'?'?compact#zentrum':''),{waitUntil:'domcontentloaded'})
   await page.waitForFunction(()=>window.first&&window.full,null,{timeout:60000})
   const info=await page.evaluate(()=>{
     const files=performance.getEntriesByType('resource')
     return {first,full,profile:document.querySelector('#view').dataset.textures,requests:files.length,
       MiB:+(files.reduce((n,f)=>n+f.transferSize,0)/1048576).toFixed(2),
       extras:files.filter(f=>/fieldbook-|house-map-/.test(f.name)).length,
       packs:files.filter(f=>f.name.endsWith('.bin')).length,
       singles:files.filter(f=>f.name.includes('/mobile/')&&f.name.endsWith('.webp')).length}
   })
   console.log(mode,info)
   assert.ok(info.requests<80&&info.MiB<15)
   assert.equal(info.extras,0)
   assert.equal(info.packs,2)
   if(mode==='fallback')assert.ok(info.singles>0)
   else assert.equal(info.singles,0)
   if(mode==='fast'){
     assert.equal(info.profile,'auto')
     await page.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('/offline/')))
   }
   if(mobile)assert.equal(info.profile,'compact')
   await page.keyboard.press('q')
   await page.waitForSelector('#archive[open]')
   await page.keyboard.press('Escape')
   await page.keyboard.press('u')
   await page.waitForSelector('#houseSearch')
   await page.keyboard.press('Escape')
   await page.keyboard.press('i')
   await page.click('[data-tier="3"]')
   assert.equal(await page.getAttribute('[data-tier="3"]','aria-pressed'),'true')
   assert.deepEqual(errors,[])
   await page.close()
 }
}finally{await browser.close()}
