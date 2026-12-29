// Survey frames of OSM ways 776890387 (five-storey main block) and 783440881
// (single-storey reception / emergency pavilion) at vul. Druzhby Narodiv 16.
// Interior divisions, ambulances and yard furniture are model interpretations.
import {surface as s,lit,tint} from './geometry.js'
import {PI,rng,rot,sin,cos} from './math.js'
const H=PI/2

export const hospital={
 id:776890387,x:696.1,z:-76.85,a:H,w:103.1,d:16.8,
 slabLeft:-5.9,slabRight:8.4,jogStart:46.25,jogLeft:-8.4,h:3.45
}
export const reception={
 id:783440881,x:687.4500143626572,z:-77.4983052064632,a:4.720863353787662,
 w:35.44194766908413,d:5.1998132821056515,h:3.45
}
export const fromHospital=(u,v)=>[hospital.x+cos(hospital.a)*u+sin(hospital.a)*v,hospital.z-sin(hospital.a)*u+cos(hospital.a)*v]
export const toHospital=(X,Z)=>[(X-hospital.x)*cos(hospital.a)-(Z-hospital.z)*sin(hospital.a),(X-hospital.x)*sin(hospital.a)+(Z-hospital.z)*cos(hospital.a)]
export const inHospitalYard=(x,z)=>x>634&&x<712&&z>-133&&z<-22

const lookAt=(x,z,tx,tz,pitch=.08)=>({site:true,city:true,x,z,y:0,yaw:Math.atan2(tx-x,z-tz),pitch})
export const hospitalViews={
 krankenhaus:lookAt(648,-77.5,685,-77.5,.11),
 notaufnahme:lookAt(664,-81.5,684.85,-77.5,.06),
 klinikportal:lookAt(675,-108.5,690.2,-108.5,.07)
}

// Two Soviet RAF-2203-style ambulances parked clear of the entrance walk axis (z ≈ -77.5).
export const ambulances=[
 {x:674.5,z:-70.5,a:-.24},
 {x:673.0,z:-86.2,a:.19}
]
const benches=[[678.5,-66.5],[678.5,-88.5],[682.8,-99.5]]
const planters=[[676.8,-94.2],[676.8,-60.8],[683.5,-114.2]]
const canopyPosts=[[675.2,-82.1],[675.2,-72.9],[679.8,-82.1],[679.8,-72.9]]

export function hospitalBlock(x,z,era=0){
 if(!inHospitalYard(x,z))return false
 if(canopyPosts.some(([px,pz])=>Math.hypot(x-px,z-pz)<.28))return true
 if(planters.some(([px,pz])=>Math.abs(x-px)<1.05&&Math.abs(z-pz)<1.05))return true
 if(benches.some(([bx,bz])=>Math.abs(x-bx)<.55&&Math.abs(z-bz)<1.05))return true
 if(era!==2)for(const v of ambulances){
  const dx=x-v.x,dz=z-v.z,u=dx*cos(v.a)-dz*sin(v.a),w=dx*sin(v.a)+dz*cos(v.a)
  if(Math.abs(u)<2.65&&Math.abs(w)<1.12)return true
 }
 return false
}

