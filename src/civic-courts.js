// Hospital 126 Diagnostics Wing (84141269), Youth Club Budivelnyk (84141282),
// People's Court & Legal Office (84141208) and ChNPP Construction HQ / UB ChAES (84141255).
// Footprints derive from OSM; interiors, fixtures and equipment are model studies.
import {surface as s} from './geometry.js'
import {PI,rot} from './math.js'

export const diagLab={id:84141269}
export const youthClub={id:84141282}
export const peoplesCourt={id:84141208}
export const buildAdmin={id:84141255}

const oak=s(0x8d5f36,27,.46,.12,.45)
const darkWood=s(0x523620,27,.52,.1,.4)
const cream=s(0xe2dccb,3,.56,.06,.34)
const ivory=s(0xede9dc,3,.48,.04,.32)
const white=s(0xebeae3,8,.34,.08,.3)
const dark=s(0x222628,9,.36,.24,.36)
const rust=s(0x7a472d,22,.78,.34,.45)
const chrome=s(0xc8cfd2,2,.24,.78,.38)
const brass=s(0xc0975c,2,.32,.68,.46)
const red=s(0xb53226,3,.44,.08,.35)
const blue=s(0x2e6491,3,.44,.08,.35)
const cyan=s(0x66a3c4,3,.5,.08,.36)
const amber=s(0xc47e2b,3,.42,.12,.38)
const emerald=s(0x2a764c,3,.52,.08,.36)
const slate=s(0x4c6368,3,.5,.26,.4)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function civicCourtsRoom(spec,c,k){
 const {B,C,L,m,f,late,obstacles}=spec
 const id=m.b.id

 // --- 1) Krankenhaus Nr. 126 · Diagnostik- & Laborbau (84141269) ---
 if(id===diagLab.id&&f===0&&c.i===9){
  // West hematology / pathology bench.
  B(-1.95,.46,-4.6,1.2,.92,3.1,late?rust:white)
  if(!late){
   for(const mz of [-5.5,-4.6]){
    C(-1.9,1.08,mz,.09,.32,dark)
    L([-1.9,1.22,mz],[-1.72,1.38,mz],.03,chrome)
   }
   C(-1.95,1.06,-3.6,.22,.28,cream)
  }
  addObs(obstacles,-1.95,-4.6,1.3,3.2)
  // East sterilization & reagent cabinet.
  B(1.95,.46,-4.6,1.2,.92,3.1,late?rust:white)
  B(1.95,1.62,-4.6,.95,1.2,2.9,late?rust:cream)
  if(!late){
   for(let i=-1;i<=1;i++)C(1.58,1.22,-4.6+i*.8,.08,.24,amber)
   B(1.85,1.08,-3.7,.45,.34,.52,chrome)
  }
  addObs(obstacles,1.95,-4.6,1.3,3.2)
  return true
 }

 // --- 2) Kultur- & Jugendklub „Budiwelnyk“ · Prospekt Budiwelnykiw 5 (84141282) ---
 if(id===youthClub.id&&f===0&&c.i===0){
  // West stage with red velvet backdrop & upright piano.
  B(-15.2,.24,-.7,4.2,.48,7.2,late?rust:darkWood)
  B(-17.15,1.65,-.7,.22,2.4,7.0,late?rust:red)
  if(!late){
   B(-15.6,.98,-2.4,.75,1.05,1.48,dark)
   C(-14.2,1.02,.4,.03,1.15,chrome)
  }
  addObs(obstacles,-15.2,-.7,4.4,7.4)
  // NW club lounge table.
  B(-8.5,.4,-3.5,4.4,.8,1.6,late?rust:oak)
  addObs(obstacles,-8.5,-3.5,4.6,1.8)
  // SW table-tennis table.
  B(-8.5,.38,2.2,4.2,.76,1.8,late?rust:emerald)
  if(!late){
   B(-8.5,.77,2.2,4.16,.02,.04,white)
   B(-8.5,.88,2.2,.04,.22,1.9,white)
  }
  addObs(obstacles,-8.5,2.2,4.6,2.0)
  // NE refreshment & vinyl bar.
  B(5.8,.48,-3.6,6.0,.96,1.6,late?rust:darkWood)
  if(!late){
   C(4.0,1.22,-3.6,.18,.52,brass)
   B(7.2,1.06,-3.6,.68,.2,.54,cream)
  }
  addObs(obstacles,5.8,-3.6,6.2,1.8)
  // SE chess / reading table.
  B(6.4,.4,2.2,5.0,.8,1.6,late?rust:oak)
  if(!late){
   for(const cx of [4.8,6.4,8.0])B(cx,.82,2.2,.52,.03,.52,ivory)
  }
  addObs(obstacles,6.4,2.2,5.2,1.8)
  return true
 }

 // --- 3) Volksgericht & Rechtsberatung · Lesi Ukrainky 5B (84141208) ---
 if(id===peoplesCourt.id&&f===0&&c.i===2){
  // South raised judge's bench with red cloth trim & wall crest.
  B(-11.69,.52,1.45,3.5,1.04,.92,late?rust:darkWood)
  if(!late){
   B(-11.69,.58,.97,3.4,.82,.04,red)
   for(const cx of [-12.7,-11.69,-10.68])B(cx,1.24,1.68,.48,.62,.1,darkWood)
   B(-11.69,2.05,1.92,.78,.78,.08,red)
   C(-11.69,2.05,1.87,.24,.04,brass,rot(PI/2))
  }
  addObs(obstacles,-11.69,1.45,3.6,1.0)
  // West counsel table & east witness/public bench.
  B(-13.85,.4,-.1,1.0,.8,1.5,late?rust:oak)
  addObs(obstacles,-13.85,-.1,1.1,1.6)
  B(-9.55,.26,-.1,1.0,.52,1.5,late?rust:oak)
  addObs(obstacles,-9.55,-.1,1.1,1.6)
  return true
 }

 // --- 4) Bauleitung & Projektierungsbüro (УБ ЧАЕС) · Druschby Narodiw 1A (84141255) ---
 if(id===buildAdmin.id&&f===0&&c.i===5){
  // West drafting boards (Кульман).
  for(const bz of [-10.2,-8.2]){
   B(-2.15,.52,bz,1.15,1.04,1.5,late?rust:slate)
   B(-2.15,1.16,bz,.96,.12,1.7,late?rust:oak)
   if(!late)B(-2.1,1.23,bz,.74,.02,1.3,cyan)
  }
  addObs(obstacles,-2.15,-9.2,1.4,4.2)
  // East blueprint flat-file cabinet & Prypjat scale-model table.
  B(2.15,.52,-10.2,1.25,1.04,1.9,late?rust:slate)
  B(2.15,.44,-8.1,1.25,.88,1.9,late?rust:darkWood)
  if(!late){
   B(2.15,.9,-8.1,1.08,.04,1.7,emerald)
   for(const [mx,mz,mh] of [[1.95,-8.4,.28],[2.3,-8.2,.36],[2.1,-7.75,.22],[2.35,-7.65,.18]]){
    B(mx,.92+mh/2,mz,.22,mh,.22,ivory)
   }
  }
  addObs(obstacles,2.15,-9.2,1.4,4.2)
  return true
 }

 return false
}
