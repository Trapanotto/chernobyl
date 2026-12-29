import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 for(const mobile of [true,false]){
  const p=await browser.newPage({viewport:mobile?{width:320,height:568}:{width:960,height:560},isMobile:mobile,hasTouch:mobile,offline:true})
  const errors=[]; p.on('pageerror',e=>{console.log(e.message.slice(0,300));errors.push(e.message)})
  p.setDefaultTimeout(60000)
  await p.goto(new URL('../dist/Block-04'+(mobile?'-Kompakt':'')+'.html?lab#kasse',import.meta.url).href)
  await p.waitForFunction(()=>window.lab&&lab.times.length>=5&&!document.querySelector('#loading').getClientRects().length)
  p.setDefaultTimeout(12000)
  const press=selector=>mobile?p.tap(selector):p.click(selector)
  for(const [index,suffix] of ['','-1986','-2019'].entries()){
   for(const [i,target] of ['saal-3-links','saal-8-mitte','saal-16-rechts'].entries()){
    if(i===0){
     if(mobile){
      if(await p.isVisible('[data-do="menu"]'))await p.tap('[data-do="menu"]')
      await p.tap('#openNotes')
     }else await p.keyboard.press('q')
     await press('[data-file="3"]')
    }
    await press('[data-date="'+index+'"]')
    await p.selectOption('.theatreDirectory select','20')
    await press('[data-visit="eintritt-'+(i+1)+'"]')
    if(mobile&&await p.isVisible('#enter'))await p.tap('#enter')
    await p.waitForFunction(([hash,row])=>location.hash===hash&&document.querySelector('#use span').textContent.endsWith('Reihe '+row),['#eintritt-'+(i+1)+suffix,target.split('-')[1]])
    if(process.env.CAPTURE&&index===0){
     await p.waitForTimeout(350)
     await p.screenshot({path:'/tmp/ticket-'+mobile+i+'.png'})
    }
    if(mobile)await p.tap('#use')
    else await p.keyboard.press('e')
    await p.waitForFunction(hash=>location.hash===hash&&lab.player().floor===0,'#'+target+suffix)
    if(mobile){
     if(await p.isVisible('[data-do="menu"]'))await p.tap('[data-do="menu"]')
     await p.tap('#openNotes')
    }else await p.keyboard.press('q')
    await p.waitForSelector('.hallRows .here.aisle'+i)
    assert.equal(await p.inputValue('.theatreDirectory select'),target.split('-')[1])
    if(process.env.CAPTURE&&index===0)await p.screenshot({path:'/tmp/seat-'+mobile+i+'.png'})
    if(i===2)await press('#closeNotes')
   }
  }
  assert.deepEqual(errors,[])
  console.log(mobile?'Touch':'Keyboard','ticket routes OK')
  await p.close()
 }
}finally{await browser.close()}