// Simplified 1980s ambulance (~4.95 × 1.88 × 2.05 m), front facing -x.
export function ambulance(b,late=false){
 const B=b.box.bind(b),C=b.cyl.bind(b),S=b.sign.bind(b)
 const cream=s(late?0xb7ae98:0xe8e2d0,late?4:3,.44,.08,.4)
 const red=s(late?0x7b3529:0xb52b22,late?4:3,.46,.08,.35)
 const white=s(late?0xc6bfb0:0xf2f0e6,3,.42,.04,.4)
 const steel=s(late?0x6c4c38:0x9ea5a3,late?4:2,.38,.6,.4)
 const dark=s(0x1f2224,1,.84,.04,.7),glass=s(0x283a40,9,.16,.48,.4)
 const head=late?s(0x888479,3,.3,.2,.3):lit(0xfff0c8,2.2)
 const tail=late?s(0x6e2b24,3,.4,.1,.3):lit(0xff3824,1.1)
 const beacon=late?s(0x3a546d,3,.2,.1,.3):lit(0x4a9eff,2.8)
 // Lower body, upper cabin and rounded roof cap.
 B(0,.78,0,4.9,1.02,1.88,cream)
 B(.24,1.56,0,4.42,.66,1.84,cream)
 B(.26,1.95,0,4.2,.16,1.68,cream)
 B(-2.12,1.46,0,.42,.64,1.76,glass,rot(0,0,-.34))
 // Characteristic red band around the waist.
 B(0,.96,0,4.93,.15,1.9,red)
 for(const k of [-1,1]){
  // Side windows (cab + frosted medical bay).
  B(-1.12,1.53,k*.926,1.02,.52,.02,glass)
  B(.82,1.53,k*.926,2.4,.5,.02,s(0xcbd4d2,3,.26,.12,.4))
  // White square with red cross on both sides.
  B(.82,.82,k*.946,.56,.56,.014,white)
  B(.82,.82,k*.958,.38,.12,.012,red)
  B(.82,.82,k*.958,.12,.38,.012,red)
  // Emergency number 03 (atlas cells 64 and 67).
  S(-1.22,.72,k*.95,.22,.22,64,rot(k>0?0:PI))
  S(-1.02,.72,k*.95,.22,.22,67,rot(k>0?0:PI))
  // Wheels with hubcaps.
  for(const x of [-1.42,1.52]){
   C(x,.34,k*.86,.34,.22,dark,rot(0,H))
   C(x,.34,k*.975,.19,.04,steel,rot(0,H))
  }
  // Headlights and taillights.
  C(-2.46,.76,k*.64,.095,.05,head,rot(0,0,H))
  B(2.46,.78,k*.72,.04,.16,.18,tail)
  // Side mirrors.
  B(-1.7,1.44,k*1.04,.06,.2,.14,steel)
 }
 // Rear doors, windows and red cross.
 for(const k of [-1,1])B(2.46,1.52,k*.42,.02,.48,.68,s(0xcbd4d2,3,.26,.12,.4))
 B(2.46,.82,0,.02,.52,.52,white)
 B(2.46,.82,0,.032,.11,.34,red)
 B(2.46,.82,0,.032,.34,.11,red)
 // Front grille and bumpers.
 B(-2.46,.66,0,.03,.24,.88,dark)
 B(-2.51,.43,0,.14,.14,1.92,steel)
 B(2.51,.43,0,.14,.14,1.92,steel)
 // Roof flashing beacon bar.
 B(-1.18,2.08,0,.22,.08,.96,steel)
 for(const k of [-1,1])C(-1.18,2.19,k*.28,.08,.16,beacon)
 C(-1.18,2.19,0,.08,.16,late?s(0x887038,3,.2,.1,.3):lit(0xffaa33,1.8))
}

// 3D steel lettering "МСЧ-126" on the reception canopy fascia.
const signText='МСЧ-126'
const glyphs={
 М:['0008448880'],
 С:['8668280602206082'],
 Ч:['0804448880'],
 '-':['1474'],
 1:['264840','2060'],
 2:['062868860080'],
 6:['86682806022060822464']
}
function hospitalSign(b,late){
 const B=b.box.bind(b),mat=late?s(0x7c462d,4,.72,.35,.4):s(0xb52b22,3,.42,.15,.3)
 const frame=late?s(0x5d4a3d,4,.7,.35,.4):s(0x4c5454,2,.4,.55,.5)
 for(let k=0;k<signText.length;k++){
  const z=(k-(signText.length-1)/2)*.76
  B(0,3.82,z,.05,.05,.77,frame)
  if(k%2===0)B(-.02,3.62,z,.06,.48,.06,frame)
  for(const path of glyphs[signText[k]]||[]){
   const pt=j=>[-.08,3.94+Number(path[j+1])*.086,z+(Number(path[j])-4)*.062]
   for(let j=2;j<path.length;j+=2)b.link(pt(j-2),pt(j),.078,mat,.068)
  }
 }
}

