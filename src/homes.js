import {radiator,stackingChair} from './furniture.js'
import {art} from './murals.js'
import {palace,palaceView} from './energetik.js'
import {palaceExterior} from './palace-exterior.js'
import {palaceRoom,monumentalStair,curtainWall} from './palace-rooms.js'
import {hotelRoom,cotton} from './hotel-rooms.js'
import {hotel,rooftop,square} from './polissya.js'
import {hospital,reception,hospitalExterior} from './hospital.js'
import {hospitalRoom} from './hospital-rooms.js'
import {cafe,riverPort,cafeExterior} from './cafe.js'
import {cafeRoom} from './cafe-rooms.js'
import {cinema,musicSchool,cinemaExterior} from './cinema.js'
import {cinemaRoom} from './cinema-rooms.js'
import {firehouse,firehouseExterior,firehouseRoom} from './firehouse.js'
import {school,schoolExterior,schoolRoom} from './school.js'
import {busStation,postOffice,departmentStore,commerceExterior} from './commerce.js'
import {commerceRoom} from './commerce-rooms.js'
import {jupiter,council,avanhard,civicExterior,civicRoom} from './civic.js'
import {yaniv,yanivExterior,yanivRoom} from './yaniv.js'
import {boathouseRoom} from './skyline.js'
import {districtsRoom} from './districts.js'
import {mosaicsRoom} from './mosaics.js'
import {healthDormRoom} from './health-dorm.js'
import {civicSchoolsRoom} from './civic-schools.js'
import {schoolsIndustryRoom} from './schools-industry.js'
import {towersGaragesRoom} from './towers-garages.js'
import {stadiumShopsRoom} from './stadium-shops.js'
import {bakeryServicesRoom} from './bakery-services.js'
import {laundryLeninaRoom} from './laundry-lenina.js'
import {cafesWarehousesRoom} from './cafes-warehouses.js'
import {artsPressRoom} from './arts-press.js'
import {civicShopsRoom} from './civic-shops.js'
import {workshopsRetailRoom} from './workshops-retail.js'
import {industryPublicRoom} from './industry-public.js'
import {everydayServicesRoom} from './everyday-services.js'
import {civicAnnexesRoom} from './civic-annexes.js'
import {commerceSportRoom} from './commerce-sport.js'
import {passagesPlantsRoom} from './passages-plants.js'
import {milestoneCivicRoom} from './milestone-civic.js'
import {civicCourtsRoom} from './civic-courts.js'
import {Batch,surface as s,lit,tint} from './geometry.js'
import {sin,cos,PI,rot,rng,norm,clamp} from './math.js'
import {blocks,segments,cityBlocked,life} from './prypjat.js'
import {furnishStreets} from './streetlife.js'
import {tile as cellKey,indexBounds} from './spatial.js'
import {districtRoads} from './district-roads.js'
import {study,roomType,roomAt,visitHome} from './town-plans.js'
import {bathhouse,learnerPool,showers} from './azure.js'
import {furnish,auditorium} from './town-objects.js'

