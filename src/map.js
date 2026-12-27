import {viewing} from './atlas.js'
import {installEvidence} from './evidence.js'
import {roads,waters,stops,dimensions} from './survey.js'
export function drawPlan(root,player,plots,era,jump,levels){
 // An orthographic, north-up projection of the same objects used for rendering and collision.
 const rect=(x,z,w,d,cls)=>`<rect x="${x-w*.5}" y="${z-d*.5}" width="${w}" height="${d}" class="${cls}"/>`
 const layers=waters.map(a=>rect(...a,'water')).join('')+
   roads.map(([x,z,u,v])=>`<path d="M${x} ${z} L${u} ${v}" class="road"/>`).join('')+
   plots.map(a=>rect(a.x,a.z,a.w,a.d,a.type)).join('')
 const inTown=player.city||player.house!=null
 const point=player.plan!=null?[0,0]:[player.x,player.z]
 const pins=stops.map((a,i)=>i===0?'':`<g class="pin" data-index="${i}" transform="translate(${a.x},${a.z})"><title>${a.name}</title><circle r="34"/><text y="11">${i}</text></g>`).join('')
 const arch=dimensions.arch
 const map=`<svg viewBox="-320 -455 2680 1290" role="img" aria-label="Schematischer Lageplan, Norden oben">
  <defs><pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse">
   <path d="M100 0H0V100" stroke="#a8c6cd" opacity=".16" stroke-width="1.7" fill="none"/></pattern></defs>
  <rect x="-320" y="-455" width="2680" height="1290" fill="url(#grid)"/>
  ${layers}
  <g class="rail"><path d="M-237 -250L127 -108H885M387 -108L656 -206H851M-230 159H900"/></g>
  ${era===2?rect(arch.x,arch.z,arch.length,arch.span,'confinement'):''}
  <g class="towers"><circle cx="2001" cy="-44" r="56"/><circle cx="2188" cy="-44" r="56"/></g>
  <g class="switchyard">${[527,585,643].map(z=>rect(281,z,952,25,'yard')).join('')}</g>
  <g class="labels">
    <text x="51" y="14">4   ·   3</text><text x="414" y="14">2   ·   1</text>
    <text x="1653" y="-237">BAUSTELLE  5 / 6</text><text x="353" y="411">KÜHLWASSERKANAL</text>
    <text x="1642" y="587">KÜHLTEICH</text><text x="312" y="733">SCHALTANLAGE</text>
    <text x="2212" y="-354">N</text><path d="M2212 -341l-19 58 19-14 19 14z"/>
    <path d="M1134 699v21h500v-21" stroke="#dae0dd" fill="none" stroke-width="5"/>
    <text x="1384" y="787">500 m</text>
  </g>
  ${player.site||inTown?'':'<path d="M0 22V49H780V72M69 49V55M104 49V38M328 49V38M498 49V38M0 27V32H124V-36" fill="none" stroke="#f9b756" stroke-dasharray="12 5" stroke-width="4"/>'}
  ${pins}
  <g id="evidence"></g>
  ${inTown?'':`<g pointer-events="none" transform="translate(${point[0]},${point[1]}) rotate(${player.yaw*180/Math.PI})">
    <circle pointer-events="none" fill="none" r="47" stroke="#ffbd50" stroke-width="4"/>
    <path d="M0 -37L25 25L0 13L-25 25Z" stroke="#151a19" stroke-width="5" fill="#ffbd50"/>
  </g>`}<g id="tape" pointer-events="none" fill="#ffbc47" stroke="#ffbc47" stroke-width="4"></g></svg>`
 root.innerHTML=`<div class="title"><b>GELÄNDEPLAN &nbsp; / &nbsp; ${era===2?'2019':'1986'}</b><button id="showLevels"><kbd>P</kbd> Rundgang</button><button id="closeMap" aria-label="Geländeplan schließen">×</button></div>
 <div class="drawing yardMap">${map}</div>
 <div class="places">${stops.map((s,i)=>`<button data-index="${i}"><span>${i||'R'}</span>${s.name}</button>`).join('')}</div>
 <div id="record" hidden></div>
 <div class="legend"><span>${inTown?'Standort in Prypjat':'▲ Standort'}${player.site||inTown?'':' · – – Modellwege'}</span><button id="sources">Maße &amp; Belege</button><button id="measure">Strecke messen</button><span>100-m-Raster · Lage und Wege angenähert</span></div>`
 const svg=root.querySelector('svg'),measure=root.querySelector('#measure'),tape=root.querySelector('#tape')
 installEvidence(root,era)
 let measuring=false,anchor=null
 measure.onclick=()=>{
  measuring=!measuring;anchor=null;tape.replaceChildren()
  measure.textContent=measuring?'Zwei Punkte wählen · Abbrechen':'Strecke messen'
  svg.classList.toggle('measuring',measuring)
 }
 viewing(root,svg,(el,p)=>{
  if(!measuring){
    const stop=el.closest('[data-index]')
    if(stop)jump(Number(stop.dataset.index))
    return
  }
  const mark='<circle cx="'+p.x+'" cy="'+p.y+'" r="8"/>'
  if(!anchor){
    tape.innerHTML=mark;anchor=p
    measure.textContent='Endpunkt wählen · Abbrechen'
  }else{
    const length=Math.round(Math.hypot(anchor.x-p.x,anchor.y-p.y))
    tape.innerHTML+='<line x1="'+anchor.x+'" y1="'+anchor.y+'" x2="'+p.x+'" y2="'+p.y+'"/>'+mark
    measure.textContent='Modellstrecke ≈ '+length+' m · Beenden'
    anchor=null
  }
 },svg.getAttribute('viewBox'),inTown?null:{x:point[0],z:point[1],zoom:4})
 root.querySelector('#showLevels').onclick=levels
 root.querySelector('#closeMap').onclick=()=>root.hidden=true
 root.querySelectorAll('[data-index]').forEach(el=>{
   if(el.tagName==='BUTTON')el.onclick=()=>jump(Number(el.dataset.index))
   el.onmouseenter=()=>root.querySelectorAll('[data-index="'+el.dataset.index+'"]').forEach(n=>n.classList.add('marked'))
   el.onmouseleave=()=>root.querySelectorAll('.marked').forEach(n=>n.classList.remove('marked'))
 })
}
