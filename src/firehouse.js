// Survey frame of OSM way 84141514 (Fire Station No. 6 / СВПЧ-6, Prypjat).
// Apparatus bay layout, hose tower, АЦ-40/ЗИЛ-130-style fire engines and 2019
// decay are illustrative model reconstructions.
import {surface as s,lit} from './geometry.js'
import {poster} from './murals.js'
import {PI,rot,sin,cos} from './math.js'
const H=PI/2

export const firehouse={
 id:84141514,x:-309.3113,z:612.1924,a:5.691409,w:29.4701,d:18.1392,h:4.5
}
const fCos=cos(firehouse.a),fSin=sin(firehouse.a)
export const fromFire=(u,v)=>[firehouse.x+fCos*u+fSin*v,firehouse.z-fSin*u+fCos*v]
export const toFire=(X,Z)=>[(X-firehouse.x)*fCos-(Z-firehouse.z)*fSin,(X-firehouse.x)*fSin+(Z-firehouse.z)*fCos]
export const inFireArea=(x,z)=>Math.hypot(x-firehouse.x,z-firehouse.z)<68

const [vx,vz]=fromFire(4,30),[tx,tz]=fromFire(2,8)
export const fireViews={
 feuerwache:{site:true,city:true,x:vx,z:vz,y:0,yaw:Math.atan2(tx-vx,vz-tz),pitch:.1}
}

// Clear of neighboring blocks 278459977 (west) and 84141602 (east), and clear of entry.out.
const towerPos={u:-12.0,v:-11.5}
const apronEngines=[[5.5,15.8],[10.8,15.8]]

export function firehouseBlock(x,z,era=0){
 if(!inFireArea(x,z))return false
 const [u,v]=toFire(x,z)
 // Hose tower plinth in every epoch.
 if(Math.abs(u-towerPos.u)<2.3&&Math.abs(v-towerPos.v)<2.3)return true
 // Parked engines on the apron in 1986 only.
 if(era!==2)for(const [eu,ev] of apronEngines){
  if(Math.abs(u-eu)<1.6&&Math.abs(v-ev)<3.8)return true
 }
 return false
}

const concrete=s(0x9a9990,0,.78,.06,.24),cream=s(0xe2dccb,3,.58,.06,.34)
const brickRed=s(0x9c382a,4,.64,.08,.3),darkRed=s(0x6e261c,4,.66,.08,.3)
const dark=s(0x232729,9,.56,.12,.32),steel=s(0xa2aaa8,2,.32,.74,.4)
const metal=late=>s(late?0x714c37:0x4b5657,late?4:2,.44,.48,.48)
const glass=s(0x2d444d,9,.14,.5,.4),white=s(0xecebe3,3,.42,.08,.35)
const rust=s(0x824c30,22,.78,.32,.4),rubber=s(0x1f2122,9,.85,.04,.35)
const beacon=lit(0xff3820,4.5),alarmRed=lit(0xff2c1a,3.2),oak=s(0x8e5d38,27,.45,.12,.45)
const hoseMat=s(0xb5a88b,28,.9,.02,.5),paper=s(0xe6dfc8,3,.8,0,.65)