const panelWall=late=>s(late?0xa8a190:0xd9d5c5,late?35:0,.72,.05,.32)
const spandrel=late=>s(late?0x6d7973:0x8fa8a4,late?4:3,.58,.08,.36)
const concrete=s(0x9a9992,0,.78,.08,.24),plinth=s(0x6e6c66,0,.85,.04,.3)
const frameMat=late=>s(late?0x6a4938:0x525c5d,late?4:2,.44,.42,.5)
const glass=s(0x3a4d54,36,.19,.48,.42),dark=s(0x1f2426,9,.62,.1,.32)
const asphalt=s(0x575654,6,.72,.06,.16),pavers=s(0xa2a49f,21,.68,.05,.3)
const cream=s(0xdcd8c6,3,.52,.08,.3),red=s(0xb52b22,3,.46,.08,.35)
const rust=s(0x844d2e,22,.74,.32,.4),wood=s(0x6d4a2e,27,.52,.1,.5)

// Exterior-only cores and raised plinths must never cover a walkable floor.
export function hospitalExterior(b,late=false,inside=null,floor=0){
 const B=b.box.bind(b),C=b.cyl.bind(b),S=b.sign.bind(b),R=rng(1261986)
 const wall=panelWall(late),mint=spandrel(late),metal=frameMat(late)
 const H5=5*hospital.h+.6,H1=4.15
 const {slabLeft:vL,slabRight:vR,w:len,h}=hospital

 // 1) Five-storey main block (776890387)
 b.group(hospital.x,0,hospital.z,rot(hospital.a),()=>{
  const vMid=(vL+vR)/2,vW=vR-vL
  // Core dark volume behind windows so broken/empty frames read as deep interiors.
  if(inside!==hospital.id)B(0,H5/2-.2,vMid,len-.45,H5-.5,vW-.55,dark)
  // Roof slab, parapet and plinth.
  B(0,H5-.12,vMid,len+.18,.26,vW+.18,concrete)
  B(0,H5+.24,vMid,len+.16,.48,vW+.16,wall)
  if(inside!==hospital.id)B(0,.34,vMid,len+.14,.7,vW+.14,plinth)
  // NW stair projection (u: 46.25..51.55, v: -8.4..-5.9).
  const jW=len/2-hospital.jogStart,jU=hospital.jogStart+jW/2,jD=vL-hospital.jogLeft,jV=(vL+hospital.jogLeft)/2
  if(inside!==hospital.id)B(jU,H5/2,jV,jW,H5,jD,wall)
  B(jU,H5+.24,jV,jW+.14,.48,jD+.14,concrete)
  if(inside!==hospital.id)B(jU,.34,jV,jW+.1,.7,jD+.1,plinth)
  // Gable walls (north and south).
  for(const k of [-1,1]){
   // The interior builds its own solid, plastered end walls.
   if(inside!==hospital.id)B(k*(len/2-.15),H5/2,vMid,.3,H5,vW,wall)
   for(let f=1;f<=5;f++)B(k*(len/2+.02),f*h,.0+vMid,.04,.04,vW,concrete)
  }
  // Long west (v = -5.9) and east (v = +8.4) facades with 5 window rows.
  const bays=32,bw=len/bays
  for(const [v,dir] of [[vL,-1],[vR,1]]){
   b.group(0,0,v,rot(dir>0?0:PI),()=>{
    for(let f=0;f<5;f++){
     // The occupied storey has its own room-aligned glazing in homes.js.
     // Keep consuming the facade RNG so the view of other buildings is stable.
     const y=f*h,interior=inside===hospital.id&&floor===f
     // Spandrel band below window row and horizontal panel seam.
     if(!interior){
      B(0,y+.54,-.08,len,1.08,.22,f?mint:wall)
      B(0,y+h-.25,-.08,len,.5,.22,wall)
      B(0,y+.02,.04,len,.035,.04,concrete)
     }
     for(let i=0;i<bays;i++){
      const u=-len/2+(i+.5)*bw
      // NW stair projection covers u > 46.25 on west face.
      if(dir<0&&u<-46.2)continue
      // Polyclinic NW entrance bay (world Z ≈ -108.5 → u ≈ 31.65, negated by rot(PI) → u_local ≈ -31.65).
      const atMainDoor=dir<0&&f===0&&Math.abs(u+31.65)<2.4
      // Staircase vertical glass ribbon (u ∈ [10, 18] → negated u_local ∈ [-18, -10]).
      const atStair=dir<0&&u<-10&&u>-18
      // Pillar between bays.
      if(!interior)B(u-bw/2,y+h/2,-.04,.38,h,.28,wall)
      if(atMainDoor)continue
      const winW=bw-.42,winH=h-1.6
      if(atStair){
       const open=late&&R()<.35
       if(interior)continue
       B(u,y+1.72,-.18,winW,h-.2,.06,open?dark:glass)
       B(u,y+1.72,-.04,winW,.06,.12,metal)
       continue
      }
      const q=R(),warm=!late&&f>0&&q>.78,empty=late&&q<.48
      if(interior)continue
      B(u,y+1.88,empty?-.28:-.18,winW,winH,.05,empty?dark:warm?lit(0xffdfa8,1.35):glass)
      // Mullions and sill drip edge.
      B(u,y+1.88,-.06,.06,winH,.12,metal)
      B(u,y+2.28,-.06,winW,.055,.12,metal)
      B(u,y+1.06,.07,winW+.12,.06,.22,concrete)
      if(late&&q<.52)B(u+(q-.26)*1.4,y+.62,.04,.16+.12*q,.65,.01,s(0x7c7668,0,.92,0,.7))
      if(!late&&q>.4&&q<.78)B(u-winW*.26,y+1.88,-.12,winW*.36,winH-.08,.01,s(0xe7e2d2,28,.85,0,.6))
     }
    }
   })
  }
  // Polyclinic NW entrance canopy and door at (u = 31.65, v = -5.9).
  b.group(31.65,0,vL,rot(PI),()=>{
   B(0,2.86,1.35,5.8,.22,2.7,concrete)
   for(const k of [-1,1]){
    C(k*2.55,1.4,2.42,.08,2.8,metal)
    B(k*.62,1.18,.08,1.18,2.36,.16,metal)
    B(k*.62,1.34,.18,.94,1.62,.04,glass)
    B(k*.16,1.06,.25,.05,.44,.07,cream)
   }
   S(0,2.86,2.72,2.2,.44,101,undefined,late?0:.35)
   for(let i=0;i<3;i++)B(0,.04+i*.06,1.7-i*.42,5.6,.12,.6,concrete)
  })
  // Roof structures: lift penthouse, vent stacks, lightning rods.
  B(14,H5+1.55,-2.3,8.5,2.7,5.4,wall)
  B(14,H5+2.98,-2.3,8.9,.22,5.8,concrete)
  for(const u of [-36,-14,34])B(u,H5+.85,2.2,2.4,1.3,1.8,concrete)
  for(const u of [-49,49])C(u,H5+2.2,vMid,.025,4.2,metal)
 })

 // 2) Single-storey reception / emergency pavilion (783440881)
 b.group(reception.x,0,reception.z,rot(reception.a),()=>{
  const rw=reception.w,rd=reception.d
  if(inside!==reception.id)B(0,H1/2,0,rw,H1,rd,wall)
  B(0,H1+.16,0,rw+.16,.34,rd+.16,concrete)
  if(inside!==reception.id)B(0,.28,0,rw+.12,.58,rd+.12,plinth)
  // West facade facing the ambulance driveway (v = +rd/2).
  if(inside!==reception.id)B(0,1.05,rd/2+.02,rw,1.1,.08,mint)
  for(let i=0;i<10;i++){
   const u=-rw/2+(i+.5)*(rw/10)
   if(Math.abs(u)<2.1)continue
   const empty=late&&R()<.45,warm=!late&&R()>.35
   // Keep the exterior random sequence, but let the pavilion's own frames
   // and panes define the view from the occupied rooms.
   if(inside===reception.id)continue
   B(u,2.35,rd/2+.04,2.45,1.5,.08,empty?dark:warm?lit(0xffe1ad,1.25):glass)
   B(u,2.35,rd/2+.09,.06,1.5,.1,metal)
   B(u,1.58,rd/2+.12,2.55,.06,.2,concrete)
  }
  // Double-leaf emergency entrance portal at (u = 0, v = +rd/2).
  B(0,1.24,rd/2+.06,2.8,2.48,.16,metal)
  for(const k of [-1,1]){
   B(k*.64,1.18,rd/2+.11,1.18,2.36,.1,late?rust:s(0x3a6e6a,3,.48,.18,.3))
   B(k*.64,1.42,rd/2+.18,.86,1.38,.03,glass)
   B(k*.16,1.08,rd/2+.22,.05,.46,.08,cream)
  }
  // Red cross enamel plaque beside the doorway.
  B(2.25,2.15,rd/2+.1,.82,.82,.04,cream)
  B(2.25,2.15,rd/2+.135,.58,.18,.03,red)
  B(2.25,2.15,rd/2+.135,.18,.58,.03,red)
  // Illuminated box sign "МСЧ № 126" above the door.
  S(0,2.82,rd/2+.18,2.6,.5,101,undefined,late?0:.52)
 })

 // 3) Cantilevered canopy, driveway apron, lamps, benches, planters and ambulances (world coords).
 // Canopy sits in front of the reception portal (X: 674.8..684.9, Z: -82.6..-72.4).
 B(679.85,3.42,-77.5,10.1,.28,10.4,concrete)
 B(679.85,3.58,-77.5,10.22,.08,10.52,wall)
 for(const [px,pz] of canopyPosts){
  C(px,1.7,pz,.12,3.4,metal)
  C(px,.12,pz,.2,.24,concrete)
 }
 // Illuminated strip lights under the canopy.
 for(const pz of [-79.8,-75.2])B(680.1,3.26,pz,7.2,.08,.36,late?metal:lit(0xfff0cc,2.2))
 // 3D steel lettering "МСЧ-126" along the west fascia of the canopy.
 b.group(674.76,0,-77.5,rot(),()=>hospitalSign(b,late))

 // Driveway loop & paved forecourt between Druzhby Narodiv St (X≈635) and both entrances.
 B(661,-.015,-77.5,48,.07,26,asphalt)
 B(668,-.014,-108.5,44,.07,11,asphalt)
 B(682.4,.012,-88,6.2,.09,54,pavers)
 B(679.8,.014,-77.5,10.2,.09,11,pavers)
 // Curb edges.
 for(const z of [-64.5,-90.5])B(660,.04,z,46,.16,.24,concrete)
 // Yard lamps.
 for(const [lx,lz] of [[654,-65.4],[666,-65.4],[654,-89.6],[666,-89.6],[668,-103.5],[680,-103.5]]){
  C(lx,2.2,lz,.07,4.4,metal)
  C(lx,.18,lz,.16,.36,concrete)
  b.shape('globe',lx,4.55,lz,.5,.5,.5,late?metal:lit(0xfdf0c4,1.9))
 }
 // Benches and concrete planters.
 for(const [bx,bz] of benches){
  b.group(bx,0,bz,rot(H),()=>{
   for(const k of [-1,1])B(k*.68,.22,0,.09,.44,.44,metal)
   B(0,.46,0,1.76,.07,.42,wood)
   B(0,.78,.17,1.76,.34,.07,wood)
  })
 }
 for(const [px,pz] of planters){
  B(px,.28,pz,1.7,.56,1.7,concrete)
  B(px,.57,pz,1.46,.08,1.46,s(0x525d36,25,.95,0,.8))
  if(late)for(let i=0;i<3;i++)b.tree('shrub',px+(i-1)*.35,.58,pz+(i%2?-.25:.25),.7+R()*.8,{seed:px+i,autumn:.35,full:.7})
  else for(let i=0;i<4;i++)b.shape('spray',px+((i%2)-.5)*.6,.72,pz+(Math.floor(i/2)-.5)*.6,.62,.3,.62,s(i%2?0x46632f:0x9f3326,38,.82,.02,.55),rot(i))
 }
 // Ambulances present in 1986 (both 25 April and night of 26 April).
 if(!late)for(const v of ambulances)b.group(v.x,0,v.z,rot(v.a),()=>ambulance(b,false))
 // Overgrowth in 2019 kept strictly clear of entry.out and camera views.
 if(late){
  for(const [tx,tz,th] of [[656,-60,11],[670,-58,14],[660,-96,12],[672,-96,10],[658,-116,13],[682,-119,9],[678,-62,7],[671,-71,6.5]]){
   b.tree(tx%2?'birch':'poplar',tx,0,tz,th,{seed:tx*7+tz,autumn:.25+.5*R(),full:.8})
  }
  for(const [sx,sz] of [[662,-68],[670,-66],[668,-91],[676,-99],[680,-116]]){
   b.tree('shrub',sx,0,sz,1.2+R()*1.2,{seed:sx+sz,autumn:.4,full:.7})
  }
 }
}

