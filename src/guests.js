// People inside the buildings of Prypjat in April 1986: guests, pupils, nurses, residents. All invented.
import {surface as s} from './geometry.js'
import {rng,PI} from './math.js'
import {person} from './people.js'
import {stretches} from './crowd.js'
import {worker} from './staff.js'

const cloth=c=>s(c,55,.88,0,1),H=PI/2
/** Indoors nobody wears a coat, a hat or a bag. */
function relaxed(seed,kind){
 const p=person(seed,kind);p.hat=null;p.bag=null
 if(p.kind==='gran'&&p.style==='manScarf'){p.style=seed*71%1<.5?'manHairWave':'manHairBraid';p.bun=p.style==='manHairBraid';p.hair=s([0xb7b1a8,0x9a948c,0x6d645c][Math.floor(seed*83)%3],55,.52,0,6);p.brow=p.hair}
 if(p.top==='manCoat'){p.top='manBlouse';p.long=false;p.skirt=cloth([0x3d4654,0x5a4a40,0x2f3a35,0x6b3a3a,0x59636b,0x2b2d35][Math.floor(seed*43)%6]);p.shirt=cloth([0xb7473c,0x3d6f8c,0xd9c9a4,0x6f8f62,0xc98a9a,0xe6e0d2][Math.floor(seed*61)%6])}
 if(p.top==='manJacket'&&seed*17%1<.6)p.top='manTorso'
 return p
}
function pupil(seed){
 const girl=seed*37%1<.5,p=person(seed,girl?'girl':'boy');p.hat=null;p.bag=null
 return p
}
// Share of the seats taken, and who sits there.
const seated={class:[.93,pupil],reading:[.5],cafe:[.62],lounge:[.4],cinema:[.34],hall:[.3],shop:[.5],post:[.4],station:[.35],office:[.75,'staff'],clinic:[.45],nursery:[.5,pupil],flat:[.45],kitchen:[.6],hotel:[.3],music:[.4],foyer:[.4],dining:[.62],restaurant:[.62],triage:[.5],duty:[.6,'white'],pharmacy:[.4,'white']}
// What hands do at a table.
const meal=['eat','eat','drink','beside','beside','clasp'],tables={class:['write','write','write','rest','chin','read'],reading:['read','read','read','write','chin'],cafe:meal,restaurant:meal,dining:meal,kitchen:meal,office:['write','read','rest','drink'],nursery:['write','rest','eat'],post:['write'],clinic:['write','rest'],triage:['rest','clasp'],duty:['write','read'],pharmacy:['write','rest']}
// In the night of the accident only homes, the hotel and the hospital are occupied.
const awake=new Set(['flat','kitchen','bed','hotel','ward','clinic','triage','sluice','surgery','xray','duty','pharmacy'])
// Who stands about: number per room and dress.
const standing={class:[2,'pupil'],reading:[2],cafe:[2],kitchen:[1],lounge:[1],shop:[5],post:[3],station:[4],office:[1],clinic:[2,'white'],ward:[1,'white'],triage:[3,'white'],sluice:[2,'white'],surgery:[3,'white'],xray:[1,'white'],duty:[2,'white'],pharmacy:[1,'white'],nursery:[5,'pupil'],foyer:[4],gallery:[4],tickets:[2],work:[2,'blue'],store:[1,'blue'],gym:[3],court:[5],dance:[8],boxing:[2],garden:[2,'blue'],pool:[4],learner:[2],music:[1],aisle:[1],flat:[2],bed:[1],bath:[0],hotel:[1],restaurant:[3],dining:[3],bar:[2],plunge:[1]}

