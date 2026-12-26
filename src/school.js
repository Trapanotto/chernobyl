// Survey frame of OSM way 3864267 (Secondary School No. 3, Prypjat).
// Courtyard sports court, classroom desks, chalkboard (25 Apr 1986), chemistry
// lab, recital aula and 2019 decay are illustrative model reconstructions.
import {surface as s} from './geometry.js'
import {poster} from './murals.js'
import {PI,rot,sin,cos} from './math.js'
import {canteenTable,diningChair,stackingChair,housePlant} from './furniture.js'
const H=PI/2

export const school={
 id:3864267,x:-106.7235,z:-711.7336,a:.61059,w:72.1136,d:54.7656,h:3.45,
 parts:[[-30.29,-27.38,30.29,27.38],[-36.06,-17.29,-30.29,17.29],[30.29,-17.29,36.06,17.29]]
}
const sCos=cos(school.a),sSin=sin(school.a)
export const fromSchool=(u,v)=>[school.x+sCos*u+sSin*v,school.z-sSin*u+sCos*v]
export const toSchool=(X,Z)=>[(X-school.x)*sCos-(Z-school.z)*sSin,(X-school.x)*sSin+(Z-school.z)*sCos]
export const inSchoolArea=(x,z)=>Math.hypot(x-school.x,z-school.z)<85

const [vx,vz]=fromSchool(10,-46),[tx,tz]=fromSchool(0,-24)
export const schoolViews={
 schule:{site:true,city:true,x:vx,z:vz,y:0,yaw:Math.atan2(tx-vx,vz-tz),pitch:.09}
}

export function schoolBlock(x,z){
 if(!inSchoolArea(x,z))return false
 const [u,v]=toSchool(x,z)
 // Basketball hoop posts in the south courtyard.
 for(const hu of [-11,11]){
  if(Math.abs(u-hu)<.55&&Math.abs(v-38)<.55)return true
 }
 return false
}

const concrete=s(0x9a9990,0,.78,.06,.24),cream=s(0xe1dccb,3,.58,.06,.34)
const panel=s(0xd2ccbc,19,.66,.08,.3),dark=s(0x232729,9,.56,.12,.32)
const metal=late=>s(late?0x714c37:0x4b5657,late?4:2,.44,.48,.48)
const glass=s(0x2d444d,9,.14,.5,.4),chalk=s(0x2a4538,3,.78,.02,.3)
const oak=s(0x9f6b3e,27,.42,.12,.45),rust=s(0x824c30,22,.78,.32,.4)
const labTop=s(0x2c3032,3,.42,.16,.38),paper=s(0xe6dfc8,3,.8,0,.65)
const flask=s(0x95c2cc,33,.14,.32,.35),court=s(0x786d60,6,.82,.04,.22)

export function schoolExterior(b,late){
 b.group(school.x,0,school.z,rot(school.a),()=>{
  const B=b.box.bind(b),C=b.cyl.bind(b),S=b.sign.bind(b),m=metal(late),H4=school.h*4+.6
  // Main 4-storey block + east/west stair projections.
  B(0,H4/2,0,60.6,H4,54.8,panel)
  B(0,H4+.22,0,61.2,.44,55.4,concrete)
  for(const su of [-33.17,33.17]){
   B(su,H4/2,0,5.8,H4,34.6,cream)
   B(su,H4+.2,0,6.2,.4,35.2,concrete)
  }
  // Ribbon classroom windows on north (v = -27.38) and south (v = +27.38) facades.
  for(let f=0;f<4;f++){
   const y=f*school.h+1.9
   for(let u=-26;u<=26;u+=5.2){
    if(f===0&&Math.abs(u)<4.2)continue
    B(u,y,-27.46,3.4,1.65,.12,glass)
    B(u,y,27.46,3.4,1.65,.12,glass)
   }
   for(let v=-12;v<=12;v+=6.0){
    B(-36.14,y,v,.12,1.65,2.6,glass)
    B(36.14,y,v,.12,1.65,2.6,glass)
   }
  }
  // Main north entrance canopy, steps & "ШКОЛА" roof sign.
  B(0,1.45,-27.48,5.6,2.9,.18,dark)
  B(0,3.15,-29.2,8.4,.28,3.8,cream)
  for(const k of [-1,1])B(k*3.6,1.55,-30.8,.18,3.1,.18,m)
  B(0,.12,-29.8,7.6,.24,4.2,concrete)
  S(0,H4+1.35,-27.35,14.5,2.2,86,rot(PI),late?.14:.45)
  // South courtyard asphalt sports court & basketball hoops.
  B(0,.02,38.0,24.0,.06,14.0,late?s(0x636652,25,.88,.02,.2):court)
  for(const hu of [-11,11]){
   const dir=hu<0?1:-1
   C(hu,1.65,38.0,.07,3.3,m)
   B(hu+dir*.4,3.05,38.0,.08,1.15,1.65,late?s(0x888175,4,.7,.08,.3):cream)
   B(hu+dir*.68,2.75,38.0,.42,.04,.42,late?rust:s(0xb53c2a,3,.42,.1,.35))
  }
  // Climbing frame bars in courtyard edge.
  if(!late)for(let i=0;i<5;i++)C(-15+i*.8,.85,33.5,.04,1.7,s(0x3a6f82,2,.45,.3,.4))
 })
}