// Floor plan of the 1-storey reception / emergency pavilion (783440881).
// Local u: -17.721 (north) .. +17.721 (south); v: -2.60 (east, main block) .. +2.60 (west driveway).
export function receptionPlan(add){
 const t=-reception.d/2,m=reception.d/2,l=-reception.w/2,r=reception.w/2
 add(l,t,-11.6,m,'clinic')
 add(-11.6,t,-5.4,m,'sluice')
 add(-5.4,t,5.4,m,'triage')
 add(5.4,t,11.8,m,'duty')
 add(11.8,t,r,m,'pharmacy')
}

// Floor plan of the 5-storey main hospital block (776890387).
// Local u: -51.55 (south) .. +51.55 (north); v: -5.9 (west) .. +8.4 (east), NW jog u: 46.25..51.55, v: -8.4..-5.9.
export function hospitalPlan(add,f){
 const l=-51.55,r=51.55,t=hospital.slabLeft,m=hospital.slabRight
 const a=-1.3,b=1.3
 const ward=(u0,v0,u1,v1,num)=>{add(u0,v0,u1,v1,'ward');const c=add.last();if(c)c.ward=num}
 // Shared stair / lift shaft across all 5 storeys.
 add(8.0,t,20.0,b,'stair')
 if(f===0){
  // Polyclinic entrance hall (west wall at u = 31.65, v = -5.9 matches b.entry).
  add(26.5,t,36.8,b,'foyer')
  add(20.0,t,26.5,a,'pharmacy')
  add(20.0,a,26.5,b,'aisle')
  add(36.8,t,46.25,a,'clinic')
  add(46.25,hospital.jogLeft,r,a,'store')
  add(36.8,a,r,b,'aisle')
  // Transition hall directly east of the reception pavilion (door at u = 0.65, v = -5.9).
  add(-4.0,t,8.0,b,'hall')
  add(l,a,-4.0,b,'aisle')
  // South-west wing (diagnostics & emergency support).
  add(-16.0,t,-4.0,a,'xray')
  add(-28.0,t,-16.0,a,'clinic')
  add(-40.0,t,-28.0,a,'duty')
  add(l,t,-40.0,a,'locker')
  // East wing.
  add(36.8,b,r,m,'lounge')
  add(20.0,b,36.8,m,'clinic')
  add(4.0,b,20.0,m,'surgery')
  ward(-10.0,b,4.0,m,1)
  add(-24.0,b,-10.0,m,'pharmacy')
  add(-38.0,b,-24.0,m,'cafe')
  add(l,b,-38.0,m,'store')
  return
 }
 // Floors 1..4: inpatient wards.
 add(20.0,a,r,b,'aisle')
 add(l,a,8.0,b,'aisle')
 add(8.0,b,20.0,m,'duty')
 add(46.25,hospital.jogLeft,r,a,'bath')
 // West side.
 ward(33.2,t,46.25,a,1)
 ward(20.0,t,33.2,a,2)
 add(-4.0,t,8.0,a,'office')
 ward(-16.0,t,-4.0,a,3)
 ward(-28.0,t,-16.0,a,4)
 add(-40.0,t,-28.0,a,'clinic')
 add(l,t,-40.0,a,'lounge')
 // East side.
 ward(36.0,b,r,m,5)
 ward(20.0,b,36.0,m,6)
 ward(-8.0,b,8.0,m,7)
 ward(-23.0,b,-8.0,m,8)
 ward(-38.0,b,-23.0,m,9)
 add(l,b,-38.0,m,'store')
}

