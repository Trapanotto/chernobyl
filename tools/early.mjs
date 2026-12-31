// Bundled inline on the public page. Let the mobile renderer use
// idle CPU while the larger city and renderer modules are downloading.
import {smallAtlas,materialSize,integrated,profile} from '../src/device.js'
import {order} from '../src/workshop.js'

// The renderer starts only after every static module has arrived. Give
// that phase one fifth of the bar and count each completed URL once.
const mainPath='./'+APP_DIR+'main.js'
const loading=document.getElementById('loading')
if(loading&&globalThis.PerformanceObserver){
 const pending=new Set(Array.from(document.querySelectorAll('link[rel=modulepreload]'),link=>link.href))
 pending.add(new URL(mainPath,document.baseURI).href)
 const total=pending.size,weight=.2
 const observer=new PerformanceObserver(list=>{
   const before=pending.size
   for(const entry of list.getEntries())if(entry.responseEnd>0&&entry.decodedBodySize>0)pending.delete(entry.name)
   if(before===pending.size||!loading.finishModules)return
   const count=total-pending.size,share=weight*count/total,percent=Math.floor(share*100)
   loading.style.setProperty('--done',share)
   loading.setAttribute('aria-valuenow',percent)
   document.getElementById('percent').textContent=percent+' %'
   document.getElementById('step').textContent='Programm · '+count+' von '+total+' Modulen'
 })
 try{
   observer.observe({type:'resource',buffered:true})
   loading.finishModules=()=>{
     observer.disconnect()
     delete loading.finishModules
     return weight
   }
 }catch{} // Browsers without buffered resource timing start at the renderer.
}

// Only speculate on exact known areas. Restored positions and changes of
// address use the renderer's final selection. Startup reports any GL errors.
import(GPU_MODULE).then(({pipeline})=>{
 const gpu=pipeline(document.getElementById('view'))
 const slug=location.hash.slice(1)
 const view=slug.replace(/-(1986|2019)$/,'')
 if(Object.hasOwn(CITY_VIEWS,slug))gpu.prepare(true,2)
 else if(Object.hasOwn(YARD_VIEWS,slug))gpu.prepare(true,0)
 else if(HALL_VIEWS.includes(view))gpu.prepare(false,0)
 else if(BLOCK_VIEWS.includes(view))gpu.prepare(false,1)
}).catch(()=>{})

if(globalThis.Worker){
 const base=new URL(APP_DIR,document.baseURI)
 // Reuse the modulepreloads before asking a worker to fetch the same code.
 const ready=files=>Promise.all(files.map(path=>import(path)))
 // A blob URL has no directory for relative module imports.
 async function start(name,options,source){
   let url
   try{
     const code=source.replaceAll('../shared/',new URL('../shared/',base).href)
     url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
   }catch{return order(name,options,base)}
   try{return await order(name,options,base,url)}
   finally{URL.revokeObjectURL(url)}
 }
 const early=globalThis.earlyWorkshop={}
 const view=location.hash.slice(1).replace(/-(1986|2019)$/,'')
 early.kind=HALL_VIEWS.includes(view)?'interior':'shapes'
 early.meshes=ready(MESH_FILES).then(()=>start(early.kind,null,MESH_ENTRY),()=>null)
 if(early.kind==='shapes'&&!BLOCK_VIEWS.includes(view))early.plants=ready(PLANT_FILES).then(()=>start('plants',null,PLANT_ENTRY),()=>null)
 if(globalThis.OffscreenCanvas){
   const scale=smallAtlas ? .5 : 1
   early.scale=scale
   early.decals=ready(ART_FILES).then(()=>start('decals',{scale,size:materialSize},ART_ENTRY),()=>null)
 }
}

// On compact profiles, download the outdoor generators first for known views.
// The second half of the transfer overlaps with the first geometry passes.
const loadModule=path=>import(path)
async function launch(){
 const slug=location.hash.slice(1)
 const city=Object.hasOwn(CITY_VIEWS,slug)
 if((materialSize===512||integrated)&&(city||Object.hasOwn(YARD_VIEWS,slug))){
   const era=(city?CITY_VIEWS:YARD_VIEWS)[slug]
   globalThis.offerScene=(build,town)=>{
     if(city!==town)return
     const work=city?build(era,slug!=='evakuierung',true,integrated||profile==='compact'):build(era,true)
     globalThis.scenePreview={slug,era,work}
   }
   try{await loadModule(CITY_MODULE)}
   finally{delete globalThis.offerScene}
 }
 const main=loadModule(mainPath)
 const job=globalThis.scenePreview
 if(job){
   let pending=true
   main.then(()=>pending=false,()=>pending=false)
   await new Promise(resolve=>setTimeout(resolve,0))
   while(pending&&globalThis.scenePreview===job&&location.hash.slice(1)===slug){
     const until=performance.now()+10
     do{
       const step=job.work.next()
       if(step.done){
         job.work=(function*(){return step.value})()
         return main
       }
     }while(performance.now()<until)
     await new Promise(resolve=>setTimeout(resolve,0))
   }
 }
 return main
}
launch().catch(()=>{
 document.getElementById('failure-reason').textContent='Das Programm konnte nicht geladen werden. Bitte erneut versuchen.'
 document.getElementById('retry').onclick=()=>location.reload()
 document.getElementById('failure').showModal()
})