export function schoolPlan(add,f){
 // Central horizontal corridor & central staircase shaft (matching town.test.js:93!).
 add(-30.29,-2.0,-6.0,2.0,'aisle')
 add(-6.0,-2.0,6.0,2.0,'stair')
 add(6.0,-2.0,30.29,2.0,'aisle')

 if(f===0){
  add(-12.0,-27.38,12.0,-2.0,'foyer')
  add(-30.29,-27.38,-12.0,-2.0,'office')
  add(12.0,-27.38,30.29,-2.0,'gym')
  add(-30.29,2.0,-10.0,27.38,'cafe')
  add(-10.0,2.0,10.0,27.38,'work')
  add(10.0,2.0,30.29,27.38,'office')
 }else{
  // FIRST room with k==='class' on f=1 has horizontal (!e.free, e.a===0) door onto aisle at v=-2.0.
  add(-30.29,-27.38,-18.0,-2.0,'class')
  add(-18.0,-27.38,-6.0,-2.0,'class')
  add(-6.0,-27.38,6.0,-2.0,'reading')
  add(6.0,-27.38,30.29,-2.0,f===1?'rehearsal':'class')
  add(-30.29,2.0,-18.0,27.38,'class')
  add(-18.0,2.0,-6.0,27.38,'class')
  add(-6.0,2.0,6.0,27.38,'office')
  add(6.0,2.0,18.0,27.38,'class')
  add(18.0,2.0,30.29,27.38,'class')
 }
 add(-36.06,-17.29,-30.29,17.29,'store')
 add(30.29,-17.29,36.06,17.29,'locker')
}

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function schoolRoom(spec,c,k){
 const {b,B,C,S,R,m,f,late,obstacles}=spec
 if(m.b.id!==school.id)return false

 if(k==='class'){
  const isNorth=c.z<0
  const isLab=f===1&&c.x>-18&&c.x<0
  // Chalkboard (sign 106: 25 April 1986) on outer window-opposite or side wall.
  const bx=c.x,bz=isNorth?c.t+.12:c.b-.12
  B(bx,1.62,bz,4.2,1.5,.08,chalk)
  S(bx,1.62,bz+(isNorth?.06:-.06),3.9,1.32,106,rot(isNorth?0:PI),late?.25:.55)
  // Periodic table in the chemistry lab, world map or alphabet frieze in normal classrooms.
  b.shape('sheet',c.l+.14,1.68,c.z,1.75,1.15,.001,poster(isLab?'elements':c.i%2?'map':'alphabet'),rot(H))
  // Teacher's desk near chalkboard (kept clear of center lane near door!).
  const tz=isNorth?c.t+1.85:c.b-1.85
  B(c.l+2.4,.39,tz,1.65,.78,.82,oak)
  addObs(obstacles,c.l+2.4,tz,1.8,.95)
  // Two columns of student desks flanking a generous center aisle (|x - c.x| >= 1.65 clear!).
  for(let row=0;row<4;row++){
   const rz=isNorth?c.t+4.4+row*2.55:c.b-4.4-row*2.55
   if(Math.abs(rz-(isNorth?c.b:c.t))<3.2)continue
   for(const sx of [-3.2,3.2]){
    const ux=c.x+sx
    B(ux,.37,rz,1.9,.74,.7,isLab?labTop:oak)
    if(isLab&&!late)for(let j=-1;j<=1;j++)C(ux+j*.45,.86,rz,.06,.24,flask)
    b.group(ux,0,rz+(isNorth?.62:-.62),rot(isNorth?0:PI),()=>stackingChair(b,late?rust:oak,late))
    addObs(obstacles,ux,rz,2.05,1.15)
   }
  }
  if(late){
   for(let i=0;i<22;i++){
    const u=c.l+.8+R()*(c.w-1.6),v=c.t+1.2+R()*(c.d-2.4)
    B(u,.008+i*.0006,v,.2,.003,.28,paper,rot(R()*PI))
   }
  }
  return true
 }

 if(k==='rehearsal'){
  // School assembly hall (aula) with stage on east end (c.r).
  B(c.r-2.5,.34,c.z,4.8,.68,c.d-2.2,oak)
  addObs(obstacles,c.r-2.5,c.z,4.9,c.d-2.2)
  for(let col=0;col<5;col++){
   const cx=c.l+2.8+col*2.6
   for(const dz of [-4.2,4.2]){
    b.group(cx,0,c.z+dz,rot(H),()=>stackingChair(b,late?rust:oak,late))
   }
   addObs(obstacles,cx,c.z-4.2,.65,1.2)
   addObs(obstacles,cx,c.z+4.2,.65,1.2)
  }
  return true
 }

 if(k==='foyer'){
  // Welcome hall clear of north entrance & south stair.
  if(!late)housePlant(b,c.l+1.8,c.t+2.2,1.6,false)
  if(!late)housePlant(b,c.r-1.8,c.t+2.2,1.6,false)
  b.shape('sheet',c.l+.14,1.68,c.z,1.9,1.2,.001,poster('alphabet'),rot(H))
  return true
 }

 if(k==='gym'){
  // Basketball markings & two wall-mounted hoops inside the ground-floor gym.
  for(const sx of [-1,1]){
   const gx=sx<0?c.l+.45:c.r-.45
   B(gx,2.95,c.z,.08,1.15,1.65,cream)
   B(gx-sx*.32,2.65,c.z,.42,.04,.42,late?rust:s(0xb53c2a,3,.42,.1,.35))
  }
  return true
 }

 if(k==='cafe'){
  for(let i=0;i<3;i++)for(const sx of [-4.0,4.0]){
   const tx=c.x+sx,tz=c.t+5.0+i*6.5
   b.group(tx,0,tz,rot(),()=>{
    canteenTable(b,2.2,.82,cream,late)
    for(const q of [-.65,.65])b.group(0,0,q,rot(q>0?PI:0),()=>diningChair(b,oak,s(0x567a74,3,.5,.06,.3),late))
   })
   addObs(obstacles,tx,tz,2.35,1.65)
  }
  return true
 }

 return false
}
