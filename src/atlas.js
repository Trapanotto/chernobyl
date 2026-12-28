import {planRoute} from './guidance.js'
import {searchIndex,searchKeys} from './search.js'
import {rideOutlines,promenade} from './park.js'
import {levels,accessible,visit,title,count,roomAt} from './blueprints.js'
import {places,blocks,houses,cityDestinationBlocked} from './prypjat.js'
import {roads,rail,water,woods,fields,paving} from './city-data.js'
import {levelText} from './levels.js'
const pin=(x,z,a,scale=1)=>`<g pointer-events="none" transform="translate(${x} ${z}) rotate(${a*180/Math.PI}) scale(${scale})"><circle r="1.64" fill="#151e23" stroke="#ffd385" stroke-width=".17"/><path d="M0 -1.47 L1 1 L0 .52 L-1 1Z" fill="#ffb447"/></g>`
export const header=text=>'<div class="title"><b>'+text+'</b><button id="closeMap" aria-label="Schließen">×</button></div>'
export function navigation(root,active,switchMap){
 const nav=document.createElement('nav')
 nav.className='atlas-nav'
 const tabs=[['block','Block 4 · Grundrisse','O'],['route','Rundgang','P'],['yard','Kraftwerk & Außenbereiche','K'],['city','Prypjat','J']]
 for(const [page,text,key] of tabs){
  const btn=document.createElement('button')
  btn.innerHTML='<kbd>'+key+'</kbd>'+text
  btn.dataset.page=page
  btn.setAttribute('aria-pressed',page===active)
  btn.onclick=()=>switchMap(page)
  nav.append(btn)
 }
 root.prepend(nav)
 root.scrollTop=0
 root.dataset.mode=active
 root.querySelector('#closeMap').onclick=()=>root.hidden=true
}
function focus(list,item){
 if(item)list.scrollTop=Math.max(0,item.offsetTop-list.offsetTop-list.clientHeight*.44)
}
export function viewing(root,svg,go,initial,position=null){
 const initialBox=initial.split(' ').map(Number)
 const pins=svg.querySelectorAll('[data-town]'),contacts=new Map()
 let [x,z,w,d]=initialBox,drag,shifted=false,hidePins=false
 const draw=()=>{
   svg.setAttribute('viewBox',[x,z,w,d].join(' '))
   const hide=w/initialBox[2]<.37
   if(hide!==hidePins){
     hidePins=hide
     for(const el of pins)el.style.display=hide?'none':''
   }
 }
 const point=(e,matrix=svg.getScreenCTM().inverse())=>new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix)
 function zoom(n,u=x+w/2,v=z+d/2,dx=0,dy=0){
  const width=Math.max(initialBox[2]/40,Math.min(initialBox[2],w*n))
  if(width===initialBox[2]){[x,z,w,d]=initialBox;draw();return}
  const a=width/w
  x=u+(x-u-dx)*a;z=v+(z-v-dy)*a;w=width;d*=a;draw()
 }
 svg.onwheel=e=>{e.preventDefault();const p=point(e);zoom(e.deltaY>0?1.33:.75,p.x,p.y)}
 function pair(){
   const [a,b]=contacts.values()
   return {clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2,
     distance:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))}
 }
 function startPan(e){drag=[e.clientX,e.clientY,x,z]}
 svg.onpointerdown=e=>{
   if(e.button!==0||contacts.size>=2)return
   contacts.set(e.pointerId,e)
   if(contacts.size===1){shifted=false;startPan(e);return}
   shifted=true
   for(const id of contacts.keys())svg.setPointerCapture(id)
 }
 svg.onpointermove=e=>{
   if(!contacts.has(e.pointerId)||!e.buttons)return
   if(contacts.size===2){
     // Keep the same map point under the midpoint, even as both fingers pan.
     const matrix=svg.getScreenCTM().inverse()
     const before=pair(),anchor=point(before,matrix)
     contacts.set(e.pointerId,e)
     const after=pair(),next=point(after,matrix)
     zoom(before.distance/after.distance,anchor.x,anchor.y,next.x-anchor.x,next.y-anchor.y)
     return
   }
   contacts.set(e.pointerId,e)
   const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
   if(!shifted&&Math.hypot(dx,dy)<5)return
   shifted=true;svg.setPointerCapture(e.pointerId)
   const scale=svg.getScreenCTM().a
   x=drag[2]-dx/scale;z=drag[3]-dy/scale;draw()
 }
 svg.onpointerleave=e=>{if(!svg.hasPointerCapture(e.pointerId))contacts.delete(e.pointerId)}
 svg.onpointerup=svg.onpointercancel=e=>{
   if(!contacts.delete(e.pointerId))return
   if(contacts.size)startPan(contacts.values().next().value)
 }
 svg.onclick=e=>{if(!shifted)go(e.target,point(e))}
 function centre(){
   // Keep closer zoom levels. In the overview, show the surrounding rooms or streets.
   const factor=Math.min(1,initialBox[2]/w/(position.zoom??2.5))
   w*=factor;d*=factor
   x=position.x-w/2;z=position.z-d/2
   draw()
 }
 const tools=document.createElement('div')
 tools.className='zoom'
 tools.innerHTML='<button aria-label="Vergrößern">+</button><button aria-label="Verkleinern">−</button>'+
   (position?'<button aria-label="Standort zentrieren" title="Standort zentrieren">◎</button>':'')+
   '<button aria-label="Übersicht" title="Übersicht">⌂</button>'
 svg.parentElement.append(tools)
 tools.children[0].onclick=()=>zoom(.63)
 tools.children[1].onclick=()=>zoom(1.57)
 if(position)tools.children[2].onclick=centre
 tools.children[position?3:2].onclick=()=>zoom(100)
}
const indexedRooms=levels.flatMap((floor,plan)=>floor.cells.filter(accessible).map(cell=>({plan,cell})))
export const searchBlock=searchIndex(indexedRooms,({plan,cell})=>{
 const floor=levels[plan]
 return [title(cell),levelText(floor.h),floor.h].join(' ')
})
export function routeLayer(route,p,scale=1){
 if(!route)return ''
 const points=[p,...(route.points||[...route.doors,route.end])].map(q=>q.x+' '+q.z).join(' ')
 return `<g id="exitRoute" visibility="hidden" fill="none" stroke="#77ffdc" pointer-events="none">
   <polyline points="${points}" stroke="#081f24" stroke-width="${.33*scale}"/>
   <polyline points="${points}" stroke-dasharray="${.48*scale} ${.22*scale}" stroke-width="${.19*scale}"/>
   <circle cx="${route.end.x}" cy="${route.end.z}" r="${.74*scale}" stroke-width="${.17*scale}"/>
 </g>`
}
export function roomPicker(root,guidance,floor,target=guidance.target){
 if(target){
   const home=target.room.idx==null
   const deck=home?'data-storey':'data-deck'
   root.querySelector('['+deck+'="'+target.floor+'"]')?.classList.add('routeGoal')
   if(floor===target.floor){
     const key=home?'data-room-key':'data-cell'
     for(const el of root.querySelectorAll('['+key+'="'+(target.room.idx??target.room.i)+'"]'))el.classList.add('routeGoal')
   }
 }
 const query=root.querySelector('#blockSearch, #roomSearch'),hint=query.placeholder
 const button=document.createElement('button')
 button.id='pickRoom'
 button.title='Raum im Plan oder in der Suche als Ziel auswählen'
 function display(){
   button.textContent=guidance.picking?'Ziel wählen ×':'Raum als Ziel'
   button.setAttribute('aria-label',guidance.picking?'Raumwahl abbrechen':'Raum als Ziel')
   query.placeholder=guidance.picking?'Raumziel suchen':hint
   button.setAttribute('aria-pressed',String(guidance.picking))
   root.querySelector('.drawing').classList.toggle('picking',guidance.picking)
 }
 button.onclick=()=>{guidance.picking=!guidance.picking;display()}
 display()
 root.querySelector('.drawing').append(button)
}
export function routeToggle(root,label,guidance,refresh,traveller){
 const layer=root.querySelector('#exitRoute')
 if(!layer)return
 const button=document.createElement('button')
 button.id='showExit'
 const goal=traveller?.waypoint||guidance?.target
 button.textContent=goal?'Ziel löschen':label
 button.setAttribute('aria-controls','exitRoute')
 button.title=goal?'Ziel löschen · '+goal.name:'Weg im Plan und auf der Minikarte anzeigen oder ausblenden'
 function display(show){
   button.setAttribute('aria-pressed',String(show))
   layer.setAttribute('visibility',show?'visible':'hidden')
 }
 display(!!guidance?.enabled)
 button.onclick=()=>{
   if(goal){
     if(traveller)traveller.waypoint=null
     guidance.clear()
     guidance.picking=false
     refresh()
     return
   }
   const show=button.getAttribute('aria-pressed')!=='true'
   if(guidance)guidance.enabled=show
   display(show)
 }
 root.querySelector('.drawing').append(button)
}
export function drawBlock(root,p,era,travel,select,index,ride=false,guidance,barriers){
 const floor=levels[index]
 const current=p.plan===index?roomAt(p):null
 const bridge=floor.h>43&&floor.h!==49.95
 const x=bridge?27:-36
 const hall=floor.h===35.5
 const path=floor.cells.map(c=>{
  const type=c.kind==='q'?'void':c.kind==='y'?'linkHall':'sgtl'.includes(c.kind)?'aisle':'room'
  const fit=Math.min(1.49,(c.w-.4)/((c.id.length||2)*.65))
  return `<g class="cell ${type} ${current===c?'current':''}" data-cell="${c.idx}"><title>${title(c)}</title><rect x="${c.l}" y="${c.t}" width="${c.w}" height="${c.d}"/><text x="${c.x}" y="${c.z+fit*.32}" style="font-size:${fit}px">${c.kind==='l'?'↕':c.kind==='y'?'914/2 · Zur Reaktorhalle':c.id||'·'}</text></g>`
 }).join('')
 const doors=floor.openings.map(e=>`<path transform="translate(${e.x} ${e.z}) rotate(${e.a?90:0})" d="M-.96 0h1.92" stroke="${e.free?'#73cebd':'#fdc46f'}" stroke-width=".51"/>`).join('')
 const offset=bridge?30:-30
 const axes=Array.from({length:bridge?7:10},(_,i)=>`<text x="${offset+i*6+6}" y="-38">${bridge?41-i:51-i}</text>`).join('')
 const initial=x+' -42 '+(bridge?48:74)+' 89'
 const position=current?p:hall&&!p.site&&p.house==null&&p.plan==null&&p.y>=-.2&&p.z<22&&p.z>=-29?{x:1-p.z,z:p.x,yaw:p.yaw+Math.PI*.5}:null
 const marker=position?pin(position.x,position.z,position.yaw):''
 root.innerHTML=header((ride?'AUFZUG':'GRUNDRISSE')+' &nbsp; / &nbsp; '+(bridge?'ZWISCHENBAU 3 / 4':'BLOCK 4')+' &nbsp; / &nbsp; '+levelText(floor.h))+
 `<div class="floorAtlas">
 <div class="deckList"><b>${levels.length} EBENEN</b><div class="scrollList">${levels.map((f,i)=>`<button data-deck="${i}" class="${i===index?'chosen':''} ${p.plan===i?'here':''}"><strong>${levelText(f.h)}</strong><span>${f.label}</span></button>`).reverse().join('')}</div></div>
 <div class="drawing"><svg class="sheet" viewBox="${initial}" aria-label="Grundriss ${floor.label}">
 <defs><pattern id="grid" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M6 0H0V6" fill="none" stroke="#748786" stroke-width=".115"/></pattern><pattern id="void" width="1.4" height="1.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V2" stroke="#708183" stroke-width=".3"/></pattern></defs>
 <rect x="${x}" y="-42" width="80" height="89" fill="url(#grid)"/>
 <g class="axes">${axes}<text x="${x+4}" y="-32">N</text><path d="M${x+4} -31l-1.12 4 1.12-.75 1.12.75z" fill="#ffbe61"/>
 <path stroke="#e6e3cc" stroke-width=".31" fill="none" d="M${x+9} 42v1h12v-1"/><text x="${x+15}" y="45">12 m</text></g>
 ${path}<g pointer-events="none">${doors}${hall?'<path stroke="#ffcb70" stroke-width=".65" d="M-18 -4.5v1.9"/>':''}</g>${routeLayer(planRoute(p,floor,current,guidance?.target,barriers),p,2.4)}${marker}</svg></div>
 <div class="unitList"><b id="blockCount" aria-live="polite">${floor.label}</b><small id="sheetInfo">Blatt ${floor.source} · ${floor.cells.filter(accessible).length} begehbare Bereiche</small>
 <input id="blockSearch" type="search" placeholder="Raum-Nr. oder Name" aria-label="Räume auf allen Ebenen suchen">
 <div class="scrollList" id="blockResults" hidden></div>
 <div class="scrollList" id="floorRooms">
 ${floor.cells.filter(c=>c.kind!=='q').map(c=>`<button class="${c===current?'here':''}" data-cell="${c.idx}"><strong>${c.id||'–'}</strong>${c.name}</button>`).join('')}</div>
 <button class="primary" id="arrive">${ride?'Zur Etage fahren':'Am Aufzug starten'} →</button></div></div>
 <div class="detail"><strong id="hoverRoom">${current?title(current):'Raum wählen oder Grundriss anklicken'}</strong><span>Schraffiert · Luftraum &nbsp; / &nbsp; Gold · Tür</span></div>
 <div class="atlas-foot">Planstudie · ${count} begehbare Bereiche einschließlich Gängen. Wandverlauf, Raumlesungen, Zugänge und Einrichtung angenähert. <a href="https://imgur.com/a/chernobyl-series-2-blocks-b-v-1981-zkPIzIk" target="_blank" rel="noopener">Planserie ↗</a></div>`
 if(guidance&&p.plan!=null)roomPicker(root,guidance,index)
 routeToggle(root,'Zum Aufzug',guidance,()=>select(index,ride))
 const enter=(i,plan=index)=>{
  const c=levels[plan].cells[i]
  if(!c||c.kind==='q')return
  if(guidance?.picking&&p.plan!=null){
    if(!accessible(c))return
    guidance.choose(plan,c,title(c),visit(plan,i))
    root.hidden=true
    return
  }
  travel(visit(plan,i),title(c)+' · '+levelText(levels[plan].h))
 }
 root.querySelectorAll('[data-deck]').forEach(el=>el.onclick=()=>select(+el.dataset.deck,ride))
 root.querySelector('#arrive').onclick=()=>{
   if(guidance)guidance.picking=false
   enter(0)
 }
 const list=root.querySelector('#floorRooms')
 const query=root.querySelector('#blockSearch'),results=root.querySelector('#blockResults')
 const heading=root.querySelector('#blockCount')
 let matches=[]
 query.oninput=()=>{
   const text=query.value.trim()
   results.hidden=!text
   list.hidden=root.querySelector('#arrive').hidden=root.querySelector('#sheetInfo').hidden=!!text
   if(!text){heading.textContent=floor.label;return}
   matches=searchBlock(text)
   heading.textContent=matches.length+' TREFFER AUF ALLEN EBENEN'
   results.innerHTML=matches.map(({plan,cell},i)=>
     `<button data-match="${i}"><strong>${cell.id||'–'}</strong><span>${cell.name}<small>${levelText(levels[plan].h)}</small></span></button>`
   ).join('')||'<small>Keine Treffer</small>'
   results.scrollTop=0
 }
 results.onclick=e=>{
   const button=e.target.closest('[data-match]')
   if(!button)return
   const {plan,cell}=matches[button.dataset.match]
   enter(cell.idx,plan)
 }
 searchKeys(query,results)
 root.querySelectorAll('[data-cell]').forEach(el=>{
  const i=+el.dataset.cell,c=floor.cells[i]
  if(el.tagName==='BUTTON')el.onclick=()=>enter(i)
  el.onmouseenter=()=>{
    for(const item of root.querySelectorAll('.hover'))item.classList.remove('hover')
    root.querySelectorAll('[data-cell="'+i+'"]').forEach(item=>item.classList.add('hover'))
    root.querySelector('#hoverRoom').textContent=title(c)+' · '+c.w+' × '+c.d+' m im Modell'
  }
 })
 requestAnimationFrame(()=>{focus(root.querySelector('.deckList .scrollList'),root.querySelector('.chosen'));focus(list,list.querySelector('.here'))})
 viewing(root,root.querySelector('svg'),(el)=>{const h=el.closest('[data-cell]');if(h)enter(+h.dataset.cell)},initial,position)
}
const lines=(list,cls)=>'<path class="'+cls+'" d="'+list.map(p=>'M'+p.join(' ')+'Z').join('')+'"/>'
const format=p=>p.map(Math.round).join(' ')
const offset=(p,a,b)=>p.map((n,i)=>n+(i%2?b:a))
function miniShape(q,width=0){
 const xs=q.filter((_,i)=>!(i%2)),zs=q.filter((_,i)=>i%2)
 return {width,q,l:Math.min(...xs),r:Math.max(...xs),t:Math.min(...zs),b:Math.max(...zs)}
}
const miniRoads=roads.map(([width,q])=>miniShape(q,width))
const miniWater=water.map(q=>miniShape(q))
// Keep a margin around the radar. Reuse candidates during turns and short
// movements, then apply the original per-frame bounds in drawing order.
const nearby=(a,p,r)=>a.l<p.x+r&&a.r>p.x-r&&a.t<p.z+r&&a.b>p.z-r
const margin=64
let vicinity
function miniLayers(p){
 if(!vicinity||Math.abs(p.x-vicinity.x)>margin||Math.abs(p.z-vicinity.z)>margin){
   vicinity={x:p.x,z:p.z,
     water:miniWater.filter(a=>nearby(a,p,156+margin)),
     roads:miniRoads.filter(a=>nearby(a,p,156+margin)),
     blocks:blocks.filter(a=>nearby(a,p,215+margin))}
 }
 return vicinity
}
export function cityMini(g,p){
 const draw=(q,fill,line,w=1)=>{
   g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1])
   if(fill){g.fillStyle=fill;g.fill()}
   if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke()}
 }
 draw(promenade,'#314342')
 for(const ring of rideOutlines)draw(ring,'#a57646','#f6c588',1.4)
 const layers=miniLayers(p)
 for(const a of layers.water)if(nearby(a,p,156))draw(a.q,'#265062')
 for(const a of layers.roads)if(nearby(a,p,156))draw(a.q,null,'#6e817e',Math.max(a.width,2))
 for(const a of layers.blocks)if(nearby(a,p,215)){
   draw(a.p,'#879893','#afbfb5')
   if(a.entry){
     const {x,z}=a.entry
     g.fillStyle='#ffbe58';g.fillRect(x-3,z-3,6,6)
   }
 }
}
// Reuse the static SVG paths when the map is reopened. Markers, labels and
// controls are rebuilt from the current player and waypoint on every visit.
function cityGeometry(){
 const layer=document.createElementNS('http://www.w3.org/2000/svg','g')
 layer.setAttribute('class','cityGeometry')
 const roadsLayer=roads.map(([w,q])=>`<path d="M${q.join(' ')}" stroke-width="${Math.max(2.5,w)}"/>`).join('')
 layer.innerHTML=lines(woods,'trees')+lines(water,'water')+lines([...paving,promenade],'square')+lines(rideOutlines,'footprints')+lines(fields,'field')+`<g stroke="#98a6a1" fill="none">${roadsLayer}</g>`+blocks.map(b=>'<path class="footprints" '+(b.entry?'data-house="'+b.key+'"':'')+' d="M'+b.p.join(' ')+'Z"/>').join('')+
 rail.map(q=>`<path d="M${q.join(' ')}" stroke="#9b8e78" fill="none" stroke-dasharray="10 6" stroke-width="4"/>`).join('')
 return layer
}
export function drawCity(root,p,era,travel,inspect,mark,day,walk,book,pinSpot){
 const canMark=p.city&&p.house==null&&mark
 const goal=canMark&&p.waypoint
 const route=goal&&[p,...(walk?.points||[goal])].map(q=>q.x+' '+q.z).join(' ')
 let marking=false,placing=false
 if(p.house!=null)p=blocks[p.house].entry.out
 const initial='-2220 -1570 4390 3630'
 const layer=root.querySelector('.town .cityGeometry')??cityGeometry()
 const pins=places.map(({x,z,name},i)=>`<g class="pin" data-town="${i}" transform="translate(${x},${z})"><title>${name}</title><circle r="36"/><text y="12">${i+1}</text></g>`).join('')
 root.innerHTML=header('PRYPJAT &nbsp; / &nbsp; '+(era===2?'2019':'1986')+' &nbsp; / &nbsp; STADTPLAN')+
 `<div class="townAtlas"><div class="drawing"><svg class="town" viewBox="${initial}" aria-label="Prypjat mit Straßen, Stadtvierteln und Gebäuden">
 ${pins}${p.city?pin(p.x,p.z,p.yaw,23):''}
 ${goal?`<g pointer-events="none"><polyline id="cityRoute" points="${route}" fill="none" stroke="#78ffe7" stroke-width="6" stroke-dasharray="15 12"/><circle cx="${goal.x}" cy="${goal.z}" r="48" stroke="#78ffe7" stroke-width="10" fill="none"/></g>`:''}
 <g class="labels"><path d="M-1460 1300v28h500v-28" stroke="#ddd" stroke-width="6" fill="none"/><text x="-1210" y="1380">500 m</text><text x="1620" y="-1105">N</text><path d="M1620 -1082l-23 84 23-17 23 17z"/></g></svg>
 ${canMark?`<div class="waypointTools"><button id="personalPin" aria-pressed="false">Pin setzen</button><button id="markGoal" aria-pressed="false">Ziel markieren</button>${goal?'<button id="clearGoal">Ziel löschen</button>':''}</div>`:''}</div>
 <div class="townList"><button class="primary" id="interiors"><kbd>U</kbd> Gebäude &amp; Räume</button><b>STANDORT WÄHLEN</b><div class="scrollList">${places.map((a,i)=>`<button data-town="${i}"><strong>${i+1}</strong>${a.name}</button>`).join('')}</div>
 <div id="cityHint">Auf ein Haus klicken oder das Mausrad zum Zoomen nutzen. Auf freien Flächen startest du draußen.</div></div></div>
 <div class="atlas-foot">${blocks.length} Gebäudeumrisse · ${roads.length} Wege und Straßenzüge · heutige Kartengrundlage, historische Ansicht angenähert &nbsp; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap-Mitwirkende · ODbL ↗</a></div>`
 const svg=root.querySelector('svg.town')
 svg.prepend(layer)
 const personal=book?.markers()||[]
 for(const house of layer.querySelectorAll('[data-house]'))house.classList.toggle('visited',!!book?.visited.has(blocks[house.dataset.house].visitId))
 const ns='http://www.w3.org/2000/svg'
 for(const [i,point] of personal.entries()){
   const path=document.createElementNS(ns,'path'),title=document.createElementNS(ns,'title')
   path.setAttribute('d','M0 -34 L26 0 0 34 -26 0Z')
   path.setAttribute('transform','translate('+point.x+' '+point.z+')')
   path.setAttribute('class','savedPin')
   path.dataset.personal=i
   title.textContent=point.name
   path.append(title);svg.append(path)
 }
 root.querySelector('#interiors').onclick=()=>inspect(houses.find(v=>v.id===84141808))
 const hint=root.querySelector('#cityHint')
 let initialHint=goal?(walk?'Fußweg ≈ '+Math.round(walk.metres)+' m':'Luftlinie')+' · '+goal.name:hint.textContent
 hint.textContent=initialHint
 if(canMark){
   const toggle=root.querySelector('#markGoal'),add=root.querySelector('#personalPin')
   add.onclick=()=>{
     placing=!placing;marking=false
     toggle.setAttribute('aria-pressed','false');toggle.textContent='Ziel markieren'
     add.setAttribute('aria-pressed',String(placing))
     add.textContent=placing?'Abbrechen':'Pin setzen'
     hint.textContent=placing?'Auf eine freie Fläche, ein Gebäude oder einen Ort tippen.':initialHint
   }
   toggle.onclick=()=>{
     placing=false;add.textContent='Pin setzen';add.setAttribute('aria-pressed','false')
     marking=!marking
     toggle.setAttribute('aria-pressed',String(marking))
     toggle.textContent=marking?'Abbrechen':'Ziel markieren'
     hint.textContent=marking?'Ort, Gebäude oder freie Fläche als Ziel wählen. Du bleibst am Standort.':initialHint
   }
   if(goal)root.querySelector('#clearGoal').onclick=()=>mark(null)
 }
 svg.onmouseover=e=>{
   const key=e.target.dataset.house
   if(key==null)return
   const b=blocks[key]
   hint.textContent=b.title+' · '+b.n+' '+(b.n===1?'Etage':'Etagen')+(marking?' · Eingang markieren':' · Grundriss öffnen')
 }
 function go(i){const a=places[i];if(placing)return pinSpot(a,a.name);if(marking)mark(a);else travel(a,a.name)}
 const list=root.querySelector('.townList .scrollList')
 root.querySelectorAll('[data-town]').forEach(el=>{
  const i=+el.dataset.town
  if(el.tagName==='BUTTON')el.onclick=()=>go(i)
  el.onmouseenter=()=>{
    root.querySelectorAll('.marked').forEach(e=>e.classList.remove('marked'))
    root.querySelectorAll('[data-town="'+i+'"]').forEach(e=>e.classList.add('marked'))
    if(el.tagName!=='BUTTON')focus(list,list.querySelector('.marked'))
    root.querySelector('#cityHint').textContent=places[i].name+(marking?' · Ziel markieren':' · Zum Erkunden anklicken')
  }
 })
 viewing(root,svg,(el,{x,y:z})=>{
   if(el.dataset.personal!=null){
     const point=personal[el.dataset.personal]
     if(canMark)return mark(point)
     return travel(point,point.name)
   }
   const stop=el.closest('[data-town]')
   if(stop)return go(+stop.dataset.town)
   if(el.dataset.house!=null){
     const b=blocks[el.dataset.house]
     if(placing)return pinSpot(b.entry.out,b.title)
     return marking?mark({...b.entry.out,name:b.title}):inspect(b)
   }
   if(cityDestinationBlocked(x,z,era,day)){root.querySelector('#cityHint').textContent='Bitte eine freie Fläche oder eine Straße wählen.';return}
   if(placing)return pinSpot({x,z},'Markierung '+(personal.length+1))
   if(marking)return mark({x,z,name:'Markierung'})
   travel({x,z,y:0,yaw:0,pitch:.043,site:true,city:true},'Prypjat')
 },initial,p.city?{x:p.x,z:p.z,zoom:6}:null)
 // The search may finish after the map opens. Keep the current zoom and focus.
 if(goal&&!walk&&!p.fly)return path=>{
   svg.querySelector('#cityRoute').setAttribute('points',[p,...path.points].map(q=>q.x+' '+q.z).join(' '))
   const untouched=hint.textContent===initialHint
   initialHint='Fußweg ≈ '+Math.round(path.metres)+' m · '+goal.name
   if(untouched)hint.textContent=initialHint
 }
}
