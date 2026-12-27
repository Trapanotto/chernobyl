// Bread Factory Хлібозавод (84141698), Service House "Pobut" (84141816),
// Polyclinic & Physiotherapy (776620978) and Grocery "Berjoska" (84141367).
// Footprints derive from OSM; interiors, machinery and equipment are model studies.
import {surface as s,lit} from './geometry.js'
import {poster} from './murals.js'
import {PI,rot} from './math.js'
const H=PI/2

export const breadFactory={id:84141698}
export const serviceHouse={id:84141816}
export const physioClinic={id:776620978}
export const berjoska={id:84141367}

const oak=s(0x8d5f36,27,.46,.12,.45)
const walnut=s(0x4b2f1f,27,.38,.18,.42)
const pine=s(0xb58d58,27,.58,.06,.45)
const cream=s(0xe2dccb,3,.56,.06,.34)
const enamel=s(0xe2e0d4,3,.42,.08,.35)
const dark=s(0x222628,9,.36,.24,.36)
const rust=s(0x7a472d,22,.78,.34,.45)
const steel=late=>s(late?0x6f4b36:0x9ca4a6,late?4:2,.36,.68,.4)
const chrome=s(0xc8cfd2,2,.24,.78,.38)
const mirror=s(0x8eb8c4,9,.12,.72,.32)
const teal=s(0x3a6c70,3,.46,.14,.34)
const sky=s(0x5292b2,3,.44,.12,.34)
const red=s(0xb53226,3,.44,.08,.35)
const blue=s(0x2e6491,3,.44,.08,.35)
const yellow=s(0xe2b02c,3,.42,.12,.38)
const ivory=s(0xede9dc,3,.48,.04,.32)
const crust=s(0xb87638,6,.78,0,.45)
const cheese=s(0xe6c358,3,.62,.02,.4)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function bakeryServicesRoom(spec,c,k){
 const {b,B,C,L,S,m,f,late,obstacles}=spec
 const id=m.b.id
 const st=steel(late)

 // --- 1) Großbäckerei (Хлібозавод, 84141698) ---
 if(id===breadFactory.id&&f===0&&c.i===0){
  // 18 m mechanized bread tunnel oven (ФТЛ-2) at (18.0, 3.8) + discharge conveyor to z=15.6.
  B(18.0,1.08,3.8,3.4,2.16,17.6,late?rust:cream)
  B(18.0,2.22,3.8,3.5,.14,17.8,st)
  for(const dz of [-4.5,-1.5,1.5,4.5,7.5]){
   B(16.26,1.15,dz,.08,.92,1.6,st)
   B(16.21,1.15,dz,.04,.32,.48,dark)
  }
  for(const fz of [-1.2,8.8])C(18.0,2.92,fz,.34,1.38,st)
  // South discharge slat conveyor carrying golden loaves in 1986.
  B(18.0,.42,14.1,2.2,.84,3.0,st)
  B(18.0,.86,14.1,1.8,.05,3.0,dark)
  if(!late)for(const lz of [13.2,14.1,15.0])for(const lx of [17.45,18.0,18.55]){
   b.shape('pillow',lx,.95,lz,.38,.16,.24,crust)
  }
  addObs(obstacles,18.0,5.2,3.6,20.8)

  // 2 Spiral dough mixers (ХТШ) with stainless rolling dough bowls (Дежа).
  for(const mz of [-1.5,6.5]){
   B(9.0,.85,mz,1.1,1.7,1.2,late?rust:teal)
   C(10.1,.52,mz,.68,.84,st)
   C(10.1,.96,mz,.62,.08,late?dark:ivory)
   L([9.55,1.4,mz],[10.1,1.4,mz],.12,st)
   addObs(obstacles,9.5,mz,2.5,2.2)
  }

  // 3 Rolling bread-cooling trolleys (Вагонетки) with multi-tier wooden loaf trays.
  for(const [tx,tz] of [[12.5,14.5],[15.0,17.5],[22.2,14.5]]){
   for(const lx of [-.6,.6])for(const lz of [-.4,.4])C(tx+lx,.78,tz+lz,.025,1.56,st)
   for(const ty of [.32,.72,1.12,1.52]){
    B(tx,ty,tz,1.34,.05,.92,late?rust:pine)
    if(!late)for(const lx of [-.4,0,.4])b.shape('pillow',tx+lx,ty+.09,tz,.32,.14,.22,crust)
   }
   addObs(obstacles,tx,tz,1.5,1.1)
  }
  return true
 }

 // --- 2) Dienstleistungshaus "Pobut" · Entusiastiw 9 (84141816) ---
 if(id===serviceHouse.id&&f===0&&c.i===0){
  // Hairdressing Salon (Перукарня) along solid interior east wall north span (z in [-11.4, -2.8]).
  // Thin walnut backing (x=11.88, w=0.16), mirrors clearly protruding in front at x=11.77.
  B(11.88,1.15,-7.1,.16,2.1,8.6,late?rust:walnut)
  for(const vz of [-10.2,-8.2,-6.2,-4.2]){
   B(11.77,1.42,vz,.03,1.06,1.1,late?dark:mirror)
   B(11.55,.78,vz,.45,.06,1.32,late?rust:cream)
   if(!late)b.shape('globe',11.68,2.04,vz,.14,.14,.14,lit(0xffe0a4,4.2))
   // Grounded hydraulic salon chair.
   C(10.1,.04,vz,.28,.08,dark)
   C(10.1,.28,vz,.08,.44,chrome)
   B(10.1,.52,vz,.52,.1,.52,late?rust:red)
   B(10.34,.82,vz,.1,.52,.52,late?rust:red)
  }
  // 2 Soviet dome hood hair-dryers (Сушуар) on chrome floor stands.
  for(const hz of [-11.4,-2.9]){
   C(10.1,.04,hz,.26,.06,dark)
   C(10.1,.86,hz,.04,1.64,chrome)
   b.shape('globe',10.0,1.66,hz,.46,.42,.42,late?rust:cream)
  }
  addObs(obstacles,10.8,-7.1,2.4,9.4)

  // Portrait Photo Studio (Фотоательє) in south-east bay (z in [4.8, 10.4]).
  B(11.75,1.25,7.6,.14,2.5,3.8,late?s(0x73706a,28,.9):sky)
  C(10.4,.28,7.6,.22,.56,late?rust:oak)
  addObs(obstacles,11.0,7.6,1.7,4.0)
  // Large-format wooden bellows studio camera (ФКД 13x18) on 3-leg tripod aimed east (+x).
  b.group(7.0,0,7.6,rot(H),()=>{
   for(let i=0;i<3;i++){const a=i*2.09;L([0,1.15,0],[.46*Math.sin(a),0,.46*Math.cos(a)],.028,oak)}
   B(0,1.3,0,.32,.28,.48,late?rust:walnut)
   C(0,1.3,.28,.08,.12,dark,rot(0,H))
  })
  // 2 grounded studio reflector floodlight stands flanking camera.
  for(const fz of [5.8,9.4]){
   C(7.4,.04,fz,.22,.06,dark)
   C(7.4,.96,fz,.03,1.84,chrome)
   C(7.52,1.88,fz,.22,.16,late?dark:lit(0xfff0c8,8),rot(0,0,H))
  }
  addObs(obstacles,7.2,7.6,1.5,4.2)
  return true
 }

 // --- 3) Poliklinik & Physiotherapie (МСЧ-126, 776620978) ---
 if(id===physioClinic.id&&f===0&&c.i===6){
  // 2 Physiotherapy & Quartz-UV cubicles flanking open central aisle (-20.25).
  for(const [cx,side] of [[-22.2,-1],[-18.3,1]]){
   // Grounded tubular-leg medical couch.
   B(cx,.52,8.1,.78,.14,1.9,late?s(0x7c7466,28,.9):enamel)
   for(const lx of [-.33,.33])for(const lz of [-.86,.86])C(cx+lx,.24,8.1+lz,.03,.48,st)
   B(cx,.62,7.42,.7,.14,.36,cream)
   // Mobile УВЧ-66 cart & tall chrome UV quartz reflector stand (ОРК-21).
   B(cx+side*.46,.42,8.8,.42,.84,.46,late?rust:enamel)
   C(cx+side*.5,1.02,7.2,.04,1.96,chrome)
   b.shape('globe',cx+side*.32,1.86,7.2,.24,.18,.18,late?dark:lit(0x7ad8ff,3.6))
   addObs(obstacles,cx,8.1,1.55,2.2)
  }
  // Nurse timer desk on solid north-east wall (-18.2, 5.95).
  B(-18.2,.38,5.95,1.12,.76,.56,late?rust:enamel)
  B(-18.2,.78,5.95,1.16,.04,.6,cream)
  addObs(obstacles,-18.2,5.95,1.2,.65)
  b.shape('sheet',-23.0,1.85,6.4,1.0,.8,.001,poster('eyes'),rot(H))
  return true
 }

 // --- 4) Lebensmittel "Berjoska" (84141367) ---
 if(id===berjoska.id&&f===0&&c.i===0){
  // Stepped canned-goods gondola island at (-5.8, 0.6).
  B(-5.8,.46,.6,1.92,.92,4.9,late?rust:oak)
  B(-5.8,1.02,.6,1.4,.28,4.85,late?rust:cream)
  B(-5.8,1.28,.6,.82,.26,4.8,late?rust:oak)
  if(!late)for(let i=-4;i<=4;i++){
   const gz=.6+i*.52
   for(const sx of [-.68,.68])C(-5.8+sx,1.04,gz,.09,.18,i%2?blue:ivory)
   C(-5.8,1.52,gz,.08,.22,i%2?red:yellow)
  }
  addObs(obstacles,-5.8,.6,2.15,5.15)

  // Open-framed delicatessen counter (NO opaque front glass!) at (0.8, 3.7).
  B(.8,.44,3.7,4.4,.88,1.02,late?rust:sky)
  B(.8,.9,3.7,4.5,.06,1.1,cream)
  for(const fx of [-1.35,.8,2.95])B(fx,1.26,3.7,.05,.68,.88,chrome)
  for(const fx of [-1.35,.8,2.95])B(fx,1.26,3.26,.04,.68,.04,chrome)
  B(.8,1.6,3.7,4.42,.05,.92,chrome)
  B(.8,1.22,3.72,4.3,.04,.7,cream)
  if(!late){
   for(const wx of [-.6,.3,1.2])C(wx,1.04,3.62,.2,.14,cheese)
   for(const sx of [1.9,2.4])b.shape('ring',sx,1.02,3.66,.3,.09,.3,red)
   // Fan-shaped Тюмень mechanical dial scale on counter top.
   B(-1.05,1.76,3.7,.34,.28,.24,ivory)
   C(-1.05,1.88,3.56,.11,.03,cream,rot(0,H))
  }
  // Counter-supported overhead МАГАЗИН sign (121) facing north (-z).
  for(const px of [-1.1,2.7])C(px,1.56,4.1,.04,1.38,chrome)
  B(.8,2.25,4.1,4.0,.44,.08,late?rust:red)
  S(.8,2.25,4.04,2.4,.34,121,rot(PI),late?.2:.9)
  addObs(obstacles,.8,3.7,4.55,1.18)

  // Cash register counter at (1.2, -3.9).
  B(1.2,.44,-3.9,2.2,.88,.82,late?rust:oak)
  B(1.2,1.02,-3.9,.42,.28,.36,dark)
  addObs(obstacles,1.2,-3.9,2.35,.98)
  return true
 }

 return false
}
