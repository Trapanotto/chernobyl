// Food Supply Base ORS (247137514), Dry Cleaner (278114673),
// Shoe & Radio Repair Shop (278119351) and Water Pumping Station Vodokanal (247137503).
// Footprints derive from OSM; interiors, fixtures and equipment are model studies.
import {surface as s} from './geometry.js'
import {PI,rot} from './math.js'
const H=PI/2

export const supplyBase={id:247137514}
export const dryCleaner={id:278114673}
export const repairShop={id:278119351}
export const waterWorks={id:247137503}

const oak=s(0x8d5f36,27,.46,.12,.45)
const cream=s(0xe2dccb,3,.56,.06,.34)
const ivory=s(0xede9dc,3,.48,.04,.32)
const dark=s(0x222628,9,.36,.24,.36)
const rust=s(0x7a472d,22,.78,.34,.45)
const steel=late=>s(late?0x6f4b36:0x9ca4a6,late?4:2,.36,.68,.4)
const chrome=s(0xc8cfd2,2,.24,.78,.38)
const red=s(0xb53226,3,.44,.08,.35)
const blue=s(0x2e6491,3,.44,.08,.35)
const sky=s(0x4b94b8,3,.46,.1,.36)
const yellow=s(0xe2b02c,3,.42,.12,.38)
const concrete=s(0x85827b,0,.76,.08,.23)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function civicAnnexesRoom(spec,c,k){
 const {b,B,C,L,S,m,f,late,obstacles}=spec
 const id=m.b.id
 const st=steel(late)

 // --- 1) Lebensmittelbasis (ОРС ЧАЕС) · Druschby Narodiw 9 (247137514) ---
 if(id===supplyBase.id&&f===0&&c.i===0){
  // 3 wooden pallet stacks of flour/sugar sacks & preserve crates on west side.
  for(const pz of [-5.2,0,5.2]){
   B(-10.2,.1,pz,3.8,.2,3.0,oak)
   for(const dx of [-1.0,1.0])for(const tier of [0,1]){
    B(-10.2+dx,.52+tier*.6,pz,1.5,.56,2.2,late?s(0x726452,28,.9):(dx<0?ivory:oak))
   }
   addObs(obstacles,-10.2,pz,4.0,3.2)
  }

  // Aluminum 40-L milk-churn staging dock & weighing counter on east side.
  for(const dz of [-3.4,3.4]){
   B(3.6,.12,dz,2.6,.24,3.6,concrete)
   if(dz<0){
    for(const cx of [2.9,3.6,4.3])for(const cz of [-4.4,-3.4,-2.4])C(cx,.58,cz,.19,.68,st)
   }else{
    B(3.6,.56,dz,1.8,.64,2.8,late?rust:blue)
   }
   addObs(obstacles,3.6,dz,2.8,3.8)
  }
  return true
 }

 // --- 2) Chemische Reinigung (Хімчистка) · Druschby Narodiw 6A (278114673) ---
 if(id===dryCleaner.id&&f===0&&c.i===0){
  // 2 stainless dry-cleaning solvent drum machines (КХ-014) on north-west side.
  B(-5.2,.12,-2.6,4.6,.24,2.2,concrete)
  for(const mx of [-6.4,-4.0]){
   B(mx,1.02,-2.6,1.8,1.56,1.7,late?rust:st)
   C(mx,1.0,-1.72,.44,.08,dark,rot(0,H))
   b.shape('ring',mx,1.0,-1.68,.88,.05,.88,chrome,rot(0,H))
  }
  addObs(obstacles,-5.2,-2.6,4.8,2.4)

  // 2 pneumatic garment steam presses on north-east side.
  for(const px of [3.9,6.1]){
   B(px,.48,-2.6,1.6,.96,1.6,late?rust:blue)
   B(px,1.04,-2.6,1.3,.12,.9,ivory)
   B(px,1.42,-2.9,1.3,.16,.85,st,rot(-.32))
  }
  addObs(obstacles,5.0,-2.6,4.6,2.2)

  // Reception counter & garment-hanger rail on south-west side.
  B(-5.2,.44,2.2,4.0,.88,1.3,late?rust:oak)
  B(-5.2,.91,2.2,4.12,.06,1.42,cream)
  L([-7.0,1.85,2.6],[-3.4,1.85,2.6],.03,chrome)
  addObs(obstacles,-5.2,2.2,4.2,1.6)
  return true
 }

 // --- 3) Schuster- & Rundfunkreparatur · Entusiastiw 9A (278119351) ---
 if(id===repairShop.id&&f===0&&c.i===0){
  // TV & radio diagnostic bench with CRT chassis & oscilloscope (-8.6, -2.8).
  B(-8.6,.44,-2.8,5.0,.88,1.6,late?rust:oak)
  if(!late){
   B(-9.8,1.12,-2.8,.76,.48,.58,dark)
   B(-8.4,1.08,-2.8,.52,.38,.42,blue)
   B(-7.0,1.02,-2.8,.48,.28,.38,yellow)
  }
  addObs(obstacles,-8.6,-2.8,5.2,1.8)

  // Cobbler's stitching bench & iron shoe-last anvil (-8.6, 2.6).
  B(-8.6,.44,2.6,4.4,.88,1.6,late?rust:oak)
  C(-9.2,1.02,2.6,.12,.28,dark)
  B(-7.8,1.04,2.6,.56,.32,.42,blue)
  addObs(obstacles,-8.6,2.6,4.6,1.8)

  // Open intake shelving with waiting radios & appliances on south-east side (2.8, 2.6).
  B(2.8,1.0,2.6,4.6,2.0,1.5,late?rust:st)
  if(!late)for(let i=-2;i<=2;i++)B(2.8+i*.8,.82,2.6,.48,.32,.52,i%2?red:dark)
  addObs(obstacles,2.8,2.6,4.8,1.8)
  return true
 }

 // --- 4) Wasserpumpwerk & Druckstation (Водоканал) (247137503) ---
 if(id===waterWorks.id&&f===0&&c.i===0){
  // 3 sky-blue centrifugal artesian booster pumps (Д-320) along north side z=-3.4.
  for(const px of [-6.6,-3.2,.2]){
   B(px,.12,-3.4,2.0,.24,2.2,concrete)
   C(px,.78,-3.8,.38,1.05,late?rust:sky,rot(0,H))
   C(px,.78,-2.8,.42,.92,late?rust:blue,rot(0,H))
   C(px,1.58,-3.8,.12,1.7,late?rust:sky)
   b.shape('ring',px,1.38,-3.4,.32,.05,.32,red,rot(0,H))
   addObs(obstacles,px,-3.4,2.2,2.4)
  }
  L([-7.6,2.42,-3.8],[1.2,2.42,-3.8],.18,late?rust:sky)

  // Vertical chlorination dosing tank & pressure gauge stand at (-7.2, 1.8).
  C(-7.2,1.25,1.8,.78,2.5,late?rust:yellow)
  addObs(obstacles,-7.2,1.8,2.2,2.6)
  return true
 }

 return false
}
