import {tile,indexBounds,outlineLookup} from './spatial.js'
import {lanterns} from './crowd.js'
import {dressTown} from './town-details.js'
import {amusementPark} from './park-rides.js'
import {inPark,parkGround,parkBlocked,parkViews,promenade,boat,swing} from './park.js'
import {palace,frontDoor,forecourtBlock,forecourtHeight,toPalace} from './energetik.js'
import {palaceExterior,palaceWalls} from './palace-exterior.js'
import {hotel,hotelExterior,square,plazaBlock} from './polissya.js'
import {hospital,reception,hospitalExterior,hospitalBlock,inHospitalYard} from './hospital.js'
import {cafe,riverPort,cafeExterior,cafeBlock,cafePier,inCafePier,onCafePierDeck} from './cafe.js'
import {cinema,musicSchool,cinemaExterior,cinemaBlock,inCinemaArea} from './cinema.js'
import {firehouse,firehouseExterior,firehouseBlock,inFireArea} from './firehouse.js'
import {school,schoolExterior,schoolBlock,inSchoolArea} from './school.js'
import {busStation,postOffice,departmentStore,commerceExterior} from './commerce.js'
import {jupiter,council,avanhard,civicExterior} from './civic.js'
import {yaniv,yanivExterior,yanivBlock,inYanivArea} from './yaniv.js'
import {skylineExterior,boathouseBlock,inBoathouseArea} from './skyline.js'
import {districtsExterior,districtsBlock} from './districts.js'
import {mosaicsExterior} from './mosaics.js'
import {healthDormExterior} from './health-dorm.js'
import {civicSchoolsExterior,civicSchoolsBlock} from './civic-schools.js'
import {layPavement} from './pavement.js'
import {buildings,roads,rail,fields,paving,water,woods} from './city-data.js'
import {Batch,surface as s,lit,tint} from './geometry.js'
import {plantCity,drift} from './woodland.js'
import {banks,reeds} from './shoreline.js'
import {rng,sin,cos,PI,TAU,rot} from './math.js'
import {layout,furnishStreets} from './streetlife.js'
import {cast} from './cast.js'
import {populateInParts,trafficOnly} from './crowd.js'
import {beaten} from './trails.js'
import {planEvacuation,furnishEvacuation} from './evacuation.js'
import {visitors} from './kiosks.js'
import {fairBlocked,fairPeople,fairground} from './fairground.js'

