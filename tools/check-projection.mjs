import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 for(const mobile of [true,false]){
  const p=await browser.newPage({viewport:mobile?{width:390,height:780}:{width:960,height:560},isMobile:mobile,hasTouch:mobile,offline:true})
  const errors=[]; p.on('pageerror',e=>{console.log(e.message.slice(0,300));errors.push(e.message)})
  p.setDefaultTimeout(60000)
  await p.goto(new URL('../dist/Block-04'+(mobile?'-Kompakt':'')+'.html?lab#filmtisch',import.meta.url).href)
  await p.waitForFunction(()=>window.lab&&lab.times.length>=5&&!document.querySelector('#loading').getClientRects().length)
  p.setDefaultTimeout(12000)
  const press=selector=>mobile?p.tap(selector):p.click(selector)
  for(const [index,suffix] of ['','-1986','-2019'].entries()){
   if(mobile){
    if(await p.isVisible('[data-do="menu"]'))await p.tap('[data-do="menu"]')
    await p.tap('#openNotes')
   }else await p.keyboard.press('q')
   await press('[data-date="'+index+'"]')
   await press('[data-visit="filmtisch"]')
   if(mobile&&await p.isVisible('#enter'))await p.tap('#enter')
   for(const [id,target] of [['filmtisch','Projektor'],['projektor','Filmtisch']]){
    await p.waitForFunction(([hash,target])=>location.hash===hash&&lab.player().floor===1&&document.querySelector('#use span').textContent.includes(target),['#'+id+suffix,target])
    if(process.env.CAPTURE){
     await p.waitForTimeout(350)
     await p.screenshot({path:'/tmp/'+id+'-'+mobile+index+'.png'})
    }
    if(id==='filmtisch'&&index!==2){
     if(mobile)await p.tap('#splitTime')
     else await p.keyboard.press('4')
     assert.ok(await p.isDisabled('#filmPrev'))
     await press('#filmNext')
     assert.equal(await p.textContent('#filmViewer output'),'Bild 2 / 96')
     await press('#filmPlay')
     await p.waitForFunction(()=>Number(document.querySelector('#filmViewer input').value)>24)
     await press('#filmPlay')
     if(process.env.CAPTURE)await p.screenshot({path:'/tmp/filmviewer-'+mobile+'.png'})
     await p.locator('#filmViewer input').evaluate(el=>{el.value='96';el.dispatchEvent(new Event('input'))})
     assert.equal(await p.textContent('#filmViewer output'),'Bild 96 / 96')
     assert.ok(await p.isDisabled('#filmNext'))
     await press('#filmPrev')
     assert.equal(await p.textContent('#filmViewer output'),'Bild 95 / 96')
     await p.selectOption('#filmRate','48')
     await press('#filmRepeat')
     await press('#filmPlay')
     await p.waitForFunction(()=>Number(document.querySelector('#filmViewer input').value)<35)
     await p.selectOption('#filmRate','6')
     assert.equal(await p.textContent('#filmPlay'),'Pause')
     await press('#filmRepeat')
     assert.equal(await p.getAttribute('#filmRepeat','aria-pressed'),'false')
     await p.selectOption('#filmChoice',{index:1})
     assert.equal(await p.textContent('#filmPlay'),'Abspielen')
     assert.equal(await p.inputValue('#filmRate'),'6')
     await p.selectOption('#filmRate','24')
     assert.equal(await p.textContent('#filmViewer output'),'Bild 1 / 96')
     assert.equal(await p.locator('.fairCabin').count(),20)
     await press('#filmPlay')
     await p.waitForFunction(()=>Number(document.querySelector('#filmViewer input').value)>12)
     await p.locator('#filmViewer input').evaluate(el=>{el.value='51';el.dispatchEvent(new Event('input'))})
     assert.equal(await p.getAttribute('#fairWheel','transform'),'rotate(12)')
     assert.equal(await p.locator('.fairCabin').nth(5).getAttribute('transform'),'rotate(-102)')
     if(mobile&&!index){
      for(const [width,height] of [[320,568],[568,320]]){
       await p.setViewportSize({width,height})
       assert.ok(await p.locator('#archive').evaluate(el=>el.scrollWidth<=el.clientWidth))
       for(const id of ['filmPrev','filmNext','filmPlay','filmRate','filmRepeat','closeNotes']){
        const box=await p.locator('#'+id).boundingBox()
        assert.ok(box.y>=0&&box.y+box.height<=height,id)
       }
       if(process.env.CAPTURE)await p.locator('#archive').screenshot({path:'/tmp/film-'+width+'.png'})
      }
      await p.setViewportSize({width:390,height:780})
     }
     await p.selectOption('#filmChoice',{index:0})
     assert.equal(await p.locator('#boat').count(),1)
     assert.equal(await p.textContent('#filmViewer output'),'Bild 1 / 96')
     await press('#closeNotes')
     if(mobile&&await p.isVisible('#enter'))await p.tap('#enter')
    }else assert.ok(await p.isHidden('#splitTime'))
    if(mobile)await p.tap('#use')
    else await p.keyboard.press('e')
   }
   await p.waitForFunction(hash=>location.hash===hash,'#filmtisch'+suffix)
  }
  assert.deepEqual(errors,[])
  console.log(mobile?'Touch':'Keyboard','projection room round trips OK')
  await p.close()
 }
}finally{await browser.close()}
