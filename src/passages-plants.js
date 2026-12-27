// Shopping Passage & Kiosk Gallery (279247074), Citrus & Palm Greenhouse (279299679),
// Savings Bank / Oschadkasa (531017928) and Steel Fabrication Plant (84141582).
// Footprints derive from OSM; interiors, fixtures and equipment are model studies.
import {surface as s} from './geometry.js'
import {PI,rot} from './math.js'

export const passageGallery={id:279247074}
export const palmHouse={id:279299679}
export const savingsBank={id:531017928}
export const steelPlant={id:84141582}

const oak=s(0x8d5f36,27,.46,.12,.45)
const darkWood=s(0x523620,27,.52,.1,.4)
const brick=s(0x8c4e3b,22,.78,.04,.45)
const soil=s(0x463628,6,.94,0,.45)
const leaf=s(0x3b6e35,3,.68,.04,.45)
const palmLeaf=s(0x2d6229,3,.66,.04,.45)
const cream=s(0xe2dccb,3,.56,.06,.34)
const ivory=s(0xede9dc,3,.48,.04,.32)
const paper=s(0xd8d0ba,7,.84,.02,.38)
const brass=s(0xc0975c,2,.32,.68,.46)
const chrome=s(0xc8cfd2,2,.24,.78,.38)
const rust=s(0x7a472d,22,.78,.34,.45)
const steel=late=>s(late?0x6f4b36:0x9ca4a6,late?4:2,.36,.68,.4)
const red=s(0xb53226,3,.44,.08,.35)
const primer=s(0x9a3d2b,3,.56,.18,.42)
const blue=s(0x2e6491,3,.44,.08,.35)
const orange=s(0xd97a26,3,.46,.06,.36)
const emerald=s(0x2a764c,3,.52,.08,.36)
const yellow=s(0xe2b02c,3,.42,.12,.38)
const slate=s(0x4c6368,3,.5,.26,.4)
const dryStalk=s(0x6b5c3e,4,.9)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function passagesPlantsRoom(spec,c,k){
 const {b,B,C,L,S,m,f,late,obstacles}=spec
 const id=m.b.id
 const st=steel(late)

 // --- 1) Einkaufspassage & Kioskgalerie · Entusiastiw 2 (279247074) ---
 if(id===passageGallery.id&&f===0&&c.i===0){
  const kiosks=[
   [-8.2,-2.5,blue,0],
   [2.8,1.15,red,1],
   [15.5,1.15,emerald,2]
  ]
  for(const [kx,kz,trim,kind] of kiosks){
   const w=4.4,d=1.3
   // Open-framed kiosk: lower counter, four corner posts, canopy fascia.
   B(kx,.46,kz,w,.92,d,late?rust:oak)
   for(const px of [-w/2+.12,w/2-.12])for(const pz of [-d/2+.12,d/2-.12]){
    B(kx+px,1.58,kz+pz,.12,1.34,.12,late?rust:darkWood)
   }
   B(kx,2.3,kz,w+.16,.24,d+.16,late?rust:trim)
   if(kind===0&&!late){
    // Sojuzpechat newspaper & magazine stacks.
    for(let i=-2;i<=2;i++)B(kx+i*.72,.99,kz,.52,.14,.44,i%2===0?ivory:paper)
    B(kx,1.34,kz-.44,3.4,.62,.1,paper)
   }else if(kind===1){
    // Confectionery kiosk with samovar urn, pastry trays and sign facing north.
    if(!late){
     for(const px of [-1.2,-.2,.8])B(kx+px,.98,kz,.68,.08,.48,cream)
     C(kx+1.6,1.24,kz,.18,.56,brass)
     C(kx+1.6,1.56,kz,.1,.1,brass)
    }
    S(kx,2.3,kz-d/2-.1,.96,.3,121,rot(PI))
   }else if(kind===2&&!late){
    // Haberdashery & perfumery ribbon spools and gift boxes.
    const cols=[red,yellow,blue,cream,orange]
    for(let i=0;i<5;i++)C(kx-1.4+i*.7,1.08,kz-.1,.14,.3,cols[i])
    for(let i=0;i<3;i++)B(kx-1.0+i*1.0,1.03,kz+.3,.36,.22,.28,i===1?emerald:ivory)
   }
   addObs(obstacles,kx,kz,w,d)
  }
  return true
 }

 // --- 2) Stadtgärtnerei · Zitrus- & Palmenhaus (279299679) ---
 if(id===palmHouse.id&&f===0&&c.i===0){
  for(const rx of [-6.8,6.8])for(const rz of [-3.0,3.0]){
   B(rx,.34,rz,8.4,.68,2.2,late?rust:brick)
   B(rx,.7,rz,8.0,.08,1.8,soil)
   for(let i=0;i<4;i++){
    const px=rx-2.7+i*1.8
    const citrus=i%2===1
    if(!late){
     C(px,1.15,rz,.09,.9,darkWood)
     if(citrus){
      b.shape('globe',px,1.72,rz,.62,.48,.62,leaf)
      b.shape('globe',px-.28,1.76,rz+.26,.1,.1,.1,orange)
      b.shape('globe',px+.26,1.64,rz-.24,.1,.1,.1,orange)
     }else{
      for(let a=0;a<5;a++){
       const ang=a*PI*.4
       b.shape('pillow',px+Math.cos(ang)*.42,1.92,rz+Math.sin(ang)*.42,.75,.14,.28,palmLeaf,rot(ang))
      }
     }
    }else{
     C(px,1.02,rz,.05,.62,dryStalk)
    }
   }
   L([rx-4.1,2.75,rz],[rx+4.1,2.75,rz],.03,st)
   for(const sx of [-3.2,0,3.2])L([rx+sx,2.75,rz],[rx+sx,3.25,rz],.02,st)
   addObs(obstacles,rx,rz,8.4,2.2)
  }
  return true
 }

 // --- 3) Sparkasse (Ощадкаса) · Lesi Ukrainky 28 (531017928) ---
 if(id===savingsBank.id&&f===0&&c.i===1){
  // East teller counter with open windows and thin brass divider bars.
  B(7.2,.52,0,1.4,1.04,4.4,late?rust:darkWood)
  for(const bz of [-2.1,-1.35,-.65,0,.65,1.35,2.1]){
   C(6.62,1.42,bz,.018,.78,late?rust:brass)
  }
  B(6.62,1.82,0,.08,.06,4.3,late?rust:oak)
  if(!late){
   for(const tz of [-1.4,0,1.4]){
    B(7.2,1.08,tz,.42,.08,.56,oak)
    B(7.52,1.12,tz+.22,.36,.16,.26,red)
    B(7.45,1.12,tz-.22,.28,.12,.38,ivory)
   }
  }
  addObs(obstacles,7.2,0,1.4,4.4)
  // North and south customer writing desks.
  for(const dz of [-2.4,2.4]){
   B(4.2,.44,dz,3.0,.88,.9,late?rust:oak)
   if(!late){
    for(const dx of [-.8,.8]){
     B(4.2+dx,.89,dz,.62,.02,.44,emerald)
     B(4.2+dx,.91,dz,.26,.02,.18,ivory)
    }
   }
   addObs(obstacles,4.2,dz,3.0,.9)
  }
  return true
 }

 // --- 4) Stahlbau- & Montagewerk (Металоконструкції) (84141582) ---
 if(id===steelPlant.id&&f===0&&c.i===0){
  // West heavy welding jigs with red-primed steel I-beam girders on trestles.
  for(const jz of [-5.2,5.2]){
   for(const tx of [-23.4,-18,-12.6])B(tx,.44,jz,.5,.88,2.6,late?rust:slate)
   // Steel I-beam girder (bottom flange, web, top flange).
   const bm=late?rust:primer
   B(-18,.94,jz,13.6,.12,.9,bm)
   B(-18,1.32,jz,13.6,.64,.16,bm)
   B(-18,1.7,jz,13.6,.12,.9,bm)
   // Welding transformer unit beside jig.
   B(-24.2,.56,jz+1.05,1.0,1.12,.82,late?rust:yellow)
   addObs(obstacles,-18,jz,14.0,3.2)
  }
  // East hydraulic plate shear and steel assembly bench.
  for(const pz of [-5.2,5.2]){
   B(14,.52,pz,12.0,1.04,3.0,late?rust:slate)
   if(pz<0){
    // Hydraulic plate shear uprights & crosshead.
    for(const sx of [9.6,18.4])B(sx,1.65,pz,1.1,2.2,2.4,late?rust:blue)
    B(14,2.55,pz,9.8,.55,1.8,late?rust:blue)
    B(14,2.25,pz-.92,9.2,.14,.06,yellow)
   }else{
    // Stacked rolled steel plates & gantry brackets.
    for(let i=0;i<4;i++)B(14,1.1+i*.12,pz,8.4,.09,2.1,i%2?st:chrome)
    B(14,1.65,pz+.8,10.2,1.2,.24,late?rust:yellow)
   }
   addObs(obstacles,14,pz,12.0,3.2)
  }
  // Overhead bridge crane beam across central aisle (no obstacle).
  L([-3.0,3.3,-9.6],[-3.0,3.3,9.6],.22,late?rust:yellow)
  B(-3.0,3.05,0,.95,.42,.75,late?rust:slate)
  L([-3.0,2.84,0],[-3.0,2.1,0],.03,chrome)
  return true
 }

 return false
}
