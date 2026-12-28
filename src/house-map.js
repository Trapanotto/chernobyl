import {planRoute,roomWaypoint} from './guidance.js'
import {searchIndex,searchKeys} from './search.js'
import {header,viewing,routeLayer,routeToggle,roomPicker} from './atlas.js'
import {blocks,houses,nearbyHouse} from './prypjat.js'
import {study,roomAt,landmarkRoom,roomNames,roomType,storey,floorTitle,featured,named} from './town-plans.js'
import {homeSpawn} from './homes.js'

const sorted=[...featured.map(named),...houses.filter(b=>!featured.includes(b.id)).sort((a,b)=>a.title.localeCompare(b.title,'de'))]
const escapeText=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const numbers=b=>String(b.key+1).padStart(3,'0')
export const searchHouses=searchIndex(sorted,a=>[numbers(a),a.title,a.address].join(' '))
const label=(m,c,f)=>landmarkRoom(m,c,f)||(c.guest?roomNames[c.k]+' '+(100*f+c.guest):c.ward?roomNames[c.k]+' '+(100*f+c.ward):c.unit?'Whg. '+(f*Math.max(...m.rooms.map(q=>q.unit))+c.unit)+' · '+roomNames[c.k]:
 f&&['pool','cinema'].includes(c.k)?'Galerie · '+roomNames[c.k]:roomNames[roomType(m,c,f)])
