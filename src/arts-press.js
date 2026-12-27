// Children's Art School (84141801), Central Square Restaurant "Polissja-Terrasse" (205936235),
// Textile House "Switanok" (209878497) and City Print Shop "Tribuna Energetika" (260106817).
// Footprints derive from OSM; interiors, fixtures and equipment are model studies.
import {surface as s} from './geometry.js'
import {PI,rot} from './math.js'
const H=PI/2

export const artSchool={id:84141801}
export const squareRestaurant={id:205936235}
export const textileHouse={id:209878497}
export const printShop={id:260106817}

const oak=s(0x8d5f36,27,.46,.12,.45)
const darkWood=s(0x523620,27,.52,.1,.4)
const parquet=s(0xa87c4b,27,.38,.16,.38)
const cream=s(0xe2dccb,3,.56,.06,.34)
const ivory=s(0xede9dc,3,.48,.04,.32)
const dark=s(0x222628,9,.36,.24,.36)
const iron=s(0x2c3034,2,.44,.58,.4)
const rust=s(0x7a472d,22,.78,.34,.45)
const steel=late=>s(late?0x6f4b36:0x9ca4a6,late?4:2,.36,.68,.4)
const chrome=s(0xc8cfd2,2,.24,.78,.38)
const brass=s(0xc49c54,2,.32,.68,.4)
const red=s(0xb53226,3,.44,.08,.35)
const crimson=s(0x8d2326,28,.82,.04,.44)
const blue=s(0x2e6491,3,.44,.08,.35)
const cobalt=s(0x284e8c,3,.34,.24,.35)
const yellow=s(0xe2b02c,3,.42,.12,.38)
const emerald=s(0x2a764c,3,.52,.08,.36)
const linen=s(0xd8ccb2,28,.86,.02,.46)
const paper=s(0xebe7da,3,.82,.02,.4)
const oldPaper=s(0x9e927c,7,.9,.02,.45)
const plaster=s(0xe5e3da,3,.64,.04,.34)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function artsPressRoom(spec,c,k){
 const {b,B,C,L,S,m,f,late,obstacles}=spec
 const id=m.b.id
 const st=steel(late)

 // --- 1) Kinderkunstschule · Entusiastiw 7 (84141801) ---
 if(id===artSchool.id&&f===0&&c.i===1){
  // Circular wooden still-life podium at (-4.8, -5.2) with classical plaster bust & amphora.
  C(-4.8,.29,-5.2,.72,.58,late?rust:oak)
  C(-4.8,.59,-5.2,.74,.05,late?s(0x6e6456,28,.9):cobalt)
  if(!late){
   C(-5.0,.76,-5.2,.14,.3,plaster)
   b.shape('globe',-5.0,1.04,-5.2,.24,.32,.24,plaster)
   C(-4.52,.82,-5.05,.16,.42,blue)
   C(-4.52,1.08,-5.05,.08,.16,blue)
  }else{
   C(-4.95,.72,-5.18,.13,.28,oldPaper,rot(1.3,.4))
   C(-4.55,.72,-5.08,.14,.36,s(0x52646c,7,.9),rot(1.4,.8))
  }
  addObs(obstacles,-4.8,-5.2,1.65,1.65)

  // 4 wooden A-frame painting easels angled toward (-4.8, -5.2).
  const easels=[
   [-5.6,-6.5,yellow],
   [-3.6,-6.8,blue],
   [-1.2,-6.6,emerald],
   [.5,-5.8,red]
  ]
  for(const [ex,ez,col] of easels){
   const a=Math.atan2(-4.8-ex,-5.2-ez)
   b.group(ex,0,ez,rot(a),()=>{
    for(const sx of [-.24,.24])L([sx,0,-.22],[sx*.2,1.65,.12],.028,late?rust:oak)
    L([0,0,.38],[0,1.65,.1],.028,late?rust:oak)
    B(0,.88,-.06,.78,.05,.08,late?rust:oak)
    B(0,1.22,-.03,.68,.62,.03,late?oldPaper:paper,rot(-.12))
    if(!late){
     B(-.12,1.28,-.01,.26,.22,.015,col,rot(-.12))
     B(.14,1.15,-.01,.22,.28,.015,ivory,rot(-.12))
    }
   })
   addObs(obstacles,ex,ez,.85,.85)
  }

  // Open paint, brush & plaster-cast shelving against solid east interior wall (x=2.11).
  B(1.72,.96,-3.8,.52,1.92,2.55,late?rust:oak)
  for(const sy of [.45,.95,1.45]){
   B(1.66,sy,-3.8,.48,.04,2.45,cream)
   if(!late){
    for(let i=-2;i<=2;i++){
     const col=[red,blue,yellow,emerald,cobalt][(i+5)%5]
     C(1.6,sy+.09,-3.8+i*.42,.07,.14,col)
    }
    b.shape('globe',1.6,sy+.18,-3.1,.22,.22,.22,plaster)
   }
  }
  addObs(obstacles,1.72,-3.8,.75,2.75)
  return true
 }

 // --- 2) Restaurant "Polissja-Terrasse" · Zentralplatz (205936235) ---
 if(id===squareRestaurant.id&&f===0&&c.i===0){
  // Flush inlaid parquet dance floor at center (-3.0, 2.25) — ZERO obstacle!
  B(-3.0,.012,2.25,7.2,.024,5.4,late?s(0x6e5c48,27,.8):parquet)

  // 6 linen-draped banquet tables with crimson chairs.
  for(const tx of [-8.8,2.8])for(const tz of [-.6,2.4,5.4]){
   B(tx,.38,tz,.14,.76,.14,darkWood)
   B(tx,.76,tz,1.32,.06,.98,late?s(0x7c7260,28,.9):ivory)
   B(tx,.62,tz,1.38,.26,1.04,late?s(0x756b5b,28,.9):linen)
   if(!late){
    C(tx,.92,tz,.07,.24,chrome)
    for(const px of [-.38,.38])C(tx+px,.82,tz,.12,.03,ivory)
   }
   for(const sz of [-.68,.68]){
    B(tx,.22,tz+sz,.06,.44,.06,darkWood)
    B(tx,.44,tz+sz,.42,.06,.42,late?rust:crimson)
    B(tx,.7,tz+sz+Math.sign(sz)*.18,.42,.48,.06,late?rust:crimson)
   }
   addObs(obstacles,tx,tz,1.45,1.95)
  }

  // Raised orchestra alcove along solid east interior wall (10.6, 2.8).
  B(10.6,.17,2.8,3.8,.34,5.6,late?s(0x5d4c3e,27,.85):darkWood)
  // Upright lacquered piano.
  B(11.6,.98,1.5,.68,1.28,1.52,late?rust:dark)
  B(11.15,.98,1.5,.28,.12,1.38,ivory)
  // Brass snare/bass drum kit & chrome mic stand.
  C(10.2,.72,4.1,.34,.36,late?rust:brass,rot(0,0,H))
  C(9.8,.56,3.5,.16,.12,chrome)
  C(9.35,.4,2.6,.16,.06,dark)
  C(9.35,1.15,2.6,.02,1.5,chrome)
  B(9.35,1.92,2.6,.16,.08,.08,dark)
  addObs(obstacles,10.6,2.8,4.0,5.8)

  // Open-framed buffet bar at (-15.2, 2.8) facing east (+x) with gold БУФЕТ (114) fascia (NO opaque glass!).
  B(-15.2,.44,2.8,1.7,.88,5.5,late?rust:crimson)
  B(-15.2,.91,2.8,1.82,.06,5.62,cream)
  for(const pz of [.2,2.8,5.4])B(-14.42,1.25,pz,.04,.64,.04,chrome)
  B(-14.42,1.57,2.8,.05,.04,5.2,chrome)
  for(const pz of [.35,5.25])C(-14.42,1.56,pz,.04,1.38,chrome)
  B(-14.42,2.25,2.8,.08,.44,5.1,late?rust:red)
  S(-14.36,2.25,2.8,2.4,.34,114,rot(H),late?.2:.9)
  if(!late){
   for(let i=-2;i<=2;i++)C(-15.2,1.06,2.8+i*.9,.08,.28,i%2?emerald:brass)
   B(-15.1,1.06,5.0,.38,.26,.34,dark)
  }
  addObs(obstacles,-15.2,2.8,2.05,5.85)
  return true
 }

 // --- 3) Textil- & Stoffhaus "Switanok" · Entusiastiw 17 (209878497) ---
 if(id===textileHouse.id&&f===0&&c.i===0){
  // 2 stepped fabric-bolt display gondolas at (-7.4, -3.8) and (-7.4, 2.6).
  const swatches=[red,cobalt,yellow,emerald,ivory,crimson,blue]
  for(const [gi,gz] of [-3.8,2.6].entries()){
   B(-7.4,.36,gz,1.9,.72,4.1,late?rust:oak)
   B(-7.4,.86,gz,1.15,.28,3.9,late?rust:cream)
   for(let i=-3;i<=3;i++){
    const pz=gz+i*.52
    const c1=late?oldPaper:swatches[(i+gi*3+7)%swatches.length]
    const c2=late?s(0x6b5c4d,28,.9):swatches[(i+gi*2+9)%swatches.length]
    C(-7.95,1.02,pz,.12,.68,c1)
    C(-6.85,1.02,pz,.12,.68,c2)
    C(-7.4,1.3,pz,.13,.66,late?oldPaper:swatches[(i+4)%swatches.length])
   }
   addObs(obstacles,-7.4,gz,2.2,4.45)
  }

  // 3 dressmaker mannequins on round pedestals at (1.4, -5.2 / -3.4 / -1.6).
  for(const [mz,col] of [[-5.2,red],[-3.4,cobalt],[-1.6,yellow]]){
   C(1.4,.14,mz,.34,.28,late?rust:oak)
   C(1.4,.58,mz,.04,.64,chrome)
   C(1.4,1.02,mz,.18,.48,late?oldPaper:linen)
   B(1.4,1.36,mz,.18,.34,.36,late?oldPaper:col)
   b.shape('globe',1.4,1.62,mz,.14,.16,.14,late?rust:oak)
   addObs(obstacles,1.4,mz,.85,.85)
  }

  // Tailor cutting & sewing counter at (1.4, 3.2) with МАГАЗИН (121) facing west (-x).
  B(1.4,.44,3.2,1.5,.88,4.5,late?rust:oak)
  B(1.4,.91,3.2,1.62,.06,4.62,cream)
  if(!late){
   // Brass yardstick & vintage Чайка sewing machine.
   B(1.0,.96,1.6,.06,.02,1.0,brass)
   B(1.38,1.08,3.6,.36,.28,.54,ivory)
   B(1.38,1.22,3.42,.18,.12,.38,chrome)
   B(1.5,1.08,5.0,.4,.26,.34,dark)
  }
  for(const pz of [1.2,5.2])C(.72,1.56,pz,.04,1.38,chrome)
  B(.72,2.25,3.2,.08,.44,4.2,late?rust:red)
  S(.66,2.25,3.2,2.4,.34,121,rot(-H),late?.2:.9)
  addObs(obstacles,1.4,3.2,1.8,4.85)
  return true
 }

 // --- 4) Stadtdruckerei "Tribuna Energetika" · Kurtschatowa 25 (260106817) ---
 if(id===printShop.id&&f===0&&c.i===0){
  // Cast-iron sheet-fed offset printing press (ПОЛ-54) at (5.4, -2.0).
  B(5.4,.14,-2.0,2.3,.28,4.7,late?rust:dark)
  for(const sx of [4.45,6.35])B(sx,1.08,-2.0,.26,1.65,4.1,late?rust:iron)
  for(const cz of [-3.1,-2.0,-.9]){
   C(5.4,1.28,cz,.34,1.72,late?rust:chrome,rot(0,0,H))
  }
  // Drive motor & red emergency stop box.
  C(4.15,.68,-2.8,.28,.62,late?rust:blue,rot(0,0,H))
  B(4.28,1.48,-.8,.12,.22,.16,red)
  // Feed stack & delivery tray with printed newsprint bundles.
  B(5.4,.82,-4.0,1.4,.95,.72,late?oldPaper:paper)
  B(5.4,.74,.05,1.4,.72,.88,late?oldPaper:paper)
  if(!late){
   B(5.4,1.16,.05,1.24,.12,.72,cobalt)
  }else{
   B(3.9,.03,.6,.52,.015,.36,oldPaper,rot(.35))
   B(4.2,.03,1.2,.48,.015,.34,oldPaper,rot(-.4))
  }
  addObs(obstacles,5.4,-2.0,2.65,5.05)

  // 2 giant newsprint paper rolls on wooden floor cradles at (5.4, 4.2).
  for(const rz of [3.4,5.0]){
   for(const sx of [4.7,6.1])B(sx,.16,rz,.24,.32,1.0,late?rust:darkWood)
   C(5.4,.68,rz,.52,1.9,late?oldPaper:paper,rot(0,0,H))
   C(5.4,.68,rz,.12,1.98,dark,rot(0,0,H))
  }
  addObs(obstacles,5.4,4.2,2.45,3.45)

  // Compositor's type-case & proof-reading table at (-0.2, -4.6).
  B(-.2,.44,-4.6,2.1,.88,1.1,late?rust:oak)
  B(-.2,.98,-4.6,2.0,.18,.92,darkWood,rot(.18))
  if(!late){
   C(-.95,1.02,-4.3,.09,.18,dark)
   C(.7,1.08,-4.45,.04,.38,chrome)
   C(.7,1.28,-4.45,.16,.1,emerald)
   B(.1,1.08,-4.55,.52,.04,.36,paper,rot(.18))
  }
  addObs(obstacles,-.2,-4.6,2.4,1.4)
  return true
 }

 return false
}
