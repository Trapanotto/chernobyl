import {ticketAt,projectionAction} from './energetik.js'
import {wardAction,atDutyDesk} from './hospital.js'
import {mosaicAction,benchAction} from './azure.js'
import {facesKey,diningAction,facesRiverPrint} from './polissya.js'
import {instrumentViews} from './arrivals.js'
import {controlY,shift} from './levels.js'
import {blocks,places} from './prypjat.js'
import {featured,roomAt,study} from './town-plans.js'

// A motif describes a location, leaving the choice of angle to the visitor.
export const stops=[
 ['galerie','Reaktorhalle','Rahme den runden Hallenboden zwischen Geländer und Kran ein.'],
 ['zentrum','Zentralplatz','Nutze die Gebäudekanten als Fixpunkte und vergleiche den Bewuchs.'],
 ['polissja','Hotel Polissja','Suche im Foyer eine Symmetrie zwischen Leuchten und Rezeption.',2,'foyer'],
 ['energetik','Kulturpalast','Folge dem Mittelgang bis die Vorhangfalten das Bild bestimmen.',1,'cinema'],
 ['prypjat','Riesenrad','Halte die Gondeln über den Baumkronen fest.'],
 ['schwimmbad','Lasurnyj','Stelle den Sprungturm dem Spiegelbild im Wasser gegenüber.',0,'pool'],
 ['schule','Klassenzimmer','Suche zwischen den Tischreihen nach der letzten Tafelanschrift.',7,'class'],
 ['wohnung','Wohnzimmer','Fange die Aussicht und einen Teil des Wohnzimmers gemeinsam ein.',3,'flat'],
 ['cafe','Café Prypjat','Richte den Blick auf die farbigen Fenster und die Tischreihen.',5,'cafe'],
 ['busbahnhof','Busbahnhof','Vergleiche den Vorplatz an der Haltestelle mit und ohne Busse.'],
 ['leitwarte','Leitwarte 4','Vergleiche die Telefone und Schichtunterlagen vor der Instrumentenwand.'],
 ['hotelzimmer','Hotelzimmer','Rahme beide Betten ein und achte auf Gepäck und Nachttische.',2,'hotel'],
 ['station','Station 126','Vergleiche Bettgestelle, Kurvenblätter und Nachttische am Fenster.',6,'ward'],
 ['roentgen','Röntgenraum','Halte den Gelenkarm vor dem Leuchtkasten an der Stirnwand fest.',6,'xray'],
 ['lehrbecken','Lehrbecken','Suche die Möwen über den Wellen im Fliesenbild.',0,'learner'],
 ['schreiber','Kurvenschreiber','Vergleiche die sechs Papierstreifen mit den leeren Ausschnitten der oberen Reihe.'],
 ['flussbild','Flussbild','Achte auf die helle Spur an der Tapete, wo das gerahmte Bild hing.'],
 ['schlagzeug','Schlagzeug','Halte die Trommeln und den Mittelgang aus der Bühnenperspektive fest.'],
 ['behandlung','OP-Tisch','Vergleiche die Lichtfelder über dem Tisch und den Wagen daneben.',6,'surgery'],
 ['trainertisch','Trainertisch','Rahme die Stoppuhr und den Papierbogen unter der Trainingsuhr ein.'],
 ['schichtbuch','Schichtbuch','Halte den roten Lesefaden und den Stift am Mittelpult fest.'],
 ['samowar','Teewagen','Vergleiche das Teeservice am Fenster mit dem leeren Wagen.'],
 ['filmtisch','Filmtisch','Rahme die beiden Spulen mit dem Filmstreifen über dem Lichtfeld ein.'],
 ['dienstzimmer','Rufanzeige','Suche die sechste Lampe zwischen Stationsbuch und Wählscheibentelefon.'],
 ['sporttasche','Sporttasche','Zeige die Schwimmbrille auf dem Handtuch und den Spindschlüssel daneben.'],
 ['wandtelefon','Wandtelefon','Vergleiche die Wählscheibe mit der leeren Halterung neben dem Regal.'],
 ['zimmerschluessel','Schlüssel 414','Rahme den Schlüsselanhänger und die Glocke auf dem Tresen ein.'],
 ['eintritt-2','Eintrittskarte','Suche die Karte für Reihe 8 in der Schale am mittleren Schalter.'],
 ['ruftaster-1','Ruftaster','Vergleiche den roten Knopf in Zimmer 106 mit dem verbliebenen Sockel.'],
 ['abendsonne','Abendsonne','Suche die rotgoldene Sonne über den Wellen im Fliesenbild.']
].map(([slug,name,hint,building,room])=>({slug,name,hint,building,room}))

