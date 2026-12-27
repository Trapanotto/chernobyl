// Mittelschule Nr. 4 (2815667), Speisekombinat & Restaurant (84141864),
// Kraftfahrzeugbetrieb АТП (84141738) and Specialist House Uferstraße 4 (209650391).
// Building outlines derive from OSM; interiors and equipment are model studies.
import {surface as s,lit} from './geometry.js'
import {poster} from './murals.js'
import {PI,TAU,sin,cos,rot} from './math.js'
const H=PI/2

export const school4={id:2815667}
export const canteen={id:84141864}
export const atp={id:84141738}
export const specialist={id:209650391}

export function inSchoolsIndustryArea(x,z){
 return Math.hypot(x+695,z+249)<54||Math.hypot(x-236,z-818)<56||Math.hypot(x+1021,z-457)<72||Math.hypot(x+111,z+296)<48
}

const oak=s(0x8d5f36,27,.46,.12,.45)
const walnut=s(0x4b2f1f,27,.38,.18,.42)
const pine=s(0xb58d58,27,.58,.06,.45)
const cream=s(0xe2dccb,3,.56,.06,.34)
const enamel=s(0xe2e0d4,3,.42,.08,.35)
const dark=s(0x222628,9,.36,.24,.36)
const rust=s(0x7a472d,22,.78,.34,.45)
const steel=late=>s(late?0x6f4b36:0x9ca4a6,late?4:2,.36,.68,.4)
const lead=s(0x52575c,2,.68,.48,.4)
const brass=s(0xc49c54,2,.32,.68,.4)
const glass=s(0x8aa8ad,33,.16,.36,.42)
const teal=s(0x3a6c70,3,.46,.14,.34)
const red=s(0xb53226,3,.44,.08,.35)
const blue=s(0x2e6491,3,.44,.08,.35)
const yellow=s(0xe2b02c,3,.42,.12,.38)
const amber=s(0xd88e28,33,.2,.2,.35)
const berry=s(0x9a2a3f,33,.2,.2,.35)
const ivory=s(0xede9dc,3,.48,.04,.32)
const leather=s(0x5d3b24,28,.62,.08,.45)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function schoolsIndustryRoom(spec,c,k){
 const {b,B,C,L,m,f,era,late,obstacles}=spec
 const id=m.b.id

 // --- 1) Mittelschule Nr. 4 (2815667) — completing all 5 Prypjat schools ---
 if(id===school4.id&&f===0){
  if(c.i===6){
   // Biology Cabinet (Кабінет біології).
   // 2 glazed specimen cabinets along west wall.
   for(const vz of [-9.6,-5.8]){
    B(-16.75,1.02,vz,.52,2.04,1.76,late?rust:oak)
    B(-16.48,1.18,vz,.03,1.35,1.58,glass)
    if(!late)for(let i=-2;i<=2;i++)for(const sy of [.82,1.34]){
     C(-16.64,sy,vz+i*.28,.07,.24,i%2?amber:glass)
    }
    addObs(obstacles,-16.75,vz,.58,1.82)
   }
   // Grounded anatomical skeleton model on metal stand (-16.3, -11.4).
   b.group(-16.3,0,-11.4,rot(.4),()=>{
    const st=steel(late),bone=late?s(0xb5ad98,4,.65,.05,.4):ivory
    C(0,.03,0,.22,.05,dark)
    C(0,.88,0,.02,1.7,st)
    b.shape('globe',0,1.62,0,.17,.21,.19,bone)
    C(0,1.22,0,.03,.58,bone)
    for(let i=0;i<5;i++)b.shape('ring',0,1.36-i*.065,0,.24,.022,.16,bone)
    B(0,.9,0,.24,.08,.12,bone)
    for(const sx of [-.08,.08])C(sx,.52,0,.028,.66,bone)
    for(const sx of [-.17,.17])C(sx,1.22,0,.024,.52,bone)
   })
   addObs(obstacles,-16.3,-11.4,.55,.55)
   // 4 grounded student lab tables with black optical microscopes (МБР-1).
   for(const tx of [-14.85,-10.25])for(const tz of [-9.6,-5.6]){
    B(tx,.74,tz,1.24,.06,.66,late?rust:oak)
    for(const lx of [-.54,.54])for(const lz of [-.27,.27])B(tx+lx,.37,tz+lz,.05,.74,.05,dark)
    if(!late)for(const mx of [-.3,.3]){
     B(tx+mx,.8,tz,.14,.05,.18,dark)
     L([tx+mx,.82,tz-.04],[tx+mx,.98,tz+.02],.022,dark)
     C(tx+mx,1.02,tz+.02,.025,.22,brass,rot(0,-.35))
    }
    addObs(obstacles,tx,tz,1.32,.74)
   }
   // Teacher demonstration bench at (-12.99, -11.6).
   B(-12.99,.42,-11.6,2.36,.84,.7,late?rust:oak)
   if(!late)for(const px of [-.7,.7]){
    C(-12.99+px,.92,-11.6,.11,.16,s(0x8c4d35,3,.75))
    b.shape('globe',-12.99+px,1.12,-11.6,.24,.24,.24,s(0x3f6b3c,3,.65))
   }
   addObs(obstacles,-12.99,-11.6,2.44,.78)
   b.shape('sheet',c.l+.14,1.95,-7.6,1.15,.85,.001,poster('hands'),rot(H))
   b.shape('sheet',c.r-.14,1.95,-7.6,1.15,.85,.001,poster('elements'),rot(-H))
   return true
  }
  if(c.i===10){
   // School Medical Office (Шкільний медпункт).
   // Grounded examination couch.
   B(-7.6,.48,-8.8,.78,.14,1.9,late?s(0x7c7466,28,.9):enamel)
   for(const lx of [-.33,.33])for(const lz of [-.86,.86])C(-7.6+lx,.24,-8.8+lz,.03,.48,steel(late))
   B(-7.6,.58,-9.5,.7,.14,.38,cream)
   addObs(obstacles,-7.6,-8.8,.84,1.98)
   // Wooden stadiometer height rod & mechanical balance scale.
   B(-7.7,.04,-5.6,.48,.08,.48,steel(late))
   B(-7.7,.98,-5.78,.08,1.96,.08,late?rust:oak)
   B(-7.7,1.42,-5.62,.08,.04,.24,cream)
   addObs(obstacles,-7.7,-5.6,.54,.54)
   // Glazed white medicine cabinet & nurse desk.
   B(-1.1,.96,-8.8,.58,1.92,1.72,late?rust:enamel)
   B(-1.41,1.22,-8.8,.03,1.1,1.52,glass)
   addObs(obstacles,-1.1,-8.8,.64,1.8)
   B(-1.1,.38,-5.8,.74,.05,1.38,late?rust:enamel)
   for(const lx of [-.31,.31])for(const lz of [-.62,.62])B(-1.1+lx,.19,-5.8+lz,.05,.38,.05,steel(late))
   addObs(obstacles,-1.1,-5.8,.8,1.44)
   b.shape('sheet',c.r-.14,1.88,-5.8,1.0,.82,.001,poster('eyes'),rot(-H))
   return true
  }
 }

 // --- 2) Speisekombinat & Restaurant (84141864) ---
 if(id===canteen.id&&f===0&&c.i===0){
  const st=steel(late)
  // 12 m stainless-steel steam-table serving counter & tray-slide rail at x=18.5.
  B(18.5,.45,-1.0,1.18,.9,12.0,late?rust:teal)
  B(18.5,.92,-1.0,1.26,.06,12.1,st)
  // 3-bar tubular tray-slide rail along west customer side.
  for(const ox of [17.78,17.64,17.5])L([ox,.84,-7.0],[ox,.84,5.0],.025,st)
  for(let z=-6.5;z<=4.5;z+=2.2)L([17.5,.84,z],[17.92,.72,z],.025,st)
  // Recessed bain-marie soup/entree pans & sneeze-guard shelf.
  for(let z=-5.4;z<=-1.2;z+=1.35)B(18.5,.96,z,.68,.06,.98,dark)
  B(18.5,1.32,-1.0,.52,.03,11.6,glass)
  for(let z=-6.6;z<=4.6;z+=2.8)C(18.5,1.12,z,.025,.4,st)
  // 3 glass cone juice dispensers (сокоохолоджувачі) filled in 1986.
  for(const [idx,jz] of [1.2,2.0,2.8].entries()){
   B(18.3,.98,jz,.34,.14,.34,st)
   C(18.3,1.28,jz,.14,.46,late?glass:idx===0?amber:idx===1?berry:yellow)
  }
  if(!late)B(18.4,1.08,4.1,.42,.26,.34,dark)
  addObs(obstacles,18.2,-1.0,1.72,12.2)

  // 8 grounded Formica dining tables with 4 tubular chairs each.
  for(const tx of [-11,-3,5,12])for(const tz of [-6.5,6.5]){
   B(tx,.74,tz,1.46,.05,.88,late?rust:cream)
   for(const lx of [-.64,.64])for(const lz of [-.36,.36])B(tx+lx,.37,tz+lz,.045,.74,.045,st)
   for(const cx of [-.42,.42])for(const cz of [-.68,.68]){
    B(tx+cx,.44,tz+cz,.36,.04,.36,late?rust:oak)
    for(const clx of [-.14,.14])for(const clz of [-.14,.14])B(tx+cx+clx,.22,tz+cz+clz,.03,.44,.03,st)
   }
   addObs(obstacles,tx,tz,1.8,1.95)
  }
  // Dish-return pass-through shelf on solid interior east wall.
  B(27.1,1.05,-7.66,.52,.1,2.76,st)
  B(27.1,1.45,-7.66,.56,.78,2.82,dark)
  addObs(obstacles,27.1,-7.66,.58,2.84)
  return true
 }

 // --- 3) Kraftfahrzeugbetrieb АТП (84141738) ---
 if(id===atp.id&&f===0&&c.i===0){
  const st=steel(late)
  // 2 heavy 4-post hydraulic lorry service lifts carrying ZIL-130 lorries.
  for(const [idx,lx] of [-14.0,10.0].entries()){
   const lz=-7.2
   b.group(lx,0,lz,rot(),()=>{
    // 4 grounded columns & elevated wheel runways (y = 0.72).
    for(const px of [-3.9,3.9])for(const pz of [-1.45,1.45])B(px,1.3,pz,.24,2.6,.24,late?rust:blue)
    for(const pz of [-.92,.92]){
     B(0,.72,pz,7.8,.12,.68,st)
     for(const sx of [-1,1])B(sx*4.1,.36,pz,.8,.1,.62,st,rot(0,0,sx*-.42))
    }
    // ZIL-130 utility lorry sitting flush on y = 0.78 runways.
    b.group(0,.78,0,rot(),()=>{
     const cabCol=late?rust:era===1?s(0x4b5c43,4,.62,.16,.4):blue
     // Chassis frame & 4 wheels.
     B(0,.56,0,6.8,.22,1.6,dark)
     for(const wx of [-2.2,1.95])for(const wz of [-.92,.92]){
      C(wx,.46,wz,.46,.28,dark,rot(0,H))
      C(wx,.46,wz+(wz>0?.12:-.12),.22,.05,st,rot(0,H))
     }
     // Cab shell.
     B(-2.1,1.32,0,2.1,1.18,2.08,cabCol)
     B(-2.2,2.12,0,1.4,.62,1.96,cabCol)
     B(-2.2,2.12,0,1.28,.44,2.0,glass)
     if(era===0){
      B(-3.16,1.32,0,.08,.7,1.8,ivory)
      B(1.15,1.45,0,4.2,.82,2.24,pine)
     }else if(era===1){
      // 1986 liquidator lead-sheet radiation armor plates with bolted studs & decontamination tank.
      for(const sz of [-1.14,1.14]){
       B(-2.15,1.45,sz,1.72,.96,.12,lead)
       B(-2.15,1.02,sz,1.76,.14,.14,yellow)
       for(const bx of [-2.85,-1.45])for(const by of [1.18,1.78])B(bx,by,sz+(sz>0?.07:-.07),.07,.07,.04,st)
      }
      B(-3.24,1.36,0,.14,.84,2.04,lead)
      B(-3.32,1.02,0,.06,.16,2.04,yellow)
      B(-2.2,2.52,0,1.58,.14,2.14,lead)
      C(1.2,1.65,0,.92,3.8,st,rot(0,0,H))
      b.sign(1.2,1.65,1.14,.62,.62,2)
     }else{
      B(1.15,1.12,0,4.1,.18,2.1,rust)
     }
    })
   })
   addObs(obstacles,lx,lz,8.6,3.6)
  }
  // Overhead yellow workshop bridge crane (y = 3.22, clear headroom).
  B(-2.0,3.22,0,.62,.36,33.6,late?rust:yellow)
  B(-2.0,3.02,-4.0,1.2,.24,.8,dark)
  // Tire storage rack & mechanic workbenches along solid interior east wall.
  B(50.6,.92,-10.0,.78,1.84,3.4,st)
  for(let i=-1;i<=1;i++)for(const sy of [.55,1.35])C(50.6,sy,-10.0+i*1.05,.42,.26,dark,rot(0,0,H))
  B(50.6,.44,-13.4,.84,.88,2.4,late?rust:oak)
  addObs(obstacles,50.6,-10.8,.9,7.6)
  return true
 }

 // --- 4) Spezialisten-Wohnheim · Uferstraße 4 (209650391) ---
 if(id===specialist.id&&f===0&&c.i===3){
  // Inclined Kulman-style drafting board pulled clear of north window curtains.
  B(2.35,.5,-1.18,.62,1.0,.48,steel(late))
  B(2.35,1.06,-1.18,1.24,.06,.78,late?rust:cream,rot(0,.42))
  if(!late)B(2.35,1.1,-1.18,.88,.02,.58,blue,rot(0,.42))
  addObs(obstacles,2.35,-1.18,1.32,.72)
  // Waist-high oak sideboard with Маяк-203 reel-to-reel tape deck & ВЭФ-202 radio on top.
  B(.82,.43,.35,.48,.86,1.76,late?rust:oak)
  for(const vz of [-.08,.78])B(1.07,.43,vz,.03,.76,.78,late?rust:walnut)
  if(!late){
   B(.86,.97,.02,.32,.22,.46,dark)
   for(const oz of [-.12,.12])C(1.04,.99,.02+oz,.08,.03,ivory,rot(0,0,H))
   B(.86,.96,.68,.24,.2,.36,walnut)
   L([.86,1.06,.78],[.86,1.48,.78],.01,steel(false))
  }
  addObs(obstacles,.82,.35,.58,1.82)
  // Grounded sofa-bed along east wall with evacuation suitcase in 1986/2019.
  B(3.82,.36,.2,.86,.18,1.9,late?s(0x6e6254,28,.9):teal)
  for(const lx of [-.36,.36])for(const lz of [-.86,.86])B(3.82+lx,.14,.2+lz,.06,.28,.06,oak)
  B(4.18,.68,.2,.14,.6,1.9,late?s(0x6e6254,28,.9):teal)
  if(era>=1)B(3.78,.58,.45,.46,.22,.64,leather,rot(.12))
  addObs(obstacles,3.82,.2,.94,1.96)
  b.shape('sheet',c.l+.14,1.95,.35,1.05,.82,.001,poster('atom'),rot(H))
  return true
 }

 return false
}
