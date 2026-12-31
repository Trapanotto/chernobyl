// Scene creation competes with shader compilation and texture decoding at
// startup. Keep the progressive builders separate from synchronous travel.
import {arrivalView,blockView,homes,openingArea} from './arrivals.js'
import {arrivalEra} from './chapters.js'
import {handheld,profile} from './device.js'
import {createRenderer} from './engine.js'
import {levels} from './blueprints.js'
import {buildBlock} from './block.js'
import {buildHome} from './homes.js'
import {named,featured} from './town-plans.js'
import {cityInParts,prepareStreets} from './prypjat.js'
import {worldInParts} from './world.js'
import {siteInParts} from './site.js'

export async function runStages(work,progress){
 let resumed=performance.now()
 for(;;){
   const {done,value}=work.next()
   if(done)return value
   if(value!==undefined){
     progress.set('world',value)
     await progress.breathe()
   }else if(performance.now()-resumed>=12){
     if(globalThis.scheduler?.yield)await scheduler.yield()
     else await new Promise(resolve=>setTimeout(resolve,0))
   }else continue
   resumed=performance.now()
 }
}

// Retain the cache keys used on later visits. Only publish a complete scene
// and discard speculative work when the visitor follows a different link.
async function openingScene(slug,early,book,look,progress){
 if(slug.startsWith('ort=')||!slug&&book.auto&&book.last)return
 const [outside,zone]=openingArea(slug),view=arrivalView(slug),era=arrivalEra(slug)
 if(zone===1){
   const floor=view==='pumpensaal'?levels.findIndex(level=>level.h===12.5):blockView(view).plan
   return {name:'floor'+floor+'/'+era,world:buildBlock(floor,era)}
 }
 if(zone===3){
   progress.say('Straßen und Innenhöfe')
   await runStages(prepareStreets(),progress)
   if(location.hash.slice(1)!==slug)return
   const [index,floor]=homes[view],key=named(featured[index]).key
   return {name:'house'+key+'-'+floor+'/'+era,world:buildHome(key,floor,era)}
 }
 const compact=profile==='compact'
 const work=early?.slug===slug&&early.era===era?early.work:null
 if(zone===2){
   progress.say('Prypjat entsteht')
   const defer=compact||look.tier===4
   const city=work??cityInParts(era,slug!=='evakuierung',handheld||defer,defer)
   return {city:era===2,world:await runStages(city,progress)}
 }
 const plant=work??(outside?siteInParts(era,compact):worldInParts(era,compact))
 return {name:(outside?'yard/':'route/')+era,world:await runStages(plant,progress)}
}

export async function bootRenderer(canvas,progress,look,book){
 const early=globalThis.scenePreview
 delete globalThis.scenePreview
 progress.plan({files:45,shaders:14,models:16,setup:6,world:9,area:8,frame:2})
 progress.say('Vegetation und Geometrie')
 await progress.breathe()
 const slug=location.hash.slice(1)
 let prepared
 const renderer=await createRenderer(canvas,progress,look,openingArea(slug),async()=>{
   prepared=await openingScene(slug,early,book,look,progress)
   if(prepared)progress.set('world',.8)
 })
 progress.set('setup',1)
 progress.say('Gebäude und Gelände')
 await progress.breathe()
 if(prepared&&slug===location.hash.slice(1)){
   const {world,city,name}=prepared
   await runStages(renderer.prepareScene(world,city,name),progress)
 }
 return renderer
}
