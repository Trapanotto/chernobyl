// Municipal Steam Laundry (209878495), Fish Store "Okean" (84141756),
// Household Goods Lenina 29A (443441970) and Florist & Gifts Lenina 12A (231386600).
// Footprints derive from OSM; interiors, fixtures and merchandise are model studies.
import {surface as s} from './geometry.js'
import {PI,rot} from './math.js'
const H=PI/2

export const steamLaundry={id:209878495}
export const okeanFish={id:84141756}
export const householdLenina={id:443441970}
export const floristLenina={id:231386600}

const oak=s(0x8d5f36,27,.46,.12,.45)
const cream=s(0xe2dccb,3,.56,.06,.34)
const enamel=s(0xe2e0d4,3,.42,.08,.35)
const dark=s(0x222628,9,.36,.24,.36)
const rust=s(0x7a472d,22,.78,.34,.45)
const steel=late=>s(late?0x6f4b36:0x9ca4a6,late?4:2,.36,.68,.4)
const chrome=s(0xc8cfd2,2,.24,.78,.38)
const brass=s(0xc49c54,2,.32,.68,.4)
const copper=s(0xa86f42,2,.34,.62,.4)
const sea=s(0x2c6e80,3,.44,.14,.34)
const water=s(0x3a8a9c,15,.16,.48,.32)
const red=s(0xb53226,3,.44,.08,.35)
const blue=s(0x2e6491,3,.44,.08,.35)
const yellow=s(0xe2b02c,3,.42,.12,.38)
const ivory=s(0xede9dc,3,.48,.04,.32)
const leaf=s(0x3e6f38,3,.68,.04,.45)
const silver=s(0xb8c4c8,2,.28,.72,.36)
const cobalt=s(0x284e8c,3,.34,.24,.35)
const amber=s(0xd88e28,3,.34,.2,.35)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function laundryLeninaRoom(spec,c,k){
 const {b,B,C,L,S,m,f,late,obstacles}=spec
 const id=m.b.id
 const st=steel(late)

 // --- 1) Stadtbadehaus & Dampfwäscherei · Druschby Narodiw 6 (209878495) ---
 if(id===steamLaundry.id&&f===0&&c.i===0){
  // 3 Industrial Horizontal-Drum Washing Machines (КП-214) at x=4.2, z in [1.5, 5.0, 8.5].
  B(4.2,.11,5.0,1.95,.22,9.4,late?rust:cream)
  for(const wz of [1.5,5.0,8.5]){
   C(4.2,1.02,wz,.76,1.65,st,rot(0,0,H))
   C(3.35,1.02,wz,.48,.08,dark,rot(0,H))
   b.shape('ring',3.31,1.02,wz,.94,.06,.94,chrome,rot(0,H))
   // Overhead steam drop pipe & red shutoff valve.
   C(4.2,2.08,wz,.07,1.0,st)
   b.shape('ring',4.2,1.92,wz-.14,.28,.04,.28,red,rot(0,H))
  }
  L([4.2,2.55,.8],[4.2,2.55,9.2],.11,st)
  addObs(obstacles,4.2,5.0,2.1,9.6)

  // 6-m Steam Flatwork Ironer / Mangle Roller (КВ-200) at (9.8, 5.0).
  B(9.8,.52,5.0,2.4,1.04,6.2,late?rust:enamel)
  for(const rx of [9.35,10.25])C(rx,1.18,5.0,.28,5.8,chrome,rot(0,H))
  if(!late){
   // Crisp white cotton bedsheet feeding over the chrome rollers and draping visibly down the west apron.
   B(9.8,1.52,5.0,1.48,.055,5.0,ivory)
   B(9.05,1.22,5.0,.05,0.62,4.8,ivory,rot(0,0,.18))
   B(8.78,1.12,5.2,.38,.28,2.2,ivory)
   B(10.8,.84,5.0,.42,.22,2.6,ivory)
  }
  addObs(obstacles,9.8,5.0,2.55,6.35)

  // 2 rolling canvas linen carts visible in the central aisle between washers and ironer.
  for(const [cx,cz] of [[6.9,9.6],[6.9,7.2]]){
   B(cx,.48,cz,1.1,.52,.84,late?s(0x6e6456,28,.9):ivory)
   for(const lx of [-.48,.48])for(const lz of [-.34,.34])C(cx+lx,.12,cz+lz,.1,.06,dark,rot(0,H))
   addObs(obstacles,cx,cz,1.3,1.0)
  }
  return true
 }

 // --- 2) Fischgeschäft "Okean" · Kurtschatowa 35A (84141756) ---
 if(id===okeanFish.id&&f===0&&c.i===0){
  // Hollow 4-walled tiled Live-Fish Aquarium Basin (Жива риба) at (-12.6, 2.2).
  const wallMat=late?rust:sea
  B(-12.6,.08,2.2,2.3,.16,6.2,late?s(0x524b42,6,.9):dark)
  for(const sx of [-1.07,1.07])B(-12.6+sx,.46,2.2,.16,.92,6.2,wallMat)
  for(const sz of [-3.02,3.02])B(-12.6,.46,2.2+sz,2.3,.92,.16,wallMat)
  if(!late){
   B(-12.6,.74,2.2,1.98,.04,5.88,water)
   L([-12.6,1.18,-.7],[-12.6,1.18,5.1],.035,copper)
   for(let i=-3;i<=3;i++){
    b.shape('pillow',-12.6+(i%2?.35:-.3),.8,2.2+i*.74,.14,.08,.36,silver,rot(i*.2))
   }
  }
  addObs(obstacles,-12.6,2.2,2.45,6.35)

  // Open-framed Chilled Seafood & Caviar Counter (NO opaque front glass!) at (-2.8, 3.2).
  B(-2.8,.44,3.2,1.06,.88,6.2,late?rust:sea)
  B(-2.8,.9,3.2,1.14,.06,6.28,cream)
  for(const fz of [.15,3.2,6.25]){
   B(-2.8,1.26,fz,.88,.68,.05,chrome)
   B(-3.26,1.26,fz,.04,.68,.04,chrome)
  }
  B(-2.8,1.6,3.2,.92,.05,6.2,chrome)
  B(-2.8,1.22,3.2,.72,.04,6.1,ivory)
  if(!late){
   for(let i=-4;i<=4;i+=2){
    b.shape('pillow',-2.85,1.04,3.2+i*.58,.24,.09,.42,silver,rot(.15*i))
    C(-2.78,1.3,3.2+i*.58,.1,.1,i%4?blue:red)
   }
   B(-2.8,1.76,5.6,.24,.28,.34,ivory)
  }
  // Overhead maritime-blue fascia carrying МАГАЗИН (121) facing west (-x).
  for(const pz of [.5,5.9])C(-2.35,1.56,pz,.04,1.38,chrome)
  B(-2.35,2.25,3.2,.08,.44,5.8,late?rust:blue)
  S(-2.41,2.25,3.2,2.4,.34,121,rot(-H),late?.2:.9)
  addObs(obstacles,-2.8,3.2,1.25,6.35)

  // Canned-seafood pyramid gondola at (-12.6, -4.2).
  B(-12.6,.46,-4.2,2.0,.92,3.3,late?rust:cream)
  if(!late)for(let i=-2;i<=2;i++)C(-12.6,1.04,-4.2+i*.56,.14,.18,i%2?blue:red)
  addObs(obstacles,-12.6,-4.2,2.25,3.55)
  return true
 }

 // --- 3) Haushaltswaren · Lenina 29A (443441970) ---
 if(id===householdLenina.id&&f===0&&c.i===0){
  // 2 stepped freestanding enamelware & samovar islands.
  for(const ix of [-4.6,4.6]){
   B(ix,.42,-.4,1.86,.84,4.5,late?rust:cream)
   B(ix,.94,-.4,1.24,.24,4.3,late?rust:oak)
   if(!late)for(let i=-3;i<=3;i++){
    const pz=-.4+i*.58
    C(ix-.45,.96,pz,.16,.2,i%2?red:blue)
    C(ix+.45,.96,pz,.13,.28,st)
    if(i%2===0){
     C(ix,1.22,pz,.1,.28,brass)
     C(ix,1.4,pz,.06,.08,brass)
    }
   }
   addObs(obstacles,ix,-.4,2.05,4.75)
  }
  // Open-framed Hardware, Paint & Tool Counter at (0, 3.5) with МАГАЗИН sign (121).
  B(0,.44,3.5,6.2,.88,1.02,late?rust:blue)
  B(0,.9,3.5,6.28,.06,1.1,cream)
  if(!late)for(let i=-4;i<=4;i++){
   C(i*.58,1.05,3.5,.11,.24,i%2?yellow:red)
  }
  B(2.4,1.06,3.5,.42,.28,.36,dark)
  for(const px of [-2.4,2.4])C(px,1.56,3.92,.04,1.38,chrome)
  B(0,2.25,3.92,5.0,.44,.08,late?rust:red)
  S(0,2.25,3.86,2.4,.34,121,rot(PI),late?.2:.9)
  addObs(obstacles,0,3.5,6.35,1.18)
  return true
 }

 // --- 4) Blumen & Geschenke · Lenina 12A (231386600) ---
 if(id===floristLenina.id&&f===0&&c.i===0){
  // 3-tier terraced cut-flower bucket cascade at (-3.6, 0.5).
  for(let t=0;t<3;t++){
   const tx=-4.2+t*.58,ty=.34+t*.28
   B(tx,ty/2,.5,.54,ty,3.9,late?rust:cream)
   for(let i=-3;i<=3;i++){
    const fz=.5+i*.52
    C(tx,ty+.14,fz,.13,.28,st)
    if(!late){
     C(tx,ty+.42,fz,.04,.32,leaf)
     b.shape('globe',tx,ty+.58,fz,.22,.16,.22,i%2?red:yellow)
    }else if(i%2===0){
     C(tx,ty+.34,fz,.02,.2,s(0x6b5c3e,4,.9))
    }
   }
  }
  addObs(obstacles,-3.6,.5,2.05,4.15)

  // Stepped ceramic vase, crystal & gift island at (3.6, 0.5).
  B(3.6,.42,.5,1.86,.84,3.9,late?rust:cream)
  B(3.6,.94,.5,1.18,.24,3.7,late?rust:oak)
  if(!late)for(let i=-2;i<=2;i++){
   const gz=.5+i*.66
   C(3.6-.42,1.02,gz,.11,.32,i%2?cobalt:amber)
   B(3.6+.42,.98,gz,.28,.22,.28,i%2?red:ivory)
   C(3.6,1.22,gz,.1,.28,i%2?ivory:cobalt)
  }
  addObs(obstacles,3.6,.5,2.05,4.15)

  // Florist wrapping & cash counter at (0, 3.1).
  B(0,.44,3.1,4.4,.88,.94,late?rust:oak)
  B(0,.9,3.1,4.48,.06,1.02,cream)
  B(1.5,1.04,3.1,.4,.26,.34,dark)
  if(!late){
   C(-1.5,1.04,3.1,.14,.22,copper)
   b.shape('globe',-1.5,1.28,3.1,.34,.32,.34,leaf)
   C(-.4,.98,3.1,.06,.86,ivory,rot(0,0,H))
  }
  addObs(obstacles,0,3.1,4.55,1.08)
  return true
 }

 return false
}
