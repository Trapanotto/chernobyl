// Stadion Awanhard Grandstand (84141566), Household & Electronics Store (260103187),
// Dental Polyclinic Ognewa 4 (508438413) and Milk Bar Lenina 27A (443441969).
// Footprints derive from OSM; interiors, fixtures and equipment are model studies.
import {surface as s,lit} from './geometry.js'
import {poster} from './murals.js'
import {PI,rot} from './math.js'
const H=PI/2

export const grandstand={id:84141566}
export const appliances={id:260103187}
export const dentalClinic={id:508438413}
export const milkBar={id:443441969}

const oak=s(0x8d5f36,27,.46,.12,.45)
const walnut=s(0x4b2f1f,27,.38,.18,.42)
const cream=s(0xe2dccb,3,.56,.06,.34)
const enamel=s(0xe2e0d4,3,.42,.08,.35)
const dark=s(0x222628,9,.36,.24,.36)
const rust=s(0x7a472d,22,.78,.34,.45)
const steel=late=>s(late?0x6f4b36:0x9ca4a6,late?4:2,.36,.68,.4)
const chrome=s(0xc8cfd2,2,.24,.78,.38)
const brass=s(0xc49c54,2,.32,.68,.4)
const glass=s(0x8aa8ad,33,.16,.36,.42)
const teal=s(0x3a6c70,3,.46,.14,.34)
const sky=s(0x5292b2,3,.44,.12,.34)
const red=s(0xb53226,3,.44,.08,.35)
const blue=s(0x2e6491,3,.44,.08,.35)
const yellow=s(0xe2b02c,3,.42,.12,.38)
const ivory=s(0xede9dc,3,.48,.04,.32)
const tartan=s(0x9b3e2e,6,.76,.02,.4)
const rubber=s(0x2a2d2f,6,.82,0,.4)
const leather=s(0x7a4b2a,28,.64,.08,.45)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function stadiumShopsRoom(spec,c,k){
 const {b,B,C,L,S,m,f,era,late,obstacles}=spec
 const id=m.b.id
 const st=steel(late)

 // --- 1) Stadion Awanhard · Haupttribüne (84141566) ---
 if(id===grandstand.id&&c.i===0){
  if(f===0){
   // 50 m indoor red tartan warm-up sprint track along south side (flat floor, zero obstacle).
   B(-15,.012,7.8,54,.024,3.2,late?s(0x6e4e42,6,.88):tartan)
   for(const lz of [6.25,7.02,7.8,8.58,9.35])B(-15,.025,lz,54,.008,.05,late?s(0x9a9280,3,.85):ivory)
   // Starting blocks at x = -40 (outside walking path).
   if(!late)for(const lz of [6.64,7.4,8.2,8.96])B(-40,.08,lz,.36,.12,.22,st)

   // Weightlifting platform at (-24.0, -1.8) with Olympic barbell & chalk stand.
   B(-24.0,.04,-1.8,3.2,.08,2.8,late?rust:oak)
   for(const rx of [-1.2,1.2])B(-24.0+rx,.045,-1.8,.8,.082,2.78,rubber)
   // Grounded Olympic barbell on resting rack pads.
   for(const sx of [-.9,.9]){
    C(-24.0+sx,.24,-1.8,.23,.12,late?rust:red,rot(0,H))
    C(-24.0+sx+(sx>0?.14:-.14),.24,-1.8,.19,.1,late?rust:blue,rot(0,H))
   }
   L([-25.2,.24,-1.8],[-22.8,.24,-1.8],.03,st)
   // Chalk stand beside platform.
   C(-22.8,.52,-2.6,.04,1.0,st)
   B(-22.8,.98,-2.6,.34,.18,.34,late?rust:enamel)
   addObs(obstacles,-24.0,-1.8,3.3,2.9)

   // Vaulting horse & 2 track hurdles at (-14.0, -1.8).
   b.group(-14.0,0,-1.8,rot(),()=>{
    B(0,1.04,0,1.62,.42,.44,late?s(0x5c4b3c,28,.88):leather)
    for(const lx of [-.56,.56])for(const lz of [-.18,.18])L([lx,.92,lz],[lx*1.12,0,lz*1.7],.035,st)
    for(const hx of [-.24,.24])b.shape('ring',hx,1.3,0,.18,.14,.06,dark,rot(0,H))
    // Two track hurdles east of vaulting horse.
    for(const hz of [-.68,.68]){
     for(const lx of [.72,1.28]){
      B(lx,.04,hz,.06,.06,.56,st)
      C(lx,.46,hz,.022,.82,st)
     }
     B(1.0,.86,hz,.66,.12,.04,late?rust:ivory)
     B(1.0,.86,hz-.025,.66,.04,.01,red)
    }
   })
   addObs(obstacles,-14.0,-1.8,2.8,1.9)

   // Glazed club trophy cabinet flush on verified solid interior north wall (10.5, -5.35).
   b.group(10.5,0,-5.35,rot(),()=>{
    B(0,.42,0,2.8,.84,.6,late?rust:walnut)
    for(const sx of [-1.36,0,1.36])B(sx,1.38,0,.08,1.12,.58,late?rust:walnut)
    B(0,1.96,0,2.86,.08,.64,late?rust:walnut)
    // Transparent framed glass front & shelf (never solid glass block).
    B(0,1.38,.28,2.68,1.04,.025,glass)
    B(0,1.34,0,2.68,.04,.5,late?rust:oak)
    if(!late)for(let i=-3;i<=3;i++){
     const tx=i*.34,ty=i%2?1.46:.94
     C(tx,ty,0,.07,.2,i%2?brass:chrome)
     b.shape('globe',tx,ty+.14,0,.15,.16,.15,i%2?brass:chrome)
    }
   })
   addObs(obstacles,10.5,-5.35,2.9,.74)
   return true
  }
  if(f===1){
   // Announcer & scoreboard broadcast desk facing south stadium pitch (+z).
   b.group(8.5,0,9.4,rot(),()=>{
    B(0,.74,0,4.4,.08,.92,late?rust:oak)
    for(const lx of [-2.05,0,2.05])for(const lz of [-.38,.38])B(lx,.37,lz,.06,.74,.06,st)
    B(0,.38,.42,4.3,.64,.05,late?rust:walnut)
    if(!late){
     // Dual gooseneck microphones.
     for(const mx of [-1.2,1.2]){
      C(mx,.81,.1,.08,.05,dark)
      L([mx,.83,.1],[mx,1.12,-.05],.014,chrome)
      b.shape('globe',mx,1.14,-.06,.07,.07,.07,dark)
     }
     // Маяк broadcast tape deck & ТУ-100 PA rack.
     B(-.4,.94,0,.52,.3,.36,dark)
     for(const rz of [-.14,.14])C(-.4+rz,.94,-.19,.075,.03,ivory,rot(0,H))
     B(.35,1.04,.1,.68,.5,.42,teal)
     // Scoreboard control console (ТАБЛО АВАНГАРД) with glowing digits.
     B(1.55,.94,0,.72,.28,.44,dark,rot(0,-.25))
     for(let d=0;d<4;d++)B(1.32+d*.15,1.01,-.21,.09,.1,.02,d<2?lit(0x5ae07c,2.6):lit(0xffb83c,2.6))
    }
   })
   addObs(obstacles,8.5,9.4,4.5,1.05)

   // Two press/commentator desks with grounded chairs.
   for(const [dx,dw] of [[1.8,3.0],[-14.0,3.4]]){
    B(dx,.74,9.2,dw,.06,.78,late?rust:oak)
    for(const lx of [-dw/2+.16,dw/2-.16])for(const lz of [-.32,.32])B(dx+lx,.37,9.2+lz,.05,.74,.05,st)
    for(const cx of [-.8,.8]){
     B(dx+cx,.44,8.52,.36,.04,.36,late?rust:oak)
     for(const lx of [-.14,.14])for(const lz of [-.14,.14])B(dx+cx+lx,.22,8.52+lz,.03,.44,.03,st)
    }
    addObs(obstacles,dx,9.2,dw+.2,1.2)
   }
   b.shape('sheet',8.5,1.9,-5.73,1.2,.86,.001,poster('map'),rot(0))
   return true
  }
 }

 // --- 2) Haushalts- & Elektrowaren (260103187) ---
 if(id===appliances.id&&f===0&&c.i===0){
  // 2-Tier Soviet TV & Radio Demonstration Wall flush on solid east wall (backing at x=14.98, CRT sets protruding west).
  B(14.98,1.0,12.2,.36,2.0,9.6,late?rust:walnut)
  for(const sy of [.24,1.08,1.94])B(14.52,sy,12.2,.9,.08,9.6,late?rust:walnut)
  for(const [idx,vz] of [8.1,9.7,11.3,12.9,14.5,16.1].entries()){
   // Lower-tier console & upper-tier Електрон-714 / Рубін CRT sets clearly facing west (-x).
   for(const [tier,sy] of [[0,.54],[1,1.38]]){
    B(14.44,sy,vz,.58,.5,.76,late?rust:oak)
    const screenMat=era===2?dark:era===1?lit(0xff8432,2.4):(idx+tier)%2?lit(0x6ad6f0,2.4):lit(0x96e0a8,2.1)
    B(14.13,sy+.02,vz-.06,.04,.36,.52,screenMat)
    B(14.13,sy+.02,vz+.28,.04,.36,.12,dark)
    if(!late)C(14.1,sy+.1,vz+.28,.025,.03,chrome,rot(0,H))
   }
  }
  addObs(obstacles,14.55,12.2,1.5,9.8)

  // 2 White-Goods Appliance Islands at (5.2, 8.2) & (5.2, 14.0).
  for(const [row,iz] of [8.2,14.0].entries()){
   B(5.2,.14,iz,4.6,.28,1.8,late?rust:cream)
   // Донбас refrigerators.
   for(const fx of [3.5,4.4]){
    B(fx,1.02,iz-.25,.66,1.48,.66,late?rust:enamel)
    B(fx,1.02,iz+.1,.6,.02,.03,dark)
    B(fx+.22,1.1,iz+.12,.04,.22,.04,chrome)
   }
   // Вятка-автомат porthole washing machine.
   B(5.45,.72,iz-.25,.68,.88,.66,late?rust:enamel)
   C(5.45,.72,iz+.09,.2,.05,glass,rot(0,H))
   b.shape('ring',5.45,.72,iz+.1,.42,.04,.42,chrome,rot(0,H))
   // Cylindrical Рига-17 washer & Ракета vacuum cleaner.
   C(6.45,.68,iz-.22,.28,.8,late?rust:sky)
   C(6.45,1.1,iz-.22,.29,.05,dark)
   if(row===0){
    C(6.45,.38,iz+.45,.15,.46,late?rust:red,rot(0,H))
    L([6.45,.42,iz+.65],[6.75,.72,iz+.55],.025,dark)
   }
   addObs(obstacles,5.2,iz,4.75,1.95)
  }

  // Cashier & table-lamp counter at (-10.5, 14.5).
  B(-10.5,.46,14.5,3.2,.92,.88,late?rust:oak)
  B(-11.4,1.06,14.5,.42,.3,.36,dark)
  for(const lx of [-9.9,-9.2]){
   C(lx,1.06,14.5,.08,.28,brass)
   b.shape('globe',lx,1.26,14.5,.28,.22,.28,late?cream:lit(0xffe098,4.2))
  }
  addObs(obstacles,-10.5,14.5,3.35,1.05)
  return true
 }

 // --- 3) Zahnpoliklinik · Ognewa 4 (508438413) ---
 if(id===dentalClinic.id&&f===0&&c.i===8){
  // 2 Soviet УС-30 dental treatment units flanking the open central aisle (-21.07).
  for(const [ux,side] of [[-22.7,-1],[-19.45,1]]){
   b.group(ux,0,8.8,rot(),()=>{
    // Pedestal base & contoured chair.
    C(0,.08,0,.36,.16,dark)
    C(0,.32,0,.14,.4,enamel)
    B(0,.52,.1,.56,.12,.92,late?s(0x7c7466,28,.9):teal)
    B(0,.88,-.34,.52,.7,.12,late?s(0x7c7466,28,.9):teal,rot(0,-.25))
    B(0,1.26,-.48,.24,.16,.1,late?s(0x7c7466,28,.9):cream)
    // Vertical equipment column, ceramic cuspidor bowl & articulated drill arm.
    const cx=side*.44
    C(cx,.75,-.1,.08,1.5,enamel)
    C(cx-side*.16,.84,.24,.16,.1,ivory)
    L([cx,1.15,-.1],[cx-side*.32,1.12,.38],.028,chrome)
    B(cx-side*.32,1.12,.42,.26,.06,.22,enamel)
    // Overhead dental reflector lamp arm.
    L([cx,1.45,-.1],[0,1.88,.08],.025,chrome)
    b.shape('globe',0,1.84,.12,.22,.16,.18,late?dark:lit(0xfff4d6,6))
   })
   addObs(obstacles,ux,8.8,1.05,1.9)
  }
  // Glazed sterilizer & instrument cabinet on solid west wall (-23.46, 6.1).
  B(-23.46,.92,6.1,.52,1.84,1.38,late?rust:enamel)
  B(-23.18,1.22,6.1,.03,.92,1.2,glass)
  addObs(obstacles,-23.46,6.1,.58,1.45)
  // Nurse chart desk on solid east wall (-18.69, 6.1).
  B(-18.69,.38,6.1,.58,.76,1.28,late?rust:enamel)
  B(-18.69,.78,6.1,.62,.04,1.32,cream)
  addObs(obstacles,-18.69,6.1,.64,1.35)
  b.shape('sheet',-23.66,1.9,10.3,1.05,.82,.001,poster('hands'),rot(H))
  return true
 }

 // --- 4) Milchbar & Feinkost (443441969) ---
 if(id===milkBar.id&&f===0&&c.i===0){
  // Refrigerated Dairy & Pastry Counter (-2.4, 3.8) with open-framed display vitrine so bottles/pastries stay clearly visible.
  B(-2.4,.44,3.8,6.8,.88,1.06,late?rust:sky)
  B(-2.4,.9,3.8,6.9,.06,1.14,cream)
  for(const fx of [-5.75,-2.4,.95])B(fx,1.26,3.8,.06,.7,.92,chrome)
  for(const fx of [-5.75,-2.4,.95])B(fx,1.26,3.34,.045,.7,.045,chrome)
  B(-2.4,1.62,3.8,6.82,.05,.96,chrome)
  B(-2.4,1.28,3.34,6.78,.04,.04,chrome)
  B(-2.4,1.22,3.82,6.72,.04,.74,cream)
  if(!late){
   // Glass milk bottles, Kefir jars & pastry trays inside framed vitrine.
   for(let i=-7;i<=7;i+=2){
    C(-2.4+i*.38,1.06,3.62,.055,.24,i%4?ivory:s(0x88b878,33,.28))
    B(-2.4+i*.38,1.3,3.78,.38,.08,.34,s(0xd8a86a,3,.65))
   }
  }
  addObs(obstacles,-2.4,3.8,6.95,1.22)

  // Milkshake Bar Counter (4.4, 3.8) with 3 Воронеж-2 triple-spindle mixers & overhead БУФЕТ menu fascia.
  B(4.4,.44,3.8,3.8,.88,1.02,late?rust:sky)
  B(4.4,.9,3.8,3.9,.06,1.1,cream)
  for(const mx of [3.2,4.1,5.0]){
   B(mx,1.08,3.8,.28,.34,.26,chrome)
   C(mx,1.04,3.62,.055,.18,chrome)
  }
  C(5.85,1.16,3.85,.18,.48,chrome)
  // Counter-supported overhead menu fascia board (clear of outer windows) with БУФЕТ sign facing customers (-z).
  for(const px of [2.7,6.1])C(px,1.56,4.25,.04,1.38,chrome)
  B(4.4,2.25,4.25,3.7,.44,.08,late?rust:red)
  S(4.4,2.25,4.20,2.2,.34,114,rot(PI),late?.2:.9)
  addObs(obstacles,4.4,3.8,3.95,1.18)

  // 4 grounded chrome-pedestal stand-up milk-bar tables.
  for(const [tx,tz] of [[-4.8,-1.6],[-4.8,1.0],[4.8,-1.6],[4.8,1.0]]){
   C(tx,.03,tz,.28,.06,dark)
   C(tx,.53,tz,.05,.98,chrome)
   C(tx,1.04,tz,.44,.05,late?rust:cream)
   addObs(obstacles,tx,tz,.96,.96)
  }
  return true
 }

 return false
}
