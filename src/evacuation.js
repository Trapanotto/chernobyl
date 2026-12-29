// 27 April 1986: the town is evacuated. From about two in the afternoon buses from Kyiv took the people
// away, house by house and under the eyes of the militia; they were told to pack for three days.
// Documented are the day, the hour and more than a thousand buses. Where each bus stands, every person
// and every piece of luggage here is invented; nobody real is portrayed.
import {tile,indexBounds} from './spatial.js'
import {surface as s} from './geometry.js'
import {PI,rng,rot,sin,cos} from './math.js'
import {person} from './people.js'
import {stretches} from './crowd.js'
import {bus,lorry,sedan} from './palace-exterior.js'
const exit=[1433,1969],heart=[75,-15],cloth=(c,r=.9)=>s(c,55,r,1,1)

function officer(seed){
 const p=person(seed,'man'),blue=cloth(0x55616f)
 p.top='manJacket';p.duty=true;p.suit=false;p.tie=null;p.shirt=blue;p.legs=cloth(0x3a434f);p.long=true;p.hat='manCap';p.hatCloth=blue;p.bag=null;p.scarf=null;p.sleeve=false;p.style='manHairShort';p.shoes=s(0x17181a,55,.35,0,1);return p
}
/** One of those who leave, with a bag or a suitcase in the hand. */
function leaving(R,kind){const p=person(R(),kind);if(!p.child&&R()<.8)p.bag=R()<.6?'manCase':'manBag';return p}

