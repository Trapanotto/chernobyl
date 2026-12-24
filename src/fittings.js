// Plant fittings shared by the service rooms and corridors of the block: pipework with
// flanges and valves, cable trays, switchgear, pumps, tanks, fans, and the small things
// that hang on or stand against the walls. Types follow Soviet plant practice of the
// 1970s and 80s; their places inside the individual rooms are invented.
import {surface as s,lit,tint} from './geometry.js'
import {PI,rng,rot,sin,cos,add,sub,mul,norm,cross} from './math.js'
const H=PI/2,TAU=PI*2,facing=rot(0,H),along=rot(0,0,H)

/** Pipeline through points with proper bends. */
export function pipeline(b,points,r,m,flanges=0,bolt=m){
 for(let i=1;i<points.length;i++){
  let p=points[i-1],q=points[i];const d=norm(sub(q,p))
  if(i>1)p=add(p,mul(d,3*r));if(i<points.length-1)q=sub(q,mul(d,3*r))
  b.link(p,q,2*r,m,0,r>.13?'tube':'pipe')
  if(i<points.length-1){const n=norm(sub(points[i+1],points[i]));b.shape('bend',...points[i],r,r,r,m,[d,n,cross(d,n)])}
  const length=Math.hypot(...sub(q,p))
  for(let k=1;k<=flanges;k++){const at=add(p,mul(d,length*k/(flanges+1)));b.link(sub(at,mul(d,.05)),add(at,mul(d,.05)),r*2.9,bolt,0,'tube')}
 }
}