// Frame the table and the film viewer from the corridor side.
// Two independently backlit panels, with four settings on the shared action button.
export const filmSettings=['Aus','Brustkorb','Hand','Beide']
export const nextFilm=[3,2,0,1]
export function atOperatingLight(p,light){
 if(!light||p.floor||p.pitch<-.47)return false
 const x=light[0]-p.x,z=light[2]-p.z,d=Math.hypot(x,z)
 return d<3.65&&x*sin(p.yaw)-z*cos(p.yaw)>.89*d
}
export function atLightbox(p,box){
 if(!box||p.floor)return false
 const x=box[0]-p.x,z=box[2]-p.z
 return x>.05&&x<2.2&&Math.abs(z)<1.15&&x*sin(p.yaw)-z*cos(p.yaw)>.8*Math.hypot(x,z)
}
export function lightboxView(c,aspect=1){
 const distance=Math.min(1.65,.84*Math.max(1,.68/aspect))
 return {x:c.r-.22-distance,z:c.z,yaw:PI/2,pitch:Math.atan2(.112,distance)}
}
export const xrayView=c=>({x:c.x-1.4,z:c.b-.82,yaw:1.02,pitch:-.155})

export const triageView=c=>({x:c.r-1.85,z:c.z+.85,yaw:0,pitch:-.09})
export const cartPosition=c=>({x:c.x+2.53,z:c.z+1.54})
export function cartView(c,aspect=1){
 const {x,z}=cartPosition(c)
 const d=aspect<.81?1.48:1.02
 return {x:x-.22,z:z+d,yaw:Math.atan2(.22,d),pitch:-Math.atan2(.83,d)}
}
export function atDutyDesk(p,c){
 if(!c||p.pitch>-.12||p.pitch<-.92)return false
 const dx=c.x+2.4-p.x,dz=c.b-.89-p.z,d=Math.hypot(dx,dz)
 return dz>.35&&d<2.28&&dx*sin(p.yaw)-dz*cos(p.yaw)>.87*d
}
export const callView=c=>({x:c.l+3.02,z:c.b-1.63,yaw:PI+.22,pitch:-.86})
export function wardAction(p,c){
 if(!c||c.ward!==6)return
 if(Math.hypot(p.x-c.l-3.02,p.z-c.b+1.63)<.62&&p.pitch<-.4&&cos(p.yaw)<-.56)return 'toDuty'
 if(Math.abs(p.x-c.x-.9)<1.25&&Math.abs(p.z-c.t-1.17)<1.1&&cos(p.yaw)<-.35)return 'toSwitch'
}
export const dutySlug=floor=>floor===1?'dienstzimmer':'dienstzimmer-'+floor
export const dutyView=(c,aspect=1)=>({x:c.x+2.4,z:c.b-(aspect<1?2.68:2.12),yaw:PI,pitch:aspect<1?-.41:-.57})
export const procedureView=c=>({x:c.x-.5,z:c.z+1.87,yaw:.97,pitch:-.102})
