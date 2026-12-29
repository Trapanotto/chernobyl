// Bundled inline on the public page. Let the mobile renderer use
// idle CPU while the larger city and renderer modules are downloading.
import {handheld,materialSize} from '../src/device.js'
import {order} from '../src/workshop.js'

if(handheld&&materialSize===512&&globalThis.Worker){
 const base=new URL(APP_DIR,document.baseURI)
 // Reuse the modulepreloads before asking a worker to fetch the same code.
 const ready=files=>Promise.all(files.map(path=>import(path)))
 const early=globalThis.earlyWorkshop={}
 const view=location.hash.slice(1).replace(/-(1986|2019)$/,'')
 early.kind=HALL_VIEWS.includes(view)?'interior':'shapes'
 early.meshes=ready(MESH_FILES).then(()=>order(early.kind,null,base),()=>null)
 if(early.kind==='shapes'&&!BLOCK_VIEWS.includes(view))early.plants=ready(PLANT_FILES).then(()=>order('plants',null,base),()=>null)
 if(globalThis.OffscreenCanvas){
   let scale=1
   try{if(JSON.parse(localStorage.getItem('block04.optics.v1'))?.tier===3)scale=.5}catch{}
   early.scale=scale
   early.decals=ready(ART_FILES).then(()=>order('decals',{scale,size:materialSize},base),()=>null)
 }
}