// Soviet АЦ-40 / ЗИЛ-130-style fire tanker (~6.8 m long, cab facing +z).
export function fireEngine(b,{late=false,litBeacon=false}={}){
 const B=b.box.bind(b),C=b.cyl.bind(b)
 const paint=late?rust:s(0xb82c20,3,.36,.16,.38)
 const trim=late?s(0x9b9484,4,.68,.06,.35):white
 const cabGlass=late?s(0x3a4242,3,.46,.18,.35):glass
 // Chassis frame & bumper.
 B(0,.62,0,2.15,.26,6.4,dark)
 B(0,.66,3.25,2.35,.28,.24,late?rust:steel)
 // Six wheels (front steer + rear duals).
 for(const z of [2.1,-1.8,-2.7])for(const k of [-1,1]){
  C(k*1.02,.5,z,.5,.32,rubber,rot(0,0,H))
  C(k*1.16,.5,z,.27,.07,late?rust:trim,rot(0,0,H))
 }
 // Double crew cab & engine hood.
 B(0,1.52,1.65,2.24,1.58,2.15,paint)
 B(0,1.16,2.86,1.88,.86,.95,paint)
 B(0,1.4,1.65,2.28,.16,2.18,trim)
 // Windshield & side cab windows.
 B(0,1.88,2.74,1.98,.64,.08,cabGlass)
 B(0,1.88,1.55,2.28,.58,1.62,cabGlass)
 // Front grille & headlights.
 B(0,1.08,3.34,1.46,.42,.08,late?dark:trim)
 for(const k of [-1,1])C(k*.78,1.02,3.34,.13,.08,litBeacon?lit(0xfff0b8,3.5):late?dark:white,rot(0,H))
 // Water tanker body with white stripe & rear pump panel.
 B(0,1.56,-1.18,2.26,1.66,3.62,paint)
 B(0,1.36,-1.18,2.3,.2,3.66,trim)
 B(0,1.56,-3.02,1.76,1.18,.08,dark)
 for(const x of [-.45,0,.45])C(x,1.28,-3.08,.11,.12,steel,rot(0,H))
 // Roof ladder & suction hose tubes.
 B(-.62,2.48,-1.0,.46,.1,3.8,late?rust:steel)
 for(let z=-2.6;z<=.6;z+=.4)B(-.62,2.52,z,.46,.04,.04,late?dark:cream)
 C(.72,2.48,-1.1,.11,3.6,hoseMat,rot(0,H))
 // Twin roof beacons.
 for(const k of [-1,1]){
  C(k*.62,2.38,2.25,.1,.14,litBeacon?beacon:late?s(0x52322e,3,.5,.1,.3):s(0x9a2018,3,.26,.1,.3))
 }
}

export function firehouseExterior(b,late){
 b.group(firehouse.x,0,firehouse.z,rot(firehouse.a),()=>{
  const B=b.box.bind(b),C=b.cyl.bind(b),m=metal(late),H0=6.2
  // Main depot volume (red lower band, cream upper fascia).
  B(0,2.2,0,29.5,4.4,18.1,late?s(0x7c463c,4,.72,.06,.3):brickRed)
  B(0,5.3,0,29.7,1.8,18.3,late?s(0xb6b0a0,4,.68,.06,.3):cream)
  B(0,H0+.22,0,30.2,.44,18.8,concrete)
  // Four tall red garage bay doors on the SW front (v = +9.07).
  for(const u of [-.78,3.65,8.08,12.52]){
   B(u,2.05,9.14,3.55,4.1,.16,late?s(0x4a2924,4,.74,.08,.3):darkRed)
   for(const k of [-1,1]){
    B(u+k*.88,2.05,9.24,1.62,3.92,.08,late?rust:s(0xb52b1f,3,.42,.12,.35))
    B(u+k*.88,2.95,9.3,1.2,.68,.04,glass)
   }
   // White bay frame lintel.
   B(u,4.22,9.22,3.85,.22,.28,cream)
  }
  // Staff entry portal on the SW front (west section, u = -8.8).
  B(-8.8,1.3,9.14,2.8,2.6,.18,dark)
  B(-8.8,2.78,9.85,3.8,.22,1.6,cream)
  B(-8.8,1.22,9.22,1.8,2.4,.12,m)
  // Upper clerestory windows on dispatch/crew section.
  for(const u of [-12.2,-5.4])B(u,2.0,9.14,1.9,1.4,.1,glass)
  for(let u=-12;u<=12;u+=4.8)B(u,2.1,-9.14,2.2,1.6,.1,glass)
  // 16 m brick/concrete hose-drying tower (Каланча) behind the NW corner.
  b.group(towerPos.u,0,towerPos.v,rot(),()=>{
   B(0,8.0,0,4.2,16.0,4.2,late?s(0x7c4a3e,4,.74,.06,.3):brickRed)
   B(0,16.18,0,4.6,.36,4.6,concrete)
   B(0,14.2,0,4.3,.45,4.3,cream)
   for(const y of [4.2,7.8,11.4]){
    B(0,y,2.14,1.4,1.8,.1,dark)
    B(0,y,-2.14,1.4,1.8,.1,dark)
   }
   // Top observation rail & antenna mast.
   C(0,17.4,0,.05,2.6,m)
  })
  // Concrete apron paving in front of bays.
  B(4.0,.02,16.0,22.0,.08,13.5,concrete)
  // Two engines parked outside on the apron in 1986.
  if(!late){
   for(const [eu,ev] of apronEngines){
    b.group(eu,0,ev,rot(),()=>fireEngine(b,{late:false,litBeacon:false}))
   }
  }
 })
}

