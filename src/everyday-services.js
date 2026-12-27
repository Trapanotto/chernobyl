// Stationery & Toys "Schkoljar" (84141670), City Boiler House (84141470),
// Cold Storage Depot (279247051) and Blood-Donation & Emergency Pavilion (777482144).
// Footprints derive from OSM; interiors, fixtures and equipment are model studies.
import {surface as s} from './geometry.js'
import {PI,rot} from './math.js'
const H=PI/2

export const stationeryShop={id:84141670}
export const boilerHouse={id:84141470}
export const coldStorage={id:279247051}
export const bloodPavilion={id:777482144}

const oak=s(0x8d5f36,27,.46,.12,.45)
const cream=s(0xe2dccb,3,.56,.06,.34)
const ivory=s(0xede9dc,3,.48,.04,.32)
const enamel=s(0xe6e4dc,3,.4,.08,.34)
const dark=s(0x222628,9,.36,.24,.36)
const rust=s(0x7a472d,22,.78,.34,.45)
const steel=late=>s(late?0x6f4b36:0x9ca4a6,late?4:2,.36,.68,.4)
const chrome=s(0xc8cfd2,2,.24,.78,.38)
const red=s(0xb53226,3,.44,.08,.35)
const blue=s(0x2e6491,3,.44,.08,.35)
const sky=s(0x4b94b8,3,.46,.1,.36)
const yellow=s(0xe2b02c,3,.42,.12,.38)
const pastel=s(0xe8c4b8,3,.54,.04,.36)
const slate=s(0x4c6368,3,.5,.26,.4)
const concrete=s(0x85827b,0,.76,.08,.23)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function everydayServicesRoom(spec,c,k){
 const {b,B,C,L,S,m,f,late,obstacles}=spec
 const id=m.b.id
 const st=steel(late)

 // --- 1) Schreibwaren- & Spielwarengeschäft "Schkoljar" · Lesi Ukrainky 11A (84141670) ---
 if(id===stationeryShop.id&&f===0&&c.i===0){
  // 2 stepped pastel display islands (-1.6, -2.2 / 4.4).
  for(const gz of [-2.2,4.4]){
   B(-1.6,.4,gz,1.8,.8,3.8,late?rust:pastel)
   B(-1.6,.92,gz,1.1,.26,3.6,late?rust:cream)
   if(!late)for(let i=-2;i<=2;i++){
    const pz=gz+i*.68
    B(-2.0,.88,pz,.34,.2,.42,i%2?blue:red)
    B(-1.2,.86,pz,.36,.12,.28,i%2?yellow:ivory)
    if(i===0)b.shape('globe',-1.6,1.26,pz,.36,.36,.36,sky)
   }
   addObs(obstacles,-1.6,gz,2.0,4.0)
  }

  // Open-framed fountain-pen & art-supply counter on east side (6.0, 1.4) with МАГАЗИН (121).
  B(6.0,.44,1.4,1.5,.88,5.8,late?rust:blue)
  B(6.0,.91,1.4,1.62,.06,5.92,cream)
  for(const pz of [-1.2,1.4,4.0])B(5.28,1.24,pz,.04,.62,.04,chrome)
  B(5.28,1.55,1.4,.05,.04,5.4,chrome)
  for(const pz of [-1.1,3.9])C(5.28,1.56,pz,.04,1.38,chrome)
  B(5.28,2.25,1.4,.08,.44,5.2,late?rust:blue)
  S(5.22,2.25,1.4,2.4,.34,121,rot(-H),late?.2:.9)
  if(!late){
   for(let i=-2;i<=2;i++)B(5.85,1.0,1.4+i*.8,.34,.14,.42,i%2?yellow:red)
   B(6.1,1.06,3.8,.4,.26,.34,dark)
  }
  addObs(obstacles,6.0,1.4,1.7,6.0)
  return true
 }

 // --- 2) Stadtkesselhaus & Fernheizwerk (84141470) ---
 if(id===boilerHouse.id&&f===0&&c.i===0){
  // 2 horizontal ДКВР-10 hot-water boilers on west side (-11.4, -3.4 / 3.4).
  for(const bz of [-3.4,3.4]){
   B(-11.4,.22,bz,7.4,.44,2.6,concrete)
   C(-11.4,1.45,bz,1.05,6.8,late?rust:slate,rot(0,0,H))
   for(const dx of [-2.4,0,2.4])C(-11.4+dx,1.45,bz,1.12,.12,dark,rot(0,0,H))
   // Cast-iron firebox door facing east (+x) & vertical flue stack.
   B(-7.88,1.25,bz,.32,1.1,1.3,late?rust:red)
   b.shape('ring',-7.62,1.35,bz,.36,.06,.36,red,rot(0,H))
   C(-13.8,2.8,bz,.48,1.9,late?rust:dark)
   C(-8.4,2.15,bz,.16,.06,ivory,rot(0,H))
   addObs(obstacles,-11.4,bz,7.6,2.8)
  }

  // Feedwater pump skid & control panel on east-south side (4.8, 3.8).
  B(4.8,.16,3.8,6.0,.32,2.4,concrete)
  for(const px of [3.0,4.8,6.6])C(px,.78,3.8,.36,1.1,late?rust:blue,rot(0,H))
  L([2.2,1.52,3.8],[7.4,1.52,3.8],.14,st)
  addObs(obstacles,4.8,3.8,6.2,2.6)

  // Water-softener tanks on east-north side (4.8, -3.2).
  for(const tx of [3.6,6.0])C(tx,1.35,-3.2,.78,2.7,late?rust:st)
  addObs(obstacles,4.8,-3.2,4.8,2.2)
  return true
 }

 // --- 3) Kühlhaus & Lebensmitteldepot (279247051) ---
 if(id===coldStorage.id&&f===0&&c.i===0){
  // 2 insulated galvanized cold-room chambers on west side (-7.4, -4.4 / 4.4).
  for(const cz of [-4.4,4.4]){
   B(-7.4,1.45,cz,3.2,2.9,5.0,late?rust:st)
   B(-5.76,1.15,cz,.1,2.2,1.3,late?rust:enamel)
   B(-5.68,1.15,cz+.48,.06,.34,.06,dark)
   C(-5.72,2.05,cz-1.2,.12,.04,ivory,rot(0,H))
   L([-7.4,3.15,cz-2.4],[-7.4,3.15,cz+2.4],.12,late?rust:blue)
   addObs(obstacles,-7.4,cz,3.4,5.2)
  }

  // Palletized wooden produce crate stacks (1.2, -3.4 / 3.4).
  for(const pz of [-3.4,3.4]){
   B(1.2,.1,pz,2.4,.2,3.6,oak)
   for(const dz of [-.95,.95])for(const tier of [0,1]){
    B(1.2,.52+tier*.66,pz+dz,1.8,.6,1.3,late?s(0x6b5842,27,.86):oak)
   }
   addObs(obstacles,1.2,pz,2.6,3.8)
  }

  // Platform floor scale & dial at (-2.7, -5.8).
  B(-2.7,.08,-5.8,1.6,.16,1.4,st)
  C(-2.7,.88,-6.55,.07,1.56,dark)
  C(-2.7,1.68,-6.48,.22,.08,ivory,rot(0,H))
  addObs(obstacles,-2.7,-5.8,1.8,1.6)
  return true
 }

 // --- 4) Blutspende- & Notfall-Apothekenpavillon (777482144) ---
 if(id===bloodPavilion.id&&f===0&&c.i===0){
  // Laboratory blood-fridge & centrifuge bench along south wall (0, 1.55).
  B(0,.44,1.55,4.0,.88,.88,late?rust:enamel)
  B(-1.15,1.22,1.55,.92,1.48,.76,late?rust:ivory)
  if(!late){
   B(-1.15,1.42,1.16,.32,.08,.02,red)
   B(-1.15,1.42,1.16,.08,.32,.02,red)
   C(.95,1.02,1.55,.22,.28,st)
  }
  addObs(obstacles,0,1.55,4.2,1.0)

  // Donor recliner chair at (-2.4, 0) & medical supply cabinet at (2.4, 0).
  B(-2.4,.32,0,.82,.24,1.5,late?rust:sky)
  B(-2.4,.64,.62,.82,.56,.18,late?rust:sky,rot(-.35))
  addObs(obstacles,-2.4,0,1.2,1.8)

  B(2.4,1.0,0,.9,2.0,1.6,late?rust:enamel)
  addObs(obstacles,2.4,0,1.1,1.8)
  return true
 }

 return false
}
