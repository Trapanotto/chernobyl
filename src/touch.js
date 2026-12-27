// Touch controls: the left thumb walks, the right thumb looks around.
const REACH=52
/**
 * `keys` is the set of pressed keys. The stick adds an analogue direction to it.
 * `act` holds what the buttons do: look(dx,dy), jump, use, torch, menu, fly.
 */
export function touchControls(canvas,hud,keys,act){
 const root=document.createElement('div')
 root.id='touch'
 root.innerHTML='<div id="stick" aria-hidden="true"><i></i></div>'+
  '<button data-do="menu" aria-label="Menü"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>'+
  '<div class="pads"><button data-do="torch" aria-label="Taschenlampe"><svg viewBox="0 0 24 24"><path d="M8 3h8l-1 5v12H9V8zM9 8h6M12 12v2"/></svg></button>'+
  '<button data-do="fly" aria-label="Flugmodus" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M12 2 22 21 12 16 2 21Z"/></svg></button>'+
  '<button data-do="down" hidden aria-label="Sinken"><svg viewBox="0 0 24 24"><path d="m5 10 7 7 7-7M5 5h14"/></svg></button>'+
  '<button data-do="jump" aria-label="Hüpfen"><svg viewBox="0 0 24 24"><path d="M5 13l7-7 7 7M5 19h14"/></svg></button></div>'
 hud.append(root)
 const stick=root.querySelector('#stick'),knob=stick.firstElementChild
 const up=root.querySelector('[data-do=jump]'),down=root.querySelector('[data-do=down]'),fly=root.querySelector('[data-do=fly]')
 let walk=null,view=null,active=false,flying=false
 // Keep vertical input separate from the running stick and physical keyboard.
 for(const [button,key] of [[up,'TouchUp'],[down,'TouchDown']]){
   button.onpointerdown=e=>{
     if(!flying||!active)return
     button.setPointerCapture(e.pointerId)
     keys.add(key)
   }
   button.onlostpointercapture=()=>keys.delete(key)
 }
 function resetVertical(){keys.delete('TouchUp');keys.delete('TouchDown')}
 function updateRun(){
   const run=!!walk?.extended&&!flying
   if(run)keys.add('TouchRun');else keys.delete('TouchRun')
   stick.classList.toggle('run',run)
 }
 function rest(){walk=null;keys.stick=null;updateRun();stick.classList.remove('on')}
 canvas.addEventListener('pointerdown',e=>{
  if(!active||e.pointerType==='mouse')return
  const left=e.clientX<innerWidth*.45
  e.preventDefault()
  if(left?walk:view)return
  canvas.setPointerCapture(e.pointerId)
  if(left){
   walk={id:e.pointerId,x:e.clientX,y:e.clientY}
   stick.style.left=e.clientX+'px';stick.style.top=e.clientY+'px';knob.style.transform='';stick.classList.add('on')
  }else view={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,at:e.timeStamp}
 })
 canvas.addEventListener('pointermove',e=>{
  if(e.pointerId===walk?.id){
   let x=(e.clientX-walk.x)/REACH,y=(e.clientY-walk.y)/REACH;const far=Math.hypot(x,y),k=1/Math.max(1,far)
   x*=k;y*=k;knob.style.transform='translate('+x*REACH+'px,'+y*REACH+'px)'
   keys.stick=far<.12?null:[x,-y]
   // Pushed clearly past the rim, the visitor runs.
   walk.extended=far>1.35
   updateRun();act.move()
  }else if(e.pointerId===view?.id){
   // Returning to the start of a swipe must not activate the nearest door.
   if(Math.hypot(e.clientX-view.sx,e.clientY-view.sy)>=9)view.moved=true
   act.look(e.clientX-view.x,e.clientY-view.y);view.x=e.clientX;view.y=e.clientY
  }
 })
 const end=e=>{
  if(e.pointerId===walk?.id)rest()
  if(e.pointerId===view?.id){
   // A short tap on the right opens the door in front.
   if(e.type==='pointerup'&&!view.moved&&e.timeStamp-view.at<220&&Math.hypot(e.clientX-view.sx,e.clientY-view.sy)<9)act.use()
   view=null
  }
 }
 canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end)
 root.addEventListener('click',e=>{const name=e.target.closest('button')?.dataset.do;if(name)act[name]?.()})
 return {
   get active(){return active},
   reset(){rest();resetVertical();view=null},
   set active(on){active=on;root.hidden=!on;if(!on)this.reset()},
   set flying(on){
     if(flying===on)return
     flying=on
     resetVertical()
     updateRun()
     fly.setAttribute('aria-pressed',String(on))
     down.hidden=!on
     up.setAttribute('aria-label',on?'Steigen':'Hüpfen')
   }
 }
}
