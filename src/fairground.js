// The amusement park a week before it was to open: fitters, painters and what they left standing.
// The rides are surveyed; the building site around them, its lorry and its people are invented.
import {surface as s,tint} from './geometry.js'
import {rot,rng,PI,sin,cos} from './math.js'
import {wheel,toPark,localPark,inPark} from './park.js'
import {fitter} from './fittings.js'
import {lorry} from './palace-exterior.js'
import {worker} from './staff.js'
const H=PI/2
// Position before the big wheel, turn, half size: u to the right, v towards the visitor.
const plan=[
 ['lorry',-15.5,14.5,.35,3.7,1.4],['crates',-11.4,9.2,.2,1.2,1],['planks',-14.8,7.6,1.45,2.1,.6],['spool',8.8,11.6,.7,.8,.8],['pallet',10.9,14.2,.2,.75,.75],
 ['scaffold',7.6,7.6,.1,1.1,.75],['parts',-6.6,8.3,.3,1,.8],['chest',-4.9,7.1,2.9,.6,.6],['welder',-9.3,7,.5,.9,.7],['drums',5.6,12.7,1.2,.85,.85],['steps',3.2,6.9,.4,.6,.6],
 ['sand',13.4,9.4,0,1.6,1.4],['barrow',11.4,11,-.8,.5,.9],['paint',3.4,9.9,0,.6,.5],['barrier',-2.9,8.6,.25,.95,.35],['barrier',2.6,8.2,-.1,.95,.35],['pallet',13.9,16.6,1.3,.75,.75],['cabins',17.2,7.4,.4,1.9,1.4],
 ['bench',-12.6,20.6,2.6,1,.4],['bench',11.2,20.2,-2.5,1,.4],['crates',16.3,13.6,1.1,1.2,1],['bin',-10.9,20.9,0,.35,.35],
 ['crates',-19.6,12,.5,1.2,1],['spool',-18.4,17.4,.4,.8,.8],['fence',17.6,20.6,.15,1.7,.6],['mixer',9.2,17.7,-.7,1,.8],['parts',-6.9,16.2,.8,1,.8],['drums',20.4,11.3,.3,.85,.85],['pallet',-20.6,20.2,.6,.75,.75],['stage',-3.6,26.4,.05,2.6,1.2],['barrow',5.4,21.6,2.1,.5,.9],['pipes',8.6,26.6,.2,2.2,.5],['chest',1.8,19.4,1.2,.6,.6],['paint',-8.8,25.4,.8,.6,.5]]
