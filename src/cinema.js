// Survey frames of OSM ways 84141486 (Kino Prometej) and 84141772 (Music School,
// vul. Kurchatova 4A) plus the historic Prometheus monument (relocated from the
// cinema forecourt to the Chernobyl NPP main entrance in the 2019 epoch).
import {surface as s,lit} from './geometry.js'
import {art} from './murals.js'
import {PI,rot,sin,cos} from './math.js'
const H=PI/2

export const cinema={
 id:84141486,x:375.8178,z:-213.4728,a:.599707,w:40.2198,d:37.982,h:3.45,
 parts:[[-11.49,-7.30,20.11,18.99],[5.75,-18.99,20.11,-7.30],[-20.11,-7.30,-11.49,11.69]]
}
export const musicSchool={
 id:84141772,x:333.1811,z:-197.6344,a:2.173723,w:45.8765,d:38.5436,h:3.45,
 parts:[[-22.94,-6.42,-2.87,19.27],[2.87,-19.27,22.94,5.00],[-2.87,-3.57,2.87,2.14]]
}
export const prometheusPos={x:405.5,z:-234.0}
export const inCinemaArea=(x,z)=>Math.hypot(x-368,z+214)<96

const lookAt=(x,z,tx,tz,pitch=.07)=>({site:true,city:true,x,z,y:0,yaw:Math.atan2(tx-x,z-tz),pitch})
export const cinemaViews={
 prometej:lookAt(418,-245,392,-225,.08),
 musikschule:lookAt(302,-226,320,-212,.09)
}

export function cinemaBlock(x,z){
 // Prometheus plinth remains on the cinema forecourt in every epoch.
 return Math.abs(x-prometheusPos.x)<1.3&&Math.abs(z-prometheusPos.z)<1.3
}

const concrete=s(0x9a9990,0,.78,.06,.24),cream=s(0xded9c7,3,.58,.06,.34)
const plinthMat=s(0x88857d,0,.84,.04,.3),granite=s(0x4b4947,0,.44,.22,.35)
const panel=s(0xcfc8b7,19,.66,.08,.3),dark=s(0x23282a,9,.56,.12,.32)
const metal=late=>s(late?0x714c37:0x4b5657,late?4:2,.44,.48,.48)
const glass=s(0x304a52,9,.16,.5,.42),red=s(0xa43426,3,.48,.1,.32)
const bronze=late=>s(late?0x3a4c44:0x52412c,2,.38,.62,.4)
const flame=late=>late?s(0x6e6242,2,.44,.4,.35):lit(0xffc966,2.1)

// Stylized Prometheus monument: stepped pedestal + heroic figure holding fire aloft.
// When !withStatue, only the weathered concrete plinth with anchor bolts remains.
export function prometheusMonument(b,{withStatue=true,late=false,granite:useGranite=false}={}){
 const B=b.box.bind(b),C=b.cyl.bind(b),L=b.link.bind(b)
 const base=useGranite?granite:plinthMat
 B(0,.18,0,3.2,.36,3.2,base)
 B(0,.46,0,2.5,.2,2.5,useGranite?s(0x5d5a57,0,.48,.18,.35):concrete)
 B(0,1.62,0,1.45,2.12,1.45,base)
 B(0,2.74,0,1.62,.16,1.62,useGranite?granite:cream)
 if(!withStatue){
  // Four exposed anchor bolts on the empty pedestal in 2019 Prypjat.
  for(const sx of [-.34,.34])for(const sz of [-.34,.34])C(sx,2.88,sz,.035,.14,metal(true))
  return
 }
 const fig=bronze(late)
 // Feet & plinth plate.
 B(0,2.86,0,.95,.1,1.1,fig)
 // Forward stride legs.
 L([-.18,2.92,-.18],[-.16,3.88,-.06],.13,fig)
 L([.2,2.92,.22],[.16,3.88,.08],.13,fig)
 // Torso & billowing cloak fold.
 B(0,4.35,0,.58,1.02,.36,fig,rot(.08,-.08))
 B(-.24,4.28,.22,.34,1.15,.16,fig,rot(-.18,.12))
 // Head slightly angled up toward the flame.
 b.shape('globe',0,5.08,-.04,.2,.26,.22,fig)
 // Raised right arm holding the flame aloft.
 L([.26,4.76,-.02],[.46,5.32,-.18],.095,fig)
 L([.46,5.32,-.18],[.42,5.82,-.24],.082,fig)
 // Stylized flame tongues.
 B(.42,6.05,-.24,.18,.42,.18,flame(late),rot(.35,.2))
 B(.46,6.14,-.18,.12,.32,.12,flame(late),rot(-.25,-.2))
 // Left arm extended outward in heroic counterbalance.
 L([-.26,4.74,0],[-.68,4.66,.12],.09,fig)
 L([-.68,4.66,.12],[-.98,4.82,.04],.075,fig)
}

