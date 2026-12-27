// 16-storey point-block tower "Fujiyama" (84141390, Lasarewa 1/14),
// City Nursery Large Greenhouse (279299678) and Garage Cooperative "Energetik" (260103128).
// Footprints derive from OSM; interiors, furniture, plants and vehicles are model studies.
import {surface as s,lit} from './geometry.js'
import {poster} from './murals.js'
import {PI,sin,cos,rot} from './math.js'
const H=PI/2

export const fujiyama={id:84141390}
export const bigGreenhouse={id:279299678}
export const garages={id:260103128}

export const fujiyamaIds=[84141390,84141580,84141702,84141440,84141828,84141887,84141890]

const oak=s(0x8d5f36,27,.46,.12,.45)
const walnut=s(0x4b2f1f,27,.38,.18,.42)
const pine=s(0xb58d58,27,.58,.06,.45)
const cream=s(0xe2dccb,3,.56,.06,.34)
const enamel=s(0xe2e0d4,3,.42,.08,.35)
const dark=s(0x222628,9,.36,.24,.36)
const rust=s(0x7a472d,22,.78,.34,.45)
const steel=late=>s(late?0x6f4b36:0x9ca4a6,late?4:2,.36,.68,.4)
const brass=s(0xc49c54,2,.32,.68,.4)
const glass=s(0x8aa8ad,33,.16,.36,.42)
const teal=s(0x3a6c70,3,.46,.14,.34)
const cherry=s(0x9e2320,9,.26,.42,.35)
const red=s(0xb53226,3,.44,.08,.35)
const blue=s(0x2e6491,3,.44,.08,.35)
const yellow=s(0xe2b02c,3,.42,.12,.38)
const ivory=s(0xede9dc,3,.48,.04,.32)
const leaf=s(0x3e6f38,3,.68,.04,.45)
const dryLeaf=s(0x6b5c3e,4,.88,.02,.48)
const soil=s(0x3e3126,6,.95,0,.6)
const concrete=s(0x8d8c84,0,.8,.05,.25)
const fabric=s(0x526e68,28,.88,0,.55)
const alum=late=>s(late?0x7d7b74:0xc8cfd1,2,.32,.72,.38)

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function towersGaragesRoom(spec,c,k){
 const {b,B,C,L,S,m,f,era,late,obstacles}=spec
 const id=m.b.id
 const st=steel(late)

 // --- 1) Hochhaus "Fujiyama" · Lasarewa 1/14 (84141390) ---
 if(id===fujiyama.id){
  if(f===0&&c.i===0){
   // Ground-floor elevator lobby: twin Soviet elevator portals (Ліфт) + mailboxes + baby pram.
   const px=Math.abs(m.gate.x-6.4)>3?6.4:-7.4
   const frameCol=late?rust:s(0x466366,3,.48,.16,.38)
   const doorCol=late?rust:s(0x8d7252,27,.46,.14,.4)
   b.group(px,0,-1.72,rot(),()=>{
    for(const dx of [-1.05,1.05]){
     B(dx,1.12,0,1.32,2.24,.14,frameCol)
     for(const lx of [-.29,.29])B(dx+lx,1.04,.04,.55,2.04,.06,doorCol)
     B(dx,1.04,.08,.03,2.04,.02,dark)
     B(dx,2.34,.06,.72,.22,.08,dark)
     if(!late)B(dx,2.34,.11,.18,.11,.02,lit(0xffd27a,1.8))
    }
    // Call button plate between twin portals.
    B(0,1.12,.06,.18,.34,.06,st)
    C(0,1.17,.1,.025,.02,late?dark:lit(0xffe09a,1.5),rot(0,H))
    C(0,1.07,.1,.025,.02,st,rot(0,H))
    // Bank of Soviet aluminum mailboxes mounted east of the lifts.
    B(2.55,1.25,.04,1.38,1.22,.16,late?rust:blue)
    for(let row=0;row<4;row++)for(let col=0;col<3;col++){
     B(2.55-.42+col*.42,.8+row*.29,.13,.38,.25,.02,late?rust:enamel)
     B(2.55-.42+col*.42,.88+row*.29,.145,.26,.02,.01,dark)
    }
   })
   // Grounded Soviet baby pram parked opposite the elevator lobby.
   b.group(px,0,1.3,rot(PI),()=>{
    const bodyCol=late?s(0x5e544a,4,.8):s(0x3a647a,28,.75)
    for(const wx of [-.28,.28])for(const wz of [-.2,.2])C(wx,.16,wz,.16,.04,dark,rot(0,H))
    for(const wz of [-.18,.18])L([-.28,.16,wz],[.28,.16,wz],.018,st)
    B(0,.52,0,.78,.32,.42,bodyCol)
    B(-.34,.72,0,.22,.22,.44,bodyCol,rot(0,0,.35))
    L([.36,.64,-.2],[.58,.92,-.2],.018,st)
    L([.36,.64,.2],[.58,.92,.2],.018,st)
    L([.58,.92,-.2],[.58,.92,.2],.02,dark)
   })
   addObs(obstacles,px,1.3,1.28,.62)
   return false
  }
  if(f===15&&c.i===2){
   // 15th-floor panoramic living room (Panoramawohnung).
   // Walnut wall-unit (стінка) flush on solid east wall (-7.28, -4.25).
   B(-7.28,1.08,-4.25,.52,2.16,2.8,late?rust:walnut)
   for(const vz of [-5.1,-4.25,-3.4]){
    B(-7.55,1.58,vz,.03,.76,.78,glass)
    B(-7.55,.55,vz,.03,.82,.78,late?rust:oak)
    if(!late)for(let j=-1;j<=1;j++)C(-7.42,1.38,vz+j*.2,.055,.18,j===0?red:cream)
   }
   addObs(obstacles,-7.28,-4.25,.58,2.88)

   // Round tea table pulled clear of north window curtains (-9.35, -5.55) with samovar & 2 chairs.
   C(-9.35,.6,-5.55,.46,.05,late?rust:oak)
   C(-9.35,.3,-5.55,.06,.58,late?rust:walnut)
   C(-9.35,.03,-5.55,.28,.06,dark)
   if(!late){
    // Electric samovar & two porcelain teacups.
    C(-9.35,.78,-5.55,.1,.26,brass)
    C(-9.35,.94,-5.55,.06,.08,brass)
    for(const cx of [-9.58,-9.12])C(cx,.66,-5.48,.038,.06,ivory)
   }
   for(const side of [-1,1]){
    const cx=-9.35+side*.62
    B(cx,.44,-5.55,.38,.04,.38,late?rust:oak)
    for(const lx of [-.15,.15])for(const lz of [-.15,.15])B(cx+lx,.22,-5.55+lz,.035,.44,.035,dark)
    B(cx+side*.17,.68,-5.55,.04,.46,.38,late?rust:oak)
   }
   addObs(obstacles,-9.35,-5.55,1.68,.98)

   // Grounded sofa along solid south wall (-8.95, -2.32).
   B(-8.95,.36,-2.32,2.0,.18,.78,late?s(0x6e6254,28,.9):fabric)
   B(-8.95,.66,-1.98,2.0,.56,.14,late?s(0x6e6254,28,.9):fabric)
   for(const lx of [-.92,.92])for(const lz of [-.32,.32])B(-8.95+lx,.14,-2.32+lz,.06,.28,.06,oak)
   addObs(obstacles,-8.95,-2.32,2.06,.86)

   // Tear-off 26 April 1986 calendar on solid south wall facing north (high-contrast white-on-dark numerals).
   b.group(-10.6,1.62,-1.96,rot(PI),()=>{
    B(0,0,0,.4,.52,.03,cream)
    B(0,.18,.02,.36,.12,.012,red)
    B(0,-.05,.02,.34,.3,.012,dark)
    // "26" using atlas digit signs (64+digit, drawn in #fff8d8).
    S(-.075,-.04,.034,.16,.19,66)
    S(.075,-.04,.034,.16,.19,70)
   })
   b.shape('sheet',-8.95,1.92,-1.93,1.05,.82,.001,poster('books'),rot(PI))
   return true
  }
 }

 // --- 2) Stadtgärtnerei · Großgewächshaus (279299678) ---
 if(id===bigGreenhouse.id&&f===0&&c.i===0){
  const bedW=9.2,bedD=2.6
  for(const bx of [-12,0,12])for(const bz of [-6.5,6.5]){
   if(Math.hypot(bx-m.gate.x,bz-m.gate.z)<6.0)continue
   // Raised concrete hydroponic trough.
   B(bx,.38,bz,bedW,.76,bedD,concrete)
   B(bx,.78,bz,bedW-.28,.06,bedD-.28,soil)
   if(!late){
    // Lush hydroponic rows: vines, foliage tufts, tomato/rose accents & trellis wires.
    for(let i=-3;i<=3;i++){
     const px=bx+i*1.2
     C(px,1.25,bz-.55,.02,.9,st)
     b.shape('globe',px,1.06,bz-.55,.68,.54,.62,leaf)
     b.shape('pillow',px,1.1,bz+.55,.64,.48,.58,i%2?leaf:s(0x4b8040,3,.64,.04,.45))
     if(i%2===0){
      b.shape('globe',px+.12,1.18,bz-.35,.14,.14,.14,red)
      b.shape('globe',px-.14,1.2,bz+.42,.13,.13,.13,yellow)
     }
    }
   }else{
    // 2019 dried stalks & tall self-seeded pioneer saplings breaking out of trough.
    for(let i=-2;i<=2;i++){
     const px=bx+i*1.8
     C(px,1.35,bz+(i%2?.4:-.4),.04,1.1,dryLeaf,rot(i*.15,.12))
     if(i%2===0)b.shape('globe',px,1.95,bz,.95,.85,.88,s(0x4c6137,3,.82))
    }
   }
   addObs(obstacles,bx,bz,bedW+.2,bedD+.2)
  }
  // Overhead steel roof purlins & irrigation misting pipes (y = 3.25).
  for(const pz of [-6.5,0,6.5]){
   L([-22,3.25,pz],[22,3.25,pz],.075,st)
   L([-22,3.06,pz],[22,3.06,pz],.04,late?rust:blue)
   for(const sx of [-22,-11,0,11,22])C(sx,1.62,pz,.06,3.24,st)
  }
  // Fertilizer dosing tank skid north of central aisle.
  B(0,.08,-14,3.4,.16,2.1,concrete)
  for(const tx of [-.95,.95]){
   C(tx,.98,-14,.58,1.65,late?rust:teal)
   C(tx,1.82,-14,.62,.08,dark)
  }
  addObs(obstacles,0,-14,3.6,2.3)
  return true
 }

 // --- 3) Garagenkooperative "Energetik" (260103128) ---
 if(id===garages.id&&f===0&&c.i===0){
  // South lane z in [-49.4, -46.11] remains strictly open.
  const bays=[
   {x:-55.5,z:-52.3,kind:'vaz'},
   {x:-47.5,z:-52.3,kind:'dnepr'},
   {x:-39.5,z:-52.3,kind:'bench'}
  ]
  for(const px of [-59.5,-51.5,-43.5,-35.5]){
   B(px,1.5,-52.1,.24,3.0,5.0,late?s(0x7c766c,4,.84):enamel)
   addObs(obstacles,px,-52.1,.3,5.1)
  }
  for(const bay of bays){
   if(Math.hypot(bay.x-m.gate.x,bay.z-m.gate.z)<4.5)continue
   if(bay.kind==='vaz'){
    // Bay 1: ВАЗ-2101 (Zhiguli) sedan — cherry-red in 1986, rusted on cinder blocks in 2019.
    b.group(bay.x,0,bay.z,rot(),()=>{
     const col=late?rust:cherry
     B(0,.62,0,1.64,.52,3.95,col)
     B(0,1.08,-.15,1.46,.46,2.05,col)
     B(0,1.08,-.15,1.42,.36,1.86,glass)
     for(const sx of [-.72,.72])for(const sz of [-1.2,1.15]){
      if(late){
       B(sx,.16,sz,.36,.32,.24,concrete)
      }else{
       C(sx,.31,sz,.31,.18,dark,rot(0,H))
       C(sx+(sx>0?.08:-.08),.31,sz,.16,.04,st,rot(0,H))
      }
     }
     for(const sx of [-.55,.55])C(sx,.64,1.98,.11,.05,late?dark:ivory,rot(0,H))
    })
    // Wall shelf with preserve jars at back north wall.
    B(bay.x,1.35,-54.32,2.8,.08,.42,late?rust:pine)
    if(!late)for(let i=-3;i<=3;i++)C(bay.x+i*.35,1.52,-54.32,.07,.24,i%2?s(0xd87c2a,33,.25):s(0x88b06a,33,.25))
    addObs(obstacles,bay.x,bay.z,2.1,4.3)
   }else if(bay.kind==='dnepr'){
    // Bay 2: Дніпро МТ-10 motorcycle with sidecar.
    b.group(bay.x,0,bay.z,rot(),()=>{
     const bikeCol=late?rust:s(0x3a5d48,9,.36,.28,.38)
     for(const wz of [-.82,.82])C(-.35,.32,wz,.32,.1,dark,rot(0,H))
     B(-.35,.68,0,.22,.32,1.15,bikeCol)
     B(-.35,.94,.22,.28,.2,.55,bikeCol)
     B(-.35,.86,-.36,.26,.1,.48,dark)
     L([-.35,.96,.55],[-.35,1.12,.45],.022,st)
     L([-.68,1.12,.45],[-.02,1.12,.45],.02,dark)
     C(-.35,.95,.68,.09,.06,late?dark:ivory,rot(0,H))
     // Sidecar chassis, wheel & tub.
     C(.75,.32,-.15,.32,.1,dark,rot(0,H))
     L([-.35,.38,-.15],[.75,.38,-.15],.035,dark)
     B(.52,.56,.05,.72,.42,1.72,bikeCol)
     B(.52,.88,.48,.66,.26,.04,glass,rot(0,-.3))
    })
    addObs(obstacles,bay.x,bay.z,2.2,2.6)
   }else{
    // Bay 3: Workbench, spare tires & upside-down overhead aluminium dinghy (y = 2.45).
    B(bay.x,.44,-54.0,3.2,.88,.76,late?rust:oak)
    B(bay.x-1.0,.96,-54.0,.28,.16,.24,dark)
    for(const sy of [.11,.33])C(bay.x+2.35,sy,-53.75,.38,.22,dark)
    addObs(obstacles,bay.x,-53.95,5.4,1.2)
    // Upside-down aluminium fishing dinghy suspended from ceiling on 4 chains.
    b.group(bay.x,2.35,-52.2,rot(),()=>{
     const boatMat=alum(late)
     B(0,.14,0,1.42,.26,3.6,boatMat)
     B(0,.3,0,.92,.14,2.8,boatMat)
     B(0,.14,1.9,.95,.2,.42,boatMat)
     for(const sx of [-.66,.66])for(const sz of [-1.45,1.45])L([sx,.24,sz],[sx,1.3,sz],.032,dark)
    })
   }
  }
  return true
 }

 return false
}
