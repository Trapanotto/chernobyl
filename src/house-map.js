import {header,viewing} from './atlas.js'
import {blocks,houses,nearbyHouse} from './prypjat.js'
import {study,roomNames,roomType,storey,floorTitle,featured,named} from './town-plans.js'
import {homeSpawn} from './homes.js'

const sorted=[...featured.map(named),...houses.filter(b=>!featured.includes(b.id)).sort((a,b)=>a.title.localeCompare(b.title,'de'))]
const escapeText=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const numbers=b=>String(b.key+1).padStart(3,'0')
const label=(m,c,f)=>c.guest?roomNames[c.k]+' '+(100*f+c.guest):c.ward?roomNames[c.k]+' '+(100*f+c.ward):c.unit?'Whg. '+(f*Math.max(...m.rooms.map(q=>q.unit))+c.unit)+' · '+roomNames[c.k]:
 f&&['pool','cinema'].includes(c.k)?'Galerie · '+roomNames[c.k]:roomNames[roomType(m,c,f)]
function palaceDetails(c){
 const drawing={
  cinema:'<path d="M-17 -10h5v20h-5Z" fill="#d9ac72"/>'+Array.from({length:20},(_,i)=>'<path d="M'+(-10.07+i*1.287+(i>=10?1.32:0))+' -11.75v10.68m0 2.14v10.68" stroke="#cf9077" stroke-width=".52"/>').join(''),
  court:'<path d="M-14 -8.39h28v14.5h-28ZM0 -8.39v14.5" fill="none" stroke="#b2dacf" stroke-width=".17"/><circle cy="-1.14" r="2.1" stroke="#b2dacf" stroke-width=".16" fill="none"/>',
  plunge:'<path d="M-8 -4h16v8h-16Z" fill="#4cb8dd"/>',
  boxing:'<path d="M-3.1 -3.1h6.2v6.2h-6.2Z" fill="#b7785d"/>'
 }
 return drawing[c.k]?`<g pointer-events="none" opacity=".58" transform="translate(${c.x} ${c.z})">${drawing[c.k]}</g>`:''
}
function poolPlan(c,f){
 if(c.k!=='pool'&&c.k!=='learner')return ''
 const large=c.k==='pool'
 const a=large?12.5:3.75,b=large?6.25:2.25
 const lanes=large?[-3.75,-1.25,1.25,3.75].map(y=>'M-12.5 '+y+'h25').join(' '):''
 const rail=f?'M'+(-c.w/2)+' '+(c.d/2-2.56)+'h'+c.w:''
 return `<g pointer-events="none" transform="translate(${c.x} ${c.z})">
  <path fill="#3693b4" opacity="${f?.19:.45}" d="M${-a} ${-b}h${a*2}v${b*2}h${-a*2}Z"/>
  <path d="${lanes}" stroke="#9fddd5" opacity=".6" stroke-width=".09"/>
  <path d="${rail}" stroke="#f5bd63" stroke-width=".18"/></g>`
}
export function showHomes(root,p,travel,open,state){
 const b=state?.b||blocks[p.house]||(p.city&&nearbyHouse(p))||sorted[0]
 const old=root.querySelector('#houseSearch')
 const filter=old?.value||'',scroll=old?root.querySelector('#catalogue').scrollTop:0
 const f=state?.f??(p.house===b.key?p.floor:0),m=study(b,f)
 const initial=[-m.E.w*.5-1.1,-m.E.d*.5-1.1,m.E.w+2.2,m.E.d+2.2].join(' ')
 const current=p.house===b.key&&p.floor===f
 const rects=m.rooms.map(c=>{
    const size=Math.min(c.w*.38,c.d*.61,Math.max(1.13,m.E.w*.022))
    return `<g class="lot kind-${c.k}" data-room-key="${c.i}"><rect x="${c.l}" y="${c.t}" width="${c.w}" height="${c.d}"/>${poolPlan(c,f)}${b.id===9198635?palaceDetails(c):''}<text x="${c.x}" y="${c.z+size*.31}" style="font-size:${size}px">${c.i+1}</text></g>`
 }).join('')
 const doors=m.doors.map(e=>`<path d="M${e.x-(e.a?0:e.half)} ${e.z-(e.a?e.half:0)} ${e.a?'v':'h'}${2*e.half}" stroke="${e.free?'#74d7b8':'#ffbf69'}" stroke-width=".23"/>`).join('')
 const g=m.gate,t=m.stairs
 root.innerHTML=header('PRYPJAT &nbsp; / &nbsp; '+floorTitle(b,f))+
 `<div class="floorAtlas indoor">
  <div class="deckList"><b>${houses.length} GEBÄUDE</b>
   <input type="search" placeholder="Name, Nr. oder Adresse" id="houseSearch" aria-label="Gebäude suchen">
   <div class="scrollList" id="catalogue"></div>
   <button id="street">↗ Draußen vor dem Eingang</button></div>
  <div class="drawing"><svg class="sheet home" viewBox="${initial}" aria-label="Modellgrundriss ${b.title}">
   ${rects}<g pointer-events="none">${doors}
   ${t?`<rect x="${t.l}" y="${t.t}" width="${t.w}" height="${t.d}" fill="#936847"/><path stroke="#ffe399" stroke-width=".08" d="${Array.from({length:13},(_,i)=>'M'+(t.l+t.w*(i+1)/14)+' '+t.t+'v'+t.d).join(' ')}"/>`:''}
   ${f?'':`<circle cx="${g.x}" cy="${g.z}" r=".51" fill="#71dfc0" stroke="#071e23" stroke-width=".09"/>`}
   ${current?`<path d="M0 -.85 L.53 .57 L0 .31 L-.53 .57Z" transform="translate(${p.x} ${p.z}) rotate(${p.yaw*180/Math.PI})" fill="#ffbf48" stroke="#131e22" stroke-width=".096"/>`:''}
  </g></svg></div>
  <div class="unitList"><b>${b.n>1?'ETAGE':'ERDGESCHOSS'} · ${m.rooms.length} BEREICHE</b>
  <div class="houseLevels">${Array.from({length:b.n},(_,i)=>`<button data-storey="${i}" aria-pressed="${i===f}">${storey(b,i)}</button>`).join('')}</div>
  <div class="scrollList" id="roomList">${m.rooms.map(c=>`<button data-room-key="${c.i}"><strong>${c.i+1}</strong>${label(m,c,f)}</button>`).join('')}</div>
  <button class="primary" id="enterHome">${f?'Etage betreten':'Gebäude betreten'} →</button></div></div>
  <div class="detail"><strong id="houseLabel">${escapeText(b.address)||b.title}</strong><span>Türkis · Eingang &nbsp; / &nbsp; Gold · Tür oder Treppe</span></div>
  <div class="atlas-foot">Die Aufteilung und Einrichtung sind angenähert. Nummern gelten im Modell. Umrisse und Adressen © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-Mitwirkende</a>.</div>`
 const query=root.querySelector('#houseSearch'),list=root.querySelector('#catalogue')
 function entries(){
   const text=query.value.trim().toLocaleLowerCase()
   list.innerHTML=sorted.filter(a=>(numbers(a)+' '+a.title+' '+a.address).toLocaleLowerCase().includes(text)).map(a=>
    `<button data-entry="${a.key}" class="${a===b?'chosen':''}"><strong>${numbers(a)}</strong><span>${a.title}<small>${escapeText(a.address)||a.n+(a.n===1?' Etage':' Etagen')}</small></span></button>`).join('')||'<small>Keine Treffer</small>'
 }
 query.value=filter
 entries()
 if(old)list.scrollTop=scroll
 query.oninput=entries
 list.onclick=e=>{
   const el=e.target.closest('[data-entry]')
   if(!el)return
   open(blocks[el.dataset.entry],0)
 }
 root.querySelector('#street').onclick=()=>travel(b.entry.out,b.title+' · Eingang')
 root.querySelectorAll('[data-storey]').forEach(el=>el.onclick=()=>open(b,+el.dataset.storey))
 function enter(c){
   const destination=homeSpawn(b,f,c)
   travel(destination,floorTitle(b,f))
 }
 root.querySelector('#enterHome').onclick=()=>enter(f?m.axis:null)
 function room(el){return m.rooms[+el.dataset.roomKey]}
 root.querySelectorAll('[data-room-key]').forEach(el=>{
   const c=room(el)
   if(el.tagName==='BUTTON')el.onclick=()=>enter(c)
   el.onmouseenter=()=>{
     root.querySelectorAll('.indoor .hover').forEach(n=>n.classList.remove('hover'))
     for(const t of root.querySelectorAll('[data-room-key="'+c.i+'"]'))t.classList.add('hover')
     root.querySelector('#houseLabel').textContent=label(m,c,f)+' · ca. '+c.w.toFixed(1).replace('.',',')+' × '+c.d.toFixed(1).replace('.',',')+' m'
   }
 })
 viewing(root,root.querySelector('.sheet'),el=>{
   const a=el.closest('[data-room-key]')
   if(a)enter(room(a))
 },initial)
 const chosen=list.querySelector('.chosen')
 if(chosen&&!old)requestAnimationFrame(()=>{if(chosen.isConnected&&chosen.offsetTop>list.clientHeight)list.scrollTop=chosen.offsetTop-80})
}
