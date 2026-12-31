import {weatherNames} from './atmosphere.js'
import {online,profile} from './device.js'
// Defaults are specific to this scene. All relative strengths are linear.
export const defaults=Object.freeze({bodycam:true,lens:.29,motion:.28,grain:.14,ev:0,sun:1,shafts:.87,bounce:1,glow:.73,blur:.5,scale:1,sharpness:1,tier:-1})
export const controls=[
 ['scale','Renderauflösung',.6,1.25,.05],
 ['sharpness','Bildschärfe',0,1.5,.05],
 ['ev','Belichtung',-1.5,1.5,.05],
 ['lens','Weitwinkel und Verzeichnung',0,1,.01],
 ['motion','Schrittbewegung',0,1,.01],
 ['grain','Bildkorn',0,1,.01],
 ['sun','Seitenlicht der Halle',0,1.5,.01],
 ['shafts','Lichtstrahlen',0,1.5,.01],
 ['bounce','Indirektes Licht',0,1.5,.01],
 ['glow','Lichtschein',0,1.5,.01],
 ['blur','Bewegungsunschärfe',0,1,.01]
]
export function getSettings(values={}){
 const out={...defaults}
 if(typeof values?.bodycam==='boolean')out.bodycam=values.bodycam
 if([-1,0,1,2,3,4,5].includes(values?.tier))out.tier=values.tier
 for(const [k,,min,max] of controls)if(Number.isFinite(values?.[k]))out[k]=Math.max(min,Math.min(max,values[k]))
 return out
}
export function setupOptics(node){
 // People who ask their system for less motion start without head bob and motion blur.
 const initial=matchMedia('(prefers-reduced-motion: reduce)').matches?{...defaults,motion:0,blur:0}:defaults
 const key='block04.optics.v1'
 let stored
 try{stored=JSON.parse(localStorage.getItem(key))}catch{}
 const look=getSettings({...initial,...stored})
 const entry=new URL(location.href)
 if(entry.searchParams.get('igpu')==='1')look.tier=4
 function clearPreset(){
  const url=new URL(location.href)
  if(!url.searchParams.has('igpu'))return
  url.searchParams.delete('igpu')
  try{history.replaceState(history.state,'',url)}catch{}
 }
 node.innerHTML='<div class="title"><b>KAMERA &amp; LICHT</b><button aria-label="Schließen" id="closeLight">×</button></div>'+
  '<div class="modes" role="group" aria-label="Kameramodus"><button id="lensMode">Dezente Bodycam</button><button id="eyeMode">Augenhöhe</button></div>'+
  '<div class="skyLine"><b>Außenwetter · Z</b><span id="skyState"></span></div>'+
  '<div class="modes climate" role="group" aria-label="Außenwetter (Z)">'+weatherNames.map((name,i)=>'<button data-weather aria-pressed="'+(i===0)+'">'+name+'</button>').join('')+'</div>'+
  '<button id="skyCycle" aria-pressed="false">Lichtwechsel · 6 Minuten</button>'+
  '<div class="modes" role="group" aria-label="Detailgrad">'+[[-1,'Auto'],[3,'Sparen'],[4,'iGPU'],[0,'Niedrig'],[1,'Mittel'],[2,'Hoch'],[5,'Ultra']].map(([id,n])=>'<button data-tier="'+id+'">'+n+'</button>').join('')+'</div>'+
  (online?'<small id="textureInfo">Texturen · '+({compact:'Kompakt',hd:'HD',auto:'Automatisch'})[profile]+' · Wechsel startet die Ansicht neu</small><div class="modes" role="group" aria-label="Texturen">'+
    [['auto','Auto'],['compact','Kompakt'],['hd','HD']].map(([value,name])=>'<button data-textures="'+value+'">'+name+'</button>').join('')+'</div>':'')+
  '<small><span id="activeQuality"></span> · <span id="renderSize"></span></small>'+
  controls.map(([k,label,min,max,step])=>'<label for="opt-'+k+'">'+label+'<output></output><input type="range" id="opt-'+k+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>').join('')+
  '<small>Bildschärfe betont Kanten, ohne die Auflösung zu ändern. 100 % entspricht der Geräteanpassung. Auto passt Pflanzen, Spiegelungen und Auflösung an die Bildrate an. Ultra erhöht Sichtweite und Lichtqualität und erlaubt am Desktop bis zu 4K bei 100 %. iGPU entlastet integrierte Grafik bei gleicher Renderauflösung. Sparen reduziert die Auflösung und deaktiviert Spiegelungen und Bewegungsunschärfe. Objektiv und Korn aktivieren die Bodycam.</small><div class="actions"><button id="resetLook">Zurücksetzen</button><button id="backToView">Weitergehen</button></div>'
 if(online){
   const url=new URL(location.href)
   const selected=url.searchParams.has('compact')?'compact':url.searchParams.has('hd')?'hd':'auto'
   node.querySelectorAll('[data-textures]').forEach(button=>{
     const mode=button.dataset.textures
     button.setAttribute('aria-pressed',mode===selected)
     button.onclick=()=>{
       if(mode===selected)return
       url.searchParams.delete('hd');url.searchParams.delete('compact')
       if(mode!=='auto')url.searchParams.set(mode,'1')
       location.assign(url.href)
     }
   })
 }
 function save(){try{localStorage.setItem(key,JSON.stringify(look))}catch{}}
 function sync(){
  node.querySelector('#lensMode').setAttribute('aria-pressed',look.bodycam)
  node.querySelector('#eyeMode').setAttribute('aria-pressed',!look.bodycam)
  node.querySelectorAll('[data-tier]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.tier)===look.tier))
  for(const [k] of controls){
    const input=node.querySelector('#opt-'+k)
    input.value=look[k]
    input.previousElementSibling.textContent=k==='ev'?(look[k]>0?'+':'')+look[k].toFixed(2).replace('.',',')+' EV':Math.round(look[k]*100)+' %'
  }
 }
 for(const [k] of controls){
  node.querySelector('#opt-'+k).oninput=e=>{
    look[k]=Number(e.target.value)
    if(k==='lens'||k==='grain')look.bodycam=true
    sync();save()
  }
 }
 node.querySelectorAll('[data-tier]').forEach(b=>b.onclick=()=>{clearPreset();look.tier=Number(b.dataset.tier);sync();save()})
 function setCamera(enabled){look.bodycam=enabled;sync();save()}
 node.querySelector('#lensMode').onclick=()=>setCamera(true)
 node.querySelector('#eyeMode').onclick=()=>setCamera(false)
 node.querySelector('#resetLook').onclick=()=>{clearPreset();Object.assign(look,initial);sync();save()}
 sync()
 const size=node.querySelector('#renderSize')
 const active=node.querySelector('#activeQuality')
 let width,height,name
 function showSize(canvas){
   if(name!==canvas.dataset.quality){
     name=canvas.dataset.quality
     active.textContent='Aktiv · '+name
   }
   if(width===canvas.width&&height===canvas.height)return
   width=canvas.width;height=canvas.height
   size.textContent=width+' × '+height+' px'
 }
 return {look,showSize,toggleCamera:()=>setCamera(!look.bodycam)}
}
