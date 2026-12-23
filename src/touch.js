// Touch controls: the left thumb walks, the right thumb looks around.
const REACH=52
/**
 * `keys` is the set of pressed keys. The stick adds an analogue direction to it.
 * `act` holds what the buttons do: look(dx,dy), jump, use, torch, menu, map.
 */
export function touchControls(canvas,hud,keys,act){
 const root=document.createElement('div')
 root.id='touch'
 root.innerHTML='<div id="stick" aria-hidden="true"><i></i></div>'+
  '<button data-do="menu" aria-label="Menü"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>'+
  '<div class="pads"><button data-do="torch" aria-label="Taschenlampe"><svg viewBox="0 0 24 24"><path d="M8 3h8l-1 5v12H9V8zM9 8h6M12 12v2"/></svg></button>'+
  '<button data-do="jump" aria-label="Hüpfen"><svg viewBox="0 0 24 24"><path d="M5 13l7-7 7 7M5 19h14"/></svg></button></div>'
 hud.append(root)
 const stick=root.querySelector('#stick'),knob=stick.firstElementChild
 let walk=null,view=null,active=false
 function rest(){walk=null;keys.stick=null;keys.delete('ShiftLeft');stick.classList.remove('on')}
 canvas.addEventListener('pointerdown',e=>{
  if(!active||e.pointerType==='mouse')return
  e.preventDefault();canvas.setPointerCapture(e.pointerId)
  if(e.clientX<innerWidth*.45&&!walk){
   walk={id:e.pointerId,x:e.clientX,y:e.clientY}
   stick.style.left=e.clientX+'px';stick.style.top=e.clientY+'px';knob.style.transform='';stick.classList.add('on')
  }else if(!view)view={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,at:e.timeStamp}
 })
 canvas.addEventListener('pointermove',e=>{
  if(e.pointerId===walk?.id){
   let x=(e.clientX-walk.x)/REACH,y=(e.clientY-walk.y)/REACH;const far=Math.hypot(x,y),k=1/Math.max(1,far)
   x*=k;y*=k;knob.style.transform='translate('+x*REACH+'px,'+y*REACH+'px)'
   keys.stick=far<.12?null:[x,-y]
   // Pushed clearly past the rim, the visitor runs.
   if(far>1.35)keys.add('ShiftLeft');else keys.delete('ShiftLeft')
   stick.classList.toggle('run',far>1.35);act.move()
  }else if(e.pointerId===view?.id){
   act.look(e.clientX-view.x,e.clientY-view.y);view.x=e.clientX;view.y=e.clientY
  }
 })
 const end=e=>{
  if(e.pointerId===walk?.id)rest()
  if(e.pointerId===view?.id){
   // A short tap on the right opens the door in front.
   if(e.type==='pointerup'&&e.timeStamp-view.at<220&&Math.hypot(e.clientX-view.sx,e.clientY-view.sy)<9)act.use()
   view=null
  }
 }
 canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end)
 root.addEventListener('click',e=>{const name=e.target.closest('button')?.dataset.do;if(name)act[name]()})
 return {get active(){return active},set active(on){active=on;root.hidden=!on;if(!on){rest();view=null}}}
}
