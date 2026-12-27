// Additional Prypjat district landmarks derived from OSM footprints:
//   291269234  Mittelschule Nr. 1 (civil-defense gas-mask room, physics room, 2019 collapse)
//   84141921   Berufsfachschule СПТУ-25 (RBMK instrumentation training lab, welding shop)
//   84141360   Kaufhalle „Raduga“ (chandeliers, Soviet electronics, upright pianos)
//   84141709   Unfinished 6th microdistrict blocks + three 38 m КБ-403 tower cranes
// Interior layouts, crane rigging and collapse rubble are historical model reconstructions.
import {surface as s,lit} from './geometry.js'
import {poster} from './murals.js'
import {PI,TAU,rng,sin,cos,rot} from './math.js'
const H=PI/2

export const school1={id:291269234}
export const college={id:84141921}
export const raduga={id:84141360}
export const constructionBlock={id:84141709}

export function inDistrictsArea(x,z){
 return Math.hypot(x-485,z-8)<58||Math.hypot(x+116,z+96)<58||Math.hypot(x+562,z+154)<58||Math.hypot(x+865,z+370)<58
}

export const districtsViews={
 neubau:{site:true,city:true,x:-838,z:-424,y:0,yaw:Math.atan2(-862+838,-424+386),pitch:.22},
 schule1:{site:true,city:true,x:446,z:-18,y:0,yaw:Math.atan2(464-446,-18-8),pitch:.1},
 technikum:{site:true,city:true,x:-68,z:-108,y:0,yaw:Math.atan2(-86+68,-108+100),pitch:.12},
 raduga:{site:true,city:true,x:-568,z:-192,y:0,yaw:Math.atan2(-562+568,-192+172),pitch:.08}
}

const cranes=[
 [-856,-392,.6,true],
 [-832,-256,-1.1,false],
 [-1244,-268,2.18,false]
]

export function districtsBlock(x,z,era){
 for(const [cx,cz] of cranes){
  if(Math.abs(x-cx)<1.95&&Math.abs(z-cz)<1.95)return true
 }
 if(Math.abs(x+863)<1.9&&Math.abs(z+397)<1.35)return true
 if(era===2&&Math.abs(x-465.1)<3.8&&Math.abs(z-8.3)<4.2)return true
 return false
}

const concrete=s(0x9a988f,0,.8,.05,.25)
const brick=s(0x8c4a38,37,.78,.04,.35)
const dark=s(0x232729,9,.56,.12,.32)
const steel=late=>s(late?0x6f4b36:0x606669,late?4:2,.44,.52,.45)
const rust=s(0x7a472d,22,.78,.34,.45)
const olive=s(0x525c42,3,.58,.14,.4)
const oak=s(0x8d5f36,27,.48,.12,.45)
const walnut=s(0x4d2e1e,27,.38,.12,.45)
const cream=s(0xe2dccb,3,.58,.06,.34)
const teal=s(0x3a6c70,3,.46,.14,.34)
const brass=s(0xc49c54,2,.32,.68,.4)

