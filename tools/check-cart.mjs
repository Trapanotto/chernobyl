import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 for(const mobile of [true,false]){
  const p=await browser.newPage({viewport:mobile?{width:320,height:568}:{width:960,height:560},isMobile:mobile,hasTouch:mobile,offline:true})
  const errors=[]; p.on('pageerror',e=>{console.log(e.message.slice(0,300));errors.push(e.message)})
  p.setDefaultTimeout(60000)
  await p.goto(new URL('../dist/Block-04'+(mobile?'-Kompakt':'')+'.html?lab#behandlung',import.meta.url).href)
  await p.waitForFunction(()=>window.lab&&lab.times.length>=5&&!document.querySelector('#loading').getClientRects().length)
  p.setDefaultTimeout(12000)
  for(const [i,suffix] of ['', '-1986', '-2019'].entries()){
   for(const id of ['instrumentenwagen','behandlung','dienstzimmer','dienstzimmer-2','dienstzimmer-3','dienstzimmer-4','ruftaster-4','ruftaster-3','ruftaster-2','ruftaster-1']){
    if(mobile)await p.tap('#openNotes')
    else await p.keyboard.press('q')
    const press=selector=>mobile?p.tap(selector):p.click(selector)
    const floor=Number(id.split('-')[1]||1)
    if(id.startsWith('dienstzimmer')||id.startsWith('ruftaster'))await p.selectOption('.station-wahl select',String(floor))
    await press('[data-date="'+i+'"]')
    assert.ok(await p.locator('#archive').evaluate(d=>d.scrollWidth<=d.clientWidth))
    if(id.startsWith('ruftaster')){
     const bed=p.locator('.bedsideVisit')
     assert.equal(await bed.textContent(),(i===2?'Nachttisch':'Ruftaster')+' · '+(floor*100+6))
     if(process.env.CAPTURE&&floor===3){
      await bed.scrollIntoViewIfNeeded()
      await p.screenshot({path:'/tmp/ward-links-'+mobile+i+'.png'})
     }
    }
    await press('[data-visit="'+id+'"]')
    await p.waitForFunction(hash=>location.hash===hash&&!document.querySelector('#archive').open,'#'+id+suffix)
    if(mobile)await p.tap('#enter')
    await p.evaluate(()=>{lab.times.length=0})
    await p.waitForFunction(()=>lab.times.length>=4)
    if(process.env.CAPTURE&&i!==1)await p.screenshot({path:'/tmp/'+id+'-'+mobile+i+'.png'})
    if(id.startsWith('ruftaster')){
     assert.equal(await p.evaluate(()=>lab.player().floor),floor)
     assert.match(await p.textContent('#use span'),/Dienstzimmer/)
    }
    if(id.startsWith('dienstzimmer')){
     assert.equal(await p.evaluate(()=>lab.player().floor),floor)
     if(i===2)assert.ok(await p.isHidden('#use'))
     else{
      await p.waitForFunction(n=>document.querySelector('#use span').textContent.includes('Zimmer '+n),floor*100+6)
      if(mobile)await p.tap('#use')
      else await p.keyboard.press('e')
      await p.waitForFunction(([hash,f])=>location.hash===hash&&lab.player().floor===f,['#station-'+(floor*100+6)+suffix,floor])
     }
     if(i===2){
      await p.evaluate(hash=>{location.hash=hash},'station-'+(floor*100+6)+suffix)
      await p.reload()
      await p.waitForFunction(()=>window.lab&&lab.times.length>=5&&!document.querySelector('#loading').getClientRects().length)
      if(mobile&&await p.isVisible('#enter'))await p.tap('#enter')
     }
     for(const [text,slug] of [[i===2?'Nachttisch':'Ruftaster','ruftaster-'+floor],['Dienstzimmer',id]]){
      await p.waitForFunction(text=>document.querySelector('#use span').textContent.includes(text),text)
      if(mobile)await p.tap('#use')
      else await p.keyboard.press('e')
      await p.waitForFunction(([hash,f])=>location.hash===hash&&lab.player().floor===f,['#'+slug+suffix,floor])
     }
    }
    if(mobile)await p.tap('[data-do="menu"]')
   }
  }
  assert.deepEqual(errors,[])
  console.log(mobile?'Touch':'Keyboard','procedure room, trolley and ward call OK')
  await p.close()
 }
}finally{await browser.close()}
