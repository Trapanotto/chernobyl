// Survey frames, exteriors, plans and period interiors for Werk Jupiter (11578989),
// Stadtverwaltung / Горисполком (84141252) and Sportkomplex Awanhard (84141824).
// All interiors, machinery, crisis-room furnishings and sports equipment are
// illustrative model reconstructions. Obstacles stay identical across era = 0, 1, 2.
import {surface as s,lit} from './geometry.js'
import {poster} from './murals.js'
import {PI,rot,sin,cos} from './math.js'
import {canteenTable,diningChair,stackingChair,housePlant} from './furniture.js'
const H=PI/2

export const jupiter={
 id:11578989,x:-946.65,z:389.67,a:5.6141,w:165.37,d:107.90,h:3.8
}
export const council={
 id:84141252,x:220.63,z:-137.81,a:.5972,w:48.47,d:13.82,h:3.45
}
export const avanhard={
 id:84141824,x:735.91,z:146.89,a:5.3187,w:66.81,d:27.93,h:3.8
}

const fromLocal=(o,u,v)=>[o.x+cos(o.a)*u+sin(o.a)*v,o.z-sin(o.a)*u+cos(o.a)*v]
const lookFrom=(o,u,v,tu,tv,pitch=.08)=>{
 const [x,z]=fromLocal(o,u,v),[tx,tz]=fromLocal(o,tu,tv)
 return {site:true,city:true,x,z,y:0,yaw:Math.atan2(tx-x,z-tz),pitch}
}
export const civicViews={
 jupiter:lookFrom(jupiter,-96,20,-71,20,.09),
 rathaus:lookFrom(council,0,-24,0,-6,.1),
 sporthalle_awanhard:lookFrom(avanhard,4,32,0,14,.09)
}

export function inCivicArea(x,z){
 if(Math.hypot(x-jupiter.x,z-jupiter.z)<115)return 'jupiter'
 if(Math.hypot(x-council.x,z-council.z)<42)return 'council'
 if(Math.hypot(x-avanhard.x,z-avanhard.z)<55)return 'avanhard'
 return ''
}

const concrete=s(0x9a9990,0,.78,.06,.24),cream=s(0xe2dccb,3,.58,.06,.34)
const panel=s(0xd0cab9,19,.66,.08,.3),dark=s(0x232729,9,.56,.12,.32)
const metal=late=>s(late?0x714c37:0x4b5657,late?4:2,.44,.48,.48)
const steel=s(0xa2aaa8,2,.32,.74,.4),rust=s(0x824c30,22,.78,.32,.4)
const glass=s(0x2d4a54,9,.14,.5,.42),plinth=s(0x7c7a72,0,.84,.04,.3)
const machineGreen=s(0x436a5c,3,.46,.16,.38),craneYellow=s(0xd49b2c,3,.44,.16,.38)
const oak=s(0x9a6539,27,.42,.12,.45),baize=s(0x28543e,28,.82,.02,.48)
const red=s(0x9f2f24,3,.48,.1,.32),paper=s(0xe6dfc8,3,.8,0,.65)
const lead=s(0x4d5359,2,.55,.45,.42),enamel=s(0xe5e3da,31,.26,.08,.35)

function jupiterFront(b,late){
 const B=b.box.bind(b),S=b.sign.bind(b),m=metal(late),Hj=jupiter.h*4+.8
 // Main 4-storey industrial precast block: [-71.18, -53.95, 72.62, 53.95]
 B(.72,Hj/2,0,143.8,Hj,107.9,panel)
 B(.72,Hj+.25,0,144.4,.5,108.5,concrete)
 B(.72,.35,0,144.0,.7,108.1,plinth)
 // Vertical stair towers along west & east flanks.
 for(const v of [-38.0,2.0,38.0]){
  B(-75.5,Hj/2,v,9.0,Hj,8.2,cream)
  B(76.8,Hj/2,v,9.0,Hj,8.2,cream)
 }
 // Continuous industrial ribbon glazing along all four storeys.
 for(let f=0;f<4;f++){
  const y=f*jupiter.h+2.2
  B(-71.24,y,0,.14,1.9,100.0,glass)
  B(72.68,y,0,.14,1.9,100.0,glass)
  B(.72,y,-54.02,136.0,1.9,.14,glass)
  B(.72,y,54.02,136.0,1.9,.14,glass)
 }
 // Entrance checkpoint portico on west facade at v = 20.89.
 B(-72.6,1.6,20.89,2.8,3.2,8.4,cream)
 B(-71.28,1.3,20.89,.18,2.6,4.2,dark)
 S(-71.0,Hj+1.8,20.89,24.0,3.0,84,rot(-H),late?.14:.45)
 // Roof ventilation penthouses.
 for(const u of [-35,10,48])B(u,Hj+1.8,0,14.0,2.6,22.0,concrete)
}

