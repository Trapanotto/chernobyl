// Optional end-to-end check. Keep the normal build and node --test dependency-free.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 const page=await browser.newPage({viewport:{width:812,height:375},isMobile:true,hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const file=process.argv.includes('--compact')?'Block-04-Kompakt.html':'Block-04.html'
 await page.context().setOffline(true)
 await page.goto(new URL('../dist/'+file+'?lab&mobile',import.meta.url).href)
 await page.waitForSelector('#hud',{timeout:90000})
 await page.waitForSelector('#loading',{state:'hidden'})
 await page.waitForSelector('#view[data-detail="ready"]')
 const pressed=selector=>page.getAttribute(selector,'aria-pressed')
 for(const [width,height] of [[812,375],[390,844],[320,568],[568,320],[1024,768]]){
   await page.setViewportSize({width,height})
   const clipped=await page.locator('#buttons').evaluate(root=>{
     const r=root.getBoundingClientRect()
     return [...root.children].filter(el=>{
       const b=el.getBoundingClientRect()
       return b.top<0||b.bottom>innerHeight||b.left<0||b.right>innerWidth||
         b.bottom>r.bottom||b.width<40||b.height<38||el.scrollWidth>el.clientWidth
     }).map(el=>el.id)
   })
   assert.deepEqual(clipped,[],width+' × '+height)
 }
 await page.tap('#openLight')
 await page.waitForFunction(()=>{
   const canvas=document.querySelector('#view')
   return document.querySelector('#renderSize').textContent===canvas.width+' × '+canvas.height+' px'
 })
 const sharpness=page.locator('#opt-sharpness')
 assert.equal(await sharpness.inputValue(),'1')
 await sharpness.press('End')
 assert.equal(await page.evaluate(()=>lab.look.sharpness),1.5)
 await sharpness.press('Home')
 assert.equal(await page.evaluate(()=>lab.look.sharpness),0)
 assert.equal(await page.evaluate(()=>lab.look.scale),1)
 await page.tap('#resetLook')
 assert.equal(await sharpness.inputValue(),'1')
 await page.tap('#closeLight')
 await page.tap('#touchSound')
 assert.equal(await pressed('#touchSound'),'false')
 assert.equal(await page.evaluate(()=>lab.sound.muted),true)
 assert.equal(await page.evaluate(()=>!!lab.sound.ctx),false)
 await page.tap('#touchZoom')
 assert.equal(await pressed('#touchZoom'),'true')
 assert.ok(await page.isDisabled('#touchNight'))
 await page.tap('#openPlan')
 assert.ok(!await page.isVisible('#buttons'))
 await page.tap('#closeMap')
 await page.tap('#help')
 assert.ok(!await page.isVisible('#buttons'))
 await page.tap('#close')
 await page.keyboard.press('g')
 assert.equal(await pressed('#touchZoom'),'false')
 await page.tap('#touchNight')
 assert.equal(await pressed('#touchNight'),'true')
 // Starting muted should work with the entire Web Audio API unavailable.
 await page.evaluate(()=>{
   window.savedAudioContext=window.AudioContext
   window.AudioContext=class{constructor(){throw Error('Audio disabled')}}
 })
 await page.tap('#enter')
 await page.waitForSelector('#touch')
 assert.equal(await page.evaluate(()=>!!lab.sound.ctx),false)
 await page.keyboard.press('k')
 await page.waitForFunction(()=>lab.sound.muted&&!lab.sound.ctx)
 assert.equal(await pressed('#touchSound'),'false')
 await page.evaluate(()=>{window.AudioContext=window.savedAudioContext})
 await page.keyboard.press('k')
 await page.waitForFunction(()=>!lab.sound.muted&&lab.sound.ctx?.state==='running')
 assert.equal(await pressed('#touchSound'),'true')
 // A touch stick must neither emulate nor release a physical Shift key.
 const client=await page.context().newCDPSession(page)
 const stick=(type,x)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:510}]:[]})
 await stick('touchStart',155)
 await stick('touchMove',245)
 await page.waitForSelector('#stick.run')
 await stick('touchEnd')
 assert.equal(await page.locator('#stick').evaluate(el=>el.classList.contains('run')),false)
 await page.tap('[data-do=fly]')
 await page.waitForFunction(()=>lab.player().fly)
 await page.keyboard.down('ShiftLeft')
 await stick('touchStart',155)
 await stick('touchMove',245)
 await page.waitForSelector('#stick.on')
 await stick('touchEnd')
 const altitude=await page.evaluate(()=>lab.player().y)
 await page.waitForFunction(y=>lab.player().y<y-1&&lab.player().vy<-2,altitude,{timeout:5000})
 // Opening the menu while descending must stop flight immediately.
 await page.tap('[data-do=menu]')
 await page.keyboard.up('ShiftLeft')
 const paused=await page.evaluate(async()=>{
   const p=lab.player(),y=p.y,vy=p.vy
   for(let i=0;i<3;i++)await new Promise(requestAnimationFrame)
   return [vy,p.y-y]
 })
 assert.deepEqual(paused,[0,0])
 assert.equal(await pressed('#touchNight'),'true')
 await page.tap('#enter')
 await page.evaluate(()=>{
   lab.arrival('unterreaktor')
   Object.assign(lab.player(),{x:3,z:-15.5,yaw:0,pitch:0})
 })
 const prompt=page.getByRole('button',{name:'Tür öffnen',exact:true})
 await prompt.waitFor()
 for(const [width,height] of [[320,568],[568,320]]){
   await page.setViewportSize({width,height})
   const box=await prompt.boundingBox()
   assert.ok(box.height>=44&&box.x>=0&&box.x+box.width<=width)
   // Tap the left side of the label, outside the usual right-hand tap area.
   await prompt.tap({position:{x:8,y:22}})
   await page.getByRole('button',{name:'Tür schließen',exact:true}).tap()
   await prompt.waitFor()
 }
 await page.tap('#mini')
 await page.tap('#showExit')
 assert.equal(await pressed('#showExit'),'true')
 await page.tap('#closeMap')
 await page.tap('#enter')
 await page.waitForSelector('#destination')
 assert.match(await page.innerText('#destination span'),/m · Aufzug$/)
 assert.ok(await page.locator('#destination').evaluate(el=>el.scrollWidth<=el.clientWidth))
 const arrow=page.locator('#destination.directed')
 const angle=await arrow.evaluate(el=>parseFloat(el.style.getPropertyValue('--bearing')))
 assert.ok(Number.isFinite(angle))
 await page.evaluate(()=>lab.player().yaw+=Math.PI/2)
 await page.waitForFunction(a=>parseFloat(document.querySelector('#destination').style.getPropertyValue('--bearing'))===(a+270)%360,angle)
 assert.match(await page.innerText('#destination small'),/Tür|Durchgang/)
 await page.tap('[data-do=menu]')
 assert.equal(await page.isVisible('#use'),false)
 assert.ok(await page.isDisabled('#touchNight'))
 assert.deepEqual(errors,[])
 console.log(file+' · Mobilmenü, Einstellungen und Türbedienung offline geprüft.')
}finally{await browser.close()}
