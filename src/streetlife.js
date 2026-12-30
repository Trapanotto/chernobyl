// Everyday objects between the blocks: benches, prams, playgrounds, washing lines, flower beds and parked cars.
// The kinds follow photographs of the town in the early eighties. Their exact positions are invented.
import {surface as s,tint} from './geometry.js'
import {rng,sin,cos,PI,TAU,rot} from './math.js'
import {tile,indexBounds} from './spatial.js'
import {sedan} from './palace-exterior.js'
const H=PI/2
const concrete=s(0xa09e94,0,.8,.05,.16),timber=s(0x8a5f3c,27,.62,.05,.4),chrome=s(0xb9bdbd,2,.27,.75,.5),rubber=s(0x232324,9,.8,.03,.4)
const dark=s(0x3a3f40,2,.5,.3,.6),sand=s(0xb59d72,1,.95,0,.5),soil=s(0x4a392a,5,.97,0,.6),rust=s(0x7c4a2e,22,.8,.3,.4),grey=s(0x8d8776,27,.88,.02,.4)
const enamel=c=>s(c,3,.42,.12,.4),paints=[0x2f6ea5,0xb23a2c,0xe0ac35,0x3f8a56,0xd8d6c6].map(enamel)
const cars=[0xb74d32,0x86aba3,0xd9ccaa,0x3f5b74,0x7d8f63,0xc9c5b6,0x8f2f28,0x5c7f9a,0xd6a445,0xe2e0d6]
const reach={bench:1.05,pram:.7,bicycle:.95,car:0,swing:0,climber:1.45,sandbox:1.9,truck:0,washing:0,bed:1.25,bin:.3,slide:0,motorbike:1.1,beater:0,dumpster:0,garden:0,board:0,substation:0,postbox:.4,column:.85,sign:.12,domino:1.15,dovecote:1.25,tennis:0,bars:0,hedge:0,logs:0,pump:.4,busstop:0}
/** Extent of long objects along and across their own axis. */
const box={car:[2.3,.95],swing:[1.75,.3],truck:[2.3,.95],washing:[3.3,.25],slide:[2.1,.45],beater:[1.6,.2],dumpster:[2.6,1.1],garden:[2.9,.75],board:[1.05,.2],substation:[2.5,1.9],tennis:[1.45,.85],bars:[2.3,.25],hedge:[3.2,.55],logs:[1.3,.6],busstop:[2.5,1.05]}
// Largest centre distance contributed by an object in a clearance query.
const maxReach=Math.max(...Object.values(reach),...Object.values(box).map(([u])=>u))
// Pause between independent lots or road segments, never inside a placement.
export function* layout({houses,roads,free}){
 const R=rng(26041),items=[],bins=new Map(),cell=(x,z)=>Math.floor(x/16)*65536+Math.floor(z/16),none=[],around=new Map()
 // Most trees and kerbs need only their own cell and one neighbour.
 // Keep the original 3 × 3 neighbourhood for wide layout queries.
 function near(x,z,r){
   const span=Math.min(16,r+maxReach)
   const right=Math.floor((x+span)/16),top=Math.floor((z-span)/16),bottom=Math.floor((z+span)/16)
   for(let i=Math.floor((x-span)/16);i<=right;i++)for(let j=top;j<=bottom;j++){
     const bucket=bins.get(i*65536+j)
     if(!bucket)continue
     for(const o of bucket){
       const dx=o.x-x,dz=o.z-z,l=r+(box[o.kind]?.[0]??reach[o.kind])
       if(l>0&&dx*dx+dz*dz<l*l)return true
     }
   }
   return false
 }
 // Index the rotated footprint once. A collision query then visits just
 // the objects that overlap its cell, including across negative coordinates.
 const stride=8
 function footprint(kind,x,z,c,s){
   const e=box[kind],u=e?e[0]:kind==='bench'?.95:0,v=e?e[1]:.35,r=reach[kind]*.8
   const dx=u?Math.abs(c)*u+Math.abs(s)*v:r,dz=u?Math.abs(s)*u+Math.abs(c)*v:r
   indexBounds(around,{x,z,c,s,u,v,r:r*r},x-dx,z-dz,x+dx,z+dz,stride)
 }
 const square=(x,z)=>Math.floor(x/24)*65536+Math.floor(z/24),doors=new Map()
 for(const {entry:e} of houses)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=square(e.out.x+i*5,e.out.z+j*5);doors.has(k)||doors.set(k,[]);if(!doors.get(k).includes(e))doors.get(k).push(e)}
 function put(kind,x,z,a,clear=0,seed=R()){
   const [u,v]=box[kind]||[reach[kind],reach[kind]]
   const entries=doors.get(square(x,z))
   if(entries)for(const e of entries)if(Math.hypot(e.out.x-x,e.out.z-z)<Math.max(u,v)+1.15)return false
   // Reject occupied cells before the fifteen footprint samples.
   if(near(x,z,Math.max(u,v)+.25))return false
   const c=cos(a),s=sin(a)
   // Check both ends before the interior, keeping the same 15 samples.
   for(let h=0;h<5;h++)for(let j=-1;j<=1;j++){
     const i=h===0?-2:h===1?2:h-3
     const p=i/2*(u+.35+clear),q=j*(v+.35+clear)
     if(!free(x+c*p+s*q,z-s*p+c*q))return false
   }
   footprint(kind,x,z,c,s)
   const o={kind,x,z,a,seed};items.push(o);const k=cell(x,z);bins.has(k)||bins.set(k,[]);bins.get(k).push(o);return true
 }
 const strips=new Map()
 for(const [w,p] of roads)for(let i=2;i<p.length;i+=2){
   yield
   const x=p[i-2],z=p[i-1],u=p[i],v=p[i+1];if(Math.abs(x)>1700||Math.abs(z)>1700)continue
   const dx=u-x,dz=v-z,length2=dx*dx+dz*dz
   if(!length2)continue
   const q={x,z,dx,dz,length2,half:w/2},n=Math.ceil(Math.hypot(dx,dz)/20)+1,seen=new Set()
   for(let j=0;j<=n;j++)for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const k=square(x+(u-x)*j/n+a*24,z+(v-z)*j/n+c*24);if(!seen.has(k)){seen.add(k);strips.has(k)||strips.set(k,[]);strips.get(k).push(q)}}}
 // Many candidate positions query the same road. Project onto the
 // cached segment and compare squared distances without an array per test.
 function lane(x,z,margin){
   const list=strips.get(square(x,z))
   if(!list)return false
   for(let i=0;i<list.length;i++){
     const road=list[i],u=x-road.x,v=z-road.z
     const t=Math.max(0,Math.min(1,(u*road.dx+v*road.dz)/road.length2))
     const dx=u-t*road.dx,dz=v-t*road.dz,r=road.half+margin
     if(dx*dx+dz*dz<r*r)return true
   }
   return false
 }
 for(const b of houses){
   yield
   if(b.n<4||b.type==='industrial'||Math.hypot(b.l,b.t)>1700)continue
   const {x,z,a}=b.entry,at=(u,v)=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v]
   // The bench beside the door, turned towards the path.
   for(const k of [-1,1])if(R()<.8){const q=at(k*3.3,1.5);if(!lane(...q,.5))put('bench',...q,a)}
   put('bin',...at(4.9,1.2),a)
   const things=['pram','bicycle','bicycle','motorbike','pram']
   for(const k of [-1,1])if(R()<.62)put(things[Math.floor(R()*5)],...at(k*(5.6+R()*1.6),1.75+R()*.4),a+(R()-.5)*.5)
   for(let j=0;j<3;j++){const q=at((R()<.5?-1:1)*(8+R()*9),1.9);if(!lane(...q,1.4))put('bed',...q,a)}
   // A play area in the first open patch of the yard.
   let spot=null
   for(const d of [22,30,17,38])for(const u of [0,14,-14,26,-26]){
     if(spot)break
     const [X,Z]=at(u,d);let ok=!near(X,Z,13)
     for(let i=0;ok&&i<12;i++)for(const r of [4,9])if(lane(X+sin(i*PI/6)*r,Z+cos(i*PI/6)*r,.6)||!free(X+sin(i*PI/6)*r,Z+cos(i*PI/6)*r)){ok=false;break}
     if(ok)spot=[X,Z]
   }
   if(spot){
     const [X,Z]=spot,t=a+Math.round(R()*3)*H,on=(k,u,v,r=0)=>put(k,X+cos(t)*u+sin(t)*v,Z-sin(t)*u+cos(t)*v,t+r)
     on('sandbox',-3.6,2.6);on(R()<.5?'climber':'slide',3.4,3.1);on('swing',-3.2,-3.8);on('truck',3.6,-2.4,R()*.4);on('bench',0,6.6,PI);on('bench',7.4,0,-H);for(const q of [[0,-10],[0,12],[-11,0,H],[12,0,H],[-6,-11],[6,13]])if(on('washing',...q))break
   }
 }
 // Traffic of a quiet town: cars at the kerb, more of them close to the centre.
 for(const [w,p] of roads)if(w>5)for(let i=2;i<p.length;i+=2){
   yield

   const [x,z,u,v]=p.slice(i-2,i+2),len=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x);if(len<14)continue
   for(let d=9+R()*50;d<len-7;d+=26+R()*85){
     const X=x+(u-x)*d/len,Z=z+(v-z)*d/len,far=Math.hypot(X-150,Z-120);if(far>950||R()<far/1300)continue
     const side=R()<.5?-1:1,off=side*(w/2-1.25);put('car',X+sin(a)*off,Z+cos(a)*off,a+(side>0?0:PI),-.3)
   }
 }
 // Bus stops on the wide streets, a few hundred metres apart.
 {const stops=[];for(const [w,p] of roads)if(w>=7)for(let i=2;i<p.length;i+=2){
   yield
   const [x,z,u,v]=p.slice(i-2,i+2),len=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x);if(len<24)continue
  for(let d=12;d<len-10;d+=9){const side=(d/9|0)%2?1:-1,X=x+(u-x)*d/len+sin(a)*side*(w/2+2.9),Z=z+(v-z)*d/len+cos(a)*side*(w/2+2.9);if(Math.hypot(X-120,Z-60)>850||stops.some(q=>Math.hypot(q[0]-X,q[1]-Z)<185)||lane(X,Z,1.2))continue
   if(put('busstop',X,Z,a+(side>0?PI:0),.1))stops.push([X,Z])}}}
 // Front gardens, notice boards, carpet frames, bins and transformer houses in the yards.
 let blockNo=0
 for(const b of houses){
   yield
   if(b.n<4||b.type==='industrial'||Math.hypot(b.l-150,b.t-120)>1150)continue
   const {x,z,a}=b.entry,at=(u,v)=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v];blockNo++
   for(let u=11;u<34;u+=6.6)for(const k of [-1,1]){const q=at(k*u,1.75);if(!lane(...q,.8)&&R()<.85)put('garden',...q,a,-.2)}
   put('board',...at(-3.2,3.4),a+H)
   const spread=(kind,dist,turn=0)=>{for(let i=0;i<14;i++){const q=at((R()-.5)*44,dist+R()*16);if(!lane(...q,2.2)&&put(kind,...q,a+turn,.5))return true}}
   spread('beater',14);if(blockNo%2)spread('dumpster',20,H);if(blockNo%5===2)spread('substation',24);if(blockNo%3===0)put('postbox',...at(7.4,2.6),a);if(blockNo%4===1)spread('column',12)
 }
 for(const [w,p] of roads)if(w>5)for(let i=2;i<p.length;i+=2){
   yield

   const [x,z,u,v]=p.slice(i-2,i+2),len=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x);if(len<30||Math.hypot((x+u)/2-150,(z+v)/2-120)>1000)continue
   for(const [d,side] of [[9,1],[len-9,-1]])put('sign',x+(u-x)*d/len+sin(a)*side*(w/2+.7),z+(v-z)*d/len+cos(a)*side*(w/2+.7),a+side*H)
 }
 // What filled the open lawns between the blocks: domino table, table tennis, bars, a dovecote, hedges.
 const Y=rng(51977);let yard=0
 for(const b of houses){
   yield
   if(b.n<4||b.type==='industrial'||Math.hypot(b.l-150,b.t-120)>1250)continue
   const {x,z,a}=b.entry,at=(u,v)=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v],n=yard++
   const lay=(kind,from,span,turn=0,tries=18)=>{for(let i=0;i<tries;i++){const q=at((Y()-.5)*56,from+Y()*span);if(!lane(...q,2)&&put(kind,...q,a+turn,.3,Y()))return true}}
   lay('domino',9,18,Y()*3);if(n%2)lay('tennis',16,22);if(n%3!==1)lay('bars',12,24,Y()*2);if(n%4===2)lay('dovecote',24,20);if(n%3===0)lay('logs',8,20,Y()*3);if(n%2===0)lay('pump',7,12)
   if(n%3===1)lay('domino',26,18,Y()*3)
   // A hedge in one line, broken by the way to the door.
   const v=6.4+Y()*1.4;for(let u=-25.6;u<26;u+=6.4)if(Math.abs(u)>4){const q=at(u,v);if(!lane(...q,1.2))put('hedge',...q,a,-.3,Y())}
 }
 // Forecourts of shops, schools, the clinic: beds with benches back to back, bins, a poster column, prams and bicycles by the wall.
 const V=rng(33911);for(const b of houses){
   yield
  if(!b.entry||b.n>=4&&b.type==='apartments'||b.type==='industrial'||b.type==='greenhouse'||b.r-b.l<14||Math.hypot(b.l-130,b.t-60)>850)continue
  const {x,z,a}=b.entry,at=(u,v)=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v],lay=(kind,u,v,turn=0)=>{const q=at(u,v);return !lane(...q,1.4)&&put(kind,...q,a+turn,.1,V())}
  for(const u of [-26,-17,-8.5,8.5,17,26])for(const v of [8.5,17,26])if(V()<.62&&lay('bed',u,v)){lay('bench',u,v-2.5,PI);if(V()<.6)lay('bench',u,v+2.5);if(V()<.4)lay('bin',u+1.9,v-2.4)}
  lay('column',5,11);lay('pram',-3.4,2.1,V());lay('pram',-5,2.2,V());lay('bicycle',4,1.6,H);lay('bicycle',5.2,1.7,H);if(V()<.5)lay('board',-6.4,5,0)
 }
 // Meeting places on the wide lawns of the centre: benches round a table, a sandpit, washing, a swing.
 const G=rng(80451);for(let i=0,k=0;i<9000&&k<150;i++){
  yield
  const t=G()*PI*2,q=60+G()*560,x=110+sin(t)*q,z=20+cos(t)*q,a=G()*PI*2,at=(u,v)=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v]
  if(lane(x,z,7)||near(x,z,11))continue
  const lay=(kind,u,v,turn=0)=>{const p=at(u,v);return !lane(...p,2)&&put(kind,...p,a+turn,.2,G())},sort=k%5
  if(!lay(['domino','sandbox','washing','swing','tennis'][sort],0,0))continue
  k++;lay('bench',0,-3.6);lay('bench',sort===2?-4.6:3.9,0,-H);lay('bin',1.7,-3.7);if(sort===1)lay('climber',-4.6,1);if(sort===2)lay('washing',0,3.4);if(sort===3)lay('slide',4.6,4)
 }
 // Hedges along the pavements.
 for(const [w,p] of roads)if(w>5)for(let i=2;i<p.length;i+=2){
   yield

   const [x,z,u,v]=p.slice(i-2,i+2),len=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x);if(len<20||Math.hypot((x+u)/2-150,(z+v)/2-120)>850)continue
   for(const side of [-1,1]){if(Y()<.45)continue;for(let d=8;d<len-6;d+=6.4){const X=x+(u-x)*d/len+sin(a)*side*(w/2+4.6),Z=z+(v-z)*d/len+cos(a)*side*(w/2+4.6);if(!lane(X,Z,1.6))put('hedge',X,Z,a,-.2,Y())}}
 }
 // Long tulip beds on the central strip of the boulevard.
 return {items,near,blocked(x,z){
   const list=around.get(tile(x,z,stride))||none
   for(let k=0;k<list.length;k++){
     const o=list[k],dx=x-o.x,dz=z-o.z
     if(o.u){if(Math.abs(dx*o.c-dz*o.s)<o.u&&Math.abs(dx*o.s+dz*o.c)<o.v)return true}
     else if(dx*dx+dz*dz<o.r)return true
   }
   return false
 }}
}
function wheel(b,x,y,z,r,w,late){
 b.cyl(x,y,z,r,w,rubber,rot(0,H),'ring')
 b.cyl(x,y,z,.026,w*1.6,late?rust:chrome,rot(0,H),'pipe')
 for(let i=0;i<8;i++){const a=i*TAU/8;b.link([x,y,z],[x+cos(a)*r*.9,y+sin(a)*r*.9,z],.005,late?rust:chrome)}
}
const build={
 bench(b){
   for(const k of [-1,1]){b.box(k*.68,.22,0,.1,.44,.42,concrete);b.link([k*.68,.42,-.16],[k*.68,.86,-.27],.05,dark,.03)}
   for(let i=0;i<4;i++)b.box(0,.46,-.15+i*.11,1.75,.035,.09,this.wood)
   for(let i=0;i<2;i++)b.box(0,.68+i*.14,-.235-i*.035,1.75,.095,.03,this.wood,rot(0,-.22))
 },
 // Shelter of concrete slabs with a mosaic on the back wall, bench, litter bin and the post with the timetable.
 busstop(b,o){
   const R=rng(31+Math.floor(o.seed*1e6)),late=this.late,cast=s(late?0x8c887c:0xb9b5a8,late?7:12,.85,.02,.4),hues=[[0x2f6ea5,0x8fb6cc,0xe3d9bd,0xc9482f],[0xd6a13a,0xb5452e,0x3e7466,0xe6dfca],[0x3b7a57,0xd9c27a,0x2f5a80,0xe6e0d0]][Math.floor(R()*3)].map(c=>s(late?c-0x1a1a18&0xffffff:c,8,.4,.02,1))
   b.box(0,.05,.2,5.2,.1,2.3,cast);b.box(0,1.28,-.78,4.7,2.4,.14,cast);for(const k of [-1,1])b.box(k*2.3,1.28,-.28,.14,2.4,1.1,cast);b.box(0,2.56,.08,5.3,.16,2.2,cast,rot(0,-.045));b.box(0,2.6,1.17,5.3,.24,.06,this.paint(0),rot(0,-.045))
   // Mosaic: sun, waves and a bird, laid in squares of a hand's width.
   for(let i=0;i<36;i++)for(let j=0;j<17;j++){if(late&&R()<.2)continue;const x=(i-17.5)*.122,y=.36+j*.122,sun=Math.hypot(x-1.05,y-1.72),wave=.75+.16*sin(x*3.1),wing=Math.abs(y-1.62-.32*Math.abs(x+.75)**1.3+.02)<.09&&Math.abs(x+.75)<.75
     b.box(x,y,-.704,.114,.114,.014,hues[wing?3:sun<.34?0:sun<.62&&(i+j)%2?2:y<wave?(j%2?0:1):y<wave+.14?3:2])}
   for(const k of [-1.5,0,1.5])b.box(k,.27,-.32,.1,.36,.34,cast);for(let i=0;i<4;i++)b.box(0,.47,-.47+i*.1,3.9,.035,.08,this.wood)
   b.cyl(2.75,1.45,1.05,.032,2.9,this.paint(4));b.box(2.75,2.62,1.05,.5,.42,.03,this.paint(2));b.box(2.75,1.62,1.075,.3,.44,.02,this.paint(4));b.sign(2.75,1.62,1.088,.27,.4,107)
   b.cyl(-2.8,.33,.7,.18,.56,this.paint(3),undefined,'tube');b.box(1.55,1.5,-.69,.3,.42,.006,s(0xe8e2cf,3,.8));b.box(1.1,1.58,-.69,.22,.3,.006,s(0xd9d2b8,3,.8),rot(0,0,.05))
   if(!late)for(let i=0;i<9;i++)b.cyl(-1.9+R()*4.4,.104,.2+R()*.9,.004,.03,s(0xd8cfb8,3,.8),rot(R()*6,0,H))
 },
 bin(b){b.cyl(0,.33,0,.2,.56,this.paint(3),rot(0,.0),'tube');b.cyl(0,.05,0,.23,.1,concrete);b.cyl(0,.612,0,.17,.012,dark)},
 pram(b,o){
   const cloth=s([0x9d2f2a,0x2e4d7a,0x8d8a5e,0xc05a33][Math.floor(o.seed*4)],28,.8,.02,.5)
   for(const x of [-.33,.33])for(const z of [-.24,.24])wheel(b,x,.2,z,.2,.03)
   for(const z of [-.24,.24]){b.link([-.33,.2,z],[.02,.44,z],.018,chrome);b.link([.33,.2,z],[-.02,.44,z],.018,chrome)}
   b.shape('pad',0,.64,0,.96,.34,.44,cloth);b.shape('pad',-.02,.79,0,.82,.08,.4,s(0xe9e3d2,28,.9,.01,.5))
   for(let i=0;i<5;i++){const a=.1+i*.33;b.shape('pad',.24+.24*cos(a),.76+.27*sin(a),0,.2,.06,.46,cloth,rot(0,0,a+H))}
   for(const z of [-.21,.21])b.link([-.42,.7,z],[-.74,.98,z],.02,chrome);b.link([-.74,.98,-.21],[-.74,.98,.21],.03,dark)
 },
 bicycle(b,o){
   const paint=this.paint(Math.floor(o.seed*4))
   b.group(0,0,0,rot(0,.13),()=>{
     for(const x of [-.52,.52])wheel(b,x,.34,0,.34,.032)
     const A=[-.52,.34,0],P=[-.08,.3,0],Q=[-.2,.8,0],F=[.36,.84,0],G=[.31,.62,0]
     for(const [p,q] of [[A,P],[A,Q],[P,Q],[Q,F],[P,G]])b.link(p,q,.028,paint)
     b.link([.39,.93,0],[.52,.34,0],.026,paint);b.link(Q,[-.23,.92,0],.022,chrome);b.shape('pad',-.23,.95,0,.27,.07,.16,rubber)
     b.link([.38,.95,-.27],[.38,.95,.27],.022,chrome);for(const k of [-1,1])b.link([.38,.95,k*.27],[.26,.93,k*.29],.03,rubber)
     b.cyl(-.08,.3,.03,.09,.01,chrome,rot(0,H));for(const k of [-1,1])b.box(-.08+k*.12,.3+k*.1,k*.09,.08,.02,.07,rubber)
     b.box(-.55,.72,0,.34,.015,.13,chrome);b.link([-.18,.02,.16],[-.1,.28,.03],.014,chrome)
   })
 },
 motorbike(b,o){
   const paint=this.paint([1,0,3,1][Math.floor(o.seed*4)])
   b.group(0,0,0,rot(0,.1),()=>{
     for(const x of [-.66,.68]){wheel(b,x,.32,0,.32,.09);b.shape('pad',x,.6,0,.5,.09,.15,paint)}
     b.shape('globe',.14,.8,0,.62,.32,.3,paint);b.shape('pad',-.36,.82,0,.72,.13,.27,rubber);b.box(.02,.42,0,.34,.36,.22,chrome);b.cyl(.02,.62,0,.09,.14,dark)
     for(const k of [-1,1]){b.link([.68,.32,k*.08],[.46,.94,k*.08],.04,chrome);b.link([-.1,.3,k*.16],[-.95,.36,k*.18],.07,chrome);b.link([.42,1.02,0],[.32,1.04,k*.34],.028,chrome)}
     b.link([-.66,.32,0],[.02,.3,0],.05,dark);b.link([.42,.9,0],[-.6,.74,0],.05,dark)
     b.cyl(.58,.93,0,.1,.13,chrome,rot(0,0,H));b.cyl(.65,.93,0,.085,.01,s(0xf3efe0,3,.15,.1),rot(0,0,H));b.link([-.05,.02,-.24],[.02,.3,-.1],.025,dark)
   })
 },
 bed(b,o){
   const R=rng(1+Math.floor(o.seed*1e6)),tones=[0xc0251c,0xe3b32a,0xd9cfc0,0xb0243f]
   b.shape('tube',0,.02,0,2.3,.13,2.3,concrete);b.shape('tube',0,.06,0,2.08,.12,2.08,soil)
   if(this.late){for(let i=0;i<7;i++)b.sign((R()-.5)*1.5,.4,(R()-.5)*1.5,.9,.7,96+i%4,rot(R()*TAU));return}
   const k=Math.floor(R()*3),c=tones[Math.floor(o.seed*4)%4],r=rot(R()*TAU)
   b.shape('bedLeaves'+k,0,.11,0,1,1,1,s(0x5b8449,3,.7),r);b.shape('bedBlooms'+k,0,.11,0,1,1,1,s(c,3,.55),r)
 },
 sandbox(b){
   b.box(0,.05,0,2.6,.1,2.6,sand)
   for(let i=0;i<4;i++)b.group(0,0,0,rot(i*H),()=>{b.box(0,.14,1.33,2.8,.28,.06,this.wood);b.box(0,.29,1.33,2.8,.035,.2,this.wood)})
   // The painted mushroom that shades every Soviet sand pit.
   b.cyl(.2,1.05,-.2,.065,2.1,this.paint(4));for(let i=0;i<9;i++)b.cyl(.2,2.0+i*.052,-.2,.97*Math.sqrt(1-(i/9.3)**2),.054,this.paint(1),undefined,'tube');b.cyl(.2,1.965,-.2,.93,.02,this.paint(4),undefined,'tube')
   for(let i=0;i<9;i++){const a=i*2.4,r=.36+.06*(i%4);{const q=r*1.35;b.shape('globe',.2+cos(a)*q,1.99+.47*Math.sqrt(1-(q/.97)**2),-.2+sin(a)*q,.2,.05,.2,this.paint(4),rot(PI/2-a,q*.55))}}
 },
 swing(b){
   for(const k of [-1,1])for(const j of [-1,1])b.link([k*1.6,0,j*.75],[k*1.45,2.15,0],.06,this.paint(0))
   b.link([-1.5,2.15,0],[1.5,2.15,0],.065,this.paint(0))
   for(const u of [-.65,.65]){for(const k of [-1,1])b.link([u+k*.2,2.13,0],[u+k*.2,.5,this.late?.05*k:0],.016,dark);b.box(u,.5,0,.5,.035,.2,this.wood,rot(0,0,this.late?.1:0))}
 },
 climber(b){
   const n=8;for(let i=0;i<n;i++){const a=i*TAU/n,c=(i+1)*TAU/n,at=(t,q)=>[1.35*cos(q)*cos(t),1.5*sin(t),1.35*cos(t)*sin(q)]
     for(let j=0;j<4;j++){b.link(at(j*H/4,a),at((j+1)*H/4,a),.034,this.paint(i%4));if(j)b.link(at(j*H/4,a),at(j*H/4,c),.03,this.paint((i+j)%4))}}
 },
 slide(b){
   for(const k of [-1,1]){b.link([-1.7,0,k*.27],[-.75,1.7,k*.27],.05,this.paint(3));b.link([-.35,0,k*.27],[-.35,1.7,k*.27],.05,this.paint(3));b.link([-.35,1.72,k*.25],[1.7,.3,k*.25],.05,this.paint(1),.2);b.link([-.75,2.35,k*.27],[-.75,1.7,k*.27],.04,this.paint(3));b.link([-.75,2.35,k*.27],[-.35,2.3,k*.27],.04,this.paint(3));b.link([-.35,2.3,k*.27],[-.35,1.7,k*.27],.04,this.paint(3))}
   for(let i=1;i<7;i++)b.link([-1.7+i*.136,i*.243,-.27],[-1.7+i*.136,i*.243,.27],.034,this.paint(2))
   b.box(-.55,1.68,0,.5,.04,.52,this.wood);b.link([-.35,1.68,0],[1.72,.27,0],.02,this.late?rust:chrome,.48);b.link([1.7,.27,0],[1.98,.24,0],.02,this.late?rust:chrome,.48)
 },
 // A low fence, shrubs and whatever the residents have planted under their windows.
 garden(b,o){
   const R=rng(5+Math.floor(o.seed*1e6)),m=this.late?rust:this.paint(3),tones=[0xc0251c,0xe3b32a,0xd86a8a,0xd9cfc0]
   b.box(0,.02,0,5.7,.1,1.4,soil)
   for(const z of [.7])for(const y of [.2,.44])b.box(0,y,z,5.7,.03,.025,m);for(const x of [-2.85,2.85])for(const y of [.2,.44])b.box(x,y,0,.025,.03,1.4,m)
   for(let x=-2.8;x<2.85;x+=.187)b.box(x,.3,.71,.035,.52,.018,m);for(const x of [-2.85,2.85])for(let z=-.6;z<.7;z+=.2)b.box(x,.3,z,.018,.52,.035,m)
   for(const x of [-2,-.3,1.5])if(R()<.8)b.tree('shrub',x,.04,-.15,.7+R()*.7,{seed:R()*97,tint:this.late?[.9,.8,.65]:[1,1.08,.85]})
   if(!this.late)for(let i=0;i<26;i++){const x=(R()-.5)*5.3,z=(R()-.3)*.9,h=.16+R()*.16;b.link([x,.05,z],[x,h,z],.012,s(0x4c7a3a,3,.8));b.shape('globe',x,h+.02,z,.07,.075,.07,s(tones[Math.floor(o.seed*4+(i%7===0))%4],3,.6));b.shape('pillow',x,.1,z,.13,.12,.13,s(0x51803d,3,.8))}
 },
 board(b){
   for(const k of [-.85,.85])b.box(k,1,0,.07,2,.07,this.paint(0));b.box(0,1.45,0,1.7,1.05,.05,this.wood);b.box(0,2.06,.06,1.95,.05,.36,this.late?rust:chrome,rot(0,.2))
   for(let i=0;i<9;i++)if(!this.late||i%3===0)b.box(-.62+(i%5)*.31,1.68-Math.floor(i/5)*.44,.032+i*.0005,.24,.34,.004,[s(0xe9e6da,3,.8),s(0xd9cf9e,3,.8),s(0xe3d8d2,3,.8)][i%3],rot(0,0,.05*sin(i*7)));b.sign(.62,1.24,.04,.3,.3,107,undefined,.2)
 },
 // The frame for beating carpets, with a runner on it.
 beater(b,o){
   const m=this.late?rust:this.paint(3);for(const k of [-1.4,1.4]){b.cyl(k,.9,0,.035,1.8,m);b.cyl(k,.04,0,.12,.08,concrete)}for(const y of [1.2,1.78])b.link([-1.4,y,0],[1.4,y,0],.05,m)
   if(!this.late&&o.seed<.7){const c=[0x8e2a2a,0x5a3b2c,0x2f4a63][Math.floor(o.seed*4)%3];for(const [w,k,e] of [[1.25,1,0],[1.0,1.35,.004],[.72,.8,.008]])for(const z of [-.045,.045])b.box(.1,1.22,z+Math.sign(z)*e,w,1.16,.012,tint(s(c,28,.95,0,.6),k));b.box(.1,1.81,0,1.25,.02,.12,s(c,28,.95,0,.6))}
 },
 dumpster(b,o){
   const m=this.late?rust:s(0x55705a,3,.6,.2,.4);b.box(0,.0,0,5.4,.1,2.3,concrete);for(const [x,z,w,d] of [[0,-1.1,5.4,.09],[-2.66,0,.09,2.2],[2.66,0,.09,2.2]])b.box(x,.75,z,w,1.5,d,concrete)
   for(const x of [-1.7,0,1.7]){b.box(x,.68,-.2,1.25,1,.95,m);b.box(x,1.2,-.2,1.32,.06,1.02,tint(m,.8));for(const z of [-.55,0,.55])b.box(x+z,.68,.29,.06,1,.04,tint(m,.85));for(const k of [-.45,.45])b.cyl(x+k,.12,.1,.09,.06,rubber,rot(0,0,H),'tube')
     if(!this.late)b.shape('pillow',x+.1,1.24,-.15,1,.34,.75,s(0x8d877a,28,.9,0,.6))}
   for(let i=0;i<7;i++)b.box(-2.3+i*.71+.2*sin(i*5),.07,.75+.2*cos(i*3),.12+.05*(i%3),.02,.16,[s(0xd9d5c6,3,.8),s(0x9c7748,27,.8),s(0x8e9aa0,3,.5)][i%3],rot(i*1.7))
 },
 postbox(b){const m=this.late?rust:s(0x2a5f9e,3,.4,.2,.5);b.box(0,1.1,0,.46,.62,.32,m);b.shape('pad',0,1.45,0,.5,.12,.36,m);b.box(0,1.28,.165,.3,.035,.01,dark);b.box(0,1.02,.165,.3,.2,.008,s(0xe6e4da,3,.7));b.cyl(0,.4,0,.035,.8,dark);b.cyl(0,.03,0,.16,.06,concrete)},
 // Poster column.
 column(b,o){
   b.cyl(0,.14,0,.78,.28,concrete,undefined,'tube');b.cyl(0,1.5,0,.62,2.5,s(0xc9c3b2,3,.8),undefined,'tube');b.cyl(0,2.8,0,.78,.12,concrete,undefined,'tube');b.shape('globe',0,2.86,0,1.3,.5,1.3,this.late?rust:s(0x5c7f74,3,.5,.2))
   const tones=[0xb23a2c,0xe3dcc4,0x2f5f93,0xd9a93a,0xece7da,0x4f7d5c];for(let i=0;i<10;i++){if(this.late&&i%3)continue;const a=i*TAU/10+(i%2)*.1;for(const y of [1.0,1.95])b.group(sin(a)*.615,y,cos(a)*.615,rot(a),()=>{const c=tones[(i*3+(y>1?1:0)+Math.floor(o.seed*6))%6];b.box(0,0,0,.36,.72,.02,s(c,3,.8));b.box(0,.18,.012,.26,.1,.004,s(tones[(i+1)%6],3,.8));for(let k=0;k<4;k++)b.box(0,.02-k*.075,.012,.26-.05*(k%2),.02,.004,dark)})}
 },
 // Transformer house of brick with steel doors.
 substation(b){
   const brick=s(0xb9a98f,12,.88,.02,.4),m=this.late?rust:s(0x6c7f78,3,.5,.3,.4);b.box(0,1.5,0,4.8,3,3.6,brick);b.box(0,3.08,0,5.2,.16,4,concrete);b.box(0,.15,0,4.9,.3,3.7,concrete)
   for(const x of [-1.2,1.2]){b.box(x,1.2,1.82,1.7,2.1,.06,m);for(const k of [-.42,.42]){b.box(x+k,1.2,1.86,.78,2,.03,tint(m,1.08));for(let i=0;i<6;i++)b.box(x+k,1.7+i*.06,1.885,.5,.016,.02,dark)}b.sign(x,1.3,1.89,.3,.3,11,undefined,.3);b.box(x+.05,1.05,1.9,.03,.16,.03,dark)}
   for(const z of [-.9,.9])for(const k of [-1,1])b.box(k*2.42,2.4,z,.06,.5,.7,dark)
 },
 domino(b,o){
   const R=rng(31+Math.floor(o.seed*1e6)),w=this.wood;b.cyl(0,.36,0,.05,.72,dark);b.box(0,.74,0,1.05,.05,1.05,w);b.box(0,.77,0,.62,.006,.62,s(this.late?0x7c7567:0x9b4433,3,.6))
   for(let k=0;k<4;k++)b.group(0,0,0,rot(k*H),()=>{b.box(0,.45,.95,1.15,.05,.3,w);for(const q of [-.45,.45])b.box(q,.22,.95,.07,.44,.24,w)})
   for(let i=0;i<(this.late?0:13);i++)b.box(-.24+(i%7)*.075,.779,.02+.05*sin(i*3)+(i>6?.09:0),.026,.012,.052,s(0xf0ead8,3,.4),rot(R()*.4+(i%2)*H));if(!this.late){b.cyl(.38,.8,-.3,.035,.09,s(0xb8c4c4,3,.2));b.box(-.36,.785,.34,.2,.02,.14,s(0xd8cfb8,3,.8),rot(.4))}
   for(let i=0;i<11;i++)b.box((R()-.5)*3,.012,(R()-.5)*3,.05,.01,.02,s(0xd9d0bb,3,.9),rot(R()*6))
 },
 tennis(b){
   const top=this.late?grey:s(0x2f5c4b,3,.5,.05,.4),w=s(0xe8e6da,3,.6);b.box(0,.74,0,2.74,.035,1.52,top);for(const z of [-.75,0,.75])b.box(0,.759,z,2.74,.003,.018,w);for(const x of [-1.36,1.36])b.box(x,.759,0,.018,.003,1.52,w)
   for(const x of [-.95,.95]){for(const z of [-.55,.55])b.box(x,.36,z,.07,.72,.07,dark);b.box(x,.3,0,.05,.05,1.1,dark)}
   if(this.late)return;b.box(0,.84,0,.012,.13,1.78,s(0x3c5a4c,28,.9,0,.3));b.box(0,.91,0,.018,.018,1.78,w);for(const [x,z,r] of [[1.05,.35,.4],[-1,-.3,2]]){b.cyl(x,.775,z,.075,.014,s(0xa03a2c,3,.7));b.box(x+.1*cos(r),.775,z-.1*sin(r),.1,.016,.026,timber,rot(r))}b.shape('globe',.86,.778,.1,.04,.04,.04,w)
 },
 bars(b,o){
   const m=this.late?rust:this.paint(o.seed<.5?0:2);for(const [x,h] of [[-2.2,2.4],[-.8,2.4],[.8,1.7],[2.2,1.7]]){b.cyl(x,h/2,0,.038,h,m);b.cyl(x,.03,0,.13,.07,concrete)}
   b.link([-2.2,2.36,0],[-.8,2.36,0],.034,chrome);b.link([.8,1.66,0],[2.2,1.66,0],.034,chrome);for(let i=0;i<5;i++)b.link([-.8,.35+i*.4,0],[.8,.35+i*.4*.8,0],.028,m);b.shape('pillow',-1.5,.01,0,1.7,.03,1.1,soil);b.shape('pillow',1.5,.01,0,1.7,.03,1.1,soil)
 },
 // Dovecote on legs with a wire run, as men built them in every yard.
 dovecote(b,o){
   const c=[0x4a6b78,0x556f52,0x8a5a45][Math.floor(o.seed*3)],p=this.late?grey:s(c,27,.7,.02,.5),w=this.late?grey:s(0xe4dfd0,27,.7,.02,.5)
   for(const x of [-.85,.85])for(const z of [-.7,.7])b.box(x,.95,z,.11,1.9,.11,timber);b.box(0,1.92,0,2,.08,1.7,timber)
   b.box(0,2.6,-.3,1.95,1.3,1.05,p);for(let i=0;i<9;i++)b.box(-.92+i*.23,2.6,.235,.03,1.3,.02,w);b.box(-.45,2.45,.25,.62,.95,.03,w);for(let i=0;i<4;i++)b.box(.2+i*.22,2.85,.25,.13,.17,.03,dark);b.box(.52,2.7,.34,.95,.03,.2,w)
   for(const k of [-1,1])b.box(0,3.42,-.1+k*.45,2.25,.045,1.12,this.late?rust:s(0x7d8486,3,.5,.4,.4),rot(0,k*.42));for(let i=0;i<10;i++)b.box(-.95+i*.21,2.55,.82,.012,1.2,.012,dark);for(let i=0;i<5;i++)b.box(0,2+i*.28,.82,1.95,.01,.01,dark)
   for(const q of [-.18,.18])b.link([1.15+q,.02,1.1],[1.15+q,1.95,.75],.04,timber);for(let i=0;i<6;i++)b.link([.97,.25+i*.3,1.06-i*.054],[1.33,.25+i*.3,1.06-i*.054],.03,timber)
   if(!this.late)for(let i=0;i<5;i++){const x=-.7+i*.36,q=i%2?.1:-.05;b.shape('globe',x,3.62-Math.abs(q)*.4+.05,q,.11,.11,.22,s([0xe9e7e0,0x8f979d,0xd9d3c6][i%3],3,.7));b.shape('globe',x,3.75,q+.1,.06,.065,.07,s([0xe9e7e0,0x6f787f,0xd9d3c6][i%3],3,.7))}
 },
 hedge(b,o){
   const R=rng(3+Math.floor(o.seed*1e6)),c=this.late?0x6d6a3a:0x4a7436;if(this.late){for(let i=0;i<3;i++)b.tree('shrub',-2.4+i*2.3+R(),0,0,1.3+R()*1.6,{seed:R()*97,tint:[.9,.8,.6]});return}
   for(let i=0;i<8;i++)b.tree('shrub',-2.9+i*.83,-.06,(R()-.5)*.12,.98+R()*.16,{seed:R()*97,tint:[.85+R()*.1,1.02,.7]});b.box(0,.02,0,6.3,.04,.6,soil)
 },
 logs(b,o){const R=rng(9+Math.floor(o.seed*1e6));for(let j=0;j<3;j++)for(let i=0;i<4-j;i++)b.cyl((R()-.5)*.2,.14+j*.23,(i-(3-j)/2)*.27,.125+R()*.02,2.3,this.late?grey:s(0x8a6a49,27,.85,0,.5),rot(0,0,H),'tube');b.cyl(1.1,.17,.95,.2,.34,timber,undefined,'tube')},
 // Standpipe with a concrete basin.
 pump(b){const m=this.late?rust:s(0x2f6ea5,3,.5,.2,.4);b.cyl(0,.55,0,.085,1.1,m);b.shape('globe',0,1.12,0,.22,.18,.22,m);b.link([0,.88,0],[0,.8,.3],.05,m);b.link([0,1.12,0],[.02,1.3,-.38],.032,m);b.box(0,.05,.36,.7,.1,.6,concrete);b.box(0,.106,.36,.44,.01,.36,dark)},
 sign(b,o){
   b.cyl(0,1.35,0,.032,2.7,this.late?rust:chrome);const w=s(0xe9e7dd,3,.5),red=s(this.late?0x94473a:0xb52f24,3,.45),f=rot(0,H),t=Math.floor(o.seed*4),back=s(this.late?0x7d7468:0x9a9c98,3,.55,.3)
  // Bare metal on the rear, with the clamp that holds the plate.
  if(t%3===0)b.cyl(0,2.45,.036,.31,.008,back,f,'tube');else b.box(0,2.4,.036,t===1?.64:.5,t===1?.64:.5,.008,back,t===2?rot(0,0,PI/4):undefined)
  b.box(0,2.45,-.002,.09,.05,.08,chrome)
   if(t===0){b.cyl(0,2.45,.045,.31,.012,red,f,'tube');b.box(0,2.45,.054,.42,.1,.012,w)}
   else if(t===1){b.box(0,2.4,.045,.64,.64,.012,s(0x2a5f9e,3,.45));b.box(0,2.4,.055,.42,.42,.012,w);b.link([-.1,2.27,.064],[.02,2.5,.064],.04,dark);b.link([.12,2.27,.064],[.0,2.42,.064],.035,dark);b.cyl(.03,2.55,.064,.035,.01,dark,f)}
   else if(t===2){b.box(0,2.4,.045,.5,.5,.012,s(0xd8a52e,3,.45),rot(0,0,PI/4));b.box(0,2.4,.055,.36,.36,.012,w,rot(0,0,PI/4))}
   else{b.cyl(0,2.45,.045,.31,.012,s(0x2a5f9e,3,.45),f,'tube');b.link([-.13,2.45,.055],[.12,2.45,.055],.05,w);b.link([.03,2.55,.055],[.14,2.45,.055],.045,w);b.link([.03,2.35,.055],[.14,2.45,.055],.045,w)}
 },
 // A lorry of logs and planks, as in a snapshot of a yard.
 truck(b){
   const log=this.late?grey:s(0x7b5437,27,.8,.02,.5)
   for(const [x,z] of [[1.35,.62],[1.35,-.62],[-1.3,.62],[-1.3,-.62]]){b.cyl(x,.33,z,.33,.24,log,rot(0,H),'tube');b.cyl(x,.33,z+Math.sign(z)*.125,.2,.012,this.paint(0),rot(0,H),'tube')}
   b.cyl(1.35,.78,0,.34,1.25,log,rot(0,0,H),'tube');b.cyl(1.985,.78,0,.2,.012,this.paint(0),rot(0,0,H),'tube')
   b.box(-.1,.52,0,3.5,.12,.5,log);b.box(.35,.78,0,.55,.06,.95,this.wood);b.box(.12,1.05,0,.06,.55,.95,this.wood)
   for(const x of [.12,.72])for(const z of [-.48,.48])b.box(x,1.1,z,.07,1.1,.07,log);b.box(.42,1.67,0,.95,.05,1.2,this.paint(1))
   b.box(-1.15,.72,0,1.7,.06,1.2,this.wood);for(const z of [-.6,.6])b.box(-1.15,.93,z,1.7,.36,.045,this.paint(1));for(const x of [-2,-.3])b.box(x,.93,0,.045,.36,1.2,this.paint(1))
   b.cyl(.68,1.2,0,.19,.03,dark,rot(0,0,H-.4),'ring')
 },
 washing(b,o){
   const R=rng(7+Math.floor(o.seed*1e6)),paint=this.late?rust:this.paint(3)
   for(const k of [-1,1]){b.cyl(k*3.2,1.05,0,.04,2.1,paint);b.link([k*3.2,2.02,-.7],[k*3.2,2.02,.7],.045,paint)}
   for(let j=0;j<4;j++){const z=-.6+j*.4;b.wire([-3.2,2.03,z],[3.2,2.03,z],.09,.007,dark,8)
     if(this.late)continue
     for(let x=-2.9;x<2.6;){const w=.35+R()*1.15,h=w>1?.95+R()*.4:.4+R()*.55;if(R()<.62)b.shape('curtain',x+w/2,1.98-.09*(1-((x+w/2)/3.2)**2)-h/2,z,w*.97,h,.035,s([0xf0eee6,0xf0eee6,0xe6ecf0,0x9db9cf,0xc98f86,0xd9c98e,0x7d9a80][Math.floor(R()*7)],28,.88,.01,.5));x+=w+.08}
   }
 },
 car(b,o){b.group(4,0,0,rot(),()=>sedan(b,-4,0,cars[Math.floor(o.seed*cars.length)]))}
}
/** Prams and bicycles of 1986 for other places. */
export const wheeled=()=>({...build,late:false,wood:timber,paint:i=>paints[i]})
export function furnishStreets(b,{items},late){
 const kit={...build,late,wood:late?grey:timber,paint:i=>late?tint(rust,.8+.1*i):paints[i]}
 for(const o of items){
   if(late&&['car','pram','bicycle','motorbike'].includes(o.kind))continue
   b.group(o.x,0,o.z,rot(o.a),()=>kit[o.kind](b,o))
 }
}