function councilFront(b,late){
 const B=b.box.bind(b),C=b.cyl.bind(b),S=b.sign.bind(b),m=metal(late),Hc=council.h*4+.6
 // Main 4-storey executive slab: [-24.23, -6.91, 24.23, 6.91]
 B(0,Hc/2,0,48.47,Hc,13.82,cream)
 B(0,Hc+.22,0,49.1,.44,14.4,concrete)
 B(0,.32,0,48.7,.64,14.0,plinth)
 // Limestone-colored vertical pilasters & ribbon windows on north/south facades.
 for(let u=-22;u<=22;u+=4.4){
  if(Math.abs(u)<2.6)continue
  B(u,Hc/2,-6.98,.38,Hc,.42,concrete)
  B(u,Hc/2,6.98,.38,Hc,.42,concrete)
 }
 for(let f=0;f<4;f++){
  const y=f*council.h+1.95
  for(let u=-19.8;u<=19.8;u+=4.4){
   if(f===0&&Math.abs(u)<3.2)continue
   B(u,y,-6.96,3.1,1.65,.12,glass)
   B(u,y,6.96,3.1,1.65,.12,glass)
  }
 }
 // North portico canopy at entry (0, -6.91).
 B(0,1.5,-7.0,5.2,3.0,.18,dark)
 B(0,3.25,-8.9,9.2,.3,4.0,cream)
 for(const k of [-1,1])B(k*4.0,1.6,-10.5,.24,3.2,.24,concrete)
 // Rooftop flagpole & 1986 party banner.
 C(0,Hc+3.2,-5.8,.07,5.8,m)
 if(!late){
  B(1.1,Hc+5.1,-5.8,2.2,1.2,.05,red)
  S(0,Hc+1.1,-7.0,12.5,1.2,133,rot(PI),.42)
 }
}

function avanhardFront(b,late){
 const B=b.box.bind(b),S=b.sign.bind(b),m=metal(late),Ha=avanhard.h*2+.8
 // Main 2-storey sports hall: [-33.40, -13.97, 33.40, 13.97]
 B(0,Ha/2,0,66.81,Ha,27.93,panel)
 B(0,Ha+.25,0,67.5,.5,28.5,concrete)
 B(0,.32,0,67.0,.64,28.1,plinth)
 // Upper clerestory glazing strip around hall.
 B(0,Ha-1.6,14.02,60.0,2.2,.14,glass)
 B(0,Ha-1.6,-14.02,60.0,2.2,.14,glass)
 for(let u=-30;u<=30;u+=6.0)B(u,Ha/2,14.08,.28,Ha,.32,m)
 // Front entrance canopy at (0, +13.97).
 B(0,1.45,14.06,5.8,2.9,.18,dark)
 B(0,3.15,15.8,10.2,.28,3.6,cream)
 for(const k of [-1,1])B(k*4.4,1.55,17.2,.18,3.1,.18,m)
 // "АВАНГАРД" roof sign & sports slogan frieze.
 S(0,Ha+1.45,13.9,22.0,2.4,82,undefined,late?.12:.45)
 S(0,4.2,14.12,18.0,1.15,131,undefined,late?.12:.42)
}

export function civicExterior(b,late){
 b.group(jupiter.x,0,jupiter.z,rot(jupiter.a),()=>jupiterFront(b,late))
 b.group(council.x,0,council.z,rot(council.a),()=>councilFront(b,late))
 b.group(avanhard.x,0,avanhard.z,rot(avanhard.a),()=>avanhardFront(b,late))
}

// Compact 4-storey factory core (discarded === 0 on all floors).
export function jupiterPlan(add,f){
 add(-58.0,12.0,-44.0,24.0,'stair')
 add(-71.18,12.0,-58.0,34.0,f===0?'foyer':f===3?'reading':'office')
 add(-71.18,-18.0,-44.0,12.0,f===3?'cafe':f===0?'work':'store')
 add(-44.0,-18.0,8.0,34.0,f===2?'pharmacy':f===3?'office':'work')
 if(f===0)add(8.0,-18.0,44.0,34.0,'store')
}

