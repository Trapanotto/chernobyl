import {bindings,keyName,keyMap,assign} from './controller.js'
import {decodeSpot,spotLink} from './journal.js'
import {clearSearchHistory} from './search.js'
import {houses} from './prypjat.js'

const date=point=>point?formatDate(point):"Position nicht verfügbar"
const formatDate=({era,day})=>era===2?'2019':era===0?'25. April 1986':day?'27. April 1986':'26. April 1986'
export function placesMenu(book,{current,save,restore,route,leave,street}){
 const $=id=>document.getElementById(id)
 const dialog=$('journal'),input=$('spotName'),status=$('journalStatus')
 let map=keyMap(book.bindings),changing=null,spot
 const message=text=>{status.textContent=book.available?text:'Nur für diese Sitzung · Browser-Speicher nicht verfügbar'}
 const action=(text,click)=>{
   const button=document.createElement('button')
   button.textContent=text;button.onclick=click
   return button
 }
 function list(){
   $('spotCount').textContent=book.saved.length+' / 100'
   $('spotList').replaceChildren()
   if(!book.saved.length){
     const hint=document.createElement('small')
     hint.textContent='Merke dir einen Raum oder setze mit „Pin setzen“ auf dem Stadtplan eine Markierung.'
     $('spotList').append(hint)
   }
   for(const s of book.saved){
     const row=document.createElement('div'),point=decodeSpot(s.value)
     row.className='spotRow'
     const go=action((s.pin?'◆ ':'★ ')+s.name,()=>{dialog.close();restore(s)})
     const sub=document.createElement('small')
     sub.textContent=date(point)+' · '+(point.p.city?'Prypjat':point.p.house!=null?'Gebäude':point.p.site?'Gelände':'Kraftwerk')+' · Öffnen'
     go.append(sub);row.append(go)
     if(point.p.city&&street())row.append(action('Ziel',()=>{dialog.close();route({...point.p,name:s.name})}))
     const remove=action('×',()=>{
       const index=book.saved.indexOf(s)
       if(index<0)return
       book.saved.splice(index,1);book.save();list()
       message('Ort entfernt. ')
       status.append(action('Rückgängig',()=>{book.saved.splice(index,0,s);book.save();list();message('Wiederhergestellt')}))
     })
     remove.setAttribute('aria-label',s.name+' entfernen')
     row.append(remove);$('spotList').append(row)
   }
   $('autoSave').checked=book.auto
   $('resumeSpot').disabled=!book.last
   $('forgetSpot').disabled=!book.last
   $('resumeSpot').textContent=book.last?'Laden · '+book.last.name:'Kein Spielstand'
 }
 function open(pin){
   leave()
   spot=pin||current()
   $('copySpot').disabled=$('addSpot').disabled=!decodeSpot(spot.value)
   input.value=spot.name
   $('journalPlace').textContent=spot.name
   $('journalDate').textContent=date(decodeSpot(spot.value))+'   /   '+book.visited.size+' von '+houses.length+' Gebäuden besucht'
   $('shareURL').hidden=true
   $('saveNow').disabled=!!pin
   $('addSpot').textContent=pin?'Pin speichern':'☆ Merken'
   list();message('')
   dialog.showModal()
   dialog.scrollTop=0
   if(pin)input.select()
 }
 $('saveSpot').onsubmit=e=>{
   e.preventDefault()
   if(!book.add(input.value,spot.value,!!spot.pin))return message('Liste voll. Entferne zuerst einen Ort.')
   list();message(spot.pin?'Markierung auf dem Stadtplan gespeichert.':'Favorit gespeichert.')
 }
 $('copySpot').onclick=async()=>{
   const text=spotLink(spot.value,location.href)
   try{await navigator.clipboard.writeText(text);status.textContent='Link kopiert.'}
   catch{const share=$('shareURL');share.value=text;share.hidden=false;share.select();status.textContent='Link zum Kopieren markiert.'}
 }
 $('saveNow').onclick=()=>{message(save(true)?'Spielstand gespeichert.':'Bitte erst auf festem Boden oder im freien Flug speichern.');list()}
 $('resumeSpot').onclick=()=>{dialog.close();restore(book.last)}
 $('forgetSpot').onclick=()=>{book.auto=false;book.last=null;book.doors.clear();book.save();list();message('Spielstand gelöscht. Automatisches Speichern aus.')}
 $('autoSave').onchange=e=>{book.auto=e.target.checked;book.save();message(book.auto?'Automatisches Speichern an.':'Automatisches Speichern aus.')}
 $('clearSearch').onclick=()=>{clearSearchHistory();status.textContent='Suchverlauf gelöscht.'}
 $('clearVisits').onclick=()=>{book.visited.clear();book.tourVisits.clear();book.save();$('journalDate').textContent=date(decodeSpot(spot.value))+'   /   0 von '+houses.length+' Gebäuden besucht';message('Besuche gelöscht.')}
 $('closeJournal').onclick=()=>dialog.close()
 $('openJournal').onclick=()=>open()
 function wide(){
   try{
     const task=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
     return task.catch(()=>{status.textContent='Vollbild ist nicht verfügbar.'})
   }catch{status.textContent='Vollbild ist nicht verfügbar.'}
 }
 $('wide').disabled=!document.fullscreenEnabled
 $('wide').onclick=wide
 document.addEventListener('fullscreenchange',()=>{$('wide').textContent=document.fullscreenElement?'Vollbild beenden':'Vollbild'})
 function controls(focus){
   const inverse=Object.fromEntries([...map].map(([key,value])=>[value,key]))
   $('rebind').replaceChildren(...Object.entries(bindings).map(([code,label])=>{
     const button=action(label,()=>{changing=code;controls(code)})
     button.setAttribute('aria-pressed',changing===code)
     const key=document.createElement('strong')
     key.textContent=changing===code?'…':keyName(inverse[code])
     button.append(key)
     return button
   }))
   if(focus)$('rebind').children[Object.keys(bindings).indexOf(focus)].focus()
   labels()
 }
 function labels(){
   const inverse=Object.fromEntries([...map].map(([key,value])=>[value,key]))
   for(const kbd of document.querySelectorAll('#buttons kbd,#use kbd,#guide kbd')){
     const code=kbd.dataset.original||'Key'+kbd.textContent
     if(!Object.hasOwn(bindings,code))continue
     kbd.dataset.original=code;kbd.textContent=keyName(inverse[code])
   }
 }
 function commit(){
   const focus=changing
   changing=null
   book.bindings=Object.fromEntries([...map].map(([code,action])=>[action,code]))
   book.save();controls(focus)
 }
 $('resetKeys').onclick=()=>{map=keyMap();commit()}
 dialog.onclose=()=>{changing=null;controls()}
 dialog.onkeydown=e=>{
   if(!dialog.open)return
   if(changing){
     e.preventDefault()
     if(e.code==='Escape'||assign(map,changing,e.code))commit()
     else status.textContent='Wähle eine Taste aus der Liste.'
   }else if(e.code==='Digit9'&&e.target.tagName!=='INPUT'&&!e.repeat)dialog.close()
   e.stopPropagation()
 }
 controls()
 return {open,wide,labels,active:()=>dialog.open,code:key=>map.get(key)??(Object.hasOwn(bindings,key)?null:key)}
}