export function* planEvacuation({houses,roads,free,items,groundAt}){
 const R=rng(270486),near=(x,z)=>Math.hypot(x-heart[0],z-heart[1]),parked=[],luggage=[],walkers=[],still=[],cars=[]
 const gap=(x,z,line)=>{let best=1e9;for(let i=2;i<line.length;i+=2){const a=line[i-2],c=line[i-1],u=line[i]-a,v=line[i+1]-c,t=Math.max(0,Math.min(1,((x-a)*u+(z-c)*v)/(u*u+v*v||1)));best=Math.min(best,Math.hypot(x-a-u*t,z-c-v*t))}return best}
 const vehicles=new Map()
 function park(q){
   parked.push(q)
   indexBounds(vehicles,q,q.x-8,q.z-8,q.x+8,q.z+8)
 }
 function inBus(x,z,m=0){
   const nearby=vehicles.get(tile(x,z))
   if(!nearby)return false
   for(const q of nearby){
     const u=x-q.x,v=z-q.z
     if(Math.abs(u)>8||Math.abs(v)>8)continue
     const a=u*cos(q.a)-v*sin(q.a),b=u*sin(q.a)+v*cos(q.a)
     if(Math.abs(a)<q.l+m&&Math.abs(b)<1.32+m)return true
   }
   return false
 }
 // Include both end probes (5.5 m from the centre) in the road bounds.
 const junctions=new Map()
 for(const road of roads){
   const [width,line]=road
   if(width<=4.5)continue
   const pad=width/2+2.2+5.5
   let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity
   for(let i=0;i<line.length;i+=2){
     l=Math.min(l,line[i]);r=Math.max(r,line[i])
     t=Math.min(t,line[i+1]);b=Math.max(b,line[i+1])
   }
   indexBounds(junctions,road,l-pad,t-pad,r+pad,b+pad)
 }
 const at=(q,u,v)=>[q.x+u*cos(q.a)+v*sin(q.a),q.z-u*sin(q.a)+v*cos(q.a)]
 // The columns stand at the kerb, facing the road to Kyiv, and leave the junctions open.
 const wide=roads.filter(([w])=>w>=7.4),far=p=>p.some((_,i)=>i%2===0&&near(p[i],p[i+1])<760)
 for(const [w,f] of wide){
  yield
  if(!far(f))continue
  let carry=8
  for(let i=2;i<f.length;i+=2){
   const [x,z,u,v]=[f[i-2],f[i-1],f[i],f[i+1]],l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,dir=dx*(exit[0]-x)+dz*(exit[1]-z)>0?1:-1,hx=dx*dir,hz=dz*dir,off=w/2-1.55,a=Math.atan2(hz,-hx)
   for(let d=carry;d<l-7;d+=12.6+(R()<.16?13:R()*1.5)){
    carry=0;if(d<7)continue
    const X=x+dx*d-hz*off,Z=z+dz*d+hx*off
    if(near(X,Z)>760||parked.length>=170||!free(X,Z)||!free(X+hx*5,Z+hz*5)||!free(X-hx*5,Z-hz*5)||inBus(X,Z,3))continue
    if(junctions.get(tile(X,Z))?.some(([m,g])=>g!==f&&[-5.5,0,5.5].some(e=>gap(X+hx*e,Z+hz*e,g)<m/2+2.2)))continue
    const q={x:X,z:Z,a,l:5.7,kind:R()<.93?'bus':'lorry',which:R()};if(q.kind==='lorry')q.l=4.3;park(q)
   }
  }
 }
 const place=(x,z)=>free(x,z)&&!inBus(x,z,.3)
 const put=(x,z,n)=>{for(let i=0;i<n;i++){const X=x+(R()-.5)*1.5,Z=z+(R()-.5)*1.5;if(place(X,Z))luggage.push({x:X,z:Z,a:R()*6.28,seed:R(),y:groundAt(X,Z)})}}
 const lead=(x,z,yaw,extra={})=>place(x,z)&&still.push({p:officer(R()),x,z,yaw,mode:'stand',act:['back','fold','hip'][Math.floor(R()*3)],talk:R()*6,...extra})
 // In front of every door: families with their things, neighbours, sometimes somebody of the militia.
 const doors=houses.filter(b=>b.entry&&near(b.entry.out.x,b.entry.out.z)<760).map(b=>b.entry),stops=parked.filter(q=>q.kind==='bus')
 const boarding=new Map()
 for(const q of stops)indexBounds(boarding,q,q.x-85,q.z-85,q.x+85,q.z+85)
 for(const e of doors){
  yield
  const ox=e.out.x,oz=e.out.z
  for(let g=0,n=2+Math.floor(R()*3);g<n;g++){
   const t=e.a+(R()-.5)*2.4,r=2.6+R()*6,x=ox+sin(t)*r,z=oz+cos(t)*r;if(!place(x,z)||!place(x+1,z)||!place(x,z+1))continue
   const m=2+Math.floor(R()*3.4),a0=R()*6.28;for(let i=0;i<m;i++){const a=a0+i*6.28/m,X=x+sin(a)*.62,Z=z+cos(a)*.62;if(place(X,Z))still.push({p:leaving(R,i===2?R()<.5?'girl':'boy':undefined),x:X,z:Z,yaw:a+PI+(R()-.5)*.6,mode:'stand',talk:R()*6})}
   put(x+1.1,z+.4,1+Math.floor(R()*4))
  }
  if(R()<.45)lead(ox+sin(e.a+1.2)*1.6,oz+cos(e.a+1.2)*1.6,e.a+(R()-.5))
  // On the way to a bus. Whoever has boarded makes room for the next at the door.
  const line=(boarding.get(tile(ox,oz))||[]).map(q=>[Math.hypot(q.x-ox,q.z-oz),q]).filter(([d])=>d<85&&d>6).sort((a,b)=>a[0]-b[0]).slice(0,5)
  let ways=0;for(const [d,q] of line){if(ways>1)break;const [x,z]=at(q,-4.2,-1.85),r=stretches([[ox,oz],[x,z]],place,Math.hypot(x-ox,z-oz)-.6,.7)[0];if(!r)continue;ways++
   for(let i=0,n=2+Math.floor(d/14);i<n;i++){const p=leaving(R),w={p,route:r,s:R()*r.len,dir:1,side:(R()-.5)*.3,v:0,want:p.pace*.85,phase:R()*6,yaw:null,pram:-1,pause:0,look:0,once:true};walkers.push(w);if(R()<.55)walkers.push({...w,p:leaving(R,R()<.55?R()<.5?'girl':'boy':undefined),mate:w,phase:R()*6})}}
 }
 // Queues at the front doors of the buses.
 for(const q of stops){
  yield
  const n=near(q.x,q.z)<560?3+Math.floor(R()*10):Math.floor(R()*4)
  for(let i=0;i<n;i++){const [x,z]=at(q,-3.6+(i>>1)*.78+(R()-.5)*.3,-1.85-(i%2)*(.5+.25*R()));if(place(x,z))still.push({p:leaving(R),x,z,yaw:Math.atan2(-cos(q.a),sin(q.a))+(R()-.5)*.9,mode:'stand',talk:R()<.4?R()*6:null})}
  if(n>3){const [x,z]=at(q,.8+R()*2,-2.7);put(x,z,2+Math.floor(R()*3))}
  if(R()<.3){const [x,z]=at(q,-5.1,-2.3);lead(x,z,Math.atan2(cos(q.a),-sin(q.a)))}
  else if(R()<.35){const [x,z]=at(q,-6.4,-1.1);if(place(x,z)){const p=person(R(),'man');p.bag=null;still.push({p,x,z,yaw:q.a+R()*3,mode:'stand',act:'pocket'})}}
 }
 for(const o of items)if(o.kind==='bench'&&near(o.x,o.z)<700&&R()<.5){const u=(R()-.5)*.8;still.push({p:leaving(R,R()<.6?'gran':undefined),x:o.x+cos(o.a)*u,z:o.z-sin(o.a)*u,yaw:o.a,mode:'sit',height:.478});put(o.x+sin(o.a)*.95,o.z+cos(o.a)*.95,2)}
 // The square is nearly empty. Patrol cars with loudspeakers.
 const patrol=[[72,-4,.4],[128,-30,1.9],[20,24,-.6],[166,20,2.4]].filter(([x,z])=>[[0,0],[2,0],[-2,0],[0,2],[0,-2]].every(([u,v])=>place(x+u,z+v))).map(([x,z,a])=>({x,z,a,l:2.3,kind:'patrol',which:R()}))
 for(const q of patrol){park(q);for(const [u,v] of [[-1.2,-1.7],[.5,1.8]]){const [x,z]=at(q,u,v);lead(x,z,q.a+R()*6)}}
 const flocks=[];for(const [x,z] of [[69,-33],[92,-48],[58,-58],[110,-30],[84,-12]]){const birds=[];for(let i=0;i<19;i++){const a=R()*6.28,r=3.1*Math.sqrt(R());birds.push({dx:sin(a)*r,dz:cos(a)*r,a:R()*6.28,t:R()*9,q:R()})}flocks.push({x,z,birds,fly:0,away:0})}
 return {parked,luggage,blocked:(x,z)=>inBus(x,z,.2),town:{walkers,still,cars,flocks,groundAt,bins:null,idling:stops}}
}
const cases=[0x5a3a26,0x2c2f36,0x7a2f28,0x35503f,0x8a6a42,0x24384f],sacks=[0x6f7a5c,0x8c8778,0x4a5a72,0x9a4f3e,0xcfc7b2],metal=s(0xb9bbb5,3,.35,.7,2)
/** Buses, patrol cars and luggage as fixed scenery. They are only drawn on the day itself. */
export function* furnishEvacuation(b,{parked,luggage}){
 for(const q of parked){
  yield
  b.group(q.x,.036,q.z,rot(q.a),()=>{
   if(q.kind==='bus')bus(b,0,0,0,...q.which<.5?[]:q.which<.72?[0x3d6a86]:q.which<.88?[0xc9862a,0xe9e2cf]:[0x8f9a58,0xe6dfc6])
   else if(q.kind==='lorry')lorry(b,0,0,0)
   else{sedan(b,1e-3,0,0xd9a92e);for(const k of [-1,1])b.box(.1,.72,k*.815,3.1,.13,.012,s(0x2b4a8c,3,.35,.03,3));b.box(.2,1.47,0,.12,.05,1.0,metal);for(const k of [-.32,.32])b.shape('globe',.1,1.56,k,.28,.2,.2,s(0xc9ccc8,3,.4,.3,2));b.shape('globe',.24,1.57,0,.14,.16,.14,s(0x2c55b0,3,.12,.1,2))}
  })
 }
 let count=0
 for(const q of luggage){
  if(++count%32===0)yield
  b.group(q.x,q.y,q.z,rot(q.a),()=>{
   const m=q.seed*97%1
   if(q.seed<.58){const w=.5+.22*m,h=.34+.12*m,c=s(cases[Math.floor(m*cases.length)],3,.55,.03,2),flat=m>.86;b.group(0,flat?.09:h/2,0,rot(0,flat?H:0),()=>{b.shape('pad',0,0,0,w,h,.17,c);for(const k of [-1,1]){b.box(k*w*.3,h*.3,.088,.045,.05,.008,metal);b.box(k*w*.36,0,0,.03,h+.006,.176,s(0x2a1f18,3,.6,0,2))}b.link([-.07,h/2+.045,0],[.07,h/2+.045,0],.012,s(0x1d1917,3,.5,0,1));for(const k of [-1,1])b.link([k*.07,h/2,0],[k*.07,h/2+.045,0],.009,metal)})}
   else if(q.seed<.86){const c=s(sacks[Math.floor(m*sacks.length)],28,.92,0,1);b.shape('pillow',0,.17,0,.55+.15*m,.36,.34,c);for(const k of [-1,1])b.link([k*.1,.33,.03],[0,.47,.03],.011,c)}
   else{const c=s(0xb39468,3,.9,0,1);b.box(0,.16,0,.42,.32,.32,c);b.box(0,.161,0,.425,.322,.02,s(0xd8cfae,3,.9,0,1));b.box(0,.161,0,.02,.323,.325,s(0xd8cfae,3,.9,0,1))}
  })
 }
}
const H=PI/2
