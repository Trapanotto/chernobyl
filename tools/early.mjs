// Bundled inline on the public page. Let the mobile renderer use
// idle CPU while the larger city and renderer modules are downloading.
import {handheld,materialSize} from '../src/device.js'
import {order} from '../src/workshop.js'

if(handheld&&materialSize===512&&globalThis.Worker){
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
   let scale=1
   try{if(JSON.parse(localStorage.getItem('block04.optics.v1'))?.tier===3)scale=.5}catch{}
   early.scale=scale
   early.decals=ready(ART_FILES).then(()=>start('decals',{scale,size:materialSize},ART_ENTRY),()=>null)
 }
}