function cinemaFront(b,late){
 const B=b.box.bind(b),C=b.cyl.bind(b),S=b.sign.bind(b)
 const m=metal(late),H0=10.8,Hf=7.2
 // Main auditorium volume (raised stepped roof above screen & hall).
 B(-2.5,H0/2,2.8,29.5,H0,26.2,panel)
 B(-2.5,H0+.22,2.8,30.1,.44,26.8,concrete)
 B(-2.5,.32,2.8,29.8,.64,26.5,plinthMat)
 // North wing (café / admin).
 B(12.9,Hf/2,-13.1,14.4,Hf,11.7,panel)
 B(12.9,Hf+.2,-13.1,14.9,.4,12.2,concrete)
 // West rear backstage wing.
 B(-15.8,7.8/2,2.2,8.6,7.8,19.0,panel)
 B(-15.8,7.98,2.2,9.1,.36,19.5,concrete)
 // Tall glazed foyer east front facing the forecourt (u = +20.11).
 B(18.9,3.9,.0,2.4,7.8,26.4,late?s(0x3a4244,3,.42,.2,.35):glass)
 B(18.9,8.1,.0,2.8,.64,27.0,cream)
 // Mullions & broad entrance canopy along the east facade.
 for(let v=-12;v<=12;v+=4){
  B(20.16,3.9,v,.16,7.8,.22,m)
  C(22.9,1.65,v,.09,3.3,m)
 }
 B(21.7,3.32,0,3.4,.3,27.6,cream)
 // Double entry doors centered near v = 0.
 B(20.22,1.3,0,.18,2.6,4.2,dark)
 for(const k of [-1,1]){
  B(20.34,1.25,k*.95,.12,2.4,1.8,late?m:red)
  B(20.42,1.25,k*.28,.05,.48,.07,cream)
 }
 // Large exterior mosaic frieze (art(0) motif) above the canopy.
 b.shape('sheet',20.18,5.65,0,.04,3.1,21.5,art(0,0,0,1,1,late?.58:1.05,.2),rot(-H))
 // Glowing "ПРОМЕТЕЙ" sign along the parapet.
 S(20.22,9.55,0,16.5,2.4,81,rot(H),late?.08:.42)
 // Illuminated poster display cases flanking the main doorway.
 for(const v of [-7.4,7.4]){
  B(20.28,1.55,v,.18,1.7,2.4,m)
  S(20.39,1.55,v,2.1,1.4,132,rot(H),late?.12:.55)
 }
 // Forecourt step paving.
 B(21.6,.04,0,3.2,.14,27.8,concrete)
}