// 38-metre rail-mounted Soviet КБ-403 lattice tower crane.
function towerCrane(b,late,withPanel){
 const B=b.box.bind(b),C=b.cyl.bind(b),L=b.link.bind(b)
 const paint=late?s(0x74472c,22,.78,.34,.45):s(0xe2a028,3,.46,.28,.4)
 const cable=dark,beacon=late?dark:lit(0xff2814,3.4)
 // Rail track bed (8.8 m along local Z).
 B(0,.04,0,3.8,.1,8.8,concrete)
 for(let u=-4.0;u<=4.0;u+=.8)B(0,.12,u,3.6,.07,.2,dark)
 for(const rx of [-1.6,1.6])B(rx,.18,0,.11,.1,8.8,late?rust:steel(false))
 // Portal base frame & stacked concrete ballast slabs.
 for(const bx of [-1.6,1.6])for(const bz of [-1.6,1.6]){
  C(bx,.38,bz,.22,.18,dark,rot(0,H))
  L([bx,.46,bz],[bx*.45,2.4,bz*.45],.16,paint,.16)
 }
 B(0,1.5,0,2.4,1.2,2.4,concrete)
 B(0,2.38,0,2.1,.28,2.1,paint)
 // 34 m vertical square lattice mast (y = 2.4..36.4 m, 1.35 m wide).
 for(const sx of [-.66,.66])for(const sz of [-.66,.66]){
  B(sx,19.4,sz,.13,34,.13,paint)
 }
 for(let i=0;i<12;i++){
  const y0=2.4+i*2.83,y1=y0+2.83
  for(const sz of [-.66,.66]){
   L([-.66,y0,sz],[.66,y0,sz],.07,paint)
   L([-.66,y0,sz],[.66,y1,sz],.055,paint)
   L([.66,y0,sz],[-.66,y1,sz],.055,paint)
  }
  for(const sx of [-.66,.66]){
   L([sx,y0,-.66],[sx,y0,.66],.07,paint)
   L([sx,y0,-.66],[sx,y1,.66],.055,paint)
   L([sx,y0,.66],[sx,y1,-.66],.055,paint)
  }
 }
 // Operator cab near top of mast.
 B(.95,29.8,.6,1.3,2.1,1.6,paint)
 B(.95,30.0,1.42,1.1,1.2,.05,late?dark:s(0x3a5a64,9,.16,.5,.4))
 // Tapered apex head rising to y = 39.2 m with aviation warning globe.
 for(const sx of [-.66,.66])for(const sz of [-.66,.66])L([sx,36.4,sz],[0,39.2,0],.085,paint)
 b.shape('globe',0,39.45,0,.26,.26,.26,beacon)
 // Horizontal 26 m main lattice boom (+Z) & 10.5 m counter-jib (-Z) at y = 35.2 m.
 for(const sx of [-.52,.52]){
  L([sx,34.7,-10.5],[sx,34.7,26],.1,paint)
  L([sx,35.7,-10.5],[sx,35.7,26],.1,paint)
 }
 for(let z=-10;z<=24;z+=2.2){
  for(const sx of [-.52,.52]){
   L([sx,34.7,z],[sx,35.7,z+2.2],.055,paint)
   L([sx,35.7,z],[sx,34.7,z],.055,paint)
  }
  L([-.52,34.7,z],[.52,34.7,z],.055,paint)
 }
 // Concrete counterweight slabs on counter-jib.
 B(0,35.1,-9.2,1.9,1.2,2.2,concrete)
 // Pendant stay cables & boom-tip warning beacon.
 L([0,39.1,0],[0,35.5,23],.045,cable)
 L([0,39.1,0],[0,35.5,-9.8],.045,cable)
 b.shape('globe',0,35.6,26,.22,.22,.22,beacon)
 // Trolley carriage, twin hoist cables & hook block.
 B(0,34.55,15.5,1.2,.28,1.1,dark)
 for(const tx of [-.14,.14])L([tx,34.5,15.5],[tx,17.5,15.5],.028,cable)
 B(0,17.4,15.5,.42,.52,.32,paint)
 // Suspended precast concrete apartment panel in 1986.
 if(withPanel&&!late){
  for(const [sx,sz] of [[-1.1,-.08],[1.1,-.08],[-1.1,.08],[1.1,.08]]){
   L([0,17.2,15.5],[sx,16.2,15.5+sz],.025,cable)
  }
  B(0,14.8,15.5,3.3,2.8,.24,concrete)
  B(0,14.9,15.63,1.25,1.3,.04,dark)
  B(0,14.9,15.37,1.25,1.3,.04,dark)
 }
 if(late){
  b.tree('shrub',1.9,0,2.6,1.3,{seed:4031,autumn:.45,full:.75})
  b.tree('shrub',-1.9,0,-2.6,1.1,{seed:4032,autumn:.55,full:.8})
 }
}

