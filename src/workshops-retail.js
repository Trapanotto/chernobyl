// Building Material Depot (84141704), City Archive & Cadastre (84141747),
// Shoe & Leather Store "Wzutja" (84141909) and Watch/Jewelry/Optics Salon "Rubin" (529047114).
// Footprints derive from OSM; interiors, fixtures and merchandise are model studies.
import {surface as s} from './geometry.js'
import {PI,rot} from './math.js'
const H=PI/2

export const buildingDepot={id:84141704}
export const cityArchive={id:84141747}
export const shoeStore={id:84141909}
export const jewelryWatch={id:529047114}

const oak=s(0x8d5f36,27,.46,.12,.45)
const darkWood=s(0x523620,27,.52,.1,.4)
const pine=s(0xc49f66,27,.64,.04,.46)
const cream=s(0xe2dccb,3,.56,.06,.34)
const ivory=s(0xede9dc,3,.48,.04,.32)
const dark=s(0x222628,9,.36,.24,.36)
const rust=s(0x7a472d,22,.78,.34,.45)
const steel=late=>s(late?0x6f4b36:0x9ca4a6,late?4:2,.36,.68,.4)
const chrome=s(0xc8cfd2,2,.24,.78,.38)
const brass=s(0xc49c54,2,.32,.68,.4)
const red=s(0xb53226,3,.44,.08,.35)
const crimson=s(0x842026,28,.82,.04,.44)
const blue=s(0x2e6491,3,.44,.08,.35)
const emerald=s(0x2a764c,3,.52,.08,.36)
const yellow=s(0xe2b02c,3,.42,.12,.38)
const concrete=s(0x9a978f,0,.8,.04,.3)
const leather=s(0x5c3622,3,.42,.12,.36)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function workshopsRetailRoom(spec,c,k){
 const {b,B,C,L,S,m,f,late,obstacles}=spec
 const id=m.b.id
 const st=steel(late)

 // --- 1) Baustoff- & Holzdepot · Prospekt Budiwelnykiw 3 (84141704) ---
 if(id===buildingDepot.id&&f===0&&c.i===0){
  // Stacked pine timber & birch plywood packs on west side (-13.2, -3.2 / 1.8).
  for(const tz of [-3.2,1.8]){
   for(const sx of [-1.8,0,1.8])B(-13.2+sx,.12,tz,.24,.24,1.8,darkWood)
   for(let tier=0;tier<4;tier++){
    B(-13.2,.38+tier*.3,tz,5.1,.24,1.85,late?s(0x745d42,27,.86):tier%2?pine:oak)
   }
   addObs(obstacles,-13.2,tz,5.4,2.2)
  }

  // Palletized bagged cement & ceramic wall-tile crates on east-south side (6.8, 2.0).
  B(6.8,.12,2.0,5.0,.24,2.1,pine)
  for(let i=-2;i<=2;i++){
   for(let r=0;r<3;r++){
    B(6.8+i*.95,.36+r*.26,2.0,.82,.22,1.55,i<1?concrete:late?rust:cream)
   }
  }
  addObs(obstacles,6.8,2.0,5.2,2.4)

  // Circular timber saw & masonry workbench on east-north side (6.8, -3.2).
  B(6.8,.44,-3.2,4.1,.88,1.55,late?rust:oak)
  B(5.6,.94,-3.2,1.3,.06,1.25,st)
  C(5.6,1.02,-3.2,.24,.03,chrome,rot(0,H))
  if(!late){
   B(7.7,.98,-3.2,1.4,.12,.8,pine)
  }
  addObs(obstacles,6.8,-3.2,4.4,1.8)
  return true
 }

 // --- 2) Stadtarchiv & Katasteramt · Druschby Narodiw 2B (84141747) ---
 if(id===cityArchive.id&&f===0&&c.i===0){
  const binders=[red,blue,emerald,oak,yellow,ivory]
  // 4 tall steel archive shelving rows (-4.4/4.4, -7.2/-1.6).
  for(const rx of [-4.4,4.4])for(const rz of [-7.2,-1.6]){
   B(rx,1.18,rz,4.0,2.36,1.1,late?rust:st)
   for(const ty of [.52,1.1,1.68]){
    for(let i=-6;i<=6;i++){
     const col=late?s(0x6d6354,7,.9):binders[(i+13)%binders.length]
     B(rx+i*.29,ty+.18,rz,.24,.34,.96,col)
    }
   }
   addObs(obstacles,rx,rz,4.2,1.4)
  }

  // Oak blueprint reading table & flat-file map chest at (-4.4, 5.2).
  B(-4.4,.42,5.2,3.1,.84,1.5,late?rust:oak)
  if(!late){
   B(-4.8,.88,5.2,1.6,.03,1.0,s(0x4b8ca8,3,.6))
   C(-3.4,1.06,4.9,.04,.38,chrome)
   C(-3.4,1.26,4.9,.16,.1,emerald)
  }
  addObs(obstacles,-4.4,5.2,3.4,1.8)

  // Archivist's desk & card-index cabinet at (4.4, 5.2).
  B(4.4,.42,5.2,2.8,.84,1.2,late?rust:darkWood)
  B(5.2,1.08,5.2,.86,.52,.62,late?rust:oak)
  if(!late)B(3.6,.88,5.2,.52,.04,.38,ivory)
  addObs(obstacles,4.4,5.2,3.2,1.6)
  return true
 }

 // --- 3) Schuh- & Lederwarenhaus "Wzutja" (84141909) ---
 if(id===shoeStore.id&&f===0&&c.i===0){
  // 2 stepped open shoe-display gondolas (-6.0, -3.6 / 5.2).
  for(const gz of [-3.6,5.2]){
   B(-6.0,.38,gz,1.9,.76,3.9,late?rust:oak)
   B(-6.0,.94,gz,1.15,.36,3.7,late?rust:cream)
   if(!late)for(let i=-3;i<=3;i++){
    const sz=gz+i*.48
    for(const sx of [-.68,.68]){
     B(-6.0+sx,.82,sz,.28,.12,.14,i%2?leather:dark)
     B(-6.0+sx,.82,sz+.18,.28,.12,.14,i%2?leather:dark)
    }
    B(-6.0,1.18,sz,.28,.14,.16,i%2?red:blue)
   }
   addObs(obstacles,-6.0,gz,2.2,4.2)
  }

  // 2 padded try-on benches with angled low floor mirrors (-2.4, -4.4 / 5.4).
  for(const bz of [-4.4,5.4]){
   B(-2.4,.24,bz,1.2,.48,.52,late?rust:red)
   B(-2.4,.52,bz+.3,1.2,.48,.06,chrome,rot(-.18))
   addObs(obstacles,-2.4,bz,1.4,.8)
  }

  // Open-framed shoe-box sales counter at (1.2, 0.8) facing west (-x) with МАГАЗИН (121).
  B(1.2,.44,.8,1.4,.88,4.9,late?rust:oak)
  B(1.2,.91,.8,1.52,.06,5.02,cream)
  if(!late){
   for(const [bz,col] of [[-1.0,ivory],[-.4,blue],[.2,yellow],[.8,ivory]]){
    B(1.2,1.06,bz,.44,.22,.32,col)
   }
   B(1.25,1.06,2.4,.4,.28,.36,dark)
  }
  for(const pz of [-1.4,3.0])C(.52,1.56,pz,.04,1.38,chrome)
  B(.52,2.25,.8,.08,.44,4.8,late?rust:red)
  S(.46,2.25,.8,2.4,.34,121,rot(-H),late?.2:.9)
  addObs(obstacles,1.2,.8,1.6,5.2)
  return true
 }

 // --- 4) Uhren-, Schmuck- & Optik-Salon "Rubin" (529047114) ---
 if(id===jewelryWatch.id&&f===0&&c.i===0){
  // 2 open-framed velvet-lined jewelry & watch showcase counters (NO opaque glass!).
  for(const [cx,sgn] of [[-4.6,1],[4.6,-1]]){
   B(cx,.44,.8,1.6,.88,5.3,late?rust:darkWood)
   B(cx,.91,.8,1.7,.06,5.4,cream)
   for(const pz of [-1.6,.8,3.2])B(cx+sgn*.76,1.22,pz,.04,.58,.04,chrome)
   B(cx+sgn*.76,1.52,.8,.05,.04,4.9,chrome)
   B(cx,.96,.8,1.1,.05,4.8,late?rust:crimson)
   if(!late){
    for(let i=-3;i<=3;i++){
     const pz=.8+i*.64
     B(cx,1.01,pz,.34,.05,.38,i%2?brass:chrome)
     C(cx-.2,1.05,pz,.06,.04,i%2?ivory:brass)
    }
   }
   addObs(obstacles,cx,.8,1.8,5.6)
  }

  // Master watchmaker's repair bench & grand pendulum wall clock on south side (0, 4.2).
  B(0,.44,4.2,3.9,.88,1.2,late?rust:oak)
  B(0,1.62,4.68,.64,1.56,.34,late?rust:darkWood)
  C(0,2.04,4.49,.22,.04,ivory,rot(0,H))
  for(const px of [-1.8,1.8])C(px,1.56,3.68,.04,1.38,chrome)
  B(0,2.25,3.68,3.8,.44,.08,late?rust:crimson)
  S(0,2.25,3.62,2.4,.34,121,rot(PI),late?.2:.9)
  addObs(obstacles,0,4.2,4.2,1.4)
  return true
 }

 return false
}