function musicFront(b,late){
 const B=b.box.bind(b),m=metal(late),H2=7.2
 // East wing (main entry + foyer + stair).
 B(12.9,H2/2,-7.14,20.1,H2,24.3,panel)
 B(12.9,H2+.2,-7.14,20.6,.4,24.8,concrete)
 B(12.9,.32,-7.14,20.4,.64,24.6,plinthMat)
 // West wing (concert hall + practice rooms).
 B(-12.9,H2/2,6.42,20.1,H2,25.7,panel)
 B(-12.9,H2+.2,6.42,20.6,.4,26.2,concrete)
 B(-12.9,.32,6.42,20.4,.64,26.0,plinthMat)
 // Central bridge linking both wings.
 B(0,H2/2,-.72,5.8,H2,5.75,cream)
 B(0,H2+.2,-.72,6.0,.4,6.1,concrete)
 // Tall vertical concert-hall windows on west & south facades.
 for(let v=-4;v<=17;v+=4.2){
  B(-22.98,4.1,v,.14,4.2,2.1,glass)
  B(-23.02,4.1,v,.18,.12,2.2,m)
 }
 for(let u=-20;u<=-5;u+=4.4){
  B(u,4.1,19.32,2.1,4.2,.14,glass)
  B(u,4.1,19.36,2.2,.12,.18,m)
 }
 // Entry portal on east wing facing east (u = +22.94, v = -7.19).
 B(23.0,1.45,-7.19,.18,2.9,4.4,dark)
 B(24.1,3.02,-7.19,2.6,.24,5.4,cream)
 for(const k of [-1,1])B(25.2,1.5,-7.19+k*2.3,.09,3.0,.09,m)
 B(23.08,1.28,-7.19,.14,2.5,3.2,late?m:s(0x3a6472,3,.42,.1,.35))
 // Exterior musical mosaic relief flanking the entry.
 b.shape('sheet',23.02,4.9,-13.6,.04,2.3,7.8,art(0,.15,0,.45,1,late?.55:1.0,.18),rot(-H))
 // Window strips on east wing.
 for(const y of [1.9,5.3])for(let v=-16;v<=2;v+=4.2){
  if(y<3&&Math.abs(v+7.19)<3.2)continue
  B(22.98,y,v,.14,1.6,2.4,glass)
 }
 // Roof cornice bands.
 for(const [x,z,w,d] of [[12.9,-7.14,20.5,24.7],[-12.9,6.42,20.5,26.1]]){
  B(x,H2-.12,z,w,.28,d,cream)
 }
}

export function cinemaExterior(b,late){
 b.group(cinema.x,0,cinema.z,rot(cinema.a),()=>cinemaFront(b,late))
 b.group(musicSchool.x,0,musicSchool.z,rot(musicSchool.a),()=>musicFront(b,late))
 // Historic Prometheus statue on the cinema forecourt in 1986; empty plinth in 2019.
 b.group(prometheusPos.x,0,prometheusPos.z,rot(cinema.a+H),()=>prometheusMonument(b,{withStatue:!late,late}))
}

export function cinemaPlan(add,f){
 // Main auditorium sits full-height on f=0; projection booth sits behind its south wall on f=1.
 add(12.0,6.5,20.11,18.99,'stair')
 if(f===0){
  add(12.0,-7.30,20.11,6.5,'foyer')
  add(5.75,-18.99,20.11,-7.30,'cafe')
  add(-11.49,-7.30,12.0,13.0,'cinema')
  add(-20.11,-7.30,-11.49,11.69,'locker')
  add(-11.49,13.0,12.0,18.99,'store')
 }else if(f===1){
  add(12.0,-7.30,20.11,6.5,'lounge')
  add(5.75,-18.99,20.11,-7.30,'office')
  add(-11.49,13.0,12.0,18.99,'projection')
 }else{
  add(12.0,-7.30,20.11,6.5,'props')
  add(-11.49,13.0,12.0,18.99,'store')
 }
}

export function musicPlan(add,f){
 // East wing: entry foyer, stair core & admin/library.
 add(11.0,-3.57,22.94,5.00,'stair')
 add(2.87,-3.57,11.0,2.14,'aisle')
 add(2.87,2.14,11.0,5.00,'store')
 // Central connecting bridge.
 add(-2.87,-3.57,2.87,2.14,'aisle')
 // West wing lobby connecting bridge to rooms.
 add(-12.9,-6.42,-2.87,2.14,'aisle')
 if(f===0){
  add(11.0,-19.27,22.94,-3.57,'foyer')
  add(2.87,-19.27,11.0,-3.57,'office')
  add(-22.94,-6.42,-12.9,2.14,'music')
  add(-22.94,2.14,-12.9,10.7,'music')
  add(-22.94,10.7,-12.9,19.27,'music')
  add(-12.9,2.14,-2.87,19.27,'music')
 }else{
  add(11.0,-19.27,22.94,-3.57,'lounge')
  add(2.87,-19.27,11.0,-3.57,'reading')
  add(-22.94,-6.42,-12.9,2.14,'music')
  add(-22.94,2.14,-2.87,19.27,'rehearsal')
 }
}
