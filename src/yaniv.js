// Survey frame of OSM way 84141636 (Bahnhof Janow / станція Янів) plus an
// illustrative two-car Soviet ДР1А diesel multiple unit on the adjacent siding.
// Exterior details, platform canopy and interior partitions are model estimates.
import {surface as s,lit} from './geometry.js'
import {PI,rot,sin,cos} from './math.js'
const H=PI/2

export const yaniv={
 id:84141636,x:280.91,z:1314.45,a:.0865,w:32.42,d:10.75,h:3.8
}
export const trainPos={x:306.0,z:1297.2,a:.1044}
export const inYanivArea=(x,z)=>Math.hypot(x-292,z-1306)<68

export const yanivViews={
 bahnhof:{site:true,city:true,x:258,z:1278,y:0,yaw:Math.atan2(292-258,1278-1305),pitch:.075}
}

const tCos=cos(trainPos.a),tSin=sin(trainPos.a)
export function yanivBlock(x,z){
 if(!inYanivArea(x,z))return false
 const dx=x-trainPos.x,dz=z-trainPos.z
 const u=dx*tCos-dz*tSin,v=dx*tSin+dz*tCos
 // Two-car ДР1А train occupies siding across all epochs (in service 1986, hulk 2019).
 return Math.abs(u)<22.8&&Math.abs(v)<1.75
}

const concrete=s(0x9a9990,0,.78,.06,.24),cream=s(0xe2dccb,3,.58,.06,.34)
const stucco=s(0xd4cbb5,19,.66,.08,.3),dark=s(0x232729,9,.56,.12,.32)
const steel=s(0xa2aaa8,2,.32,.74,.4),rust=s(0x824c30,22,.78,.32,.4)
const metal=late=>s(late?0x714c37:0x4b5657,late?4:2,.44,.48,.48)
const glass=s(0x2d4a54,9,.14,.5,.42),plinth=s(0x7c7a72,0,.84,.04,.3)
const oak=s(0x9a6539,27,.42,.12,.45),teal=s(0x366970,3,.44,.1,.32)
const red=s(0xa83224,3,.48,.1,.32),blue=s(0x26587a,3,.42,.14,.38)
const paper=s(0xe6dfc8,3,.8,0,.65)

// Two-car Soviet ДР1А diesel multiple unit (~45 m long along local X).
function dieselTrain(b,late){
 const B=b.box.bind(b),C=b.cyl.bind(b)
 const lower=late?s(0x525754,4,.72,.2,.35):blue
 const upper=late?s(0x9a9281,4,.74,.08,.35):cream
 const stripe=late?rust:red
 const win=late?dark:s(0x354d58,9,.16,.52,.4)
 const roof=late?rust:s(0x8e928f,3,.58,.2,.35)
 const lamp=late?dark:lit(0xffe8b0,2.8)
 // Ballast bed, sleepers and rails directly beneath the 2-car train.
 B(0,.06,0,48.5,.14,3.9,plinth)
 for(let u=-23;u<=23;u+=.9)B(u,.14,0,.22,.08,2.5,dark)
 for(const wz of [-.76,.76])B(0,.22,wz,48.5,.1,.11,late?rust:steel)
 // Rubber gangway bellows linking the two cars at u = 0.
 B(0,1.95,0,1.2,2.7,1.8,dark)
 for(const dir of [-1,1]){
  const cx=dir*11.4
  // Chassis underframe & coupler.
  B(cx,.76,0,21.6,.34,2.86,dark)
  B(cx+dir*11.1,.78,0,.6,.28,1.1,late?rust:steel)
  // Two bogies with flanged steel wheels on the rails.
  for(const bx of [-6.8,6.8]){
   B(cx+bx,.52,0,3.2,.32,2.2,dark)
   for(const wx of [-1.05,1.05])for(const wz of [-.86,.86]){
    C(cx+bx+wx,.44,wz,.44,.14,late?rust:steel,rot(0,H))
   }
  }
  // Car body (lower blue hull, cream window band, red waist stripe, arched roof).
  B(cx,1.62,0,21.6,1.38,3.04,lower)
  B(cx,2.78,0,21.5,1.06,3.02,upper)
  B(cx,2.24,0,21.66,.16,3.08,stripe)
  B(cx,3.42,0,21.4,.28,2.84,roof)
  B(cx,3.62,0,18.0,.18,1.9,roof)
  // Side passenger windows along both flanks.
  for(let i=-4;i<=4;i++){
   for(const sgn of [-1,1])B(cx+i*2.15,2.78,sgn*1.52,1.45,.72,.04,win)
  }
  // Outer cab nose (sloped windshield, central searchlight & twin headlights).
  const nose=cx+dir*10.75
  B(nose+dir*.28,1.55,0,.62,1.25,2.92,lower)
  B(nose+dir*.18,2.75,0,.48,.96,2.82,win,rot(0,0,dir*.12))
  C(nose+dir*.32,3.42,0,.16,.18,lamp,rot(0,0,H))
  for(const wz of [-.88,.88])C(nose+dir*.58,1.42,wz,.14,.12,lamp,rot(0,0,H))
  // Weeds & shrubs beside rusted bogies in 2019 train graveyard.
  if(late){
   b.tree('shrub',cx-3.2,0,1.9,1.2,{seed:1986+dir*11,autumn:.45,full:.75})
   b.tree('shrub',cx+4.5,0,-1.9,1.4,{seed:1986+dir*23,autumn:.55,full:.8})
  }
 }
}

