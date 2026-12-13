import {floors,closestFloor,levelText,landing,controlY} from './levels.js'
import {PI} from './math.js'
export const shortcuts=[
 ['Leitwarte',5.43,38,controlY,PI/2,.015],
 ['Pumpenhalle',-5.46,38,controlY,-PI/2,.13],
 ['Goldener Korridor',-1,48.9,controlY,PI/2,-.04],
 ['Maschinenhalle',69,55.41,12,PI*.73,.09,true],
 ['Block 3 · Leitwarte',104,44.49,controlY,0,.006],
 ['Block 2 · Schulung',328,44.63,controlY,0,-.08],
 ['Block 1 · Messraum',498,44.56,controlY,0,-.064],
 ['Haupteingang',780,70.61,-35.5,0,.31]
]
export function drawLevels(root,player,ride,go,showMap){
 const current=player.site||player.plan!=null||player.x>775?null:closestFloor(player.y)
 const rows=floors.slice().reverse().map(f=>{
  const y=(35.5-f.h)*10+41
  const own=f===current
  return '<g transform="translate(0 '+y+')" class="floorLine'+(own?' here':'')+'">'+
    '<path d="M14 0h209" stroke-width="2"/><path d="M101 -1h26v-4h-26z"/>'+
    (f.h<35.5?'<path d="M44 0L83 -25L44 -'+(f.h===30?55:50)+'" fill="none"/>':'')+
    (own?'<path d="M2 -8h12L8 -2z"/>':'')+
    '<text x="140" y="-10">'+levelText(f.h)+'</text></g>'
 }).join('')
 const section='<svg viewBox="0 0 234 470" aria-label="Schematischer Höhenschnitt"><rect x="0" y="396" width="234" height="74" fill="#48544f" opacity=".43"/><rect x="101" y="7" width="26" height="439" fill="#233539" stroke="#73807c"/>'+rows+'</svg>'
 root.innerHTML='<div class="title"><b>'+(ride?'AUFZUG':'RUNDGANG')+' &nbsp; / &nbsp; BLOCK 04</b><button id="toPlan"><kbd>K</kbd> Geländeplan</button><button id="closeMap" aria-label="Schließen">×</button></div>'+
 '<div class="sections">'+section+'<div class="levels">'+floors.slice().reverse().map(f=>
  '<button data-level="'+f.h+'" class="'+(f===current?'here':'')+'"><span>'+levelText(f.h)+'</span><div>'+f.name+'<small>'+f.info+'</small></div><span>›</span></button>').join('')+'</div></div>'+
 (ride?'':'<div class="rooms">'+shortcuts.map(([name],i)=>'<button data-room="'+i+'">'+name+'</button>').join('')+'</div>')+
 '<div class="legend"><span>'+(ride?'Ziel wählen · Ankunft am Podest':'Direkt zum Raum · P zum Schließen')+'</span><span>Treppen, Zwischenebenen und Raumlage angenähert</span></div>'
 root.querySelector('#closeMap').onclick=()=>root.hidden=true
 root.querySelector('#toPlan').onclick=showMap
 root.querySelectorAll('[data-level]').forEach(el=>el.onclick=()=>{
   const f=floors.find(f=>f.h===+el.dataset.level)
   const dest=landing(f)
   if(!ride){
    if(f.h===35.5)Object.assign(dest,{x:0,z:18.7,yaw:0,pitch:.012})
    else if(f.h===10)Object.assign(dest,{x:0,z:32,yaw:PI})
    else if(f.h===0)Object.assign(dest,{x:.3,z:32,yaw:PI/2})
    else Object.assign(dest,{x:0,z:f.north?21.12:30.9})
   }
   go(dest,levelText(f.h)+' · '+f.name)
 })
 root.querySelectorAll('[data-room]').forEach(el=>el.onclick=()=>{
    const [name,x,z,y,yaw,pitch,site=false]=shortcuts[el.dataset.room]
    go({x,z,y,yaw,pitch,site},name)
 })
}