export function fitter(b,era,rnd){
 const fall=rng(9187),stray=(a,c)=>a+(c-a)*fall(),any=a=>a[Math.floor(fall()*a.length)]
 const B=b.box.bind(b),C=b.cyl.bind(b),L=b.link.bind(b),S=b.sign.bind(b),G=b.group.bind(b),W=b.wire.bind(b)
 const M=(mesh,x,y,z,w,h,d,m,r)=>b.shape(mesh,x,y,z,w,h,d,m,r)
 const late=era===2,range=(a,c)=>a+(c-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)],paint=late?4:3
 const run=(p,r,m,f)=>pipeline(b,p,r,m,f,bolt)
 const bolt=s(0x5d6362,3,.4,.75,1),steel=s(late?0x8d8475:0xa4aaa8,paint,.38,.7,.3),zinc=s(late?0x8f897b:0xb4bab8,paint,.45,.62,.3)
 const grey=s(late?0x858b80:0xa9b3a9,paint,.48,.12,.35),dark=s(0x2b3132,3,.55,.35,.5),rubber=s(0x17191a,3,.62,0,.5)
 const wrap=s(late?0x9d9684:0xc8cbc4,late?4:3,.42,.45,.3),lagging=s(late?0xa89f88:0xd6d2c2,late?7:3,.8,0,.3)
 const green=s(late?0x4d6b57:0x52796a,paint,.46,.12,.4),blue=s(late?0x4d6c7c:0x446d87,paint,.45,.14,.4),red=s(late?0x8c3c2c:0xa03a2e,paint,.47,.12,.4)
 const amber=s(late?0xa07a2c:0xc49a45,paint,.46,.1,.4),beige=s(late?0xb1a88c:0xd5ccb0,paint,.5,.05,.35),brown=s(0x6d4a2e,27,.6,0,.6),white=s(0xe3e2d8,3,.4,.03,.3)
 const face=s(0xefece0,3,.35,0,1),pit=s(0x131617,3,.8,0,1),copper=s(0xa8683c,3,.34,.8,.4),seam=s(late?0x6d6654:0xa3a195,3,.8,0,.4),tread=s(0x767d7e,2,.45,.65,.9),cloth=s(0x3f5670,28,.92,0,1),linen=s(0xd9d7cd,28,.92,0,1)
 const cables=[s(0x1b1d1e,3,.6,0,.5),s(0x26282b,3,.55,0,.5),s(0x3b3f41,3,.6,0,.5),s(0x5c6163,3,.6,0,.5),s(0x1d2430,3,.55,0,.5)]
 const on=c=>lit(c,late?0:era?.6:1.5),lamps=[on(0x72d68a),on(0x72d68a),on(0xffc05a),on(0xff5b3d)],off=[s(0x35553d,3,.25,0,1),s(0x6e3127,3,.25,0,1),s(0x7d6a3a,3,.25,0,1)]
 const lines=[blue,wrap,wrap,green,lagging,steel,amber]

 const lampDot=(x,y,z)=>{C(x,y,z,.019,.012,steel,facing);C(x,y,z+.009,.0135,.012,rnd()<.45&&!late?pick(lamps):pick(off),facing)}
 function gauge(x,y,z,r){
  C(x,y,z,r,.05,dark,facing,'tube');C(x,y,z+.026,r*.89,.004,face,facing,'tube')
  for(let k=0;k<9;k++){const a=-2.3+k*.575;B(x+sin(a)*r*.72,y+cos(a)*r*.72,z+.03,r*.05,r*.2,.002,dark,rot(0,0,-a))}
  const a=range(-1.9,1.2);B(x+sin(a)*r*.3,y+cos(a)*r*.3,z+.033,r*.055,r*.85,.002,red,rot(0,0,-a));C(x,y,z+.034,r*.09,.006,dark,facing)
 }
 const bolts=(x,y,z,r,n,size=.03,m=bolt)=>{for(let k=0;k<n;k++){const a=(k+.5)*TAU/n;M('nut',x+sin(a)*r,y+cos(a)*r,z,size,size,size,m,facing)}}
 /** Gate valve on a pipe along `axis`; spindle and handwheel towards +z. */
 function valve(x,y,z,r,axis='y',colour=red){
  const m=axis==='x'?along:undefined
  C(x,y,z,r*1.45,r*3.2,dark,m,'tube')
  for(const f of [-1,1])C(x+(axis==='x'?f*r*1.9:0),y+(axis==='x'?0:f*r*1.9),z,r*1.95,r*.45,steel,m,'tube')
  M('globe',x,y,z+r*.5,r*2.5,r*2.5,r*2.6,dark)
  C(x,y,z+r*1.9,r*1.25,r*.35,steel,facing,'tube');bolts(x,y,z+r*2.1,r*.95,6,r*.34)
  C(x,y,z+r*3,r*.55,r*2.2,dark,facing);C(x,y,z+r*4.6,r*.2,r*2.4,steel,facing)
  const w=Math.max(.085,r*2.1);M('wheel',x,y,z+r*4.6,w,w,w,colour,facing)
  for(let k=0;k<3;k++)B(x,y,z+r*4.6,w*1.86,w*.11,w*.1,colour,rot(0,0,k*PI/3+.3))
  C(x,y,z+r*4.65,w*.2,w*.3,colour,facing)
  if(rnd()<.6)B(x+w*.5,y-w*1.2,z+r*4.6,.07,.045,.003,white,rot(.2,0,.1))
 }
 const clamp=(x,y,z,r)=>{C(x,y,z,r*1.12,.045,dark,undefined,'tube');B(x,y,z-r-.04,.05,.05,.12,dark);for(const k of [-1,1])M('nut',x+k*r*1.2,y,z,.03,.03,.03,bolt,facing)}
 /** Vertical pipe with clamps, flanges and lagging bands. */
 function riser(x,z,r,m,y0,y1){
  C(x,(y0+y1)/2,z,r,y1-y0,m,undefined,r>.05?'tube':'pipe')
  for(let y=y0+.45;y<y1-.2;y+=1.75)clamp(x,y,z,r)
  if(m===wrap||m===lagging)for(let y=y0+.2;y<y1;y+=.62)C(x,y,z,r*1.025,.022,zinc,undefined,'tube')
  else for(let y=y0+1.3;y<y1-.3;y+=2.35){for(const f of [-.021,.021])C(x,y+f,z,r*1.62,.034,steel,undefined,'tube');for(let k=0;k<6;k++){const a=k*TAU/6;M('nut',x+sin(a)*r*1.36,y+.05,z+cos(a)*r*1.36,.026,.03,.026,bolt)}}
  if(rnd()<.55){const y=y0+range(1.2,1.8);if(y<y1)C(x,y,z,r*1.03,.1,pick([amber,green,blue,red]),undefined,'tube')}
 }
 /** Steel cable ladder along x with loose bundles. y is the bottom of the rungs. */
 function tray(x0,x1,y,z,width,full=1){
  const n=x1-x0,x=(x0+x1)/2;if(n<.3)return
  for(const f of [-1,1])B(x,y+.03,z+f*width/2,n,.075,.008,zinc)
  for(let u=x0+.15;u<x1;u+=.42)B(u,y,z,.032,.012,width,zinc)
  const count=Math.max(2,Math.round(width/.047*full));let v=-width/2+.03
  for(let k=0;k<count&&v<width/2-.02;k++){const r=range(.009,.024),lift=k%4===3?.036:0;v+=lift?0:r
   L([x0,y+.012+r+lift,z+v],[x,y+.012+r+lift+range(-.004,.008),z+v+range(-.01,.01)],r*2,pick(cables));L([x,y+.012+r+lift,z+v],[x1,y+.012+r+lift,z+v+range(-.01,.01)],r*2,pick(cables));v+=lift?0:r+range(.001,.012)}
  for(let u=x0+.5;u<x1;u+=1.9){B(u,y-.028,z,.04,.04,width+.08,dark)}
 }
 const conduit=(x,y0,y1,z)=>{L([x,y0,z],[x,y1,z],.024,zinc);for(let y=y0+.35;y<y1;y+=1.1)B(x,y,z-.008,.055,.022,.026,dark)}

 // --- Machinery -----------------------------------------------------------------
 function motor(length,r,m){
  // Horizontal motor along x, centred at the origin.
  C(0,0,0,r,length*.72,m,along,'tube')
  for(let k=0;k<18;k++){const a=k*TAU/18;B(0,sin(a)*r*1.05,cos(a)*r*1.05,length*.66,.012,r*.2,m,rot(0,-a))}
  for(const f of [-1,1]){C(f*length*.38,0,0,r*1.13,length*.07,m,along,'tube');C(f*length*.45,0,0,r*.8,length*.1,dark,along,'tube')}
  B(length*.05,r*1.12,0,length*.26,r*.42,r*.7,m);B(length*.05,r*1.36,0,length*.28,.016,r*.76,dark)
  for(const f of [-1,1])B(f*length*.24,-r*1.06,0,length*.1,r*.3,r*1.9,m)
  S(0,.02,r*1.17,r*.62,r*.36,35)
 }
 function horizontalPump(h){
  B(0,.11,.66,1.62,.22,.82,s(0x8b8a82,1,.8,.05,.3));for(const f of [-1,1])B(0,.27,.66+f*.27,1.46,.1,.09,dark)
  const hue=pick([blue,green,grey])
  G(.36,.62,.66,rot(),()=>motor(.8,.235,hue))
  C(-.12,.62,.66,.045,.34,steel,along);B(-.12,.68,.66,.25,.27,.31,amber)
  C(-.47,.62,.66,.27,.2,hue,along,'tube');M('globe',-.47,.62,.66,.36,.6,.6,hue);C(-.6,.62,.66,.16,.14,hue,along,'tube')
  for(let k=0;k<8;k++){const a=k*TAU/8;M('nut',-.36,.62+sin(a)*.24,.66+cos(a)*.24,.035,.035,.035,bolt,along)}
  run([[-.47,.9,.66],[-.47,h-.35,.66],[-.47,h-.35,.02]],.075,hue===green?blue:green,2);G(-.47,0,.66,rot(),()=>valve(0,1.42,0,.075))
  run([[-.66,.62,.66],[-.73,.62,.66]],.09,hue)
  gauge(-.24,1.24,.68,.07);L([-.24,1.2,.65],[-.47,1.12,.66],.014,copper)
  run([[.36,.92,.66],[.36,1.15,.66],[.36,1.15,.06]],.018,zinc)
  S(.36,.27,1.13,.3,.13,38+Math.floor(rnd()*4))
 }
 function verticalPump(h){
  const hue=pick([blue,grey,green]);G(0,0,.76,rot(),()=>{
   B(0,.14,0,1.16,.28,1.16,s(0x8b8a82,1,.8,.05,.3));C(0,.31,0,.5,.06,dark,undefined,'tube');for(let k=0;k<12;k++){const a=k*TAU/12;M('nut',sin(a)*.45,.36,cos(a)*.45,.05,.06,.05,bolt)}
   C(0,.55,0,.3,.42,hue,undefined,'tube');for(let k=0;k<3;k++)B(sin(k*TAU/3)*.31,.55,cos(k*TAU/3)*.31,.04,.42,.2,hue,rot(k*TAU/3))
   C(0,.78,0,.42,.05,steel,undefined,'tube');C(0,.83,0,.42,.05,hue,undefined,'tube')
   C(0,1.34,0,.36,.94,hue,undefined,'tube');for(let k=0;k<28;k++){const a=k*TAU/28;B(sin(a)*.385,1.34,cos(a)*.385,.012,.86,.05,hue,rot(a))}
   C(0,1.85,0,.41,.08,hue,undefined,'tube');C(0,1.96,0,.35,.16,dark,undefined,'tube');M('globe',0,2.03,0,.68,.24,.68,hue)
   for(const k of [-1,1])M('hoop',k*.2,2.13,0,.2,.025,.2,steel)
   B(0,1.3,.44,.3,.34,.16,hue);B(0,1.3,.527,.26,.3,.014,dark);S(.0,1.66,.373,.24,.13,35)
   run([[0,1.12,.45],[0,.95,.45],[.42,.95,.45],[.42,.03,.45]],.019,zinc)
   gauge(-.32,.92,.45,.06)
  })
  run([[-.46,.55,.76],[-.62,.55,.76],[-.62,h-.4,.76],[-.62,h-.4,.02]],.07,blue,1);valve(-.62,1.3,.76,.07)
  run([[.3,.55,.6],[.62,.55,.6],[.62,.55,.02]],.08,wrap)
 }
 function tank(h,thin){
  const r=thin?.36:.47,top=Math.min(h-.75,2.15),hue=pick([white,wrap,grey,lagging]);G(0,0,.72,rot(),()=>{
   for(let k=0;k<4;k++){const a=(k+.5)*H;B(sin(a)*r*.86,.21,cos(a)*r*.86,.09,.42,.09,dark,rot(a));B(sin(a)*r*.86,.012,cos(a)*r*.86,.17,.024,.17,dark,rot(a));for(const q of [-.055,.055])M('nut',sin(a)*r*.86+q,.03,cos(a)*r*.86+.05,.03,.035,.03,bolt)}
   C(0,(top+.42)/2,0,r,top-.42,hue,undefined,'tube');for(const y of [.42,top])M('globe',0,y,0,r*2,r*.62,r*2,hue)
   for(let y=.62;y<top;y+=.48)C(0,y,0,r*1.012,.024,zinc,undefined,'tube')
   C(0,top-.13,0,r*1.02,.1,pick([red,blue,green,amber]),undefined,'tube')
   C(0,1.18,r*.98,.2,.12,hue,facing,'tube');C(0,1.18,r+.06,.25,.035,steel,facing,'tube');bolts(0,1.18,r+.08,.215,12);B(0,1.18,r+.1,.2,.025,.03,dark)
   // Level glass with cocks, drain with valve, relief line.
   for(const y of [.72,1.62]){L([r*.72,y,r*.7],[r*.88,y,r*.86],.03,steel);C(r*.88,y,r*.86,.03,.07,steel)}
   C(r*.88,1.17,r*.86,.013,.84,s(0xcfe2df,3,.15,0,1));for(const q of [-.03,.03])L([r*.88+q,.76,r*.86],[r*.88+q,1.58,r*.86],.008,steel)
   S(0,top-.36,r*1.005+.005,.3,.17,35)
   C(0,.2,0,.05,.3,steel);run([[0,.09,0],[0,.09,r+.3]],.035,steel);valve(0,.09,r+.12,.03,'z')
   C(0,top+.24,0,.08,.4,hue,undefined,'tube');gauge(r*.42,top+.28,.05,.075);L([r*.42,top+.2,.02],[r*.3,top+.06,0],.018,steel)
  })
  run([[0,top+.2,.72],[0,h-.35,.72],[0,h-.35,.02]],.07,hue===white?blue:pick(lines),1)
  if(!thin&&rnd()<.5){for(const f of [-1,1])L([r+.09,.05,.72+f*.18],[r+.09,top+.1,.72+f*.18],.03,amber);for(let y=.3;y<top;y+=.29)L([r+.09,y,.54],[r+.09,y,.9],.022,amber)}
 }
 function filterPair(h){
  for(const f of [-1,1]){const x=f*.36;G(x,0,.6,rot(),()=>{
   for(let k=0;k<3;k++){const a=k*TAU/3;L([sin(a)*.2,.35,cos(a)*.2],[sin(a)*.27,0,cos(a)*.27],.04,dark)}
   M('globe',0,.38,0,.52,.3,.52,green);C(0,.82,0,.26,.86,green,undefined,'tube');C(0,1.27,0,.33,.05,steel,undefined,'tube');C(0,1.33,0,.33,.05,steel,undefined,'tube')
   for(let k=0;k<10;k++){const a=k*TAU/10;M('nut',sin(a)*.295,1.38,cos(a)*.295,.045,.07,.045,bolt)}
   M('globe',0,1.35,0,.5,.34,.5,green);M('hoop',0,1.55,0,.16,.025,.16,steel);gauge(0,1.06,.29,.055);S(0,.78,.268,.2,.11,35)
  });run([[x,.95,.35],[x,.95,.18],[x,h-.35,.18]],.05,f<0?blue:wrap,1);valve(x,1.75,.2,.045)}
  L([-.62,.5,.6],[.62,.5,.6],.09,blue);for(const x of [-.62,.62])C(x,.5,.6,.075,.04,steel,along)
 }
 function fan(h){
  const hue=pick([grey,zinc,blue])
  B(0,.09,.6,1.56,.12,.94,dark);for(const u of [-.68,.68])for(const w of [.24,.96])C(u,.045,w,.05,.09,rubber)
  C(-.24,.92,.62,.62,.44,hue,facing,'tube');B(-.55,1.52,.62,.6,.9,.44,hue);for(let k=0;k<18;k++){const a=k*TAU/18;M('nut',-.24+sin(a)*.585,.92+cos(a)*.585,.85,.03,.03,.03,bolt,facing)}
  C(-.24,.92,.88,.31,.12,dark,facing,'tube');C(-.24,.92,.95,.26,.012,pit,facing,'tube');for(let k=1;k<5;k++)M('ring',-.24,.92,.965,k*.125,.03,k*.125,steel,facing);for(let k=0;k<4;k++)B(-.24,.92,.965,.55,.012,.01,steel,rot(0,0,k*PI/4))
  C(-.24,.92,.96,.05,.05,steel,facing)
  B(.5,.38,.6,.5,.42,.6,dark);G(.5,.82,.6,rot(H),()=>motor(.56,.19,green));B(.16,.9,.36,.62,.5,.05,amber)
  for(const y of [1.97,2.04])B(-.55,y,.62,.7,.04,.54,steel);B(-.55,2.005,.62,.56,.05,.4,rubber)
  B(-.55,(2.06+h)/2,.62,.6,h-2.06,.44,zinc);for(let y=2.35;y<h;y+=.6)B(-.55,y,.62,.68,.03,.52,steel)
  run([[.5,1.12,.6],[.5,1.7,.6],[.5,1.7,.06]],.016,zinc);S(-.55,1.5,.845,.3,.17,35)
 }
 function cabinet(kind,h){
  // Four families: relay cabinet with glazed door, switchgear, instrument rack, terminal cabinet.
  const type=kind==='k'?pick([1,3,3]):pick([0,1,2,2]),hue=type===1?grey:pick([grey,beige,beige]),w=.92
  B(0,.05,.36,w,.1,.6,dark);B(0,1.05,.36,w,1.9,.6,hue);B(0,2.025,.36,w+.02,.05,.63,dark)
  if(type===0){
   B(0,1.12,.665,w-.06,1.66,.02,dark);B(0,1.12,.668,w-.2,1.5,.02,pit)
   for(let j=0;j<6;j++)for(let i=0;i<5;i++){const x=-.29+i*.145,y=.52+j*.24;B(x,y,.684,.1,.15,.03,j%3===1?dark:beige);B(x,y+.02,.7,.06,.055,.006,j%3===1?face:steel);if(rnd()<.3)lampDot(x,y-.05,.7)}
   for(let j=0;j<6;j++)L([-.35,.42+j*.24,.69],[.35,.42+j*.24,.69],.01,copper)
   for(const x of [-.36,.36])B(x,1.12,.712,.03,1.58,.02,hue);for(const y of [.32,1.92])B(0,y,.712,.74,.03,.02,hue)
   B(.4,1.1,.7,.022,.14,.04,steel)
  }else if(type===1){
   for(const [y,a] of [[1.6,.66],[.72,1.02]]){B(0,y,.67,w-.05,a,.018,hue);B(0,y+a/2+.012,.664,w,.012,.02,pit)}
   for(const x of [-.24,.06])gauge(x,1.74,.69,.085);for(let k=0;k<4;k++)lampDot(-.3+k*.1,1.52,.683)
   B(.3,1.6,.7,.1,.24,.05,dark);B(.3,1.66,.75,.035,.14,.09,red,rot(0,-.3))
   for(let k=0;k<9;k++)B(0,.33+k*.032,.683,.56,.011,.012,dark,rot(0,.5));B(0,.98,.682,.34,.17,.006,face);S(0,.98,.688,.3,.15,11)
   for(const y of [.35,1.1])C(-.42,y,.69,.016,.1,steel);B(.37,.75,.7,.03,.16,.045,steel);C(.37,.75,.725,.025,.02,dark,facing)
  }else if(type===2){
   for(let j=0;j<4;j++){const y=1.78-j*.36;B(0,y,.672,w-.05,.335,.02,hue);for(const x of [-.4,.4])for(const v of [-.14,.14])C(x,y+v,.685,.009,.008,steel,facing)
    if(j<2)for(const x of [-.2,.2]){B(x,y,.7,.3,.26,.05,dark);B(x,y+.02,.727,.24,.16,.004,face);for(let k=0;k<5;k++)B(x-.09+k*.045,y+.02,.73,.003,.15,.002,green);B(x+range(-.08,.08),y+.02,.733,.006,.15,.003,red);B(x,y-.1,.728,.2,.025,.004,beige)}
    else if(j===2)for(let i=0;i<8;i++){lampDot(-.32+i*.09,y+.09,.685);C(-.32+i*.09,y-.02,.692,.017,.03,i%3?dark:red,facing);B(-.32+i*.09,y-.09,.684,.06,.02,.003,face)}
    else for(let i=0;i<6;i++){const x=-.3+i*.12;B(x,y,.69,.08,.24,.03,beige);C(x,y+.05,.71,.024,.02,dark,facing);B(x,y+.05,.722,.008,.045,.008,face,rot(0,0,range(-1,1)))}
   }
   B(-.36,.42,.685,.02,.12,.03,steel);B(.36,.42,.685,.02,.12,.03,steel)
  }else{
   for(const f of [-1,1]){B(f*.225,1.06,.67,.43,1.8,.02,hue);for(const y of [.3,1.06,1.82])C(f*.44,y,.68,.013,.08,steel);for(let k=0;k<6;k++)for(const v of [.32,1.72])B(f*.225,v+k*.028,.682,.26,.009,.01,dark,rot(0,.5))}
   B(.03,1.06,.695,.02,.22,.03,steel);S(-.225,1.42,.683,.17,.11,2);B(.225,1.42,.682,.2,.1,.004,face)
  }
  if(rnd()<.8){B(-.24,1.965,.68,.32,.055,.008,face);B(-.24,1.965,.686,.22,.014,.003,dark)}
  if(h<2.4)return
  // Cables leave through the roof.
  for(let k=0;k<5;k++){const x=-.3+k*.14+range(-.02,.02);L([x,2.04,.3],[x+range(-.03,.03),h-.28,.22+k*.012],range(.022,.045),pick(cables));C(x,2.06,.3,.034,.05,steel)}
 }
 function pipeBank(h){
  for(let j=0;j<3;j++){const u=(j-1)*.42,r=[.105,.075,.13][(j+Math.floor(rnd()*3))%3],m=pick(lines)
   riser(u,.4,r,m,0,h);valve(u,1.05+j*.18,.4,r*.86,'y',pick([red,red,blue]));C(u,.02,.4,r*1.7,.04,dark,undefined,'tube')
   if(rnd()<.6){L([u+r,1.7,.44],[u+r+.08,1.7,.5],.016,copper);gauge(u+r+.08,1.77,.5,.055)}
  }
  B(0,2.25,.24,1.3,.07,.07,dark);for(const u of [-.62,.62])B(u,2.25,.12,.07,.07,.26,dark)
 }
 function bench(kind){
  B(0,.86,.5,1.8,.06,.76,brown);B(0,.83,.13,1.8,.12,.03,brown);for(const u of [-.82,.82])for(const w of [.18,.82])B(u,.42,w,.05,.83,.05,grey);B(0,.22,.5,1.66,.03,.66,grey)
  B(.52,.62,.5,.54,.38,.66,grey);for(let j=0;j<3;j++){B(.52,.73-j*.12,.836,.5,.105,.012,beige);B(.52,.73-j*.12,.848,.12,.014,.02,steel)}
  if(kind==='w'){
   B(-.6,.93,.72,.17,.08,.2,blue);B(-.6,1.02,.68,.15,.1,.09,blue);B(-.6,1.02,.8,.15,.1,.05,blue);C(-.6,1.0,.9,.014,.2,steel,facing);L([-.7,1,1],[-.5,1,1],.014,steel)
   for(let k=0;k<7;k++)B(-.2+k*.14,.9,range(.35,.75),range(.02,.03),.02,range(.12,.26),k%2?steel:bolt,rot(range(-1,1)))
   C(.55,.94,.35,.06,.12,red);C(.72,.95,.32,.045,.14,dark);B(.1,.93,.3,.24,.09,.17,red);B(.1,.99,.3,.1,.03,.03,steel)
   B(0,1.72,.03,1.6,.86,.03,brown);for(let k=0;k<11;k++){const x=-.68+k*.135,l=.34-k*.018;B(x,1.86-l*.3,.06,.024,l,.012,steel);C(x,1.86+l*.2,.062,.03,.012,steel,facing);if(k%3===0)B(x,1.45,.065,.07,.03,.02,brown)}
  }else{
   B(-.45,1.07,.42,.5,.36,.34,grey);B(-.56,1.11,.592,.22,.18,.006,s(0x20342e,3,.2,.1,1));for(let k=0;k<3;k++)C(-.33+k*.07,1.1,.6,.02,.02,dark,facing);gauge(-.29,1.19,.595,.045)
   B(.25,.9,.5,.3,.015,.21,face,rot(.2));B(.27,.913,.51,.29,.012,.2,beige,rot(-.12));C(.6,.94,.35,.04,.1,white);L([.44,.905,.62],[.56,.905,.7],.009,blue)
   // Desk lamp and notice board.
   C(.78,.9,.25,.09,.02,dark);L([.78,.9,.25],[.72,1.2,.28],.016,steel);L([.72,1.2,.28],[.5,1.34,.42],.016,steel);C(.48,1.31,.44,.075,.09,green,rot(0,.5),'tube')
   B(0,1.74,.03,1.5,.8,.03,brown);S(-.38,1.76,.05,.62,.62,kind==='d'?13:19);for(let k=0;k<3;k++)B(.16+k*.22,1.75+range(-.08,.08),.048,.17,.25,.003,k%2?face:beige,rot(0,0,range(-.05,.05)))
  }
  C(-.1,.46,1.02,.16,.035,brown);for(let k=0;k<4;k++){const a=(k+.5)*H;L([-.1+sin(a)*.1,.45,1.02+cos(a)*.1],[-.1+sin(a)*.17,0,1.02+cos(a)*.17],.022,grey)}
 }
 function washroom(j){
  if(j%2){for(let k=0;k<4;k++){const x=-.68+k*.45;B(x,1,.28,.43,1.8,.46,beige);B(x,1,.515,.4,1.74,.012,beige);B(x,1.88,.52,.41,.01,.02,dark);for(let q=0;q<4;q++)B(x,1.68+q*.03,.523,.22,.01,.004,dark);B(x+.15,1,.53,.018,.09,.025,steel);B(x-.05,1.5,.523,.09,.05,.003,face)}
   B(0,.42,.86,1.7,.04,.28,brown);for(const u of [-.7,.7])B(u,.2,.86,.04,.4,.24,grey);return}
  for(const u of [-.45,.45]){B(u,.84,.28,.56,.16,.44,white);B(u,.915,.29,.46,.02,.34,s(0xc9ccc6,3,.2,0,1));C(u,.4,.16,.045,.75,white);C(u,1.02,.1,.02,.22,steel);L([u,1.12,.1],[u,1.1,.28],.024,steel);for(const q of [-.08,.08])C(u+q,1.0,.09,.022,.05,q<0?blue:red,facing);B(u,1.62,.02,.46,.6,.02,s(0xb9c6c6,3,.06,.9,1));B(u,1.27,.09,.5,.015,.14,white);B(u-.12,1.3,.09,.08,.04,.05,beige)}
  L([-.9,.62,.05],[.9,.62,.05],.03,steel);L([-.9,.52,.05],[.9,.52,.05],.03,steel);B(.86,1.3,.1,.02,.02,.2,steel);B(.86,1.08,.17,.02,.44,.22,linen)
 }
 function machine(kind,h){
  h=Math.max(2.45,h)
  if('eiko'.includes(kind))cabinet(kind,h)
  else if(kind==='p'||kind==='m')rnd()<.55?horizontalPump(h):verticalPump(h)
  else if(kind==='v')fan(h)
  else if(kind==='f')rnd()<.7?filterPair(h):tank(h,true)
  else if(kind==='c')tank(h,rnd()<.25)
  else if(kind==='z')washroom(Math.floor(rnd()*2))
  else if('wdu'.includes(kind))bench(kind)
  else pipeBank(h)
 }

 // --- On and against the wall ----------------------------------------------------
 // Wall frame: u along the wall, y up, z into the room; the plaster ends at z = .13.
 const F=.13
 const small={
  panel(u,top){const w=range(.42,.62),y=1.55;B(u,y,F+.09,w,.7,.18,grey);B(u,y,F+.186,w-.05,.64,.014,grey);B(u+w*.38,y,F+.2,.02,.07,.02,dark);S(u,y+.17,F+.196,.15,.13,2);for(let k=0;k<3;k++)lampDot(u-.08+k*.08,y-.08,F+.196)
   for(let k=0;k<4;k++){const x=u-w*.32+k*w*.2;conduit(x,y+.36,top,F+.06);C(x,y+.37,F+.06,.02,.05,dark)}for(const k of [-.1,.08]){conduit(u+k,.2,y-.36,F+.04)}},
  gauges(u){B(u,1.55,F+.03,.86,.44,.03,grey);for(let k=0;k<3;k++){const x=u-.27+k*.27;gauge(x,1.6,F+.075,.095);B(x,1.45,F+.048,.12,.035,.003,face);run([[x,1.48,F+.04],[x,.75-k*.07,F+.04],[u+.55,.75-k*.07,F+.04],[u+.55,.12,F+.04]],.007,copper);C(x,1.18,F+.05,.016,.07,steel);B(x,1.18,F+.085,.055,.012,.012,red)}},
  sockets(u,top){B(u,1.5,F+.025,.085,.085,.05,dark);B(u,1.5,F+.055,.02,.04,.02,white);conduit(u,1.54,top,F+.018);conduit(u+.02,.92,1.46,F+.018);for(const k of [-.055,.055])C(u+.02+k,.88,F+.03,.043,.05,k<0?dark:white,facing)},
  extinguisher(u){B(u,1.2,F+.015,.12,.3,.02,dark);C(u,.98,F+.11,.075,.5,red,undefined,'tube');M('globe',u,1.23,F+.11,.15,.1,.15,red);C(u,1.3,F+.11,.02,.07,steel);B(u+.03,1.35,F+.12,.14,.02,.03,dark);W([u+.05,1.32,F+.12],[u+.09,.95,F+.17],.03,.022,rubber,6);M('hoop',u,1.08,F+.11,.158,.03,.158,steel,undefined);B(u,.98,F+.186,.08,.12,.003,face);B(u,1.72,F+.01,.24,.24,.012,red);B(u,1.72,F+.018,.05,.14,.004,white)},
  hydrant(u,top){B(u,1.2,F+.12,.62,.72,.24,red);B(u,1.2,F+.245,.57,.67,.014,red);B(u,1.3,F+.255,.36,.26,.006,s(0x2c3a3a,3,.12,.1,1));C(u,1.3,F+.246,.1,.03,linen,facing,'tube');S(u,1.03,F+.258,.32,.16,53);B(u+.25,1.18,F+.26,.02,.08,.02,steel);riser(u-.42,F+.09,.035,red,0,top);finish(u-.42,F+.09,.035,red,top);L([u-.42,1,F+.09],[u-.3,1,F+.09],.05,red)},
  valves(u,top){const r=range(.05,.085),m=pick(lines);riser(u,F+.17,r,m,0,top);finish(u,F+.17,r,m,top);const v=range(.95,1.35);valve(u,v,F+.17,r*.8);if(rnd()<.6){run([[u,v+.42,F+.17],[u+.34,v+.42,F+.17],[u+.34,v-.42,F+.17],[u,v-.42,F+.17]],r*.45,m);valve(u+.34,v,F+.17,r*.42)}gauge(u-.16,v+.52,F+.18,.06);L([u-.16,v+.46,F+.16],[u,v+.4,F+.17],.014,copper)},
  notice(u){const id=pick([19,19,107,13]);B(u,1.86,F+.012,.92,.62,.022,brown);S(u,1.86,F+.026,.86,.56,id);for(let k=0;k<2;k++)if(rnd()<.7)B(u+.6+k*.24,1.82+range(-.1,.1),F+.004,.19,.27,.003,k?face:beige,rot(0,0,range(-.04,.04)))},
  phone(u,top){B(u,1.48,F+.012,.3,.42,.024,brown);B(u,1.46,F+.06,.19,.24,.09,rubber);C(u,1.42,F+.108,.062,.012,dark,facing);C(u,1.42,F+.115,.04,.006,face,facing);for(const k of [-.085,.085])C(u+k,1.6,F+.09,.032,.05,rubber,facing);B(u,1.61,F+.075,.18,.032,.036,rubber);W([u-.09,1.58,F+.09],[u-.07,1.36,F+.08],.16,.012,rubber,8);conduit(u,1.69,top,F+.012);B(u+.32,1.55,F+.004,.2,.28,.003,face)},
  coats(u){B(u,1.78,F+.012,.95,.09,.024,brown);for(let k=0;k<5;k++){const x=u-.38+k*.19;L([x,1.76,F+.02],[x,1.74,F+.09],.012,steel);if(k%2===0){M('coatHung'+k/2%2,x,1.735,F+.03,.95,1.02,.9,pick([linen,cloth,linen]))}}B(u,1.98,F+.1,1,.02,.2,brown);for(const k of [-.25,.18]){M('globe',u+k,2.0,F+.11,.23,.24,.25,pick([white,amber,white]));C(u+k,2.0,F+.11,.14,.008,white,undefined,'tube')}},
  grille(u,top){const y=Math.min(top-.35,2.45);B(u,y,F+.012,.72,.42,.024,zinc);B(u,y,F+.025,.64,.34,.006,pit);for(let k=0;k<9;k++)B(u,y-.15+k*.038,F+.034,.64,.007,.03,zinc,rot(0,.7));for(const a of [-.33,.33])for(const c of [-.18,.18])C(u+a,y+c,F+.026,.009,.008,bolt,facing)},
  radiator(u){for(let k=0;k<11;k++){const x=u-.35+k*.07;M('pillow',x,.46,F+.13,.062,.56,.17,beige);C(x,.46,F+.215,.014,.46,beige)}for(const y of [.24,.68])L([u-.5,y,F+.12],[u+.39,y,F+.12],.045,beige);run([[u-.5,.68,F+.12],[u-.6,.68,F+.12],[u-.6,2.2,F+.12],[u-.6,2.2,F-.02]],.02,beige);C(u-.6,2.2,F+.01,.04,.02,beige,facing,'tube');C(u-.5,.24,F+.12,.02,.08,steel,along);for(const k of [-.3,.3])B(u+k,.12,F+.12,.03,.24,.03,dark)},
  bulkhead(u,top){const y=Math.min(top-.25,2.62);M('globe',u,y,F+.05,.26,.18,.2,white);B(u,y,F+.02,.32,.23,.04,dark);for(const k of [-.07,0,.07])M('hoop',u+k,y,F+.05,.21,.012,.21,dark,along);conduit(u,y+.1,top,F+.02)},
  sleeve(u,top){const y=range(1.95,Math.min(2.5,top-.2)),r=range(.05,.09);B(u,y,F+.008,r*4.4,r*4.4,.016,dark);C(u,y,F+.03,r*1.35,.05,steel,facing,'tube');bolts(u,y,F+.02,r*1.75,4);const m=pick(lines);run([[u,y,F],[u,y,F+.24],[u,top,F+.24]],r,m);finish(u,F+.24,r,m,top)},
  broom(u){L([u,.02,F+.22],[u+.07,1.45,F+.03],.026,brown);B(u-.004,.09,F+.22,.3,.14,.05,amber,rot(0,0,.05));C(u+.42,.15,F+.2,.14,.28,zinc,undefined,'tube');C(u+.42,.285,F+.2,.125,.01,pit,undefined,'tube');M('hoop',u+.42,.3,F+.2,.28,.02,.28,steel,undefined);L([u+.4,.2,F+.2],[u+.62,1.35,F+.03],.024,brown);M('pillow',u+.39,.24,F+.21,.18,.2,.12,linen)},
  boxes(u){B(u,.2,F+.17,.5,.34,.3,brown);B(u,.385,F+.17,.52,.02,.32,brown);B(u+.02,.47,F+.17,.36,.15,.2,green);B(u+.02,.55,F+.17,.12,.03,.03,steel);C(u+.42,.13,F+.14,.1,.26,blue);C(u+.42,.27,F+.14,.03,.03,steel)},
  ladder(u,top){const h=Math.min(2.7,top-.2);for(const f of [-1,1])L([u+f*.19,0,F+.5],[u+f*.19,h,F+.03],.04,steel);for(let k=1;k<h/.28;k++){const t=k*.28/h;L([u-.19,t*h,F+.5-.47*t],[u+.19,t*h,F+.5-.47*t],.026,steel)}},
  bottles(u){for(let k=0;k<3;k++){const m=[blue,s(0x20201f,3,.5,.1,.4),s(0x7c7f7d,3,.5,.1,.4)][k],x=u-.24+k*.24;C(x,.66,F+.15,.108,1.28,m,undefined,'tube');M('globe',x,1.3,F+.15,.216,.24,.216,m);C(x,1.45,F+.15,.034,.1,steel);C(x,1.03,F+.15,.109,.05,white,undefined,'tube')}for(const y of [.4,1.08])B(u,y,F+.27,.78,.035,.012,dark);for(const f of [-1,1])for(const y of [.4,1.08])B(u+f*.39,y,F+.13,.012,.035,.28,dark)},
  shelf(u){for(const y of [.12,.62,1.12,1.62])B(u,y,F+.17,1.1,.025,.32,grey);for(const f of [-1,1])for(const w of [.02,.32])B(u+f*.54,.9,F+w,.035,1.8,.035,grey);for(let j=0;j<4;j++)for(let k=0;k<5;k++){const x=u-.42+k*.21,y=.135+j*.5,h=range(.1,.3);rnd()<.5?B(x,y+h/2,F+.17,range(.1,.18),h,.22,pick([brown,green,beige,red,grey]),rot(range(-.1,.1))):rnd()<.6?C(x,y+h/2,F+.17,range(.04,.08),h,pick([steel,blue,white,amber]),undefined,'tube'):0}},
  drum(u){for(const f of [-1,1]){C(u,.42,F+.18+f*.13,.42,.03,brown,facing,'tube');for(let k=0;k<6;k++)M('nut',u+sin(k)*.26,.42+cos(k)*.26,F+.18+f*.15,.03,.03,.03,bolt,facing)}C(u,.42,F+.18,.3,.24,rubber,facing,'tube');for(let k=0;k<7;k++)M('hoop',u,.42,F+.075+k*.035,.61,.034,.61,cables[k%5],facing);W([u+.3,.4,F+.2],[u+.62,.02,F+.3],.08,.028,rubber,6)}
 }
 const wide={panel:.8,gauges:1.25,sockets:.35,extinguisher:.45,hydrant:1.05,valves:.8,notice:1.35,phone:.7,coats:1.1,grille:.8,radiator:1.2,bulkhead:.4,sleeve:.5,broom:.9,boxes:.9,ladder:.6,bottles:.85,shelf:1.2,drum:1.1}
 const deep={radiator:.32,ladder:.6,bottles:.36,shelf:.4,drum:.42,boxes:.4,broom:.35}
 const taste=kind=>'gt'.includes(kind)?['panel','sockets','extinguisher','valves','notice','phone','bulkhead','sleeve','radiator','gauges','hydrant','boxes','grille','broom']:kind==='l'?['phone','notice','extinguisher','sockets','radiator']:kind==='s'?['extinguisher','sockets','radiator','valves','bulkhead']
  :'eiko'.includes(kind)?['panel','sockets','phone','notice','radiator','shelf','grille','coats','extinguisher','boxes','bulkhead']:'wduz'.includes(kind)?['coats','shelf','radiator','notice','bottles','sockets','broom','boxes','drum','ladder','phone','panel']
  :['valves','valves','gauges','panel','sleeve','sockets','bottles','broom','ladder','drum','boxes','bulkhead','grille','extinguisher','shelf','gauges']
 /** Fill a stretch of wall. `taken` are spans held by machinery. Reports standing objects. */
 let roof=0
 /** Upper end of a pipe on the wall: through the ceiling, or round a bend into the wall. */
 const finish=(u,v,r,m,top)=>{if(roof)C(u,roof-.03,v,r*1.7,.05,steel,undefined,'tube');else{run([[u,top-.02,v],[u,top+r*1.6,v],[u,top+r*1.6,F-.02]],r,m);C(u,top+r*1.6,F+.02,r*1.6,.04,steel,facing,'tube')}}
 function dress(u0,u1,top,kind,taken,stand,narrow,ceiling=0){
  roof=ceiling;const reach=ceiling||Math.min(top,3.05)-.12,choice=taste(kind);let last=''
  // Construction joints of the wall panels and a bead at the top.
  for(let u=u0+(u1-u0)%3/2+.02;u<u1;u+=3)if(u-u0>.3&&u1-u>.3)B(u,top/2+.75,.101,.008,top-1.5,.004,seam)
  for(let y=3.3;y<top-.4;y+=3.3)B((u0+u1)/2,y,.101,u1-u0,.008,.004,seam)
  let u=u0+range(.12,.4)
  while(u<u1-.3){
   const open=choice.filter(n=>n!==last&&u+wide[n]<u1-.06&&!(narrow&&deep[n]>.33)&&!taken.some(([a,c])=>u<c&&u+wide[n]>a))
   if(!open.length){u+=.3;continue}
   const n=pick(open),c=u+wide[n]/2;small[n](c,reach);last=n
   if(deep[n]>.33)stand(c,wide[n]*.5,F+deep[n])
   u+=wide[n]+range(.12,kind==='l'?1.6:'gt'.includes(kind)?.95:.7)
  }
  // Behind the machinery only the zone above head height stays visible.
  for(const [a,c] of taken)if(rnd()<.6&&c<u1&&a>u0)small[pick(['bulkhead','sleeve'])]((a+c)/2,reach)
  if(u1-u0>1.1)services(u0+.06,u1-.06,reach,kind)
 }
 const dye=[s(0x23282a,3,.8,0,1),s(0x8c2f26,3,.8,0,1),s(0x2d5168,3,.8,0,1)],mend=[s(late?0x8f8871:0xc7c6b8,3,.9,0,.3),s(late?0x7d7767:0xdedccf,3,.9,0,.3)]
 /** What was added over the years: conduits and small lines above head height, drops to switches, stencilled numbers, mended plaster. */
 function services(a,c,top,kind){
  const n=c-a,m=(a+c)/2,high=Math.min(2.24,top-.45),count=2+Math.floor(fall()*3);if(high<1.9)return
  const kinds=[];for(let i=0;i<count;i++){const r=[.011,.011,.016,.024][Math.floor(fall()*4)],y=high+i*.052,mat=[zinc,cables[1],copper,blue,lagging,zinc][Math.floor(fall()*6)];kinds.push([y,r,mat]);L([a,y,F+.03],[c,y,F+.03],r*2,mat)}
  for(let u=a+.3;u<c;u+=.95){B(u,high+(count-1)*.026,F+.008,.03,count*.052+.03,.012,dark);for(const [y,r] of kinds)B(u,y,F+.032,.035,r*2.4,r*2.6,steel)}
  for(let u=a+stray(.5,1.5);u<c-.3;u+=stray(1.6,3.6)){
   // Junction box with a drop: isolator, thermostat, small valve or sampling tap.
   B(u,high+(count-1)*.026,F+.045,.15,.17,.09,fall()<.5?grey:beige);for(const f of [-.055,.055])C(u+f,high+(count-1)*.026,F+.091,.007,.006,bolt,facing)
  }
  // Drain line above the skirting with a few clamps.
  if(fall()<.55){const y=stray(.24,.34),mat=any([steel,green,blue,copper]);L([a,y,F+.045],[c,y,F+.045],.036,mat);for(let u=a+.4;u<c;u+=1.3)B(u,y,F+.03,.03,.06,.06,dark);if(n>2.4){const u=a+n*stray(.3,.7);C(u,y,F+.045,.034,.09,steel,along,'tube');C(u,y+.05,F+.045,.01,.06,steel);B(u,y+.085,F+.045,.09,.012,.02,red)}}
  for(let u=a+stray(.2,1.4);u<c-.5;u+=stray(2.2,4.4)){
   // Stencilled room and equipment numbers, arrows of the flow direction.
   const col=any(dye),y=stray(1.52,1.72),w=.052;[...Array(5).keys()].forEach(k=>k===2?B(u+k*w,y,F+.004,.03,.009,.002,col):S(u+k*w,y,F+.004,.055,.08,64+Math.floor(fall()*10),undefined,late?.05:.12))
   if(fall()<.5){const A=u+.02,q=y-.13;B(A+.12,q,F+.004,.22,.02,.002,col);for(const f of [-1,1])B(A+.21,q+f*.018,F+.004,.07,.016,.002,col,rot(0,0,-f*.7))}
  }
  for(let i=0;i<n/2.6;i++){const w=stray(.12,.5),h=stray(.1,.38);const low=fall()<.35;B(a+w/2+fall()*(n-w),low?stray(.4,1.2):stray(1.55,2.05),F+.0015,w,h,.003,low?s(late?0x6d7370:0x7f8f8c,3,.8,0,.3):any(mend),rot(0,0,stray(-.05,.05)))}
 }
 /** Upper zone of tall rooms: trays on brackets, pipe runs, grilles and lamps. */
 function upper(u0,u1,top){
  const n=u1-u0,x=(u0+u1)/2;if(n<1.2)return // end pieces beside doors
  tray(u0+.05,u1-.05,3.42,F+.24,.4);tray(u0+.05,u1-.05,3.74,F+.24,.4,.7)
  for(let u=u0+.4;u<u1;u+=1.5){B(u,3.6,F+.03,.05,.6,.05,dark);for(const y of [3.4,3.72])B(u,y,F+.25,.05,.04,.46,dark)}
  let y=4.25;for(let k=0;k<4&&y<top-.7;k++){const r=range(.06,.16),m=pick(lines);y+=r;C(x,y,F+.12+r,r,n,m,along,'tube');for(let u=u0+.8;u<u1;u+=2.4){B(u,y-r-.03,F+.12+r*.7,.08,.05,.24+r*2,dark);C(u+.9,y,F+.12+r,r*1.05,.03,m===wrap?zinc:steel,along,'tube')}y+=r+range(.12,.3)}
  for(let u=u0+1.5;u<u1-.8;u+=4.6){
   if(y+1<top){B(u,y+.75,F+.02,1.1,.7,.04,zinc);B(u,y+.75,F+.04,1,.6,.01,pit);for(let k=0;k<12;k++)B(u,y+.48+k*.05,F+.05,1,.009,.045,zinc,rot(0,.7))}
   const v=u+2.2;if(v<u1-.4&&y+.6<top){B(v,(y+top)/2,F+.05,.3,top-y,.1,s(0x85827b,0,.76,.05,.23));if(top-y>2){M('globe',v,y+.8,F+.2,.34,.24,.24,white);B(v,y+.8,F+.13,.4,.3,.05,dark)}}
  }
 }

 // --- Ceiling ------------------------------------------------------------------
 /** Services under the ceiling, along local z. Centre of the room is the origin. */
 function overhead(breadth,len,top,kind,index){
  G(0,0,0,rot(H),()=>{ // local x now runs along the room
   const side=index%2?1:-1,edge=breadth/2
   const span=Math.max(3,Math.round(len/1.9)),hangers=[]
   for(let k=0;k<span;k++)hangers.push(-len/2+(k+.5)*len/span)
   tray(-len/2+.02,len/2-.02,top-.36,side*(edge-.5),.42);if(breadth>2.6)tray(-len/2+.02,len/2-.02,top-.62,side*(edge-.42),.3,.8)
   for(const u of hangers){for(const w of [.27,.73])L([u,top,side*(edge-w)],[u,top-.4,side*(edge-w)],.014,zinc);B(u,top-.385,side*(edge-.5),.04,.035,.52,dark)}
   const pipes=breadth>3.6?4:3;let v=.3
   for(let k=0;k<pipes;k++){const r=[.085,.06,.105,.04][k],m=lines[(index+k*2)%lines.length];v+=r
    C(0,top-.32,-side*(edge-v),r,len,m,along,r>.05?'tube':'pipe')
    for(const u of hangers){L([u,top,-side*(edge-v)],[u,top-.32+r,-side*(edge-v)],.012,zinc);C(u,top-.32,-side*(edge-v),r*1.13,.04,dark,along,'tube')}
    if(m===wrap||m===lagging)for(let u=-len/2+.3;u<len/2;u+=.8)C(u,top-.32,-side*(edge-v),r*1.03,.02,zinc,along,'tube')
    else for(let u=-len/2+1.7+k;u<len/2;u+=4.4){for(const f of [-.022,.022])C(u+f,top-.32,-side*(edge-v),r*1.7,.034,steel,along,'tube')}
    v+=r+.075}
   // Rectangular air duct with flanged joints and outlets.
   if(breadth>4.4&&!'eiko'.includes(kind)||'vm'.includes(kind)&&breadth>4){const z=side*(edge-1.32),h=.36
    B(0,top-.24,z,len-.04,h,.62,zinc);for(let u=-len/2+.6;u<len/2;u+=1.25){B(u,top-.24,z,.035,h+.07,.7,steel);B(u+.62,top-.24,z,.006,h+.008,.63,dark)}
    for(let u=-len/2+1.5;u<len/2-.5;u+=3.75){B(u,top-.43,z,.5,.03,.4,dark);for(let k=0;k<7;k++)B(u-.2+k*.066,top-.45,z,.01,.03,.36,zinc,rot(0,0,.6))}
   }
   // Conduits from lamp to lamp, junction boxes.
   for(const w of [-.07,.07])L([-len/2,top-.02,w],[len/2,top-.02,w],.02,zinc);for(let u=-len/2+1.3;u<len/2;u+=2.62){C(u,top-.03,0,.05,.05,dark);L([u,top-.02,0],[u,top-.02,side*edge*.9],.018,zinc)}
  })
 }
 /** Batten luminaire: enamelled tray, two tubes and end caps. */
 function luminaire(u,y,v,light,alive){
  // In 2019 some hang from one end only.
  if(late&&fall()<.22){const f=fall()<.5?1:-1;L([u+f*.75,y,v],[u+f*.75,y-.3,v],.012,dark);L([u-f*.7,y,v],[u-f*.42,y-.95,v+.05],.008,dark);G(u+f*.06,y-.62,v,rot(0,0,f*.56),()=>{B(0,0,0,1.62,.08,.17,grey);B(0,-.045,0,1.6,.012,.36,white);C(0,-.1,-.075,.019,1.46,white,along);for(const e of [-1,1])B(e*.755,-.085,0,.03,.075,.2,white)});return}
  B(u,y-.04,v,1.62,.08,.17,grey);B(u,y-.085,v,1.6,.012,.36,white);for(const f of [-1,1])B(u,y-.115,v+f*.185,1.6,.07,.012,white,rot(0,f*-.5))
  for(const f of [-1,1]){C(u,y-.14,v+f*.075,.019,1.46,alive?light:white,along);for(const e of [-1,1]){B(u+e*.755,y-.125,v+f*.075,.03,.075,.05,white)}}
 }

 // --- Floor --------------------------------------------------------------------
 function floor(w,d,index){
  const long=d>w,len=Math.max(w,d),edge=Math.min(w,d)/2
  G(0,0,0,rot(long?H:0),()=>{
   // Cable duct with lifting covers, gullies and a drain channel.
   const z=(index%2?1:-1)*Math.min(edge-1.28,.95);if(edge>1.9){for(let u=-len/2+.7;u<len/2-.6;u+=1.02){B(u,.006,z,1,.012,.56,tread);for(const f of [-.36,.36]){B(u+f,.013,z,.09,.004,.03,pit)}}for(const f of [-1,1])B(0,.008,z+f*.3,len-.3,.016,.035,dark)}
   for(let u=-len/2+1.9;u<len/2-1;u+=6.3){const q=-z*.9;B(u,.005,q,.34,.01,.34,dark);for(let k=0;k<7;k++)B(u-.12+k*.04,.012,q,.014,.008,.27,steel)}
   work(len,edge,z,index)
  })
 }
 /** Traces of work on the open floor. Everything is flat enough to step over. */
 function work(len,edge,z,index){
  const free=Math.max(.3,edge-1.75),half=Math.max(.4,len/2-1.7),side=-Math.sign(z),spot=()=>[stray(-half,half),side*stray(.35,Math.max(.5,free))]
  const oil=[s(0x3d3b35,3,.3,.03,1),s(0x55524a,3,.42,.02,1),s(late?0x5b3f2c:0x4a4236,3,.5,.02,1)],yellow=s(late?0x8f7738:0xd1a530,3,.6,.02,.8),hose=[s(0x2b2c2c,3,.6,0,.6),s(late?0x6c4334:0x9c3a2c,3,.6,0,.6),s(0x4a5a49,3,.6,0,.6)]
  for(let i=0;i<2+len/3;i++){const [u,v]=spot(),r=stray(.12,.55);M('spill'+i%3,u,.004+i*.0004,v,r,1,r*stray(.5,1),any(oil),rot(fall()*6))}
  // A hose or welding cable in loose bends, ending in a coil.
  if(fall()<.6){let [u,v]=spot(),a=fall()*6;const m=any(hose),n=9+Math.floor(fall()*9);for(let i=0;i<n;i++){a+=stray(-.75,.75);if(Math.abs(u)>half*.92)a=u>0?PI:0;if(Math.abs(v)>free)a=v>0?PI/2:-PI/2;const U=u+cos(a)*.24,V=v-sin(a)*.24;L([u,.018,v],[U,.018,V],.034,m);M('ball',U,.018,V,.036,.036,.036,m);u=U;v=V}for(let k=0;k<3;k++)M('ring',u+.02*k,.02+.03*k,v+.2,.44-.03*k,.12,.44-.03*k,m)}
  const [u,v]=spot(),kind=(index*3+Math.floor(fall()*3))%5;G(u,0,v,rot(fall()*6),()=>{
   if(kind===0){B(0,.006,0,.95,.008,.62,s(0x5b6656,28,.95,0,.5));for(let k=0;k<5;k++){B(-.34+k*.15,.018,.05*sin(k*3),.022,.012,.2+.05*(k%3),steel,rot(.2*sin(k*5)));M('nut',-.34+k*.15,.018,.05*sin(k*3)+.12,.045,.016,.045,steel)}M('pillow',.36,.03,-.18,.2,.05,.16,linen)}
   else if(kind===1){B(0,.012,0,.62,.02,.46,zinc);for(const f of [-1,1]){B(f*.31,.035,0,.012,.06,.46,zinc);B(0,.035,f*.23,.62,.06,.012,zinc)}M('spill1',0,.026,0,.22,1,.16,oil[0]);C(.12,.07,.05,.05,.12,red,undefined,'tube')}
   else if(kind===2){for(const f of [-1,1]){B(0,.004,f*.55,1.5,.004,.06,yellow);B(f*.75,.004,0,.06,.004,1.16,yellow)}for(let k=-3;k<4;k++)B(k*.2,.004,0,.05,.003,1.02*(1-Math.abs(k)*.12),yellow,rot(.5))}
   else if(kind===3){B(0,.009,0,1.3,.014,.7,rubber);for(let k=-6;k<7;k++)B(k*.098,.018,0,.02,.005,.66,rubber);B(.1,.022,.05,.21,.003,.3,face,rot(.4))}
   else{B(0,.03,0,.8,.05,.16,brown);B(.05,.03,.28,.8,.05,.16,brown,rot(.12));C(.1,.1,.12,.045,.62,steel,rot(0,0,H),'tube');for(const f of [-1,1])C(.1+f*.3,.1,.12,.085,.03,steel,rot(0,0,H),'tube')}})
 }
 /** Free-standing machinery in the middle of large rooms. Returns the half size. */
 function island(kind,length,h){
  if('eiko'.includes(kind)){const n=Math.floor(length/.94);for(const f of [0,PI])G(0,0,0,rot(f),()=>{for(let k=0;k<n;k++)G((k-(n-1)/2)*.94,0,0,rot(),()=>cabinet(kind,h))});return [length/2,.74]}
  // Heat exchanger on saddles.
  const l=length-1,r=.52,y=1.12,hue=pick([wrap,lagging,green])
  C(0,y,0,r,l,hue,along,'tube');for(const f of [-1,1]){M('globe',f*l/2,y,0,.5,r*2,r*2,hue);for(const q of [.12,.2])C(f*(l/2-q),y,0,r*1.2,.055,steel,along,'tube');for(let k=0;k<16;k++){const a=k*TAU/16;M('nut',f*(l/2-.07),y+sin(a)*r*1.12,cos(a)*r*1.12,.05,.06,.05,bolt,along)}
   B(f*l*.28,.32,0,.22,.64,.8,dark);B(f*l*.28,.05,0,.5,.1,1.1,s(0x8b8a82,1,.8,.05,.3))}
  for(let u=-l/2+.5;u<l/2-.3;u+=.7)C(u,y,0,r*1.012,.03,zinc,along,'tube')
  run([[-l*.32,y+r,0],[-l*.32,h-.35,0],[-l*.32,h-.35,1.6]],.13,blue,1);run([[l*.3,y+r,0],[l*.3,h-.3,0]],.1,wrap,1);valve(l*.3,2.05,0,.09);valve(-l*.32,2.05,0,.11)
  gauge(0,y+.2,r+.02,.09);S(.5,y,r+.02,.34,.2,35);run([[0,y-r,0],[0,.2,0],[0,.2,.72]],.045,steel);valve(0,.2,.5,.04,'z')
  return [length/2,.72]
 }
 /** Things that stand about on a hall floor. Each returns nothing and stays within its radius. */
 const props={
  pedestal(){C(0,.02,0,.17,.04,dark,undefined,'tube');bolts2(.13);C(0,.42,0,.06,.8,grey);C(0,.86,0,.1,.12,grey,undefined,'tube');C(0,.98,0,.022,.2,steel);M('wheel',0,1.04,0,.2,.2,.2,red);for(let k=0;k<3;k++)B(0,1.04,0,.38,.02,.025,red,rot(k*PI/3));B(0,.72,.075,.09,.2,.012,face);B(.02,.74,.083,.05,.012,.004,red)},
  stand2(){for(let k=0;k<3;k++){C(-.33+k*.33,1.32,-.03,.045,.06,steel,rot(0,H),'tube');run([[-.33+k*.33,1.32,-.05],[-.33+k*.33,1.32,-.11],[-.33+k*.33,.95,-.11],[-.2+k*.2,.8,-.11],[-.2+k*.2,.08,-.11]],.011,copper);M('nut',-.33+k*.33,1.18,-.11,.04,.035,.04,bolt)}for(const x of [-.5,.5])B(x,1.22,-.01,.035,.6,.03,dark);B(0,.93,-.02,1.02,.03,.03,dark);B(0,1.5,-.02,1.02,.03,.03,dark);for(const y of [.55,.85])B(0,y,-.085,.5,.035,.02,dark);B(.36,1.43,-.012,.2,.08,.004,white);B(0,.03,0,.5,.06,.4,dark);for(const f of [-1,1])B(f*.2,.62,0,.05,1.2,.05,grey);B(0,1.22,.04,1.05,.62,.09,grey);for(let k=0;k<3;k++)gauge(-.33+k*.33,1.32,.105,.11);for(let k=0;k<3;k++){valve(-.33+k*.33,1.04,.1,.018);run([[-.33+k*.33,1.18,.1],[-.33+k*.33,.7-k*.05,.1],[.18,.7-k*.05,.1],[.18,.02,.1]],.008,copper)}},
  chest(){const m=s(late?0x54605a:0x66776f,paint,.55,.15,.4);for(const x of [-.36,.36])for(const z of [-.2,.2])B(x,.52,z,.035,.86,.035,dark);B(0,.6,0,.74,.6,.42,m);B(0,.2,0,.74,.025,.42,dark);for(const f of [-1,1]){for(const q of [-.185,.185]){B(q,.52,f*.213,.35,.4,.008,m);B(q+(q<0?.13:-.13),.53,f*.222,.02,.09,.012,steel)}B(0,.82,f*.213,.7,.12,.01,m);B(0,.82,f*.225,.16,.016,.016,steel)}for(const x of [-.32,.32])for(const z of [-.17,.17])C(x,.045,z,.045,.03,rubber,along,'tube');B(0,.93,0,.82,.02,.5,steel);for(const z of [-.24,.24])B(0,.96,z,.82,.05,.012,steel);C(-.25,.24,0,.07,.06,bolt,undefined,'tube');B(.12,.25,.03,.24,.08,.16,brown)
   for(let k=0;k<6;k++)B(range(-.3,.3),.95,range(-.14,.14),.18+.1*rnd(),.016,.022,k%3?steel:dark,rot(rnd()*3));M('pillow',.22,.965,-.08,.2,.05,.14,linen)},
  chest2(){B(0,.5,0,.78,.84,.46,red);for(let j=0;j<6;j++){B(0,.18+j*.13,.236,.72,.115,.012,red);B(0,.22+j*.13,.248,.5,.014,.016,steel)}for(const x of [-.32,.32])for(const z of [-.17,.17])C(x,.045,z,.045,.03,rubber,along,'tube');B(0,.94,0,.8,.03,.48,dark);for(let k=0;k<5;k++)B(range(-.3,.3),.965,range(-.15,.15),.2,.02,.03,k%2?steel:blue,rot(range(-1,1)));L([-.43,.88,-.18],[-.43,.88,.18],.025,steel)},
  drums(){for(const [x,z] of [[-.31,0],[.31,.06],[.02,-.5]]){const m=pick([blue,green,amber,red]);C(x,.44,z,.285,.86,m,undefined,'tube');for(const y of [.03,.3,.58,.86])C(x,y,z,.297,.025,m,undefined,'tube');C(x,.872,z,.262,.012,dark,undefined,'tube');C(x+.14,.885,z,.032,.02,steel)}B(0,.006,.1,1.4,.012,1.4,dark)},
  welder(){B(0,.42,0,.5,.55,.85,amber);for(const z of [-.32,.32])C(0,.12,z,.12,.56,rubber,along,'tube');for(let k=0;k<7;k++)B(.256,.35+k*.045,0,.01,.012,.5,dark);C(0,.72,.2,.06,.05,dark);L([0,.68,-.42],[0,1.02,-.62],.025,steel);let p=[.1,.5,.43];for(let k=1;k<18;k++){const q=[.3+sin(k*.7)*.28,.02+.004*k,.75+cos(k*.7)*.28];L(p,q,.024,rubber);p=q}},
  bottles2(){for(const f of [-.13,.13]){const m=f<0?blue:white;C(f,.82,0,.108,1.3,m,undefined,'tube');M('globe',f,1.47,0,.216,.24,.216,m);C(f,1.62,0,.035,.12,steel);gauge(f+.05,1.68,.06,.035)}for(const f of [-1,1])L([f*.28,.12,-.12],[f*.2,1.35,-.18],.025,red);C(0,.13,-.12,.13,.62,rubber,along,'tube');B(0,.14,.03,.55,.03,.3,red);B(0,.95,.02,.56,.04,.26,dark)},
  steps(){for(const f of [-1,1]){L([f*.24,0,-.45],[f*.19,1.9,0],.035,steel);L([f*.24,0,.45],[f*.19,1.9,0],.035,steel)}for(let k=1;k<7;k++)B(0,k*.27,-.45+k*.064,.44,.02,.09,zinc);B(0,1.92,0,.42,.03,.26,zinc)},
  scaffold(){for(const x of [-.9,.9])for(const z of [-.45,.45]){C(x,1.9,z,.024,3.8,amber);C(x,.07,z,.07,.05,rubber,along,'tube')}for(const y of [.35,1.9,3.1,3.6])for(const z of [-.45,.45])L([-.9,y,z],[.9,y,z],.035,amber);for(const y of [.35,1.9,3.1,3.6])for(const x of [-.9,.9])L([x,y,-.45],[x,y,.45],.035,amber);for(const z of [-.45,.45])L([-.9,.4,z],[.9,1.85,z],.03,amber);for(let k=0;k<4;k++)B(0,3.13,-.33+k*.22,1.85,.04,.2,brown);for(let k=1;k<11;k++)L([-.94,k*.3,-.18],[-.94,k*.3,.18],.022,amber)},
  barrier(){for(const f of [-1,1]){B(f*.75,.02,0,.06,.04,.5,dark);B(f*.75,.5,0,.05,1,.05,white)}for(let j=0;j<2;j++)for(let k=0;k<7;k++)B(-.64+k*.215,.92-j*.32,.03,.215,.14,.02,k%2?white:red)},
  bin(){C(0,.36,0,.26,.7,green,undefined,'tube');C(0,.71,0,.275,.03,dark,undefined,'tube');C(0,.7,0,.24,.03,pit,undefined,'tube');M('pillow',.03,.7,.02,.36,.16,.32,linen);B(0,.42,.262,.2,.12,.004,face)},
  pallet(){for(const x of [-.42,0,.42])B(x,.05,0,.09,.1,.78,brown);for(let k=0;k<6;k++)B(0,.112,-.36+k*.145,1.1,.022,.12,brown);for(let j=0;j<2+Math.floor(rnd()*3);j++)for(let i=0;i<3;i++)for(let q=0;q<2;q++)if(rnd()<.85)M('pillow',-.34+i*.34+range(-.02,.02),.2+j*.15,-.18+q*.36,.36,.17,.4,s([0xa89470,0xb5a484,0x9b8a6a][(i+j)%3],3,.85,0,.5),rot(range(-.05,.05)))},
  spool(){for(const f of [-1,1])C(f*.33,.58,0,.58,.05,brown,along,'tube');C(0,.58,0,.4,.6,rubber,along,'tube');for(let k=0;k<11;k++)M('hoop',-.28+k*.056,.58,0,.82,.053,.82,cables[k%5],along);for(const f of [-1,1])C(f*.38,.58,0,.07,.07,steel,along);for(const z of [-.5,.5])B(0,.06,z,.8,.12,.12,brown)},
  parts(){B(0,.09,0,1.7,.02,1.1,cloth);for(let k=0;k<4;k++)C(-.6+k*.4,.17,-.25,.13,.14,steel,undefined,'tube');for(let k=0;k<9;k++)M('nut',-.65+k*.16,.13,.1,.07,.07,.07,bolt);for(let k=0;k<4;k++)B(-.5+k*.32,.12,.36,.24,.03,.045,k%2?steel:bolt,rot(range(-.3,.3)));for(const x of [-.8,.8])B(x,.04,0,.08,.08,1.1,brown)},
  heater(){B(0,.62,0,.56,.76,.3,grey);for(let k=0;k<12;k++)B(-.24+k*.044,.62,.16,.012,.66,.02,dark);for(const f of [-1,1])B(f*.2,.12,0,.05,.24,.4,dark);C(0,1.04,0,.02,.08,steel,along);let p=[-.28,.3,0];for(let k=1;k<12;k++){const q=[-.28-k*.11,.012,.18*sin(k*.6)];L(p,q,.02,rubber);p=q}}
 }
 /** Larger things for the open floor of the block rooms. Extent: half length, half depth. */
 // The same table after decades: drawers pulled, chairs overturned, papers everywhere.
 function wrecked(){const top=s(0x5d5140,27,.8,0,.6),seat=s(0x4d3b30,3,.8,.02,.4),leaf=[s(0xb9b196,3,.9,0,1),s(0x9b937b,3,.9,0,1)]
  B(0,.75,0,1.7,.04,.82,top,rot(.05,0,.02));for(const x of [-.8,.8])for(const z of [-.36,.36])B(x,.37,z,.05,.74,.05,dark);B(.55,.56,0,.5,.32,.74,top);B(.56,.5,.5,.42,.1,.34,top);B(.62,.05,.86,.42,.1,.34,top,rot(.7))
  for(const [x,z,a,t] of [[-.3,.95,.6,H],[.45,-.9,2.4,-H]])G(x,.2,z,rot(a),()=>G(0,0,0,rot(0,t),()=>{B(0,0,0,.4,.04,.4,seat);B(0,.33,.19,.38,.22,.03,seat);for(const p of [-.17,.17])for(const q of [-.17,.17])B(p,q>0?0:-.22,q,.03,q>0?.88:.44,.03,dark)}))
  for(let k=0;k<15;k++){const on=k<5;B(on?stray(-.7,.7):stray(-1.05,1.05),(on?.778:.006)+k*.0006,on?stray(-.33,.33):stray(-1.1,1.1),.21,.002,.297,any(leaf),rot(fall()*6,on?0:stray(-.03,.03)))}
  G(-.45,.79,-.1,rot(1),()=>{C(0,.03,0,.09,.04,green,undefined,'tube');L([0,.03,0],[.3,.06,.05],.02,steel);M('globe',.36,.07,.05,.2,.13,.22,green)});B(.3,.79,.12,.22,.02,.26,s(0x57413a,3,.8),rot(.4))
  for(let j=0;j<16;j++)M(['bit0','bit1','bit2'][j%3],stray(-.8,.8),.785,stray(-.36,.36),.03+.05*fall(),.02,.03+.04*fall(),s(0xa9a392,7,.95,0,.6),rot(fall()*6))
 }
 /**
  * Steam separator of an RBMK: a drum of about 2.6 m across and 30 m long. Steam-water pipes enter its flanks
  * in dense rows, steam leaves at the top, water returns through downcomers. side: towards the outer wall.
  */
 function separator(len,h,side,loose){
  const r=1.24,y=.42+r,jacket=s(late?0x8b8878:0xbfc4c0,late?4:9,.42,.5,.45),band=s(late?0x6e6a5c:0x8f9694,paint,.4,.7,.3),body=len-1.1
  C(0,y,0,r,body,jacket,along,'tube');for(const f of [-1,1]){M('globe',f*body/2,y,0,1.05,r*2,r*2,jacket);C(f*(body/2+.5),y,0,.27,.16,steel,along,'tube');for(let k=0;k<12;k++){const a=k*TAU/12;M('nut',f*(body/2+.6),y+sin(a)*.22,cos(a)*.22,.05,.05,.05,bolt,along)}}
  for(let u=-body/2+.4;u<body/2;u+=.92)C(u,y,0,r*1.006,.035,band,along,'tube')
  for(let u=-body/2+.86;u<body/2;u+=1.84)for(const a of [.5,1.25,2.1,2.7])B(u,y+cos(a)*r*1.012,side*sin(a)*r*1.012,.09,.05,.03,dark,rot(side>0?0:PI,a-H))
  // Saddles on sliding plates.
  for(let u=-len/2+3;u<len/2-1;u+=(len-6)/4){B(u,.24,0,.42,.48,1.7,dark);B(u,.05,0,.72,.1,2.1,s(0x8b8a82,1,.8,.05,.3));for(const z of [-.62,.62])for(const e of [-.17,.17])B(u+e,.55,z,.05,.55,.5,dark,rot(0,0,0))}
  // Rows of steam-water pipes on both flanks.
  for(const f of [-1,1])for(let j=0,u=-body/2+.55;u<body/2-.3;u+=.17,j++){
   if(Math.abs(((u+len/2-3)%((len-6)/4)+(len-6)/4)%((len-6)/4)-(len-6)/8)>(len-6)/8-.32)continue
   if(late&&fall()<.05)continue
   const a=j%2?.62:.3,z0=f*Math.sqrt(1-a*a)*r*.99,y0=y-a*r,z1=f*(r+.05+(j%2?.0:.13)),m=late?dark:j%2?wrap:lagging
   L([u,y0,z0],[u,y0-.1,z1],.042,m);L([u,y0-.1,z1],[u,0,z1],.042,m);C(u,y0-.12,z1,.044,.05,steel,undefined,'pipe')
  }
  for(const f of [-1,1])for(const yy of [.3])B(0,yy,f*(r+.21),body-.6,.05,.03,dark)
  // Steam lines, downcomers, level gauges.
  for(let u=-body/2+1.7;u<body/2-1;u+=2.12){C(u,(y+r+h)/2-.05,0,.15,h-y-r+.2,wrap,undefined,'tube');C(u,y+r+.03,0,.2,.07,steel,undefined,'tube');for(let k=0;k<8;k++){const a=k*TAU/8;M('nut',u+sin(a)*.18,y+r+.08,cos(a)*.18,.035,.04,.035,bolt)}}
  for(let u=-body/2+2.7;u<body/2-1;u+=2.12)C(u,.2,.34*side,.16,.5,wrap,undefined,'tube')
  for(const u of [-len*.31,len*.02,len*.29]){const z=side*(r+.36);run([[u,y+.55,side*r*.9],[u,y+.55,z],[u,y-.6,z],[u,y-.6,side*r*.85]],.03,steel);C(u,y-.02,z,.05,.8,dark,undefined,'tube');B(u,y,z+side*.055,.04,.62,.012,face)}
  S(-len*.2,y+.1,-side*(r+.02),.8,.3,35,side>0?rot(PI):undefined)
 }
 const rigs={
  // Table of the watch: log book, telephone, lamp, tea glass, two chairs.
  table:[1.1,1.15,()=>{if(late)return wrecked();const top=s(0x8a6a48,27,.5,.03,.6),seat=s(0x6b4a34,3,.5,.05,.4)
   B(0,.75,0,1.7,.04,.82,top);for(const x of [-.8,.8])for(const z of [-.36,.36])B(x,.37,z,.05,.74,.05,dark);B(.55,.56,0,.5,.32,.74,top);for(const y of [.5,.64])B(.55,y,.375,.12,.02,.02,steel)
   B(-.25,.782,.1,.42,.018,.3,s(0xe9e5d6,3,.8));B(-.25,.792,.1,.012,.004,.3,dark);for(let k=0;k<7;k++)for(const e of [-.1,.1])B(-.25+e,.793,-.01+k*.034,.15,.001,.004,s(0x4a5870,3,.8));L([-.02,.795,.12],[.1,.8,.2],.01,blue)
   B(.5,.82,-.12,.2,.1,.24,dark);L([.42,.9,-.12],[.58,.9,-.12],.045,dark);C(-.68,.8,-.25,.09,.04,green,undefined,'tube');L([-.68,.8,-.25],[-.66,1.12,-.2],.02,steel);M('globe',-.6,1.14,-.12,.22,.13,.2,green);C(.05,.81,-.28,.032,.09,s(0xb8925a,3,.12,.05,.3),undefined,'tube')
   for(const [x,z,a] of [[-.25,.86,.15],[.3,-.86,PI-.2]])G(x,0,z,rot(a),()=>{B(0,.45,0,.4,.04,.4,seat);B(0,.78,.19,.38,.22,.03,seat);for(const p of [-.17,.17])for(const q of [-.17,.17])B(p,q>0?.44:.22,q,.03,q>0?.88:.44,.03,dark)})}],
  lathe:[1.35,.7,()=>{const body=s(late?0x6f7b72:0x5f7f72,paint,.5,.2,.4);for(const x of [-.85,.85])B(x,.35,0,.55,.7,.6,body);B(0,.76,0,2.4,.14,.5,body);for(const z of [-.13,.13])B(.2,.85,z,1.9,.04,.06,steel);B(-.95,1.1,0,.55,.56,.5,body);C(-.6,1.12,0,.16,.14,steel,along,'tube');C(-.1,1.12,0,.05,.9,steel,along);B(.85,1.03,0,.3,.3,.26,body);C(.62,1.12,0,.03,.2,steel,along);B(.15,.95,.08,.26,.16,.34,body);M('wheel',.15,.9,.32,.18,.18,.18,steel,rot(0,H));for(let k=0;k<3;k++)C(-1.1+k*.14,1.2,.27,.03,.03,k%2?red:dark,rot(0,H),'tube');B(0,.62,.1,1.2,.02,.6,dark);for(let k=0;k<16;k++)M('hoop',range(-.5,.5),.65,range(-.1,.3),.05,.03,.05,steel,rot(rnd()*6,rnd()));L([-1.2,1.4,-.2],[-.7,1.75,.05],.03,dark);M('globe',-.66,1.74,.07,.17,.12,.17,dark)}],
  tanks:[1.5,.75,()=>{for(const x of [-.75,.75]){const m=pick([wrap,green,white]);C(x,.98,0,.48,1.25,m,undefined,'tube');M('globe',x,1.6,0,.96,.42,.96,m);M('globe',x,.36,0,.96,.42,.96,m);for(let k=0;k<3;k++){const a=k*TAU/3;L([x+.4*sin(a),.55,.4*cos(a)],[x+.46*sin(a),0,.46*cos(a)],.06,dark)}C(x,.75,0,.49,.05,steel,undefined,'tube');C(x,1.25,0,.49,.05,steel,undefined,'tube');gauge(x,1.42,.5,.07);S(x,1,.485,.3,.2,35)}
   run([[-.75,1.8,0],[-.75,2.15,0],[.75,2.15,0],[.75,1.8,0]],.05,blue,1);valve(0,2.15,0,.055);run([[-.75,.16,0],[-.75,.1,.6],[.75,.1,.6],[.75,.16,0]],.04,steel,1)}],
  // Two centrifugal pumps on one frame with their manifold.
  pumps:[1.45,.8,()=>{B(0,.1,0,2.8,.2,1.4,s(0x8b8a82,1,.8,.05,.3));for(const z of [-.36,.36]){const m=pick([blue,green]);C(-.6,.52,z,.21,.75,m,along,'tube');for(let k=0;k<9;k++)B(-.92+k*.08,.52,z,.02,.47,.47,m);B(-.6,.78,z,.2,.12,.16,m);C(-.05,.52,z,.045,.4,steel,along);B(-.05,.6,z,.3,.02,.2,amber);C(.32,.52,z,.24,.2,green,along,'tube');M('globe',.32,.52,z,.36,.44,.44,green);C(.6,.52,z,.08,.45,steel,along);C(.32,1,z,.07,.75,steel);valve(.32,1.12,z,.07)}
   C(.32,1.45,0,.09,1.35,blue,rot(0,H));C(.95,.52,0,.1,1.3,wrap,rot(0,H));gauge(.32,1.66,.06,.08)}],
  crates:[1.15,.75,()=>{const w=s(late?0x8a7c66:0xb08a58,27,.8,0,.8);for(const [x,y,z,l,h,d] of [[-.35,.4,0,1.3,.72,.9],[.7,.3,.1,.62,.52,.7],[-.45,.98,-.05,.8,.44,.6]]){B(x,y,z,l,h,d,w);for(const e of [-.42,.42]){B(x+e*l,y,z+d/2+.012,.08,h+.02,.025,tint(w,.85));B(x+e*l,y+h/2+.012,z,.08,.025,d+.05,tint(w,.85))}B(x,y,z+d/2+.013,l*.8,.06,.02,tint(w,.85))}S(-.35,.42,.482,.34,.24,35)}],
  // Rack with pipe lengths, flanges and valve bodies.
  rack:[1.5,.6,()=>{for(const x of [-1.2,0,1.2]){B(x,.85,0,.07,1.7,.07,dark);B(x,.04,0,.08,.08,1.05,dark);for(const y of [.5,.95,1.4])B(x,y,0,.06,.05,.95,dark)}for(const y of [.5,.95,1.4])for(const f of [-1,1])for(let k=0;k<4;k++){if(rnd()<.2)continue;const r=.035+rnd()*.03;C(range(-.12,.12),y+.03+r,f*(.12+k*.1),r,2.6,pick([steel,zinc,blue,red]),along,'pipe')}for(let k=0;k<4;k++)C(-1+k*.62,.06,.1*(k%2),.16,.06,steel,undefined,'tube')}],
 }
 /** What has come down in the abandoned rooms: plaster, tiles, paper, cable ends. Lies flat, nobody stumbles over it. */
 function decay(w,d,h){
  const chalk=[s(0xb9b3a2,7,.95,0,.6),s(0x9c9687,7,.95,0,.6),s(0x7d786c,12,.95,0,.6)],leaf=[s(0xc9c2a8,3,.9,0,1),s(0xaaa288,3,.9,0,1),s(0xd6d2c4,3,.9,0,1)]
  for(let k=0;k<Math.min(26,3+w*d*.06);k++){
   // Heaps gather below the walls, where the plaster lets go.
   const wall=fall()<.6,side=fall()<.5,x=wall&&side?(fall()<.5?-1:1)*(w/2-.35-fall()*.3):stray(-.46,.46)*w,z=wall&&!side?(fall()<.5?-1:1)*(d/2-.35-fall()*.3):stray(-.46,.46)*d,R=.25+fall()*.5
   for(let j=0;j<9+R*22;j++){const a=fall()*TAU,q=R*Math.sqrt(fall()),e=.02+.09*fall()*fall()*(1.3-q/R);M(['bit0','bit1','bit2','bit3'][j%4],x+q*sin(a),e*.35+.02*(1-q/R),z+q*cos(a),e*2.2,e*.9,e*1.7,any(chalk),rot(fall()*6,stray(-.3,.3)))}
  }
  for(let k=0;k<Math.min(40,w*d*.14);k++)B(stray(-.47,.47)*w,.008+fall()*.004,stray(-.47,.47)*d,.21,.002,.297,any(leaf),rot(fall()*6,stray(-.02,.02)))
  for(let k=0;k<Math.min(9,1+w*d/45);k++){const x=stray(-.4,.4)*w,z=stray(-.4,.4)*d,n=1+Math.floor(fall()*3);for(let j=0;j<n;j++){const l=.5+fall()*1.1,a=fall()*6;const m=any(cables),r=.008+.005*fall(),mid=[x+j*.05+.06*sin(a),h-l*.55,z+.06*cos(a)];L([x+j*.05,h,z],mid,r,m);L(mid,[x+j*.05+.16*sin(a),h-l,z+.13*cos(a)],r,m)}}
 }
 const bolts2=r=>{for(let k=0;k<6;k++){const a=k*TAU/6;M('nut',sin(a)*r,.05,cos(a)*r,.03,.035,.03,bolt)}}
 const room={pedestal:.35,stand2:.6,chest:.6,drums:.85,welder:.9,bottles2:.45,steps:.6,scaffold:1.15,barrier:.95,bin:.35,pallet:.75,spool:.8,parts:1,heater:.5}
 return {props,room,rigs,upper,separator,machine,dress,overhead,luminaire,floor,island,decay,valve,gauge,cabinet,riser,tray,run,bench,small,colours:{steel,zinc,grey,dark,red,blue,green,amber,white,beige,tread,wrap}}
}
