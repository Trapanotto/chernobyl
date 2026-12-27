// Electronics Plant Jupiter Bldg 2 (84141569), Pipe Fabrication Combine (84141499),
// Riverside Dormitory Naberezhna 1 (84141693) and Travel Bureau Sputnik (9198640).
// Footprints derive from OSM; interiors, fixtures and equipment are model studies.
import {surface as s} from './geometry.js'
import {PI,rot} from './math.js'
const H=PI/2

export const electronicsPlant={id:84141569}
export const pipeCombine={id:84141499}
export const riverDorm={id:84141693}
export const sputnikBureau={id:9198640}

const oak=s(0x8d5f36,27,.46,.12,.45)
const darkWood=s(0x523620,27,.52,.1,.4)
const soil=s(0x463628,6,.94,0,.45)
const leaf=s(0x3b6e35,3,.68,.04,.45)
const cream=s(0xe2dccb,3,.56,.06,.34)
const ivory=s(0xede9dc,3,.48,.04,.32)
const dark=s(0x222628,9,.36,.24,.36)
const rust=s(0x7a472d,22,.78,.34,.45)
const steel=late=>s(late?0x6f4b36:0x9ca4a6,late?4:2,.36,.68,.4)
const chrome=s(0xc8cfd2,2,.24,.78,.38)
const red=s(0xb53226,3,.44,.08,.35)
const primer=s(0x9a3d2b,3,.56,.18,.42)
const blue=s(0x2e6491,3,.44,.08,.35)
const orange=s(0xd97a26,3,.46,.06,.36)
const emerald=s(0x2a764c,3,.52,.08,.36)
const yellow=s(0xe2b02c,3,.42,.12,.38)
const slate=s(0x4c6368,3,.5,.26,.4)
const brass=s(0xc0975c,2,.32,.68,.46)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function milestoneCivicRoom(spec,c,k){
 const {b,B,C,L,S,m,f,late,obstacles}=spec
 const id=m.b.id
 const st=steel(late)

 // --- 1) Geräte- & Elektronikwerk „Jupiter“ · Bau 2 (84141569) ---
 if(id===electronicsPlant.id&&f===0&&c.i===0){
  for(const rx of [-20,14])for(const rz of [-4.6,4.6]){
   // Long precision assembly bench.
   B(rx,.44,rz,15.6,.88,2.2,late?rust:slate)
   B(rx,.91,rz,15.8,.08,2.4,late?rust:oak)
   // Overhead light / power bus-duct frame.
   for(const sx of [-6.8,0,6.8])B(rx+sx,1.98,rz,.12,2.1,.12,late?rust:st)
   L([rx-7.4,3.15,rz],[rx+7.4,3.15,rz],.1,late?rust:yellow)
   if(!late){
    for(let i=-2;i<=2;i++){
     const px=rx+i*2.8
     // Oscilloscope block & circuit-board tray.
     B(px,1.16,rz-.32,.56,.42,.44,cream)
     B(px,1.18,rz-.09,.3,.24,.03,emerald)
     B(px,1.02,rz+.48,.68,.08,.48,blue)
     C(px+.55,1.26,rz-.45,.04,.64,chrome)
     C(px+.55,1.58,rz-.45,.15,.08,emerald)
    }
   }
   addObs(obstacles,rx,rz,16.0,2.6)
  }
  return true
 }

 // --- 2) Rohrleitungs- & Montagekombinat (84141499) ---
 if(id===pipeCombine.id&&f===0&&c.i===0){
  // West heavy steel pipe rack.
  for(const tx of [-31.5,-26.0,-20.5])B(tx,.56,-1.0,.46,1.12,2.5,late?rust:yellow)
  const pm1=late?rust:blue,pm2=late?rust:primer
  for(const [py,pz,mat] of [[1.35,-1.6,pm1],[1.35,-.4,pm2],[1.85,-1.0,pm1]]){
   C(-26.0,py,pz,.28,13.4,mat,rot(0,H))
  }
  addObs(obstacles,-26.0,-1.0,14.0,2.8)
  // Center-east hydraulic pipe bender & welding stand.
  B(11.0,.52,-1.0,11.6,1.04,2.5,late?rust:slate)
  B(9.2,1.42,-1.0,3.2,.82,1.5,late?rust:blue)
  C(12.2,1.25,-1.0,.24,2.6,late?rust:chrome,rot(0,H))
  B(11.0,1.08,-2.28,11.4,.12,.06,yellow)
  B(15.6,1.05,-1.0,1.1,1.05,.9,late?rust:orange)
  addObs(obstacles,11.0,-1.0,12.0,2.8)
  // Overhead monorail hoist (no obstacle).
  L([-32.0,3.3,-1.0],[18.0,3.3,-1.0],.16,late?rust:yellow)
  B(-7.0,3.04,-1.0,.82,.4,.62,late?rust:slate)
  L([-7.0,2.84,-1.0],[-7.0,2.15,-1.0],.03,chrome)
  return true
 }

 // --- 3) Ufer-Wohnheim · Nabereschna 1 (84141693) ---
 if(id===riverDorm.id&&f===0&&c.i===6){
  // NE concierge desk (Вахта).
  B(-6.65,.46,-2.1,.92,.92,1.12,late?rust:darkWood)
  if(!late){
   B(-6.32,1.38,-2.1,.08,.72,.68,oak)
   C(-6.65,1.04,-1.85,.04,.24,brass)
   C(-6.65,1.18,-1.85,.12,.08,emerald)
  }
  addObs(obstacles,-6.65,-2.1,1.0,1.2)
  // NW mail & notice cabinet.
  B(-10.15,.9,-2.1,.9,1.8,1.12,late?rust:oak)
  if(!late)B(-9.68,1.32,-2.1,.05,.72,.82,red)
  addObs(obstacles,-10.15,-2.1,1.0,1.2)
  // SW lobby bench & rubber-plant tub.
  B(-10.15,.24,2.15,.62,.48,.92,late?rust:oak)
  B(-10.15,.28,2.78,.48,.56,.48,late?rust:darkWood)
  B(-10.15,.57,2.78,.4,.05,.4,soil)
  if(!late){
   C(-10.15,.92,2.78,.04,.68,darkWood)
   b.shape('globe',-10.15,1.28,2.78,.32,.26,.32,leaf)
  }
  addObs(obstacles,-10.15,2.3,1.0,1.4)
  // SE payphone booth & potted ficus.
  B(-6.65,1.08,2.15,.82,2.16,.78,late?rust:blue)
  if(!late)B(-6.65,1.26,2.15,.36,.44,.22,cream)
  B(-6.65,.28,2.78,.48,.56,.48,late?rust:darkWood)
  if(!late){
   C(-6.65,.92,2.78,.04,.68,darkWood)
   b.shape('globe',-6.65,1.26,2.78,.3,.24,.3,leaf)
  }
  addObs(obstacles,-6.65,2.3,1.0,1.4)
  return true
 }

 // --- 4) Reise- & Kulturbüro „Sputnik“ · Kurtschatowa 10A (9198640) ---
 if(id===sputnikBureau.id&&f===0&&c.i===1){
  // West exhibition & travel poster counter.
  B(-18.9,.46,1.5,1.1,.92,5.4,late?rust:oak)
  if(!late){
   for(let i=-1;i<=1;i++){
    B(-19.25,1.45,1.5+i*1.6,.12,.92,1.15,i===0?blue:i<0?orange:emerald)
    B(-18.65,.98,1.5+i*1.6,.34,.12,.44,ivory)
   }
  }
  addObs(obstacles,-18.9,1.5,1.2,5.6)
  // East booking counter with desk globe & timetable board.
  B(-14.7,.46,1.5,1.1,.92,5.4,late?rust:darkWood)
  if(!late){
   C(-14.7,1.08,.2,.05,.28,brass)
   b.shape('globe',-14.7,1.32,.2,.22,.22,.22,blue)
   B(-14.32,1.48,2.6,.08,.86,1.45,cream)
   for(const tz of [1.2,2.4])B(-14.85,.97,tz,.38,.08,.5,ivory)
  }
  addObs(obstacles,-14.7,1.5,1.2,5.6)
  // South panoramic USSR route map & display pedestal.
  B(-16.8,.44,5.35,3.6,.88,1.0,late?rust:darkWood)
  if(!late){
   B(-16.8,1.65,5.72,3.1,1.3,.1,cream)
   B(-16.8,1.65,5.66,2.85,1.06,.04,blue)
   B(-16.5,1.72,5.63,.9,.28,.04,red)
   B(-16.8,1.06,5.35,1.2,.36,.42,dark)
  }
  addObs(obstacles,-16.8,5.35,3.8,1.1)
  return true
 }

 return false
}
