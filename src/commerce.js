// Survey frames of OSM ways 84141949 (Busbahnhof / Автостанция), 84141435
// (Postamt / Пошта) and 84141651 (Kaufhaus / Універмаг) in Prypjat.
// Facade details, canopies and interior plans are illustrative model reconstructions.
import {surface as s} from './geometry.js'
import {PI,rot,sin,cos} from './math.js'
const H=PI/2

export const busStation={
 id:84141949,x:718.32,z:540.36,a:-.9846,w:38.39,d:17.20,h:3.45
}
export const postOffice={
 id:84141435,x:-64.67,z:8.24,a:5.3013,w:59.06,d:58.04,h:3.45
}
export const departmentStore={
 id:84141651,x:601.00,z:408.15,a:1.5620,w:45.35,d:28.20,h:4.6
}
export const gastronom={id:4122139}
export const pharmacy={id:279251230}
export const olympia={id:84141584}

const fromLocal=(o,u,v)=>[o.x+cos(o.a)*u+sin(o.a)*v,o.z-sin(o.a)*u+cos(o.a)*v]
const lookFrom=(o,u,v,tu,tv,pitch=.08)=>{
 const [x,z]=fromLocal(o,u,v),[tx,tz]=fromLocal(o,tu,tv)
 return {site:true,city:true,x,z,y:0,yaw:Math.atan2(tx-x,z-tz),pitch}
}
export const commerceViews={
 postamt:lookFrom(postOffice,14,44,2,26,.09),
 kaufhaus:lookFrom(departmentStore,-8,32,0,10,.08)
}

export function inCommerceArea(x,z){
 if(Math.hypot(x-busStation.x,z-busStation.z)<55)return 'station'
 if(Math.hypot(x-postOffice.x,z-postOffice.z)<65)return 'post'
 if(Math.hypot(x-departmentStore.x,z-departmentStore.z)<55)return 'shop'
 return ''
}

const concrete=s(0x9a9990,0,.78,.06,.24),cream=s(0xe2dccb,3,.58,.06,.34)
const panel=s(0xd0cab9,19,.66,.08,.3),dark=s(0x232729,9,.56,.12,.32)
const metal=late=>s(late?0x714c37:0x4b5657,late?4:2,.44,.48,.48)
const glass=s(0x2d4a54,9,.14,.5,.42),blue=s(0x285d7e,3,.46,.12,.36)
const rust=s(0x824c30,22,.78,.32,.4),plinth=s(0x7c7a72,0,.84,.04,.3)

function stationFront(b,late){
 const B=b.box.bind(b),C=b.cyl.bind(b),S=b.sign.bind(b),m=metal(late),Ht=busStation.h*2+.6
 // Main 2-storey terminal block: [-10.66, -8.60, 19.20, 8.60]
 B(4.27,Ht/2,0,29.86,Ht,17.2,panel)
 B(4.27,Ht+.2,0,30.4,.4,17.8,concrete)
 B(4.27,.3,0,30.1,.6,17.5,plinth)
 // West single-storey kiosk/cafe wing: [-19.20, 1.43, -10.66, 8.60]
 B(-14.93,2.2,5.01,8.54,4.4,7.17,panel)
 B(-14.93,4.55,5.01,8.9,.3,7.6,concrete)
 S(-14.93,3.85,8.66,5.8,.95,128,undefined,late?.12:.45)
 // Glazed waiting hall along v = +8.60 platform front.
 B(6.2,1.95,8.66,22.0,3.2,.14,late?s(0x3a4244,3,.42,.2,.35):glass)
 B(6.2,5.3,8.66,22.0,1.65,.14,glass)
 for(let u=-4;u<=16;u+=4.0)B(u,Ht/2,8.7,.18,Ht,.22,m)
 // Cantilevered platform canopy overlooking the bus bays.
 B(4.27,3.45,10.6,30.4,.28,4.2,cream)
 B(4.27,3.45,10.6,30.6,.12,4.4,late?rust:blue)
 for(const u of [-9,-1,7,15])C(u,1.72,12.2,.09,3.44,m)
 // Main entrance portal & "АВТОСТАНЦИЯ" fascia sign.
 B(3.94,1.3,8.72,3.4,2.6,.16,dark)
 S(4.27,Ht+1.15,8.52,18.5,2.1,90,undefined,late?.12:.44)
 // Departure timetable mounted beside main entrance.
 S(9.2,1.65,8.78,2.2,1.5,130,undefined,late?.18:.55)
}

