// Fittings on the façades and grounds of the works: doors, downpipes, ducts, kerbs, manholes and yard stores.
// Arrangement assumed. Local frame of a façade: u along the wall, y up, v outwards.
import {Batch,surface as s,tint,lit} from './geometry.js'
import {PI,TAU,rng,sin,cos,rot} from './math.js'
import {fitter} from './fittings.js'
import {furnishStreets} from './streetlife.js'
import {roads,waters,west,east,front,back} from './survey.js'
const H=PI/2,along=rot(0,0,H),facing=rot(0,H)

/** Pieces that hang on outer walls, for a bay of 5.6 m around u=0. n takes the instances. */
export function wallKit(n,era,seed=77120){
 const late=era===2,R=rng(seed),range=(a,c)=>a+(c-a)*R(),pick=a=>a[Math.floor(R()*a.length)],kind=late?4:3
 const steel=s(late?0x877f70:0x9aa1a1,kind,.45,.6,.3),dark=s(0x353b3d,3,.6,.3,.4),red=s(late?0x8c4030:0xa8382a,kind,.55,.1,.4),teal=s(late?0x5f7a6d:0x4c7a6d,kind,.52,.12,.3)
 const cast=s(0xa9a79c,0,.85,.03,.4),slab=s(0x9a988e,12,.88,.02,.4),tar=s(0x3a3938,6,.85,.02,.3),white=s(0xd8d6ca,3,.6,.05,.3),amber=s(0xc79a35,kind,.55,.1,.4),pane=s(0x2f3f49,14,.24,.5,1)
 const rubber=s(0x1c1e1f,3,.7,0,.5),wood=s(late?0x857d70:0x9b7a4d,27,.75,.02,.4),sand=s(0xb79f72,12,.97,0,.4),frosted=s(0xdad9cf,3,.35,.02,1),glow=era===1?lit(0xffd9a0,6):frosted,lid=s(0x4b4d4b,2,.6,.6,1)
 const f=fitter(n,era,rng(4417))
 const B=n.box.bind(n),C=n.cyl.bind(n),L=n.link.bind(n),M=n.shape.bind(n),S=n.sign.bind(n),W=n.wire.bind(n)
 const nuts=(u,y,v,w,h)=>{for(const i of [-1,1])for(const j of [-1,1])M('nut',u+i*w/2,y+j*h/2,v,.05,.03,.05,steel,facing)}

 /** Façade pieces, each inside one bay of 5.6 m. */
 const bay={
  downpipe(h){C(2.45,h/2+.2,.3,.075,h-.4,steel,undefined,'pipe');B(2.45,h-.12,.3,.34,.34,.3,steel);for(let y=1.2;y<h;y+=2.4){C(2.45,y,.3,.09,.07,dark,undefined,'tube');B(2.45,y,.2,.05,.04,.2,dark)}L([2.45,.42,.3],[2.45,.16,.62],.15,steel);B(2.45,.04,1.05,.42,.09,1.1,cast);B(2.45,.09,1.05,.2,.02,1.1,dark)},
  ladder(h){for(const k of [-.23,.23])B(k,h/2+1.2,.34,.05,h-1.2,.04,steel);for(let y=2.1;y<h+.9;y+=.32)C(0,y,.34,.014,.46,steel,along);for(let y=4.4;y<h+1.4;y+=1.1){M('hoop',0,y,.66,.72,.05,.72,steel);}for(const a of [-.33,0,.33])B(a,h/2+2.8,1.0-Math.abs(a)*.4,.035,h-3.2,.012,steel);for(let y=3;y<h;y+=3)for(const k of [-.23,.23])B(k,y,.2,.04,.04,.24,steel)},
  louvre(){B(0,3.35,.13,1.5,1.2,.12,steel);for(let i=0;i<11;i++)B(0,2.84+i*.1,.21,1.36,.02,.1,steel,rot(0,.6));nuts(0,3.35,.2,1.42,1.12);B(0,2.66,.2,1.6,.05,.2,cast)},
  fan(){C(0,3.5,.32,.42,.5,steel,facing,'tube');C(0,3.5,.58,.37,.02,dark,facing,'tube');for(let i=0;i<5;i++)B(0,3.5,.565,.66,.12,.012,steel,rot(0,0,i*TAU/5));M('hoop',0,3.5,.6,.86,.03,.86,steel,facing);B(0,4.02,.5,1,.05,.72,steel,rot(0,.3))},
  door(){B(0,1.12,.2,1.36,2.32,.12,dark);B(0,1.08,.27,1.12,2.12,.06,teal);for(const y of [.6,1.55])B(0,y,.306,.84,.72,.014,tint(teal,.85));for(const y of [.4,1.1,1.8])C(-.56,y,.31,.02,.14,steel);C(.44,1.06,.35,.014,.16,steel);B(.44,1.06,.31,.06,.24,.015,steel);B(0,2.62,.72,2,.1,1.24,cast);for(const k of [-.8,.8])L([k,2.1,.16],[k,2.56,1.1],.035,steel);B(0,.075,.72,1.9,.15,1.1,cast);M('globe',.9,2.32,.32,.2,.26,.2,glow);C(.9,2.45,.3,.11,.04,dark);S(0,1.78,.316,.34,.34,pick([13,9,11,2]),undefined,.3);B(-1,1.35,.18,.22,.3,.1,steel);C(-1,2.05,.17,.014,1.1,steel)},
  box(){B(0,1.35,.26,.86,1.3,.3,f.colours.grey);B(0,1.35,.418,.8,1.22,.014,tint(f.colours.grey,1.08));B(.3,1.35,.436,.03,.18,.03,dark);S(-.05,1.68,.43,.24,.24,11,undefined,.3);for(let i=0;i<4;i++){C(-.27+i*.18,.36,.26,.032,.7,dark);C(-.27+i*.18,4.2,.2,.026,4.4,i%2?steel:dark)}for(const y of [2.8,4.2,5.6])B(0,y,.19,.72,.04,.05,steel)},
  shield(){B(0,1.45,.2,1.7,1.15,.05,red);for(const k of [-.85,.85])B(k,1.45,.22,.05,1.2,.09,white);for(const y of [.86,2.04])B(0,y,.22,1.74,.05,.09,white);L([-.6,1,.27],[-.6,1.9,.27],.03,wood);M('drum',-.6,1.05,.28,.24,.3,.04,red);L([-.2,.98,.27],[-.05,1.9,.27],.028,steel);B(-.02,1.86,.27,.3,.05,.03,steel);for(const u of [.3,.62]){M('drum',u,1.3,.36,.3,.32,.3,white);M('hoop',u,1.45,.36,.3,.025,.3,steel,facing)}C(.45,1.78,.3,.075,.42,red,along,'tube');B(-.35,.32,.62,1.2,.6,.7,red);B(-.35,.64,.62,1.26,.05,.76,tint(red,.8));M('globe',.62,.12,.6,.9,.34,.6,sand)},
  pit(){for(const [u,v,w,d] of [[0,1.28,2.6,.14],[-1.3,.7,.14,1.2],[1.3,.7,.14,1.2]])B(u,.14,v,w,.36,d,cast);for(let i=0;i<19;i++)B(-1.18+i*.131,.27,.7,.025,.05,1.12,steel);for(const v of [.4,1])B(0,.24,v,2.46,.04,.03,steel);B(0,.05,.7,2.5,.02,1.1,rubber)},
  cooler(){for(const u of late?[-.8]:[-.8,.7]){B(u,3.1,.42,.74,.48,.6,white);for(let i=0;i<9;i++)B(u,2.92+i*.045,.725,.66,.012,.012,dark);for(const k of [-.3,.3])L([u+k,2.84,.68],[u+k,2.5,.14],.03,steel);B(u,2.85,.42,.78,.03,.6,steel);C(u+.3,1.7,.18,.01,2.2,rubber)}},
  pipes(h){const top=Math.min(h-.8,7.6);[[.11,-.55,f.colours.zinc],[.08,-.2,f.colours.green],[.06,.05,red],[.13,.45,f.colours.zinc]].forEach(([r,u,m])=>{C(u,top/2,.34,r,top,m,undefined,'pipe');M('globe',u,top,.34,r*2,r*2,r*2,m);C(u,top,.17,r,.34,m,facing,'pipe');C(u,1.3,.34,r*1.7,.05,steel,undefined,'tube');C(u,1.37,.34,r*1.7,.05,steel,undefined,'tube')});for(let y=1.9;y<top;y+=2.2)B(-.05,y,.24,1.3,.06,.06,dark);M('wheel',-.2,1.02,.52,.13,.13,.13,red,facing);C(-.2,1.02,.42,.02,.2,steel,facing)},
  bench(){furnishStreets(n,{items:[{kind:'bench',x:-.6,z:.78,a:0,seed:.4},{kind:'bin',x:.85,z:.6,a:0,seed:.2}]},late)},
  bikes(){for(let i=0;i<6;i++)M('hoop',-1.5+i*.6,.34,.8,.72,.035,.72,steel,along);B(0,.05,.8,3.6,.05,.06,steel);if(!late)for(let i=0;i<4;i++)if(R()<.8)furnishStreets(n,{items:[{kind:'bicycle',x:-1.3+i*.75,z:.92,a:H+range(-.12,.12),seed:R()}]},late)},
  drums(){for(let i=0;i<4;i++){const u=-.95+i*.62,m=pick([teal,red,f.colours.blue,amber]);C(u,.45,.62,.285,.88,m,undefined,'tube');for(const y of [.04,.32,.6,.88])C(u,y,.62,.298,.026,m,undefined,'tube');C(u,.885,.62,.26,.012,dark)}},
  notice(){B(0,1.65,.17,1.5,1.1,.06,wood);B(0,2.24,.26,1.66,.05,.26,steel);S(-.36,1.65,.21,.62,.86,107,undefined,.3);S(.36,1.72,.21,.6,.62,19,undefined,.3)}
 }
 return {bay,f,R,range,pick,kind,steel,dark,red,teal,cast,slab,tar,white,amber,pane,rubber,wood,sand,frosted,glow,lid,B,C,L,M,S,W}
}
/** Working parties on the south road in April 1986: x, z, turn, kind. Invented, but of the ordinary kind. */
export const parties=[[-88,125.6,0,'trench'],[-2,125.2,0,'unload'],[52,126,PI,'weld'],[106,125.4,0,'oil'],[164,125.6,0,'trench'],[222,125.4,PI,'unload'],[284,125.8,0,'weld'],[346,125.4,0,'oil'],[408,125.6,PI,'trench'],[470,125.4,0,'unload'],[534,125.8,0,'weld']]
/** Where the men of a party stand: u, v, look, act, posture. */
export const hands={
 trench:[[-1.6,-1.15,.2,'work','crouch'],[.7,1.3,PI,'work','stand'],[2.9,1.2,-2.4,'hip','stand'],[-2.9,1.1,2,'fold','stand']],
 unload:[[-1.4,1.5,-1.2,'work','stand'],[-2.6,1.2,1.3,'work','stand'],[1.7,-1.4,.4,'hip','stand']],
 weld:[[-.4,-.75,0,'work','crouch'],[1.2,.95,PI,'work','stand'],[3.1,.6,-1.7,'pocket','stand']],
 oil:[[-1.1,1,-2.6,'work','crouch'],[.9,1.05,PI,'work','stand'],[1.8,.9,-1.6,'back','stand']]}