export function yanivExterior(b,late){
 b.group(yaniv.x,0,yaniv.z,rot(yaniv.a),()=>{
  const B=b.box.bind(b),C=b.cyl.bind(b),S=b.sign.bind(b),m=metal(late),Hs=4.4
  // Station building shell: [-16.21, -5.37, 16.21, 5.37]
  B(0,Hs/2,0,32.42,Hs,10.75,late?s(0xa8a190,4,.72,.06,.3):stucco)
  B(0,Hs+.22,0,33.2,.44,11.4,concrete)
  B(0,.3,0,32.7,.6,11.0,plinth)
  // Tall station windows on north platform & south road facades.
  for(let u=-13;u<=13;u+=4.3){
   if(Math.abs(u)<2.4)continue
   B(u,2.1,-5.42,2.4,2.1,.12,glass)
   B(u,2.1,5.42,2.4,2.1,.12,glass)
  }
  // North entrance & overhanging platform canopy.
  B(0,1.35,-5.44,3.8,2.7,.16,dark)
  B(0,3.25,-7.1,33.4,.28,3.8,cream)
  for(const u of [-14,-7,7,14])C(u,1.62,-8.6,.1,3.24,m)
  // Station signage & analog clock above entrance.
  S(0,Hs+1.25,-5.32,14.5,2.0,89,rot(PI),late?.14:.45)
  S(-8.5,2.6,-5.48,3.2,.55,122,rot(PI),late?.12:.44)
  C(0,3.95,-5.48,.48,.12,late?s(0x888376,3,.6,.1,.3):cream,rot(0,H))
  B(0,4.08,-5.56,.04,.3,.02,dark)
  B(.11,3.95,-5.56,.22,.04,.02,dark)
  // Low concrete passenger platform slab (0.08 m so walking stays smooth).
  B(0,.02,-9.6,48.0,.1,5.4,concrete)
  for(const bu of [-12,12])B(bu,.28,-9.0,2.8,.48,.58,late?rust:oak)
 })
 b.group(trainPos.x,0,trainPos.z,rot(trainPos.a),()=>dieselTrain(b,late))
}

export function yanivPlan(add){
 add(-7.5,-5.37,9.5,5.37,'station')
 add(-16.21,-5.37,-7.5,5.37,'tickets')
 add(9.5,-5.37,16.21,5.37,'office')
}

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function yanivRoom(spec,c,k){
 const {b,B,S,R,m,late,obstacles}=spec
 if(m.b.id!==yaniv.id)return false
 if(k==='station'){
  // Timetable & signs on south rear wall.
  S(c.x-3.4,1.95,c.b-.14,2.6,1.6,130,rot(PI),late?.16:.5)
  S(c.x+3.4,2.35,c.b-.14,3.4,.58,122,rot(PI),late?.12:.45)
  // Wooden benches flanking clear center lane around (c.x, c.z) and north door.
  for(const sx of [-4.6,4.6]){
   const bx=c.x+sx,bz=c.b-2.1
   B(bx,.24,bz,3.8,.48,.58,late?rust:oak)
   B(bx,.62,bz+.24,3.8,.42,.08,late?rust:teal)
   addObs(obstacles,bx,bz,4.0,.78)
  }
  if(late)for(let i=0;i<16;i++)B(c.l+.8+R()*(c.w-1.6),.009,c.t+.8+R()*(c.d-1.6),.2,.004,.28,paper,rot(R()*PI))
  return true
 }
 if(k==='tickets'){
  const kx=c.l+1.25,kz=c.z
  B(kx,.55,kz,1.1,1.1,4.2,late?rust:teal)
  B(kx,1.68,kz,1.02,1.15,4.0,late?s(0x3a4042,3,.5,.1,.3):glass)
  S(kx+.58,2.45,kz,2.2,.42,115,rot(H),late?.12:.5)
  addObs(obstacles,kx,kz,1.3,4.4)
  return true
 }
 if(k==='office'){
  // Stationmaster desk & wall signal diagram along east wall.
  const dx=c.r-1.2,dz=c.z
  B(dx,.4,dz,.9, .8, 3.2,late?rust:oak)
  B(dx,.82,dz,.98,.05,3.35,cream)
  addObs(obstacles,dx,dz,1.1,3.4)
  return true
 }
 return false
}