/** @param seats places collected while the furniture was built @param rooms rooms of the storey @param free says where one can stand */
export function guests({seats=[],rooms,seed,height=0,floor=0,night=false},free){
 const R=rng(seed+floor*911+77),walkers=[],still=[],at=(x,z)=>rooms.find(c=>x>c.l&&x<c.r&&z>c.t&&z<c.b)
 const who=(kind,dress)=>dress==='white'||dress==='blue'?worker(R(),dress):dress==='pupil'?pupil(R()):dress==='staff'?relaxed(R(),R()<.5?'man':'woman'):kind==='class'?relaxed(R(),'woman'):relaxed(R())
 for(const q of seats){
  if(q.mode==='lie'){const p=relaxed(R(),R()<.5?'man':'woman');p.shirt=cloth([0xd9dde0,0xb9c9d6,0xe4d9c6][Math.floor(R()*3)]);still.push({p,x:q.x,z:q.z,h:q.y,yaw:q.yaw,mode:'lie',talk:null});continue}
  const c=at(q.x,q.z);if(!c||q.y< -.6||q.y>5||night&&!awake.has(c.k))continue
  const [share,kind]=seated[c.k]??[.3];if(R()>share*(night?.45:1))continue
  const p=c.k==='class'&&!seats.some(o=>o!==q&&Math.hypot(o.x-q.x,o.z-q.z)<.9)?relaxed(R(),'woman'):typeof kind==='function'?kind(R()):who(c.k,kind)
  const table=tables[c.k],act=table?table[Math.floor(R()*table.length)]:undefined
  still.push({p,x:q.x,z:q.z,h:q.y,yaw:q.yaw,mode:'sit',height:.47,act,near:c.k==='reading'?.47:c.k==='cafe'||c.k==='class'?.33:.44,talk:R()<.45&&act!=='read'&&act!=='write'?R()*6:null})
 }
 for(const c of rooms){
  if(night&&!awake.has(c.k))continue
  const [n,dress]=standing[c.k]??[0],area=(c.r-c.l)*(c.b-c.t),want=Math.min(n,Math.round(n*Math.min(1.3,.35+area/60)+(R()-.45)))
  for(let i=0,k=0;i<want*14&&k<want;i++){
   const x=c.l+.75+R()*(c.r-c.l-1.5),z=c.t+.75+R()*(c.b-c.t-1.5);if(c.r-c.l<1.9||c.b-c.t<1.9||!free(x,z))continue
   if(Math.hypot(x-c.x,z-c.z)<.75&&area<30||still.some(o=>Math.hypot(o.x-x,o.z-z)<.75))continue
   k++;const yaw=Math.round(R()*8)*PI/4;still.push({p:who(c.k,dress),x,z,h:0,yaw,mode:'stand',talk:R()<.6?R()*6:null})
   if(R()<.42&&!dress){const X=x+Math.sin(yaw)*.95,Z=z+Math.cos(yaw)*.95;if(free(X,Z)&&at(X,Z)===c){k++;still.push({p:who(c.k),x:X,z:Z,h:0,yaw:yaw+PI,mode:'stand',talk:R()*6})}}
  }
  if(c.k==='pool'&&!floor)for(let i=-2;i<=2;i++)for(let j=0;j<(i%2?1:2);j++){
   const p=relaxed(R(),R()<.55?'man':'woman');p.trunks=p.kind==='man'?cloth([0x1d2a3d,0x7a2430,0x20493c][Math.floor(R()*3)]):null;p.suitWet=p.trunks?p.skin:cloth([0x7a2434,0x1f3f66,0x245a4a][Math.floor(R()*3)]);p.cap=cloth([0xe8e6de,0xb93a2e,0x2f63a0,0xe0b13a][Math.floor(R()*4)]);p.spray=s(0xf2f8f8,3,.3,.05,.3)
   still.push({p,x:c.x,z:c.z+i*2.5,h:-.16,yaw:0,len:22.6,pace:.75+R()*.4,mode:'swim',talk:null})
  }
  const long=Math.max(c.r-c.l,c.b-c.t),slim=Math.min(c.r-c.l,c.b-c.t)
  if(['aisle','foyer','gallery','shop','station','cafe','dance'].includes(c.k)&&long>8&&slim>1.7){
   const o=(R()-.5)*(slim-1.6)*.5,line=c.r-c.l>c.b-c.t?[[c.l+1,c.z+o],[c.r-1,c.z+o]]:[[c.x+o,c.t+1],[c.x+o,c.b-1]]
   for(const r of stretches(line,free,3.5,.6))for(let i=0;i<(long>24?3:1);i++)walkers.push({p:who(c.k,c.k==='aisle'&&rooms.some(q=>q.k==='ward')?'white':null),route:r,dir:R()<.5?-1:1,side:.12+.2*R(),s:R()*r.len,v:0,want:.8+.35*R(),phase:R()*6,yaw:null,pram:-1,pause:0,look:0})
  }
 }
 return {walkers,still,cars:[],flocks:[],groundAt:()=>0}
}
