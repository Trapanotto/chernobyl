import {setupOptics} from './optics.js'
import {createMinimap} from './minimap.js'
import {createRenderer} from './engine.js'
import {buildWorld,doorLeaves,doors} from './world.js'
import {Soundscape} from './audio.js'
import {advance,spawn,camera,nearest,locationName,atDoor,height} from './walk.js'
import {buildSite} from './site.js'
import {transfer,crossings} from './levels.js'
import {drawLevels} from './directory.js'
import {stops} from './survey.js'
import {drawPlan} from './map.js'
import {clamp} from './math.js'

const $=q=>document.querySelector(q)
const canvas=$('#view'),hud=$('#hud'),guide=$('#guide'),loading=$('#loading')
const dates=[['25. APR 1986','Vor dem Unfall'],['26. APR 1986','Nach dem Unfall'],['2019','Neue Schutzhülle']]

async function start(){
 const panel=$('#optics'),{look,toggleCamera}=setupOptics(panel)
 const renderer=await createRenderer(canvas,p=>$('#loading i').style.width=p*100+'%',look)
 const map=$('#plan'),mini=$('#mini'),updateMini=createMinimap($('#radar'))
 const sound=new Soundscape(),keys=new Set()
 let plots,day=true,player=spawn(),era=0,barriers,torch=false,lastLocation='',statusTimer,noticeTimer,last=0,elapsed=0
 const open=doors.map(()=>0),target=doors.map(()=>0)
 const playing=()=>document.pointerLockElement===canvas
 function status(){
   hud.classList.add('status')
   clearTimeout(statusTimer);statusTimer=setTimeout(()=>hud.classList.remove('status'),3000)
 }
 function note(text){
  const el=$('#notice')
  el.textContent=text;el.classList.add('show')
  clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('show'),1800)
 }
 function change(n,resetLight=true){
  era=n
  if(resetLight)day=era!==1
  const world=player.site?buildSite(era):buildWorld(era)
  plots=world.plots
  renderer.world(world.batch);barriers=world.barriers
  renderer.doors(player.site?{sets:{}}:doorLeaves(open,era),true)
  player.y=height(player,era)
  sound.switch(era,player.site)
  lastLocation=''
  $('#date').textContent=dates[era][0];$('#state').textContent=dates[era][1]
  status()
 }
 function jump(i){
  const p=stops[i]
  const prevSite=!!player.site
  player=spawn()
  if(!p.inside)Object.assign(player,{site:true,x:p.x,z:p.z,yaw:Math.atan2(p.tx-p.x,p.z-p.tz),pitch:p.pitch})
  player.y=height(player,era)
  if(prevSite!==!!player.site)change(era,false)
  keys.clear();map.hidden=guide.hidden=true;status()
 }
 function travel(dest,title){
   const prevSite=!!player.site
   player={...spawn(),...dest}
   if(prevSite!==!!player.site)change(era,false)
   keys.clear();map.hidden=guide.hidden=true;note(title);status()
 }
 function directory(ride=false){
  panel.hidden=true
  if(!map.hidden&&map.querySelector('.sections')){map.hidden=true;return}
  guide.hidden=true;keys.clear()
  if(playing())document.exitPointerLock()
  drawLevels(map,player,ride,(dest,title)=>{
    if(ride){sound.burst(210,.67,.42);sound.burst(1200,.17,.14,.48)}
    travel(dest,title)
  },plan)
  map.hidden=false
 }
 function plan(){
  panel.hidden=true
  if(!map.hidden&&map.querySelector('.places')){map.hidden=true;return}
  guide.hidden=true;keys.clear()
  if(playing())document.exitPointerLock()
  if(!plots)plots=buildSite(era).plots
  drawPlan(map,player,plots,era,jump,()=>directory())
  map.hidden=false
 }
 change(0)
 async function enter(){
   guide.hidden=map.hidden=panel.hidden=true
   sound.start()
   try{await canvas.requestPointerLock()}catch{note('Erneut klicken, um die Maus zu aktivieren')}
 }
 const actions={main:'Zum Goldenen Korridor',forecourt:'Zum Vorplatz',gate:'Eingang · Block 3',outside:'Zum Gelände',machines:'Zur Maschinenhalle',turbine:'Zum Goldenen Korridor',lift:'Aufzug · Etage wählen'}
 function door(){
   const action=transfer(player)
   if(action==='lift'){directory(true);return}
   if(action){
     const [x,z,y,yaw,site,title]=crossings[action]
     sound.burst(268,.54,.44);travel({x,z,y,yaw,pitch:0,site},title);return
   }
   const i=player.site?-1:nearest(player)
   if(i<0)return note('Näher an eine Tür gehen')
   const {x,z}=doors[i],v=atDoor(player,doors[i])[1]
   if(Math.abs(v)<.91&&target[i])return note('Einen Schritt zurücktreten')
   target[i]=target[i]?0:v>0?1:-1
   sound.door([x,1.47+doors[i].y,z])
 }
 function optics(){
   guide.hidden=map.hidden=true;keys.clear()
   panel.hidden=!panel.hidden
   if(!panel.hidden&&playing())document.exitPointerLock()
 }
 $('#openLight').onclick=$('#closeLight').onclick=optics
 $('#backToView').onclick=enter
 function help(){map.hidden=panel.hidden=true;guide.hidden=!guide.hidden;keys.clear()}
 $('#openPlan').onclick=plan;mini.onclick=plan
 $('#openLevels').onclick=()=>directory()
 canvas.onclick=enter;$('#enter').onclick=enter;$('#help').onclick=help;$('#close').onclick=help
 $('#time').onclick=()=>change((era+1)%3)
 document.addEventListener('pointerlockchange',()=>{
   keys.clear()
   hud.classList.toggle('playing',playing())
   if(playing())status()
 })
 document.addEventListener('mousemove',e=>{
  if(!playing()||!guide.hidden||!panel.hidden)return
  player.lean=clamp((player.lean||0)+e.movementX*.000088,-.021,.021)
  player.yaw+=e.movementX*.002
  player.pitch=clamp(player.pitch-e.movementY*.002,-1.5,1.5)
 })
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
  if(e.code==='KeyI'){optics();return}
  if(!panel.hidden){
    if(e.code==='Escape')panel.hidden=true
    return
  }
  if(e.code==='KeyK'){plan();return}
  if(e.code==='KeyN'){mini.hidden=!mini.hidden;return}
  if(e.code==='KeyP'){directory();return}
  if(!map.hidden){
   if(e.code==='Escape')map.hidden=true
   if(e.code==='KeyG')jump(1)
   if(e.code==='KeyR')jump(0)
   return
  }
  if(e.code==='KeyH'){help();return}
  if(e.code==='Escape'){guide.hidden=true;return}
  if(!guide.hidden)return
  if(e.code==='KeyT')change((era+1)%3)
  if(/^Digit[123]$/.test(e.code))change(+e.code.slice(-1)-1)
  if(e.code==='KeyB'){toggleCamera();note(look.bodycam?'Bodycam':'Augenhöhe · Ruhige Kamera')}
  if(e.code==='KeyR')jump(0)
  if(e.code==='KeyG')jump(1)
  if(e.code==='KeyL'&&player.site){day=!day;note(day?'Tageslicht · Ansicht':'Nacht · Ansicht')}
  if(e.code==='KeyF'){torch=!torch;sound.burst(2500,.096,.14);note('Taschenlampe '+(torch?'an':'aus'))}
  if(e.code==='KeyM'){sound.muted=!sound.muted;sound.volume();note(sound.muted?'Ton aus':'Ton an')}
  if(e.code==='KeyV'){
    const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
    p.catch(()=>note('Vollbild ist nicht verfügbar'))
  }
  if(e.code==='KeyE')door()
  if(e.code==='Enter'&&!playing()){e.preventDefault();enter()}
  keys.add(e.code)
 })
 window.addEventListener('blur',()=>keys.clear())
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden)sound.ctx?.suspend()
   else sound.ctx?.resume()
 })
 document.addEventListener('keyup',e=>keys.delete(e.code))
 function tick(now){
  const dt=clamp((now-last)/1000,.0001,.08)
  elapsed+=dt;last=now
  let changed=false
  for(let i=0;i<doors.length;i++){
    if(open[i]===target[i])continue
    const delta=clamp(target[i]-open[i],-1.45*dt,1.45*dt)
    open[i]+=delta;changed=true
  }
  if(changed&&!player.site)renderer.doors(doorLeaves(open,era),open.every((a,i)=>a===target[i]))
  player.yaw+=(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')))*dt*1.65
  player.pitch=clamp(player.pitch+(Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown')))*dt*1.21,-1.5,1.5)
  advance(player,keys,dt,barriers,open,era,m=>sound.step(m))
  player.lean=(player.lean||0)*Math.exp(-dt*9)
  const [eye,dir,roll=0]=camera(player,look.bodycam,look.motion)
  sound.update(eye,dir,player.site)
  const name=locationName(player,era)
  const sector=player.site?'GELÄNDE':player.x>690?'HAUPTEINGANG':player.x>410?'BLOCK 01':player.x>215?'BLOCK 02':player.x>80?'BLOCK 03':'BLOCK 04'
  if(name!==lastLocation||$('#sector').textContent!==sector){
    $('#location').textContent=lastLocation=name
    $('#sector').textContent=sector
    status()
  }
  const action=transfer(player),i=player.site?-1:nearest(player)
  const d=doors[i]
  const facing=i>=0&&((d.x-player.x)*dir[0]+(d.z-player.z)*dir[2])>-.1
  $('#use').hidden=!(action||facing)||!guide.hidden||!map.hidden||!panel.hidden
  if(action||i>=0)$('#use span').textContent=action?actions[action]:target[i]?'Tür schließen':i===2?'Goldener Korridor':i===0?(player.z<22?'Zum Treppenhaus':'Zur Reaktorhalle'):'Tür öffnen'
  if(!mini.hidden&&map.hidden&&guide.hidden)updateMini(player,barriers,open,plots,era,now)
  renderer.render(eye,dir,era,torch,elapsed,dt,look.bodycam,roll,!!player.site,day)
  requestAnimationFrame(tick)
 }
 tick(performance.now())
 loading.hidden=true;hud.hidden=false
}
start().catch(e=>{console.error(e);loading.className='error';loading.textContent=e.message||'Fehler beim Laden von WebGL2.'})
