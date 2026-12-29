// Everyday life on the streets of 25 April 1986: people on their way, talking, waiting or sitting,
// traffic, pigeons. All persons, routes and timings are invented; nobody real is portrayed.
import {Batch,surface as s} from './geometry.js'
import {PI,TAU,rng,rot,sin,cos,clamp} from './math.js'
import {person,figure,swimmer,sleeper} from './people.js'
import {cast as company,holds,tick} from './cast.js'
import {sedan,bus,lorry} from './palace-exterior.js'
import {wheeled} from './streetlife.js'
import {groupOf} from './surface-groups.js'
import {handheld} from './device.js'
const sets=new Map(),identity=[[1,0,0],[0,1,0],[0,0,1]]
const hyp=(a,b)=>Math.sqrt(a*a+b*b)
let drift=[0,0,0],tape=null,taped=0,frame=0
// Each group of surfaces has a shader of its own. The mark in front of the name keeps them apart.
const own=new Map()
function emit(name,m,p,c){
 if(c[4]>11.5){const g=groupOf(c[4]);let names=own.get(g);if(!names)own.set(g,names={});name=names[name]??='~'+g+name}
 let t=sets.get(name);if(!t){t={data:new Float32Array(23*32),size:0};sets.set(name,t)}
 if(t.size+23>t.data.length){const d=new Float32Array(t.data.length*2);d.set(t.data);t.data=d}
 const d=t.data;let i=t.size
 d[i++]=m[0][0];d[i++]=m[0][1];d[i++]=m[0][2];d[i++]=c[4];d[i++]=m[1][0];d[i++]=m[1][1];d[i++]=m[1][2];d[i++]=c[5];d[i++]=m[2][0];d[i++]=m[2][1];d[i++]=m[2][2];d[i++]=c[6]
 d[i++]=p[0];d[i++]=p[1];d[i++]=p[2];d[i++]=c[7];d[i++]=c[0];d[i++]=c[1];d[i++]=c[2];d[i++]=c[3];d[i++]=drift[0];d[i++]=drift[1];d[i++]=drift[2]
 // The memory of the last pose is used again, so that nothing piles up for the garbage collector.
 if(tape){const old=tape[taped+1]??(tape[taped+1]=new Float32Array(23));tape[taped]=t;for(let k=0,j=t.size;k<23;k++)old[k]=d[j+k];taped+=2}
 t.size=i
}
/** Repeat the parts a figure had when it was last posed, moved along by o since then. */
function replay(list,o=null){
 for(let j=0;j<list.length;j+=2){const t=list[j]
  if(t.size+23>t.data.length){const d=new Float32Array(t.data.length*2);d.set(t.data);t.data=d}
  {const from=list[j+1],to=t.data,at=t.size;for(let k=0;k<23;k++)to[at+k]=from[k]}
  if(o){const d=t.data,i=t.size;d[i+12]+=o[0];d[i+13]+=o[1];d[i+14]+=o[2];d[i+20]=drift[0];d[i+21]=drift[1];d[i+22]=drift[2]}t.size+=23}
}
/** Record a static model once, then set it down anywhere each frame. */
function template(build){
 const b=new Batch();build(b)
 return Object.entries(b.sets).map(([name,a])=>{const parts=[];for(let i=0;i<a.length;i+=20)parts.push({m:[a.slice(i,i+3),a.slice(i+4,i+7),a.slice(i+8,i+11)],p:a.slice(i+12,i+15),c:[a[i+16],a[i+17],a[i+18],a[i+19],a[i+3],a[i+7],a[i+11],a[i+15]]});return [name,parts]})
}
const turned=[[0,0,0],[0,0,0],[0,0,0]],spot=[0,0,0]
function place(model,x,y,z,a,small=true){
 const C=cos(a),S=sin(a),q=(v,o,k=0,l=0,n=0)=>{o[0]=v[0]*C+v[2]*S+k;o[1]=v[1]+l;o[2]=-v[0]*S+v[2]*C+n}
 for(const [name,parts] of model){if(!small&&(name==='pipe'||name==='pad'))continue;for(const {m,p,c} of parts){q(m[0],turned[0]);q(m[1],turned[1]);q(m[2],turned[2]);q(p,spot,x,y,z);emit(name,turned,spot,c)}}
}
const paints=[0xb74d32,0x86aba3,0xd9ccaa,0x3f5b74,0x7d8f63,0xc9c5b6,0x8f2f28,0x5c7f9a,0xd6a445,0xe2e0d6]
let models=null
const stock=()=>models??={
 cars:paints.map(c=>template(b=>sedan(b,1e-3,0,c))),
 buses:[template(b=>bus(b,0,0,0)),template(b=>bus(b,0,0,0,0x3d6a86))],lorries:[template(b=>lorry(b,0,0,0))],
 prams:[.1,.4,.8].map(seed=>template(b=>wheeled().pram(b,{seed})))
}
const turnTo=(a,b,t)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return a+d*Math.min(1,t)}
/** Split a polyline into stretches that can be walked freely. */
export function stretches(line,free,least,step=1.4){
 const out=[];let run=[]
 const close=()=>{if(run.length>1){let l=0;const at=[0];for(let i=1;i<run.length;i++)at.push(l+=hyp(run[i][0]-run[i-1][0],run[i][1]-run[i-1][1]));if(l>=least)out.push({p:run,at,len:l})}run=[]}
 for(let i=1;i<line.length;i++){const [x,z]=line[i-1],[u,v]=line[i],l=hyp(u-x,v-z),n=Math.max(1,Math.ceil(l/step));for(let j=i>1?1:0;j<=n;j++){const X=x+(u-x)*j/n,Z=z+(v-z)*j/n;if(free(X,Z))run.push([X,Z]);else close()}}
 close();return out
}
function on(route,d){
 const {p,at,len}=route;d=clamp(d,0,len);let lo=0,hi=at.length-1;while(hi-lo>1){const m=lo+hi>>1;at[m]<=d?lo=m:hi=m}
 const t=(d-at[lo])/(at[hi]-at[lo]||1),a=p[lo],b=p[hi],l=hyp(b[0]-a[0],b[1]-a[1])||1
 return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(b[0]-a[0])/l,(b[1]-a[1])/l]
}
const offset=(line,o)=>line.map(([x,z],i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],l=hyp(b[0]-a[0],b[1]-a[1])||1;return [x-(b[1]-a[1])/l*o,z+(b[0]-a[0])/l*o]})
const heart=[75,-15]
function addTraffic(cars,line,w,R,near){
 for(const r of stretches(line,(x,z)=>near(x,z)<1050,110,9))for(const e of [-1,1]){const n=Math.floor(r.len/210+R());for(let i=0;i<n;i++){const q=R();cars.push({route:r,dir:e,off:Math.min(w/4,w/2-2.95),s:R()*r.len,v:0,want:8+4*R(),kind:q<.13?'buses':q<.2?'lorries':'cars',which:Math.floor(R()*10),yaw:null})}}
}
function addPigeons(flocks,R){
 // Pigeons pick at the paving.
 for(const [x,z] of [[69,-33],[92,-48],[58,-58],[110,-30],[84,-12]]){const birds=[];for(let i=0;i<13;i++){const a=R()*TAU,r=2.7*Math.sqrt(R());birds.push({dx:sin(a)*r,dz:cos(a)*r,a:R()*TAU,t:R()*9,q:R()})}flocks.push({x,z,birds,fly:0,away:0})}
}
// Offsets into the full planner's random stream immediately before each
// major road and the pigeons. Keep traffic identical with people hidden.
// To refresh, count calls to R in populateInParts at addTraffic/addPigeons.
const roadOffsets=[97,134,211,285,484,583,728,1173,1445,1546,1808,2180,2731,2863,2973,3228,4054,4215,4333,4367,4367,4385,4385,4385,4387,4409,4415,4549]
export function trafficOnly(roads,groundAt){
 const cars=[],flocks=[],near=(x,z)=>hyp(x-heart[0],z-heart[1])
 const random=rng(250486)
 let calls=0,road=0
 const R=()=>{calls++;return random()}
 const seek=offset=>{while(calls<offset)R()}
 for(const [w,f] of roads){
  if(w<8.4)continue
  const line=[]
  for(let i=0;i<f.length;i+=2)line.push([f[i],f[i+1]])
  if(!line.some(([x,z])=>near(x,z)<900))continue
  seek(roadOffsets[road++])
  addTraffic(cars,line,w,R,near)
 }
 seek(56104)
 addPigeons(flocks,R)
 return {walkers:[],still:[],cars,flocks,groundAt,bins:null}
}
/**
 * Plan the inhabitants. free(x,z) says where one can stand, benches and yards come from the street layout,
 * square lists what is sold there. Deterministic for a given town.
 */
