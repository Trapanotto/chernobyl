// Prypjat Police HQ (МВС, 84141706), Furniture Store „Mebli“ (260103129),
// Mittelschule Nr. 5 (7618286) and Mittelschule Nr. 2 (2815251).
// Building outlines derive from OSM; interiors, vehicles and props are model studies.
import {surface as s,lit} from './geometry.js'
import {poster} from './murals.js'
import {PI,TAU,rng,sin,cos,rot} from './math.js'
const H=PI/2

export const miliz={id:84141706}
export const mebli={id:260103129}
export const school5={id:7618286}
export const school2={id:2815251}

export function inCivicSchoolsArea(x,z){
 return Math.hypot(x+291,z-476)<52||Math.hypot(x+641,z+625)<60||Math.hypot(x+35,z-351)<52||Math.hypot(x+364,z+111)<65
}

export const civicSchoolsViews={
 milizhof:{site:true,city:true,x:-318,z:522,y:0,yaw:Math.atan2(-291+318,522-476.2),pitch:.08}
}

export function civicSchoolsBlock(x,z){
 return Math.abs(x+326)<2.3&&Math.abs(z-515)<1.2
}

const concrete=s(0x9a988f,0,.8,.05,.25)
const oak=s(0x8d5f36,27,.46,.12,.45)
const walnut=s(0x4b2f1f,27,.38,.18,.42)
const pine=s(0xb58d58,27,.58,.06,.45)
const cream=s(0xe2dccb,3,.56,.06,.34)
const dark=s(0x222628,9,.36,.24,.36)
const rust=s(0x7a472d,22,.78,.34,.45)
const steel=late=>s(late?0x6f4b36:0x8c9496,late?4:2,.4,.62,.42)
const brass=s(0xc49c54,2,.32,.68,.4)
const glass=s(0x8aa8ad,33,.16,.36,.42)
const teal=s(0x3a6c70,3,.46,.14,.34)
const red=s(0xb53226,3,.44,.08,.35)
const blue=s(0x265285,3,.44,.08,.35)
const yellow=s(0xe2b02c,3,.42,.12,.38)
const green=s(0x3e6b4f,3,.5,.12,.38)
const velvet=s(0x8f2222,28,.86,.02,.55)
const ivory=s(0xede9dc,3,.45,.04,.32)
const bookCols=[0x8e2d24,0x2c5678,0x3f6b47,0xc79a3d,0xd6cbb2,0x6b3a58].map(c=>s(c,3,.72,.04,.5))

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function civicSchoolsExterior(b,late){
 const B=b.box.bind(b),C=b.cyl.bind(b),L=b.link.bind(b)
 // 1) Miliz HQ (84141706) rooftop VHF radio mast with 3 radial whip dipoles.
 const roofY=4*3.05+.58
 b.group(-291.0,roofY,476.2,rot(),()=>{
  B(0,.22,0,1.4,.44,1.4,concrete)
  C(0,3.8,0,.08,7.2,steel(late),undefined,'pipe')
  for(let i=0;i<3;i++){
   const a=i*TAU/3
   L([.65*sin(a),.44,.65*cos(a)],[0,4.2,0],.025,steel(late))
   L([0,6.6,0],[1.4*sin(a),6.2,1.4*cos(a)],.02,steel(late))
  }
  if(!late)b.shape('globe',0,7.45,0,.18,.18,.18,lit(0xff4228,8))
 })
 // 2) Parked Soviet МІЛІЦІЯ patrol sedan at (-326, 515) (matches civicSchoolsBlock).
 b.group(-326,0,515,rot(.52),()=>{
  const body=late?rust:yellow,stripe=late?s(0x3a495c,4,.72,.1,.4):blue
  B(0,.62,0,4.18,.56,1.62,body)
  B(0,.64,0,4.2,.16,1.66,stripe)
  B(-.18,1.14,0,2.08,.5,1.44,body)
  B(-.18,1.16,0,1.92,.36,1.48,glass)
  for(const wx of [-1.28,1.28])for(const wz of [-.78,.78]){
   C(wx,.32,wz,.32,.18,dark,rot(0,H))
   C(wx,.32,wz+(wz>0?.08:-.08),.16,.04,steel(late),rot(0,H))
  }
  for(const f of [-1,1])B(f*2.1,.42,0,.14,.14,1.64,steel(late))
  // Roof beacon bar & speaker horn.
  B(-.18,1.44,0,.22,.08,.96,dark)
  for(const sz of [-.32,.32])C(-.18,1.52,sz,.08,.12,late?s(0x465266,4,.6,.2):lit(0x2d7dff,6))
  if(!late)B(.82,.94,.42,.2,.14,.18,cream)
 })
}