export const photoSites=new Map([
 ['Block 4',['galerie','leitwarte','schreiber','schichtbuch','wandtelefon']],
 ['Hotel Polissja',['polissja','hotelzimmer','flussbild','samowar','zimmerschluessel']],
 ['Energetik',['energetik','schlagzeug','filmtisch','eintritt-2']],
 ['Krankenhaus 126',['station','roentgen','behandlung','dienstzimmer','ruftaster-1']],
 ['Lasurnyj',['schwimmbad','lehrbecken','trainertisch','sporttasche','abendsonne']],
 ['Stadt Prypjat',['zentrum','prypjat','schule','wohnung','cafe','busbahnhof']]
])
const bySlug=new Map(stops.map(item=>[item.slug,item]))
export function motif(p){
 if(p.house!=null){
   const b=blocks[p.house],room=roomAt(study(b,p.floor),p)
   if(b.id===featured[2]&&room?.k==='foyer'&&facesKey(p,room))return bySlug.get('zimmerschluessel')
   if(b.id===featured[1]&&room?.k==='tickets'&&ticketAt(p,room)?.id==='eintritt-2')return bySlug.get('eintritt-2')
   if(b.id===featured[6]&&p.floor===1&&room?.k==='ward'&&wardAction(p,room)==='toDuty')return bySlug.get('ruftaster-1')
   if(b.id===featured[0]&&room?.k==='learner'&&mosaicAction(p,room)==='toLearner')return bySlug.get('abendsonne')
   if(b.id===featured[2]&&room?.k==='cafe'&&diningAction(p,room)==='toDining')return bySlug.get('samowar')
   if(b.id===featured[1]&&room?.k==='projection'&&projectionAction(p,room)==='toProjector')return bySlug.get('filmtisch')
   if(b.id===featured[6]&&p.floor>0&&room?.k==='duty'&&atDutyDesk(p,room))return bySlug.get('dienstzimmer')
   if(b.id===featured[0]&&!p.floor&&room?.k==='pool'&&benchAction(p,room)==='toRing')return bySlug.get('sporttasche')
   if(b.id===featured[2]&&p.floor===4&&room?.guest===14&&facesRiverPrint(p,room))return bySlug.get('flussbild')
   if(b.id===featured[1]&&p.seated?.instrument==='schlagzeug')return bySlug.get('schlagzeug')
   if(b.id===featured[0]&&room?.k==='pool'&&!p.floor&&p.pitch<=-.3&&Math.sin(p.yaw)<-.4&&
      p.x-room.l<2.4&&Math.abs(p.z-room.z-room.d*.202)<1.1)return bySlug.get('trainertisch')
   return stops.find(a=>featured[a.building]===b.id&&a.room===room?.k)
 }
 if(p.city){
   for(const [i,slug] of [[0,'zentrum'],[1,'prypjat'],[10,'busbahnhof']]){
     if(Math.hypot(places[i].x-p.x,places[i].z-p.z)<36)return bySlug.get(slug)
   }
 }else if(!p.site&&p.plan==null){
   const phone=instrumentViews.wandtelefon
   if(Math.abs(p.y-controlY)<1.3&&Math.abs(p.pitch-phone.pitch)<.32&&Math.hypot(p.x-phone.x,p.z-phone.z)<.52&&Math.cos(p.yaw-phone.yaw)>.86)return bySlug.get('wandtelefon')
   const book=instrumentViews.schichtbuch
   if(Math.abs(p.y-controlY)<1.3&&p.pitch<-.5&&Math.hypot(p.x-book.x,p.z-book.z)<.52&&Math.cos(p.yaw-book.yaw)>.86)return bySlug.get('schichtbuch')
   const recorder=instrumentViews.schreiber
   if(Math.abs(p.y-controlY)<1.5&&Math.hypot(p.x-recorder.x,p.z-recorder.z)<.87&&Math.cos(p.yaw-recorder.yaw)>.89)return bySlug.get('schreiber')
   if(Math.abs(p.y-controlY)<1.5&&p.x>3&&p.x<21&&p.z>=shift+23&&p.z<shift+39)return bySlug.get('leitwarte')
   if(p.y>5.95&&p.z>12&&p.z<22.86)return bySlug.get('galerie')
 }
}
export function nextStop(current,entries){
 for(let i=1;i<=stops.length;i++){
   const item=stops[(stops.indexOf(current)+i)%stops.length]
   if(!entries.has(item.slug))return item
 }
}
// Fit mixed portrait and landscape captures without cropping either time period.
export function albumLayout(images){
 const columns=Math.min(3,images.length),gap=16,margin=24
 const width=Math.max(640,columns*336+2*margin-gap)
 const cells=[]
 let y=94
 for(let i=0;i<images.length;i+=columns){
   const row=images.slice(i,i+columns)
   const heights=row.map(img=>Math.min(600,Math.round(320*img.height/img.width)))
   const height=Math.max(...heights)
   const start=(width-row.length*336+gap)/2
   row.forEach((img,j)=>{
     const h=heights[j],w=Math.max(1,Math.min(320,Math.round(h*img.width/img.height)))
     cells.push({x:start+336*j,y,width:w,height:h,rowHeight:height})
   })
   y+=height+58
 }
 return {width,height:y+48,cells}
}
function siteStops(place){
 const group=photoSites.get(place)
 return group?stops.filter(item=>group.includes(item.slug)):stops
}
async function albumPicture(saved,place){
 const collection=siteStops(place)
 const items=collection.filter(item=>saved.has(item.slug))
 const images=await Promise.all(items.map(async item=>{
   const image=new Image()
   image.src=saved.get(item.slug)
   await image.decode()
   return image
 }))
 const {width,height,cells}=albumLayout(images)
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#0b1619';ctx.fillRect(0,0,width,height)
 ctx.fillStyle='#efc585';ctx.font='bold 26px sans-serif'
 ctx.fillText('TSCHERNOBYL   /   '+(place||'Fototour').toUpperCase(),24,42,width-48)
 ctx.fillStyle='#bed1d0';ctx.font='16px sans-serif'
 ctx.fillText('Zeitvergleich   ·   25. April 1986 und 2019',24,70)
 ctx.textAlign='right'
 ctx.fillText(items.length+' / '+collection.length+' Motive',width-24,70)
 ctx.textAlign='left'
 cells.forEach(({x,y,width:w,height:h,rowHeight},i)=>{
   ctx.fillStyle='#1b2d30';ctx.fillRect(x,y,320,rowHeight+42)
   ctx.drawImage(images[i],x+(320-w)/2,y+(rowHeight-h)/2,w,h)
   ctx.fillStyle='#efc585';ctx.font='bold 16px monospace'
   ctx.fillText(String(stops.indexOf(items[i])+1).padStart(2,'0'),x+12,y+rowHeight+27)
   ctx.fillStyle='#f1f4ee';ctx.font='bold 17px sans-serif'
   ctx.fillText(items[i].name,x+46,y+rowHeight+27,261)
 })
 ctx.fillStyle='#bed1d0';ctx.font='14px sans-serif'
 ctx.fillText('3D-Modell   ·   © OpenStreetMap-Mitwirkende   ·   osm.org/copyright',24,height-22)
 return canvas
}
// Express a clipped, translated canvas in source pixels, including after rotation.
export function detailCrop(image,frame,w,h){
 const sw=Math.min(w,w*frame.width/image.width),sh=Math.min(h,h*frame.height/image.height)
 const x=Math.max(0,Math.min(w-sw,w*(frame.left-image.left)/image.width))
 const y=Math.max(0,Math.min(h-sh,h*(frame.top-image.top)/image.height))
 return [x,y,sw,sh]
}

