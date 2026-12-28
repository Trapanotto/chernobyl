// Optional Playwright test against the web bundle or either self-contained HTML.
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {cues} from '../src/sound-bank.js'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 for(const url of process.argv.filter(s=>/^(https?|file):/.test(s))){
   const page=await browser.newPage({viewport:{width:800,height:500}})
   const offline=url.startsWith('file:'),errors=[]
   let requests=0
   page.on('pageerror',e=>errors.push(e.message))
   page.on('request',req=>{if(req.url().endsWith('.mp3'))requests++})
   if(offline)await page.context().setOffline(true)
   await page.goto(url+'?lab&compact#zentrum')
   await page.waitForSelector('#hud,#failure[open]',{timeout:90000})
   assert.equal(await page.isVisible('#failure'),false,await page.textContent('#failure-reason'))
   assert.equal(requests,0)
   await page.click('#enter')
   await page.waitForFunction(()=>lab.sound.clips||lab.sound.muted)
   assert.equal(await page.evaluate(()=>lab.sound.muted),false)
   const clips=await page.evaluate(()=>Object.entries(lab.sound.clips).map(([key,clip])=>{
     const x=clip.getChannelData(0)
     let peak=0,energy=0
     for(const a of x){peak=Math.max(peak,Math.abs(a));energy+=a*a}
     return {key,peak,rms:Math.sqrt(energy/x.length)}
   }))
   assert.equal(clips.length,Object.keys(cues).length)
   for(const clip of clips)assert.ok(clip.rms>.002&&clip.peak<1,JSON.stringify(clip))
   await page.waitForFunction(()=>lab.sound.music&&lab.sound.layers.has('wind'))
   await page.evaluate(()=>{
     const s=lab.sound
     for(const floor of ['soil','concrete','room','paving','steel'])s.step(floor,.65)
     s.door([0,1,1]);s.bell([0,1,0]);s.television([0,1,3])
     if(!s.layers.has('tv'))throw Error('No TV')
     s.television(null)
     if(s.layers.has('tv'))throw Error('TV still active')
   })
   await page.keyboard.press('k')
   await page.waitForFunction(()=>lab.sound.bus.gain.value<.001)
   await page.keyboard.press('k')
   await page.waitForFunction(()=>lab.sound.bus.gain.value>.7)
   await page.keyboard.press('3')
   await page.waitForFunction(()=>!lab.sound.music)
   assert.equal(requests,offline?0:1)
   assert.deepEqual(errors,[])
   console.log(url,clips.length,'clips, spatial playback, mute and era transition verified')
   await page.close()
 }
}finally{await browser.close()}