export function councilPlan(add,f){
 add(2.0,-6.91,10.5,0.0,'stair')
 if(f===0){
  add(-8.0,-6.91,2.0,6.91,'foyer')
  add(2.0,0.0,24.23,2.2,'aisle')
  add(10.5,-6.91,24.23,0.0,'office')
  add(2.0,2.2,24.23,6.91,'office')
  add(-24.23,-6.91,-8.0,0.0,'office')
  add(-24.23,0.0,-8.0,6.91,'reading')
 }else{
  add(-8.0,0.0,24.23,2.4,'aisle')
  add(-8.0,-6.91,2.0,0.0,'office')
  add(-8.0,2.4,10.5,6.91,'office')
  add(10.5,-6.91,24.23,0.0,'office')
  add(10.5,2.4,24.23,6.91,'office')
  add(-24.23,-6.91,-8.0,6.91,f===2?'rehearsal':'office')
 }
}

export function avanhardPlan(add,f){
 add(4.0,4.0,14.0,13.97,'stair')
 if(f===0){
  add(-8.0,4.0,4.0,13.97,'foyer')
  add(-33.40,-13.97,-8.0,13.97,'gym')
  add(-8.0,-13.97,14.0,4.0,'locker')
  add(14.0,-13.97,33.40,13.97,'boxing')
 }else{
  add(-8.0,-13.97,4.0,13.97,'lounge')
  add(4.0,-13.97,14.0,4.0,'office')
  add(14.0,-13.97,33.40,13.97,'dance')
 }
}

function addObs(obstacles,x,z,w,d){
 obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
}

