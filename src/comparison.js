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
 ['lehrbecken','Lehrbecken','Suche die Möwen über den Wellen im Fliesenbild.',0,'learner']
].map(([slug,name,hint,building,room])=>({slug,name,hint,building,room}))

const bySlug=new Map(stops.map(item=>[item.slug,item]))
export function motif(p){
 if(p.house!=null){
   const b=blocks[p.house],room=roomAt(study(b,p.floor),p)
   return stops.find(a=>featured[a.building]===b.id&&a.room===room?.k)
 }
 if(p.city){
   for(const [i,slug] of [[0,'zentrum'],[1,'prypjat'],[10,'busbahnhof']]){
     if(Math.hypot(places[i].x-p.x,places[i].z-p.z)<36)return bySlug.get(slug)
   }
 }else if(!p.site&&p.plan==null){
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
export function createComparison(dialog,shoot,go){
 const saved=new Map(),prefix='block04.motiv.'
 for(const {slug} of stops){
  try{
   const value=localStorage.getItem(prefix+slug)
   if(value?.startsWith('data:image/jpeg;base64,'))saved.set(slug,value)
  }catch{}
 }
 dialog.innerHTML=`<div id="pair">
   <canvas id="lateView"></canvas><canvas id="earlyView"></canvas>
   <div id="seam"><span>‹  ›</span></div>
   <input type="range" id="curtain" min="0" max="100" value="50" aria-label="Anteil des Bildes von 1986">
   <div class="year left">25. APR 1986</div><div class="year right">2019</div>
 </div>
 <div class="plate"><div><b>ZEITVERGLEICH &nbsp; / &nbsp; 33 JAHRE</b><strong id="caption"></strong></div><button id="leavePair" aria-label="Zeitvergleich schließen">Zurück <kbd>Esc</kbd></button></div>
 <div class="film">
   <div class="captionRow"><div><b id="motif"></b><div id="hint"></div></div>
    <div class="photoButtons">
     <button id="exportPair" title="Vergleich als JPEG herunterladen">Bild speichern ↓</button>
     <button id="saveMotif"></button>
     <button id="nextPicture"></button>
    </div>
   </div>
   <div id="contactSheet"></div>
   <div class="photoFoot"><span id="photoStatus" role="status"></span><span>Modellansichten · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap-Mitwirkende</a></span></div>
 </div>
 <div id="develop"><div>Vergleich wird vorbereitet …<button id="cancelPair">Abbrechen</button></div></div>`
 const $=selector=>dialog.querySelector(selector)
 const left=$('#earlyView'),right=$('#lateView'),slider=$('#curtain'),label=$('#caption'),log=$('#photoStatus')
 let current,next,busy=false,local=true,pending=null
 function slide(){
   $('#pair').style.setProperty('--split',slider.value+'%')
   $('.year.left').hidden=+slider.value<17
   $('.year.right').hidden=+slider.value>87
   slider.setAttribute('aria-valuetext',slider.value+' % von 1986')
 }
 slider.oninput=slide
 function close(){
   if(pending!==null)cancelAnimationFrame(pending)
   pending=null
   busy=false
   dialog.classList.remove('busy')
   dialog.close()
 }
 $('#cancelPair').onclick=close
 dialog.oncancel=e=>{e.preventDefault();close()}
 $('#leavePair').onclick=close
 function travel(to){
   if(!busy){dialog.close();go(to)}
 }
 function refresh(){
   next=nextStop(current,saved)
   $('#motif').textContent='FOTOTOUR   ·   '+saved.size+' / '+stops.length+(current?'   ·   '+current.name:'')
   $('#hint').textContent=current?.hint||'Wähle einen Ort unten. Mit X hältst du deinen eigenen Blickwinkel fest.'
   $('#saveMotif').hidden=!current
   $('#saveMotif').textContent=saved.has(current?.slug)?'Motiv ersetzen':'Ins Album +'
   $('#nextPicture').hidden=!next||next===current
   $('#nextPicture').textContent=next?'Weiter · '+next.name+' →':''
   $('#contactSheet').replaceChildren(...stops.map((item,i)=>{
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
   }))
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
   if(busy)return
   const name='Tschernobyl-'+(current?.slug||'Vergleich')+'.jpg'
   compose(left.width,true).toBlob(blob=>{
     if(!blob){log.textContent='Bild konnte nicht gespeichert werden.';return}
     const a=document.createElement('a')
     a.href=URL.createObjectURL(blob);a.download=name;a.click()
     setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   },'image/jpeg',.96)
 }
 return {
  close,
  open(p,title){
   current=motif(p)
   slider.value='50';slide()
   label.textContent=title
   log.textContent='Trennlinie ziehen oder ← → drücken. Die Bilder bleiben auf diesem Gerät.'
   refresh()
   busy=true
   dialog.classList.add('busy')
   dialog.showModal()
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