const H=PI/2
const iron=s(0x474748,2,.48,.54,.34),brass=s(0xc0975c,2,.34,.66,.5),black=s(0x252626,9,.46,.29,.31)
const wood=s(0x70412b,27,.48,.13,.22),oak=s(0x995e38,27,.36,.16,.31),stone=s(0xa9a9a4,0,.61,.05,.3)
const blistered=s(0xa49c88,4,.7,.12,.6)
const veil=s(0xe6e0cd,28,.85,.01,.5)
const enamel=s(0xe5dec6,3,.54,.14,.48),paper=s(0xdfd7bb,3,.7,.09,.65)
const rug=s(0xcdb28b,26,.37,.14,.237),tile=s(0xbab599,8,.386,.08,.191)
const cold=s(0x7ea3a5,17,.346,.117,.26)
const inBox=(x,z,[l,t,r,b],m)=>x>Math.min(l,r)-m&&x<Math.max(l,r)+m&&z>Math.min(t,b)-m&&z<Math.max(t,b)+m
// The floor geometry is fixed for the lifetime of a barriers object. Build
// cells only when walking or landing, and read door angles live on every probe.
const indoorCells=new WeakMap(),cellSize=4,emptyCell=[]
function collisionCells(data){
 const grid=new Map()
 function add(box,pad,low=false){
   const [l,t,r,b]=box
   indexBounds(grid,{box,pad,low},Math.min(l,r)-pad,Math.min(t,b)-pad,Math.max(l,r)+pad,Math.max(t,b)+pad,cellSize)
 }
 for(const wall of data.walls)add(wall,.217)
 for(const item of data.obstacles)add(item,.146,!!item[4])
 for(const [i,d] of data.plan.doors.entries()){
   if(d.free)continue
   const w=d.a?.17:d.half,h=d.a?d.half:.17
   indexBounds(grid,{i,d,w,h},d.x-w,d.z-h,d.x+w,d.z+h,cellSize)
 }
 indoorCells.set(data,grid)
 return grid
}
export function homeBlocked(data,x,z,open,p){
 const grid=indoorCells.get(data)||collisionCells(data)
 for(const hit of grid.get(cellKey(x,z,cellSize))||emptyCell){
   if(hit.d){
     if(Math.abs(open[hit.i]||0)<.81&&Math.abs(x-hit.d.x)<hit.w&&Math.abs(z-hit.d.z)<hit.h)return true
   }else if(inBox(x,z,hit.box,hit.pad)){
     if(hit.low&&p&&((p.hop||0)>=.35||!p.landing&&inBox(p.x,p.z,hit.box,hit.pad)))continue
     return true
   }
 }
 const u=data.plan.stairs
 if(u&&x>u.l&&x<u.r&&Math.abs(z-u.z)<u.d*.5+.01&&p&&!p.flight){
   if(p.x<=u.l&&p.floor+1>=data.plan.b.n||p.x>=u.r&&!p.floor)return true
 }
 return false
}
export function homeHeight(p){
 if(p.flight){
   const {h,stairs:t}=study(blocks[p.house],p.floor)
   return h*(clamp((p.x-t.l)/t.w,0,1)-(p.flight<0?1:0))
 }
 const m=study(blocks[p.house],p.floor),c=roomAt(m,p)
 if(c&&c.k==='pool'){
   const inBasin=Math.abs(p.x-c.x)<12.5&&Math.abs(p.z-c.z)<6.25
   if(p.floor>0&&p.z<c.z+c.d/2-2.56)return -p.floor*m.h+(inBasin?-1.2:0)
   if(!p.floor&&inBasin)return -1.2
 }
 if(c&&c.k==='cinema'&&p.floor>0&&p.x>c.l+1.7&&p.x<c.r-1.7&&p.z>c.t+1.7&&p.z<c.b-1.7)return -p.floor*m.h
 return 0
}
// The upper run and lower run share a shaft. Rebase the camera only as
// it reaches the far landing. Reversing part way leaves the floor unchanged.
export function crossFlight(p,oldX){
 const {stairs:t,b}=study(blocks[p.house],p.floor)
 if(!t)return false
 if(!p.flight&&Math.abs(p.z-t.z)<t.d*.5+.01&&p.x>t.l&&p.x<t.r){
  if(oldX<=t.l&&p.floor<b.n-1)p.flight=1
  if(oldX>=t.r&&p.floor>0)p.flight=-1
 }
 if(!p.flight||p.x>t.l&&p.x<t.r)return false
 const delta=p.flight>0&&p.x>=t.r?1:p.flight<0&&p.x<=t.l?-1:0
 p.floor+=delta;p.y=0;p.flight=0
 return !!delta
}
export function receiverInView(p,receivers){
 for(const item of receivers){
   const {room:r,position:[x,y,z],normal:n}=item
   if(p.x<r.l||p.z<r.t||p.x>r.r||p.z>r.b)continue
   const dx=x-p.x,dz=z-p.z,dy=y-1.56,d=Math.hypot(dx,dy,dz)
   if(d>2.62||dx*n[0]+dz*n[2]>-.07)continue
   const dot=(dx*sin(p.yaw)-dz*cos(p.yaw))*cos(p.pitch)+dy*sin(p.pitch)
   if(dot>.854*d)return item
 }
}
// Door positions are shared by every era of a plan. Keep their original
// indices and order for the animation state and equal-distance ties.
const doorCells=new WeakMap(),reach=1.98
function indexDoors(m){
 const grid=new Map()
 for(const [i,q] of m.doors.entries()){
   if(!q.free)indexBounds(grid,i,q.x-reach,q.z-reach,q.x+reach,q.z+reach,cellSize)
 }
 doorCells.set(m,grid)
 return grid
}
export function homeDoor(p){
 const m=study(blocks[p.house],p.floor)
 const grid=doorCells.get(m)||indexDoors(m)
 const candidates=grid.get(cellKey(p.x,p.z,cellSize))
 if(!candidates)return -1
 const sx=sin(p.yaw),cz=cos(p.yaw)
 let d=reach,index=-1
 for(const i of candidates){
   const q=m.doors[i],dx=q.x-p.x,dz=q.z-p.z
   if(Math.abs(dx)>=d||Math.abs(dz)>=d)continue
   const D=Math.hypot(dx,dz)
   if(D<d&&dx*sx-dz*cz>(m.b.id===hotel.id?D*.27:-.08)){d=D;index=i}
 }
 return index
}
export function homeAction(p){
 const m=study(blocks[p.house],p.floor),{gate:g,stairs:t,axis:c}=m
 if(p.flight)return ''
 if(!p.floor&&Math.hypot(p.x-g.x,p.z-g.z)<1.95&&((g.x-p.x)*sin(p.yaw)-(g.z-p.z)*cos(p.yaw)>0||Math.min(c.w,c.d)<2))return 'street'
 if(m.b.n>1&&(t?Math.abs(p.z-t.z)<1.68&&Math.abs(p.x-t.x)<t.w/2+1.56:roomAt(m,p)===c)){
   return homeDoor(p)>=0?'':'storeys'
 }
 return ''
}
export function homeLeaves(m,open,era,include){
 const b=new Batch()
 for(const [i,e] of m.doors.entries()){
  if(e.free||include&&!include(i))continue
  b.group(e.x,0,e.z,rot(e.a),()=>{
   const w=e.half*2-.03
   b.group(-w*.5,0,0,rot((open[i]||0)*H),()=>{
    b.box(w/2,1.046,0,w,2.092,.057,era===2?stone:oak)
    for(const k of [-1,1]){
     for(const y of [.56,1.55]){
      b.box(w/2,y,k*.034,w-.184,.775,.025,wood)
      b.box(w/2,y,k*.048,w-.244,.71,.02,era===2?stone:oak)
     }
     b.box(w-.096,1.048,k*.055,.066,.199,.038,iron)
     b.box(w-.15,1.065,k*.102,.177,.036,.078,brass)
    }
   })
  })
 }
 return b
}
// What stands around a house is the same for all of its storeys: the last few answers are kept.
const sights=new Map()
function sight(m,late){
 const key=m.b.id+(late?'l':'')+m.E.x;if(sights.has(key))return sights.get(key)
 const R=rng(m.b.id+5),{x,z}=m.E,shrubs=[],trees=[]
 const items=life.items.filter(o=>{const u=o.x-x,v=o.z-z;return Math.abs(u)<150&&Math.abs(v)<150&&Math.hypot(u,v)<(o.kind==='car'?150:75)&&!(o.x>m.b.l-1&&o.x<m.b.r+1&&o.z>m.b.t-1&&o.z<m.b.b+1)})
 const {near,visible}=districtRoads(x,z)
 function onRoad(X,Z){
   for(const part of near){
     const {x:a,z:c,dx:u,dz:v,width}=part,q=width/2+1.6
     if(X<part.l-q||X>part.r+q||Z<part.t-q||Z>part.b+q)continue
     const t=Math.max(0,Math.min(1,((X-a)*u+(Z-c)*v)/(u*u+v*v||1)))
     if(Math.hypot(X-a-t*u,Z-c-t*v)<q)return true
   }
   return false
 }
 for(let j=0;j<700&&shrubs.length<90;j++){
   const X=x+(R()-.5)*170,Z=z+(R()-.5)*170
   if(X>m.b.l-3&&X<m.b.r+3&&Z>m.b.t-3&&Z<m.b.b+3||onRoad(X,Z)||cityBlocked(null,X,Z,late?2:0))continue
   shrubs.push([X,Z,R()])
 }
 const wide=late?1150:760
 for(let j=0;j<wide;j++){
  const close=j<(late?710:320),ring=j>wide-230,a0=R()*6.283,r0=ring?470+R()*70:135+R()*330,X=close?x+(R()-.5)*263:x+r0*sin(a0),Z=close?z+(R()-.5)*263:z+r0*cos(a0),h=ring?13+R()*9:4+R()*(late?16:7)
  if(X>m.b.l-4&&X<m.b.r+4&&Z>m.b.t-4&&Z<m.b.b+4||cityBlocked(null,X,Z,late?2:0))continue
  trees.push([X,Z,h,ring,j])
 }
 const seen={items,shrubs,trees,visible};if(sights.size>5)sights.delete(sights.keys().next().value);sights.set(key,seen);return seen
}
function district(b,m,f,late){
 const view=sight(m,late)
 const R=rng(m.b.id),{x,z,a}=m.E,Y=-.22-f*m.h
 const road=s(0x64615e,6,.69,.065,.156),lawn=s(0x788254,25,.93,.05,.163),panel=s(0xd3cbbc,19,.58,.15,.28)
 const B=b.box.bind(b)
 // Leave a cutout through the ground for the tiled basin below the deck.
 const holes=m.rooms.filter(c=>c.k==='pool'||c.k==='learner')
 let start=-550
 for(const c of holes.sort((a,b)=>a.z-b.z)){
   const [u,v]=c.k==='pool'?[12.7,6.4]:[3.84,2.44]
   const end=c.z-v
   B(0,Y-.34,(start+end)/2,1100,.65,end-start,lawn)
   for(const j of [-1,1])B(c.x+j*(u+280),Y-.34,c.z,560,.65,2*v,lawn)
   start=c.z+v
 }
 B(0,Y-.34,(start+550)/2,1100,.65,550-start,lawn)
 b.group(-x*cos(a)+z*sin(a),Y,-x*sin(a)-z*cos(a),rot(-a),()=>{
  for(const {mx,mz,length,width,angle} of view.visible){
   B(mx,-.044,mz,length,.16,width,width>3?road:stone,rot(angle))
  }
  if(m.b.id===hotel.id||m.b.id===palace.id){
    square(b,late,true)
    palaceExterior(b,late,m.b.id===palace.id)
  }
  if(m.b.id===hospital.id||m.b.id===reception.id){
    hospitalExterior(b,late,m.b.id,f)
  }
  if(m.b.id===cafe.id||m.b.id===riverPort.id){
    cafeExterior(b,late)
  }
  if(m.b.id===cinema.id||m.b.id===musicSchool.id){
    cinemaExterior(b,late)
  }
  if(m.b.id===firehouse.id){
    firehouseExterior(b,late)
  }
  if(m.b.id===school.id){
    schoolExterior(b,late)
  }
  if(m.b.id===busStation.id||m.b.id===postOffice.id||m.b.id===departmentStore.id){
    commerceExterior(b,late)
  }
  if(m.b.id===jupiter.id||m.b.id===council.id||m.b.id===avanhard.id){
    civicExterior(b,late)
  }
  if(m.b.id===yaniv.id){
    yanivExterior(b,late)
  }
  for(const other of blocks){
    if((m.b.id===hotel.id||m.b.id===palace.id)&&[205936235,776612520,palace.id].includes(other.id))continue
    if((m.b.id===hospital.id||m.b.id===reception.id)&&(other.id===hospital.id||other.id===reception.id))continue
    if((m.b.id===cafe.id||m.b.id===riverPort.id)&&(other.id===cafe.id||other.id===riverPort.id))continue
    if((m.b.id===cinema.id||m.b.id===musicSchool.id)&&(other.id===cinema.id||other.id===musicSchool.id))continue
    if(m.b.id===firehouse.id&&other.id===firehouse.id)continue
    if(m.b.id===school.id&&other.id===school.id)continue
    if([busStation.id,postOffice.id,departmentStore.id].includes(m.b.id)&&other.id===m.b.id)continue
    if([jupiter.id,council.id,avanhard.id,yaniv.id].includes(m.b.id)&&other.id===m.b.id)continue
    if(other===m.b||other.type==='roof'||Math.hypot((other.l+other.r)/2-x,(other.t+other.b)/2-z)>640)continue
    const h=other.n*3.05+.55,far=Math.hypot((other.l+other.r)/2-x,(other.t+other.b)/2-z)>300
    segments(other.p,(l,t,r,u,L,A)=>{
      B((l+r)/2,h/2,(t+u)/2,L+.055,h,.115,other.n===1&&L<5?stone:panel,rot(A))
      if(L>5&&!far)B((l+r)/2,h-.1,(t+u)/2,L,.34,.32,enamel,rot(A))
    },true)
    // Flat roofs, seen from the upper floors.
    if(f>1&&!far)for(let q=other.t+1.2;q<other.b;q+=2.4){const cuts=[];segments(other.p,(l,t,r,u)=>{if(t>q!==u>q)cuts.push(l+(q-t)/(u-t)*(r-l))},true);cuts.sort((a,b)=>a-b);for(let i=0;i+1<cuts.length;i+=2)B((cuts[i]+cuts[i+1])/2,h-.08,q,cuts[i+1]-cuts[i],.06,2.41,road)}
  }
  // Benches, prams, parked cars and lamps stand where they stand in the town itself.
  furnishStreets(b,{items:view.items},late)
  for(const [X,Z,q] of view.shrubs)for(let i=0;i<3;i++)b.tree('shrub',X+cos(q*40+i*2.1)*1.2,-.05,Z+sin(q*40+i*2.1)*.9,.9+(q*7+i*.37)%1*(late?1.8:.8),{seed:q*90+i,autumn:late?.4*((q*13+i)%1):0})
  // Beyond the gardens the crowns thin out, the forest closes the horizon.
  for(const [X,Z,h,ring,j] of view.trees){
    const pick=(j*.618)%1
    b.tree(ring?pick<.6?'pine':'birch':late?pick<.5?'birch':pick<.76?'poplar':pick<.9?'pine':'maple':h<6.4?'young':'poplar',X,-.05,Z,h,{seed:j,autumn:late?.1+.8*((j*.377)%1):0,full:.85})
  }
 })
}
export function buildHome(key,f,era){
 const m=study(blocks[key],f),{h,stairs:t,gate:g}=m
 const b=new Batch(),B=b.box.bind(b),S=b.sign.bind(b),C=b.cyl.bind(b),L=b.link.bind(b)
 const culture=m.b.id===palace.id,isHotel=m.b.id===hotel.id,onRoof=isHotel&&f===7
 const isHospital=m.b.id===hospital.id,isReception=m.b.id===reception.id,clinic=isHospital||isReception
 const late=era===2,R=rng(m.b.id+f*8731),walls=m.walls.map(w=>w.line),obstacles=[],lamps=[],receivers=[]
 lamps.windows=[]
 lamps.sun=norm([-.91*cos(m.E.a)+.414*sin(m.E.a),.335,-.91*sin(m.E.a)-.414*cos(m.E.a)])
 const lamp=lit(late?0x737064:0xffe2ad,late?.036:3.44)
 const stains=s(0x948674,7,.76,.03,.3),rag=s(0x8d8573,28,.95,0,.5)
 const ceiling=late?stains:s(0xd8d4c5,3,.71,.05,.16)
 const colour=[0x588782,0x70888a,0x648982,0x817f63,0x89977c][key%5]
 const finishes=[0xc5b592,0xb5bfad,0xd0b598,0xc4b49d,0xbebdb4]
 const panes=late?s(0x817c72,7,.62,.15,.4):enamel
 const spec={b,B,S,L,C,R,m,f,era,h,late,obstacles,lamp,receivers,lamps}
 const floors=new Map()
 for(const c of m.rooms){
   const k=roomType(m,c,f),domestic=['flat','bed','hotel','lounge','nursery','music','reading','office'].includes(k)
   const full=k==='pool'||k==='cinema',base=full?-f*h:0
   const high=culture&&['court','dance'].includes(k)
   const Y=k==='pool'?10.56:full?m.b.n*h-.18:high?2*h-.18:h-.18
   const gym=culture&&k==='court'
   const plaster=gym?s(0x9fbfc6,51,.42,.02):clinic?late?s(0xc3bfb0,51,.62,.02):s(0xdfded2,3,.64,.04,.22):culture?late?s(0xc9c4b2,51,.6,.02):s(0xdad3bd,39,.742,.061,.245):domestic?s(finishes[(c.i+f+key)%5],29,.73,.04,.4):late?s(0xc6bfa9,51,.6,.02):paper
   const paint=gym?plaster:clinic?k==='surgery'||k==='sluice'||k==='bath'?s(late?0x7b928c:0x9fc2ba,31,.32,.06,.3):s(late?0x6d847d:0x7ea59d,late?51:3,.46,.06,.3):culture?late?s(0x9fb0a4,51,.5,.02):s(0xb7c3b0,40,.55,.061,.28):domestic?plaster:s(colour,late?51:3,.5,.04,.34)
   const floor=gym?s(0xb08a55,52,.36,.02):clinic?late?s(0x7a7b73,23,.62,.08,.25):k==='surgery'||k==='sluice'||k==='bath'?s(0xaec2be,8,.32,.08,.24):s(0xb7beb6,8,.38,.06,.24):culture&&['stair','foyer','gallery','tickets','hall','aisle','plunge'].includes(k)?s(0xbfb7aa,40,.28,.07,.27):culture&&['dance','boxing','court'].includes(k)&&!late?rug:late&&domestic?s(0x8d7a62,26,.6,.05,.237):late&&k!=='pool'?s(0x77746a,23,.567,.09,.233):domestic||['gym','class','cinema'].includes(k)?rug:k==='pool'||k==='bath'?cold:['work','store'].includes(k)?stone:tile
   floors.set(c,{k,base,Y,domestic,plaster,paint,floor})
   const {l,r,t:top,b:bottom,x,z,w,d}=c
   function slab(y,mat,l,t,r,bottom){
     if(r-l>.01&&bottom-t>.01)B((l+r)/2,y-.09,(t+bottom)/2,r-l,.18,bottom-t,mat)
   }
   function around(y,mat,u){
    slab(y,mat,l,top,u.l,bottom);slab(y,mat,u.r,top,r,bottom)
    slab(y,mat,u.l,top,u.r,u.t);slab(y,mat,u.l,u.b,u.r,bottom)
   }
   const shaft=t&&t.room===c
   if(shaft&&f)around(0,floor,t)
   else if(k!=='pool'&&k!=='learner')slab(base,floor,l,top,r,bottom)
   if(onRoof){
     rooftop(b,late,obstacles)
     continue
   }
   if(shaft&&f<m.b.n-1)around(h,ceiling,t)
   else slab(base+Y+.18,ceiling,l,top,r,bottom)
   if(k==='pool'){
     lamps.sun=norm([-.39,.5,-.79])
     lamps.basin=[x,base-.16,z,1]
     lamps.windows.push({room:c,pos:[x,base+5.1,c.t,22]})
     continue
   }
   if(full&&f){
     const u={l:l+1.7,r:r-1.7,t:top+1.7,b:bottom-1.7}
     around(0,tile,u)
     obstacles.push([u.l,u.t,u.r,u.b,1])
     for(const j of [-1,1]){
      for(let y of [.46,1.01]){
       B(x,y,z+j*(d/2-1.7),w-3.4,.063,.063,iron)
       B(x+j*(w/2-1.7),y,z,.063,.063,d-3.4,iron)
      }
      for(let i=u.l;i<u.r;i+=1.42)B(i,.52,z+j*(d/2-1.7),.047,1.04,.047,iron)
      for(let i=u.t;i<u.b;i+=1.42)B(x+j*(w/2-1.7),.52,i,.047,1.04,.047,iron)
     }
   }
   if(culture&&['cinema','stand'].includes(k))continue
   const bare=culture&&['court','dance','stair'].includes(k)
   const nx=Math.min(18,Math.max(1,Math.round(w/(domestic?5.2:4.7)))),nz=Math.min(16,Math.max(1,Math.round(d/5.2)))
   if(!domestic&&!full&&!bare&&w*d>38&&!['learner','showers','bath'].includes(k)){
     // Downstand beams between the lamps, joints of the floor slabs, and an inlaid border on the floor.
     const joist=late?plaster:ceiling,dim=s(late?0x5d574a:0x8b8777,3,.8,.02,.5),strip=s(late?0x6b665a:0x98948a,40,.4,.05,.3),bars=(u,y,wide,high,mat,cut)=>{const open=shaft&&cut&&Math.abs(u-t.x)<t.w/2+.45
       for(const [p,q] of open?[[top,t.z-1.45],[t.z+1.45,bottom]]:[[top,bottom]])if(q-p>.3)B(u,y,(p+q)/2,wide,high,q-p,mat)}
     for(let i=1;i<nx;i++){bars(l+w*i/nx,base+Y-.12,.3,.24,joist,true);bars(l+w*i/nx,base+Y-.245,.31,.012,dim,true)}
     for(let q=1;q<d/1.5;q++){const v=top+q*1.5;for(const [p,e] of shaft&&Math.abs(v-t.z)<1.45?[[l,t.x-t.w/2-.4],[t.x+t.w/2+.4,r]]:[[l,r]])if(e-p>.3)B((p+e)/2,base+Y-.002,v,e-p,.008,.014,dim)}
     if(!late||k!=='store'){for(const j of [-1,1]){B(x,base+.002,z+j*(d/2-.42),w-.7,.006,.2,strip);B(x+j*(w/2-.42),base+.002,z,.2,.006,d-1.04,strip)}
      if(!['work','store','garden'].includes(k))for(let i=1;i<nx;i++)bars(l+w*i/nx,base+.001,.05,.006,strip,false)}
   }
   if(!bare)for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
     const u=l+w*(i+.5)/nx,v=top+d*(j+.5)/nz
     if(shaft&&Math.abs(u-t.x)<3)continue
     const y=base+Y
     if(!late)lamps.push([u,y-.31,v])
     if(domestic){
       C(u,y-.211,v,.018,.418,iron)
       C(u,y-.354,v,.256,.183,lamp)
       C(u,y-.26,v,.268,.026,brass)
       C(u,y-.446,v,.25,.006,lamp);b.shape('rim',u,y-.454,v,.53,.02,.53,brass)
     }else{
       B(u,y-.061,v,Math.min(w*.66,1.32),.103,.334,iron)
       for(let j of [-1,1])B(u,y-.136,v+j*.078,Math.min(w*.6,1.244),.061,.083,lamp)
     }
   }
   if(late&&k!=='learner'){
    const debris=rng(key*1986+c.i+f*45)
    const flake=s(0xa8a08d,3,.85,.02,.5),chip=s(0xa39a87,0,.92,0,1.3),n=Math.min(1100,w*d*15)
    // A smaller mesh for fragments under 6 cm across. Keep the same
    // random stream so the larger rubble and furnishings stay in place.
    // Keep enough instances per mesh for spatial culling on each floor.
    const variants=isHotel?1:isHospital?2:4
    const fragment=(size,index)=>(culture||isHotel||isHospital)&&size<.04?'grit0':'bit'+index%variants
    for(let i=0;i<n;i++){
      // Two thirds have slid off the walls and lie along them.
      let u=l+debris()*w,v=top+debris()*d
      if(i%3){const e=.08+1.1*debris()**2.2,side=i%4;if(side===0)u=l+Math.min(e,w/2);else if(side===1)u=r-Math.min(e,w/2);else if(side===2)v=top+Math.min(e,d/2);else v=bottom-Math.min(e,d/2)}
      if(shaft&&Math.abs(u-t.x)<t.w/2+.4&&Math.abs(v-t.z)<1.6)continue
      if(full&&(f?u>l+1.7&&u<r-1.7&&v>top+1.7&&v<bottom-1.7:k==='pool'&&Math.abs(x-u)<12.55&&Math.abs(z-v)<6.3))continue
      // Fallen plaster lies densest along the walls, paper anywhere.
      const q=debris(),e=Math.min(u-l,r-u,v-top,bottom-v)
      if(i%23===0)B(u,.004+q*.006,v,.15+.06*q,.003,.2+.097*q,i%2?s(0xa89c80,3,.85,.02,.5):s(0x8d8268,3,.9,.02,.5),rot(debris()*PI,debris()*.05,debris()*.05))
      else if(q>e*.7||i%4===0){const z=.012+.07*debris()**3;b.shape(fragment(z,i),u,z*.12,v,z*1.5,z*.35,z*1.2,chip,rot(debris()*6,debris()*.5,debris()*.5))}
      else B(u,.006,v,.02+q*.07,.006,.03+q*.08,i%3?flake:stains,rot(debris()*PI,.1*debris(),.1*debris()))
    }
    // Plaster, screed and laths have come down in heaps. Most lie against a wall.
    const earth=s(0x8a7f6c,0,.96,0,1.1),render=s(0xb3aa97,3,.92,0,.7),lath=s(0x5e4a36,27,.85,.02,.6),around=(a,q)=>[a[0]+(debris()+debris()-1)*q,a[1]+(debris()+debris()-1)*q]
    const inside=(u,v,e)=>u>l+e&&u<r-e&&v>top+e&&v<bottom-e&&!(shaft&&Math.abs(u-t.x)<t.w/2+.7&&Math.abs(v-t.z)<1.9)&&!(full&&(f?u>l+1.7&&u<r-1.7&&v>top+1.7&&v<bottom-1.7:k==='pool'&&Math.abs(x-u)<12.8&&Math.abs(z-v)<6.6))
    // Halls get falls in the middle of the floor as well, not only along the walls.
    const hall=w*d>70?Math.min(64,Math.round(w*d/9)):0,edge=Math.min(46,2+Math.round(w*d/6.5))
    for(let i=0,m=edge+hall;i<m;i++){
      const side=i<edge?i%5:4,e=.18+.35*debris(),c0=[l+debris()*w,top+debris()*d],q=(.4+1.15*debris()**1.7)*Math.min(1,Math.min(w,d)/4.4)
      if(side===0)c0[0]=l+e;else if(side===1)c0[0]=r-e;else if(side===2)c0[1]=top+e;else if(side===3)c0[1]=bottom-e
      if(!inside(...c0,.1))continue
      // The clinic already scatters individual chips over each pile. Use
      // a lighter underlay and keep the seeded rotations and debris.
      b.shape(isHospital?'scree0':'gravel'+i%3,c0[0],-.015,c0[1],q*1.5,q*.24,q*1.2,earth,rot(debris()*6))
      for(let j=0;j<34;j++){const [u,v]=around(c0,q*1.25),z=.025+.13*debris()**3;if(inside(u,v,.06))b.shape(fragment(z,j),u,z*.2+.1*q*Math.max(0,1-Math.hypot(u-c0[0],v-c0[1])/q),v,z*1.5,z*.6,z*1.2,j%3?render:earth,rot(debris()*6,debris()*.7,debris()*.7))}
      for(let j=0;j<5;j++){const [u,v]=around(c0,q),z=.12+.3*debris();if(inside(u,v,.2))b.shape('slab'+j%5,u,.05+.09*q,v,z,.022,z*.8,j%2?render:flake,rot(debris()*6,.5*debris()-.25,.5*debris()-.25))}
      if(i%2===0)for(let j=0;j<3;j++){const [u,v]=around(c0,q),z=.5+1.1*debris();if(inside(u,v,.35+z*.5))B(u,.07+.05*j,v,.035,.012,z,lath,rot(debris()*6,.12*debris()-.06))}
    }
    // What was dragged out or fell over: chairs, a door leaf, lamp housings off the ceiling, drifts of paper, bottles.
    if(hall&&k!=='pool')for(let i=0;i<hall*1.5;i++){
      const u=l+.9+debris()*(w-1.8),v=top+.9+debris()*(d-1.8),a=debris()*6;if(!inside(u,v,.8))continue
      const what=i%6
      if(what===0)b.group(u,.22,v,rot(a,i%4?H-.12:0,i%4?0:H),()=>b.group(0,-.2,0,rot(),()=>stackingChair(b,lath,true)))
      else if(what===1){
        // A door leaf, split or broken through, with plaster lying on it.
        const leaf=s([0x8b8f82,0x7d7a6c,0x8d8672][i%3],51,.8,.02,.5),long=i%12===1?1.96:.8+.7*debris();B(u,.05,v,.8,.032,long,leaf,rot(a,.02,.03));for(const k of [-1,1])B(u+k*.33*Math.cos(a),.07,v-k*.33*Math.sin(a),.1,.012,long*.97,tint(leaf,.8),rot(a,.02,.03))
        for(let j=0;j<4;j++)B(u+Math.sin(a)*(long/2+.05)+(debris()-.5)*.6*Math.cos(a),.05,v+Math.cos(a)*(long/2+.05)-(debris()-.5)*.6*Math.sin(a),.05+.1*debris(),.024,.2+.3*debris(),leaf,rot(a+.5*debris()-.25,.05))
        for(let j=0;j<30;j++){const p=(debris()-.5)*.8,q=(debris()-.5)*long,z=.02+.07*debris()**2;b.shape('bit'+j%4,u+p*Math.cos(a)+q*Math.sin(a),.075,v-p*Math.sin(a)+q*Math.cos(a),z*1.5,z*.6,z*1.2,j%3?render:earth,rot(debris()*6,debris()*.4))}}
      else if(what===2&&isHospital){
        // One tube still seated in the reflector, the other broken free.
        const china=s(0xd9d2bc,3,.65,.03),tube=s(0xd9d9d0,3,.3,.02)
        b.group(u,0,v,rot(a),()=>{
          B(0,.017,0,.19,.034,1.24,iron)
          B(0,.036,0,.17,.006,1.21,s(0xbab7a7,3,.74,.06))
          for(const side of [-1,1]){
            B(side*.091,.048,0,.008,.042,1.24,s(0x805039,22,.74,.2))
            B(0,.066,side*.593,.16,.054,.037,china)
            B(.044,.067,side*.572,.029,.028,.008,iron)
          }
          b.cyl(-.044,.067,0,.018,1.15,tube,rot(0,H))
          b.cyl(.34,.018,.05,.018,.7,tube,rot(-.52,H))
        })
      }
      else if(what===2){B(u,.07,v,.17,.08,1.24,iron,rot(a,.04,.15));for(const q of [-1,1])b.cyl(u+q*.3,.03,v+.2*q,.018,.7,s(0xd9d9d0,3,.3,.02),rot(a+q,H))}
      else if(what===3)for(let j=0;j<26;j++){const [p,q]=around([u,v],.95);if(inside(p,q,.15))B(p,.006+j*.0012,q,.148,.0012,.21,s([0xb9ad90,0xa3977a,0x8f8468][j%3],3,.9,0,.6),rot(debris()*6,.14*debris()-.07,.14*debris()-.07))}
      else if(what===4)for(let j=0;j<4;j++){const [p,q]=around([u,v],.4);b.cyl(p,.036,q,.034,.2,s([0x3b5a3a,0x5a4226,0x9fb0ac][j%3],3,.18,.1,.3),rot(debris()*6,H))}
      else {b.link([u,.05,v],[u+1.7*Math.sin(a),.05+.3*debris(),v+1.7*Math.cos(a)],.045,s(0x5d3b29,4,.8,.3,.6));b.shape('bent'+i%3,u,.25,v,.7,1.2,.7,s(0x5d3b29,4,.8,.3,.6),rot(a,1.45))}
    }
   }
 }
 if(t&&culture)monumentalStair(spec,t,walls)
 else if(t){
   for(const j of [-1,1]){
    walls.push([t.l,t.z+j*.57,t.r,t.z+j*.57])
    for(const dir of [1,-1]){
     const base=dir===1?0:-h
     if(dir>0&&f===m.b.n-1||dir<0&&!f)continue
     if(j===1)L([t.l,base-.12,t.z],[t.r,base+h-.12,t.z],.17,stone,1.148)
     L([t.l-.03,base-.03,t.z+j*.6],[t.r,base+h-.03,t.z+j*.6],.36,stone,.05)
     // Painted stringer: a dark edge, a coloured band and the shoes of the balusters.
     L([t.l-.03,base+.12,t.z+j*.628],[t.r,base+h+.12,t.z+j*.628],.05,oak,.012);L([t.l-.03,base-.17,t.z+j*.628],[t.r,base+h-.17,t.z+j*.628],.07,late?iron:s(0x4f7d78,3,.5,.05,.3),.012)
     for(let i=1;i<17;i+=2)B(t.l+t.w*(i-.5)/17,base+h*i/17+.02,t.z+j*.6,.09,.02,.09,iron)
     if(!base)B(t.l+.03,.16,t.z+j*.6,.5,.32,.1,stone)
     for(let i=0;i<17;i++){
       const x=t.l+t.w*(i+.5)/17,y=base+h*(i+1)/17
       if(j===1){
        B(x,y-.107,t.z,t.w/17+.007,.214,1.148,stone)
        B(x-t.w/34+.026,y+.003,t.z,.054,.015,1.12,iron)
       }
       if(i%2===0)B(x,y+.46,t.z+j*.566,.04,.957,.048,iron)
     }
     L([t.l,base+1.04,t.z+j*.57],[t.r,base+h+1.04,t.z+j*.57],.071,oak)
    }
    if(f<m.b.n-1)B(t.x,h+1.48,t.z+j*.662,t.w,3.02,.114,paper)
    B(t.x,-h+.67,t.z+j*.662,t.w,h+.48,.114,stone)
   }
   if(f<m.b.n-1){
    B(t.x+1.42,h*2-.27,t.z,t.w+2.81,.19,1.48,ceiling)
    B(t.r+1.11,h-.093,t.z,2.21,.185,1.43,tile)
    B(t.r+2.16,h*1.5,t.z,.124,h,1.48,paper);B(t.l-.07,h*1.5+.1,t.z,.1,h,1.42,paper)
    B(t.r+2.07,h+1.42,t.z,.086,2.84,1.44,s(0x879890,3,.63,.049,.3))
    for(let k of [-1,1])B(t.r+1.05,h*1.5,t.z+k*.662,2.19,h,.12,paper)
    S(t.r+2.01,h+1.62,t.z,.65,.52,64+(f+2)%10,rot(-H),.32)
    B(t.r+.67,2*h-.417,t.z,.726,.12,.28,lamp)
   }
   if(f){
     B(t.x-1.31,-h-.1,t.z,t.w+2.63,.2,1.42,stone)
     B(t.l-2.09,-h/2,t.z,.117,h,1.41,paper)
     for(const k of [-1,1])B(t.x-1,-h/2,t.z+k*.66,t.w+2,h,.14,stone)
   }
 }

 for(const w of m.walls){
   const {c,len:W,a}=w,{k,base,Y,domestic,plaster,paint}=floors.get(c)
   if(onRoof)continue
   if(k==='pool'&&w.side!==2)continue
   if(culture&&curtainWall(spec,w,k,Y))continue
   const large=k==='pool'||k==='foyer'||k==='station'||k==='cafe'||k==='shop'
   const isLinkDoor=(isReception&&f===0&&k==='triage'&&w.side===0)||(isHospital&&f===0&&k==='hall'&&w.side===0)
   const solidGable=isHospital&&w.side%2===1
   const window=!isLinkDoor&&!solidGable&&!(culture&&(k==='court'||k==='stand'||k==='projection'||k==='props'||k==='stair'))&&!(isHotel&&(w.side%2||k==='host'||k==='linen'||f===6))&&w.outer&&W>1.73&&k!=='cinema'&&k!=='bath'&&k!=='store'&&k!=='hall'&&(w!==g||f>0)
   if(window)lamps.windows.push({room:c,pos:[w.x,base+Y*.57,w.z,Math.min(11,3.7+W*.58)]})
   b.group(w.x,base,w.z,rot(a),()=>{
    const band=k==='pool'?3.28:domestic?.097:1.173
    const lining=k==='pool'?s(0xc6cec8,31,.36,.09,.3):domestic?oak:paint
    function wall(u,len){
      B(u,Y/2,.045,len,Y,.09,plaster)
      B(u,band/2,.093,len,band,.019,lining)
      B(u,.056,.116,len,.112,.041,late?iron:wood)
      if(!domestic)B(u,band,.109,len,.045,.028,late?iron:tint(paint,.79))
    }
    if(window){
      const count=Math.max(1,Math.round(W/(large?2.66:3.04)))
      const bottom=large?.346:isHotel?.774:.856,top=Y-(large?.28:isHotel?.34:.36)
      const width=(W/count)*(large?.866:.65)
      B(0,bottom/2,.05,W,bottom,.098,lining)
      B(0,(Y+top)/2,.05,W,Y-top,.098,plaster)
      for(let i=0;i<count;i++){
       const x=W*((i+.5)/count-.5),frame=W/count-width
       for(let j of [-1,1]){
        B(x+j*(width/2+frame/4),(top+bottom)/2,.05,frame/2,top-bottom,.098,plaster)
        B(x+j*width*.49,(top+bottom)/2,.084,.068,top-bottom,.136,panes)
       }
       if(m.b.id===209878496&&k==='cafe'&&w.side===0){
         {const u=2*i/count,row=u>=1?1:0;b.shape('sheet',x,(top+bottom)/2,.024,width,top-bottom,.001,art(1,u-row,row*400/1024,2/count-.001,400/1024,late?.5:1.07,.2))}
       }else if(!late||(i+m.b.key+f)%3!==0){
         b.shape('pane',x,(top+bottom)/2,.043,width,top-bottom,.001,s(0x91b1b8,33,.16,.31,.46))
         if(isHotel&&k==='cafe'&&!late){for(const q of [-1,1])b.shape('curtain',x+q*(width/2+.04),Y*.5+.02,.27,.5,Y-.3,.1,cotton[4]);B(x,Y-.12,.27,width+.6,.03,.03,brass)}
       }
       B(x,bottom,.142,width+.136,.07,.354,panes)
       B(x,(top+bottom)/2,.046,.05,top-bottom,.092,panes)
       const panesY=Math.ceil((top-bottom)/1.54)
       for(let j=0;j<panesY;j++)B(x,top-j*(top-bottom)/panesY,.054,width,.058,.086,panes)
       if(!large&&width>1.09){
        b.group(x,0,.2,rot(),()=>radiator(b,Math.min(1.17,width),late?blistered:panes,0,Y,width/2+Math.min(.16,frame*.25)))
        if(domestic&&late&&c.d>2.6){
          B(x,top+.06,.207,width+.42,.028,.036,iron,rot(0,0,-.073))
          b.shape('curtain',x-width*.46,Y*.5-.06,.285,.34,Y-.62,.11,rag,rot(.1,.03,.045))
          b.shape('curtain',x+width*.5,Y*.62,.28,.19,Y*.52,.1,rag,rot(-.08,-.02,-.06))
        }else if(domestic&&c.d>2.6){
          B(x,top+.095,.37,width+.54,.034,.04,brass)
          for(let side of [-1,1])b.shape('curtain',x+side*(width/2-.05),Y*.502,.385,.46,Y-.42,.09,isHotel&&c.guest!=null?cotton[(c.guest*7+f)%cotton.length]:veil)
        }
       }
      }
    }else{
      wall(0,W)
      if(w===g&&!f){
       const width=Math.min(1.52,W*.91)
       B(0,1.12,.129,width,2.24,.091,wood)
       for(const j of [-1,1]){
         B(j*width*.237,1.101,.186,width*.451,2.149,.075,paint)
         B(j*width*.237,1.596,.236,width*.344,.732,.027,black)
         B(j*.087,1.036,.316,.042,.32,.131,brass)
       }
       S(0,2.38,.18,width*.72,.259,4,undefined,.49)
      }else if(k==='stair'&&W>2.88||k==='aisle'&&W>4.1){
        S(0,1.625,.112,Math.min(1.39,W*.76),.698,W>5?107:108)
        if(W>6)S(2.12,1.85,.113,.624,.34,43)
      }
    }
    B(0,Y-.046,.128,W,.093,.094,late?stone:panes)
   })
   w.window=window
 }
 for(const e of m.doors)b.group(e.x,0,e.z,rot(e.a),()=>{
    const width=e.half*2
    if(culture&&e.free&&e.half>1){
      B(0,h-.33,0,width+.062,.5,.46,s(0xcbbfaa,40,.38,.076,.24))
      for(let k of [-1,1])B(k*e.half,(h-.5)/2,0,.222,h-.5,.5,stone)
      return
    }
    for(const j of [-1,1]){
     B(j*e.half,1.09,0,.088,2.18,.226,e.free?paper:wood)
     B(j*e.half,1.07,.123,.117,2.14,.034,e.free?paper:oak)
    }
    for(const side of [-1,1]){
      // The wall above the lintel keeps the paint of the room it faces.
      const at=i=>(m.rooms[i].x-e.x)*sin(e.a)+(m.rooms[i].z-e.z)*cos(e.a),near=at(e.u)*side>at(e.v)*side?e.u:e.v
      B(0,(2.123+h-.16)/2,side*.0455,width+.074,h-.16-2.123,.091,floors.get(m.rooms[near]).plaster)
    }
    B(0,2.134,0,width+.167,.097,.259,e.free?paper:wood)
    B(0,.014,0,width,.028,.218,brass)
    const section=m.rooms[e.u].unit||m.rooms[e.v].unit
    if(section&&(!m.rooms[e.u].unit||!m.rooms[e.v].unit)){
      const id=String(f*Math.max(...m.rooms.map(c=>c.unit))+section)
      for(const j of [-1,1]){
       B(0,2.344,j*.097,.395,.164,.032,black)
       for(let i=0;i<id.length;i++)S((i-(id.length-1)/2)*.094*j,2.344,j*.119,.131,.143,64+Number(id[i]),rot(j>0?0:PI),.256)
      }
    }
 })
 for(const c of m.rooms){
   const {k,Y,base}=floors.get(c)
   if(onRoof)continue
   if(culture&&palaceRoom(spec,c,k,Y))continue
   if((clinic||m.b.id===84141285||m.b.id===84141463)&&hospitalRoom(spec,c,k))continue
   if((m.b.id===cafe.id||m.b.id===riverPort.id)&&cafeRoom(spec,c,k))continue
   if((m.b.id===cinema.id||m.b.id===musicSchool.id)&&cinemaRoom(spec,c,k))continue
   if(m.b.id===firehouse.id&&firehouseRoom(spec,c,k))continue
   if(m.b.id===school.id&&schoolRoom(spec,c,k))continue
   if(commerceRoom(spec,c,k))continue
   if(civicRoom(spec,c,k))continue
   if(yanivRoom(spec,c,k))continue
   if(boathouseRoom(spec,c,k))continue
   if(districtsRoom(spec,c,k))continue
   if(mosaicsRoom(spec,c,k))continue
   if(healthDormRoom(spec,c,k))continue
   if(civicSchoolsRoom(spec,c,k))continue
   if(schoolsIndustryRoom(spec,c,k))continue
   if(towersGaragesRoom(spec,c,k))continue
   if(stadiumShopsRoom(spec,c,k))continue
   if(bakeryServicesRoom(spec,c,k))continue
   if(laundryLeninaRoom(spec,c,k))continue
   if(cafesWarehousesRoom(spec,c,k))continue
   if(artsPressRoom(spec,c,k))continue
   if(civicShopsRoom(spec,c,k))continue
   if(workshopsRetailRoom(spec,c,k))continue
   if(industryPublicRoom(spec,c,k))continue
   if(everydayServicesRoom(spec,c,k))continue
   if(civicAnnexesRoom(spec,c,k))continue
   if(commerceSportRoom(spec,c,k))continue
   if(passagesPlantsRoom(spec,c,k))continue
   if(milestoneCivicRoom(spec,c,k))continue
   if(civicCourtsRoom(spec,c,k))continue
   if(k==='cinema')lamps.stage=[c.x,base,c.t+4.11,c.w*.345]
   if(k==='pool')bathhouse(spec,c,Y,base)
   else if(k==='learner')learnerPool(spec,c)
   else if(k==='showers')showers(spec,c)
   else if(k==='cinema')auditorium(spec,c,Y,base)
   else if(!isHotel||!hotelRoom(spec,c,k))furnish(spec,c,isHotel&&k==='host'?'office':k)
 }
 if(!onRoof)district(b,m,f,late)
 return {batch:b,barriers:{plan:m,walls,obstacles,lamps,receivers,seats:b.seats??[]}}
}
export function homeSpawn(b,f=0,c=null){
 const m=study(b,f)
 if(!c&&!f){
    const g=m.gate
    return {...visitHome(b),x:g.x+.4*sin(g.a),z:g.z+.4*cos(g.a),yaw:PI-g.a}
 }
 c=c||m.gate.c
 const p=visitHome(b,f,c)
 if(b.id===palace.id)return palaceView(p,c,f)
 if(c.k==='flat'&&c.unit){
    p.yaw=PI*.352;p.pitch=-.21
 }
 if(c.k==='learner'){p.x=c.l+1;p.z=c.b-.94;p.yaw=.94;p.pitch=-.24}
 if(b.id===hotel.id&&c.k==='hotel'){p.z=c.z>0?c.t+.72:c.b-.72;p.yaw=c.z>0?PI:.01;p.pitch=-.135}
 if(c.k==='ward'&&b.id===hospital.id&&f>0){
    // Face the beds from the aisle in both wings, clear of the central door.
    const east=c.t>=0
    p.x=c.x+.9
    p.z=east?c.t+1.17:c.b-1.17
    p.yaw=Math.atan2(c.l+4.2-p.x,p.z-(east?c.b-1.48:c.t+1.48))
    p.pitch=-.18
 }else if(c.k==='ward'){p.yaw=.84;p.pitch=-.153}
 if(c.k==='foyer'&&b.id===357266685&&!f){p.yaw=.051;p.pitch=-.084;p.z=c.b-2.23}
 if(c.k==='pool'||c.k==='cinema'){
    p.x=c.x;p.z=c.b-1.03;p.yaw=0;p.pitch=f?-.32:.111
    if(c.k==='pool'){p.x=c.l+1.67;p.z=c.b-(f?2.15:3.73);p.yaw=f?.957:1.222;p.pitch=f?-.368:-.058}
 }
 return p
}