export function firehousePlan(add){
 // Single rectangle: [-14.735, -9.070, 14.735, 9.070]
 add(-3.0,-9.07,14.735,9.07,'work')
 add(-14.735,0.0,-3.0,9.07,'foyer')
 add(-14.735,-9.07,-3.0,0.0,'locker')
}

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function firehouseRoom(spec,c,k){
 const {b,B,C,R,era,late,obstacles}=spec
 const isFire=spec.m.b.id===firehouse.id
 if(!isFire)return false

 if(k==='work'){
  // Bay 4: permanent АЦ-40 tanker (same obstacle box in all three epochs!).
  const tx=c.r-2.55,tz=c.z
  b.group(tx,0,tz,rot(),()=>fireEngine(b,{late,litBeacon:era===1}))
  addObs(obstacles,tx,tz,2.45,6.8)

  // Rear tool bench & hose drying rack along north wall (c.t).
  const bx=c.l+4.2,bz=c.t+.75
  B(bx,.46,bz,5.6,.92,.72,late?rust:s(0x3f5054,3,.5,.12,.35))
  B(bx,.95,bz,5.75,.06,.82,oak)
  addObs(obstacles,bx,bz,5.8,.9)

  // Bays 1–3 stay walkable (no conditional obstacles across eras).
  if(era===0){
   // Neatly coiled canvas hoses stacked against west wall corner.
   for(let i=0;i<4;i++)C(c.l+1.2,.18+i*.16,c.t+2.6,.42,.15,hoseMat)
  }else if(era===1){
   // Night of 26 April 1986: alarm light on ceiling, tire tracks, discarded boots/helmets.
   B(c.x,3.95,c.t+1.4,.55,.28,.36,alarmRed)
   for(const u of [c.l+2.8,c.l+6.8,c.l+10.8]){
    for(const dx of [-.95,.95])B(u+dx,.01,c.z+1.4,.32,.005,11.0,rubber)
   }
  }else{
   // 2019: fallen plaster & debris scattered across the empty bays.
   for(let i=0;i<24;i++){
    const u=c.l+1.0+R()*(c.w-5.2),v=c.t+1.4+R()*(c.d-2.8)
    B(u,.012,v,.16+.2*R(),.018,.14+.2*R(),i%3?concrete:rust,rot(R()*PI))
   }
  }
  return true
 }

 if(k==='foyer'){
  // Dispatch desk & Prypjat map along the west wall (clear of south gate and east door).
  const dx=c.l+1.15,dz=c.z-1.2
  B(dx,.4,dz,.9,.8,3.4,late?rust:oak)
  B(dx,.82,dz,.98,.05,3.55,cream)
  // Red dispatch telephone.
  B(dx+.1,.92,dz-.4,.24,.14,.28,late?dark:brickRed)
  addObs(obstacles,dx,dz,1.15,3.6)
  b.shape('sheet',c.l+.14,1.72,dz,1.8,1.1,.001,poster('map'),rot(H))
  if(late)for(let i=0;i<14;i++)B(c.l+1.8+R()*6,.009,c.t+1.2+R()*5,.2,.004,.28,paper,rot(R()*PI))
  return true
 }

 if(k==='locker'){
  // Row of crew steel lockers along the west wall.
  for(let i=0;i<5;i++){
   const lz=c.t+1.2+i*1.35
   B(c.l+.48,.96,lz,.62,1.92,1.15,late?rust:s(0x4b6268,2,.45,.32,.4))
  }
  addObs(obstacles,c.l+.5,c.z,.85,6.9)
  // Wooden changing bench beside lockers.
  B(c.l+1.75,.24,c.z,.52,.48,4.6,oak)
  addObs(obstacles,c.l+1.75,c.z,.68,4.75)
  // Crew rest bunk tucked against the east wall.
  B(c.r-1.15,.26,c.t+1.6,1.15,.52,2.1,late?rust:steel)
  B(c.r-1.15,.56,c.t+1.6,1.08,.14,1.98,late?s(0x6e6a60,28,.88,0,.5):white)
  addObs(obstacles,c.r-1.15,c.t+1.6,1.3,2.25)
  return true
 }

 return false
}