export function* dressWorks(b,{era,shells,plots,obstacle,obstacles}){
 const late=era===2
 const n=b.small??=new Batch();n.flora=b.flora
 const {bay,f,R,range,pick,kind,steel,dark,red,teal,cast,slab,tar,white,amber,pane,rubber,wood,sand,glow,lid,B,C,L,M,S}=wallKit(n,era)
 const wreck=(x,z)=>era===1&&Math.abs(x-6)<62&&Math.abs(z)<82||late&&x>-135&&x<62&&Math.abs(z)<130
 const inside=(x,z,r=0)=>plots.some(p=>Math.abs(p.x-x)<p.w/2+r&&Math.abs(p.z-z)<p.d/2+r)
 function barred(x,z,r=0){
   if(inside(x,z,r))return true
   for(let i=0;i<obstacles.length;i++){
     const o=obstacles[i]
     if(x>o[0]-r&&x<o[2]+r&&z>o[1]-r&&z<o[3]+r)return true
   }
   return waters.some(([u,v,w,d])=>Math.abs(x-u)<w/2+r+1&&Math.abs(z-v)<d/2+r+1)
 }
 const onRoad=(x,z,r=0)=>roads.some(([a,c,e,f],i)=>{const h=(i===2||i===6?7.2:5.2)+r;return x>Math.min(a,e)-h&&x<Math.max(a,e)+h&&z>Math.min(c,f)-h&&z<Math.max(c,f)+h})
 // Ways that people take through the yard stay clear.
 const ways=[[124,-44,5,20],[780,95,9,42],[-115,78,40,22],[618,85,40,22],[792,400,9,70],[69,55,6,8]]
 const way=(x,z,r=0)=>ways.some(([u,v,w,d])=>Math.abs(x-u)<w+r&&Math.abs(z-v)<d+r)
 const outward=new Set(['shield','pit','bikes','drums','bench','downpipe'])
 let count=0
 for(const o of shells){
  if(++count%5===0)yield
  const {x,z,w,d,h}=o,big=o.kind===1
  for(const [len,cx,cz,a] of [[w,x,z+d/2+.09,0],[w,x,z-d/2-.09,PI],[d,x+w/2+.09,z,H],[d,x-w/2-.09,z,-H]]){
   const at=(u,v)=>[cx+cos(a)*u+sin(a)*v,cz-sin(a)*u+cos(a)*v],turn=rot(a),gable=a===H||a===-H,seed=Math.floor(R()*97)
   const levels=h<=6?0:o.kind===2?Math.floor(h/3.66):h<16?1:big?4:2,tall=big?3.47:1.83
   let k=0
   for(let u=-len/2+4;u<len/2-1.2;u+=6,k++){
    const [px,pz]=at(u,1.2);if(barred(px,pz)&&inside(px,pz)||wreck(px,pz))continue
    const width=Math.min(5.7,len/2-1-u+2.8),off=(width-5.7)/2
    b.group(...[at(u,0)].map(([q,r])=>[q,0,r])[0],turn,()=>{
     // Window reveals: sill, head and two sturdy mullions, one casement open.
     for(let i=0;i<levels;i++){const y=levels===1?h*.64:3.86+i*(h-7.4)/(levels-1)
      b.box(off,y-tall/2-.05,.19,width,.1,.42,cast);b.box(off,y+tall/2+.05,.13,width,.12,.24,cast)
      for(const m of [-.95,.95])b.box(off+m,y,.11,.09,tall,.1,white)
      if(big)b.box(off,y+.5,.11,width,.07,.09,white)
      if(!late&&(k*7+i*3+seed)%11===0)b.box(off+1.5,y+.1,.32,.9,tall*.55,.04,pane,rot(0,.32))
     }
     // Joints and grab rail of the roof edge.
     b.box(off,h+1.1,-.2,6,.05,.05,steel);b.box(off,h+.7,-.2,6,.04,.04,steel);for(const q of [-2,1])b.box(off+q,h+.7,-.2,.05,.8,.05,steel)
    })
    const gate=Math.abs(u)<4.4||big&&Math.abs(Math.abs(u)-len*.28)<4.4&&!gable
    n.group(at(u,0)[0],0,at(u,0)[1],turn,()=>{
     if((k+seed)%3===0)bay.downpipe(h)
     if((k+seed)%9===4&&!gate){bay.ladder(h);return}
     if(gate&&!gable)return
     const names=gable?['louvre','box','cooler','pipes','pit','shield','door','fan','drums','notice']:['door','louvre','cooler','box','bench','fan','pit','pipes','bikes','shield','drums','notice'],name=names[(k*5+seed)%names.length]
     if(outward.has(name)&&(onRoad(...at(u,1),.4)||way(...at(u,1),2)))return bay.louvre(h)
     if(late&&name==='bikes')return
     bay[name](h)
    })
   }
   // Detail of the big gates: ribs, hinges, a wicket, a ramp and posts that keep lorries off.
   if(!gable)for(let j=0;j<(big?3:1);j++){
    const u=(big?(j-1)*w*.28:0)*(a?-1:1),[gx,gz]=at(u,2);if(inside(gx,gz)||wreck(gx,gz))continue
    n.group(at(u,0)[0],0,at(u,0)[1],turn,()=>{
     for(const q of [-1,1]){for(const y of [.35,1.6,2.9,4.2])B(q*1.06,y,.44,1.9,.09,.06,tint(teal,.8));for(const e of [.14,1.98])B(q*e,2.3,.44,.1,4.4,.06,tint(teal,.8));for(const y of [.7,2.3,3.9]){B(q*1.85,y,.47,.5,.08,.04,dark);C(q*2.12,y,.46,.035,.22,dark)}}
     B(-.72,1.1,.47,.82,1.95,.04,tint(teal,1.12));C(-.4,1.05,.52,.015,.16,steel);S(1.05,2.25,.485,.62,.62,64+(o.no??(seed%9))%10,undefined,.3);S(-.72,1.6,.5,.3,.3,13,undefined,.3)
     B(0,.05,1.5,4.9,.12,2.4,cast);for(const q of [-2.65,2.65]){C(q,.5,1.6,.09,1,amber,undefined,'tube');for(const y of [.3,.65])C(q,y,1.6,.093,.14,dark,undefined,'tube')}
     M('globe',2.5,4.35,.5,.24,.3,.24,glow);C(2.5,4.52,.42,.13,.05,dark)
    })
    // Drive from the gate to the next road.
    let far=0;for(let v=3;v<75;v+=1.5){const [px,pz]=at(u,v);if(onRoad(px,pz)){far=v;break}if(barred(px,pz,2.3))break}
    if(far>3)b.group(at(u,0)[0],0,at(u,0)[1],turn,()=>{b.box(0,-.045,far/2+.4,4.8,.13,far,slab);for(const q of [-2.48,2.48])b.box(q,.0,far/2+.2,.16,.16,far-1.4,cast)})
   }
  }
 }
 yield
 // Turbine hall: outside of the long walls.
 for(const [z,a] of [[front-.55,PI],[back+.55,0]])for(let x=west+9,k=0;x<east-6;x+=12,k++){
  if(inside(x,z+(a?-1.5:1.5))||wreck(x,z)||Math.abs(x-69)<8)continue
  n.group(x,0,z,rot(a),()=>{if(k%2)bay.downpipe(31);else if(k%10===2)bay.ladder(31);const t=['pipes','louvre','door','box','fan','pit'][k%6];if(!(outward.has(t)&&onRoad(x,z+(a?-1:1),.4)))bay[t](20)})
 }

 yield
 // Kerbs, gullies, manholes and patches along the roads people walk.
 const near=([a,c,e,g])=>Math.max(a,e)<=890&&Math.min(c,g)>-400&&Math.max(c,g)<=310
 for(const r of roads.filter(near)){
  const [x1,z1,x2,z2]=r,i=roads.indexOf(r),v=x1===x2,half=(i===2||i===6?14.4:10.4)/2,lo=v?Math.min(z1,z2):Math.min(x1,x2),hi=v?Math.max(z1,z2):Math.min(890,Math.max(x1,x2)),c=v?x1:z1
  for(let t=lo+1.5;t<hi;t+=3)for(const q of [-1,1]){
   const p=c+q*(half+.1),x=v?p:t,z=v?t:p,ox=v?p+q*.4:t,oz=v?t:p+q*.4
   if(roads.some((o,j)=>j!==i&&(()=>{const h=(j===2||j===6?7.2:5.2)+1.4;return x>Math.min(o[0],o[2])-h&&x<Math.max(o[0],o[2])+h&&z>Math.min(o[1],o[3])-h&&z<Math.max(o[1],o[3])+h})()))continue
   if(barred(ox,oz)||wreck(x,z)||Math.abs(x-780)<16&&z>120&&z<150)continue
   if(R()<.985)b.box(x,.035,z,v?.18:2.96,.2,v?2.96:.18,tint(cast,range(.88,1.06)),rot(range(-.004,.004)))
   if(R()<.05){B(v?c+q*(half-.28):x,.022,v?z:c+q*(half-.28),v?.42:.62,.02,v?.62:.42,lid);for(let k=-2;k<3;k++)B((v?c+q*(half-.28):x)+(v?0:k*.11),.034,(v?z:c+q*(half-.28))+(v?k*.11:0),v?.34:.05,.006,v?.05:.34,rubber)}
  }
  for(let t=lo+9;t<hi;t+=range(19,34)){
   const o=range(-.62,.62)*half,x=v?c+o:t,z=v?t:c+o;if(wreck(x,z))continue
   if(R()<.5){C(x,.017,z,.42,.024,cast,undefined,'tube');C(x,.022,z,.34,.024,lid,undefined,'tube');M('hoop',x,.032,z,.6,.02,.6,dark)}
   else B(x,.0125,z,range(1,3.4),.008,range(.7,2.2),tar,rot(v?H:0))
  }
 }
 yield
 // Traffic signs and direction boards at the junctions.
 const post=(x,z,a,type)=>{if(barred(x,z,.4)||way(x,z,.5))return;n.group(x,0,z,rot(a),()=>{C(0,1.3,0,.035,2.6,steel);C(0,.05,0,.12,.1,cast)
  if(type===0){C(0,2.4,.05,.33,.015,red,facing,'tube');B(0,2.4,.056,.44,.1,.016,white)}
  else if(type===1){B(0,2.4,.05,.62,.62,.015,amber,rot(0,0,PI/4));B(0,2.4,.06,.46,.46,.016,white,rot(0,0,PI/4))}
  else {B(0,2.35,.05,.72,.72,.015,f.colours.blue);B(0,2.35,.06,.4,.4,.016,white);B(0,2.35,.07,.09,.3,.012,dark)}});obstacle(x,z,.12,.12)}
 for(const [x,z,a,t] of [[180.8,-88.9,H,0],[196,-103.3,-H,1],[656.5,-88.9,H,0],[671.8,-103.4,-H,2],[180.6,126.6,H,1],[196,141.4,-H,0],[656,126,H,2],[671.6,141.6,-H,1],[800.8,143,PI,0],[783,144.5,0,2],[-176,-88.8,H,0],[-176,141.4,H,1],[410,-88.8,H,2],[420,141.4,-H,0],[47,-60.4,-H,1]])post(x,z,a,t)

 yield
 // Stores in the open: whatever a works puts down beside its sheds.
 const store={
  pipes(){for(const u of [-1.7,1.7])B(u,.08,0,.16,.16,1.9,wood);const m=pick([steel,f.colours.zinc,s(0x6d4c3a,4,.8,.3,.4)]);for(let j=0;j<4;j++)for(let i=0;i<6-j;i++)C(range(-.12,.12),.29+j*.23,(i-(5-j)/2)*.265,.13,5.2,m,along,'pipe');for(const u of [-1.5,1.5])for(const q of [-.86,.86])C(u,.55,q,.04,1.1,dark)},
  slabs(){for(let i=0;i<6;i++){B(range(-.05,.05),.17+i*.27,range(-.05,.05),4.2,.2,1.5,tint(cast,range(.85,1.05)),rot(range(-.015,.015)));for(const u of [-1.4,1.4])B(u,.045+i*.27,0,.12,.07,1.5,wood)}for(const u of [-1.3,1.3])for(const q of [-.5,.5])M('hoop',u,1.63,q,.16,.02,.16,dark)},
  sand(){M('globe',0,.0,0,4.4,2,3.4,sand);M('globe',1,-.05,.7,2.4,1.1,2,tint(sand,1.05));L([-1.1,.5,1.1],[-.8,1.5,1.3],.035,wood);for(let i=0;i<14;i++)M('pillow',range(-2.4,2.4),.06,range(1.4,2.1),range(.1,.3),.12,range(.1,.25),tint(sand,.9))},
  reels(){for(const u of [-1.1,.75])b.group(0,0,0,rot(),()=>{});n.group(-1.1,0,0,rot(.2),()=>f.props.spool());n.group(.7,0,.2,rot(1.2),()=>f.props.spool())},
  skip(){B(0,.62,0,3.1,.9,1.7,amber);B(0,1.09,0,2.9,.06,1.5,dark);for(const q of [-.87,.87]){B(0,1.05,q,3.2,.08,.08,tint(amber,.8));for(const u of [-1.2,-.4,.4,1.2])B(u,.62,q,.08,.88,.05,tint(amber,.8))}for(let i=0;i<13;i++)M('pillow',range(-1.2,1.2),1.14,range(-.55,.55),range(.2,.6),range(.1,.3),range(.2,.5),pick([wood,cast,steel,dark]),rot(R()*6,R(),0))},
  trailer(){B(0,.95,0,4.2,.12,1.9,wood);for(const q of [-.93,.93])B(0,1.2,q,4.2,.42,.05,teal);for(const u of [-2.08,2.08])B(u,1.2,0,.05,.42,1.9,teal);for(const u of [-1.35,1.35]){C(u,.62,0,.05,1.6,dark,facing);for(const q of [-.78,.78]){M('ring',u,.45,q,.9,.9,.9,rubber,facing);C(u,.45,q,.22,.2,amber,facing,'tube')}}L([2.1,.72,.3],[3.5,.5,0],.07,dark);L([2.1,.72,-.3],[3.5,.5,0],.07,dark);for(let i=0;i<5;i++)B(range(-1.4,1.4),1.18,range(-.5,.5),range(.5,1.2),.35,range(.4,.8),wood,rot(range(-.3,.3)))},
  cage(){for(const u of [-1.3,1.3])for(const q of [-.55,.55])B(u,1.05,q,.06,2.1,.06,steel);B(0,2.12,0,2.9,.05,1.5,steel,rot(0,.06));for(const y of [.1,1,1.95])for(const q of [-.55,.55])B(0,y,q,2.6,.035,.035,steel);for(let i=0;i<14;i++)for(const q of [-.55,.55])if(q<0||i>5)C(-1.2+i*.185,1.05,q,.009,1.9,steel);for(let i=0;i<8;i++){const m=i%3?f.colours.blue:white;C(-1.05+i*.3,.78,-.1,.11,1.4,m,undefined,'tube');M('globe',-1.05+i*.3,1.48,-.1,.22,.24,.22,m)}S(0,1.55,.6,.5,.3,107,undefined,.2)},
  timber(){for(let j=0;j<5;j++){for(let i=0;i<7;i++)B(range(-.08,.08),.2+j*.17,-.7+i*.23,4.4,.07,.2,tint(wood,range(.8,1.1)));for(const u of [-1.6,0,1.6])B(u,.115+j*.17,0,.07,.08,1.5,wood)}},
  tank(){for(const u of [-.9,.9])B(u,.4,0,.24,.8,1.1,cast);C(0,1.35,0,.68,2.9,white,along,'tube');for(const u of [-1.45,1.45])M('globe',u,1.35,0,.5,1.36,1.36,white);for(const u of [-.9,0,.9])C(u,1.35,0,.69,.05,steel,along,'tube');C(.3,2.1,0,.2,.2,steel);C(1.1,.6,.3,.04,.8,red);M('wheel',1.1,.95,.42,.1,.1,.1,red,facing)}
 }
 const names=Object.keys(store),put=[]
 const wide=2.9
 for(let i=0;i<5200&&put.length<(late?46:92);i++){
  if(i%256===0)yield
  const o=pick(shells),side=R()<.5,x=o.x+(side?(R()<.5?-1:1)*(o.w/2+range(4,12)):range(-.5,.5)*o.w),z=o.z+(side?range(-.5,.5)*o.d:(R()<.5?-1:1)*(o.d/2+range(4,12)))
  if(z>320||x>900||barred(x,z,wide)||onRoad(x,z,wide)||way(x,z,3)||wreck(x,z)||put.some(p=>Math.hypot(p[0]-x,p[1]-z)<9)||x>725&&x<835&&z>60&&z<140||Math.abs(z+53)<9&&x<45)continue
  put.push([x,z]);const a=side?H:0;b.box(x,-.045,z,side?4.4:7,.13,side?7:4.4,slab)
  n.group(x,.02,z,rot(a+range(-.04,.04)),()=>store[names[put.length%names.length]]());obstacle(x,z,side?2:4.6,side?4.6:2)
 }
 if(!era)for(const [x,z,a,kind] of parties){
  const earth=s(0x6a5540,6,.96,0,.5),loam=s(0x7d684f,12,.96,0,.6),cane=s(0xe9e5da,3,.6,0,.4)
  const rail=(u,v,len,t=0)=>n.group(u,0,v,rot(t),()=>{for(const k of [-1,1]){L([k*len/2,0,-.25],[k*len/2,1,0],.05,wood);L([k*len/2,0,.25],[k*len/2,1,0],.05,wood)}for(let i=0;i<8;i++)B(-len/2+(i+.5)*len/8,.93,0,len/8,.15,.03,i%2?cane:red)})
  n.group(x,.012,z,rot(a),()=>{
   if(kind==='trench'){
    // Slabs lifted along a cable run, spoil heaped beside it, a drum waiting on its jacks.
    B(0,.012,0,5.6,.02,.95,s(0x2c251d,6,1,0,.5));for(const v of [-.5,.5])for(let i=0;i<9;i++)B(-2.5+i*.62+range(-.06,.06),.035,v,.6,range(.05,.09),range(.07,.16),loam,rot(range(-.1,.1)))
    for(let i=0;i<4;i++)L([-2.7,.05,-.24+i*.15],[2.7,.05,-.2+i*.14+range(-.04,.04)],range(.05,.085),i%2?rubber:dark)
    for(let i=0;i<7;i++){const q=range(.9,1.6);M('globe',-2.3+i*.7,-.02,-1.95+range(-.1,.1),q*1.1,q*.62,q,i%2?earth:loam)}for(let i=0;i<46;i++){const q=range(.05,.2);M('bit'+i%4,range(-3,3),q*.3,range(-3,-1),q*1.3,q*.7,q,i%2?earth:loam,rot(R()*6))}
    B(-.4,.085,0,.32,.05,1.9,wood);B(-.03,.085,0,.3,.05,1.9,wood);for(let i=0;i<4;i++)B(3.7,.1+i*.09,-.6,1.02,.08,1.02,tint(cast,.9),rot(range(-.06,.06)))
    n.group(4.9,0,.7,rot(H+.1),()=>f.props.spool());rail(-3.3,.1,1.7,H);rail(-1.4,1.95,2.1,.06);rail(1.5,2,2.1,-.05)
    L([1.9,.04,-1.1],[1.75,1.3,-1.35],.035,wood);B(1.92,.1,-1.08,.24,.28,.02,steel,rot(0,-.2));L([2.3,.04,-1.05],[2.5,1.35,-1.4],.035,wood)
   }else if(kind==='unload'){
    for(const [u,v,k] of [[-3.7,.7,.12],[-3.6,-1,-.08],[2.9,.6,1.62]])n.group(u,0,v,rot(k),()=>f.rigs.crates[2]());n.group(.2,0,-.3,rot(.1),()=>f.props.pallet());n.group(2.6,0,-1.3,rot(1.4),()=>f.props.drums())
    for(let i=0;i<5;i++)B(-1.4+range(-.05,.05),.05+i*.065,-.9,1.9,.05,.17,wood,rot(range(-.05,.05)));for(let i=0;i<26;i++)M('bit'+i%4,range(-4,3),.012,range(-1.8,1.6),.12,.02,.05,wood,rot(R()*6))
   }else if(kind==='weld'){
    for(const u of [-2.2,.1,2.4]){B(u,.52,0,.1,.09,.8,wood);for(const v of [-.32,.32]){L([u-.22,0,v],[u,.5,v],.06,wood);L([u+.22,0,v],[u,.5,v],.06,wood)}}
    C(-1.5,.72,0,.16,3.1,steel,along,'tube');C(1.65,.72,0,.16,3.1,steel,along,'tube');for(const u of [-3.04,3.18])for(const q of [0,.06]){C(u+q,.72,0,.27,.045,steel,along,'tube')}C(.075,.72,0,.168,.035,s(0x5b3a26,4,.7,.4,.5),along,'tube')
    for(let j=0;j<3;j++)C(.3+j*.05,.13+(j===2?.24:0),1.9-(j===1?.28:j===2?.14:0),.13,4.6,s(0x6d4c3a,4,.8,.3,.4),along,'pipe')
    n.group(3.9,0,-1.1,rot(.3),()=>f.props.welder());n.group(-3.5,0,-1,rot(.2),()=>f.props.bottles2());for(let i=0;i<13;i++)L([.1+i*.28,.02,-.5-.5*sin(i*.7)],[.1+(i+1)*.28,.02,-.5-.5*sin((i+1)*.7)],.03,rubber)
    rail(0,-1.9,2.1,.05)
   }else{
    // Oil filter press on a cart, hoses to the tank, drums and trays below every coupling.
    B(0,.42,0,2.1,.1,.95,dark);for(const u of [-.75,.75])for(const v of [-.5,.5]){C(u,.24,v,.24,.1,rubber,facing,'tube');C(u,.24,v,.11,.12,amber,facing,'tube')}
    for(let i=0;i<13;i++)B(-.75+i*.075,.86,0,.05,.68,.66,i%2?steel:teal);B(-.86,.86,0,.09,.8,.76,dark);B(.27,.86,0,.09,.8,.76,dark);L([-.86,1.12,.42],[.9,1.12,.42],.05,steel);L([-.86,.62,.42],[.9,.62,.42],.05,steel);M('wheel',.86,.86,0,.24,.24,.24,red,along)
    C(.72,.7,-.05,.17,.4,f.colours.blue,along,'tube');L([1.05,.45,0],[1.9,.85,0],.04,steel);B(1.95,.87,0,.05,.05,.6,steel)
    const hose=(p,q,k)=>{let o=p;for(let i=1;i<=16;i++){const t=i/16,r=[p[0]+(q[0]-p[0])*t+.45*sin(t*PI*2+k),.05+(p[1]-.05)*(1-t)**6+(q[1]-.05)*t**8,p[2]+(q[2]-p[2])*t];L(o,r,.075,rubber);o=r}};hose([-.9,.7,-.4],[-2.2,1.3,-8.3],0);hose([.3,.7,-.4],[1.4,1.3,-8.3],2)
    n.group(-2.4,0,.4,rot(.4),()=>f.props.drums());n.group(3.1,0,-.2,rot(1.1),()=>f.props.drums());B(-.1,.03,.95,.8,.04,.6,steel);for(let i=0;i<7;i++)M('spill'+i%3,range(-2.4,2.6),.004+i*.0006,range(-1.2,1.4),range(.3,1.3),1,range(.3,.9),s(0x39352e,6,.42,.05,.3),rot(R()*6));rail(-3.6,-.2,1.6,H)
   }})
  obstacle(x,z,kind==='oil'?2.4:kind==='trench'?5.6:kind==='weld'?6.4:1.2,kind==='oil'?1.2:kind==='trench'?1:.9)
  if(kind==='unload')for(const u of [-3.7,2.9])obstacle(x+cos(a)*u,z-sin(a)*u*.05,2,3)
 }
 yield
 // Footpaths where the shifts walk, with lamps and benches beside them.
 const clearRun=(x,z,r)=>!barred(x,z,r)&&!onRoad(x,z,r)&&!wreck(x,z)
 for(const [x1,x2,z] of [[-180,-20,-66],[96,640,-79.5],[-20,96,-79.5],[430,640,-52]])for(let x=x1;x<x2;x+=2){
  if(!clearRun(x+1,z,1.1))continue
  b.box(x+1,-.038,z,1.97,.12,1.9,tint(slab,range(.9,1.05)),rot(range(-.006,.006)));for(const q of [-1.05,1.05])b.box(x+1,-.02,z+q,1.97,.13,.12,cast)
  const i=Math.round((x-x1)/2);if(i%14===5){C(x,1.9,z+1.5,.045,3.8,dark);C(x,.2,z+1.5,.1,.4,cast);M('globe',x,3.92,z+1.5,.4,.4,.4,glow);C(x,3.72,z+1.5,.12,.08,dark);obstacle(x,z+1.5,.15,.15)}
  if(i%28===12)furnishStreets(n,{items:[{kind:'bench',x,z:z+1.6,a:PI,seed:.3},{kind:'bin',x:x+1.4,z:z+1.5,a:0,seed:.4}]},late)
 }
 // Lagged heating mains on low trestles, with expansion loops and gantries over the drives.
 const lag=f.colours.wrap??s(late?0x9b927f:0xc9ccc5,kind,.45,.4,.3)
 for(const [x1,x2,z] of [[205,640,-85.6],[-176,34,-84.4]]){
  let up=0
  for(let x=x1;x<x2;x+=6){
   const open=q=>clearRun(q,z,.7),free=open(x)&&open(x+3)&&open(x+6),loop=free&&Math.round((x-x1)/6)%9===4
   if(!free){up=0;continue}
   if(!up){for(const q of [-.3,.3]){C(x,.2,z+q,.17,.9,lag,undefined,'pipe');M('globe',x,.62,z+q,.34,.34,.34,lag)}up=1}
   for(const q of [-.3,.3]){
    if(loop){for(const u of [1.4,4.6]){C(x+u,2.05,z+q,.17,2.9,lag,undefined,'pipe');for(const y of [.62,3.5])M('globe',x+u,y,z+q,.36,.36,.36,lag)}C(x+3,3.5,z+q,.17,3.2,lag,along,'pipe');C(x+.7,.62,z+q,.17,1.4,lag,along,'pipe');C(x+5.3,.62,z+q,.17,1.4,lag,along,'pipe')}
    else C(x+3,.62,z+q,.17,6,lag,along,'pipe')
    for(const u of [.02,2,4])if(!loop||u<1)C(x+u,.62,z+q,.178,.05,steel,along,'tube')
   }
   for(const u of loop?[.8,5.2]:[1.5,4.5]){B(x+u,.2,z,.22,.42,.95,cast);B(x+u,.43,z,.12,.06,.9,dark)}
   if(loop){for(const u of [1.4,4.6]){B(x+u,1.6,z,.09,3.3,.09,dark)}B(x+3,3.28,z,3.4,.09,.09,dark)}
   obstacle(x+3,z,6,.7)
   if(!(clearRun(x+9,z,.7)&&clearRun(x+12,z,.7)&&x+6<x2))for(const q of [-.3,.3]){C(x+6,.2,z+q,.17,.9,lag,undefined,'pipe');M('globe',x+6,.62,z+q,.34,.34,.34,lag)}
  }
 }
 yield
 // Trees set out in rows and hedges at the walks, only a few years old in 1986.
 const row=(x,z,k)=>{if(barred(x,z,1)||onRoad(x,z,1.4)||way(x,z,3)||wreck(x,z)||put.some(p=>Math.hypot(p[0]-x,p[1]-z)<4.4))return
  if(late)b.tree(k%3?'birch':'poplar',x,-.1,z,range(9,15),{seed:R()*97,autumn:.3*R()})
  else b.tree(k%5===4?'pine':k%2?'birch':'poplar',x,-.1,z,range(5.5,8.5),{seed:R()*97,full:.45+.3*R(),tint:[.88,1.1,.82]})}
 for(const [x1,x2,z,d] of [[-170,-20,-70.5,8],[215,640,-88.3,9],[-170,-20,-88,9]])for(let x=x1,k=0;x<x2;x+=d,k++)row(x+range(-.4,.4),z+range(-.3,.3),k)
 for(const [x1,x2,z] of [[100,640,-77.6],[-176,-20,-63.6]])for(let x=x1;x<x2;x+=1.1)if(Math.floor(x/23)%3!==1&&!barred(x,z,.4)&&!onRoad(x,z,.8)&&!way(x,z,2)&&!wreck(x,z))b.tree('shrub',x,0,z,range(.85,1.15),{seed:R()*97,tint:late?[.9,.82,.7]:[.95,1.1,.8]})
 // Hatches, hydrants and marker posts in the lawns.
 for(let i=0,k=0;i<3000&&k<90;i++){const x=range(-180,880),z=range(-92,42);if(x>-30&&x<140&&z>-64||barred(x,z,1.4)||onRoad(x,z,1)||wreck(x,z))continue;k++
  if(k%3===0){C(x,.12,z,.55,.34,cast,undefined,'tube');C(x,.3,z,.36,.03,lid,undefined,'tube')}
  else if(k%3===1){C(x,.36,z,.11,.72,red,undefined,'tube');M('globe',x,.74,z,.24,.2,.24,red);C(x,.5,z,.05,.34,steel,facing);C(x,.06,z,.2,.06,cast,undefined,'tube')}
  else {B(x,.45,z,.12,.9,.12,white);B(x,.8,z,.125,.12,.125,red);S(x,.6,z+.066,.1,.1,64+k%10,undefined,.2)}}

 yield
 // Forecourt of the main entrance: two planted islands, benches, lamps, a board of honour.
 for(const cx of [747,812]){
  const w=27,d=19,z=101;b.box(cx,.07,z,w,.16,d,s(0x5f6b38,10,.96,0,.3))
  for(const q of [-1,1]){for(let u=-w/2;u<w/2;u+=1.5)b.box(cx+u+.75,.1,z+q*d/2,1.47,.24,.2,cast);for(let v=-d/2;v<d/2;v+=1.5833)b.box(cx+q*w/2,.1,z+v+.79,.2,.24,1.55,cast)}
  for(let u=-w/2+1;u<w/2;u+=1.15)for(const q of [-1,1])if(Math.abs(u)>1.6)b.tree('shrub',cx+u,.1,z+q*(d/2-.8),range(.8,1.05),{seed:R()*97,tint:late?[.9,.82,.7]:[.95,1.1,.8]})
  for(const u of [-9,-3,3,9])b.tree(late?'birch':'young',cx+u,.1,z+(u%2?2.2:-2.2),late?range(9,13):range(3.6,4.6),{seed:R()*97,full:late?1:.5})
  furnishStreets(n,{items:[...[-8,0,8].map(u=>({kind:'bed',x:cx+u,z:z-4.6,a:0,seed:R()})),...[-9,-3.2,3.2,9].flatMap(u=>[{kind:'bench',x:cx+u,z:z-d/2-1.1,a:PI,seed:.3},{kind:'bench',x:cx+u,z:z+d/2+1.1,a:0,seed:.6}]),...[-6,6].map(u=>({kind:'bin',x:cx+u,z:z-d/2-1,a:0,seed:.5}))]},late)
  obstacle(cx,z,w+.3,d+.3)
  for(const u of [-14.8,14.8])for(const v of [-7.5,7.5]){const x=cx+u;C(x,2.1,z+v,.055,4.2,dark);C(x,.25,z+v,.13,.5,dark);B(x,4.15,z+v,1.1,.05,.05,dark);for(const q of [-.5,.5])M('globe',x+q,4.36,z+v,.38,.38,.38,glow);obstacle(x,z+v,.2,.2)}
 }
 // Joints and drains break the wide paving.
 for(let x=729;x<833;x+=13){B(x,-.004,102,.26,.02,62,cast);for(const z of [79.5,113.5])B(x+6,.002,z,.5,.02,.5,lid)}
 for(const z of [79.5,122.5])B(779,-.003,z,108,.02,.26,cast)
 n.group(741,0,81.4,rot(),()=>{const boardRed=s(0x9c2c22,3,.5,.05,.3);B(0,1.55,0,9.4,2.2,.12,boardRed);B(0,2.86,0,9.7,.42,.16,boardRed);for(const u of [-4.6,-1.55,1.55,4.6])B(u,1.4,-.1,.12,2.8,.12,steel);if(!late)S(0,2.86,.09,8.8,.4,133,undefined,.2)
  for(let j=0;j<2;j++)for(let i=0;i<10;i++){const u=-4.14+i*.92,y=2.06-j*.98;if(late&&R()<.6)continue;B(u,y,.075,.62,.8,.03,white);B(u,y+.05,.094,.5,.6,.012,s(pick([0x9aa0a0,0xa9a294,0x8d949c]),3,.5));M('globe',u,y+.14,.1,.19,.25,.02,s(0xcbb09a,3,.7));M('pillow',u,y-.13,.1,.4,.24,.02,s(pick([0x3b4452,0x4d443c,0xdedacc]),3,.8))}});obstacle(741,81.4,9.6,.5)
 yield
 // Wet spots, oil under the parking places and leaves blown together on the paving.
 for(let i=0;i<170;i++){const x=range(729,831),z=range(75,130),oil=z>119;if(barred(x,z,.4))continue;const w=range(.2,oil?1.2:1.1);M('spill'+Math.floor(R()*3),x,.008+i*.00004,z,w,1,w*range(.4,1),s(oil?0x4b463f:pick([0x4f463d,0x544a40,0x4a423a]),12,.8,.02,.3),rot(R()*6))}
 for(let i=0;i<260;i++){const x=range(729,831),z=pick([79,90.6,111.4,122])+range(-.6,.6);if(!barred(x,z,.05))M('spill'+i%3,x,.02,z,range(.05,.12),1,range(.04,.08),s(pick([0x7d6236,0x8d7a48,0x5f4c2c]),28,.9,0,1),rot(R()*6))}
 // Checkpoint with a barrier at the works road.
 n.group(671.8,0,-86.6,rot(-H),()=>{B(0,.12,0,2.6,.24,2.6,cast);B(0,.85,0,2.3,1.3,2.3,white);B(0,2,0,2.2,1,2.2,pane);for(const u of [-1.1,0,1.1])for(const v of [-1.1,1.1]){B(u,1.5,v,.09,2.3,.09,teal);B(v,1.5,u,.09,2.3,.09,teal)}B(0,2.7,0,3,.16,3,cast);B(0,1.15,1.17,.8,2,.05,teal);S(0,2.5,1.3,1.4,.3,55,undefined,.2)
  C(2.2,.55,1.4,.12,1.1,red);L([2.2,1.05,1.4],[2.7,6,1.4],.09,white);for(let i=0;i<5;i++)L([2.28+i*.1,1.9+i*.95,1.4],[2.32+i*.1,2.35+i*.95,1.4],.096,red);B(1.9,.95,1.4,.6,.3,.2,dark)});if(!barred(671.8,-86.6,1))obstacle(671.8,-86.6,2.7,2.7)
}