const H=PI/2
const steel=s(0x596165,2,.47,.56,.71),black=s(0x25282b,2,.61,.37,.71)
const cream=s(0xd8d4be,0,.69,.09,.14),concrete=s(0x95948b,0,.77,.09,.1)
const yellow=s(0xfeb52e,3,.47,.33,.32),red=s(0x9c3124,4,.62,.42,.41),blue=s(0x36819a,9,.5,.32,.32)
const asphalt=s(0x565656,6,.697,.071,.105),pavers=s(0xa3a5a2,21,.66,.05,.31)
const mast=s(0x7d8284,3,.6,.25,1.5)
const plinth=s(0x77756d,0,.86,.03,.3),apron=s(0x6d6c68,6,.8,.05,.2)
const lawn=s(0x79936d,25,.92,.027,.158),lake=s(0x2c5d65,15,.146,.47,.14),wood=s(0x896143,4,.69,.24,.4)
const bounds=p=>{
 let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
 for(let i=0;i<p.length;i+=2){l=Math.min(l,p[i]);r=Math.max(r,p[i]);t=Math.min(t,p[i+1]);b=Math.max(b,p[i+1])}
 return {l,r,t,b,p}
}
export function inside({l,r,t,b,p},x,z){
 if(x<l||x>r||z<t||z>b)return false
 let on=false
 for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
  if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])on=!on
 }
 return on
}
export const blocks=buildings.map(([id,type,n,p])=>({...bounds(p),id,type,n:id===357266685?n+1:n}))
const barriers=[...blocks.filter(a=>a.type!=='roof'&&a.id!==278811217),...water.map(bounds)]
const bins=new Map()
for(const poly of barriers)indexBounds(bins,poly,poly.l,poly.t,poly.r,poly.b)
const coaches=[[-17.04,15.3,red],[-9.61,16.5,blue],[12.68,15.6,red],[20.11,17.1,blue]]
const local=(dx,dz,a)=>[dx*cos(a)-dz*sin(a),dx*sin(a)+dz*cos(a)]
// For placement, test shared obstacles once. Only the palace trees and
// the district ruins add obstructions to the 1986 footprint in 2019.
function furniture(x,z,era,hop=0,bothDates=false){
 if((x-62)*(x-62)+(z+42)*(z+42)<5625&&(forecourtBlock(x,z,era)||bothDates&&forecourtBlock(x,z,2)))return true
 if(x> -12&&x<183&&z> -116&&z<67&&plazaBlock(x,z,era===2))return true
 if(inHospitalYard(x,z)&&hospitalBlock(x,z,era))return true
 if(cafeBlock(x,z,era,hop))return true
 if(cinemaBlock(x,z))return true
 if(firehouseBlock(x,z,era))return true
 if(schoolBlock(x,z))return true
 if(yanivBlock(x,z))return true
 if(boathouseBlock(x,z))return true
 if(districtsBlock(x,z,bothDates?2:era))return true
 if(civicSchoolsBlock(x,z))return true
 // The cached 1986 scene includes the construction equipment on both dates.
 if(parkBlocked(x,z,hop)||era!==2&&fairBlocked(x,z))return true
 if(Math.abs(x+79)<75&&Math.abs(z+498)<65){
   const [u,v]=local(x+79,z+498,.072)
   if(Math.abs(u)<59.17&&v< -37.41&&v> -47.9)return true
 }
 if(Math.abs(x-713)<44&&Math.abs(z-549)<44&&era!==2){
   const [u,v]=local(x-713.11,z-548.55,-.981)
   if(coaches.some(([i,j])=>Math.abs(i-u)<1.43&&Math.abs(j-v)<5.5))return true
 }
 if(Math.abs(x-1461)<10&&Math.abs(z-1951)<7){
   const [u,v]=local(x-1461,z-1951,-.33)
   if(Math.abs(u)<7.72&&Math.abs(v)<.85)return true
 }
 return false
}
export function cityGround(x,z){
 if(inCafePier(x,z))return cafePier.deckY
 if(Math.hypot(x-50,z+71)<36)return forecourtHeight(x,z)
 return inPark(x,z)?parkGround(x,z):0
}
// Fixed outlines are common to all dates. The pier overrides the water
// polygon. Elsewhere, an undecided position still needs the movable objects.
let lastTile=NaN,nearbyBarriers
function fixedBarrier(x,z){
 if(x< -2260||x>2260||z< -2200||z>2220)return true
 if(onCafePierDeck(x,z))return false
 // The footprint of a parked object usually stays in the same square.
 const key=tile(x,z)
 if(key!==lastTile){lastTile=key;nearbyBarriers=bins.get(key)}
 const here=nearbyBarriers
 if(here)for(const a of here)if(inside(a,x,z))return true
}
// Street objects and doorways need free ground on both dates. Their placement
// must not recursively request the completed street layout.
function reserved(x,z){
 return fixedBarrier(x,z)??furniture(x,z,0,0,true)
}
export function cityBlocked(player,x,z,era=0){
 const fixed=fixedBarrier(x,z)
 if(fixed!==undefined)return fixed
 const landing=player?.landing
 if(leaving&&evac&&player&&evac.blocked(x,z)&&(landing||!evac.blocked(player.x,player.z)))return true
 const objects=streets()
 if((!player||landing||!objects.blocked(player.x,player.z))&&objects.blocked(x,z,era))return true
 const h=player?.hop||0
 // A vehicle might appear around the viewer after an epoch change.
 return furniture(x,z,era,h)&&(!player||landing||!furniture(player.x,player.z,era,h))
}
let town=null,evac=null,leaving=false
const standAt=(x,z)=>cityGround(x,z)+(Math.hypot(x-50,z+71)<36||inPark(x,z)?.01:.055)
/** The afternoon of 27 April 1986. */
let evacuationPlan
// A landing test can finish the same plan while idle work is paused.
function* prepareEvacuation(){
 while(!evac){
   evacuationPlan??=planEvacuation({houses,roads,items:life.items,free:(x,z)=>!cityBlocked(null,x,z),groundAt:standAt})
   const step=evacuationPlan.next()
   if(step.done){evac=step.value;evacuationPlan=null}
   else yield
 }
 return evac
}
function finishPlan(work){
 for(;;){
   const step=work.next()
   if(step.done)return step.value
 }
}
export function evacuation(){
 return evac??finishPlan(prepareEvacuation())
}
// A map jump can start indoors, before the outdoor convoy is active.
export function cityDestinationBlocked(x,z,era,day){
 return cityBlocked(null,x,z,era)||era===1&&day&&evacuation().blocked(x,z)
}
export function setEvacuation(on){leaving=on;return on?evacuation().town:null}
/** The inhabitants of 1986, planned at the first visit. */
export function inhabitants(){
 if(!town){
   const work=planInhabitants()
   while(!work.next().done){}
 }
 return town
}
// Publish only the finished plan, including when an immediate visit
// completes it while a background build is paused.
function* planInhabitants(){
 if(town)return
 if(!cast.shown&&!new URLSearchParams(globalThis.location?.search).has('lab')){
   town=trafficOnly(roads,standAt)
   return
 }
 const result=yield* populateInParts({roads,houses,items:life.items,ways:trails().ways,free:(x,z)=>!cityBlocked(null,x,z),square:[...visitors(),...fairPeople()],groundAt:standAt})
 town??=result
}
export const places=[
 ['Zentralplatz',77,-18,59,-88,.075],
 ['Riesenrad',parkViews.prypjat],
 ['Hotel Polissja',96,-55,164,-112,.105],
 ['Kulturpalast Energetik',75,-38,35,-89,.099],
 ['Autoscooter',parkViews.autodrom],
 ['Stadion Awanhard',-105,-504,-77,-542,.064],
 ['Schwimmbad Lasurnyj',-497,-70,-479,-83,.178],
 ['Kino Prometej',420,-247,392,-225,.143],
 ['Café und Flusshafen',605,-196,625,-217,.066],
 ['Krankenhaus Nr. 126',643,-81,685,-78,.142],
 ['Busbahnhof',686,573,723,547,.072],
 ['Werk Jupiter',-1056,330,-1016,361,.127],
 ['Wohnviertel I',458,163,500,78,.133],
 ['Wohnviertel II',79,415,23,372,.157],
 ['Wohnviertel III',-358,86,-327,39,.148],
 ['Wohnviertel IV',-764,-293,-811,-242,.177],
 ['Wohnviertel V',-162,-719,-110,-725,.168],
 ['Ortseinfahrt',1433,1969,1462,1951,.049]
].map(([name,x,z,u,v,pitch])=>{
 if(typeof x==='object')return {name,...x}
 // Land on paving rather than inside the polygon of the destination.
 for(let d=1;(fixedBarrier(x,z)??furniture(x,z,0))&&d<121;d++){x-=cos(d*.58)*d*.16;z-=sin(d*.58)*d*.16}
 return {name,x,z,y:0,yaw:Math.atan2(u-x,z-v),pitch,site:true,city:true}
})
export const nearestCity=p=>places.reduce((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)<Math.hypot(b.x-p.x,b.z-p.z)?a:b)
export function cityName(p){
 if(Math.hypot(p.x-boat.x,p.z-boat.z)<11.1)return 'Bootsschaukeln'
 if(Math.hypot(p.x-swing.x,p.z-swing.z)<13.4)return 'Karussell'
 if(inFireArea(p.x,p.z))return 'Feuerwache СВПЧ-6'
 if(inSchoolArea(p.x,p.z))return 'Mittelschule Nr. 3'
 if(inYanivArea(p.x,p.z))return 'Bahnhof Janow'
 if(inBoathouseArea(p.x,p.z))return 'Bootshaus & Jachtklub'
 if(Math.hypot(p.x-485,p.z-8)<58)return 'Mittelschule Nr. 1'
 if(Math.hypot(p.x+116,p.z+96)<58)return 'Berufsfachschule СПТУ-25'
 if(Math.hypot(p.x+562,p.z+154)<58)return 'Kaufhalle „Raduga“'
 if(Math.hypot(p.x+865,p.z+370)<58)return '6. Wohnviertel · Neubaugebiet'
 if(Math.hypot(p.x-84,p.z-252)<38)return 'Prospekt Lenina · Ladenmosaike'
 if(Math.hypot(p.x+491,p.z+449)<48)return 'Kaufhaus „Kinderwelt“'
 const a=nearestCity(p)
 return Math.hypot(p.x-a.x,p.z-a.z)<110?a.name:'Prypjat · Stadtgebiet'
}
// Triangulate simple outer rings in local, horizontal coordinates.
const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
export function triangulate(p){
 const q=[],tris=[]
 let signed=0
 for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
   q.push([p[i],p[i+1]]);signed+=p[j]*p[i+1]-p[i]*p[j+1]
 }
 if(signed<0)q.reverse()
 while(q.length>=3){
   let ear=-1
   for(let i=0;i<q.length;i++){
    const a=q[(i+q.length-1)%q.length],b=q[i],c=q[(i+1)%q.length],v=area(a,b,c)
    if(v<-.00001)continue
    if(v>.00001&&q.some(t=>t!==a&&t!==b&&t!==c&&area(a,b,t)>=-.00001&&area(b,c,t)>=-.00001&&area(c,a,t)>=-.00001))continue
    if(v>.00001)tris.push([a,b,c])
    ear=i;break
   }
   if(ear<0)break
   q.splice(ear,1)
 }
 return tris
}
export function segments(p,fn,closed=false){
 for(let i=closed?0:2,j=closed?p.length-2:0;i<p.length;j=i,i+=2){
  const dx=p[i]-p[j],dz=p[i+1]-p[j+1],len=Math.hypot(dx,dz)
  if(len>.05)fn(p[j],p[j+1],p[i],p[i+1],len,Math.atan2(-dz,dx))
 }
}
// Select an unobstructed approach to each closed outline. Mark the actual
// edge used by the game, including additional entrances on custom facades.
export const enclosed=b=>b.type!=='roof'&&b.id!==278811217
export const fronts=new Map([[357266685,[152.55,-123.08,-.96756647]],[palace.id,frontDoor],[84141486,[392.61,-225.08,2.17]],[84141808,[-479.4,-82.73,-.944]],[84141949,[713.11,548.55,-.981]],[209878496,[625.6,-212.93,-.314]],[11578989,[-1016.27,361.25,4.04]],[783440881,[684.85,-77.50,-H]],[776890387,[690.20,-108.50,-H]]])
function entrance(b){
 let score=-Infinity,door
 function consider(x,z,a,len){
  const dx=sin(a),dz=cos(a)
  for(const d of [1.86,2.91,4.21,6.61,9.8]){
   const u=x+d*dx,v=z+d*dz
   if(reserved(u,v))continue
   const rank=Math.min(len,190)-d*14
   if(rank>score){
    score=rank
    door={x,z,a,out:{x:u,z:v,y:0,yaw:-a,pitch:.015,city:true,site:true}}
   }
   break
  }
 }
 if(fronts.has(b.id))consider(...fronts.get(b.id),190)
 segments(b.p,(x,z,u,v,len,a)=>{
   const X=(x+u)/2,Z=(z+v)/2
   if(inside(b,X+sin(a)*.12,Z+cos(a)*.12))a+=PI
   consider(X,Z,a,len)
 },true)
 if(door&&b.id===777482141){
   // Two overlapping outlines share a facade. Offset the second doorway.
   const dx=cos(door.a)*3.4,dz=-sin(door.a)*3.4
   door.x+=dx;door.z+=dz;door.out.x+=dx;door.out.z+=dz
 }
 if(!door){
   const x=(b.l+b.r)*.5,z=(b.t+b.b)*.5
   for(let d=1;d<200&&!door;d++)for(let j=0;j<16&&!door;j++){
     const a=j*PI/8
     consider(x+sin(a)*d,z+cos(a)*d,a,1)
   }
 }
 return door
}
for(const [key,b] of blocks.entries()){
 b.key=key
 if(enclosed(b))b.entry=entrance(b)
}
export const houses=blocks.filter(enclosed)
// Two source relations each cover two detached buildings. Disambiguate
// the eastern part independently of the order in the catalogue.
const houseIds=new Set()
for(const b of [...houses].sort((a,b)=>a.l-b.l)){
 b.visitId=houseIds.has(b.id)?-b.id:b.id
 houseIds.add(b.id)
}
// Build the street layout only after the opening frame, or on first use.
let streetPlan,planning
function beginStreets(){
 const custom=new Set([hotel.id,hospital.id,reception.id,cafe.id,riverPort.id])
 const approaches=new Map()
 for(const q of places)for(let j=0;j<=6;j+=2){
   const x=q.x+j*sin(q.yaw),z=q.z-j*cos(q.yaw)
   indexBounds(approaches,[x,z],x-2.2,z-2.2,x+2.2,z+2.2,16)
 }
 function free(x,z){
   if((Math.abs(x-60)<=95&&Math.abs(z+30)<=95&&Math.hypot(x-60,z+30)<=95)||inPark(x,z)||reserved(x,z))return false
   const nearby=approaches.get(tile(x,z,16))
   if(nearby)for(const [u,v] of nearby)if(Math.hypot(u-x,v-z)<2.2)return false
   return true
 }
 return layout({houses:houses.filter(b=>!custom.has(b.id)),roads,free})
}
// A visit during background preparation finishes the same deterministic job.
// Only the complete plan can participate in collision or route queries.
function streets(until=Infinity){
 if(streetPlan)return streetPlan
 planning??=beginStreets()
 do{
   const step=planning.next()
   if(step.done){
     planning=null
     streetPlan=step.value
     return streetPlan
   }
 }while(until===Infinity||performance.now()<until)
}
// Indoor views also need the surrounding streets through their windows.
export function* prepareStreets(){
 while(!streets(performance.now()+20))yield
}
export function warmStreets(){
 if(streetPlan||!globalThis.requestIdleCallback)return
 function prepare(deadline){
   if(streetPlan)return
   const budget=Math.min(2,deadline.timeRemaining()-1)
   if(budget>0&&streets(performance.now()+budget))return
   requestAnimationFrame(()=>requestIdleCallback(prepare))
 }
 requestIdleCallback(prepare)
}
// Keep one stable view for houses, routes and builds across all eras.
export const life={
 get items(){return streets().items},
 get near(){return streets().near},
 get blocked(){return streets().blocked}
}
let tracks,trailPlan
// A synchronous visit may finish the same plan between loading slices.
function* prepareTrails(){
 while(!tracks){
   trailPlan??=beaten({items:life.items,houses,roads,free:(x,z)=>!cityBlocked(null,x,z)&&!inPark(x,z)&&Math.hypot(x-60,z+30)>42})
   const step=trailPlan.next()
   if(step.done){tracks=step.value;trailPlan=null}
   else yield
 }
 return tracks
}
export const trails=()=>tracks??finishPlan(prepareTrails())
// A doorway and its unobstructed approach may occupy different tiles.
// Expand their joint bounds by the interaction range, preserving house order
// so equal-distance ties behave exactly as in the full catalogue.
const entranceRange=3.55,entrances=new Map()
for(const b of houses){
 const {x,z,out}=b.entry
 indexBounds(entrances,b,Math.min(x,out.x)-entranceRange,Math.min(z,out.z)-entranceRange,
   Math.max(x,out.x)+entranceRange,Math.max(z,out.z)+entranceRange)
}
export function nearbyHouse(p){
 const candidates=entrances.get(tile(p.x,p.z))
 if(!candidates)return
 let best=entranceRange,at
 for(const b of candidates){
   const {x,z}=b.entry
   const d=Math.min(Math.hypot(x-p.x,z-p.z),Math.hypot(b.entry.out.x-p.x,b.entry.out.z-p.z)+.65)
   if(d<best){best=d;at=b}
 }
 return at
}
// Pieces of road by squares of 32 m, each entered wherever it comes closer than two metres.
const lanes=new Map(),MARGIN=2
for(const [w,p] of roads)for(let i=2;i<p.length;i+=2){
 const x=p[i-2],z=p[i-1],u=p[i]-x,v=p[i+1]-z,m=w/2+MARGIN,part=[x,z,u,v,u*u+v*v,w/2];if(!part[4])continue
 for(let a=Math.floor((Math.min(x,x+u)-m)/32);a<=Math.floor((Math.max(x,x+u)+m)/32);a++)for(let b=Math.floor((Math.min(z,z+v)-m)/32);b<=Math.floor((Math.max(z,z+v)+m)/32);b++){const k=a*65536+b;if(!lanes.has(k))lanes.set(k,[]);lanes.get(k).push(part)}
}
/** Whether a road comes closer to a point than r, at most two metres. */
function onRoad(x,z,r){
 const list=lanes.get(Math.floor(x/32)*65536+Math.floor(z/32));if(!list)return false
 for(const [X,Z,U,V,L,w] of list){const t=Math.max(0,Math.min(1,((x-X)*U+(z-Z)*V)/L)),dx=X+U*t-x,dz=Z+V*t-z;if(dx*dx+dz*dz<(w+r)*(w+r))return true}
 return false
}
// Balcony, shrub and path probes reach up to three metres outside an outline.
const housesAt=outlineLookup(houses,3)
const pavingAt=outlineLookup(paving.map(bounds),1)
export function citySurface(x,z){
 return onRoad(x,z,0)||pavingAt(x,z).some(a=>inside(a,x,z))||inPark(x,z)?'paving':'soil'
}
// Decorative kerbs and litter use a private random stream. They add no
// collision surfaces, so a quick start can build them after the first frame.
function* streetSurface(era,target){
 const late=era===2,n=target??new Batch({box:48000,pipe:4000,tube:2500})
 const mid=[hotel.x+cos(hotel.a)*34+sin(hotel.a)*128.88,hotel.z-sin(hotel.a)*34+cos(hotel.a)*128.88]
 yield* layPavement(n,{paving,fields:[[[[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([i,j])=>[mid[0]+cos(hotel.a)*i*38+sin(hotel.a)*j*67,mid[1]-sin(hotel.a)*i*38+cos(hotel.a)*j*67]),.022,.72,(x,z,r)=>[[0,0],[r,r],[-r,r],[r,-r],[-r,-r]].every(([i,j])=>!cityBlocked(null,x+i,z+j,era))&&!inPark(x,z)]],paved:(x,z)=>pavingAt(x,z).some(a=>x>a.l&&x<a.r&&z>a.t&&z<a.b&&inside(a,x,z)),free:(x,z,r)=>!cityBlocked(null,x,z,era)&&!inPark(x,z)&&!life.near(x,z,r)&&!onRoad(x,z,r)},late)
 if(!target)n.finishInstances()
 return n
}
/** Build the town in one go. */
export function buildCity(era){return finishPlan(cityInParts(era))}
function* buildConvoy(){
 const batch=new Batch()
 yield* furnishEvacuation(batch,yield* prepareEvacuation())
 return batch
}
/** The same in steps, so that the page can breathe in between. */
export function* cityInParts(era,withInhabitants=false,deferConvoy=false,deferPavement=false){
 // Write the dense city meshes at GPU precision from the first instance.
 // Both eras fit these initial capacities. Extra records grow automatically.
 const b=new Batch({box:71000,patch:40000,pipe:13000,pad:3000,tube:2000,sheet:1400,litter:4300})
 const B=b.box.bind(b),C=b.cyl.bind(b),S=b.sign.bind(b),L=b.link.bind(b),rnd=rng(182),late=era===2
 // Allow for the denser woodland of 2019 without growing the buffer on every visit.
 b.flora.reserve(late?230400:94208)
 const lamp=lit(0xf8d293,late?.02:1.4)
 const rusty=late?s(0xcc8357,22,.66,.45,.46):steel
 function plane(p,y,m){
  for(const [a,c,d] of triangulate(p)){
   b.shape('patch',a[0],y,a[1],1,1,1,m,[[c[0]-a[0],0,c[1]-a[1]],[0,1,0],[d[0]-a[0],0,d[1]-a[1]]])
  }
 }
 B(0,-.36,0,9800,.62,9800,lawn)
 for(const p of woods)plane(p,-.036,tint(lawn,.63))
 for(const p of fields)plane(p,-.014,tint(lawn,1.24))
 // The town stands little more than a metre above the backwater.
 const level=-1.1,earth=s(0x79936d,46,.95,.02,.158)
 yield
 for(const p of water){
  yield
  let l=Infinity,r=-Infinity;for(let i=0;i<p.length;i+=2){l=Math.min(l,p[i]);r=Math.max(r,p[i])}
  const small=r-l<60
  plane(p,level,lake)
  if(small)banks(b,p,[[0,-.03],[.12,-.09],[.16,level-.5]],concrete,{step:4,uneven:.02})
  else{
   banks(b,p,[[0,-.045],[1.1,-.32],[2.7,level+.12],[4.6,level-.42],[8.5,level-1.5]],earth,{step:4,uneven:.5})
   yield
   yield* reeds(b,p,{level,late,noise:drift,built:(x,z)=>housesAt(x,z).some(h=>x>h.l-1&&x<h.r+1&&z>h.t-1&&z<h.b+1),open:(x,z)=>Math.hypot(x-640,z+212)<46||Math.hypot(x-610,z+266)<18})
  }
 }
 // Paths and street furniture both depend on the same finished layout.
 // Complete it in slices before either asks for the synchronous result.
 yield* prepareStreets()
 yield
 b.land={level,water,frame:[-1500,-1500,3000,3000],trails:late?null:(yield* prepareTrails()).spots}
 for(const p of paving)plane(p,.021,pavers)
 plane(promenade,.061,s(0x878279,45,.753,.052))
 yield
 const verges=[],wild=rng(4711)
 let roadCount=0
 for(const [w,p] of roads){
  if(++roadCount%16===0)yield
  segments(p,(x,z,u,v,len,a)=>{
   const main=w>5,wide=w>3
   const mid=(x+u)/2,depth=(z+v)/2
   if(Math.abs(mid)>2300||Math.abs(depth)>2300)return
   B(mid,main?-.016:wide?-.033:-.045,depth,len+Math.min(w*.42,2.2),.104,w,main?asphalt:wide?concrete:tint(pavers,.79),rot(a))
   // Soil and turf lean against the edge of footpaths instead of leaving the slab side bare.
   if(!main&&len>1.5)for(const side of [-1,1])B(mid+sin(a)*side*(w/2+.03),-.068,depth+cos(a)*side*(w/2+.03),len,.1,.1,lawn,rot(a,PI/4))
   if(!main||len<3)return
   for(const side of [-1,1]){
    const dx=sin(a)*side,dz=cos(a)*side
    B(mid+dx*(w/2+.8),-.009,depth+dz*(w/2+.8),len,.2,1.59,pavers,rot(a))
    B(mid+dx*w/2,.04,depth+dz*w/2,len,.235,.215,concrete,rot(a))
    // Birches and willows push in from the kerb of the deserted roads.
    if(late&&w>6)for(let i=2+wild()*5;i<len-2;i+=1.6+wild()*7){
      const off=w/2+1.7*wild()-.75,X=x+cos(a)*i+dx*off,Z=z-sin(a)*i+dz*off,h=wild()
      if(Math.hypot(X-150,Z-120)<1100&&!inPark(X,Z)&&!cityBlocked(null,X,Z,era))b.tree(h<.62?'shrub':'young',X,0,Z,h<.62?.5+1.7*wild():1.8+3.4*wild(),{seed:i*31+x,autumn:.2+.7*wild(),full:.55+.4*wild()})
    }
    for(let i=7;i<len;i+=13.6)verges.push([x+cos(a)*i+dx*(w*.5+3.6),z-sin(a)*i+dz*(w*.5+3.6)])
   }
   for(let i=3;i<len;i+=8)B(x+cos(a)*i,.043,z-sin(a)*i,3.3,.009,.118,late?concrete:cream,rot(a))
   for(let i=5;i<len;i+=39){
    const X=x+cos(a)*i+sin(a)*(w/2+1.23),Z=z-sin(a)*i+cos(a)*(w/2+1.23)
    b.group(X,0,Z,rot(a),()=>{
     // Tapered steel masts with a pair of short raised arms.
     C(0,.55,0,.13,1.1,mast);C(0,1.13,0,.105,.06,mast);C(0,4.3,0,.088,8.6,mast,undefined,'pipe')
     for(const k of late&&i%3===0?[-1]:[-1,1]){
       L([0,8.5,0],[0,9.35,k*1.5],.066,rusty);L([0,9.35,k*1.5],[0,9.43,k*1.85],.066,rusty)
       b.shape('pad',0,9.45,k*2.1,.27,.17,.78,mast);b.shape('box',0,9.37,k*2.13,.19,.02,.5,lamp)
     }
    })
   }
  })
 }
 for(const p of rail)segments(p,(x,z,u,v,len,a)=>{
  if(Math.abs(x+u)>4700||Math.abs(z+v)>4800)return
  B((x+u)/2,.016,(z+v)/2,len,.137,3.3,concrete,rot(a))
  for(let j of [-.762,.762])B((x+u)/2+sin(a)*j,.136,(z+v)/2+cos(a)*j,len,.18,.117,steel,rot(a))
 })
 yield
 const banners={357266685:91,9198635:92,84141486:81,84141808:80,209878496:77,84141435:83,84141949:90,4122139:79,11578989:84,279251230:88,3864267:86,2815251:86}
 const paint=[0xd1c8b5,0xbebcb2,0xb2a79a,0xd4d0c0,0xbbaf99,0xaaa093]
 let building=0
 for(const {id,type,n,p,l,r,t,b:bottom,entry} of blocks){
   if(++building%24===0)yield
   if(id===hotel.id||id===palace.id||id===hospital.id||id===reception.id||id===cafe.id||id===riverPort.id||id===cinema.id||id===musicSchool.id||id===firehouse.id||id===school.id||id===busStation.id||id===postOffice.id||id===departmentStore.id||id===jupiter.id||id===council.id||id===avanhard.id||id===yaniv.id)continue
   if([769145670,769145671,776372948,776615158].includes(id)||type==='grandstand')continue // custom park and stadium
   const E=n*3.05+.58
   const glass=[9198635,357266685,84141486,84141808,209878496,84141949,4122139].includes(id)
   const concretePanel=s(paint[id%paint.length],glass?20:19,.681,.093,.3)
   const open=type==='roof'||id===278811217
   const low=n<2&&!glass
   const accent=[cream,concrete,red,blue][id%4]
   const roof=open?4:E
   plane(p,roof,concrete)
   if(id===278811217)for(const [a,c,d] of triangulate(p)){
     b.shape('patch',a[0],roof-.36,a[1],1,1,1,concrete,[[d[0]-a[0],0,d[1]-a[1]],[0,-1,0],[c[0]-a[0],0,c[1]-a[1]]])
   }
   let longest=0,face=null
   segments(p,(x,z,u,v,len,a)=>{
     const X=(x+u)/2,Z=(z+v)/2,R=rot(a)
     if(open){if(len>2)B(x,roof/2,z,.34,roof,.34,concrete);B(X,roof-.2,Z,len+.07,.39,.17,concrete,R);return}
     const short=len<1.85||len<8&&n>4
     B(X,E/2-.03,Z,len+.078,E+.06,.152,short||low?concrete:concretePanel,R)
     if(len>4){
       B(X,E-.19,Z,len+.11,.43,.355,cream,R)
       B(X,.33,Z,len+.081,.706,.29,plinth,R)
       // A strip of asphalt keeps the rain away from the foot of the wall.
       if(n>1){const side=inside({l,r,t,b:bottom,p},X+.6*sin(a),Z+.6*cos(a))?-1:1;B(X+side*sin(a)*.62,-.03,Z+side*cos(a)*.62,len+1.2,.1,1.1,apron,R)}
     }
     if(len>longest){longest=len;face=[X,Z,a]}
     if(n>=4&&len>11&&!glass&&type!=='industrial'){
       const count=Math.max(1,Math.floor(len/13))
       const side=inside({l,r,t,b:bottom,p},X+.6*sin(a),Z+.6*cos(a))?-1:1
       for(let j=0;j<count;j++){
         const m=((j+.5)/count-.5)*len
         // No balcony in front of the house door.
         if(entry&&Math.abs((entry.x-X)*cos(a)-(entry.z-Z)*sin(a)-m)<2.8&&Math.abs((entry.x-X)*sin(a)+(entry.z-Z)*cos(a))<1.6)continue
         const A=X+m*cos(a)+side*sin(a)*.52,D=Z-m*sin(a)+side*cos(a)*.52
         B(A,E*.5,D,3.3,E-.44,1.166,concretePanel,R)
         for(let f=1;f<n;f++)B(A+side*sin(a)*.598,f*3.05+.587,D+side*cos(a)*.598,3.25,.922,.186,f%4===0?accent:cream,R)
       }
     }
   },true)
   if(face&&!open&&longest>4){
     const [X,Z,a]=face
     b.group(X,0,Z,rot(a),()=>{
       for(const side of [-1,1]){
         if(!entry)B(0,2.76,side*.78,3.25,.156,1.69,cream)
         if(banners[id]&&![9198635,357266685,84141486,84141808,84141949,209878496,11578989].includes(id))S(0,E+1.31,side*.12,Math.min(27,longest*.95),3.54,banners[id],rot(side<0?PI:0),late?.09:.39)
       }
       if(n>3)B(0,E+.98,0,3.78,1.96,3.36,concrete)
     })
   }
 }

 // Reserve the busiest meshes using rounded counts from each era.
 // These are allocation hints only. New details can grow past them.
 b.small=new Batch(late?{box:300000,pipe:70000,tube:41000,sheet:15000}:
   {box:345000,pipe:145000,globe:51000,pillow:49000,tube:37000,curtain:19000})
 b.small.flora=b.flora
 for(const bld of houses){
   if(++building%24===0)yield
   if(bld.id===hotel.id||bld.id===palace.id||bld.id===hospital.id||bld.id===reception.id||bld.id===cafe.id||bld.id===riverPort.id||bld.id===cinema.id||bld.id===musicSchool.id||bld.id===firehouse.id||bld.id===school.id||bld.id===busStation.id||bld.id===postOffice.id||bld.id===departmentStore.id||bld.id===jupiter.id||bld.id===council.id||bld.id===avanhard.id||bld.id===yaniv.id)continue
   const {x,z,a}=bld.entry
   const w=Math.min(1.65,Math.max(.74,Math.min(bld.r-bld.l,bld.b-bld.t)*.66))
   const gap=fronts.has(bld.id)?1.06:.39
   b.group(x,0,z,rot(a),()=>{
     const off=gap,frame=s(late?0x6d6a62:0x8b8f86,3,.6,.08,.7),pane=s(late?0x20262a:0x2c363a,9,.16,.35,.4)
     B(0,1.27,off,w+.22,2.54,.16,frame);B(0,2.76,.78,3.25,.156,1.69,cream)
     if(bld.n>2)B(0,-.026,off+2.9,2.6,.104,5.6,pavers)
     B(0,1.18,off+.096,w,2.32,.087,late?rusty:blue)
     for(let k of [-1,1]){
       B(k*w*.245,1.669,off+.156,w*.396,.764,.059,pane)
       B(k*.085,1.084,off+.24,.054,.38,.112,cream)
     }
     B(0,2.56,off+.177,w*.694,.236,.08,lamp)
     if(w>1.2&&bld.n>1){const n=b.small||b,box=n.box.bind(n),pin=(bld.key*7)%5,edge=tint(late?rusty:blue,.72),sheet=[0xe6e1d0,0xd8cda9,0xcfd8d6].map(c=>s(late?c-0x282828:c,3,.85)),g=off+.14
      n.group(x,0,z,rot(a),()=>{for(const k of [-1,1]){const u=k*w*.245
       for(const v of [.36,.78])box(u,v,g+.006,w*.36,.34,.014,tint(late?rusty:blue,.88));box(u,.13,g+.012,w*.46,.2,.012,frame)
       for(const q of [-.5,.5])box(u,1.669+q*.8,g+.05,w*.42,.045,.03,edge);for(const q of [-.5,0,.5])box(u+q*w*.4,1.669,g+.05,.035,.8,.03,edge);if((bld.key+k)%3===0)box(u,1.5,g+.048,w*.39,.42,.006,s(0xb8ad92,28,.9,0,.6))
       for(const y of [.5,1.9])n.cyl(k*(w*.49),y,g+.02,.018,.15,steel)}
      box(0,1.18,g+.016,.022,2.2,.014,edge)
      // Notices of the house committee, some half torn off.
      for(let i=0;i<2+pin;i++){const u=(i%2?1:-1)*(.3+.13*((i*3+pin)%3)),y=1.06+.09*((i*5+bld.key)%4);if(late&&i%2)continue;box(u,y,g+.018+i*.0008,.15+.03*(i%2),.2,.002,sheet[i%3],rot(0,0,.05*((i*7+pin)%3-1)));for(let j=0;j<4;j++)box(u,y+.055-j*.032,g+.0205+i*.0008,.1,.008,.001,black)}
      box(w/2+.055,1.5,off+.1,.095,.3,.035,cream);for(let i=0;i<10;i++)n.cyl(w/2+.036+(i%2)*.038,1.61-(i>>1)*.052,off+.12,.009,.012,black,rot(0,H))
      if(!late){box(0,.034,off+.72,w*.8,.018,.5,s(0x3f3a33,28,.97,0,.8));for(let i=0;i<9;i++)box(0,.045,off+.52+i*.05,w*.78,.006,.012,black)}
      n.shape('globe',w/2+.42,2.35,off-.1,.17,.2,.17,lamp);n.cyl(w/2+.42,2.47,off-.12,.06,.05,steel)})}
     S(0,2.56,off+.223,w*.662,.215,95,undefined,late?.18:.45)
   })
 }

 // Palace, hotel, cinema. The facade axes are taken from the individual outlines.
 function frontage(x,z,angle,w,h,sign,glass,letterHeight){
  b.group(x,0,z,rot(angle),()=>{
   const housing=sign===84
   B(0,h*.49,0,w,h*.98,.36,housing?s(0xd3c8ae,19,.66,.111,.218):s(0x73929a,20,.38,.32,.163))
   if(sign===84||sign===101)B(0,-.038,22,6.1,.193,42,pavers)
   B(0,h+.07,.22,w+.75,.5,1.17,cream)
   B(0,3.02,1.27,w+.55,.36,3.24,cream)
   for(let j=0;j<=w;j+=3.12){
    B(j-w/2,h/2,.364,.234,h,.476,cream)
    B(j-w/2,1.46,2.44,.239,2.91,.238,cream)
   }
   for(let k of [-1,1]){
    B(k*w*.33,h*.5,.51,w*.115,h,.32,glass)
    for(let i=0;i<h;i+=1.1)B(k*w*.33,i,.715,w*.115,.044,.04,steel)
   }
   for(let i=0;i<6;i++)B(0,.035+i*.086,4.12-i*.51,w*.815,.098,.635,concrete)
   for(let j=-2;j<=2;j++)B(j*1.63,1.531,.39,1.54,2.41,.23,steel)
   for(let j=-4;j<=4;j++)B(j*w*.089,h+.858,0,.048,1.73,.048,black)
   S(0,h+letterHeight*.32,.162,w*.79,letterHeight,sign,undefined,late?.096:.42)
  })
 }
 yield 0.12
 palaceExterior(b,late)
 hotelExterior(b,late)
 hospitalExterior(b,late)
 cafeExterior(b,late)
 yield
 cinemaExterior(b,late)
 firehouseExterior(b,late)
 schoolExterior(b,late)
 commerceExterior(b,late)
 yield
 civicExterior(b,late)
 yanivExterior(b,late)
 skylineExterior(b,late,{houses,inside,segments})
 yield
 districtsExterior(b,late)
 mosaicsExterior(b,late,{houses,inside,segments})
 yield
 healthDormExterior(b,late)
 civicSchoolsExterior(b,late)
 if(!late)fairground(b.small)
 yield 0.24
 const items=life.items
 for(let i=0;i<items.length;i+=128){
   furnishStreets(b.small,{items:items.slice(i,i+128)},late)
   yield
 }
 yield
 palaceWalls(b,b.small,late)
 yield 0.36
 yield* dressTown(b.small,{houses,housesAt,roads,segments,inside,blocked:(x,z)=>cityBlocked(null,x,z,era),paved:(x,z)=>pavingAt(x,z).some(a=>x>a.l-1&&x<a.r+1&&z>a.t-1&&z<a.b+1&&inside(a,x,z))||inPark(x,z),glass:[9198635,357266685,84141486,84141808,209878496,84141949,4122139],fronts,special:[hotel.id,palace.id,hospital.id,reception.id,cafe.id,riverPort.id,cinema.id,musicSchool.id,firehouse.id,school.id,busStation.id,postOffice.id,departmentStore.id,jupiter.id,council.id,avanhard.id,yaniv.id,769145670,769145671,776372948,776615158]},late)
 square(b,late)
 yield 0.48
 if(deferPavement)b.pavement=streetSurface(era)
 else yield* streetSurface(era,b.small)
 yield
 b.group(713.11,0,548.55,rot(-.981),()=>{
   B(0,-.06,20,72,.226,41,asphalt)
   B(0,.077,4,41,.189,7.65,pavers)
   for(let i=-3;i<=3;i++){
     const x=i*7.43
     B(x,.079,15.98,2.33,.226,12.16,concrete)
     C(x,1.77,10.39,.069,3.34,steel)
     B(x,3.13,10.39,.91,.88,.08,blue)
     S(x,3.13,10.46,.82,.81,68+i,undefined,.26)
     B(x+2.85,.063,16,.078,.015,15,cream)
   }
   // Period coaches are illustrative street furniture.
   if(!late)for(const [x,z,trim] of coaches){
    b.group(x,.06,z,rot(),()=>{
      const pane=s(0x263f44,9,.188,.39,.34)
      B(0,1.022,0,2.49,1.05,10.54,cream)
      B(0,1.19,0,2.516,.24,10.56,trim)
      B(0,2.146,0,2.413,1.187,10.41,pane)
      B(0,2.872,0,2.5,.311,10.49,cream)
      B(0,3.074,0,2.192,.146,10.11,cream)
      for(const k of [-1,1]){
        for(let j=-4;j<=4;j++)B(1.215*k,2.146,j*1.281,.072,1.23,.081,cream)
        for(const j of [-3.22,3.22]){
         C(1.153*k,.509,j,.523,.348,black,rot(0,0,H))
         C(1.333*k,.509,j,.27,.064,steel,rot(0,0,H))
        }
        B(0,.577,k*5.327,2.55,.146,.144,steel)
        B(0,2.146,k*5.231,.067,1.28,.067,cream)
        for(const j of [-1,1]){
          C(j*.931,.917,k*5.316,.139,.109,steel,rot(0,H))
          C(j*.931,.917,k*5.379,.116,.031,k<0?red:cream,rot(0,H))
          B(j*1.272,1.974,5.27,.245,.419,.167,steel)
        }
        for(let i=0;i<5;i++)B(0,.81+i*.07,k*5.293,1.39,.037,.051,black)
      }
      S(0,2.579,5.227,1.34,.312,102,undefined,.52)
    })
   }
 })
 frontage(-479.4,-82.73,-.944,34.3,12.08,80,blue,4.33)
 yield
 amusementPark(b,late)
 function ticketBooth(x,z,angle,scale){
  const frame=rot(angle).map(v=>[v[0]*scale,v[1],v[2]*scale])
  b.group(x,0,z,frame,()=>{
   const enamel=s(0x327985,43,.534,.21),glass=s(0x2e4447,9,.24,.47,.45)
   B(0,.556,0,1.834,1.115,2.11,enamel)
   B(0,1.625,0,1.811,1.12,2.061,glass)
   B(0,2.48,0,2.37,.577,2.55,cream)
   B(0,2.81,0,2.51,.105,2.69,enamel)
   B(0,1.08,1.16,2.01,.072,.449,steel)
   B(0,.11,0,2.02,.188,2.27,concrete)
   S(0,2.48,1.284,1.91,.506,93,undefined,late?0:.46)
   S(-.51,1.69,1.052,.557,.416,94)
   for(const j of [-1,0,1]){
    B(j*.89,1.61,1.049,.061,1.121,.061,enamel)
    for(const k of [-1,1])B(k*.915,1.59,j*1.031,.057,1.212,.069,enamel)
   }
   for(let j=-8;j<=8;j++)B(j*.107,.59,1.062,.013,.92,.022,steel)
  })
 }
 ticketBooth(-8.69,-260.81,.572,1)
 ticketBooth(-65.55,-192.86,.51,.605)
 yield
 b.group(-79,0,-498,rot(.072),()=>{
  for(let i=0;i<6;i++){
   b.shape('rim',0,.051+i*.006,0,144+i*2.72,.066,74+i*2.28,late?concrete:red)
  }
  for(let j=0;j<13;j++){
   B(0,.22+j*.391,-37.9-j*.788,118,.459,.866,concrete)
   for(let i=-4;i<=4;i++){
    B(i*13,.494+j*.391,-37.94-j*.788,11.73,.119,.423,late?wood:j%2?red:cream)
    if(!late)B(i*13,.664+j*.391,-38.14-j*.788,11.73,.39,.053,red)
   }
  }
  B(0,4.78,-50,35,9.56,6.14,concrete)
  B(0,7.247,-46.85,33.5,2.77,.327,s(0x6993a5,20,.32,.21,.4))
  B(0,9.78,-46.37,37,.52,10.21,cream)
  for(let j of [-56,-28,28,56]){
   for(const k of [-1,1])C(j+k*.47,9,-51,.097,18,rusty)
   B(j,16,-51,3.63,3.66,.411,rusty)
   for(let a=-1;a<=1;a++)for(let d=-1;d<=1;d++)
     C(j+a*1.11,16+d*1.11,-50.69,.477,.31,late?rusty:cream,rot(0,H))
  }
  for(let k of [-1,1]){
   B(50*k,.093,0,.13,.043,63,cream)
   for(let j of [-1,1]){
    B(50*k,1.25,3.69*j,.11,2.5,.11,cream)
    // Rear goal net support frame.
    B(51.15*k,1.2,3.69*j,.06,2.4,.06,late?rusty:cream)
    B(50.6*k,2.42,3.69*j,1.2,.06,.06,late?rusty:cream)
    if(!late){
     C(49.5*k,.75,31*j,.035,1.5,cream)
     B(49.5*k+.18,1.38,31*j,.36,.24,.03,red)
    }
   }
   B(50*k,2.48,0,.12,.12,7.5,cream)
   B(51.15*k,2.42,0,.06,.06,7.45,late?rusty:cream)
  }
  if(late){
   const stadRng=rng(19862019),ca=cos(.072),sa=sin(.072)
   let planted=0
   for(let i=0;i<160&&planted<52;i++){
    const u=(stadRng()-.5)*112,v=(stadRng()-.5)*58
    if(Math.hypot(u+26,v+6)<8.5||v<-34)continue
    const wx=-79+ca*u+sa*v,wz=-498-sa*u+ca*v
    if(cityBlocked(null,wx,wz,era))continue
    const p=stadRng(),kind=p<.36?'birch':p<.58?'young':p<.74?'pine':p<.88?'poplar':'shrub'
    const h=kind==='shrub'?1.6+stadRng()*1.8:3.5+stadRng()*11.0
    b.tree(kind,u,0,v,h,{seed:i*37+19,autumn:.25+.6*stadRng(),full:.75+.2*stadRng()})
    planted++
   }
  }
  B(0,.093,0,.114,.044,63,cream)
  for(let j of [-1,1])B(0,.093,j*31.5,100,.044,.133,cream)
  b.shape('rim',0,.094,0,18,.029,18,cream)
  S(0,10.71,-42,21,3.46,82,undefined,.26)
 })
 yield
 b.group(1461,0,1951,rot(-.33),()=>{
   // Modernist ПРИПЯТЬ 1970 city entrance stele (kept strictly within |u|<7.72, |v|<0.85).
   B(0,.32,0,14.8,.64,1.38,concrete)
   // Left tapered vertical concrete pylon with stylized atom/torch fins.
   for(let t=0;t<4;t++){
    const w=1.35-t*.2,h=1.82
    B(-5.6,.64+t*h+h/2,0,w,h,1.15-t*.14,cream)
   }
   for(const a of [0,PI/3,-PI/3])B(-5.6,7.15,0,1.65,.12,.12,late?rusty:yellow,rot(0,a,.45))
   // Horizontal white wing wall carrying ПРИПЯТЬ and 1970 on both faces.
   B(.8,1.72,0,12.2,2.35,.52,cream)
   for(const j of [-1,1]){
    S(.4,2.02,j*.28,10.2,1.18,89,rot(j===1?0:PI),late?.14:.34)
    for(const [k,sg] of [65,73,71,64].entries()){
     S(j*(3.7+k*.58),1.05,j*.28,.48,.52,sg,rot(j===1?0:PI),late?.14:.36)
    }
    B(1.1,.68,j*.56,10.4,.14,.28,late?concrete:red)
   }
 })
 // Benches, planters, pavement and street lighting at the civic square.
 b.group(78,0,-16,rot(.599),()=>{

  for(let k of [-1,1])for(let i=0;i<7;i++){
    const x=-51+16*i,z=k*28
    B(x,.246,z,5.5,.41,1.42,cream);B(x,.49,z,5.18,.18,1.13,lawn)
    for(let j of [-1,1])B(x+j*1.05,.28,z-k*2.2,.164,.57,.486,black)
    for(let j of [0,1,2])B(x,.599,z-k*(1.996+j*.202),3.16,.112,.18,wood)
    B(x,.924,z-k*1.92,3.16,.386,.091,wood)

   }
 })
 const scatter=rng(1772)
 function tuft(x,y,z,h){
   const a=scatter()*TAU
   for(let j=0;j<3;j++)S(x,y+h*.47,z,h*(1.43+.63*scatter()),h,96+Math.floor(scatter()*4),rot(a+j*PI/3,.3*scatter()-.15))
 }
 yield 0.6
 yield* plantCity(b,late,{blocks,water,woods,paving,roads,verges,places,keep:(x,z)=>{
   if(inPark(x,z))return true
   const [px,pz]=toPalace(x,z)
   if(px> -27&&px<48&&pz>33&&pz<94)return true
   const [u,v]=local(x-hotel.x,z-hotel.z,hotel.a)
   if(u>-18&&u<28&&v>6&&v<112)return true
   if(cityBlocked(null,x,z,era)||life.near(x,z,1.6))return true
   if(x>638&&x<692&&z>-118&&z<-56)return true
   if(x>570&&x<660&&z>-272&&z<-208)return true
   if(inCinemaArea(x,z)&&Math.hypot(x-405.5,z+234)<22)return true
   if(late)return false
   return cityGround(x,z)>0||x> -168&&x<14&&z> -561&&z< -438||x> -503&&x< -473&&z> -94&&z< -61||
     x>645&&x<690&&z> -87&&z< -71||x> -126&&x<198&&z> -327&&z<92
 }})
 // Secondary growth follows the edges and cracks of the deserted square.
 if(late){
  for(let i=0;i<256;i++){
   const x=scatter()*201-54,z=scatter()*286-244,h=scatter()**2*1.42+.146
   if(inPark(x,z))continue
   if(h>.7&&!cityBlocked(null,x,z,era))b.tree('shrub',x,0,z,.6+h,{seed:i,autumn:.4,full:.8})
  }
 }
 // The 25th and 27th share a city. Keep the factory independent of the
 // city batch so the GPU cache need not retain its source geometry.
 if(era===0&&deferConvoy)b.buildConvoy=buildConvoy
 // A direct evacuation start needs the whole convoy before the first
 // frame. Keep its existing checkpoints available to the loading loop.
 else if(!late)b.convoy=yield* buildConvoy()
 b.finishInstances()
 b.small.finishInstances()
 if(withInhabitants&&!late){
   yield .7
   yield* planInhabitants()
 }
 return {batch:b,barriers:{blocked:(p,x,z)=>cityBlocked(p,x,z,era),lanterns:late?[]:lanterns(b.sets)}}
}