export function createComparison(dialog,shoot,go){
 const saved=new Map(),prefix='block04.motiv.'
 for(const {slug} of stops){
  try{
   const value=localStorage.getItem(prefix+slug)
   if(value?.startsWith('data:image/jpeg;base64,'))saved.set(slug,value)
  }catch{}
 }
 dialog.innerHTML=`<div id="pair">
   <div class="epoch late"><canvas id="lateView"></canvas></div>
   <div class="epoch early"><canvas id="earlyView"></canvas></div>
   <div id="seam"><span>‹  ›</span></div>
   <input type="range" id="curtain" min="0" max="100" value="50" aria-label="Anteil des Bildes von 1986">
   <div class="year left">25. APR 1986</div><div class="year right">2019</div>
 </div>
 <div class="plate"><div><b>ZEITVERGLEICH &nbsp; / &nbsp; 33 JAHRE</b><strong id="caption"></strong></div><div class="pairActions"><button id="pairFocus" aria-controls="pairPresets" aria-expanded="false">Freie Sicht</button><button id="leavePair" aria-label="Zeitvergleich schließen">Zurück <kbd>Esc</kbd></button></div></div>
 <div id="pairPresets" role="group" aria-label="Zeitansicht" hidden>
  <div id="zoomTools" hidden><select id="zoomScale" aria-label="Vergrößerung beider Ausschnitte">
    <option value="1.5">1,5×</option><option value="2" selected>2×</option><option value="3">3×</option><option value="4">4×</option>
   </select><button id="zoomCenter" title="Zur Bildmitte (Pos1)">Zentrieren</button><button id="exportZoom" title="Beide Ausschnitte als JPEG speichern">Ausschnitt ↓</button></div>
  <button data-split="100">1986</button><button data-split="50">Geteilt</button><button data-split="0">2019</button>
  <button id="pairZoom" aria-pressed="false" title="Gleichen Ausschnitt in beiden Jahren vergrößern">Lupe</button>
  <button id="pairPlay" title="Automatischer Zeitvergleich">Abspielen</button>
 </div>
 <div class="film">
   <div class="captionRow"><div><button id="motif" aria-haspopup="dialog" title="Alle Fotomotive anzeigen"></button> <button id="browsePhotos" hidden>Fotos ansehen</button><div id="hint"></div></div>
    <div class="photoButtons">
     <button id="exportPair" title="Vergleich als JPEG herunterladen">Bild speichern ↓</button>
     <button id="exportAlbum" title="Alle gespeicherten Motive als JPEG herunterladen" hidden>Album ↓</button>
     <button id="saveMotif"></button>
     <button id="nextPicture"></button>
    </div>
   </div>
   <div id="contactSheet"></div>
   <div class="photoFoot"><span id="photoStatus" role="status"></span><span>Modellansichten · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap-Mitwirkende</a></span></div>
 </div>
 <dialog id="motifPicker" aria-label="Motivübersicht">
   <div class="pickerBar"><select id="motifSite" aria-label="Fotomotive nach Ort filtern"></select><button id="closePicker" aria-label="Übersicht schließen">×</button></div>
   <div class="motifFilters"><button id="allMotifs">Alle</button><button id="missingMotifs">Noch offen</button></div>
   <div id="motifGrid" role="group" aria-label="Motive mit Pfeiltasten, Pos1 oder Ende auswählen"></div>
   <div id="placeActions" hidden>
    <button id="browsePlace">Ansehen</button>
    <button id="exportPlace"></button>
   </div>
   <span id="placeError" role="status" hidden></span>
 </dialog>
 <dialog id="gallery" aria-labelledby="photoTitle">
   <strong id="photoTitle" aria-live="polite"></strong>
   <img id="savedPhoto" alt="">
   <div><button id="prevPhoto" aria-label="Vorheriges Foto">←</button>
   <button id="closeGallery" aria-label="Zurück zum Zeitvergleich">Zurück</button>
   <button id="visitPhoto" title="Zum Ausgangspunkt des Motivs">Zum Ort</button>
   <button id="nextPhoto" aria-label="Nächstes Foto">→</button></div>
 </dialog>
 <div id="develop"><div>Vergleich wird vorbereitet …<button id="cancelPair">Abbrechen</button></div></div>`
 const $=selector=>dialog.querySelector(selector)
 const left=$('#earlyView'),right=$('#lateView'),slider=$('#curtain'),label=$('#caption'),log=$('#photoStatus')
 let current,next,busy=false,local=true,pending=null
 // A date belongs entirely on its own side, including after device rotation.
 const earlyDate=$('.year.left'),lateDate=$('.year.right'),pair=$('#pair')
 let earlyLimit=17,lateLimit=87
 function dateVisibility(){
   earlyDate.style.visibility=+slider.value<earlyLimit?'hidden':'visible'
   lateDate.style.visibility=+slider.value>lateLimit?'hidden':'visible'
 }
 function measureDates(){
   const width=pair.clientWidth
   if(!width)return
   earlyLimit=100*(earlyDate.offsetLeft+earlyDate.offsetWidth+4)/width
   lateLimit=100*(lateDate.offsetLeft-4)/width
   dateVisibility()
 }
 new ResizeObserver(measureDates).observe(pair)
 function slide(){
   $('#pair').classList.toggle('single',slider.value==='0'||slider.value==='100')
   for(const button of choices)button.setAttribute('aria-pressed',String(button.dataset.split===slider.value))
   $('#pair').style.setProperty('--split',slider.value+'%')
   dateVisibility()
   slider.setAttribute('aria-valuetext',slider.value+' % von 1986')
 }
 const presets=$('#pairPresets'),focusButton=$('#pairFocus')
 const choices=presets.querySelectorAll('[data-split]'),play=$('#pairPlay')
 const loupe=$('#pairZoom')
 const zoomScale=$('#zoomScale')
 let drag=null,offsetX=0,offsetY=0,scaleX=1,scaleY=1
 function pan(x,y,relative=false){
   // Keep the captured aspect ratio when the phone rotates after shooting.
   const box=left.parentElement
   if(!box.clientWidth||!box.clientHeight)return
   const scale=Number(zoomScale.value)*Math.max(pair.clientWidth/left.width,pair.clientHeight/left.height)
   const sx=scale*left.width/box.clientWidth,sy=scale*left.height/box.clientHeight
   if(relative){x*=sx/scaleX;y*=sy/scaleY}
   scaleX=sx;scaleY=sy
   pair.style.setProperty('--enlarge', 'scale('+sx+','+sy+')')
   const maxX=(sx-1)/2,maxY=(sy-1)/2
   offsetX=Math.max(-maxX,Math.min(maxX,x))
   offsetY=Math.max(-maxY,Math.min(maxY,y))
   pair.style.setProperty('--panX',offsetX*100+'%')
   pair.style.setProperty('--panY',offsetY*100+'%')
 }
 function magnify(enabled){
   drag=null
   pair.classList.toggle('magnified',enabled)
   $('#zoomTools').hidden=!enabled
   slider.hidden=enabled
   for(const button of choices)button.setAttribute('aria-pressed',String(!enabled&&slider.value===button.dataset.split))
   loupe.setAttribute('aria-pressed',String(enabled))
   if(enabled){
     pause()
     zoomScale.value="2"
     pan(0,0)
     pair.tabIndex=0
     pair.setAttribute('aria-label','Beide Ausschnitte mit Pfeiltasten oder durch Ziehen verschieben')
     pair.focus({preventScroll:true})
   }else{
     pair.removeAttribute('tabindex')
     pair.removeAttribute('aria-label')
   }
 }
 // Track the same point in the original image, even when the panels rotate.
 function reframe(){
   if(!slider.hidden)return
   pan(offsetX,offsetY,true)
 }
 new ResizeObserver(reframe).observe(pair)
 zoomScale.onchange=()=>{
   reframe()
   pair.focus({preventScroll:true})
 }
 $('#zoomCenter').onclick=()=>{
   pan(0,0)
   pair.focus({preventScroll:true})
 }
 loupe.onclick=()=>magnify(!slider.hidden)
 pair.onpointerdown=e=>{
   if(!slider.hidden||!e.isPrimary||e.button!==0)return
   pair.setPointerCapture(e.pointerId)
   drag={x:e.clientX,y:e.clientY,id:e.pointerId}
 }
 pair.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return
   const box=left.parentElement
   pan(offsetX+(e.clientX-drag.x)/box.clientWidth,offsetY+(e.clientY-drag.y)/box.clientHeight)
   drag.x=e.clientX;drag.y=e.clientY
 }
 pair.onlostpointercapture=()=>{drag=null}
 pair.onkeydown=e=>{
   if(!slider.hidden)return
   if(e.key==='Home'){e.preventDefault();pan(0,0);return}
   if(!e.key.startsWith('Arrow'))return
   e.preventDefault()
   pan(offsetX+(e.key==='ArrowLeft'?1:e.key==='ArrowRight'?-1:0)*.05,offsetY+(e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0)*.05)
 }
 let sweep=null,phase=0,direction=1
 function pause(){
   if(sweep!==null)cancelAnimationFrame(sweep)
   sweep=null
   play.textContent='Abspielen'
 }
 function animate(previous,now){
   if(!dialog.open||document.hidden||presets.hidden)return pause()
   // Six seconds per crossing, with a short hold at each end.
   phase+=Math.min(100,now-previous)*direction
   if(phase>=6800)direction=-1
   if(phase<=-800)direction=1
   const progress=Math.max(0,Math.min(1,phase/6000))
   const split=50-50*Math.cos(Math.PI*progress)
   const rounded=progress===0?0:progress===1?100:Math.min(99,Math.max(1,Math.round(split)))
   if(+slider.value!==rounded){
     slider.value=String(rounded)
     slide()
   }
   if(progress>0&&progress<1)pair.style.setProperty('--split',split+'%')
   sweep=requestAnimationFrame(time=>animate(now,time))
 }
 play.onclick=()=>{
   magnify(false)
   if(sweep!==null)return pause()
   phase=Math.acos(1-Number(slider.value)/50)*6000/Math.PI
   if(phase===6000)direction=-1
   else if(!phase)direction=1
   play.textContent='Pause'
   sweep=requestAnimationFrame(time=>animate(time,time))
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&sweep!==null)pause()})
 function setFocusMode(enabled){
   magnify(false)
   pause()
   presets.hidden=!enabled
   $('.film').hidden=enabled
   focusButton.textContent=enabled?'Fototour':'Freie Sicht'
   focusButton.setAttribute('aria-expanded',String(enabled))
   dialog.classList.toggle('focusedPair',enabled)
 }
 focusButton.onclick=()=>setFocusMode(presets.hidden)
 for(const button of choices)button.onclick=()=>{
   magnify(false)
   pause()
   slider.value=button.dataset.split
   slide()
 }
 slider.onpointerdown=pause
 slider.oninput=()=>{pause();slide()}
 function close(){
   pause()
   if(pending!==null)cancelAnimationFrame(pending)
   pending=null
   busy=false
   dialog.classList.remove('busy')
   gallery.close()
   picker.close()
   dialog.close()
 }
 $('#cancelPair').onclick=close
 dialog.oncancel=e=>{e.preventDefault();close()}
 $('#leavePair').onclick=close
 function travel(to){
   if(!busy){close();go(to)}
 }
 function refresh(){
   next=nextStop(current,saved)
   $('#browsePhotos').hidden=$('#exportAlbum').hidden=!saved.size
   $('#motif').textContent='Motive '+saved.size+' / '+stops.length+' ▾'
   $('#hint').textContent=current?current.name+' · '+current.hint:'Wähle einen Ort unten. Mit X hältst du deinen eigenen Blickwinkel fest.'
   $('#saveMotif').hidden=!current
   $('#saveMotif').textContent=saved.has(current?.slug)?'Motiv ersetzen':'Ins Album +'
   $('#nextPicture').hidden=!next||next===current
   $('#nextPicture').textContent=next?'Weiter · '+next.name+' →':''
   $('#contactSheet').replaceChildren(...stops.map(motifCard))
 }
 function motifCard(item,i){
     const btn=document.createElement('button'),img=saved.get(item.slug)
     btn.textContent=item.name
     btn.title=item.hint
     const tag=document.createElement('span')
     tag.textContent=img?'✓':String(i+1).padStart(2,'0')
     btn.prepend(tag)
     btn.setAttribute('aria-current',String(item===current))
     if(img){btn.style.backgroundImage='linear-gradient(0deg,#040709e0,transparent 100%),url('+img+')';btn.className='recorded'}
     btn.onclick=()=>travel(item)
     return btn
 }
 const picker=$('#motifPicker'),all=$('#allMotifs'),missing=$('#missingMotifs')
 const site=$('#motifSite'),exportPlace=$('#exportPlace'),placeError=$('#placeError')
 const grid=$('#motifGrid')
 grid.onkeydown=e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
   const buttons=Array.from(grid.children),i=buttons.indexOf(e.target)
   if(i<0)return
   // Follow the actual columns after rotation, including partial last rows.
   const columns=buttons.filter(b=>b.offsetTop===buttons[0].offsetTop).length
   const last=buttons.length-1
   let target=i
   switch(e.key){
    case 'Home':target=0;break
    case 'End':target=last;break
    case 'ArrowLeft':target=Math.max(0,i-1);break
    case 'ArrowRight':target=Math.min(last,i+1);break
    case 'ArrowUp':if(i>=columns)target=i-columns;break
    case 'ArrowDown':if((Math.floor(i/columns)+1)*columns<=last)target=Math.min(last,i+columns);break
    default:return
   }
   e.preventDefault()
   buttons[target].focus({preventScroll:true})
   buttons[target].scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function listMotifs(onlyMissing){
   const items=siteStops(site.value)
   const open=items.filter(item=>!saved.has(item.slug))
   const count=items.length-open.length
   placeError.hidden=true
   $('#placeActions').hidden=!site.value||!count
   exportPlace.textContent='Ortsalbum ↓ · '+count+(count===1?' Foto':' Fotos')
   all.textContent='Alle · '+items.length
   missing.textContent='Noch offen · '+open.length
   missing.disabled=!open.length
   onlyMissing=onlyMissing&&open.length>0
   all.setAttribute('aria-pressed',String(!onlyMissing))
   missing.setAttribute('aria-pressed',String(onlyMissing))
   grid.replaceChildren(...(onlyMissing?open:items).map(item=>{
     const button=motifCard(item,stops.indexOf(item))
     const [place]=[...photoSites].find(([,ids])=>ids.includes(item.slug))
     button.dataset.place=place
     button.setAttribute('aria-label',item.name+' · '+place+(saved.has(item.slug)?' · gespeichert':''))
     return button
   }))
   grid.scrollTop=0
 }
 $('#motif').onclick=()=>{
   if(busy)return
   site.replaceChildren(new Option('Alle Orte · '+saved.size+'/'+stops.length,''),
     ...[...photoSites].map(([name,ids])=>new Option(name+' · '+ids.filter(id=>saved.has(id)).length+'/'+ids.length,name)))
   listMotifs(false)
   picker.showModal()
 }
 site.onchange=()=>listMotifs(missing.getAttribute('aria-pressed')==='true')
 all.onclick=()=>listMotifs(false)
 missing.onclick=()=>listMotifs(true)
 $('#closePicker').onclick=()=>picker.close()
 const gallery=$('#gallery')
 let photos=[],photoIndex=0
 function showPhoto(step){
   photoIndex=(photoIndex+step+photos.length)%photos.length
   const item=photos[photoIndex]
   $('#savedPhoto').src=saved.get(item.slug)
   $('#savedPhoto').alt=item.name
   $('#photoTitle').textContent=(photoIndex+1)+' / '+photos.length+'  ·  '+item.name
 }
 $('#browsePhotos').onclick=()=>showGallery('')
 $('#browsePlace').onclick=()=>showGallery(site.value)
 function showGallery(place){
   photos=siteStops(place).filter(item=>saved.has(item.slug))
   if(busy||!photos.length)return
   $('#closeGallery').setAttribute('aria-label',place?'Zurück zur Motivübersicht':'Zurück zum Zeitvergleich')
   photoIndex=Math.max(0,photos.indexOf(current))
   $('#prevPhoto').disabled=$('#nextPhoto').disabled=photos.length===1
   showPhoto(0)
   gallery.showModal()
 }
 $('#prevPhoto').onclick=()=>showPhoto(-1)
 $('#nextPhoto').onclick=()=>showPhoto(1)
 $('#closeGallery').onclick=()=>gallery.close()
 $('#visitPhoto').onclick=()=>travel(photos[photoIndex])
 const preview=$('#savedPhoto')
 let start=null
 preview.draggable=false
 preview.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   preview.setPointerCapture(e.pointerId)
   start={x:e.clientX,y:e.clientY,id:e.pointerId}
 }
 preview.onpointercancel=()=>{start=null}
 preview.onpointerup=e=>{
   if(start?.id!==e.pointerId)return
   const dx=e.clientX-start.x,dy=e.clientY-start.y
   start=null
   if(Math.abs(dx)>Math.max(40,Math.abs(dy)*1.5))showPhoto(dx<0?1:-1)
 }
 gallery.onkeydown=e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
     e.preventDefault()
     showPhoto(e.key==='ArrowLeft'?-1:1)
   }
 }
 $('#exportZoom').onclick=()=>{
   if(busy||!slider.hidden)return
   const frame=left.parentElement.getBoundingClientRect()
   const crop=detailCrop(left.getBoundingClientRect(),frame,left.width,left.height)
   const stacked=pair.clientHeight>=pair.clientWidth
   const width=stacked?960:1600,w=stacked?width:width/2
   const h=Math.round(w*frame.height/frame.width)
   const picture=document.createElement('canvas')
   const bar=stacked?92:72
   picture.width=width
   picture.height=h*(stacked?2:1)+bar
   const ctx=picture.getContext('2d')
   ctx.fillStyle='#10191b'
   ctx.fillRect(0,0,width,picture.height)
   for(const [i,image] of [left,right].entries()){
     const x=stacked?0:i*w,y=stacked?i*h:0
     ctx.drawImage(image,...crop,x,y,w,h)
     ctx.fillStyle='#10191bdb'
     ctx.fillRect(x+14,y+14,166,44)
     ctx.fillStyle='#f1d5a2'
     ctx.font='bold 24px sans-serif'
     ctx.fillText(i?'2019':'25.04.1986',x+28,y+45)
   }
   ctx.fillStyle='#f1d5a2'
   if(stacked)ctx.fillRect(0,h-1,width,2)
   else ctx.fillRect(w-1,0,2,h)
   ctx.fillText(label.textContent,22,picture.height-(stacked?53:26),stacked?width-44:width*.56)
   ctx.font='18px sans-serif'
   ctx.fillStyle='#c3d1d2'
   ctx.fillText('3D-Modell  ·  © OpenStreetMap-Mitwirkende  ·  osm.org/copyright',stacked?22:width*.59,picture.height-(stacked?20:26),width*.65)
   download(picture,'Tschernobyl-'+(current?.slug||'Vergleich')+'-Detail.jpg')
 }
 function compose(width,download){
   const picture=document.createElement('canvas')
   const height=Math.round(width*left.height/left.width),bar=download?Math.round(width*.047):0
   picture.width=width;picture.height=height+bar
   const ctx=picture.getContext('2d'),split=Math.round(width*slider.value/100)
   ctx.drawImage(right,0,0,width,height)
   ctx.save();ctx.beginPath();ctx.rect(0,0,split,height);ctx.clip()
   ctx.drawImage(left,0,0,width,height);ctx.restore()
   ctx.fillStyle='#eed8aa'
   if(split>0&&split<width)ctx.fillRect(split,0,Math.max(1,width/1100),height)
   if(download){
     ctx.fillStyle='#10191b';ctx.fillRect(0,height,width,bar)
     ctx.fillStyle='#f1d5a2';ctx.font='bold '+width*.014+'px Segoe UI, sans-serif'
     const dates=split===0?'2019':split===width?'25.04.1986':'25.04.1986   /   2019'
     ctx.fillText(dates+'     '+label.textContent,width*.015,height+bar*.62,width*.59)
     ctx.textAlign='right';ctx.font=width*.011+'px Segoe UI, sans-serif';ctx.fillStyle='#c3d1d2'
     ctx.fillText('3D-Modell  ·  © OpenStreetMap-Mitwirkende  ·  osm.org/copyright',width*.985,height+bar*.62,width*.36)
   }
   return picture
 }
 $('#saveMotif').onclick=()=>{
   if(busy||!current)return
   const image=compose(320,false).toDataURL('image/jpeg',.85)
   saved.set(current.slug,image)
   try{localStorage.setItem(prefix+current.slug,image)}catch{local=false}
   refresh()
   log.textContent=(saved.size===stops.length?'Fototour vollständig. ':'')+(local?'Motiv im Browser gespeichert.':'Motiv für diese Sitzung gespeichert.')
 }
 $('#nextPicture').onclick=()=>travel(next)
 $('#exportPair').onclick=()=>{
   if(!busy)download(compose(left.width,true),'Tschernobyl-'+(current?.slug||'Vergleich')+'.jpg')
 }
 $('#exportAlbum').onclick=()=>exportPhotos($('#exportAlbum'),'')
 exportPlace.onclick=()=>exportPhotos(exportPlace,site.value)
 async function exportPhotos(button,place){
   if(busy||!saved.size||button.disabled)return
   button.disabled=true
   const name=(place||'Fototour').replaceAll(' ','-')
   const fail=()=>{
     const message=place&&picker.open?placeError:log
     message.hidden=false
     message.textContent='Das Album konnte nicht erstellt werden. Prüfe die gespeicherten Motive.'
   }
   try{download(await albumPicture(saved,place),'Tschernobyl-'+name+'.jpg',fail)}
   catch{fail()}
   finally{button.disabled=false}
 }
 function download(picture,name,fail){
   picture.toBlob(blob=>{
     if(!blob){if(fail)return fail();log.textContent='Bild konnte nicht gespeichert werden.';return}
     const a=document.createElement('a')
     a.href=URL.createObjectURL(blob);a.download=name;a.click()
     setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   },'image/jpeg',.96)
 }
 return {
  close,
  open(p,title){
   current=motif(p)
   setFocusMode(false)
   slider.value='50';slide()
   label.textContent=title
   log.textContent='Trennlinie ziehen oder ← → drücken. Die Bilder bleiben auf diesem Gerät.'
   refresh()
   busy=true
   dialog.classList.add('busy')
   dialog.showModal()
   measureDates()
   const sheet=$('#contactSheet'),active=sheet.querySelector('[aria-current=true]')
   sheet.scrollLeft=active?active.offsetLeft-sheet.offsetLeft+(active.offsetWidth-sheet.clientWidth)/2:0
   // Paint the cover before regenerating the other epoch.
   pending=requestAnimationFrame(()=>{
     pending=requestAnimationFrame(()=>{
       pending=null
       if(!dialog.open)return close()
       try{shoot(left,right)}
       catch(e){console.error(e);close();return}
       busy=false
       dialog.classList.remove('busy')
       slider.focus({preventScroll:true})
     })
   })
  }
 }
}
