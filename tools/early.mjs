// Bundled inline on the public page. Let the mobile control room use
// idle CPU while the larger city and renderer modules are downloading.
import {handheld,materialSize} from '../src/device.js'
import {order} from '../src/workshop.js'

if(handheld&&materialSize===512&&globalThis.Worker&&['','#schichttasse'].includes(location.hash)){
 const base=new URL(APP_DIR,document.baseURI)
 // Reuse the modulepreloads before asking a worker to fetch the same code.
 const ready=files=>Promise.all(files.map(path=>import(path)))
 const early=globalThis.earlyWorkshop={}
 early.interior=ready(MESH_FILES).then(()=>order('interior',null,base),()=>null)
 if(globalThis.OffscreenCanvas){
   let scale=1
   try{if(JSON.parse(localStorage.getItem('block04.optics.v1'))?.tier===3)scale=.5}catch{}
   early.scale=scale
   early.decals=ready(ART_FILES).then(()=>order('decals',{scale,size:materialSize},base),()=>null)
 }
}