export function* populateInParts({roads,houses=[],free,items,ways=[],square,groundAt}){
 const R=rng(250486),walkers=[],still=[],cars=[],flocks=[],near=(x,z)=>hyp(x-heart[0],z-heart[1])
 const kindAt=()=>undefined
 const walk=(route,n,wide=.28,opt={})=>{for(let i=0;i<n;i++){const p=person(R(),opt.kind??kindAt()),dir=R()<.5?-1:1,pram=!opt.kind&&p.kind==='woman'&&R()<.16;if(pram)p.bag=null
   const w={p,route,s:R()*route.len,dir,side:(.12+.88*R())*wide,v:0,want:p.pace*(opt.fast||1),phase:R()*TAU,yaw:null,pram:pram?Math.floor(R()*3):-1,pause:0,look:0};walkers.push(w)
   // Couples, and children beside a parent.
   if(!pram&&!opt.kind&&R()<.34){const q=person(R(),R()<.35?(R()<.5?'girl':'boy'):R()<.5?'man':'woman');walkers.push({...w,p:q,mate:w,phase:R()*TAU})}}}
 let scanned=0
 for(const [w,f] of roads){
  if(++scanned%32===0)yield
  const line=[];for(let i=0;i<f.length;i+=2)line.push([f[i],f[i+1]])
  if(!line.some(([x,z])=>near(x,z)<900))continue
  if(w>5){
   for(const e of [-1,1])for(const r of stretches(offset(line,e*(w/2+.62)),(x,z)=>near(x,z)<900&&free(x,z),24)){const d=near(...r.p[r.p.length>>1]);walk(r,Math.floor(r.len/(d<330?52:d<600?95:170)+R()),.24)}
   if(w>=8.4)addTraffic(cars,line,w,R,near)
  }else for(const r of stretches(line,(x,z)=>near(x,z)<700&&free(x,z),16)){const d=near(...r.p[r.p.length>>1]);walk(r,Math.floor(r.len/(d<300?70:170)+R()*.9),Math.max(.05,Math.min(.45,w/2-.45)))}
 }
 yield
 // Short cuts over the lawns.
 ways.forEach((line,i)=>{if(i%3===0||near(...line[line.length>>1])>520)return;for(const r of stretches(line,(x,z)=>free(x,z),12))walk(r,1,.16)})
 // At the bus stops a queue stands with bags, some sit under the roof.
 for(const o of items)if(o.kind==='busstop'){const at=(u,v)=>[o.x+cos(o.a)*u+sin(o.a)*v,o.z-sin(o.a)*u+cos(o.a)*v]
  for(let i=0,n=3+Math.floor(R()*4);i<n;i++){const [x,z]=at(2.9+i*.78+R()*.2,1.1+.25*R());if(free(x,z))still.push({p:person(R()),x,z,yaw:o.a+(i%3?PI/2:-PI/2)*(.5+.5*R()),mode:'stand',act:['back','fold','pocket',null][i%4],talk:i%2?R()*6:null})}
  for(const u of [-1,.1,.9])if(R()<.75){const [x,z]=at(u,-.12);still.push({p:person(R(),R()<.5?'gran':undefined),x,z,yaw:o.a,mode:'sit',height:.478})}}
 // Across the squares in all directions.
 for(let i=0,n=0;i<2600&&n<90;i++){
  if(i%64===0)yield
  const a=[-10+R()*185,-112+R()*172],b=[-10+R()*185,-112+R()*172],l=hyp(a[0]-b[0],a[1]-b[1]);if(l<22||l>90)continue;const r=stretches([a,b],(x,z)=>free(x,z)&&free(x+.45,z)&&free(x-.45,z)&&free(x,z+.45),l-.5,.7)[0];if(r){walk(r,1,.3);n++}}
 // Small groups talking, some with a child.
 const group=(x,z,n,r=.55)=>{const a0=R()*TAU;for(let i=0;i<n;i++){const a=a0+i*TAU/n+R()*.3,X=x+sin(a)*r,Z=z+cos(a)*r;if(free(X,Z))still.push({p:person(R()),x:X,z:Z,yaw:a+PI,talk:R()*TAU,mode:'stand'})}}
 for(let i=0,n=0;i<2400&&n<38;i++){const x=-10+R()*185,z=-112+R()*172;if(free(x,z)&&free(x+1,z)&&free(x,z+1)&&free(x-1,z)&&free(x,z-1)){group(x,z,2+Math.floor(R()*2.6));n++}}
 for(const o of items){
  if(++scanned%96===0)yield
  if(near(o.x,o.z)>900)continue
  if(o.kind==='domino')for(let k=0;k<4;k++){if(R()<.3)continue;const t=o.a+k*PI/2;still.push({p:person(R(),R()<.6?'gran':undefined),x:o.x+sin(t)*.97,z:o.z+cos(t)*.97,yaw:t+PI,mode:'sit',height:.478})}
  // Forecourts: people read the posters, come and go in all directions, stand about by the flower beds.
  if(o.kind==='column'){for(let k=0,n=2+R()*3;k<n;k++){const t=R()*TAU,X=o.x+sin(t)*1.7,Z=o.z+cos(t)*1.7;if(free(X,Z))still.push({p:person(R()),x:X,z:Z,yaw:t+PI,mode:'stand',act:['back','fold','pocket'][k%3]})}
   for(let k=0,n=0;k<60&&n<6;k++){const t=R()*TAU,q=3+R()*6,l=16+R()*34,w=t+(R()-.5)*1.6,a=[o.x+sin(t)*q,o.z+cos(t)*q],b=[a[0]+sin(w)*l,a[1]+cos(w)*l],r=free(...b)&&free((a[0]+b[0])/2,(a[1]+b[1])/2)&&stretches([a,b],(x,z)=>free(x,z)&&free(x+.4,z)&&free(x-.4,z),l-.6,.7)[0];if(r){walk(r,1,.3);n++}}}
  if(o.kind==='bed'&&o.seed<.3){const t=o.seed*21;group(o.x+sin(t)*2.6,o.z+cos(t)*2.6,2+(o.seed*40|0)%3)}
  if(o.kind==='tennis'&&o.seed<.6)for(const k of [-1,1])still.push({p:person(R()),x:o.x+cos(o.a)*1.95*k,z:o.z-sin(o.a)*1.95*k,yaw:o.a-k*PI/2,mode:'stand',act:'work'})
  if(o.kind==='bench'){const n=R()<.52?R()<.5?2:1:0;for(let i=0;i<n;i++){const u=n===2?(i?.38:-.4):(R()-.5)*.9;still.push({p:person(R(),R()<.5?'gran':undefined),x:o.x+cos(o.a)*u,z:o.z-sin(o.a)*u,yaw:o.a,mode:'sit',height:.478})}}
  else if(o.kind==='sandbox')for(let i=0,n=1+Math.floor(R()*3);i<n;i++){const a=R()*TAU;still.push({p:person(R(),R()<.5?'girl':'boy'),x:o.x+sin(a)*.8,z:o.z+cos(a)*.8,yaw:a+PI,mode:'crouch'})}
  else if(o.kind==='swing'&&R()<.8){const c=[];for(let i=0;i<=18;i++)c.push([o.x+sin(i*TAU/18)*4.3,o.z+cos(i*TAU/18)*4.3]);for(const r of stretches(c,free,9))walk(r,2,.5,{kind:R()<.5?'girl':'boy',fast:1.9})
   if(R()<.7){const a=R()*TAU;group(o.x+sin(a)*5.6,o.z+cos(a)*5.6,2)}}
 }
 // The same around the shops and between the quarters.
 for(let i=0,n=0;i<9000&&n<110;i++){
  if(i%64===0)yield
  const t=R()*TAU,q=80+R()*480,X=90+sin(t)*q,Z=30+cos(t)*q,w=R()*TAU,l=24+R()*50,a=[X,Z],b=[X+sin(w)*l,Z+cos(w)*l];if(!free(...a)||!free(...b)||!free((a[0]+b[0])/2,(a[1]+b[1])/2))continue;const r=stretches([a,b],(x,z)=>free(x,z)&&free(x+.45,z)&&free(x-.45,z)&&free(x,z+.45),l-.5,.7)[0];if(r){walk(r,1,.3);n++}}
 // Along the fronts of shops, schools and the clinic people pass, wait and talk.
 for(const b of houses){
  if(++scanned%32===0)yield
  if(!b.entry||b.type==='industrial'||b.type==='greenhouse'||b.r-b.l<14||near((b.l+b.r)/2,(b.t+b.b)/2)>700)continue
  const {x,z,a}=b.entry,at=(u,v)=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v],flat=b.n>=4&&b.type==='apartments'
  for(const v of flat?[2.6]:[3.4,6.2]){const l=Math.min(45,(b.r-b.l+b.b-b.t)*.6);for(const r of stretches([at(-l,v),at(l,v)],free,9))walk(r,flat?R()<.4?1:0:Math.max(1,Math.round(r.len/16)),.4)}
  if(!flat)for(let k=0;k<4;k++){const q=at((R()-.5)*40,3.2+R()*7);if(free(...q)&&free(q[0]+.7,q[1])&&free(q[0]-.7,q[1]))group(...q,1+Math.floor(R()*3),.6)}}
 // Families and neighbours on the grass, a ball game here and there.
 for(let i=0,n=0;i<4000&&n<70;i++){
  if(i%64===0)yield
  const a=R()*TAU,q=50+R()*470,x=110+sin(a)*q,z=20+cos(a)*q;if(![[0,0],[2.6,0],[-2.6,0],[0,2.6],[0,-2.6]].every(([u,v])=>free(x+u,z+v)))continue;n++
  if(n%3)group(x,z,2+Math.floor(R()*2.4),.62)
  else{const c=[];for(let j=0;j<=14;j++)c.push([x+sin(j*TAU/14)*2.3,z+cos(j*TAU/14)*2.3]);for(const r of stretches(c,free,6))walk(r,3,.5,{kind:R()<.5?'girl':'boy',fast:1.8})}}
 for(const q of square)still.push({p:person(q.seed,q.kind),mode:'stand',talk:q.seed*9,...q})
 addPigeons(flocks,R)
 return {walkers,still,cars,flocks,groundAt,bins:null}
}
const capsules=[],level=d=>d<(handheld?3:7)?0:d<(handheld?14:24)?1:2
/** Move everybody by dt and write the instances around the viewer. day: hour decides how busy the town is. */
export function live(town,eye,dt,time,{day=true,range=150,dir=null}={}){
 for(const t of sets.values())t.size=0
 capsules.length=0
 const m=stock(),step=Math.min(dt,.1),shades=[],{groundAt}=town
 const cast=(d,x,z,r,h)=>{if(d<60)shades.push([d,x,z,r,h])}
 const reach=day?range:range*.7,asleep=p=>!day&&(p.child||p.seed*97%1>.14),seen=(x,z,r)=>!dir||(x-eye[0])*dir[0]+(z-eye[2])*dir[2]>-r-3+hyp(x-eye[0],z-eye[2])*.12*hyp(dir[0],dir[2])*(Math.abs(dir[1])<.6?1:-1)
 frame++;tick();town.dark=!day
 for(const w of company.shown?town.walkers:[]){
  // Far from the visitor nobody has to be moved every frame.
  if(w.hidden&&w.skip-->0)continue
  if(asleep((w.mate||w).p)){w.hidden=true;w.skip=30;continue}
  let [x,z,dx,dz]=w.mate?[w.mate.x??0,w.mate.z??0,w.mate.hx??0,w.mate.hz??1]:on(w.route,w.s)
  const away=hyp(x-eye[0],z-eye[2])
  if(w.mate){w.s=0;const l=w.mate;if(l.x==null||l.hidden){w.hidden=true;continue}w.hidden=false}
  else if(away>reach+30){w.x=x;w.z=z;w.hidden=true;w.skip=20+(w.p.seed*20|0);continue}else w.hidden=false
  let v,X,Z,want
  if(w.mate){const l=w.mate,e=w.beside??=(w.p.child?.52:.58)*(l.side*l.dir>0?-1:1);v=l.v;want=l.yaw??0;X=l.x+cos(want)*e;Z=l.z-sin(want)*e}
  else{
   // Wait for the visitor instead of walking through them.
   const hx=dx*w.dir,hz=dz*w.dir,ax=eye[0]-(w.x??x),az=eye[2]-(w.z??z),ahead=ax*hx+az*hz,aside=Math.abs(ax*hz-az*hx),meets=ahead>-.2&&ahead<1.7&&aside<.75&&Math.abs(eye[1]-1.6-(w.h||0))<2.5
   w.pause-=step;const goal=meets||w.pause>0?0:w.want;w.v+=(goal-w.v)*Math.min(1,step*3.5)
   w.s+=w.v*w.dir*step;if(w.once&&w.s>=w.route.len){w.s=0;w.x=null;w.yaw=null;w.v=0;w.pause=1+5*w.p.seed;w.tape=null;[x,z,dx,dz]=on(w.route,0)}
   else if(w.s<=0&&!w.once||w.s>=w.route.len){w.s=clamp(w.s,0,w.route.len);w.dir*=-1;w.pause=.7+2.5*w.p.seed;w.v=0}
   ;[x,z,dx,dz]=on(w.route,w.s);const e=w.side*w.dir;w.lane=(w.lane??e)+(e-(w.lane??e))*Math.min(1,step*1.2)
   X=x-dz*w.lane;Z=z+dx*w.lane;w.hx=dx*w.dir;w.hz=dz*w.dir;want=Math.atan2(w.hx,w.hz);v=w.v
  }
  w.yaw=w.yaw==null?want:turnTo(w.yaw,want,step*4)
  const y=groundAt(X,Z);w.h=w.h==null?y:w.h+(y-w.h)*Math.min(1,step*9);drift=w.x==null||w.mate&&w.px==null?[0,0,0]:[X-(w.mate?w.px:w.x),0,Z-(w.mate?w.pz:w.z)]
  if(hyp(drift[0],drift[2])>1)drift=[0,0,0]
  if(w.mate){w.px=X;w.pz=Z}else{w.x=X;w.z=Z}
  if(away>reach)continue
  const ex=eye[0]-X,ez=eye[2]-Z,d=hyp(ex,ez),swing=clamp(.18+.2*v/w.p.size,.12,.58),stride=4*.84*w.p.size*sin(swing*(w.p.kind==='gran'?.7:w.p.skirt||w.p.top==='manCoat'?.82:1))
  w.phase+=v*step/stride*TAU
  let look=0;if(d<5){look=Math.atan2(ex,ez)-w.yaw;look=((look+PI)%TAU+TAU)%TAU-PI;look=Math.abs(look)<1.35?clamp(look,-1,1)*.8:0}w.look+=(look-w.look)*Math.min(1,step*3)
  const chat=w.mate?.35*Math.max(0,sin(time*.5+w.p.seed*30))*(w.beside*1>0?-1:1):0
  const rank=level(d),pace=d<10?1:d<22?2:d<45?3:d<75?5:d<110?8:11;w.nr??=Math.floor(w.p.seed*60)
  if(!seen(X,Z,1)){}else if(w.tape&&pace>1&&(frame+w.nr)%pace&&w.near_===rank&&holds(w.p))replay(w.tape,[X-w.tx,w.h-w.ty,Z-w.tz])
  else{tape=pace>1?w.tape??=[]:null;taped=0;w.near_=pace>1?rank:-1;w.tx=X;w.ty=w.h;w.tz=Z;figure(emit,w.p,[X,w.h,Z],w.yaw,{walk:v>.12?w.phase:null,swing,look:w.look||chat,push:w.pram>=0,time},rank);if(tape)tape.length=taped;tape=null}
  cast(d,X,Z,.21*w.p.girth,1.72*w.p.size)
  if(w.pram>=0&&seen(X,Z,2)){const px=X+sin(w.yaw)*1.12,pz=Z+cos(w.yaw)*1.12;place(m.prams[w.pram],px,w.h,pz,Math.atan2(-cos(w.yaw),sin(w.yaw)));cast(d,px,pz,.34,.95)}
 }
 drift=[0,0,0]
 let turnAt=0
 for(const q of company.shown?town.still:[]){
  turnAt++
  q.off=asleep(q.p)||!day&&q.mode==='sit';if(q.off)continue
  const ex=eye[0]-q.x,ez=eye[2]-q.z,d=hyp(ex,ez);if(d>reach)continue
  q.h??=groundAt(q.x,q.z);const turn=.35*sin(time*.23+q.p.seed*60)*(q.mode==='sit'?1:.6)
  let look=Math.atan2(ex,ez)-q.yaw;look=((look+PI)%TAU+TAU)%TAU-PI;const goal=d<4.5&&Math.abs(look)<1.4?clamp(look,-1.05,1.05)*.85:turn;q.look=(q.look??0)+(goal-(q.look??0))*Math.min(1,step*2.5)
  const speaks=q.talk!=null&&sin(time*.33+q.talk)>.55
  if(q.mode==='swim'){
   // Lengths of the lane, with a push off the wall at each end.
   const s=q.s=(time*q.pace+q.p.seed*90)%(2*q.len),back=s>q.len,u=back?2*q.len-s:s,x=q.x-q.len/2+u;if(seen(x,q.z,2))swimmer(emit,q.p,[x,q.h,q.z+(back?.55:-.55)],back?-PI/2:PI/2,{time,pace:q.pace},level(d));continue
  }
  if(q.mode==='lie'){
   // On the back, head on the pillow. Everything below the chest is under the blanket.
   if(!seen(q.x,q.z,2))continue
   sleeper(emit,q.p,[q.x,q.h,q.z],q.yaw,{look:q.look*.5},level(d));continue
  }
  // Whoever sits or stands far away is posed less often, the parts stay as they were in between.
  const pace=d<4?1:d<9?2:d<20?4:d<50?7:14
  const rank=level(d)
  if(!seen(q.x,q.z,1)){}else if(q.tape&&pace>1&&(frame+turnAt)%pace&&q.near_===rank&&holds(q.p))replay(q.tape)
  else{tape=q.tape??=[];taped=0;q.near_=rank;figure(emit,q.p,[q.x,q.h,q.z],q.yaw,{sit:q.mode==='sit',crouch:q.mode==='crouch',height:q.height,act:q.act??(q.act=q.mode==='sit'?['lap','clasp','lap','fold'][Math.floor(q.p.seed*37)%4]:q.mode==='stand'?['fold','hip','back','pocket','plain','plain'][Math.floor(q.p.seed*37)%6]:''),desk:q.desk,near:q.near,look:q.look,nod:speaks?.07*sin(time*5+q.talk):0,wave:speaks?(q.talk*10|0)%2:null,time},rank);tape.length=taped;tape=null}
  cast(d,q.x,q.z,.23*q.p.girth,(q.mode==='stand'?1.72:q.mode==='sit'?1.3:.9)*q.p.size)
 }
 const nearby=company.shown&&town.cars.length?town.walkers.filter(w=>!w.hidden&&!w.mate&&w.x!=null):[]
 for(const c of town.cars){
  const r=c.route,long=c.kind==='cars'?2.2:c.kind==='buses'?5.6:3.6
  let [x,z,dx,dz]=on(r,c.s),away=hyp(x-eye[0],z-eye[2])
  const hx=dx*c.dir,hz=dz*c.dir
  let goal=c.want*(c.kind==='cars'?1:.8)
  // Brake for the visitor on the road, for whoever drives ahead and for people on the carriageway.
  if(away<120){
   const slow=(X,Z,gap,room=1.7)=>{const ax=X-(c.x??x),az=Z-(c.z??z),ahead=ax*hx+az*hz,aside=Math.abs(ax*hz-az*hx);if(aside<room&&ahead>0&&ahead<gap+16)goal=Math.min(goal,Math.max(0,(ahead-gap)*.75))}
   if(eye[1]<6)slow(eye[0],eye[2],long+2.6)
   for(const o of town.cars)if(o!==c&&o.x!=null&&Math.abs(o.x-x)<30&&Math.abs(o.z-z)<30&&(o.route===r&&o.dir===c.dir||o.want<c.want))slow(o.x,o.z,long+4.2,1.5)
   if(eye[1]<60)for(const w of nearby)if(Math.abs(w.x-x)<16&&Math.abs(w.z-z)<16)slow(w.x,w.z,long+2,1.25)
  }
  if(goal===0){c.stuck=(c.stuck||0)+step;if(c.stuck>9&&away>6)goal=2.5}else if(c.v>3)c.stuck=0
  c.v+=clamp(goal-c.v,-6.5*step,1.7*step);c.s+=c.v*c.dir*step
  if(c.s<=0||c.s>=r.len){
   c.s=clamp(c.s,0,r.len);const back=on(r,c.dir>0?0:r.len)
   // Leave the scene only where nobody can see it.
   if(away>170&&hyp(back[0]-eye[0],back[1]-eye[2])>170){c.s=c.dir>0?0:r.len;c.x=null;c.yaw=null}else c.v=0
  }
  ;[x,z,dx,dz]=on(r,c.s);const o=c.off*c.dir,X=x-dz*o,Z=z+dx*o,want=Math.atan2(dz*c.dir,-dx*c.dir)
  const was=c.x;drift=was==null?[0,0,0]:[X-c.x,0,Z-c.z];if(hyp(drift[0],drift[2])>4)drift=[0,0,0];c.x=X;c.z=Z;c.yaw=c.yaw==null?want:turnTo(c.yaw,want,step*3.2)
  const d=hyp(X-eye[0],Z-eye[2]);if(d>(day?330:0))continue
  if(seen(X,Z,7))place(m[c.kind][c.which%m[c.kind].length],X,.036+.004*sin(time*9+c.which)*Math.min(1,c.v*.2),Z,c.yaw,d<70)
  const u=cos(c.yaw),v=-sin(c.yaw),n=Math.max(1,Math.round(long/.75));for(let i=-n;i<=n;i++)if(i%2===0||long<3)cast(d+Math.abs(i)*.2,X+u*i*long/n*.92,Z+v*i*long/n*.92,c.kind==='cars'?.8:1.2,c.kind==='cars'?1.25:2.9)
 }
 for(const f of day?town.flocks:[]){
  const d=hyp(f.x-eye[0],f.z-eye[2]);if(d>reach)continue
  if(d<4.6&&f.fly<=0){f.fly=1;f.t0=time;f.away=Math.atan2(f.x-eye[0],f.z-eye[2])}
  const T=f.fly>0?time-f.t0:0;if(T>26){f.fly=0}
  for(const b of f.birds){
   // Take off, circle once over the square, come back.
   const t=clamp(T-b.q*.6,0,24),k=t/24,rise=sin(Math.min(1,k)*PI),turn=f.away+k*TAU,r=rise*(16+9*b.q),airborne=t>0&&k<1
   const x=f.x+b.dx+sin(turn)*r,z=f.z+b.dz+cos(turn)*r,y=groundAt(f.x,f.z)+(airborne?Math.min(9+4*b.q,t*3.4)*Math.min(1,(24-t)*.4):0)
   const was=b.x;drift=was==null?[0,0,0]:[x-b.x,y-b.y,z-b.z];if(Math.hypot(...drift)>2)drift=[0,0,0]
   if(airborne&&was!=null&&hyp(drift[0],drift[2])>1e-4)b.a=Math.atan2(drift[0],drift[2])
   else if(!airborne){const beat=Math.floor(time*.45+b.t);if(beat!==b.beat){b.beat=beat;b.goal=b.a+sin(beat*7.7+b.q*40)*1.4}b.a=turnTo(b.a,b.goal??b.a,step*3)}
   b.x=x;b.y=y;b.z=z
   const peck=airborne?0:Math.max(0,sin(time*2.6+b.t*5))**4*.55,body=rot(b.a,peck),grey=s(b.q<.2?0xb9b4ad:b.q<.55?0x5d6570:0x767c86,55,.6,0,0)
   emit('bird',body,[x,y+.0,z],grey)
   const flap=airborne?sin(time*19+b.q*30)*.95+.15:-1.42
   for(const e of [1,-1]){const h=rot(b.a+(e>0?0:PI),0,flap),w=airborne?1:.5;emit('birdWing',e>0?[h[0].map(v=>v*w),h[1],h[2]]:[h[0].map(v=>v*w),h[1],h[2].map(v=>v)],[x+cos(b.a)*.045*e,y+.15,z-sin(b.a)*.045*e],grey)}
  }
 }
 drift=[0,0,0]
 shades.sort((a,b)=>a[0]-b[0]);for(const q of shades.slice(0,24))capsules.push(q.slice(1))
 return {sets,capsules}
}
/** Everything that shines on the squares and along the roads, read from the finished scene. */
export function lanterns(sets){
 const out=[],take=(a,size,power)=>{for(let i=0;a&&i<a.length;i+=20){const w=Math.hypot(a[i],a[i+1],a[i+2]),h=Math.hypot(a[i+4],a[i+5],a[i+6]);if(a[i+11]>.3&&size(w,h,Math.hypot(a[i+8],a[i+9],a[i+10])))out.push([a[i+12],a[i+13],a[i+14],power])}}
 take(sets.globe,(w,h)=>w>.45&&w<.95&&Math.abs(w-h)<.05,17);take(sets.box,(w,h,d)=>Math.abs(w-.19)<.01&&h<.03&&Math.abs(d-.5)<.02,46)
 return out
}
const most=14
/** The nearest lamps. The farthest of them fade so that none pops in while walking. */
export function shining(list,eye,dir){
 const near=[];for(const l of list){const x=l[0]-eye[0],z=l[2]-eye[2],d=hyp(x,z);if(d<110&&x*dir[0]+z*dir[2]>-28)near.push([d,l])}
 near.sort((a,b)=>a[0]-b[0]);const edge=near[most]?.[0]??110
 return near.slice(0,most).map(([d,l])=>[l[0],l[1],l[2],l[3]*clamp((edge-d)/9,0,1)])
}
// Only two to four sources can play at once. Keep a small ordered list
// instead of allocating and sorting distances for the entire district.
function closestSources(list,eye,count,radius,eligible){
 const found=[],distances=[]
 for(const source of list){
   if(source.x==null||eligible&&!eligible(source))continue
   const d=hyp(source.x-eye[0],source.z-eye[2])
   if(!(d<radius)||found.length===count&&d>=distances[count-1])continue
   let i=Math.min(found.length,count-1)
   while(i>0&&distances[i-1]>d){
     distances[i]=distances[i-1]
     found[i]=found[i-1]
     i--
   }
   distances[i]=d
   found[i]=source
 }
 return found
}
const speaking=q=>q.talk!=null&&!q.off
const walking=w=>!w.hidden&&w.v>.2
/** Where a voice or an engine should be heard: the nearest few sources. */
export function heard(town,eye){
 const cars=town.dark?[]:closestSources(town.idling||town.cars,eye,3,70)
   .map(c=>({x:c.x,z:c.z,v:c.v||0,big:c.kind!=='cars'}))
 const voices=[],steps=[]
 if(company.shown){
   for(const q of closestSources(town.still,eye,4,70,speaking)){
     voices.push({id:q.p.seed,x:q.x,y:(q.h||0)+1.45,z:q.z,child:q.p.child,woman:q.p.kind==='woman'||q.p.kind==='gran'})
   }
   for(const w of closestSources(town.walkers,eye,2,11,walking)){
     const k=Math.floor(w.phase/Math.PI)
     if(w.step!==k)steps.push({x:w.x,y:w.h,z:w.z,hard:w.p.pump})
     w.step=k
   }
 }
 return {cars,voices,steps}
}
