// Exercise the complete photo workflow in an isolated, offline mobile browser.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'
import {stops} from '../src/comparison.js'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:process.argv.includes('--edge')?'msedge':undefined})
try{
 for(const edition of ['Block-04-Kompakt','Block-04']){
  const page=await browser.newPage({viewport:{width:390,height:780},isMobile:true,hasTouch:true,offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(new URL('../dist/'+edition+'.html?lab#leitwarte',import.meta.url).href)
  const ready=()=>page.waitForFunction(()=>window.lab&&lab.times.length>=6&&!document.querySelector('#loading').getClientRects().length,null,{timeout:90000})
  await ready()
  const cards=page.locator('#contactSheet button')
  const current=page.locator('#contactSheet button[aria-current=true]')
  const album=page.locator('#exportAlbum')
  const open=async()=>{
   await page.keyboard.press('x')
   await page.waitForSelector('#compare[open]:not(.busy)')
   assert.equal(await cards.count(),stops.length)
  }
  const route=[stops.find(s=>s.slug==='leitwarte'),...stops.filter(s=>s.slug!=='leitwarte')]
  for(const [i,item] of route.entries()){
   const slug=item.slug
   if(i===1||i===21){
    await page.locator('#motif').tap()
    const grid=page.locator('#motifGrid button')
    assert.equal(await grid.count(),stops.length)
    await page.locator('#missingMotifs').tap()
    assert.equal(await grid.count(),stops.length-i)
    const site=page.locator('#motifSite')
    await site.selectOption(i===1?'Block 4':'Hotel Polissja')
    assert.equal(await grid.count(),i===1?4:2)
    if(i===1){
     await page.tap('#browsePlace')
     assert.ok(await page.isDisabled('#nextPhoto'))
     assert.ok(await page.isDisabled('#prevPhoto'))
     await page.tap('#closeGallery')
     assert.ok(await page.isVisible('#motifPicker'))
     const [one]=await Promise.all([page.waitForEvent('download'),page.tap('#exportPlace')])
     assert.equal(one.suggestedFilename(),'Tschernobyl-Block-4.jpg')
     const bytes=await readFile(await one.path())
     assert.equal(await page.evaluate(async src=>{
      const img=new Image();img.src=src;await img.decode();return img.width
     },'data:image/jpeg;base64,'+bytes.toString('base64')),640)
     await site.selectOption('Energetik')
     assert.ok(await page.isHidden('#exportPlace'))
     await site.selectOption('Block 4')
    }
    if(i===21){
     assert.ok((await grid.first().textContent()).endsWith('Teewagen'))
     await page.locator('#allMotifs').tap()
     assert.equal(await grid.count(),5)
    }
    if(process.argv.includes('--shots'))await page.screenshot({path:'/tmp/cn-picker-'+i+'.png'})
    await grid.filter({hasText:item.name}).tap()
    await page.waitForFunction(slug=>location.hash==='#'+slug,slug)
   }else if(i){
    await cards.filter({hasText:item.name}).tap()
    await page.waitForFunction(slug=>location.hash==='#'+slug,slug)
   }
   await open()
   assert.ok((await current.textContent()).endsWith(item.name),slug)
   const rect=await current.boundingBox()
   assert.ok(rect.x>=0&&rect.x+rect.width<=390.5,slug)
   assert.equal(await album.isVisible(),i>0)
   assert.ok(await page.locator('.film').isVisible())
   if(!i){
    await page.setViewportSize({width:568,height:320})
    const date=page.locator('#pair .right')
    const controls=await page.locator('.pairActions').boundingBox()
    assert.ok((await date.boundingBox()).y>controls.y+controls.height)
    await page.setViewportSize({width:390,height:780})
    await page.locator('#curtain').evaluate(el=>{
     el.value='80'
     el.dispatchEvent(new Event('input'))
    })
    await date.waitFor({state:'hidden'})
    await page.locator('#pairFocus').tap()
    assert.ok(await page.locator('.film').isHidden())
    const zoom=page.locator('#pairZoom')
    await zoom.tap()
    assert.ok(await page.locator('#curtain').isHidden())
    const views=page.locator('#pair canvas')
    const session=await page.context().newCDPSession(page)
    const touch=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
    const center=()=>views.first().evaluate(el=>{
     const r=el.getBoundingClientRect(),box=el.parentElement.getBoundingClientRect()
     return [(box.x+box.width/2-r.x)/r.width,(box.y+box.height/2-r.y)/r.height]
    })
    let previous
    for(const [width,height] of [[320,568],[740,360]]){
     await page.setViewportSize({width,height})
     await page.waitForTimeout(150)
     const buttons=await page.locator('#pairPresets').boundingBox()
     assert.ok(buttons.x>=0&&buttons.x+buttons.width<=width)
     if(previous){
      const rotated=await center()
      assert.ok(rotated.every((x,i)=>Math.abs(x-previous[i])<.001))
     }
     await page.locator('#zoomCenter').tap()
     const start=await views.first().boundingBox()
     assert.ok(Math.abs(start.width/start.height-await views.first().evaluate(el=>el.width/el.height))<.005)
     await touch('touchStart',120,130)
     await touch('touchMove',155,155)
     await touch('touchEnd')
     await page.waitForFunction(()=>parseFloat(document.querySelector('#pair').style.getPropertyValue('--panX'))>0)
     await page.locator('#zoomCenter').tap()
     await page.keyboard.press('ArrowRight')
     assert.ok((await views.first().boundingBox()).x<start.x)
     await page.keyboard.press('Home')
     assert.ok(Math.abs((await views.first().boundingBox()).x-start.x)<1)
     await page.mouse.move(width*.4,height*.4)
     await page.mouse.down()
     await page.mouse.move(width*.4+30,height*.4-20)
     await page.mouse.up()
     const moved=await views.first().boundingBox()
     assert.ok(Math.abs(moved.x-start.x-30)<1&&Math.abs(moved.y-start.y+20)<1)
     assert.equal(await views.evaluateAll(list=>new Set(list.map(c=>getComputedStyle(c).transform)).size),1)
     previous=await center()
     for(const factor of [3,4,1.5,2]){
      await page.selectOption('#zoomScale',String(factor))
      const scaled=await views.first().boundingBox()
      assert.ok(Math.abs(scaled.width/start.width-factor/2)<.001)
      assert.ok((await center()).every((x,i)=>Math.abs(x-previous[i])<.001))
     }
     const [detail]=await Promise.all([page.waitForEvent('download'),page.locator('#exportZoom').tap()])
     assert.equal(detail.suggestedFilename(),'Tschernobyl-leitwarte-Detail.jpg')
     const bytes=await readFile(await detail.path())
     assert.equal(bytes.readUInt16BE(),0xffd8)
     const dimensions=await page.evaluate(async src=>{
      const image=new Image()
      image.src=src
      await image.decode()
      return [image.width,image.height]
     },'data:image/jpeg;base64,'+bytes.toString('base64'))
     assert.deepEqual(dimensions,width===320?[960,1796]:[1600,850])
     if(process.argv.includes('--shots'))await detail.saveAs('/tmp/cn-detail-'+width+'.jpg')
     if(process.argv.includes('--shots'))await page.screenshot({path:'/tmp/cn-loupe-'+width+'.png'})
    }
    await page.setViewportSize({width:390,height:780})
    await session.detach()
    const play=page.locator('#pairPlay')
    await play.tap()
    await page.waitForFunction(()=>Number(document.querySelector('#curtain').value)>80)
    await play.tap()
    assert.equal(await play.textContent(),'Abspielen')
    await play.tap()
    for(const split of ['100','0','50']){
     await page.locator('[data-split="'+split+'"]').tap()
     assert.equal(await play.textContent(),'Abspielen')
     assert.equal(await page.locator('#curtain').inputValue(),split)
     assert.equal(await page.locator('#seam').isVisible(),split==='50')
    }
    await page.locator('#pairFocus').tap()
   }
   if(process.argv.includes('--shots')&&i>=5)await page.screenshot({path:'/tmp/cn-album-'+edition+'-'+slug+'.png'})
   await page.locator('#saveMotif').tap()
   assert.equal(await current.textContent(),'✓'+item.name)
  }
  await page.reload()
  await ready()
  await open()
  assert.equal(await page.locator('#contactSheet .recorded').count(),stops.length)
  await page.locator('#motif').tap()
  assert.ok(await page.isDisabled('#missingMotifs'))
  assert.equal(await page.locator('#motifGrid .recorded').count(),stops.length)
  const tiles=page.locator('#motifGrid button')
  const move=async(key,index)=>{
   await page.keyboard.press(key)
   assert.ok(await tiles.nth(index).evaluate(b=>document.activeElement===b),key+' → '+index)
  }
  for(const [width,columns] of [[960,5],[568,3],[320,2]]){
   await page.setViewportSize({width,height:568})
   await tiles.first().focus()
   await move('ArrowRight',1)
   await move('ArrowDown',columns+1)
   await move('ArrowUp',1)
   await move('ArrowLeft',0)
   await move('End',stops.length-1)
   assert.ok(await tiles.last().evaluate(b=>b.getBoundingClientRect().bottom<=b.parentElement.getBoundingClientRect().bottom+1))
   await move('Home',0)
  }
  assert.ok(await page.isHidden('#exportPlace'))
  await page.selectOption('#motifSite','Hotel Polissja')
  assert.match(await page.textContent('#exportPlace'),/5 Fotos/)
  await tiles.nth(3).focus()
  await move('ArrowDown',4)
  await move('ArrowRight',4)
  await move('ArrowUp',2)
  for(const [w,h] of [[320,568],[568,320]]){
   await page.setViewportSize({width:w,height:h})
   assert.ok(await page.locator('#motifPicker').evaluate(d=>d.scrollWidth<=d.clientWidth&&d.scrollHeight<=d.clientHeight))
   if(process.argv.includes('--shots'))await page.screenshot({path:'/tmp/cn-place-'+w+'.png'})
   await page.tap('#browsePlace')
   assert.match(await page.textContent('#photoTitle'),/^1 \/ 5 .*Hotel Polissja/)
   await page.keyboard.press('ArrowLeft')
   assert.match(await page.textContent('#photoTitle'),/^5 \/ 5 .*Schlüssel 414/)
   await page.keyboard.press('Escape')
   assert.ok(await page.isVisible('#motifPicker'))
   assert.equal(await page.inputValue('#motifSite'),'Hotel Polissja')
  }
  await page.setViewportSize({width:390,height:780})
  const [local]=await Promise.all([page.waitForEvent('download'),page.tap('#exportPlace')])
  assert.equal(local.suggestedFilename(),'Tschernobyl-Hotel-Polissja.jpg')
  if(process.argv.includes('--shots'))await local.saveAs('/tmp/cn-hotel-album.jpg')
  await page.keyboard.press('Escape')
  await page.locator('#motifPicker').waitFor({state:'hidden'})
  const gallery=page.locator('#gallery')
  await page.locator('#browsePhotos').tap()
  await gallery.waitFor()
  const photo=page.locator('#savedPhoto')
  await photo.evaluate(img=>img.decode())
  const original=await photo.getAttribute('src')
  if(process.argv.includes('--shots'))await page.screenshot({path:'/tmp/cn-gallery-'+edition+'.png'})
  await page.locator('#nextPhoto').tap()
  assert.notEqual(await photo.getAttribute('src'),original)
  await page.keyboard.press('ArrowLeft')
  assert.equal(await photo.getAttribute('src'),original)
  const box=await photo.boundingBox()
  await page.mouse.move(box.x+box.width*.8,box.y+100)
  await page.mouse.down()
  await page.mouse.move(box.x+box.width*.2,box.y+100)
  await page.mouse.up()
  assert.notEqual(await photo.getAttribute('src'),original)
  await page.keyboard.press('Escape')
  await gallery.waitFor({state:'hidden'})
  assert.ok(await album.isVisible())
  const [download]=await Promise.all([page.waitForEvent('download'),album.tap()])
  assert.equal(download.suggestedFilename(),'Tschernobyl-Fototour.jpg')
  const data=await readFile(await download.path())
  const size=await page.evaluate(async src=>{
   const image=new Image()
   image.src=src
   await image.decode()
   return [image.width,image.height]
  },'data:image/jpeg;base64,'+data.toString('base64'))
  assert.ok(size[0]>900&&size[1]>1000)
  await page.locator('#browsePhotos').tap()
  await page.locator('#nextPhoto').tap()
  assert.equal(await photo.getAttribute('alt'),stops[0].name)
  for(const [width,height] of [[320,568],[568,320]]){
   await page.setViewportSize({width,height})
   await photo.evaluate(img=>img.decode())
   assert.ok(await gallery.evaluate(g=>g.scrollHeight<=g.clientHeight&&g.scrollWidth<=g.clientWidth))
   assert.ok(await gallery.evaluate(g=>{
    const r=g.getBoundingClientRect()
    return r.top>=0&&r.left>=0&&r.right<=visualViewport.width&&r.bottom<=visualViewport.height
   }))
   if(process.argv.includes('--shots'))await gallery.screenshot({path:'/tmp/cn-gallery-'+edition+'-'+width+'.png'})
  }
  await page.locator('#visitPhoto').tap()
  await page.waitForFunction(()=>location.hash==='#galerie'&&!document.querySelector('#compare').open)
  assert.ok(await gallery.isHidden())
  await page.setViewportSize({width:390,height:780})
  await open()
  assert.ok((await current.textContent()).endsWith(stops[0].name))
  assert.equal(await page.locator('#contactSheet .recorded').count(),stops.length)
  await page.tap('#motif')
  await page.selectOption('#motifSite','Hotel Polissja')
  await page.tap('#browsePlace')
  await page.tap('#prevPhoto')
  await page.tap('#visitPhoto')
  await page.waitForFunction(()=>location.hash==='#zimmerschluessel'&&!document.querySelector('#compare').open)
  assert.ok(await page.isHidden('#motifPicker'))
  assert.ok(await gallery.isHidden())
  assert.deepEqual(errors,[])
  await page.close()
  console.log(edition+' · '+stops.length+' Motive nach Neustart erhalten, JPEG '+size.join(' × '))
 }
}finally{await browser.close()}