const spots=plan.map(([kind,u,v,a,rx,rz])=>{const [x,z]=toPark(wheel,u,v);return {kind,x,z,a:a+wheel.a,rx,rz}})
export function fairBlocked(x,z){
 if(!inPark(x,z))return false
 return spots.some(p=>{const dx=x-p.x,dz=z-p.z;return Math.abs(dx*cos(p.a)-dz*sin(p.a))<p.rx+.2&&Math.abs(dx*sin(p.a)+dz*cos(p.a))<p.rz+.2})
}
/** Fitters and painters, and a few who already come to look. */
export function fairPeople(){
 const at=(u,v,turn,act,seed,extra={})=>{const [x,z]=toPark(wheel,u,v);return {p:worker(seed,'blue'),x,z,yaw:turn+wheel.a,mode:'stand',act,talk:seed*9,seed,...extra}}
 return [at(-6.4,9.6,PI,'work',.13),at(-5.6,6.1,.9,'work',.57,{mode:'crouch'}),at(-9.2,8.3,2.6,'hip',.31),at(6.2,9.2,2.6,'work',.71),at(8.2,13,-2.8,'pocket',.43),at(7.2,13.4,1.9,'fold',.88),at(3.6,8.2,PI,'work',.24),at(12.2,8.6,1.2,'work',.66),at(10.4,17,-1.9,'work',.47),at(8.1,18.6,2.4,'hip',.62),at(-1.9,24.8,.3,'work',.18),at(-5.4,24.9,-.4,'work',.77),at(-19.4,14.9,.2,'fold',.35),at(16.4,19.3,.6,'work',.53,{mode:'crouch'}),at(-13.2,12.2,-1.2,'work',.05),at(-12.4,13.6,-1.9,'back',.93),
  at(-12.6,20.6,2.6,'lap',.37,{mode:'sit',height:.46}),at(-12.1,20.35,2.6,'clasp',.51,{mode:'sit',height:.46})]
}
export function fairground(b){
 const R=rng(2604),B=b.box.bind(b),C=b.cyl.bind(b),L=b.link.bind(b),fit=fitter(b,0,R),range=(a,c)=>a+(c-a)*R()
 const wood=s(0xb08a55,27,.8,0,1.2),old=s(0x7a6248,27,.85,0,1),sand=s(0xc9ac74,1,.95,0,.7),steel=s(0x9aa0a0,2,.4,.7,.4),green=s(0x4f6b4a,3,.6,.1,.6),yellow=s(0xd9a637,3,.5,.05,.4),red=s(0xb53a2c,3,.5,.05,.4),blue=s(0x3f6f92,3,.5,.05,.4),sack=s(0xb9ab8f,28,.92,0,1),dark=s(0x2b2c2b,3,.7,.2,.6),tyre=s(0x68635a,6,.9,0,.8),patch=s(0x5a564e,6,.9,0,.6),chalk=s(0xd8d6cc,1,.9,0,.4)
 const make={
  lorry(){lorry(b,0,0,0);for(let i=0;i<5;i++)B(1.4+.02*i,1.42+.07*i,range(-.2,.2),3.4,.06,.28,wood,rot(range(-.03,.03)))},
  crates(){for(const [x,y,z,q,a] of [[-.5,0,-.2,.9,.05],[.55,0,.1,.8,-.2],[-.4,.9,-.15,.7,.3]]){b.group(x,y+q/2,z,rot(a),()=>{B(0,0,0,q*.96,q*.96,q*.96,old);for(const k of [-1,1])for(const j of [-1,0,1]){B(0,j*q*.36,k*q*.49,q,q*.2,.02,wood);B(k*q*.49,j*q*.36,0,.02,q*.2,q,wood)}for(const k of [-1,1])for(const j of [-1,1])B(k*q*.46,0,j*q*.5,.07,q,.03,wood)})}},
  planks(){for(const k of [-1.2,1.2])B(k,.05,0,.09,.1,1,old);for(let j=0;j<4;j++)for(let i=0;i<5;i++)if(j<3||i<3)B(range(-.12,.12),.125+j*.052,-.4+i*.2,4,.045,.18,tint(wood,range(.8,1.08)),rot(range(-.012,.012)))},
  sand(){b.shape('gravel0',0,-.02,0,2.9,.75,2.5,sand);b.shape('gravel1',.7,-.02,.5,1.9,.42,1.7,sand);L([-.3,.35,.1],[-.75,1.35,.35],.032,wood);B(-.25,.3,.08,.2,.26,.02,steel,rot(.4,.4))},
  barrow(){B(0,.62,-.42,.6,.2,.03,green,rot(0,-.4));for(const k of [-1,1])B(k*.29,.62,0,.03,.2,.8,green,rot(0,0,k*-.25));B(0,.45,0,.5,.12,.7,green);C(0,.2,-.62,.2,.07,dark,rot(0,0,H),'tube');for(const k of [-1,1]){L([k*.1,.2,-.62],[k*.26,.42,.1],.03,steel);L([k*.26,.42,.1],[k*.29,.6,.95],.03,steel);L([k*.24,.42,.25],[k*.24,0,.3],.03,steel)}},
  paint(){for(const [x,z,m] of [[-.3,0,yellow],[-.05,.16,red],[.2,-.1,blue],[.42,.12,yellow]]){C(x,.13,z,.11,.25,steel,undefined,'tube');C(x,.257,z,.1,.008,m,undefined,'tube');C(x+.06,.14,z+.095,.012,.15,m)}L([-.32,.27,-.08],[-.26,.3,.16],.02,wood);B(.05,.005,0,1.1,.006,.8,tint(sack,1.1),rot(.2));for(let i=0;i<9;i++)C(range(-.5,.6),.012,range(-.35,.35),range(.015,.05),.004,[yellow,red,blue][i%3],undefined,'tube')},
  cabins(){for(const [x,a] of [[-.8,.2],[.95,-.5]])b.group(x,0,0,rot(a),()=>{C(0,.2,0,.62,.08,yellow,undefined,'drum');for(let i=0;i<14;i++){const t=i*PI/7;B(sin(t)*.68,.62,cos(t)*.68,.27,.75,.03,i%2?yellow:tint(yellow,.93),rot(t))}b.shape('ring',0,1.02,0,1.42,.06,1.42,steel);for(const k of [-1,1])L([k*.62,.6,0],[k*.62,2.1,0],.04,steel);C(0,2.14,0,.85,.06,yellow,undefined,'drum')})},
  // Lattice panels stacked against trestles, a drum mixer, a half-built stage for the May concert, tubes.
  fence(){for(const k of [-1.2,1.2]){L([k,0,-.35],[k,1,0],.05,old);L([k,0,.35],[k,1,0],.05,old)}for(let j=0;j<4;j++)b.group(0,.55,.12+j*.09,rot(0,-.16),()=>{for(const y of [-.45,.45])B(0,y,0,3,.045,.03,j%2?yellow:blue);for(let i=0;i<=15;i++)B(-1.5+i*.2,0,0,.022,.9,.022,j%2?yellow:blue)})},
  mixer(){for(const k of [-.45,.45]){L([k,0,-.5],[k*.6,.95,0],.05,green);L([k,0,.5],[k*.6,.95,0],.05,green);C(k*1.15,.2,-.45,.2,.08,dark,rot(0,0,H),'tube')}b.group(0,1.05,.05,rot(0,.65),()=>{C(0,0,0,.42,.5,yellow,undefined,'drum');C(0,.36,0,.33,.26,yellow,undefined,'tube');C(0,.5,0,.25,.1,dark,undefined,'tube');C(0,-.3,0,.3,.12,steel,undefined,'tube')});B(-.72,.75,0,.35,.4,.45,green);b.shape('gravel2',1,-.02,.6,1.2,.25,.9,sand)},
  stage(){for(let i=0;i<4;i++)for(const v of [-.9,.9]){B(-2.2+i*1.47,.28,v,.09,.56,.09,old)}for(const v of [-.9,.9])B(0,.52,v,4.9,.1,.07,old);for(let i=0;i<(18);i++)if(i!==11&&i<16)B(-2.36+i*.28,.6,range(-.06,.06),.25,.045,2.1,tint(wood,range(.85,1.08)),rot(range(-.012,.012)));for(let i=0;i<4;i++)B(2.6+.05*i,.05+i*.05,.3,2,.045,.2,wood,rot(H+range(-.1,.1)))},
  pipes(){for(const k of [-1.3,1.3])B(k,.05,0,.1,.1,.9,old);for(let j=0;j<3;j++)for(let i=0;i<6-j;i++)C(range(-.1,.1),.15+j*.085,-.25+i*.1+j*.05,.045,4,j%2?steel:red,rot(0,0,H),'pipe')},
  bench(){for(const k of [-.7,.7]){B(k,.22,0,.07,.44,.36,steel);L([k,.44,.16],[k,.85,.25],.05,steel)}for(let j=0;j<3;j++)B(0,.46,-.14+j*.14,1.75,.035,.12,blue);for(let j=0;j<2;j++)B(0,.64+j*.16,.2+.04*j,1.75,.11,.03,blue)}
 }
 for(const p of spots)b.group(p.x,.066,p.z,rot(p.a),()=>(make[p.kind]||fit.props[p.kind])())
 b.group(wheel.x,.066,wheel.z,rot(wheel.a),()=>{
  // Cement bags, tyre tracks, mended patches, chalk marks for the stalls and scattered off-cuts.
  for(let j=0;j<3;j++)for(let i=0;i<4-j;i++)b.shape('pillow',9.8+i*.5+j*.25,.1+j*.17,16.6,.5,.2,.72,tint(sack,range(.9,1.1)),rot(range(-.1,.1)))
  for(const e of [-1,1])for(let i=0;i<16;i++)B(-15+i*1.4,.004,17.2+e*.85+1.4*sin(i*.21),1.42,.004,.2,tint(tyre,range(.92,1.12)),rot(-.206*cos(i*.21)))
  for(let i=0;i<34;i++)B(range(-20,20),.003,range(6,26),range(.4,2.6),.005,range(.3,1.8),tint(patch,range(.95,1.35)),rot(range(0,3)))
  for(const u of [-1,1])for(let i=0;i<4;i++){const x=u*(9+i*3.4);B(x,.007,22.8,3,.003,.035,chalk);B(x-1.5,.007,23.8,.035,.003,2,chalk);B(x+1.5,.007,23.8,.035,.003,2,chalk)}
  for(let i=0;i<60;i++)B(range(-15,15),.012,range(6,19),range(.05,.5),.018,range(.02,.07),i%3?wood:old,rot(range(0,6)))
  // Puddles left by the hose, dribbled paint, cable runs to the rides, swept heaps of dirt.
  for(let i=0;i<150;i++){const u=range(-25,25),v=range(5,33);if(!inPark(...toPark(wheel,u,v)))continue;const w=range(.25,2.1)*range(.5,1);b.shape('spill'+i%3,u,.0035+i*.00003,v,w,1,w*range(.35,.9),i%9===0?[yellow,red,blue][i/9%3|0]:i%4?tint(patch,range(.6,.92)):tint(patch,range(1.15,1.4)),rot(range(0,6)))}
  for(const [u,v,p,q] of [[-15,9,-2,3.4],[17,8,3,3.6],[9.2,17.2,3.4,4],[-6.9,15.6,-3,4],[20,12,10,5]]){let was=null;for(let k=0;k<=18;k++){const t=k/18,at=[u+(p-u)*t+.35*sin(t*9+u),.018,v+(q-v)*t+.3*sin(t*7+v)];if(was)L(was,at,.026,dark);was=at}}
  for(let i=0;i<26;i++){const u=range(-24,24),v=range(5,31),z=range(.3,1);if(inPark(...toPark(wheel,u,v)))b.shape('gravel'+i%3,u,-.02,v,z*1.4,z*.22,z,i%2?sand:tint(patch,.8),rot(range(0,6)))}
  // Strings of pennants between four masts.
  const mast=[[-19,6.2],[-6.5,5.6],[6.8,5.6],[19,6.2],[14.5,25.5],[-18.5,25.2]]
  for(const [u,v] of mast){C(u,2.7,v,.045,5.4,steel);C(u,.08,v,.16,.16,dark);b.shape('globe',u,5.45,v,.12,.12,.12,red)}
  for(const [i,j] of [[0,1],[1,2],[2,3],[3,4],[5,0]]){const [u,v]=mast[i],[p,q]=mast[j],n=Math.round(Math.hypot(p-u,q-v)/.55),a=Math.atan2(-(q-v),p-u);let was=null
   for(let k=0;k<=n;k++){const t=k/n,x=u+(p-u)*t,z=v+(q-v)*t,y=5.3-1.5*4*t*(1-t)*.6;if(was)L(was,[x,y,z],.008,chalk);was=[x,y,z];if(k&&k<n)b.shape('sheet',x,y-.15,z,.26,.28,.001,s([0xc33327,0xe3b13c,0x3f78a6,0xe9e6dc,0x5c8f4d][k%5],28,.8,0,1),rot(a,range(-.25,.25),.0))}}
 })
}