// Build only on the first query. Reused floor plans have different room
// numbers on each floor, so preserve the floor alongside the room.
export function roomSearch(b){
 const rooms=[]
 for(let floor=0;floor<b.n;floor++){
   const plan=study(b,floor)
   for(const room of plan.rooms)rooms.push({floor,room,name:label(plan,room,floor)})
 }
 return searchIndex(rooms,r=>[r.name,storey(b,r.floor),r.room.i+1].join(' '))
}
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
function landmarkDetails(b,c,f){
 const {k,w,d}=c
 let svg=''
 if(k==='cinema'&&b.id!==9198635){
  svg=`<rect x="${-w*.36}" y="${-d*.36}" width="${w*.72}" height="${Math.min(.65,d*.06)}" fill="#f0ead6"/>`+
   Array.from({length:6},(_,i)=>`<path d="M${-w*.34} ${-d*.14+i*d*.09}h${w*.28}m${w*.12} 0h${w*.28}" stroke="#cf9077" stroke-width=".22"/>`).join('')
 }else if(k==='projection'){
  svg=`<path d="M-2.8 ${-d*.36}l-.9 1.6h1.8ZM2.8 ${-d*.36}l-.9 1.6h1.8Z" fill="#ffd094"/>`
 }else if(k==='rehearsal'){
  svg=b.id===84141252?`<path d="M-4.6 -3.1h9.2v1.1h-9.2ZM-4.6 2.0h9.2v1.1h-9.2ZM-5.5 -2.2h1.1v4.4h-1.1Z" fill="#77b89c"/>`:
   `<rect x="${-w*.35}" y="${d*.26}" width="${w*.7}" height="${d*.16}" fill="#d9ac72"/>`
 }else if(k==='triage'||k==='surgery'){
  const r=Math.min(w,d)*.16
  svg=`<path d="M${-r} 0h${r*2}M0 ${-r}v${r*2}" stroke="#e36d60" stroke-width="${Math.max(.25,r*.45)}"/>`
 }else if(k==='ward'){
  svg=`<rect x="${-w*.38}" y="${-d*.32}" width="${Math.min(1.8,w*.26)}" height=".85" fill="#d9e3e0"/><rect x="${w*.38-Math.min(1.8,w*.26)}" y="${-d*.32}" width="${Math.min(1.8,w*.26)}" height=".85" fill="#d9e3e0"/>`
 }else if(k==='gym'&&w>14&&d>14){
  const cw=w*.74,ch=d*.72
  svg=`<rect x="${-cw/2}" y="${-ch/2}" width="${cw}" height="${ch}" fill="none" stroke="#b2dacf" stroke-width=".18"/><path d="M0 ${-ch/2}v${ch}" stroke="#b2dacf" stroke-width=".16"/><circle r="${Math.min(cw,ch)*.14}" fill="none" stroke="#b2dacf" stroke-width=".16"/>`
 }else if(b.id===84141514&&k==='work'){
  svg=Array.from({length:4},(_,i)=>`<line x1="${-w*.36+i*w*.24}" y1="${-d*.34}" x2="${-w*.36+i*w*.24}" y2="${d*.38}" stroke="#e89a87" stroke-width=".2" stroke-dasharray=".8 .5"/>`).join('')
 }else if(k==='post'){
  svg=`<rect x="${-w*.36}" y="${-d*.32}" width="${w*.58}" height=".85" fill="#77b5d4"/>`+
   Array.from({length:4},(_,i)=>`<rect x="${-w*.34+i*1.65}" y="${d*.26}" width=".95" height=".95" fill="#d9ac72"/>`).join('')
 }else if(k==='shop'&&w>16){
  const span=Math.min(12,w*.22)
  svg=`<path d="M${-span*1.1} ${-d*.22}h${span*.7}M${span*.4} ${-d*.22}h${span*.7}M${-span*1.1} ${d*.22}h${span*.7}M${span*.4} ${d*.22}h${span*.7}" stroke="#9dd1cf" stroke-width=".75"/>`
  if(b.id===84141360)svg+=[-4.2,4.2].flatMap(u=>[-9.5,0,9.5].map(v=>`<circle cx="${u}" cy="${v}" r=".7" fill="#ffd094"/>`)).join('')
 }else if(b.id===279285777&&c.i===0){
  svg=`<path d="M1.1 -1.0 L3.4 -2.2 L5.7 -1.0 L5.7 1.0 L3.4 2.2 L1.1 1.0Z" fill="#77b5d4" stroke="#f0ead6" stroke-width=".18"/>`
 }else if(b.id===291269234&&c.i===27){
  svg=`<rect x="${-w*.44}" y="-2.8" width="1.2" height="5.6" fill="#7a8b5d"/>`
 }else if(b.id===291269234&&c.i===28){
  svg=`<circle cx="${-w*.36}" cy="-.6" r=".55" fill="#77b5d4"/><circle cx="${w*.36}" cy="0" r=".42" fill="#f0ead6"/>`
 }else if(b.id===84141921&&c.i===16){
  svg=`<rect x="${w*.38}" y="-2.4" width=".75" height="4.8" fill="#4f8c91"/><rect x="${-w*.32}" y="-2.6" width="1.6" height=".8" fill="#d9ac72"/><rect x="${-w*.32}" y="1.8" width="1.6" height=".8" fill="#d9ac72"/>`
 }else if(b.id===231386602&&c.i===0){
  svg=`<rect x="1.2" y="-4.8" width="1.4" height="2.4" fill="#d9ac72"/><rect x="1.2" y="2.0" width="1.4" height="2.4" fill="#d9ac72"/>`
 }else if(b.id===231386601&&c.i===0){
  svg=`<rect x="-3.4" y="2.4" width="4.4" height=".8" fill="#77b5d4"/><rect x="-5.1" y="-4.4" width=".8" height="8.8" fill="#d9ac72"/>`
 }else if(b.id===84141649&&c.i===0){
  svg=`<circle cx="-6.3" cy="-7.5" r="1.5" fill="#77b5d4"/><circle cx="6.3" cy="-7.5" r="1.5" fill="#d9ac72"/>`
 }else if(b.id===84141779&&c.i===11){
  svg=`<rect x="-2.4" y="-1.5" width=".7" height="2.6" fill="#90c9c7"/><rect x="1.7" y="-1.5" width=".7" height="2.6" fill="#d9ac72"/>`
 }else if(b.id===84141762&&c.i===11){
  svg=`<line x1="-2.7" y1="2.4" x2="-.9" y2="2.4" stroke="#77b5d4" stroke-width=".35"/><rect x="-2.3" y="-3.2" width="1.1" height="2.0" fill="#d9e3e0"/><rect x="1.2" y="-3.2" width="1.1" height="2.0" fill="#d9e3e0"/>`
 }else if(b.id===84141762&&c.i===13){
  svg=`<circle cx="-1.9" cy="-1.7" r=".6" fill="#90c9c7"/><circle cx="-1.9" cy="1.7" r=".6" fill="#90c9c7"/>`
 }else if(b.id===84141224&&c.i===25){
  svg=`<rect x="-1.9" y="-1.8" width=".7" height=".7" fill="#f0ead6"/><rect x="-1.9" y="-.6" width=".7" height=".7" fill="#f0ead6"/><rect x="-.9" y="-2.1" width=".7" height=".7" fill="#f0ead6"/>`
 }else if(b.id===84141224&&c.i===27){
  svg=`<rect x="-1.9" y="-1.3" width=".9" height="1.9" fill="#77b5d4"/><rect x="1.0" y="-1.3" width=".9" height="1.9" fill="#cf9077"/>`
 }else if(b.id===84141706&&c.i===11){
  svg=`<rect x="-2.4" y="-1.4" width=".8" height="2.6" fill="#d9ac72"/><rect x="-1.1" y="-2.4" width="2.2" height=".7" fill="#77b5d4"/>`
 }else if(b.id===84141706&&c.i===13){
  svg=`<line x1="-1.4" y1="-2.6" x2="-1.4" y2=".8" stroke="#f0ead6" stroke-width=".25" stroke-dasharray=".4 .3"/>`
 }else if(b.id===260103129&&c.i===0){
  svg=`<rect x="4.1" y="2.2" width="3.2" height="3.0" fill="#cf9077"/><rect x="-15.5" y="2.2" width="4.0" height="3.2" fill="#90c9c7"/><rect x="-8.5" y="2.2" width="4.0" height="3.2" fill="#90c9c7"/><rect x="14.5" y="2.2" width="4.0" height="3.2" fill="#90c9c7"/>`
 }else if(b.id===7618286&&c.i===9){
  svg=`<rect x="-3.4" y="-2.2" width="2.1" height=".5" fill="#d9ac72"/><rect x="-3.4" y="-.2" width="2.1" height=".5" fill="#d9ac72"/><rect x="-3.4" y="1.7" width="2.1" height=".5" fill="#d9ac72"/>`
 }else if(b.id===7618286&&c.i===15){
  svg=`<rect x="-3.6" y="-1.4" width=".6" height="2.8" fill="#cf9077"/><circle cx="3.1" cy="-.8" r=".35" fill="#cf9077"/><circle cx="3.1" cy=".8" r=".35" fill="#cf9077"/>`
 }else if(b.id===2815251&&c.i===3){
  svg=`<rect x="-3.5" y="-2.6" width="1.5" height=".8" fill="#d9ac72"/><rect x="2.0" y="-2.6" width="1.5" height=".8" fill="#d9ac72"/><rect x="-3.5" y=".8" width="1.5" height=".8" fill="#d9ac72"/><rect x="2.0" y=".8" width="1.5" height=".8" fill="#d9ac72"/>`
 }else if(b.id===2815667&&c.i===6){
  svg=`<rect x="-2.5" y="-2.4" width="1.3" height=".7" fill="#d9ac72"/><rect x="2.0" y="-2.4" width="1.3" height=".7" fill="#d9ac72"/><rect x="-2.5" y="1.6" width="1.3" height=".7" fill="#d9ac72"/><rect x="2.0" y="1.6" width="1.3" height=".7" fill="#d9ac72"/>`
 }else if(b.id===2815667&&c.i===10){
  svg=`<rect x="-3.6" y="-2.2" width=".8" height="1.9" fill="#d9e3e0"/><rect x="2.9" y="-2.2" width=".7" height="1.8" fill="#90c9c7"/>`
 }else if(b.id===84141864&&c.i===0){
  svg=`<rect x="20.8" y="-7.0" width="1.4" height="12.0" fill="#90c9c7"/><rect x="-9" y="-7.4" width="2.0" height="1.9" fill="#d9ac72"/><rect x="-1" y="-7.4" width="2.0" height="1.9" fill="#d9ac72"/><rect x="7" y="-7.4" width="2.0" height="1.9" fill="#d9ac72"/>`
 }else if(b.id===84141738&&c.i===0){
  svg=`<rect x="-15.3" y="-9.0" width="8.6" height="3.6" fill="#77b5d4"/><rect x="8.7" y="-9.0" width="8.6" height="3.6" fill="#77b5d4"/>`
 }else if(b.id===209650391&&c.i===3){
  svg=`<rect x="-.6" y="-2.5" width="1.3" height=".7" fill="#d9ac72"/><rect x="1.0" y="-1.3" width=".9" height="1.9" fill="#77b5d4"/>`
 }else if(b.id===84141390&&f===15&&c.i===2){
  svg=`<rect x="1.8" y="-1.4" width=".5" height="2.8" fill="#d9ac72"/><circle cx="0" cy="-1.25" r=".48" fill="#ffd094"/><rect x="-.6" y="1.5" width="2.0" height=".8" fill="#77b5d4"/>`
 }else if(b.id===84141390&&f===0&&c.i===0){
  svg=`<rect x="4.8" y="-1.75" width="1.3" height=".3" fill="#ffd094"/><rect x="6.9" y="-1.75" width="1.3" height=".3" fill="#ffd094"/>`
 }else if(b.id===279299678&&c.i===0){
  svg=[-12,0,12].flatMap(u=>[-6.5,6.5].map(v=>`<rect x="${u-4.6}" y="${v-1.3}" width="9.2" height="2.6" fill="#7a8b5d" stroke="#b2dacf" stroke-width=".12"/>`)).join('')+`<rect x="-1.7" y="-15" width="3.4" height="2.1" fill="#77b5d4"/>`
 }else if(b.id===260103128&&c.i===0){
  svg=`<rect x="-66.5" y="-3.8" width="2.0" height="4.0" fill="#cf9077"/><rect x="-58.5" y="-3.2" width="1.8" height="2.4" fill="#90c9c7"/><rect x="-51.8" y="-4.1" width="3.2" height=".9" fill="#d9ac72"/>`
 }else if(b.id===84141566&&f===0&&c.i===0){
  svg=`<rect x="-39" y="3.3" width="54" height="3.2" fill="#9b3e2e"/><rect x="-22.6" y="-6.2" width="3.2" height="2.8" fill="#d9ac72"/><rect x="12.1" y="-8.6" width="2.8" height=".7" fill="#77b5d4"/>`
 }else if(b.id===84141566&&f===1&&c.i===0){
  svg=`<rect x="9.3" y="6.0" width="4.4" height=".9" fill="#77b5d4"/><rect x="3.3" y="5.9" width="3.0" height=".8" fill="#d9ac72"/><rect x="-12.7" y="5.9" width="3.4" height=".8" fill="#d9ac72"/>`
 }else if(b.id===260103187&&c.i===0){
  svg=`<rect x="17.0" y="-2.1" width="1.2" height="9.6" fill="#d9ac72"/><rect x="5.9" y="-2.2" width="4.6" height="1.8" fill="#77b5d4"/><rect x="5.9" y="3.6" width="4.6" height="1.8" fill="#77b5d4"/><rect x="-9.1" y="4.5" width="3.2" height=".9" fill="#ffd094"/>`
 }else if(b.id===508438413&&c.i===8){
  svg=`<rect x="-2.1" y="-.5" width="1.0" height="1.8" fill="#77b5d4"/><rect x="1.1" y="-.5" width="1.0" height="1.8" fill="#77b5d4"/>`
 }else if(b.id===443441969&&c.i===0){
  svg=`<rect x="-5.8" y="3.3" width="6.8" height="1.1" fill="#90c9c7"/><rect x="2.5" y="3.3" width="3.8" height="1.0" fill="#77b5d4"/>`+[-4.8,4.8].flatMap(u=>[-1.6,1.0].map(v=>`<circle cx="${u}" cy="${v}" r=".44" fill="#ffd094"/>`)).join('')
 }else if(b.id===84141698&&c.i===0){
  svg=`<rect x="19.3" y="-9.5" width="3.4" height="20.6" fill="#d9ac72"/><rect x="11.3" y="-6.9" width="2.5" height="2.2" fill="#90c9c7"/><rect x="11.3" y="1.1" width="2.5" height="2.2" fill="#90c9c7"/>`
 }else if(b.id===84141816&&c.i===0){
  svg=`<rect x="12.6" y="-11.8" width="2.4" height="9.4" fill="#cf9077"/><rect x="13.2" y="5.6" width="1.7" height="4.0" fill="#77b5d4"/><rect x="9.5" y="5.5" width="1.5" height="4.2" fill="#ffd094"/>`
 }else if(b.id===776620978&&c.i===6){
  svg=`<rect x="-2.7" y="-.9" width="1.5" height="2.2" fill="#77b5d4"/><rect x="1.2" y="-.9" width="1.5" height="2.2" fill="#77b5d4"/>`
 }else if(b.id===84141367&&c.i===0){
  svg=`<rect x="-4.5" y="-1.9" width="2.0" height="5.0" fill="#d9ac72"/><rect x=".9" y="3.2" width="4.4" height="1.1" fill="#90c9c7"/><rect x="2.4" y="-4.3" width="2.2" height=".9" fill="#ffd094"/>`
 }else if(b.id===209878495&&c.i===0){
  svg=`<rect x="6.2" y="-4.7" width="2.1" height="9.6" fill="#90c9c7"/><rect x="11.5" y="-3.1" width="2.5" height="6.3" fill="#77b5d4"/>`
 }else if(b.id===84141756&&c.i===0){
  svg=`<rect x="-6.5" y="-2.5" width="2.4" height="6.3" fill="#4cb8dd"/><rect x="3.9" y="-1.5" width="1.2" height="6.3" fill="#90c9c7"/><rect x="-6.4" y="-7.5" width="2.2" height="3.5" fill="#d9ac72"/>`
 }else if(b.id===443441970&&c.i===0){
  svg=`<rect x="-5.6" y="-2.8" width="2.0" height="4.7" fill="#d9ac72"/><rect x="3.6" y="-2.8" width="2.0" height="4.7" fill="#d9ac72"/><rect x="-3.2" y="2.9" width="6.3" height="1.2" fill="#77b5d4"/>`
 }else if(b.id===231386600&&c.i===0){
  svg=`<rect x="-4.6" y="-1.6" width="2.0" height="4.1" fill="#cf9077"/><rect x="2.6" y="-1.6" width="2.0" height="4.1" fill="#d9ac72"/><rect x="-2.3" y="2.6" width="4.5" height="1.0" fill="#90c9c7"/>`
 }else if(b.id===245757483&&c.i===0){
  svg=`<rect x="6.15" y="-6.55" width="2.1" height="5.9" fill="#90c9c7"/><rect x="3.6" y="4.3" width="6.4" height="4.2" fill="#d9ac72"/>`+[-8.5,-5.2].flatMap(u=>[-4.5,1.5,6.2].map(v=>`<circle cx="${u}" cy="${v}" r=".55" fill="#ffd094"/>`)).join('')
 }else if(b.id===84141912&&c.i===0){
  svg=`<rect x=".1" y="5.5" width="5.6" height="1.8" fill="#d9ac72"/><rect x="-5.9" y="-5.9" width="2.4" height="4.2" fill="#7a8b5d" stroke="#b2dacf" stroke-width=".12"/><rect x="-5.2" y="2.7" width="1.0" height="1.0" fill="#f0ead6"/><rect x="-5.2" y="4.9" width="1.0" height="1.0" fill="#f0ead6"/>`
 }else if(b.id===209650390&&c.i===0){
  svg=[7.42,14.42].flatMap(u=>[-2.89,2.71].map(v=>`<rect x="${u-2.2}" y="${v-.8}" width="4.4" height="1.6" fill="#77b5d4"/>`)).join('')+`<rect x="-8.2" y="-.6" width="3.2" height="1.4" fill="#ffd094"/>`
 }else if(b.id===84141664&&c.i===0){
  svg=`<rect x="13.8" y="-9.8" width="1.9" height="13.2" fill="#90c9c7"/><rect x="5.4" y="-6.7" width="3.1" height="4.0" fill="#7a8b5d"/><ellipse cx="6.9" cy="4.0" rx="2.4" ry=".6" fill="#cf9077"/><rect x="-8.6" y="5.4" width="5.0" height="1.2" fill="#d9ac72"/>`
 }else if(b.id===84141801&&c.i===1){
  svg=`<circle cx="-2.33" cy="-.28" r=".72" fill="#ffd094"/><rect x="3.85" y="-.25" width=".7" height="2.7" fill="#d9ac72"/>`
 }else if(b.id===205936235&&c.i===0){
  svg=`<rect x="-3.6" y="-2.7" width="7.2" height="5.4" fill="#d9ac72" opacity=".45"/><rect x="-13.2" y="-2.3" width="2.0" height="5.8" fill="#cf9077"/><rect x="11.6" y="-2.3" width="4.0" height="5.8" fill="#90c9c7"/>`
 }else if(b.id===209878497&&c.i===0){
  svg=`<rect x="-5.6" y="-5.2" width="2.2" height="4.4" fill="#90c9c7"/><rect x="-5.6" y="1.2" width="2.2" height="4.4" fill="#90c9c7"/><rect x="3.4" y="1.5" width="1.8" height="4.8" fill="#d9ac72"/>`
 }else if(b.id===260106817&&c.i===0){
  svg=`<rect x="1.3" y="-4.5" width="2.6" height="5.0" fill="#77b5d4"/><rect x="1.4" y="2.5" width="2.4" height="3.4" fill="#f0ead6"/><rect x="-4.2" y="-5.3" width="2.4" height="1.4" fill="#d9ac72"/>`
 }else if(b.id===209878494&&c.i===0){
  svg=`<rect x="-5.55" y="-9.0" width="2.4" height="6.4" fill="#7a8b5d"/><rect x="-5.55" y="2.6" width="2.4" height="6.4" fill="#7a8b5d"/><rect x="2.15" y="5.0" width="2.6" height="4.4" fill="#d9ac72"/><rect x="2.35" y="-8.7" width="2.2" height="5.0" fill="#90c9c7"/>`
 }else if(b.id===260106818&&c.i===0){
  svg=`<rect x="-3.98" y="2.28" width="7.8" height="1.45" fill="#77b5d4"/><rect x="-3.98" y="4.68" width="7.8" height="1.45" fill="#cf9077"/><rect x="-4.58" y="-6.7" width="2.2" height="2.2" fill="#ffd094"/><rect x="-.18" y="-6.7" width="2.2" height="2.2" fill="#ffd094"/><rect x="5.22" y=".5" width="1.4" height="5.4" fill="#90c9c7"/>`
 }else if(b.id===209878492&&c.i===0){
  svg=`<rect x="3.33" y="-3.2" width="1.95" height="6.4" fill="#cf9077"/>`+[-5.49,-2.69].flatMap(u=>[-3.8,0,3.8].map(v=>`<circle cx="${u}" cy="${v}" r=".5" fill="#ffd094"/>`)).join('')
 }else if(b.id===84141690&&c.i===0){
  svg=`<rect x="-7.42" y="-5.0" width="2.45" height="4.25" fill="#90c9c7"/><rect x="-7.42" y=".8" width="2.45" height="4.25" fill="#90c9c7"/><rect x="5.62" y="-2.7" width="1.95" height="6.45" fill="#77b5d4"/><rect x="-6.95" y="-6.48" width="1.5" height="1.2" fill="#d9ac72"/><rect x="-3.35" y="-6.48" width="1.5" height="1.2" fill="#d9ac72"/>`
 }else if(b.id===84141704&&c.i===0){
  svg=`<rect x="-12.9" y="-3.62" width="5.4" height="2.2" fill="#d9ac72"/><rect x="-12.9" y="1.38" width="5.4" height="2.2" fill="#d9ac72"/><rect x="7.2" y="1.48" width="5.2" height="2.4" fill="#90c9c7"/><rect x="7.6" y="-3.42" width="4.4" height="1.8" fill="#cf9077"/>`
 }else if(b.id===84141747&&c.i===0){
  svg=[-4.4,4.4].flatMap(u=>[-7.2,-1.6].map(v=>`<rect x="${u-2.1}" y="${v-.7}" width="4.2" height="1.4" fill="#77b5d4"/>`)).join('')+`<rect x="-6.1" y="4.3" width="3.4" height="1.8" fill="#d9ac72"/><rect x="2.8" y="4.4" width="3.2" height="1.6" fill="#90c9c7"/>`
 }else if(b.id===84141909&&c.i===0){
  svg=`<rect x="-4.65" y="-6.44" width="2.2" height="4.2" fill="#d9ac72"/><rect x="-4.65" y="2.36" width="2.2" height="4.2" fill="#d9ac72"/><rect x="2.85" y="-2.54" width="1.6" height="5.2" fill="#cf9077"/>`
 }else if(b.id===529047114&&c.i===0){
  svg=`<rect x="-5.5" y="-2.0" width="1.8" height="5.6" fill="#cf9077"/><rect x="3.7" y="-2.0" width="1.8" height="5.6" fill="#cf9077"/><rect x="-2.1" y="3.5" width="4.2" height="1.4" fill="#ffd094"/>`
 }else if(b.id===776574365&&c.i===6){
  svg=`<rect x="-1.5" y="1.2" width="3.0" height="1.0" fill="#d9ac72"/><rect x="-1.85" y="-2.2" width=".9" height=".8" fill="#cf9077"/><circle cx="1.4" cy="-1.8" r=".4" fill="#7a8b5d"/>`
 }else if(b.id===278742840&&c.i===0){
  svg=`<rect x="-8.6" y=".4" width="3.4" height="2.4" fill="#77b5d4"/><rect x="5.1" y=".4" width="3.4" height="2.4" fill="#77b5d4"/><rect x="-9.6" y="-3.7" width="4.2" height="1.8" fill="#90c9c7"/><rect x="4.0" y="-4.0" width="4.4" height="1.6" fill="#d9ac72"/>`
 }else if(b.id===278742866&&c.i===0){
  svg=`<rect x="-13.9" y="-3.7" width="6.8" height="2.2" fill="#77b5d4"/><rect x="-13.9" y="1.5" width="6.8" height="2.2" fill="#77b5d4"/><rect x="6.3" y="1.4" width="6.4" height="2.4" fill="#90c9c7"/><rect x="6.7" y="-3.7" width="5.6" height="1.8" fill="#d9ac72"/>`
 }else if(b.id===279285775&&c.i===0){
  svg=`<rect x="-5.85" y="-2.84" width="2.6" height="5.8" rx=".9" fill="#cf9077"/><rect x="3.25" y="-1.94" width="2.0" height="3.2" fill="#77b5d4"/><rect x="-5.75" y="-5.04" width="2.4" height="1.4" fill="#d9ac72"/>`
 }else if(b.id===84141670&&c.i===0){
  svg=`<rect x="-4.75" y="-4.2" width="2.0" height="4.0" fill="#cf9077"/><rect x="-4.75" y="2.4" width="2.0" height="4.0" fill="#cf9077"/><rect x="3.0" y="-1.6" width="1.7" height="6.0" fill="#77b5d4"/>`
 }else if(b.id===84141470&&c.i===0){
  svg=`<rect x="-12.2" y="-4.8" width="7.6" height="2.8" fill="#cf9077"/><rect x="-12.2" y="2.0" width="7.6" height="2.8" fill="#cf9077"/><rect x="4.7" y="2.5" width="6.2" height="2.6" fill="#77b5d4"/><rect x="5.4" y="-4.3" width="4.8" height="2.2" fill="#90c9c7"/>`
 }else if(b.id===279247051&&c.i===0){
  svg=`<rect x="-6.4" y="-7.0" width="3.4" height="5.2" fill="#90c9c7"/><rect x="-6.4" y="1.8" width="3.4" height="5.2" fill="#90c9c7"/><rect x="2.6" y="-5.3" width="2.6" height="3.8" fill="#d9ac72"/><rect x="2.6" y="1.5" width="2.6" height="3.8" fill="#d9ac72"/>`
 }else if(b.id===777482144&&c.i===0){
  svg=`<rect x="-2.1" y="1.05" width="4.2" height="1.0" fill="#f0ead6"/><rect x="-3.0" y="-.9" width="1.2" height="1.8" fill="#77b5d4"/><rect x="1.85" y="-.9" width="1.1" height="1.8" fill="#90c9c7"/>`
 }else if(b.id===247137514&&c.i===0){
  svg=[-5.2,0,5.2].map(v=>`<rect x="-9.2" y="${v-1.6}" width="4.0" height="3.2" fill="#d9ac72"/>`).join('')+`<rect x="5.2" y="-5.3" width="2.8" height="3.8" fill="#90c9c7"/><rect x="5.2" y="1.5" width="2.8" height="3.8" fill="#77b5d4"/>`
 }else if(b.id===278114673&&c.i===0){
  svg=`<rect x="-7.6" y="-3.8" width="4.8" height="2.4" fill="#90c9c7"/><rect x="2.7" y="-3.7" width="4.6" height="2.2" fill="#77b5d4"/><rect x="-7.3" y="1.4" width="4.2" height="1.6" fill="#d9ac72"/>`
 }else if(b.id===278119351&&c.i===0){
  svg=`<rect x="-8.2" y="-3.7" width="5.2" height="1.8" fill="#77b5d4"/><rect x="-7.9" y="1.7" width="4.6" height="1.8" fill="#d9ac72"/><rect x="3.4" y="1.7" width="4.8" height="1.8" fill="#90c9c7"/>`
 }else if(b.id===247137503&&c.i===0){
  svg=[-4.26,-.86,2.54].map(u=>`<rect x="${u-1.1}" y="-4.6" width="2.2" height="2.4" fill="#77b5d4"/>`).join('')+`<rect x="-5.96" y=".5" width="2.2" height="2.6" fill="#ffd094"/>`
 }else if(b.id===279247068&&c.i===0){
  svg=[-1.2,2.2,5.4].map(v=>`<rect x="-6.34" y="${v-.65}" width="4.2" height="1.3" fill="#d9ac72"/>`).join('')+`<rect x="2.06" y="-5.1" width="2.6" height="3.8" fill="#90c9c7"/><rect x="2.06" y="1.3" width="2.6" height="3.8" fill="#cf9077"/>`
 }else if(b.id===278746301&&c.i===0){
  svg=[-6.6,6.6].flatMap(u=>[-3.4,3.4].map(v=>`<rect x="${u-4.1}" y="${v-1.2}" width="8.2" height="2.4" fill="#7a8b5d"/>`)).join('')+`<rect x="-1.7" y="4.8" width="3.4" height="1.2" fill="#d9ac72"/>`
 }else if(b.id===776881697&&c.i===0){
  svg=`<rect x="-11.9" y="-2.5" width="9.4" height="1.8" fill="#cf9077"/><rect x="2.5" y="-2.5" width="9.4" height="1.8" fill="#77b5d4"/><rect x="-10.4" y="1.15" width="5.2" height="1.3" fill="#d9ac72"/><rect x="5.2" y="1.15" width="5.2" height="1.3" fill="#90c9c7"/>`
 }else if(b.id===84141885&&c.i===0){
  svg=`<rect x="1.7" y="-3.6" width="2.2" height="2.4" fill="#ffd094"/><rect x="1.7" y="1.2" width="2.2" height="2.4" fill="#ffd094"/><rect x="-2.4" y="-4.1" width="3.6" height="1.2" fill="#77b5d4"/>`
 }else if(b.id===279247074&&c.i===0){
  svg=`<rect x="-14.73" y="-2.44" width="4.4" height="1.3" fill="#77b5d4"/><rect x="-3.73" y="1.21" width="4.4" height="1.3" fill="#cf9077"/><rect x="8.97" y="1.21" width="4.4" height="1.3" fill="#7a8b5d"/>`
 }else if(b.id===279299679&&c.i===0){
  svg=[-6.8,6.8].flatMap(u=>[-3.0,3.0].map(v=>`<rect x="${u-4.2}" y="${v-1.1}" width="8.4" height="2.2" fill="#7a8b5d"/>`)).join('')
 }else if(b.id===531017928&&c.i===1){
  svg=`<rect x="2.13" y="-2.2" width="1.4" height="4.4" fill="#d9ac72"/><rect x="-1.67" y="-2.85" width="3.0" height=".9" fill="#90c9c7"/><rect x="-1.67" y="1.95" width="3.0" height=".9" fill="#90c9c7"/>`
 }else if(b.id===84141582&&c.i===0){
  svg=[-5.2,5.2].map(v=>`<rect x="-22.0" y="${v-1.6}" width="14.0" height="3.2" fill="#cf9077"/><rect x="11.0" y="${v-1.6}" width="12.0" height="3.2" fill="#77b5d4"/>`).join('')
 }else if(b.id===84141569&&c.i===0){
  svg=[-17.0,17.0].flatMap(u=>[-4.6,4.6].map(v=>`<rect x="${u-8.0}" y="${v-1.3}" width="16.0" height="2.6" fill="#77b5d4"/>`)).join('')
 }else if(b.id===84141499&&c.i===0){
  svg=`<rect x="-30.0" y="-1.68" width="14.0" height="2.8" fill="#ffd094"/><rect x="8.0" y="-1.68" width="12.0" height="2.8" fill="#77b5d4"/>`
 }else if(b.id===84141693&&c.i===6){
  svg=`<rect x="1.25" y="-2.92" width="1.0" height="1.2" fill="#d9ac72"/><rect x="-2.25" y="-2.92" width="1.0" height="1.2" fill="#cf9077"/><rect x="-2.25" y="1.38" width="1.0" height="1.4" fill="#7a8b5d"/><rect x="1.25" y="1.38" width="1.0" height="1.4" fill="#77b5d4"/>`
 }else if(b.id===9198640&&c.i===1){
  svg=`<rect x="-2.7" y="-2.69" width="1.2" height="5.6" fill="#d9ac72"/><rect x="1.5" y="-2.69" width="1.2" height="5.6" fill="#90c9c7"/><rect x="-1.9" y="3.41" width="3.8" height="1.1" fill="#cf9077"/>`
 }else if(b.id===84141269&&c.i===9){
  svg=`<rect x="-2.6" y="-1.58" width="1.3" height="3.2" fill="#90c9c7"/><rect x="1.3" y="-1.58" width="1.3" height="3.2" fill="#d9ac72"/>`
 }else if(b.id===84141282&&c.i===0){
  svg=`<rect x="-14.4" y="-3.72" width="4.4" height="7.4" fill="#cf9077"/><rect x="-7.8" y="-3.72" width="4.6" height="1.8" fill="#d9ac72"/><rect x="-7.8" y="1.88" width="4.6" height="2.0" fill="#7a8b5d"/><rect x="5.7" y="-3.82" width="6.2" height="1.8" fill="#90c9c7"/><rect x="6.8" y="1.98" width="5.2" height="1.8" fill="#d9ac72"/>`
 }else if(b.id===84141208&&c.i===2){
  svg=`<rect x="-1.8" y=".76" width="3.6" height="1.0" fill="#cf9077"/><rect x="-2.71" y="-1.09" width="1.1" height="1.6" fill="#d9ac72"/><rect x="1.59" y="-1.09" width="1.1" height="1.6" fill="#90c9c7"/>`
 }else if(b.id===84141255&&c.i===5){
  svg=`<rect x="-2.85" y="-2.13" width="1.4" height="4.2" fill="#77b5d4"/><rect x="1.45" y="-2.13" width="1.4" height="4.2" fill="#d9ac72"/>`
 }
 return svg?`<g pointer-events="none" opacity=".55" transform="translate(${c.x} ${c.z})">${svg}</g>`:''
}
export function showHomes(root,p,travel,open,state,mark,guidance,barriers,visited){
 const pending=p.waypoint?.roomGoal
 const b=state?.b||blocks[p.house]||blocks[pending?.house]||(p.city&&nearbyHouse(p))||sorted[0]
 const outside=!!(p.city&&p.house==null&&mark)
 const selectable=outside||p.house!=null
 const target=pending?.house===b.key?pending:p.house===b.key?guidance?.target:null
 const old=root.querySelector('#houseSearch')
 const f=state?.f??(p.house===b.key?p.floor:pending?.house===b.key?pending.floor:0),m=study(b,f)
 const initial=[-m.E.w*.5-1.1,-m.E.d*.5-1.1,m.E.w+2.2,m.E.d+2.2].join(' ')
 const current=p.house===b.key&&p.floor===f
 const rects=m.rooms.map(c=>{
    const size=Math.min(c.w*.38,c.d*.61,Math.max(1.13,m.E.w*.022))
    return `<g class="lot kind-${c.k}" data-room-key="${c.i}"><rect x="${c.l}" y="${c.t}" width="${c.w}" height="${c.d}"/>${poolPlan(c,f)}${b.id===9198635?palaceDetails(c):landmarkDetails(b,c,f)}<text x="${c.x}" y="${c.z+size*.31}" style="font-size:${size}px">${c.i+1}</text></g>`
 }).join('')
 const doors=m.doors.map(e=>`<path d="M${e.x-(e.a?0:e.half)} ${e.z-(e.a?e.half:0)} ${e.a?'v':'h'}${2*e.half}" stroke="${e.free?'#74d7b8':'#ffbf69'}" stroke-width=".23"/>`).join('')
 const g=m.gate,t=m.stairs
 const route=current&&planRoute(p,m,roomAt(m,p),guidance?.target,barriers)
 const html=header('PRYPJAT &nbsp; / &nbsp; '+floorTitle(b,f))+
 `<div class="floorAtlas indoor">
  <div class="deckList"><b id="houseCount" aria-live="polite"></b>
   <input type="search" placeholder="Name, Nr. oder Adresse" id="houseSearch" aria-label="Gebäude suchen">
   <div class="scrollList" id="catalogue"></div>
   <button id="street">↗ Draußen vor dem Eingang</button>
   <button id="markEntrance" hidden></button></div>
  <div class="drawing"><svg class="sheet home" viewBox="${initial}" aria-label="Modellgrundriss ${b.title}">
   ${rects}<g pointer-events="none">${doors}
   ${t?`<rect x="${t.l}" y="${t.t}" width="${t.w}" height="${t.d}" fill="#936847"/><path stroke="#ffe399" stroke-width=".08" d="${Array.from({length:13},(_,i)=>'M'+(t.l+t.w*(i+1)/14)+' '+t.t+'v'+t.d).join(' ')}"/>`:''}
   ${f?'':`<circle cx="${g.x}" cy="${g.z}" r=".51" fill="#71dfc0" stroke="#071e23" stroke-width=".09"/>`}
   ${routeLayer(route,p)}
   ${current?`<path d="M0 -.85 L.53 .57 L0 .31 L-.53 .57Z" transform="translate(${p.x} ${p.z}) rotate(${p.yaw*180/Math.PI})" fill="#ffbf48" stroke="#131e22" stroke-width=".096"/>`:''}
  </g></svg></div>
  <div class="unitList"><b id="roomCount" aria-live="polite">${b.n>1?'ETAGE':'ERDGESCHOSS'} · ${m.rooms.length} BEREICHE</b>
  <div class="houseLevels">${Array.from({length:b.n},(_,i)=>`<button data-storey="${i}" aria-pressed="${i===f}">${storey(b,i)}</button>`).join('')}</div>
  <input type="search" id="roomSearch" placeholder="Raum auf allen Etagen" aria-label="Räume im Gebäude suchen">
  <div class="scrollList" id="roomResults" hidden></div>
  <div class="scrollList" id="roomList">${m.rooms.map(c=>`<button data-room-key="${c.i}"><strong>${c.i+1}</strong>${label(m,c,f)}</button>`).join('')}</div>
  <button class="primary" id="enterHome">${f?'Etage betreten':'Gebäude betreten'} →</button></div></div>
  <div class="detail"><strong id="houseLabel">${escapeText(b.address)||b.title}</strong><span>Türkis · Eingang &nbsp; / &nbsp; Gold · Tür oder Treppe</span></div>
  <div class="atlas-foot">Die Aufteilung und Einrichtung sind angenähert. Nummern gelten im Modell. Umrisse und Adressen © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-Mitwirkende</a>.</div>`
 // Keep the 702 catalogue buttons mounted so a floor change preserves the
 // current search, keyboard focus and scroll position.
 if(old){
   const next=document.createElement('template')
   next.innerHTML=html
   for(const selector of ['.title','.drawing','.unitList','.detail']){
     root.querySelector(selector).replaceWith(next.content.querySelector(selector))
   }
   root.querySelector('.atlas-nav')?.remove()
 }else root.innerHTML=html
 if(guidance&&selectable)roomPicker(root,guidance,f,target)
 else if(guidance)guidance.picking=false
 routeToggle(root,!f?'Zum Ausgang':t?'Zur Treppe':'Zur Etagenwahl',guidance,()=>open(b,f),pending?p:null)
 const query=root.querySelector('#houseSearch'),list=root.querySelector('#catalogue')
 const count=root.querySelector('#houseCount')
 function entries(){
   const matches=searchHouses(query.value)
   count.textContent=matches.length===houses.length?houses.length+' GEBÄUDE':matches.length+' VON '+houses.length+' GEBÄUDEN'
   list.innerHTML=matches.map(a=>
    `<button data-entry="${a.key}" ${visited?.has(a.visitId)?'data-visited title="Besucht"':''} class="${a===b?'chosen':''}"><strong>${numbers(a)}</strong><span>${escapeText(a.title)}<small>${escapeText(a.address)||a.n+(a.n===1?' Etage':' Etagen')}</small></span></button>`).join('')||'<small>Keine Treffer</small>'
 }
 if(old){
   if(visited)for(const button of list.querySelectorAll('[data-entry]'))button.toggleAttribute('data-visited',visited.has(blocks[button.dataset.entry].visitId))
   list.querySelector('.chosen')?.classList.remove('chosen')
   list.querySelector('[data-entry="'+b.key+'"]')?.classList.add('chosen')
 }else entries()
 query.oninput=()=>{entries();list.scrollTop=0}
 searchKeys(query,list)
 list.onclick=e=>{
   const el=e.target.closest('[data-entry]')
   if(!el)return
   open(blocks[el.dataset.entry],0)
 }
 root.querySelector('#street').onclick=()=>travel(b.entry.out,b.title+' · Eingang')
 const marker=root.querySelector('#markEntrance')
 marker.hidden=!outside
 if(!marker.hidden){
   const {x,z}=b.entry.out
   const selected=pending?pending.house===b.key:p.waypoint?.x===x&&p.waypoint?.z===z
   const distance=Math.round(Math.hypot(p.x-x,p.z-z))
   marker.textContent=selected?'Ziel löschen':'Ziel markieren · '+distance+' m'
   marker.setAttribute('aria-label',marker.textContent+' · Eingang '+b.title)
   marker.onclick=()=>mark(selected?null:{x,z,name:b.title})
 }else marker.onclick=null
 root.querySelectorAll('[data-storey]').forEach(el=>el.onclick=()=>open(b,+el.dataset.storey))
 function enter(c,floor=f){
   const destination=homeSpawn(b,floor,c)
   if(guidance?.picking&&c&&selectable){
     const name=label(study(b,floor),c,floor)
     guidance.picking=false
     if(p.house!==b.key)return mark(roomWaypoint(b,floor,c,name,destination))
     if(p.waypoint?.roomGoal)p.waypoint=null
     guidance.choose(floor,c,name,destination)
     root.hidden=true
     return
   }
   travel(destination,floorTitle(b,floor))
 }
 const roomQuery=root.querySelector('#roomSearch'),results=root.querySelector('#roomResults')
 const roomList=root.querySelector('#roomList')
 const roomCount=root.querySelector('#roomCount'),floorCount=roomCount.textContent
 let search,found=[]
 roomQuery.oninput=()=>{
   const text=roomQuery.value.trim()
   results.hidden=!text
   roomList.hidden=!!text
   root.querySelector('#enterHome').hidden=!!text
   if(!text){roomCount.textContent=floorCount;return}
   search??=roomSearch(b)
   found=search(text)
   roomCount.textContent=found.length+' TREFFER IM GEBÄUDE'
   results.innerHTML=found.map(({floor,room,name},i)=>
     `<button data-result="${i}"><strong>${room.i+1}</strong><span>${escapeText(name)}<small>${storey(b,floor)}</small></span></button>`
   ).join('')||'<small>Keine Treffer</small>'
   results.scrollTop=0
 }
 results.onclick=e=>{
   const button=e.target.closest('[data-result]')
   if(!button)return
   const {room,floor}=found[button.dataset.result]
   enter(room,floor)
 }
 searchKeys(roomQuery,results)
 root.querySelector('#enterHome').onclick=()=>{
   if(guidance)guidance.picking=false
   enter(f?m.axis:null)
 }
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
 },initial,current?p:null)
 const chosen=list.querySelector('.chosen')
 if(chosen&&!old)requestAnimationFrame(()=>{if(chosen.isConnected&&chosen.offsetTop>list.clientHeight)list.scrollTop=chosen.offsetTop-80})
}
