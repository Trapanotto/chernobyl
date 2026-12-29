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

export const photos={stops,photoSites,motif,nextStop,siteStops,albumPicture,detailCrop}
