import {annexes,dimensions,fromPlan} from './survey.js'

// Evidence applies to the indicated dimensions only, not the whole building.
export function records(era){
 const {arch,pair,machines:m,centralHall:hall}=dimensions
 const span=Math.round(fromPlan(449,935)[0]-fromPlan(449,1114)[0])
 const result=[
  [51,0,pair.width,pair.depth,'size','Blöcke 3 und 4',
   'Ca. '+pair.width+' × '+pair.depth+' m · Reaktorhalle ca. '+hall.width+' × '+hall.length+' m · lichte Höhe '+hall.clear+' m',
   'NRC · NUREG-1250, Kap. 2. Der GRS-Plan ergibt für den Doppelblock ca. '+span+' m Länge. Das Modell folgt dem NRC-Bericht.'],
  [m.west+m.length/2,m.front+m.width/2,m.length,m.width,'size','Maschinenhalle',
   'Ca. '+m.length+' m Gesamtlänge · '+m.width+' m Breite im Abschnitt 3/4 · acht Turbogeneratoren',
   'GRS-121, Abb. 1-3 und NUREG-1250, Kap. 2. Die Breite ist auf die ganze Halle übertragen. Die Zugänge sind vereinfacht.'],
  [414,4,232,68,'trace','Blöcke 1 und 2','Gebäudeumriss nach der GRS-Übersicht · Höhe und Fassaden geschätzt',
   'GRS-121, Abb. 1-3. Der Grundriss ist vereinfacht. Innenräume fehlen.'],
  ...annexes.filter(a=>a.id!==20).map(a=>[a.x,a.z,a.w,a.d,'trace',a.name,
    'Modell ca. '+Math.round(a.w)+' × '+Math.round(a.d)+' m · geschätzte Höhe '+a.h+' m',
    'GRS-121, Abb. 1-3'+(a.id?' · Nr. '+a.id: ' · Nutzung angenommen')+'. Lage und Umriss aus der Übersicht abgelesen.'])
 ]
 if(era===2)result.push([arch.x,arch.z,arch.length,arch.span,'size','Neue Schutzhülle',
    arch.span+' m Spannweite · '+arch.length+' m Länge · '+arch.height+' m Höhe',
    'Chornobyl NPP · New Safe Confinement. Die Hüllkurve und die Lage im Plan sind angenähert.'])
 return result
}
export function installEvidence(root,era){
 const svg=root.querySelector('svg'),list=root.querySelector('.places')
 const layer=root.querySelector('#evidence'),readout=root.querySelector('#record')
 const toggle=root.querySelector('#sources')
 const items=records(era)
 layer.innerHTML=items.map(([x,z,w,d,type,name],i)=>
   '<rect data-building="'+i+'" x="'+(x-w/2)+'" y="'+(z-d/2)+'" width="'+w+'" height="'+d+'" class="'+type+'"><title>'+name+'</title></rect>').join('')
 function show(i){
  layer.querySelector('.active')?.classList.remove('active')
  layer.children[i].classList.add('active')
  const [,,,,type,name,size,source]=items[i]
  readout.innerHTML='<b class="'+type+'">'+name+'</b><small>'+size+'</small><small>'+source+'</small>'
 }
 function select(e){
   const i=e.target.dataset.building
   if(i!==undefined)show(i)
 }
 layer.onpointerover=layer.onclick=select
 toggle.onclick=()=>{
   const enabled=svg.classList.toggle('evidence')
   toggle.textContent=enabled?'Zurück zu den Zielen':'Maße & Belege'
   toggle.setAttribute('aria-pressed',String(enabled))
   list.hidden=enabled;readout.hidden=!enabled
   if(enabled)show(0)
 }
}
