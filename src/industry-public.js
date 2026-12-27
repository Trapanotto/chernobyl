// Guest House "Energetik" (776574365), Rail-Car & Loco Workshop Yaniv (278742840),
// Precast Concrete Plant (278742866) and Water Rescue Station OSVOD (279285775).
// Footprints derive from OSM; interiors, fixtures and equipment are model studies.
import {surface as s} from './geometry.js'
import {PI,rot} from './math.js'
const H=PI/2

export const guestHouse={id:776574365}
export const locoWorkshop={id:278742840}
export const precastPlant={id:278742866}
export const waterRescue={id:279285775}

const oak=s(0x8d5f36,27,.46,.12,.45)
const darkWood=s(0x523620,27,.52,.1,.4)
const cream=s(0xe2dccb,3,.56,.06,.34)
const ivory=s(0xede9dc,3,.48,.04,.32)
const dark=s(0x222628,9,.36,.24,.36)
const iron=s(0x3a3e42,2,.46,.58,.4)
const rust=s(0x7a472d,22,.78,.34,.45)
const steel=late=>s(late?0x6f4b36:0x9ca4a6,late?4:2,.36,.68,.4)
const chrome=s(0xc8cfd2,2,.24,.78,.38)
const brass=s(0xc49c54,2,.32,.68,.4)
const red=s(0xb53226,3,.44,.08,.35)
const orange=s(0xe06424,3,.42,.12,.36)
const blue=s(0x2e6491,3,.44,.08,.35)
const yellow=s(0xe2b02c,3,.42,.12,.38)
const concrete=s(0x9a978f,0,.8,.04,.3)
const leaf=s(0x3d6e38,3,.68,.04,.45)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function industryPublicRoom(spec,c,k){
 const {b,B,C,L,S,m,f,late,obstacles}=spec
 const id=m.b.id
 const st=steel(late)

 // --- 1) Gästehaus "Energetik" · Ognewa 2 (776574365) ---
 if(id===guestHouse.id&&f===0&&c.i===6){
  // Oak reception desk & key-pigeonhole rack along solid south wall (0, 6.0).
  B(0,.44,6.0,2.8,.88,.84,late?rust:oak)
  B(0,.91,6.0,2.92,.06,.96,cream)
  B(0,1.62,6.52,2.2,1.12,.16,late?rust:darkWood)
  for(let r=0;r<3;r++)for(let col=-3;col<=3;col++){
   B(col*.26,1.32+r*.28,6.42,.18,.18,.04,late?rust:brass)
  }
  if(!late){
   B(-.75,1.02,5.96,.24,.16,.24,red)
   B(.1,1.0,5.96,.42,.04,.32,ivory)
   C(0,2.38,6.44,.22,.05,ivory,rot(0,H))
  }
  addObs(obstacles,0,6.0,3.0,1.0)

  // Brass luggage trolley at (-1.4, 2.5).
  B(-1.4,.12,2.5,.82,.08,.62,late?rust:red)
  for(const sx of [-.38,.38])L([-1.4+sx,.14,2.5],[-1.4+sx*.4,1.25,2.5],.025,brass)
  L([-1.55,1.25,2.5],[-1.25,1.25,2.5],.025,brass)
  addObs(obstacles,-1.4,2.5,.9,.8)

  // Potted ficus at (1.4, 2.5).
  C(1.4,.22,2.5,.22,.44,late?rust:s(0x8a4d35,3,.7))
  if(!late){
   C(1.4,.72,2.5,.04,.64,darkWood)
   b.shape('globe',1.4,1.18,2.5,.58,.62,.58,leaf)
  }
  addObs(obstacles,1.4,2.5,.8,.8)
  return true
 }

 // --- 2) Waggon- & Lokwerkstatt Janow (278742840) ---
 if(id===locoWorkshop.id&&f===0&&c.i===0){
  // Flush steel railway rails along z=1.6 (zero obstacle).
  for(const rz of [.84,2.36])B(-3.0,.03,rz,24.8,.06,.12,late?rust:iron)

  // 2 heavy railway bogie wheelsets (Колісні пари) on wooden chocks at (-10.5 / 3.2, 1.6).
  for(const wx of [-10.5,3.2]){
   C(wx,.52,1.6,.12,1.8,late?rust:iron,rot(0,H))
   for(const dz of [-.76,.76]){
    C(wx,.52,1.6+dz,.52,.16,late?rust:iron,rot(0,H))
    B(wx,.1,1.6+dz+.56,.42,.2,.26,oak)
   }
   C(wx+1.2,.52,1.6,.12,1.8,late?rust:iron,rot(0,H))
   for(const dz of [-.76,.76])C(wx+1.2,.52,1.6+dz,.52,.16,late?rust:iron,rot(0,H))
   addObs(obstacles,wx+.6,1.6,3.4,2.4)
  }

  // Rail-car axle lathe & welding rectifier at (-10.5, -2.8).
  B(-10.5,.48,-2.8,3.9,.96,1.4,late?rust:s(0x3a6468,3,.52))
  C(-10.5,1.28,-2.8,.22,2.6,st,rot(0,0,H))
  B(-8.9,.42,-2.8,.78,.84,.78,late?rust:blue)
  addObs(obstacles,-10.5,-2.8,4.2,1.8)

  // Heavy parts workbench at (3.2, -3.2).
  B(3.2,.44,-3.2,4.1,.88,1.3,late?rust:darkWood)
  B(2.2,1.04,-3.2,.32,.26,.28,iron)
  B(4.4,1.04,-3.2,.68,.3,.42,late?rust:yellow)
  addObs(obstacles,3.2,-3.2,4.4,1.6)

  // Overhead yellow 10-t bridge girder crane (above head height).
  B(-3.0,3.25,0,.38,.44,9.8,late?rust:yellow)
  L([-3.0,3.02,1.6],[-3.0,2.35,1.6],.03,iron)
  B(-3.0,2.25,1.6,.32,.28,.28,late?rust:yellow)
  return true
 }

 // --- 3) Betonfertigteilwerk (ЗБВ) · Baukombinat (278742866) ---
 if(id===precastPlant.id&&f===0&&c.i===0){
  // 2 heavy steel precast concrete wall-panel casting molds (Касетна установка).
  for(const mz of [-2.6,2.6]){
   B(-13.5,.68,mz,6.5,1.36,1.9,late?rust:iron)
   for(const dz of [-.52,0,.52])B(-13.5,.92,mz+dz,6.1,1.1,.28,concrete)
   addObs(obstacles,-13.5,mz,6.8,2.2)
  }

  // Precast facade-panel A-frame curing rack at (6.5, 2.6) holding leaning 111-96 slabs.
  for(const sx of [4.2,6.5,8.8])B(sx,1.02,2.6,.22,2.04,.38,late?rust:yellow)
  for(const side of [-1,1]){
   B(6.5,1.02,2.6+side*.68,5.9,1.88,.22,concrete,rot(side*.16))
  }
  addObs(obstacles,6.5,2.6,6.4,2.4)

  // Vibrating concrete table & rebar-bending bench at (6.5, -2.8).
  B(6.5,.42,-2.8,5.3,.84,1.5,late?rust:blue)
  for(let i=-2;i<=2;i++)L([4.3,-2.8+i*.18,0].map((v,j)=>j===0?4.3:j===1?.9:-2.8+i*.18),[8.7,.9,-2.8+i*.18],.025,rust)
  addObs(obstacles,6.5,-2.8,5.6,1.8)
  return true
 }

 // --- 4) Wasserrettungsstation (ОСВОД) · Prypjat-Ufer (279285775) ---
 if(id===waterRescue.id&&f===0&&c.i===0){
  // Orange-and-white rescue skiff on wooden slip cradle at (-7.2, 2.2).
  for(const sz of [.2,4.2])B(-7.2,.24,sz,2.0,.48,.28,oak)
  b.shape('pillow',-7.2,.74,2.2,1.85,.62,5.3,late?rust:orange)
  B(-7.2,1.06,2.2,1.3,.12,4.0,ivory)
  // Outboard motor & orange lifebuoy ring.
  B(-7.2,.88,4.95,.38,.72,.38,late?rust:dark)
  b.shape('ring',-6.25,1.12,1.6,.56,.12,.56,orange,rot(0,0,H))
  L([-7.6,1.14,1.0],[-6.8,1.14,3.4],.022,oak)
  addObs(obstacles,-7.2,2.2,2.6,5.8)

  // High-pressure diving air-compressor bank & twin yellow scuba cylinders at (1.6, 1.8).
  B(1.6,.48,1.8,1.5,.96,2.7,late?rust:blue)
  C(1.6,1.02,1.1,.28,.8,st,rot(0,0,H))
  for(const dz of [2.1,2.45])C(1.6,1.22,dz,.11,.85,late?rust:yellow)
  addObs(obstacles,1.6,1.8,2.0,3.2)

  // Radio dispatch & river-chart desk at (-7.2, -2.2).
  B(-7.2,.42,-2.2,2.1,.84,1.1,late?rust:oak)
  if(!late){
   B(-7.5,1.04,-2.2,.56,.36,.42,dark)
   B(-6.6,.87,-2.2,.72,.03,.54,s(0x4b8ca8,3,.6))
  }
  addObs(obstacles,-7.2,-2.2,2.4,1.4)
  return true
 }

 return false
}
