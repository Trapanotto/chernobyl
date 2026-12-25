import {dimensions} from './survey.js'
import {clamp} from './math.js'

// Building elevations are relative to the site datum. The original local mesh
// coordinates have their zero on the operating floor, 35.5 m above that datum.
export const datum=dimensions.centralHall.floor
export const floors=[
 [-5,'Untergeschoss','Rohrstollen','ПОДВАЛ',54],
 [0,'Erdgeschoss','Durchgang zum Gelände','ВЫХОД',55],
 [5,'Umkleide','Spinde und Waschraum','РАЗДЕВАЛКА',56],
 [10,'Goldener Korridor','Leitwarte · Pumpenhalle','БЩУ  –  4',57],
 [15,'Kabelgalerie','Leitungstrassen','КАБЕЛИ',58],
 [20,'Archiv','Zeichnungen und Akten','АРХИВ',59],
 [25,'Lüftungshalle','Ventilatoren','ВЕНТИЛЯЦИЯ',60],
 [30,'Werkstatt','Montage und Lager','МАСТЕРСКАЯ',61],
 [35.5,'Reaktorhalle','Hallenboden · Galerie','ЦЗ  –  4',62]
].map(([h,name,info,ru,id])=>({h,name,info,ru,id,y:h-datum,north:[15,20,35.5].includes(h)}))
export const levelText=h=>(h>0?'+':h===0?'±':'')+h.toFixed(2).replace('.',',')+' m'
export const closestFloor=y=>floors.reduce((best,l)=>Math.abs(l.y-y)<Math.abs(best.y-y)?l:best)
export const wings=[
 {x:104,unit:3,name:'Leitwarte'},
 {x:328,unit:2,name:'Schulungsraum'},
 {x:498,unit:1,name:'Messraum'}
]
/** The reactor lid in the hall before the accident: its rim and the field of channel covers rise above the floor. */
export function lid(x,z){const d=Math.hypot(x,z-1);return d>8.52?0:d<7.42?.25:.16}
export const controlY=10-datum,shift=7
const within=(x,z,l,t,r,b)=>x>=l&&x<=r&&z>=t&&z<=b
export function landing(f){return {x:.28,z:26,y:f.y,yaw:f.north?0:Math.PI,pitch:-.058,site:false}}
export function isTower(x,z){return within(x,z,-10.3,22.86,2.53,29.13)}
// In the two lanes the grade has opposite signs. Choose the nearest continuous
// surface, including where multiple flights overlap in plan.
export function stairSurface(x,z,y){
 if(x> -2.5)return closestFloor(y).y
 const t=clamp((-x-2.5)/4.8,0,1)
 let nearest=-Infinity
 for(let i=1;i<floors.length;i++){
  const lo=floors[i-1].y,hi=floors[i].y
  const v=z<26?hi-(hi-lo)*t*.5:lo+(hi-lo)*t*.5
  if(Math.abs(v-y)<Math.abs(nearest-y))nearest=v
 }
 return nearest
}
export function interiorHeight(x,z,y){
 if(x>777&&x<783&&z>=50&&z<72.9)return controlY-clamp((z-50)*.55,0,10)
 if(isTower(x,z))return stairSurface(x,z,y)
 if(x>=67&&x<=71&&z>=49.45&&z<54&&Math.abs(y-controlY)<3)return controlY+clamp((z-49.45)*2/3.35,0,2)
 return closestFloor(y).y
}
function serviceFloor(x,z,h){
 const north=h===15||h===20
 const d=north?23-z:z-29
 if(h===0&&within(x,z,121.65,-35.38,126.35,34.57))return true
 if(d<-.6)return false
 if(d<.69)return Math.abs(x)<=1.03
 if(h===0){
   return within(x,z,-2.5,29.5,126.35,34.58)
 }
 if(h===-5)return Math.abs(x)<3.1&&d<52.44
 return Math.abs(x)<7.12&&d<18.39
}
export function canWalkFloor(p,x,z){
 const f=closestFloor(p.y)
 if(isTower(x,z)){
   if(x< -9.87||x>2.02)return false
   if((z<23.37||z>28.63)&&(Math.abs(x)>1.03||(z<26)!==f.north))return false
   if(x< -2.16&&x> -7.64&&Math.abs(z-26)<.48)return false
   if(x< -2.16&&x> -7.64&&((f.h===35.5&&z>26&&p.y>-.23)||(f.h===-5&&z<26&&p.y<f.y+.23)))return false
   if(Math.abs(stairSurface(x,z,p.y)-p.y)>.69)return false
   return true
 }
 if(f.h===35.5)return Math.abs(x)<1.02&&z>=21&&z<=23.4
 if(x>777&&x<783&&z>49.88)return Math.abs(x-780)<=1.49&&z<72.25
 if(f.h!==10)return serviceFloor(x,z,f.h)
 for(const wing of wings){
   if(Math.abs(x-wing.x)<(z>45.78?1.01:7.51)&&z>=31.14&&z<=47.2)return true
 }
 return within(x,z,-1.01,28.6,1.01,30.36)
  ||within(x,z,-2.52,30.3,2.56,45.24)
  ||within(x,z,2.4,37,4.35,39)
  ||within(x,z,-4.35,37,-2.4,39)
  ||within(x,z,-20.24,31.24,-4.12,44.76)
  ||within(x,z,4.15,30.63,20.4,45.42)
  ||within(x,z,-1.01,45,1.01,47.17)
  ||within(x,z,-21.48,46.84,781.48,50.78)&&!(z>49.23&&Math.abs(x-69)<2.33&&Math.abs(x-69)>1.44)
  ||within(x,z,67.56,49,70.44,53.31)
}
export function floorName(p){
 const f=closestFloor(p.y)
 if(isTower(p.x,p.z)){
   if(p.x< -2.5)return 'Treppenhaus · '+levelText(Math.round((p.y+datum)*2)/2)
   return 'Treppenhaus · '+levelText(f.h)
 }
 if(p.x>777&&p.z>49.9)return 'Haupteingang · Treppe'
 if(f.h===10){
   if(p.z<46.46&&p.x>85){
    const room=wings.find(w=>Math.abs(p.x-w.x)<8)
    if(room)return room.name+' · Block '+room.unit
   }
   if(p.z>50.8)return 'Übergang zur Maschinenhalle'
   if(p.z>46)return 'Goldener Korridor · +10 m'
   if(p.x>3)return 'Leitwarte'
   if(p.x< -3)return 'Pumpenhalle'
   return 'Verbindungsgang'
 }
 if(f.h===0)return p.x>121?'Eingangshalle · Block 3':'Werksgang · Erdgeschoss'
 return (f.h===-5?'Rohrstollen':f.name)+' · '+levelText(f.h)
}
export function transfer(p){
 if(p.site){
  if(Math.abs(p.x-780)<2.32&&p.z>72.42&&p.z<75.71)return 'main'
  if(Math.abs(p.x-124)<2.48&&Math.abs(p.z+36)<3.55)return 'gate'
  if(Math.abs(p.x-69)<2.1&&p.z>53&&p.z<56.14)return 'turbine'
  return ''
 }
 if(Math.abs(p.x-780)<1.85&&p.z>69.5)return 'forecourt'
 if(Math.abs(p.x-124)<2.1&&p.z< -33&&Math.abs(p.y+datum)<.25)return 'outside'
 if(Math.abs(p.x-69)<1.8&&p.z>51.23&&Math.abs(p.y-controlY-2)<1.24)return 'machines'
 if(p.x>.67&&p.x<2.54&&Math.abs(p.z-26)<1.73&&isTower(p.x,p.z))return 'lift'
 return ''
}
export const crossings={
 main:[780,71.4,-datum,0,false,'Haupteingang · Innentreppe'],
 forecourt:[780,74.8,0,Math.PI,true,'Vorplatz · Haupteingang'],
 gate:[124,-33.4,-datum,Math.PI,false,'Eingang · Erdgeschoss'],
 outside:[124,-38.67,0,0,true,'Nordseite · Gelände'],
 turbine:[69,52.24,controlY+1.66,0,false,'Goldener Korridor'],
 machines:[69,55.32,12,Math.PI,true,'Maschinenhalle · +12 m']
}