export function civicSchoolsRoom(spec,c,k){
 const {b,B,C,L,m,f,late,obstacles}=spec
 const id=m.b.id

 // --- 1) Stadtabteilung der Miliz (84141706) ---
 if(id===miliz.id&&f===0){
  if(c.i===11){
   // Duty Dispatch Center (Чергова частина).
   // Armored duty counter with glazed upper window on west wall.
   B(-5.75,.52,19.2,.82,1.04,2.54,late?rust:oak)
   B(-5.75,1.06,19.2,.88,.05,2.62,cream)
   B(-5.36,1.62,19.2,.04,1.05,2.42,glass)
   B(-5.36,2.16,19.2,.12,.08,2.56,steel(late))
   addObs(obstacles,-5.75,19.2,.92,2.64)
   // North radio console & Prypjat sector status map.
   B(-3.69,.42,17.28,2.16,.84,.68,late?rust:teal)
   B(-3.69,.96,17.28,.64,.26,.38,dark)
   if(!late){
    B(-3.02,.92,17.28,.22,.16,.24,red)
    C(-3.69,1.16,17.16,.018,.22,steel(false))
    b.shape('globe',-3.52,.98,17.08,.045,.045,.045,lit(0x74e885,7))
   }
   addObs(obstacles,-3.69,17.28,2.24,.76)
   b.shape('sheet',-3.69,1.88,16.78,1.5,.98,.001,poster('map'))
   // Tall steel key & equipment safe along east wall.
   B(-1.35,.96,18.5,.58,1.92,1.06,late?rust:s(0x4b5752,3,.5,.35,.4))
   C(-1.66,.96,18.65,.04,.08,brass,rot(0,0,H))
   addObs(obstacles,-1.35,18.5,.66,1.14)
   return true
  }
  if(c.i===13){
   // Holding Cell (КПЗ) partitioned by floor-to-ceiling vertical steel bars.
   const bar=steel(late)
   for(let z=16.72;z<=20.08;z+=.16)C(.55,1.52,z,.022,3.04,bar)
   for(const y of [.45,1.25,2.05,2.85])B(.55,y,18.4,.05,.05,3.42,bar)
   B(-.18,1.52,20.1,1.46,3.04,.08,bar)
   // Wooden plank sleeping bench anchored inside cell.
   B(-.32,.44,18.4,.72,.06,2.1,late?rust:pine)
   for(const sz of [-.85,.85])B(-.32,.22,18.4+sz,.64,.44,.08,bar)
   obstacles.push([-.86,16.68,.68,20.15])
   // East booking desk & grounded stool.
   B(4.08,.38,19.1,.74,.05,1.56,late?rust:oak)
   for(const lx of [-.31,.31])for(const lz of [-.7,.7])B(4.08+lx,.19,19.1+lz,.05,.38,.05,dark)
   B(3.45,.46,19.1,.34,.04,.34,oak)
   for(const lx of [-.13,.13])for(const lz of [-.13,.13])B(3.45+lx,.23,19.1+lz,.04,.46,.04,dark)
   addObs(obstacles,3.96,19.1,1.32,1.64)
   return true
  }
 }

 // --- 2) Möbelhaus „Mebli“ (260103129) ---
 if(id===mebli.id&&f===0&&c.i===0){
  // Grand piano on carpeted showroom podium (2.8, 12.6).
  B(2.8,.07,12.6,3.2,.14,3.0,late?s(0x5d564c,28,.9):red)
  b.group(2.8,.14,12.6,rot(-.4),()=>{
   const body=late?s(0x3a3530,4,.75,.08,.4):dark
   // 3 grounded legs.
   for(const [lx,lz] of [[-.58,.58],[.58,.58],[0,-.82]])C(lx,.36,lz,.06,.72,body)
   // Curved body + keyboard desk.
   B(0,.82,.25,1.42,.26,.92,body)
   C(0,.82,-.46,.71,.26,body)
   B(0,.78,.78,1.38,.12,.32,body)
   B(0,.85,.82,1.28,.04,.18,late?s(0x9e9786,3,.7):ivory)
   // Open/fallen lid showing brass harp frame in 2019.
   if(!late){
    B(-.06,1.16,-.06,1.4,.04,1.68,body,rot(0,0,.38))
    L([.52,.94,.2],[.62,1.36,.2],.018,brass)
   }else{
    B(0,.98,-.15,1.2,.04,1.4,brass)
    B(.24,1.02,.1,1.36,.04,1.6,body,rot(.08,.06,-.24))
   }
   // Pedals lyre.
   L([-.16,.7,.52],[-.16,.06,.52],.02,body);L([.16,.7,.52],[.16,.06,.52],.02,body)
   B(0,.08,.52,.38,.05,.12,brass)
  })
  addObs(obstacles,2.8,12.6,3.4,3.2)

  // Two walnut upright „Україна“ pianos beside podium.
  for(const pz of [12.0,14.2]){
   b.group(6.8,0,pz,rot(-H),()=>{
    const pCol=late?rust:walnut
    B(0,.62,0,1.46,1.24,.44,pCol)
    B(0,.74,.28,1.4,.12,.22,pCol)
    B(0,.81,.3,1.28,.04,.16,late?s(0x9e9786,3,.7):ivory)
    B(0,.08,.18,.34,.04,.1,brass)
   })
   addObs(obstacles,6.8,pz,.82,1.56)
  }

  // 3 Soviet living-room furniture islands (стінка + sofa + armchairs + coffee table).
  for(const ix of [-16.5,-9.5,13.5]){
   b.group(ix,0,12.8,rot(),()=>{
    const unit=late?rust:walnut,uphol=late?s(0x6e6254,28,.9):teal
    // Tall wall-unit sideboard (стінка).
    B(0,1.08,1.18,3.6,2.16,.52,unit)
    for(const sx of [-1.05,0,1.05])B(sx,1.32,.91,.88,.72,.03,glass)
    // 3-seat sofa.
    B(0,.28,-.65,2.05,.24,.82,uphol)
    B(0,.68,-.98,2.05,.62,.2,uphol)
    for(const lx of [-.92,.92])for(const lz of [-.96,-.32])B(lx,.08,lz,.08,.16,.08,oak)
    // Pair of armchairs & coffee table.
    for(const sx of [-1.45,1.45]){
     B(sx,.26,.15,.72,.22,.68,uphol)
     B(sx,.62,.42,.72,.52,.18,uphol)
     for(const lx of [-.28,.28])for(const lz of [-.12,.42])B(sx+lx,.08,lz,.06,.16,.06,oak)
    }
    B(0,.44,.12,1.1,.05,.62,late?rust:oak)
    for(const lx of [-.46,.46])for(const lz of [-.24,.24])B(lx,.22,.12+lz,.05,.44,.05,oak)
   })
   addObs(obstacles,ix,12.8,4.0,3.2)
  }
  // Order & cashier counter.
  B(-16.5,.46,4.2,3.4,.92,.78,late?rust:oak)
  B(-16.5,.94,4.2,3.5,.05,.86,cream)
  addObs(obstacles,-16.5,4.2,3.56,.88)
  return true
 }

 // --- 3) Mittelschule Nr. 5 (7618286) ---
 if(id===school5.id&&f===0){
  if(c.i===9){
   // School Library (Шкільна бібліотека).
   const R=rng(7618286)
   for(const vz of [-7.4,-5.5,-3.6]){
    b.group(-14.3,0,vz,rot(),()=>{
     B(0,1.02,0,2.08,2.04,.46,late?rust:oak)
     for(let j=0;j<4;j++){
      const y=.36+j*.42
      B(0,y,0,2.0,.03,.42,cream)
      for(let i=-7;i<=7;i++)if(!(late&&R()<.5)){
       B(i*.12,y+.15,.08,.09,.24,.22,bookCols[(i+j+30)%bookCols.length])
      }
     }
    })
    addObs(obstacles,-14.3,vz,2.14,.54)
   }
   // Reading desk with 4 grounded chairs & green banker lamps.
   B(-9.35,.74,-6.2,1.12,.06,2.05,late?rust:oak)
   for(const lx of [-.48,.48])for(const lz of [-.92,.92])B(-9.35+lx,.37,-6.2+lz,.06,.74,.06,oak)
   for(const lz of [-.55,.55])for(const sx of [-.8,.8]){
    B(-9.35+sx,.44,-6.2+lz,.38,.04,.38,oak)
    for(const clx of [-.15,.15])for(const clz of [-.15,.15])B(-9.35+sx+clx,.22,-6.2+lz+clz,.04,.44,.04,dark)
   }
   if(!late)for(const lz of [-.55,.55]){
    C(-9.35,.88,-6.2+lz,.04,.24,brass)
    B(-9.35,1.02,-6.2+lz,.18,.1,.26,green)
   }
   addObs(obstacles,-9.35,-6.2,1.88,2.12)
   // Librarian card-catalog desk.
   B(-9.35,.46,-3.4,.84,.92,1.32,late?rust:oak)
   addObs(obstacles,-9.35,-3.4,.92,1.38)
   b.shape('sheet',c.l+.14,1.95,-5.5,1.15,.85,.001,poster('books'),rot(H))
   b.shape('sheet',c.r-.14,1.95,-5.5,1.15,.85,.001,poster('alphabet'),rot(-H))
   if(late){
    // 48 scattered Soviet textbooks & open white pages across floor (no obstacles).
    for(let i=0;i<48;i++){
     const tx=-13.2+R()*4.6,tz=-8.6+R()*6.0
     B(tx,.022,tz,.19,.03,.25,i%3===0?ivory:bookCols[i%bookCols.length],rot(R()*TAU))
    }
   }
   return true
  }
  if(c.i===15){
   // Pioneer Room (Піонерська кімната).
   B(-7.25,1.08,-5.5,.58,2.16,2.72,late?rust:oak)
   B(-6.94,1.15,-5.5,.04,1.6,2.4,glass)
   B(-7.25,1.18,-5.5,.12,1.4,1.8,late?s(0x5b3532,28,.9):velvet)
   addObs(obstacles,-7.25,-5.5,.66,2.8)
   // Display table holding 4 red/white Pioneer snare drums & brass bugles.
   B(-.78,.74,-5.5,.82,.06,3.1,late?rust:oak)
   for(const lx of [-.34,.34])for(const lz of [-1.4,1.4])B(-.78+lx,.37,-5.5+lz,.06,.74,.06,oak)
   for(let i=0;i<4;i++){
    const dz=-6.6+i*.74
    C(-.78,.89,dz,.19,.24,late?s(0x8e5950,4,.7):red)
    for(const dy of [.79,.99])C(-.78,dy,dz,.20,.03,ivory)
    if(!late&&i%2===0)C(-.55,.81,dz+.28,.04,.38,brass,rot(0,H))
   }
   addObs(obstacles,-.78,-5.5,.9,3.2)
   b.shape('sheet',c.l+.14,1.9,-3.4,1.1,.8,.001,poster('atom'),rot(H))
   return true
  }
 }

 // --- 4) Mittelschule Nr. 2 (2815251) ---
 if(id===school2.id&&f===0&&c.i===3){
  // School Craft & Metalwork Shop (Майстерня трудового навчання).
  for(const wx of [-20.8,-15.1])for(const wz of [9.2,12.6]){
   b.group(wx,0,wz,rot(),()=>{
    B(0,.82,0,1.52,.1,.78,late?rust:pine)
    for(const lx of [-.66,.66])for(const lz of [-.32,.32])B(lx,.41,lz,.08,.82,.08,late?rust:oak)
    B(0,.22,0,1.3,.06,.56,oak)
    // Cast-iron bench vise.
    B(.48,.93,.22,.22,.16,.24,dark)
    B(.48,.95,.36,.24,.08,.06,steel(late))
   })
   addObs(obstacles,wx,wz,1.62,.86)
  }
  // 2 green school wood-turning lathes (СТД-120) along north wall.
  for(const lx of [-19.8,-16.1]){
   b.group(lx,0,7.45,rot(),()=>{
    B(0,.46,0,1.22,.92,.54,late?rust:green)
    B(0,.98,0,1.16,.12,.28,dark)
    B(-.42,1.14,0,.28,.24,.28,green)
    B(.38,1.12,0,.18,.2,.22,green)
    C(-.12,1.14,0,.04,.48,steel(late),rot(0,0,H))
   })
   addObs(obstacles,lx,7.45,1.32,.64)
  }
  return true
 }

 return false
}