function postFront(b,late){
 const B=b.box.bind(b),C=b.cyl.bind(b),S=b.sign.bind(b),m=metal(late),Hp=postOffice.h*3+.6
 // South front wing: [-29.53, 15.96, 29.53, 29.02]
 B(0,Hp/2,22.49,59.06,Hp,13.06,panel)
 B(0,Hp+.22,22.49,59.6,.44,13.6,concrete)
 B(0,.32,22.49,59.3,.64,13.3,plinth)
 // West communications wing: [-28.09, -29.02, -15.13, 15.96]
 B(-21.61,Hp/2,-6.53,12.96,Hp,44.98,panel)
 B(-21.61,Hp+.22,-6.53,13.5,.44,45.5,concrete)
 // Soviet blue postal fascia band along south roof parapet.
 B(0,Hp-.32,29.12,59.2,.68,.2,late?s(0x3a4d5c,4,.72,.08,.3):blue)
 // Vertical brise-soleil concrete fins across the 59 m south facade.
 for(let u=-27;u<=27;u+=4.5){
  if(Math.abs(u)<3.2)continue
  B(u,Hp/2+.4,29.38,.24,Hp-.8,.72,cream)
 }
 // Ribbon windows on all three storeys (south wing).
 for(let f=0;f<3;f++){
  const y=f*postOffice.h+1.95
  for(let u=-24.75;u<=24.75;u+=4.5){
   if(f===0&&Math.abs(u)<3.2)continue
   B(u,y,29.08,3.2,1.65,.12,glass)
  }
  for(let v=-24;v<=10;v+=5.5){
   B(-28.14,y,v,.12,1.65,3.0,glass)
   B(-15.08,y,v,.12,1.65,3.0,glass)
  }
 }
 // Main south entrance canopy & "ПОШТА" roof sign.
 B(0,1.45,29.12,5.4,2.9,.18,dark)
 B(0,3.08,30.8,8.8,.26,3.4,cream)
 for(const k of [-1,1])B(k*3.8,1.54,32.2,.14,3.08,.14,m)
 S(0,Hp+1.35,28.9,14.5,2.2,83,undefined,late?.12:.46)
 // Roof microwave/radio relay mast on SW stair tower.
 B(-22.0,Hp+1.4,22.5,5.0,2.4,5.0,concrete)
 C(-22.0,Hp+7.6,22.5,.12,10.0,m)
 for(const k of [-1,1])C(-22.0+k*1.1,Hp+10.5,22.5,.8,.18,late?rust:cream,rot(0,H))
}

function shopFront(b,late){
 const B=b.box.bind(b),S=b.sign.bind(b),m=metal(late),Hs=departmentStore.h+.8
 // Main single-storey retail pavilion: [-22.68, -14.10, 22.68, 14.10]
 B(0,Hs/2,0,45.35,Hs,28.2,panel)
 B(0,Hs+.22,0,46.0,.44,28.8,concrete)
 B(0,.3,0,45.6,.6,28.4,plinth)
 // Deep plate-glass display bays along v = +14.10 front.
 B(0,2.15,14.16,42.0,3.4,.14,late?s(0x3a4244,3,.42,.2,.35):glass)
 for(let u=-21;u<=21;u+=4.2)B(u,2.35,14.22,.2,4.1,.28,m)
 // Broad overhanging fascia canopy & "УНІВЕРМАГ" roof sign.
 B(0,4.05,15.6,45.8,.42,3.4,cream)
 B(0,4.18,17.3,46.0,.18,.18,late?rust:s(0x9a3626,3,.48,.1,.32))
 B(0,1.35,14.22,4.2,2.7,.18,dark)
 S(0,Hs+1.35,14.0,19.0,2.3,79,undefined,late?.12:.46)
 // Rear loading bay shutter on v = -14.10.
 B(0,1.65,-14.16,5.2,3.3,.16,late?rust:s(0x5a6266,2,.45,.3,.4))
 B(0,3.55,-15.1,6.4,.22,2.2,concrete)
}

export function commerceExterior(b,late){
 b.group(busStation.x,0,busStation.z,rot(busStation.a),()=>stationFront(b,late))
 b.group(postOffice.x,0,postOffice.z,rot(postOffice.a),()=>postFront(b,late))
 b.group(departmentStore.x,0,departmentStore.z,rot(departmentStore.a),()=>shopFront(b,late))
}

export function stationPlan(add,f){
 add(-10.66,-8.60,-2.0,-2.0,'stair')
 if(f===0){
  add(-2.0,-8.60,19.20,8.60,'station')
  add(-10.66,-2.0,-2.0,8.60,'tickets')
  add(-19.20,1.43,-10.66,8.60,'cafe')
 }else{
  add(-2.0,-8.60,19.20,8.60,'office')
  add(-10.66,-2.0,-2.0,8.60,'lounge')
 }
}

export function postPlan(add,f){
 add(-28.09,15.96,-16.0,29.02,'stair')
 add(-28.09,10.16,-18.01,15.96,'aisle')
 if(f===0){
  add(-16.0,15.96,14.0,29.02,'post')
  add(14.0,15.96,29.53,29.02,'office')
  add(-28.09,-10.0,-15.13,10.16,'work')
  add(-28.09,-29.02,-15.13,-10.0,'store')
 }else if(f===1){
  add(-16.0,15.96,14.0,29.02,'work')
  add(14.0,15.96,29.53,29.02,'office')
  add(-28.09,-10.0,-15.13,10.16,'office')
  add(-28.09,-29.02,-15.13,-10.0,'store')
 }else{
  add(-16.0,15.96,14.0,29.02,'office')
  add(14.0,15.96,29.53,29.02,'lounge')
  add(-28.09,-29.02,-15.13,10.16,'store')
 }
}

export function shopPlan(add){
 add(-7.5,7.5,7.5,14.10,'foyer')
 add(7.5,7.5,13.5,14.10,'tickets')
 add(-22.68,7.5,-7.5,14.10,'shop')
 add(-22.68,-6.5,13.5,7.5,'shop')
 add(13.5,-6.5,22.68,14.10,'office')
 add(-22.68,-14.10,22.68,-6.5,'store')
}
