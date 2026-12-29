import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 for(const mobile of [true,false]){
  const p=await browser.newPage({viewport:mobile?{width:390,height:780}:{width:960,height:560},isMobile:mobile,hasTouch:mobile,offline:true})
  const errors=[]; p.on('pageerror',e=>{console.log(e.message.slice(0,300));errors.push(e.message)})
  p.setDefaultTimeout(60000)
  await p.goto(new URL('../dist/Block-04'+(mobile?'-Kompakt':'')+'.html?lab#trainingsuhr',import.meta.url).href)
  await p.waitForFunction(()=>window.lab&&lab.times.length>=5&&!document.querySelector('#loading').getClientRects().length)
  if(mobile)await p.tap('#enter')
  else await p.click('#enter')
  const press=()=>mobile?p.tap('#use'):p.keyboard.press('e')
  const waitFor=word=>p.waitForFunction(word=>document.querySelector('#use span').textContent.includes(word),word)
  await waitFor('Trainingsuhr starten')
  await press()
  await waitFor('Stopp')
  const mark=()=>mobile?p.tap('#splitTime'):p.keyboard.press('4')
  await p.waitForTimeout(1100)
  await mark()
  await p.waitForFunction(()=>document.querySelector('#splitTime span').textContent.includes('Zwischenzeit 1'))
  await p.waitForTimeout(1500)
  await mark()
  await p.waitForFunction(()=>document.querySelector('#splitTime span').textContent.includes('Zwischenzeit 2'))
  if(mobile){
   const button=await p.locator('#splitTime').boundingBox()
   const torch=await p.locator('#touch [data-do=torch]').boundingBox()
   assert.ok(button.y+button.height<=torch.y||button.x+button.width<=torch.x)
  }
  const split=await p.textContent('#splitTime span')
  await p.waitForTimeout(650)
  await press()
  await waitFor('Zurücksetzen')
  const held=await p.textContent('#use span')
  assert.match(held,/0:0[3-9],/)
  assert.equal(await p.textContent('#splitTime span'),split)
  assert.ok(await p.isDisabled('#splitTime'))
  await p.waitForTimeout(400)
  assert.equal(await p.textContent('#use span'),held)
  for(const id of ['trainertisch','trainingsuhr']){
   if(mobile){
    await p.tap('[data-do="menu"]')
    await p.tap('#openNotes')
    await p.tap('[data-visit="'+id+'"]')
    await p.tap('#enter')
   }else{
    await p.keyboard.press('q')
    await p.click('[data-visit="'+id+'"]')
   }
   await p.waitForFunction(id=>location.hash==='#'+id,id)
   if(id==='trainertisch'&&process.argv.includes('--shots'))await p.screenshot({path:'/tmp/cn-coach-'+mobile+'.png'})
  }
  await waitFor('Zurücksetzen')
  assert.equal(await p.textContent('#use span'),held)
  assert.equal(await p.textContent('#splitTime span'),split)
  if(process.argv.includes('--shots'))await p.screenshot({path:'/tmp/cn-timer-'+mobile+'.png'})
  await press()
  await waitFor('Trainingsuhr starten')
  assert.ok(await p.isHidden('#splitTime'))
  await p.keyboard.press('3')
  await waitFor('Lasurnyj')
  assert.deepEqual(errors,[])
  console.log(mobile?'Touch':'Tastatur','· Trainingsuhr und Zeitwechsel geprüft')
  await p.close()
 }
}finally{await browser.close()}
