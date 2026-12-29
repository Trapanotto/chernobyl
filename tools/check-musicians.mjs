import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 for(const mobile of [true,false]){
  const p=await browser.newPage({viewport:mobile?{width:390,height:780}:{width:960,height:560},isMobile:mobile,hasTouch:mobile,offline:true})
  const errors=[]; p.on('pageerror',e=>{console.log(e.message.slice(0,300));errors.push(e.message)})
  p.setDefaultTimeout(60000)
  await p.goto(new URL('../dist/Block-04'+(mobile?'-Kompakt':'')+'.html?lab#buehnenorgel',import.meta.url).href)
  await p.waitForFunction(()=>window.lab&&lab.times.length>=5&&!document.querySelector('#loading').getClientRects().length)
  p.setDefaultTimeout(12000)
  const press=selector=>mobile?p.tap(selector):p.click(selector)
  for(const [index,suffix] of ['','-1986','-2019'].entries()){
   for(const id of ['buehnenorgel','schlagzeug']){
    if(index||id!=='buehnenorgel'){
     if(mobile){
      if(await p.isVisible('[data-do="menu"]'))await p.tap('[data-do="menu"]')
      await p.tap('#openNotes')
     }else await p.keyboard.press('q')
     await press('[data-date="'+index+'"]')
     await press('[data-visit="'+id+'"]')
    }
    if(index===1){
     await p.waitForFunction(hash=>location.hash===hash,'#'+id+suffix)
     await p.reload()
     await p.waitForFunction(()=>window.lab&&lab.times.length>=5&&!document.querySelector('#loading').getClientRects().length,null,{timeout:60000})
     assert.match(await p.textContent('#date'),/26/)
    }
    if(mobile&&await p.isVisible('#enter'))await p.tap('#enter')
    await p.waitForFunction(slug=>location.hash==='#'+slug&&lab.player().seated?.instrument&&document.querySelector('#use span').textContent.includes('Mittelgang'),id+suffix)
    assert.equal(await p.evaluate(()=>lab.player().seated.instrument),id)
    if(process.env.CAPTURE&&index!==1)await p.screenshot({path:'/tmp/'+id+'-'+mobile+index+'.png'})
    if(mobile)await p.tap('#use')
    else await p.keyboard.press(index===1?'w':'e')
    await p.waitForFunction(hash=>location.hash===hash&&!lab.player().seated,'#bandprobe'+suffix)
   }
  }
  assert.deepEqual(errors,[])
  console.log(mobile?'Touch':'Keyboard','both instruments and return to aisle OK')
  await p.close()
 }
}finally{await browser.close()}
