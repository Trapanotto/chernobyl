// City Library (279247068), Rose Greenhouse (278746301),
// Rowing & Ski Boathouse (776881697) and City 10-kV Transformer Substation (84141885).
// Footprints derive from OSM; interiors, fixtures and equipment are model studies.
import {surface as s} from './geometry.js'
import {PI,rot} from './math.js'
const H=PI/2

export const cityLibrary={id:279247068}
export const roseHouse={id:278746301}
export const rowingHall={id:776881697}
export const trafoStation={id:84141885}

const oak=s(0x8d5f36,27,.46,.12,.45)
const darkWood=s(0x523620,27,.52,.1,.4)
const brick=s(0x8c4e3b,22,.78,.04,.45)
const soil=s(0x463628,6,.94,0,.45)
const leaf=s(0x3b6e35,3,.68,.04,.45)
const cream=s(0xe2dccb,3,.56,.06,.34)
const ivory=s(0xede9dc,3,.48,.04,.32)
const dark=s(0x222628,9,.36,.24,.36)
const rust=s(0x7a472d,22,.78,.34,.45)
const steel=late=>s(late?0x6f4b36:0x9ca4a6,late?4:2,.36,.68,.4)
const chrome=s(0xc8cfd2,2,.24,.78,.38)
const copper=s(0xb57644,2,.34,.62,.4)
const red=s(0xb53226,3,.44,.08,.35)
const pink=s(0xd97d96,3,.52,.04,.36)
const blue=s(0x2e6491,3,.44,.08,.35)
const emerald=s(0x2a764c,3,.52,.08,.36)
const yellow=s(0xe2b02c,3,.42,.12,.38)
const slate=s(0x4c6368,3,.5,.26,.4)
const concrete=s(0x85827b,0,.76,.08,.23)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function commerceSportRoom(spec,c,k){
 const {b,B,C,L,S,m,f,late,obstacles}=spec
 const id=m.b.id
 const st=steel(late)

 // --- 1) Stadtbücherei & Lesesaal · Druschby Narodiw 4A (279247068) ---
 if(id===cityLibrary.id&&f===0&&c.i===0){
  const vols=[red,blue,emerald,oak,yellow,ivory]
  for(const rz of [-1.2,2.2,5.4]){
   B(-4.6,1.12,rz,4.0,2.24,1.0,late?rust:oak)
   for(const ty of [.48,1.04,1.6]){
    for(let i=-5;i<=5;i++){
     const col=late?s(0x6c6252,7,.9):vols[(i+11)%vols.length]
     B(-4.6+i*.34,ty+.18,rz,.26,.34,.92,col)
    }
   }
   addObs(obstacles,-4.6,rz,4.2,1.3)
  }
  // Reading tables with green banker's lamps (3.0, -3.2) & lending desk (3.0, 3.2).
  B(3.0,.42,-3.2,2.4,.84,3.6,late?rust:oak)
  if(!late){
   for(const lz of [-4.2,-2.2]){
    C(3.0,1.04,lz,.04,.36,chrome)
    C(3.0,1.24,lz,.16,.1,emerald)
   }
  }
  addObs(obstacles,3.0,-3.2,2.6,3.8)
  B(3.0,.44,3.2,2.4,.88,3.6,late?rust:darkWood)
  B(3.0,1.06,3.2,1.1,.42,1.2,late?rust:oak)
  addObs(obstacles,3.0,3.2,2.6,3.8)
  return true
 }

 // --- 2) Rosengärtnerei & Blumenhaus (278746301) ---
 if(id===roseHouse.id&&f===0&&c.i===0){
  for(const rx of [-6.6,6.6])for(const rz of [-3.4,3.4]){
   B(rx,.34,rz,8.0,.68,2.2,late?rust:brick)
   B(rx,.7,rz,7.6,.08,1.8,soil)
   for(let i=-3;i<=3;i++){
    const bx=rx+i*1.05
    if(!late){
     C(bx,.96,rz,.04,.46,leaf)
     b.shape('globe',bx,1.18,rz,.42,.26,.42,i%3===0?red:i%3===1?pink:yellow)
    }else{
     C(bx,.88,rz,.025,.32,s(0x6b5c3e,4,.9))
    }
   }
   L([rx-3.9,2.65,rz],[rx+3.9,2.65,rz],.03,st)
   addObs(obstacles,rx,rz,8.2,2.4)
  }
  B(0,.44,5.4,3.2,.88,1.0,late?rust:oak)
  addObs(obstacles,0,5.4,3.4,1.2)
  return true
 }

 // --- 3) Ruder- & Skibootshaus · Sportywna 11 (776881697) ---
 if(id===rowingHall.id&&f===0&&c.i===0){
  for(const rx of [-7.2,7.2]){
   for(const sx of [-3.4,0,3.4])B(rx+sx,1.05,-1.6,.18,2.1,1.3,late?rust:darkWood)
   for(const ty of [.68,1.62]){
    b.shape('pillow',rx,ty,-1.6,8.8,.36,.68,late?rust:ty<1?oak:blue)
    L([rx-3.2,ty+.24,-1.2],[rx+3.2,ty+.24,-1.2],.025,oak)
   }
   addObs(obstacles,rx,-1.6,9.4,1.8)
  }
  B(-7.8,.44,1.8,5.0,.88,1.1,late?rust:oak)
  addObs(obstacles,-7.8,1.8,5.2,1.3)
  B(7.8,.9,1.8,5.0,1.8,1.1,late?rust:blue)
  addObs(obstacles,7.8,1.8,5.2,1.3)
  return true
 }

 // --- 4) Stadt-Trafostation ТП-10 кВ (84141885) ---
 if(id===trafoStation.id&&f===0&&c.i===0){
  for(const tz of [-2.4,2.4]){
   B(2.8,.12,tz,2.0,.24,2.2,concrete)
   B(2.8,1.08,tz,1.55,1.68,1.85,late?rust:slate)
   for(const bz of [-.55,0,.55])C(2.8,2.18,tz+bz,.09,.52,cream)
   S(1.99,1.35,tz,.38,.38,11,rot(-H))
   addObs(obstacles,2.8,tz,2.2,2.4)
  }
  B(-.6,1.1,-3.5,3.4,2.2,1.0,late?rust:slate)
  S(-.6,1.52,-2.97,.36,.36,11)
  for(let p=0;p<3;p++)L([-2.2,2.85,-3.2+p*.3],[2.8,2.85,-2.4+p*.3],.035,copper)
  addObs(obstacles,-.6,-3.5,3.6,1.2)
  return true
 }

 return false
}
