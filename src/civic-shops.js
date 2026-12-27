// Civil Defense & Medical Depot (209878494), District Heating & Substation (260106818),
// Tea Room & Confectionery "Tschajna" (209878492) and Record & Photo Store "Melodija" (84141690).
// Footprints derive from OSM; interiors, fixtures and merchandise are model studies.
import {surface as s} from './geometry.js'
import {PI,rot} from './math.js'
const H=PI/2

export const civilDefenseDepot={id:209878494}
export const heatingSubstation={id:260106818}
export const teaPastryCafe={id:209878492}
export const melodijaShop={id:84141690}

const oak=s(0x8d5f36,27,.46,.12,.45)
const darkWood=s(0x523620,27,.52,.1,.4)
const cream=s(0xe2dccb,3,.56,.06,.34)
const ivory=s(0xede9dc,3,.48,.04,.32)
const dark=s(0x222628,9,.36,.24,.36)
const rust=s(0x7a472d,22,.78,.34,.45)
const steel=late=>s(late?0x6f4b36:0x9ca4a6,late?4:2,.36,.68,.4)
const chrome=s(0xc8cfd2,2,.24,.78,.38)
const brass=s(0xc49c54,2,.32,.68,.4)
const red=s(0xb53226,3,.44,.08,.35)
const blue=s(0x2e6491,3,.44,.08,.35)
const yellow=s(0xe2b02c,3,.42,.12,.38)
const olive=s(0x5b6644,28,.82,.04,.44)
const canvas=s(0xcbbda0,28,.86,.02,.46)
const pastelPink=s(0xdc9aaa,3,.54,.04,.36)
const emerald=s(0x2a764c,3,.52,.08,.36)
const slate=s(0x4c6368,3,.5,.26,.4)
const concrete=s(0x85827b,0,.76,.08,.23)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function civicShopsRoom(spec,c,k){
 const {b,B,C,L,S,m,f,late,obstacles}=spec
 const id=m.b.id
 const st=steel(late)

 // --- 1) Sanitäts- & Zivilschutzlager (ГО) · Druschby Narodiw 18 (209878494) ---
 if(id===civilDefenseDepot.id&&f===0&&c.i===0){
  // 2 olive-drab wooden ГП-5 crate racks on west side (-21.2, -5.8 / +5.8).
  for(const rz of [-5.8,5.8]){
   for(const ux of [-.95,.95])for(const uz of [-2.9,0,2.9])B(-21.2+ux,1.35,rz+uz,.09,2.7,.09,late?rust:dark)
   for(const ty of [.18,1.02,1.88]){
    B(-21.2,ty,rz,2.1,.07,6.0,late?rust:olive)
    for(let i=-2;i<=2;i++){
     B(-21.2,ty+.32,rz+i*1.12,1.45,.52,.88,late?s(0x5b5242,27,.88):olive)
     if(!late&&i%2===0)B(-20.44,ty+.34,rz+i*1.12,.04,.16,.16,ivory)
    }
   }
   addObs(obstacles,-21.2,rz,2.4,6.4)
  }

  // Stacked folded canvas cots & stretchers on south-east side (-13.4, 7.2).
  for(let i=0;i<5;i++){
   B(-13.4,.18+i*.34,7.2,2.1,.1,3.9,late?s(0x6e6454,28,.9):canvas)
   for(const sx of [-.92,.92])C(-13.4+sx,.18+i*.34,7.2,.05,4.1,oak,rot(0,H))
  }
  addObs(obstacles,-13.4,7.2,2.6,4.4)

  // Medical issue & dosimeter check counter at (-13.4, -6.2).
  B(-13.4,.44,-6.2,1.9,.88,4.7,late?rust:olive)
  B(-13.4,.91,-6.2,2.02,.06,4.82,cream)
  if(!late){
   for(const dz of [-7.6,-6.5])B(-13.4,1.04,dz,.42,.2,.34,yellow)
   for(const mz of [-5.2,-4.4]){
    B(-13.4,1.08,mz,.46,.28,.46,ivory)
    B(-13.4,1.23,mz,.22,.02,.06,red)
    B(-13.4,1.23,mz,.06,.02,.22,red)
   }
  }else{
   for(const cz of [-7.4,-5.8])C(-13.6,1.04,cz,.12,.16,st,rot(1.2,.4))
  }
  addObs(obstacles,-13.4,-6.2,2.2,5.0)
  return true
 }

 // --- 2) Fernwärme- & Umspannstation (ЦТП) · Lesi Ukrainky 12B (260106818) ---
 if(id===heatingSubstation.id&&f===0&&c.i===0){
  // 2 horizontal shell-and-tube heat exchangers (ВВП) on south side (-2.2, 5.4 / 3.0).
  for(const hz of [3.0,5.4]){
   for(const sx of [-4.6,-2.2,.2])B(sx,.44,hz,.48,.88,1.15,concrete)
   C(-2.2,1.02,hz,.54,7.2,late?rust:st,rot(0,0,H))
   for(const ex of [-5.86,1.46])C(ex,1.02,hz,.6,.14,dark,rot(0,0,H))
   L([-5.2,1.52,hz],[.8,1.52,hz],.1,late?rust:hz>4?red:blue)
   C(-2.2,1.62,hz-.52,.11,.05,brass,rot(0,H))
   addObs(obstacles,-2.2,hz,7.8,1.45)
  }

  // 2 oil-filled 6/0.4 kV transformers (ТМ-630) on north side (-5.6 / -1.2, -5.6).
  for(const tx of [-5.6,-1.2]){
   B(tx,.12,-5.6,2.0,.24,2.0,concrete)
   B(tx,1.04,-5.6,1.55,1.6,1.3,late?rust:slate)
   for(let i=-3;i<=3;i++)B(tx+i*.2,1.02,-5.6,.05,1.35,1.56,dark)
   for(const bx of [-.45,0,.45])C(tx+bx,2.06,-5.6,.08,.48,cream)
   S(tx,1.35,-4.93,.38,.38,11)
   addObs(obstacles,tx,-5.6,2.2,2.2)
  }

  // ЩО-70 switchboard on east-south side (3.8, 3.2) facing west (-x).
  B(3.8,1.12,3.2,1.05,2.24,5.1,late?rust:slate)
  for(let i=-2;i<=2;i++){
   const bz=3.2+i*.95
   B(3.25,1.12,bz,.05,1.95,.84,st)
   C(3.21,1.62,bz,.09,.03,ivory,rot(0,H))
   if(i%2===0)S(3.21,.88,bz,.34,.34,11,rot(-H))
  }
  addObs(obstacles,3.8,3.2,1.4,5.4)
  return true
 }

 // --- 3) Teestube & Konditorei "Tschajna" (209878492) ---
 if(id===teaPastryCafe.id&&f===0&&c.i===0){
  // Open-framed pastry & brass-samovar bar at (1.6, 0) facing west (-x) with БУФЕТ (114).
  B(1.6,.44,0,1.7,.88,6.1,late?rust:oak)
  B(1.6,.91,0,1.82,.06,6.22,cream)
  for(const pz of [-2.8,0,2.8])B(.82,1.25,pz,.04,.64,.04,chrome)
  B(.82,1.57,0,.05,.04,5.6,chrome)
  for(const pz of [-2.6,2.6])C(.82,1.56,pz,.04,1.38,chrome)
  B(.82,2.25,0,.08,.44,5.4,late?rust:red)
  S(.76,2.25,0,2.4,.34,114,rot(-H),late?.2:.9)
  if(!late){
   for(const sz of [-1.8,1.8]){
    C(1.65,1.22,sz,.22,.56,brass)
    C(1.65,1.56,sz,.08,.18,brass)
   }
   for(const cz of [-.65,.65]){
    C(1.22,1.02,cz,.24,.14,pastelPink)
    C(1.22,1.14,cz,.16,.1,ivory)
   }
  }
  addObs(obstacles,1.6,0,1.95,6.4)

  // 6 oak tea tables with bentwood chairs on west side.
  for(const tx of [-8.2,-5.4])for(const tz of [-3.8,0,3.8]){
   C(tx,.04,tz,.24,.06,darkWood)
   C(tx,.38,tz,.05,.68,darkWood)
   C(tx,.73,tz,.5,.05,late?rust:cream)
   if(!late){
    C(tx-.12,.82,tz,.09,.12,ivory)
    C(tx+.14,.8,tz,.05,.07,ivory)
   }
   for(const sz of [-.68,.68]){
    C(tx,.22,tz+sz,.04,.44,darkWood)
    B(tx,.44,tz+sz,.38,.05,.38,late?rust:red)
    B(tx,.68,tz+sz+Math.sign(sz)*.16,.38,.42,.05,late?rust:red)
   }
   addObs(obstacles,tx,tz,1.15,1.75)
  }
  return true
 }

 // --- 4) Schallplatten- & Fotohaus "Melodija" (84141690) ---
 if(id===melodijaShop.id&&f===0&&c.i===0){
  const sleeves=[red,blue,yellow,emerald,pastelPink,ivory]
  // 2 stepped LP vinyl record browsing bins on west side (-9.2, 1.4 / 7.2).
  for(const [bi,bz] of [1.4,7.2].entries()){
   B(-9.2,.44,bz,2.2,.88,4.0,late?rust:oak)
   for(const sx of [-.65,0,.65]){
    for(let i=-4;i<=4;i++){
     const col=late?s(0x6d6558,7,.9):sleeves[(i+bi*2+6)%sleeves.length]
     B(-9.2+sx,1.02,bz+i*.38,.36,.34,.04,col)
    }
   }
   addObs(obstacles,-9.2,bz,2.45,4.25)
  }

  // Open-framed camera & turntable counter at (3.6, 4.8) facing west (-x) with МАГАЗИН (121).
  B(3.6,.44,4.8,1.7,.88,6.2,late?rust:blue)
  B(3.6,.91,4.8,1.82,.06,6.32,cream)
  for(const pz of [2.0,4.8,7.6])B(2.82,1.25,pz,.04,.64,.04,chrome)
  B(2.82,1.57,4.8,.05,.04,5.6,chrome)
  for(const pz of [2.2,7.4])C(2.82,1.56,pz,.04,1.38,chrome)
  B(2.82,2.25,4.8,.08,.44,5.4,late?rust:blue)
  S(2.76,2.25,4.8,2.4,.34,121,rot(-H),late?.2:.9)
  if(!late){
   // Black Зеніт cameras with chrome lenses & Вега turntables.
   for(const cz of [2.9,3.8,4.7]){
    B(3.45,1.02,cz,.18,.14,.22,dark)
    C(3.32,1.02,cz,.05,.12,chrome,rot(0,0,H))
   }
   for(const tz of [6.0,7.0]){
    B(3.55,1.0,tz,.48,.12,.42,oak)
    C(3.55,1.08,tz,.17,.03,dark)
   }
  }
  addObs(obstacles,3.6,4.8,1.95,6.45)

  // 2 listening-booth consoles on north-west side (-5.6 / -9.2, -1.6).
  for(const lx of [-9.2,-5.6]){
   B(lx,.52,-1.6,1.3,1.04,.95,late?rust:oak)
   C(lx,1.12,-1.6,.18,.04,dark)
   B(lx,1.28,-1.25,.85,.42,.08,late?rust:emerald)
   addObs(obstacles,lx,-1.6,1.5,1.2)
  }
  return true
 }

 return false
}