export function civicRoom(spec,c,k){
 const {b,B,C,S,R,m,f,era,late,obstacles}=spec
 const id=m.b.id

 // Werk Jupiter (11578989)
 if(id===jupiter.id){
  if(k==='work'&&c.w>30){
   // Main CNC machining hall (f=0) or Mayak electronics assembly (f=1).
   const isElec=f===1
   // Overhead yellow bridge crane spanning the hall (no floor obstacle).
   if(!isElec){
    B(c.x,3.35,c.z-6.0,c.w-4,.38,.95,late?rust:craneYellow)
    B(c.x,3.35,c.z+6.0,c.w-4,.38,.95,late?rust:craneYellow)
   }
   // Two rows of green lathes / assembly benches flanking clear center lane at c.x/c.z.
   for(const sx of [-16.0,-8.0,8.0,16.0]){
    for(const dz of [-12.0,12.0]){
     const ux=c.x+sx,uz=c.z+dz
     if(isElec){
      B(ux,.42,uz,5.4,.84,1.2,late?rust:oak)
      B(ux,.86,uz,5.6,.05,1.3,enamel)
      addObs(obstacles,ux,uz,5.7,1.4)
     }else{
      B(ux,.55,uz,4.2,1.1,1.6,late?rust:machineGreen)
      B(ux+1.4,1.32,uz,.9,.58,1.1,late?dark:steel)
      addObs(obstacles,ux,uz,4.4,1.8)
     }
    }
   }
   if(late)for(let i=0;i<28;i++)B(c.l+2+R()*(c.w-4),.01,c.t+2+R()*(c.d-4),.25+.2*R(),.005,.25+.2*R(),paper,rot(R()*PI))
   return true
  }
  if(k==='work'){
   // Robotics / special test bay (f=0 west wing).
   const bx=c.x-4.5,bz=c.z-4.0
   if(era===0){
    // Tape-drive test stands in 1986.
    B(bx,.9,bz,3.8,1.8,1.4,s(0x526569,2,.45,.3,.4))
   }else{
    // Tracked liquidation test rover & lead cask in 1986/2019.
    B(bx,.42,bz,2.4,.52,1.8,late?rust:craneYellow)
    for(const k of [-1,1])B(bx,.24,bz+k*.85,2.6,.48,.34,dark)
    C(bx+4.2,.58,bz,.48,1.16,lead)
   }
   addObs(obstacles,bx,bz,3.9,1.9)
   return true
  }
  if(k==='pharmacy'&&f===2){
   // Radiochemistry & dosimetry laboratory on 2. OG.
   for(const sx of [-12.0,12.0]){
    for(const dz of [-10.0,10.0]){
     const ux=c.x+sx,uz=c.z+dz
     B(ux,.45,uz,4.8,.9,1.1,late?rust:enamel)
     B(ux,1.55,uz,4.6,1.3,.9,late?s(0x4a4844,4,.7,.1,.3):lead)
     addObs(obstacles,ux,uz,5.0,1.25)
    }
   }
   if(era>=1)S(c.x,2.3,c.t+.14,1.2,1.2,2,undefined,late?.24:.6)
   return true
  }
  if(k==='office'&&c.w>30&&f===3){
   // Design bureau: rows of Kulman drafting tables flanking center aisle.
   for(const sx of [-14.0,-6.0,6.0,14.0]){
    for(const dz of [-8.0,8.0]){
     B(c.x+sx,.52,c.z+dz,2.2,.9,.95,late?rust:steel)
     B(c.x+sx,1.22,c.z+dz,1.8,1.1,.08,enamel,rot(-.52))
     addObs(obstacles,c.x+sx,c.z+dz,2.35,1.25)
    }
   }
   return true
  }
  return false
 }

 // Stadtverwaltung (84141252)
 if(id===council.id){
  if(k==='rehearsal'){
   // Government Commission crisis conference hall (f=2 west wing):
   // U-shaped baize tables wrapped around clear center (c.x, c.z)!
   for(const dz of [-3.4,3.4]){
    B(c.x,.39,c.z+dz,10.4,.78,1.25,late?rust:oak)
    B(c.x,.79,c.z+dz,10.1,.03,1.12,late?s(0x4a5248,28,.85,0,.5):baize)
    addObs(obstacles,c.x,c.z+dz,10.6,1.4)
   }
   B(c.l+2.2,.39,c.z,1.25,.78,5.6,late?rust:oak)
   addObs(obstacles,c.l+2.2,c.z,1.4,5.8)
   // Wall map of the region on the west wall.
   b.shape('sheet',c.l+.14,1.72,c.z,2.4,1.5,.001,poster('map'),rot(H))
   if(era===1)for(let i=-3;i<=3;i++)B(c.x+i*1.3,.82,c.z-3.4,.28,.01,.2,paper)
   return true
  }
  if(k==='foyer'){
   if(!late)housePlant(b,c.l+1.4,c.b-1.4,1.5,false)
   if(!late)housePlant(b,c.r-1.4,c.b-1.4,1.5,false)
   return true
  }
  return false
 }

 // Sportkomplex Awanhard (84141824)
 if(id===avanhard.id){
  if(k==='gym'){
   // Indoor basketball court with hoops & wall bars (шведская стенка).
   for(const sx of [-1,1]){
    const gx=sx<0?c.l+.45:c.r-.45
    B(gx,2.95,c.z,.08,1.15,1.65,cream)
    B(gx-sx*.32,2.65,c.z,.42,.04,.42,late?rust:red)
   }
   for(let i=-4;i<=4;i++)B(c.x+i*1.4,1.4,c.t+.2,1.1,2.6,.12,oak)
   S(c.x,2.9,c.b-.14,4.2,.85,131,rot(PI),late?.14:.45)
   return true
  }
  if(k==='boxing'){
   // Weight / training room: barbells & mats along outer walls (center clear).
   for(const dz of [-6.0,6.0]){
    B(c.x,.12,c.z+dz,5.2,.18,2.8,late?s(0x52524c,28,.9,0,.5):s(0x3a6472,28,.75,0,.45))
    B(c.x,.55,c.z+dz+2.6,2.2,.05,.05,steel)
    for(const k of [-1,1])C(c.x+k*.95,.55,c.z+dz+2.6,.22,.08,dark,rot(0,0,H))
   }
   addObs(obstacles,c.x,c.z-6.0,5.3,2.9)
   addObs(obstacles,c.x,c.z+6.0,5.3,2.9)
   return true
  }
  if(k==='dance'){
   // Gymnastics hall with benches along the side walls.
   for(const dx of [-5.5,5.5]){
    B(c.x+dx,.24,c.t+2.0,3.2,.48,.48,oak)
    addObs(obstacles,c.x+dx,c.t+2.0,3.35,.65)
   }
   if(!late)b.group(c.x,0,c.b-2.2,rot(),()=>canteenTable(b,2.0,.75,cream,false))
   return true
  }
  return false
 }

 return false
}
