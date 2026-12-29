import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 for(const mobile of [true,false]){
  const p=await browser.newPage({viewport:mobile?{width:390,height:780}:{width:960,height:560},isMobile:mobile,hasTouch:mobile,offline:true})
  const errors=[]; p.on('pageerror',e=>{console.log(e.message.slice(0,300));errors.push(e.message)})
  p.setDefaultTimeout(60000)
  await p.goto(new URL('../dist/Block-04'+(mobile?'-Kompakt':'')+'.html?lab#flussbild',import.meta.url).href)
  await p.waitForFunction(()=>window.lab&&lab.times.length>=5&&!document.querySelector('#loading').getClientRects().length)
  p.setDefaultTimeout(12000)
  for(const [index,suffix] of ['', '-1986','-2019'].entries()){
   const press=selector=>mobile?p.tap(selector):p.click(selector)
   const notes=async()=>{
    if(mobile){
     if(await p.isVisible('[data-do="menu"]'))await p.tap('[data-do="menu"]')
     await p.tap('#openNotes')
    }else await p.keyboard.press('q')
    await p.waitForSelector('#archive[open] .pairedStops')
   }
   await notes()
   await press('[data-date="'+index+'"]')
   for(const id of ['hotelfernseher','reisewecker']){
    await press('[data-visit="'+id+'"]')
    await p.waitForFunction(hash=>location.hash===hash&&lab.player().floor===4,'#'+id+suffix)
    if(process.env.CAPTURE&&id==='reisewecker'){
     await p.waitForTimeout(400)
     await p.screenshot({path:'/tmp/alarm-'+mobile+index+'.png'})
    }
    if(id==='reisewecker'){
     if(mobile&&await p.isVisible('#enter'))await p.tap('#enter')
     await p.waitForFunction(()=>document.querySelector('#use span').textContent.includes('Hotelrezeption'))
     if(mobile)await p.tap('#use')
     else await p.keyboard.press('e')
     await p.waitForFunction(hash=>location.hash===hash&&lab.player().floor===0,'#gaestebuch'+suffix)
     await p.waitForFunction(()=>document.querySelector('#use span').textContent.includes('Rezeption'))
     if(process.env.CAPTURE&&!index)await p.screenshot({path:'/tmp/desk-'+mobile+'.png'})
    }
    await notes()
    assert.equal(await p.getAttribute('[data-date="'+index+'"]','aria-pressed'),'true')
   }
   if(process.env.CAPTURE&&!index)await p.screenshot({path:'/tmp/river-notes-'+mobile+'.png'})
   await press('[data-visit="flussbild"]')
   await p.waitForFunction(hash=>location.hash===hash,'#flussbild'+suffix)
   if(mobile&&await p.isVisible('#enter'))await p.tap('#enter')
   await p.waitForFunction(()=>document.querySelector('#use span').textContent.includes('Schiffsanleger'))
   if(process.env.CAPTURE&&!index)await p.screenshot({path:'/tmp/print-'+mobile+'.png'})
   if(mobile)await p.tap('#use')
   else await p.keyboard.press('e')
   await p.waitForFunction(hash=>location.hash===hash&&lab.player().city&&lab.player().house==null,'#bootsblick'+suffix)
   if(process.env.CAPTURE&&!index)await p.screenshot({path:'/tmp/pier-'+mobile+'.png'})
   await notes()
   assert.equal(await p.getAttribute('[data-date="'+index+'"]','aria-pressed'),'true')
   await press('[data-visit="flussbild"]')
   await p.waitForFunction(hash=>location.hash===hash&&lab.player().house!=null,'#flussbild'+suffix)
  }
  assert.deepEqual(errors,[])
  console.log(mobile?'Touch':'Keyboard','river excursion OK')
  await p.close()
 }
}finally{await browser.close()}