export function districtsExterior(b,late){
 const B=b.box.bind(b)
 // 1) Three 38 m КБ-403 tower cranes beside unfinished 6th microdistrict blocks.
 for(const [cx,cz,a,withPanel] of cranes){
  b.group(cx,0,cz,rot(a),()=>towerCrane(b,late,withPanel))
 }
 // Stack of 4 precast concrete ЖБИ wall panels beside Crane 1.
 b.group(-863,0,-397,rot(.6),()=>{
  for(const sz of [-.6,.6])B(0,.08,sz,3.4,.16,.18,oak)
  for(let i=0;i<4;i++){
   B(0,.88,-0.55+i*.36,3.3,1.4,.22,concrete)
   B(0,.9,-0.55+i*.36,1.1,.7,.26,dark)
  }
 })
 // 2) Mittelschule Nr. 1 (291269234) 2019 partial masonry collapse on west wing.
 if(late){
  const R=rng(2912692)
  b.group(465.1,0,8.3,rot(.604),()=>{
   // Dark breached upper-storey cavity & sagging floor slabs.
   B(0,7.4,-.2,7.8,5.6,.45,dark)
   B(-.4,6.2,.15,6.8,.24,.9,concrete,rot(0,0,-.08))
   B(.6,9.2,.12,5.6,.22,.85,concrete,rot(0,0,.06))
   for(let i=0;i<4;i++)b.shape('rebar'+(i%4),-2.2+i*1.4,6.1,.4,.9,1.1,.9,rust,rot(R()*6,R()*.6))
   // Sloped brick & concrete rubble heap at the foot of the wall.
   for(let i=0;i<18;i++){
    const ux=(R()-.5)*6.6,uz=.45+R()*2.6,sz=.5+R()*1.2
    const m=i%2===0?brick:concrete
    if(i%3===0)b.shape('slab'+(i%5),ux,.28+R()*.55,uz,sz*1.1,sz*.35,sz*.9,m,rot(R()*PI,(R()-.5)*.8,(R()-.5)*.8))
    else b.shape('stone'+(i%3),ux,.24+R()*.5,uz,sz,sz*.65,sz,m,rot(R()*PI,R()*.6,R()*.6))
   }
  })
 }
}

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function districtsRoom(spec,c,k){
 const {b,B,C,S,L,m,f,late,obstacles}=spec
 // --- Mittelschule Nr. 1 (291269234), EG ---
 if(m.b.id===school1.id&&f===0){
  // Room 27: Civil-Defense & Gas-Mask Classroom (Кабінет цивільної оборони).
  if(c.i===27){
   const crMat=late?s(0x525244,4,.78,.1,.4):olive
   for(const vz of [-14.8,-12.5,-10.2]){
    const ux=c.l+.85
    B(ux,.33,vz,1.25,.66,.65,crMat)
    B(ux,.68,vz+(late?.22:0),1.28,.06,.68,crMat,rot(0,late?-.55:0))
    addObs(obstacles,ux,vz,1.35,.78)
   }
   // Instructor demonstration table (clear of both doors at (5,-15.81) and (-0.71,-8.44)).
   const tx=c.l+3.2,tz=c.t+1.1
   B(tx,.39,tz,1.6,.78,.75,late?rust:oak)
   B(tx,.8,tz,1.68,.05,.82,late?concrete:cream)
   addObs(obstacles,tx,tz,1.76,.9)
   if(!late){
    for(const dx of [-.35,.35]){
     C(tx+dx,.96,tz,.06,.24,steel(false))
     b.shape('globe',tx+dx,1.12,tz,.17,.2,.19,s(0xa8a497,28,.8,0,.4))
    }
   }
   b.shape('sheet',c.x+2.6,1.8,c.b-.14,.85,1.1,.001,poster('hands'),rot(PI))
   b.shape('sheet',c.x+1.4,1.8,c.t+.14,.85,1.1,.001,poster('atom'))
   S(c.x-1.2,1.9,c.t+.14,1.4,.9,107,undefined,late?.12:.4)
   // 2019: 34 scattered children's rubber gas masks across the floor (zero obstacles).
   if(late){
    const R=rng(291269),rubberGray=s(0x8e8a7d,28,.84,.04,.5),canMat=s(0x4e5b3f,4,.68,.24,.4)
    for(let i=0;i<34;i++){
     const ux=c.l+1.6+R()*(c.w-3.0),uz=c.t+1.8+R()*(c.d-3.2),ang=R()*TAU
     b.group(ux,0,uz,rot(ang),()=>{
      b.shape('globe',0,.055,0,.17,.11,.21,rubberGray)
      for(const lx of [-.042,.042])C(lx,.095,.05,.026,.02,dark,rot(0,H))
      C(0,.045,.13,.042,.09,canMat,rot(0,0,H))
     })
    }
   }
   return true
  }
  // Room 28: Physics & Astronomy Room.
  if(c.i===28){
   const bx=c.l+1.35,bz=c.z
   B(bx,.41,bz,1.1,.82,2.6,late?rust:oak)
   B(bx,.84,bz,1.18,.05,2.7,cream)
   // Terrestrial globe on brass meridian ring.
   C(bx,.92,bz-.65,.12,.06,brass)
   b.shape('globe',bx,1.18,bz-.65,.34,.34,.34,late?s(0x52646c,4,.75,.08,.4):s(0x366d8e,3,.38,.1,.4))
   b.shape('ring',bx,1.18,bz-.65,.39,.035,.39,late?rust:brass,rot(0,H))
   addObs(obstacles,bx,bz,1.25,2.8)
   // Tripod refractor telescope near east window.
   const tx=c.r-1.35,tz=c.z
   b.group(tx,0,tz,rot(-H),()=>{
    for(let i=0;i<3;i++){
     const a=i*TAU/3
     L([0,1.25,0],[.38*sin(a),0,.38*cos(a)],.025,oak)
    }
    C(0,1.38,.12,.055,1.05,late?rust:cream,rot(0,.42+H))
   })
   addObs(obstacles,tx,tz,.9,.9)
   b.shape('sheet',c.l+.14,1.8,c.z,.95,1.2,.001,poster('elements'),rot(H))
   b.shape('sheet',c.x,1.8,c.t+.14,1.6,1.0,.001,poster('map'))
   return true
  }
  return false
 }

 // --- Berufsfachschule СПТУ-25 (84141921), EG ---
 if(m.b.id===college.id&&f===0){
  // Room 16: RBMK Instrumentation & Automation Training Lab (Лабораторія КВП і А).
  if(c.i===16){
   // 4.8 m wide teal/steel RBMK training mimic panel & console on door-free east wall.
   b.group(23.32,0,c.z,rot(-H),()=>{
    B(0,1.35,0,4.8,2.7,.48,late?rust:teal)
    for(const [sx,id] of [[-1.65,6],[-.55,25],[.55,26],[1.65,33]]){
     S(sx,1.65,.26,.96,.68,id,undefined,late?.06:.35)
    }
    // Sloped operator switch desk in front of mimic panel.
    B(0,.88,.54,4.8,.12,.72,late?s(0x4c4a46,4,.7,.2,.4):dark,rot(0,.28))
    const indA=late?dark:lit(0xf5a638,2.0),indG=late?dark:lit(0x52de7a,2.0)
    for(let i=-7;i<=7;i++)B(i*.28,2.32,.27,.1,.08,.05,i%2?indA:indG)
   })
   obstacles.push([22.55,-7.9,23.85,-3.05])
   // Two trainee electronics workbenches with CRT oscilloscopes.
   for(const tz of [-7.55,-3.35]){
    const tx=16.8
    B(tx,.42,tz,1.7,.84,.8,late?rust:oak)
    B(tx,.85,tz,1.78,.05,.86,cream)
    // CRT oscilloscope housing + green trace screen.
    B(tx-.35,1.02,tz,.42,.28,.36,steel(late))
    B(tx-.35,1.02,tz+.19,.24,.18,.02,late?dark:lit(0x5eea83,2))
    // Multimeter box.
    B(tx+.35,.94,tz,.22,.14,.18,late?rust:s(0xc9a038,3,.45,.15,.4))
    addObs(obstacles,tx,tz,1.86,.94)
   }
   return true
  }
  // Room 17: Welding & Metalwork Shop.
  if(c.i===17){
   const boothMat=steel(late)
   for(const vz of [.2,2.35,4.5]){
    const ux=c.r-.95
    B(ux,.45,vz,1.1,.9,1.2,boothMat)
    B(ux-.58,1.25,vz,.06,1.6,1.25,boothMat)
    B(ux,1.25,vz-.64,1.15,1.6,.06,boothMat)
    addObs(obstacles,ux,vz,1.3,1.35)
   }
   for(const vz of [.6,4.1]){
    const ux=c.l+.95
    B(ux,.42,vz,.85,.84,2.0,late?rust:oak)
    B(ux,.86,vz,.92,.06,2.1,boothMat)
    B(ux+.2,.98,vz-.5,.18,.18,.22,dark)
    addObs(obstacles,ux,vz,.98,2.16)
   }
   return true
  }
  return false
 }

 // --- Kaufhalle „Raduga“ (84141360), EG main hall ---
 if(m.b.id===raduga.id&&c.i===0){
  // 6 Hanging brass/crystal chandeliers (zero floor obstacles).
  for(const u of [c.x-4.2,c.x+4.2])for(const v of [-11.0,-1.45,8.0]){
   b.group(u,2.48,v,rot(late?.12:0,late?.09:0),()=>{
    C(0,.42,0,.035,.64,late?rust:brass)
    b.shape('ring',0,.04,0,1.15,.08,1.15,late?rust:brass)
    b.shape('ring',0,.18,0,.68,.07,.68,late?rust:brass)
    const bulbMat=late?dark:lit(0xffe6b0,2.6)
    for(let i=0;i<6;i++){
     const a=i*TAU/6
     b.shape('globe',.58*cos(a),.12,.58*sin(a),.14,.14,.14,bulbMat)
    }
   })
  }
  // Checkout counter near south-east.
  const cx=c.r-3.2,cz=-14.5
  B(cx,.46,cz,2.8,.92,.8,late?rust:teal)
  B(cx,.94,cz,2.9,.05,.88,cream)
  addObs(obstacles,cx,cz,3.0,.95)
  // 4 display shelf islands with Soviet radios, lamps & enamelware.
  for(const vz of [-9,-3,3,9]){
   const ux=c.x+4.5
   B(ux,.78,vz,3.2,1.56,.78,late?rust:steel(false))
   for(const sx of [-1.0,0,1.0]){
    B(ux+sx,1.68,vz,.42,.26,.28,late?s(0x5d564b,4,.75,.1,.4):oak)
    if(!late)C(ux+sx-.14,1.68,vz+.15,.05,.04,brass,rot(0,H))
   }
   addObs(obstacles,ux,vz,3.35,.9)
  }
  // Two upright „Україна“ pianos along the door-free east wall.
  for(const vz of [-4.5,2.5]){
   const ux=c.r-.85
   b.group(ux,0,vz,rot(-H),()=>{
    B(0,.62,0,1.46,1.24,.62,late?s(0x4b3b2f,4,.78,.05,.4):walnut)
    B(0,.74,.36,1.38,.12,.32,late?s(0x5b4c3d,4,.75,.05,.4):cream)
    if(late){
     // Open front exposing brass harp frame & diagonal strings.
     B(0,.98,.32,1.28,.44,.04,brass)
     for(let i=-4;i<=4;i++)L([i*.13,1.16,.34],[i*.13+.1,.78,.34],.01,dark)
    }else{
     for(let i=-12;i<=12;i++)if(i%3!==0)B(i*.052,.81,.4,.03,.03,.12,dark)
    }
   })
   addObs(obstacles,ux,vz,.82,1.58)
  }
  return true
 }

 return false
}
