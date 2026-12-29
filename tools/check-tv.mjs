import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 for(const mobile of [true,false]){
  const p=await browser.newPage({viewport:mobile?{width:390,height:780}:{width:960,height:560},isMobile:mobile,hasTouch:mobile,offline:true})
  const errors=[]; p.on('pageerror',e=>{console.log(e.message.slice(0,300));errors.push(e.message)})
  p.setDefaultTimeout(60000)
  await p.goto(new URL('../dist/Block-04'+(mobile?'-Kompakt':'')+'.html?lab#hotelfernseher',import.meta.url).href)
  await p.waitForFunction(()=>window.lab&&lab.times.length>=5&&!document.querySelector('#loading').getClientRects().length)
  if(mobile)await p.tap('#enter')
  else await p.click('#enter')
  const key=async selector=>mobile?p.tap(selector):p.keyboard.press(selector==='#use'?'e':'4')
  await key('#use')
  await p.waitForFunction(()=>lab.sound.layers.has('tv'))
  const initial=await p.evaluateHandle(()=>lab.sound.layers.get('tv').src)
  for(const i of [1,2,3,1]){
   await p.waitForSelector('#tvTune[data-channel="'+i+'"]')
   await p.evaluate(()=>lab.times.length=0)
   await p.waitForFunction(()=>lab.times.length>=6)
   const state=await p.evaluate(src=>{
     const voice=lab.sound.layers.get('tv')
     return [voice.src===src,voice.speed,voice.target]
   },initial)
   assert.deepEqual(state,[true,[0,1,.84,1.33][i],[0,.26,.17,.31][i]])
   await key('#tvTune')
  }
  await initial.dispose()
  await key('#use')
  await p.waitForSelector('#tvTune',{state:'hidden'})
  assert.equal(await p.evaluate(()=>lab.sound.layers.has('tv')),false)
  await key('#use')
  await p.waitForSelector('#tvTune[data-channel="1"]')
  await p.keyboard.press('3')
  await p.waitForSelector('#tvTune',{state:'hidden'})
  assert.equal(await p.evaluate(()=>lab.sound.layers.has('tv')),false)
  assert.match(await p.textContent('#use'),/kein Strom/)
  assert.deepEqual(errors,[])
  console.log(mobile?'Touch':'Tastatur','· Senderwechsel und Stromausfall geprüft')
  await p.close()
 }
}finally{await browser.close()}
