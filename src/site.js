import {Batch,surface as s,tint,lit} from './geometry.js'
import {PI,TAU,rng,sin,cos,rot} from './math.js'
import {dimensions,west,east,front,back,deck,northEntrance,annexes,roads,waters} from './survey.js'
import {banks} from './shoreline.js'
import {machinesInParts,sets,wells} from './machines.js'
import {buildRuin} from './ruin.js'
import {plantSite,redForestPlume} from './woodland.js'
import {dressWorks} from './works.js'
import {transformer} from './transformers.js'
import {bus,lorry,sedan} from './palace-exterior.js'
import {prometheusMonument} from './cinema.js'
import {art} from './murals.js'
const H=PI/2, north=rot(PI), right=rot(H), left=rot(-H), horiz=rot(0,0,H)
const ivory=s(0xd4d3c5,0,.75,.04,.103), grey=s(0x999b96,0,.76,.07,.13), base=s(0x756f65,11,.79,.05,.092)
const dark=s(0x41484b,9,.53,.48,.27),black=s(0x24292c,3,.57,.44,.42),steel=s(0x858d8e,3,.42,.61,.5)
const yellow=s(0xe8a434,4,.56,.36,.4),red=s(0xaf3422,3,.65,.19,.26),teal=s(0x527e73,3,.52,.12,.26)
const green=s(0x58726a,3,.56,.18,.42)
const deckTiles=s(0xb9ae95,48,.3,.02,1),floor=s(0x7c8581,37,.8,.03,.19),asphalt=s(0x555350,6,.78,.05,.115),paint=s(0xe0d9bc,3,.53,.12,.41)
const ribbed=s(0xa6b2b7,13,.47,.42,1),windowBand=s(0x354753,14,.24,.53,1),water=s(0x274549,15,.21,.33,1)
const lawn=s(0x6a7041,10,.96,0,.089),rust=s(0x794634,4,.8,.22,.12)
const slabs=s(0xa5a094,12,.86,.03,.31)
const railing=s(0x8f9593,3,.5,.25,.12)
const tube='tube',rod='pipe'
// The map needs the same ground outlines in all three eras, without building
// the meshes, vegetation and collision data for an outdoor visit.
const pair=dimensions.pair
const mainHalls=[[51,0,pair.width,pair.depth,pair.roof],[414,4,232,68,36],[257,44.5,642,17,37.9]]
const serviceHalls=[-1,1].flatMap(f=>{
 const x=257+f*197
 return [[x-106,182,72,23,13],[x+106,182,72,23,13],[x,263,74,22,11],[x,351,76,11,8]]
})
const tanks=[0,1,2].flatMap(j=>[-1,1].map(f=>[339+f*26,-218+j*25,21,21]))
const westTanks=[[122,-217,24,24],[545,-217,24,24]]
const unfinished=[[1640,0,91,72,52],[1761,0,91,72,28]]
const lastHall=[1700,79,306,44,18]
const outline=([x,z,w,d])=>({x,z,w,d,type:'house'})
export const sitePlots=[
 ...mainHalls.map(outline),
 {x:(west+east)/2,z:(front+back)/2,w:east-west,d:back-front,type:'machines'},
 ...annexes.filter(a=>a.id!==20).map(({x,z,w,d})=>({x,z,w,d,type:'house'})),
 ...serviceHalls.map(outline),
 ...[...tanks,...westTanks].map(([x,z,w,d])=>({x,z,w,d,type:'tank'})),
 ...unfinished.map(outline),outline(lastHall)
]

// The same immutable canal outlines serve all dates and share one shore map.
const outlines=waters.map(([x,z,w,d])=>[x-w/2,z-d/2,x+w/2,z-d/2,x+w/2,z+d/2,x-w/2,z+d/2])
export function buildSite(era,packed=false){
 const work=siteInParts(era,packed)
 for(;;){
  const step=work.next()
  if(step.done)return step.value
 }
}
export function* siteInParts(era,packed=false){
 // Reserve only the dense sets. The allocator grows if more shapes are added.
 const b=new Batch(packed?{box:45056,patch:15360,pipe:8192,tube:4608}:null),B=b.box.bind(b),C=b.cyl.bind(b),S=b.sign.bind(b),L=b.link.bind(b),G=b.group.bind(b),W=b.wire.bind(b)
 const rnd=rng(860425),range=(a,b)=>a+(b-a)*rnd(),late=era===2
 // Measured across all three eras. Flora can still grow if the layout changes.
 b.flora.reserve(late?60416:39936)
 const frosted=s(0xc9cbc4,3,.35,.02,2),lamp=lit(0xffc37b,11),neon=lit(0xc8e5f5,7),alarm=lit(0xff3410,20)
 const obstacles=[],plots=[]
 function obstacle(x,z,w,d){obstacles.push([x-w/2-.29,z-d/2-.29,x+w/2+.29,z+d/2+.29])}
 function footprint(x,z,w,d,type='house'){plots.push({x,z,w,d,type});obstacle(x,z,w,d)}
 function blocked(p,x,z){
  if(x< -322||x>2325||z< -423||z>739)return true
  if(x>1001&&z< -320)return true
  for(const [u,v,w,d] of waters){
    if(Math.abs(x-u)>w/2+.6||Math.abs(z-v)>d/2+.6)continue
    if(u===967&&Math.abs(z-134)<6.7)continue
    if(u===281&&Math.abs(x-792)<6.7)continue
    return true
  }
  for(const [l,t,r,s] of obstacles){
   if(x<l||x>r||z<t||z>s)continue
   if(p.landing||p.x<l||p.x>r||p.z<t||p.z>s)return true
  }
  return false
 }
 // A road grid shared with the site map. Breaks in the quays are road bridges.
 B(920,-.87,174,9800,1.63,9800,lawn)
 // The shelter closes the two roads that ran along Unit 4. They end at its concrete apron.
 const cut=late?roads.flatMap((r,i)=>i===0?[[r[0],r[1],-131,r[3]],[57,r[1],r[2],r[3]]]:i===1?[[r[0],r[1],-131,r[3]]]:[r]):roads
 if(late)for(const [x,w] of [[-125,15],[50.5,13]])B(x,-.07,6,w,.2,262,floor)
 for(const [x1,z1,x2,z2] of cut){
   const i=roads.findIndex(r=>r[1]===z1&&r[3]===z2&&r[2]===x2)
   const along=x1===x2,n=Math.hypot(x1-x2,z1-z2),w=i===2||i===6?14.4:10.4
   G((x1+x2)/2,0,(z1+z2)/2,rot(along?H:0),()=>{
    B(0,-.092-(along?.014:0),0,n+w,.204,w,asphalt)
    for(let f of [-1,1])B(0,.019,4.16*f,n,.021,.113,paint)
    for(let u=3;u<n;u+=8)B(u-n/2,.029,0,3.57,.013,.106,paint)
   })
 }
 b.land={level:-1.6,water:outlines,frame:[-620,-1000,3080,3080]}
 for(let i=0;i<waters.length;i++){
   const [x,z,w,d]=waters[i]
   B(x,-1.62,z,w,.035,d,water)
   // The canals and the cooling pond are lined with sloping concrete slabs.
   banks(b,outlines[i],[[0,-.05],[.5,-.09],[3.3,-1.85],[5.4,-3.1]],slabs,{step:6,uneven:.03})
   if(i===3||i===4)continue
   const along=w<d,n=along?d:w,k=(along?w:d)*.5
   G(x,0,z,rot(along?H:0),()=>{
    for(const f of [-1,1]){
     for(let j=-n/2;j<n/2;j+=6){
       const u=j+3
       if(i===0&&Math.abs(x+u-792)<10||i===1&&Math.abs(z-u-134)<10)continue
       B(u,.14,f*(k+.36),5.96,.41,.74,grey)
       if(i>1)continue
       for(let y of [.71,1.3])B(u,y,f*(k+.36),6,.05,.05,railing)
       for(let j2 of [-1.5,1.5])B(u+j2,.74,f*(k+.36),.06,1.21,.06,railing)
     }
    }
   })
 }
 for(const [x,z,n,ang] of [[792,398,95,H],[967,134,82,0]]){
   G(x,0,z,rot(ang),()=>{
    B(0,-.33,0,n,.64,15,base)
    for(let f of [-1,1]){
     B(0,.21,7.1*f,n,.45,.57,grey)
     for(let y of [.73,1.22])B(0,y,7.1*f,n,.102,.11,teal)
     for(let j=-n/2;j<n/2;j+=1.85)B(j,.79,7.1*f,.101,.9,.105,teal)
    }
   })
 }
 const shells=[]
 yield
 // North façades, interrupted window bands and prefabricated panel seams.
 function shell(x,z,w,d,h,kind=0,plot=true){
   if(plot)footprint(x,z,w,d)
   shells.push({x,z,w,d,h,kind})
   B(x,h/2,z,w,h,d,kind===1?ivory:grey)
   B(x,h+.16,z,w+.68,.32,d+.68,dark)
   B(x,1.1,z,w+.31,2.21,d+.31,base)
   for(const f of [-1,1]){
    const sideZ=z+f*(d*.5+.08)
    if(h>6){
      const levels=kind===2?Math.floor(h/3.66):h<16?1:kind===1?4:2
      for(let i=0;i<levels;i++){
       const y=levels===1?h*.64:3.86+i*(h-7.4)/(levels-1)
       B(x,y,sideZ,w-2,kind===1?3.47:1.83,.17,windowBand)
       B(x+f*(w/2+.08),y,z,.17,kind===1?3.47:1.83,d-2,windowBand)
      }
    }
    for(let j=-w/2+1;j<w/2;j+=6)B(x+j,h/2,sideZ+.14*f,.29,h,.36,ivory)
    for(let j=-d/2+1;j<d/2;j+=6)B(x+f*(w/2+.23),h/2,z+j,.35,h,.29,ivory)
    for(let j=0;j<(kind===1?3:1);j++){
      const doorX=x+(kind===1?(j-1)*w*.28:0)
      B(doorX,2.31,sideZ+.29*f,4.25,4.61,.21,teal)
      B(doorX,4.73,sideZ+.56*f,5.14,.17,1.49,dark)
      B(doorX,4.51,sideZ+.61*f,1.44,.12,.23,neon)
      B(doorX,2.31,sideZ+.404*f,.054,4.6,.033,black)
    }
   }
 }
 // The twin units share a building and a stack. The 1/2 pair has a lower silhouette.
 function highBay(x,w,h,no){
   const bottom=no<3?36:dimensions.pair.roof
   const depth=no<3?30:24
   B(x,(bottom+h)/2,0,w,h-bottom,depth,ribbed)
   for(const f of [-1,1]){
    B(x,bottom+5.2,f*(depth/2+.16),w,6.87,.24,windowBand)
    B(x+f*(w/2+.16),bottom+5.2,0,.24,6.87,depth,windowBand)
    for(let a=-w/2;a<=w/2;a+=4)B(x+a,(bottom+h)/2,f*(depth/2+.38),.3,h-bottom,.32,ivory)
    for(let j=-depth/2;j<=depth/2;j+=4)B(x+f*(w/2+.35),(bottom+h)/2,j,.36,h-bottom,.26,ivory)
    B(x,h-5.46,f*(depth/2+.22),w+.54,9.75,.48,ivory)
   }
   B(x,h-.21,0,w+1,.42,depth+1,dark)
   for(let i=-w/2+2;i<w/2;i+=8)B(x+i,h+.43,0,.41,.85,depth,steel)
 }
 const ruined=era===1
 if(ruined){footprint(...mainHalls[0].slice(0,4));shell(91,0,80,pair.depth,pair.roof,1,false)}
 else shell(...mainHalls[0],1)
 shell(...mainHalls[1],1)
 shell(...mainHalls[2],1)
 if(!ruined)highBay(11,80,pair.ridge,4);highBay(91,80,pair.ridge,3)
 highBay(328,65,56,2);highBay(498,65,56,1)
 for(const [x,z,w,y] of [[9,-36.4,69,42],[95,-36.4,58,42],[328,-30.4,65,30],[498,-30.4,65,30]]){
   if(ruined&&x===9)continue
   B(x,y-7,z-.05,w,8.73,.22,windowBand)
   for(let j=-w*.5;j<w*.5;j+=2)B(x+j,y-7,z-.21,.113,8.85,.28,ivory)
   B(x,y-1.87,z,w+.62,.75,.76,ivory)
   B(x,y-13,z,w-.59,.63,.76,grey)
 }
 yield
 // Leading edge of the concrete block, roof plant, façade galleries and exterior downpipes.
 for(const f of [-1,1]){
  const x=51+f*80,gone=ruined&&f<0
  if(!gone){
  for(let z of [-32,-17,16,31]){
    B(x+f*.31,22.35,z,.72,44.7,1.55,ivory)
    C(x+f*.81,22.31,z,.21,44.62,steel,undefined,rod)
    for(let y=1;y<44;y+=4)C(x+f*.81,y,z,.28,.13,dark,undefined,rod)
  }
  for(let y of [8.11,21.68,33.31,46.31]){
    B(x+f*.52,y,0,1.52,.24,70.5,base)
    for(let z=-34;z<=34;z+=3.7)B(x+f*1.15,y+.57,z,.09,1.13,.08,dark)
    B(x+f*1.15,y+1.12,0,.093,.093,70.2,dark)
  }
  B(x+f*.35,43.12,0,1.02,12.5,24,ivory)
  for(let i=-2;i<=2;i++){
   const z=i*6
   B(x+f*.43,18,z,.98,4.21,5.92,dark)
   S(x+f*.96,18,z,5.71,4,8,f<0?left:right)
  }
  }
  for(let j=0;j<11;j++){
    const u=-21+14.3*j
    if(ruined&&u<56)continue
    B(u,50.56,23*f,8.63,2.04,5.22,grey)
    for(let a of [-2,2]){
      C(u+a,52.06,f*23,1.5,1.22,dark,undefined,rod)
      C(u+a,52.7,f*23,1.8,.3,steel,undefined,rod)
    }
  }
 }
 for(let x of [-27,-14,29,48,52,76,116,129]){
  if(ruined&&x<52)continue
  B(x,23.07,-36.54,.89,46.14,.97,grey)
  C(x+.76,22.35,-36.81,.19,44.72,dark,undefined,rod)
  for(let y of [7,16,24,33,42])B(x+.48,y,-36.8,1.39,.17,.52,steel)
 }
 for(let i=-1;i<=1;i++){
   B(-30.13,3.6,i*10,1.77,7.23,6.87,grey)
   B(-31.14,3.27,i*10,.37,6.52,6.22,teal)
   B(-31.81,6.81,i*10,3.13,.38,7.08,steel)
   B(-31.99,6.53,i*10,.62,.11,4.25,neon)
   obstacle(-30.25,i*10,2.59,6.85)
 }
 yield
 // The north vestibule is at the matching end of the ground-floor corridor.
 obstacle(northEntrance.x,northEntrance.z-.47,3.84,.98)
 B(northEntrance.x,2.16,northEntrance.z-.54,3.84,4.32,.34,dark)
 B(northEntrance.x,1.75,northEntrance.z-.78,3.26,3.44,.26,teal)
 B(northEntrance.x,1.75,northEntrance.z-.93,.04,3.46,.08,black)
 S(northEntrance.x,3.86,northEntrance.z-.79,2.13,.78,55,north,.31)
 B(northEntrance.x,4.6,northEntrance.z-.8,5.36,.32,2.21,ivory)
 B(northEntrance.x,4.32,northEntrance.z-1.19,2.11,.18,.24,neon)
 function stack(x,z,top,r,baseY){
   B(x,(baseY+32)/2,z,17.35,baseY-32,17.35,grey)
   for(let y=37;y<baseY;y+=5)B(x,y,z,17.62,1.85,17.66,windowBand)
   const n=11,step=(top-baseY)/n
   for(let i=0;i<n;i++){
    const y=baseY+i*step
    C(x,y+step/2,z,r,step,i%2?ivory:red)
    C(x,y+.14,z,r+.13,.28,steel)
    for(let j=0;j<8;j++){
     const pt=(k,h)=>[x+(r+2.22)*sin(k*PI/4),h,z+(r+2.22)*cos(k*PI/4)]
     L(pt(j,y),pt(j,y+step),.32,grey,.3)
     L(pt(j,y),pt(j+1,y+step),.155,steel,.14)
     L(pt(j,y+step),pt(j+1,y),.145,steel,.145)
     L(pt(j,y),pt(j+1,y),.25,dark,.22)
     if(i%3===1||i===n-1){
      L(pt(j,y+step),pt(j+1,y+step),.26,steel,1.42)
      L(pt(j,y+step+1.07),pt(j+1,y+step+1.07),.099,red,.07)
      if(j%2===0)C(...pt(j,y+step+.46),.19,.62,alarm,undefined,rod)
     }
    }
   }
 }
 stack(late?81:51,0,late?dimensions.stack.new:dimensions.stack.old,late?3:3.75,late?75:74)
 stack(413,4,145,3.38,57)
 if(late){
   const {span,height:h,length:len,x,z}=dimensions.arch
   const r=span/2,n=100,shell=s(0xe0dbd1,13,.5,.12,1),rimSteel=s(0xd8d5cd,13,.5,.15,1)
   // Extrude the arched silhouette in the east-west direction.
   for(let j=0;j<n;j++){
     const a=j*PI/n,t=(j+1)*PI/n,p=[x,h*sin(a),z+r*cos(a)],q=[x,h*sin(t),z+r*cos(t)]
     const angle=-Math.atan2(q[1]-p[1],p[2]-q[2])
     const centerY=(p[1]+q[1])/2,centerZ=(p[2]+q[2])/2
     B(x,centerY,centerZ,len,.56,Math.hypot(q[1]-p[1],q[2]-p[2])+.059,shell,rot(0,-angle))
     for(let k of [-1,1]){
       const d=p[2]-q[2]
       if(d<.01)continue
       const xwall=x+k*(len/2-.3)
       const minH=centerZ>=front-2&&centerZ<=back+2?33:0
       if(centerY>minH)B(xwall,(centerY+minH)/2,centerZ,.62,centerY-minH,d+.034,shell)
     }
   }
   for(let k of [-1,1])for(let j=0;j<3;j++){
    const px=x+k*(len/2+j*.13)
    for(let i=0;i<48;i++){
     const v=i=>[px,(h+.3)*sin(i*PI/48),z+(r+.4)*cos(i*PI/48)]
     L(v(i),v(i+1),.6,rimSteel,j===2?2.9:.52)
    }
   }
   for(let f of [-1,1]){B(x,1.21,z+f*r,len,2.42,2.85,base);obstacle(x,z+f*r,len,2.85)}
   for(let f of [-1,1]){
    obstacle(x+f*len/2,(z-r+front)/2,.89,front-z+r)
    obstacle(x+f*len/2,(z+r+back)/2,.89,z+r-back)
   }
   // Rolling gates where the old roads meet the end walls.
   for(const [gx,gz,f] of [[x-len/2,-96,-1],[x+len/2,-96,1],[x-len/2,-53,-1]]){
    B(gx+f*.5,4.1,gz,.5,8.2,9.6,dark);for(let i=0;i<15;i++)B(gx+f*.78,.35+i*.52,gz,.1,.49,8.6,s(0x9aa3a8,2,.4,.6,.4))
    for(const k of [-1,1]){B(gx+f*.85,4.1,gz+k*4.6,.3,8.2,.35,paint);C(gx+f*2.4,.55,gz+k*5.2,.11,1.1,s(0xc9a227,3,.5,.1,.4))}
    B(gx+f*1,8.5,gz,1.4,.35,10.4,steel);B(gx+f*.86,1.1,gz+6.1,.12,2.2,1.05,teal)
   }
   // Yard in front of the west wall: concrete panel fence with wire, containers, barriers. Positions are invented.
   const cast=s(0xb3b1a8,0,.86,.03,.4),wire=s(0x8d9396,3,.4,.7,1),fx=x-len/2-17
   for(let v=-150;v<106;v+=3){
    if(Math.abs(v+1.5+96)<7||Math.abs(v+1.5+53)<7)continue
    B(fx,1.32,v+1.5,.13,2.5,2.86,cast);for(const q of [-.68,.68])for(const e of [-.58,.58])B(fx-.075,1.42+e,v+1.5+q,.03,.98,1.18,tint(cast,.93))
    B(fx,1.4,v,.24,2.8,.2,cast);L([fx,2.75,v],[fx-.35,3.2,v],.045,wire)
    for(const e of [0,.18,.36])L([fx-e*.95,2.8+e,v],[fx-e*.95,2.8+e,v+3],.012,wire)
    obstacle(fx,v+1.5,.3,3)
   }
   for(const v of [-96,-53])for(const k of [-1,1]){
    B(fx,1.6,v+k*7.1,.42,3.2,.42,cast);L([fx,1.15,v+k*6.8],[fx-6.2*.94,1.15,v+k*7.6],.09,s(k>0?0xc23a2a:0xe4e2da,3,.4,.2,2))
    for(let i=0;i<4;i++){const u=fx-3-i*2.3;B(u,.42,v+k*7.7,2.1,.82,.24,i%2?cast:tint(cast,.86));B(u,.12,v+k*7.7,2.1,.24,.58,cast);obstacle(u,v+k*7.7,2.1,.6)}
   }
   const box=(u,v,y,c,a=0)=>G(u,y,v,rot(a),()=>{const m=s(c,3,.5,.25,1);B(0,1.31,0,6.0,2.4,2.36,m);for(let i=0;i<20;i++)for(const k of [-1,1])B(-2.8+i*.295,1.31,k*1.2,.15,2.25,.05,tint(m,.94));for(const q of [-1,1]){for(const k of [-1,1])B(q*3,1.3,k*1.17,.14,2.59,.12,tint(m,.8));for(const e of [.07,2.53]){B(q*3.0,e,0,.14,.14,2.44,tint(m,.8))}for(const k of [-.85,-.3,.3,.85])C(q*3.07,1.3,k,.035,2.3,steel)}for(const e of [.07,2.53])for(const k of [-1,1])B(0,e,k*1.18,6.06,.14,.1,tint(m,.8))})
   for(const [u,v,y,c,a] of [[-7.6,-80,0,0x2f5f8a],[-7.6,-73.6,0,0xb9b7ae],[-7.9,-80.3,2.6,0x8b3a28],[-7.4,-67.2,0,0x3f6b52],[-7.6,-36,0,0xb9b7ae],[-7.7,-29.4,0,0x2f5f8a],[-7.4,-112,0,0xc58a2a],[-7.6,-119,0,0xb9b7ae]]){box(x-len/2+u,v,y,c,H);if(!y)obstacle(x-len/2+u,v,2.6,6.2)}
   for(const v of [-104,-62,-20])for(const k of [-1,1]){C(x-len/2-4,8,v,.13,16,steel,undefined,rod);B(x-len/2-4,15.9,v+k*.55,.35,.12,.8,dark)}
   // Separate, raised corner of the historical Shelter visible from below.
   B(0,58,0,82,14,37,dark)
   // 2019 NSC visitor observation pavilion & dark granite memorial stele near stops[1].
   G(-181,0,-103,rot(Math.atan2(5+181,-96)),()=>{
    B(0,.12,0,3.6,.24,2.2,base)
    B(0,1.25,-.9,3.2,2.1,.18,dark)
    B(0,2.35,0,3.8,.16,2.4,steel)
    for(const px of [-1.6,1.6])C(px,1.2,.9,.07,2.25,steel)
    S(0,1.45,-.78,2.2,.9,17)
    B(1.15,.95,.45,.62,1.65,.24,black)
    S(1.15,1.32,.59,.38,.38,2)
   })
   obstacle(-181,-103,3.6,2.2)
 }


 yield
 // Continuous turbine hall with eight generator groups. The end ramps provide access to the +12 m deck.
 const center=(west+east)/2,mid=(front+back)/2,len=east-west
 plots.push({x:center,z:mid,w:len,d:back-front,type:'machines'})
 for(let f of [-1,1]){
   const z=f<0?front:back
   B(center,16.1,z,len,32.2,.61,ivory)
   obstacle(center,z,len,.7)
   for(let y of [6.7,17.8,22.1,26.4]){
     B(center,y,z,len,3.78,.85,windowBand)
     B(center,y+2,z,len,.17,1.16,grey)
   }
   for(let x=west;x<east;x+=6)B(x,15.94,z,.38,31.89,1.04,grey)
   B(center,29.7,z-f*1.39,len,1.31,2.62,dark)
   const x=f<0?west:east
   for(const k of [-1,1]){
     B(x,16,mid+k*16.25,1,32,18.5,grey)
     obstacle(x,mid+k*16.25,1,18.5)
   }
   B(x,10.36,mid,1,4.61,14,grey)
   B(x,22.15,mid,1,19.12,14,windowBand)
   B(x,8.32,mid,4,.36,16.84,dark)
   S(x+f*.61,10.26,mid,13.7,3.48,51,f===1?right:left,.29)
   for(let i=0;i<72;i++){
     const px=x-f*(i+.5)/3
     B(px,(i+1)/12,mid,.337,(i+1)/6,50.6,floor)
     B(px,(i+1)/6+.007,mid,.054,.016,50.5,yellow)
   }
   for(let k of [-1,1]){
     const a=mid+6.68*k
     obstacle(x-12*f,a,24,.12)
     L([x,1.11,a],[x-24*f,13.11,a],.106,yellow)
     for(let i=0;i<=24;i+=2)C(x-i*f,.56+i*.5,a,.048,1.12,grey)
   }
 }
 // From the turbine deck to the gallery corridor.
 B(69,13.74,53.48,3.92,3.5,.21,dark)
 for(const f of [-1,1]){
    B(69+f*.82,13.67,53.66,1.61,3.32,.19,teal)
    B(69+f*.81,14.24,53.78,.67,.55,.064,black)
    C(69+f*.21,13.16,53.86,.037,.39,steel)
 }
 B(69,16.08,53.62,2.89,1.09,.18,dark)
 S(69,16.08,53.73,2.78,1.02,63,undefined,.38)
 B(69,16.92,53.78,2.83,.116,.42,neon)
 // The deck is solid up to the wells beside each machine.
 B(center,(deck-4)/2,mid,len-48,deck-4,50.61,floor)
 const bands=[...new Set([-25.305,25.305,...wells.flatMap(w=>[w[2],w[3]])])].sort((a,b)=>a-b),first=west+24,last=east-24
 for(let i=1;i<bands.length;i++){
  const lo=bands[i-1],hi=bands[i],well=wells.find(w=>w[2]===lo&&w[3]===hi)
  let at=first
  for(const stop of [...(well?sets.map(x=>[x+well[0],x+well[1]]):[]),[last,last]]){
   if(stop[0]>at)B((at+stop[0])/2,deck-2,mid+(lo+hi)/2,stop[0]-at,4,hi-lo,deckTiles)
   at=stop[1]
  }
 }
 const roof=dimensions.machines.roof-.28
 if(era===1){
  // Burnt opening above the machine beside Unit 4.
  const span=(back-front)/6,n=Math.floor((148-west)/6),chance=k=>{const v=Math.sin(k*127.1+7.3)*43758.5453;return v-Math.floor(v)}
  for(let i=0;i<n;i++)for(let j=0;j<6;j++){
   const x=west+6*(i+.5),z=front+span*(j+.5)
   if(Math.abs(x-1)<15&&z<71||chance(i*6+j)<.55*Math.exp(-Math.hypot((x-1)/34,(z-62)/26)))continue
   B(x,roof,z,6,.56,span,ribbed)
  }
  B((west+n*6+east)/2,roof,mid,east-west-n*6,.56,back-front,ribbed)
 }else B(center,roof,mid,len,.56,back-front,ribbed)
 yield
 const hall=yield* machinesInParts(era,packed)
 for(const o of hall.blocks)obstacle(...o)
 for(let x=west+13;x<east;x+=24){
    const z=back+11
    const unit=sets.findIndex(q=>Math.abs(q-x)<12.1)
    b.small??=Object.assign(new Batch(packed?{box:26624,pipe:21504,tube:10240,hoop:4864,nut:2560}:null),{flora:b.flora})
    b.group(x,0,z,rot(),()=>b.small.group(x,0,z,rot(),()=>transformer(b,b.small,late,unit<0?0:unit+1,Math.round(x))))
    if(x+24<east)obstacle(x+12,z-3.4,.4,13.4);obstacle(x+8.3,z+3.6,1.2,.8)
    obstacle(x,z,14.4,10)
 }
 yield
 // Western cladding, eaves and service annexes on the later enclosure.
 if(late){
   const {x,z,span,length,height}=dimensions.arch
   for(let i=-114;i<=114;i+=6){
    const h=height*Math.sqrt(1-(i/(span*.5))**2)
    if(z+i>48&&z+i<109)continue
    B(x-length*.5-.51,h*.49,z+i,1.12,h*.98,.27,s(0xd6d2c9,13,.6,.04,1))
   }
   for(let i=-4;i<=4;i++){
    B(x-length*.5-1.31,8.45,z+i*9.24,3.36,16.9,8.81,dark)
    B(x-length*.5-2.97,7.24,z+i*9.24,.31,14.48,7.68,ribbed)
    B(x-length*.5-3.53,15.14,z+i*9.24,1.43,.23,8.22,ivory)
   }
   for(let y=24;y<=85;y+=18){
    let w=span*Math.sqrt(1-(y/height)**2)-1.8
    B(x-length*.5-.61,y,z,1.46,.16,w,s(0xcac6bd,13,.6,.04,1))
   }
   B(x,height+.42,z,length,.64,4.22,dark)
   for(let i=-68;i<=68;i+=6)B(x+i,height+1.26,z,.096,1.88,2.35,steel)
   B(x,height+2,z,length,.15,.16,dark)
   obstacle(-120,5,5,84)
 }
 yield
 // Administration, support buildings, pump houses, tanks and galleries.
 for(const a of annexes)if(a.id!==20)shell(a.x,a.z,a.w,a.d,a.h,a.id===16?2:0)
 // Technical roof & process superstructures on key GRS-121 NPP annexes (zero new ground obstacles).
 const annexSteel=late?rust:steel,annexAl=late?s(0x8e897f,4,.62,.35,.3):s(0xc4c8c9,2,.32,.66,.35)
 for(const a of annexes){
  const alongX=a.w>=a.d,span=Math.max(a.w,a.d),wide=Math.min(a.w,a.d)
  if(a.id===8){
   // Emergency Diesel Generator Station: 6 horizontal exhaust silencers, vertical stacks & air-intake hoods.
   G(a.x,a.h,a.z,rot(alongX?0:H),()=>{
    for(let i=0;i<6;i++){
     const u=((i+.5)/6-.5)*(span-8)
     C(u,1.15,-wide*.18,.68,3.6,annexSteel,horiz,rod)
     C(u,3.65,-wide*.18,.28,5.6,annexSteel,undefined,rod)
     C(u,6.45,-wide*.18,.34,.18,dark,undefined,rod)
     B(u,.95,wide*.24,2.6,1.6,1.8,grey)
     for(let j=-1;j<=1;j++)B(u+j*.7,.95,wide*.24+.92,.5,1.1,.08,dark)
    }
   })
  }else if(a.id===9){
   // Nitrogen-Oxygen Gas Works: 2 cryogenic rectification columns & connecting overhead pipe bridge.
   G(a.x,a.h,a.z,rot(alongX?0:H),()=>{
    for(const sgn of [-1,1]){
     const u=sgn*span*.18
     B(u,1.2,0,3.6,2.4,3.6,grey)
     C(u,6.2,0,1.25,10.8,annexAl,undefined,tube)
     for(const y of [3.5,7.2,10.8])C(u,y,0,1.42,.18,dark,undefined,tube)
     b.shape('globe',u,11.6,0,2.5,1.4,2.5,annexAl)
    }
    L([-span*.18,8.8,0],[span*.18,8.8,0],.28,annexSteel)
    L([-span*.18,7.4,0],[span*.18,7.4,0],.22,teal)
   })
  }else if(a.id===14){
   // Gasspeicher: 4 spherical high-pressure nitrogen/oxygen receiver vessels on steel rings.
   G(a.x,a.h,a.z,rot(),()=>{
    for(const sx of [-1,1])for(const sz of [-1,1]){
     const vx=sx*6.2,vz=sz*6.2
     C(vx,.9,vz,1.8,1.8,dark,undefined,tube)
     b.shape('globe',vx,3.2,vz,5.2,5.2,5.2,late?s(0x9a9386,4,.68,.12,.3):ivory)
     b.shape('ring',vx,3.2,vz,5.32,.14,5.32,annexSteel)
    }
   })
  }else if(a.id===13){
   // Chemical Water Treatment: 3 cylindrical deaerator/clarifier domes & insulated roof headers.
   G(a.x,a.h,a.z,rot(alongX?0:H),()=>{
    for(let i=-1;i<=1;i++){
     const u=i*span*.26
     C(u,1.65,0,2.6,3.3,annexAl,undefined,tube)
     b.shape('globe',u,3.3,0,5.2,1.6,5.2,annexAl)
    }
    L([-span*.34,2.4,2.8],[span*.34,2.4,2.8],.32,teal)
    L([-span*.34,2.4,-2.8],[span*.34,2.4,-2.8],.32,annexSteel)
   })
  }
 }
 for(const hall of serviceHalls)shell(...hall)
 for(const [x,z,w,d] of tanks){
   C(x,10.4,z,10.3,20.8,ivory,undefined,tube)
   for(let y=1;y<21;y+=3.78)C(x,y,z,10.54,.22,steel,undefined,tube)
   footprint(x,z,w,d,'tank')
 }
 for(const [x,z,w,d] of westTanks){
  C(x,10,z,12,20,grey,undefined,tube)
  C(x,20.1,z,12.29,.41,dark,undefined,tube)
  footprint(x,z,w,d,'tank')
 }
 function passage(x,z,u,v,closed){
   const n=Math.hypot(x-u,z-v)
   G((x+u)/2,0,(z+v)/2,rot(Math.atan2(z-v,u-x)),()=>{
     B(0,closed?9.75:6.98,0,n,.57,closed?5.63:4.16,dark)
     if(closed){
       B(0,12.17,0,n,4.42,5.42,ivory);B(0,12.2,0,n,1.52,5.52,windowBand)
       B(0,14.43,0,n,.24,5.67,dark)
     }else{
       for(let k=-1;k<=1;k++)C(0,7.91,k*1.24,.54,n,k===0?teal:steel,horiz,rod)
     }
     for(let t=3;t<n;t+=14){
       B(t-n/2,closed?4.84:3.44,0,.7,closed?9.68:6.88,1.43,grey)
       B(t-n/2,closed?9.17:6.37,0,1.12,.72,closed?5.7:4.47,base)
       obstacle(x+(u-x)*t/n,z+(v-z)*t/n,1.39,1.39)
     }
   })
 }
 passage(600,49,745,49,true);passage(745,49,745,-32,true)
 passage(43,-31,43,-108,false);passage(43,-108,444,-108,false)
 passage(417,-108,417,-31,false)
 passage(740,-104,740,-211,true)
 yield
 // Forecourts, access pavement and the pedestrian entrance.
 for(const [x,z,w,d] of [[779,102,111,65],[123,-67,9.81,62],[55,-42,154,12],[-63,-5,71,89],
   [-164,78.5,81,18],[646,78.5,43,18],[637,109,16,50],[1522,5,69,210],[1707,-64,384,45],
   [13,114,280,28],[423,114,409,28],[-138,4,92,67]]){
  B(x,-.084,z,w,.151,d,floor)
 }
 for(const a of annexes){
   if(a.id===20)continue
   B(a.x,-.12,a.z,a.w+7,.18,a.d+7,grey)
 }
 G(-25,0,-20,rot(),()=>{
 B(805,2.14,92.79,4.56,4.28,.54,dark)
 for(const k of [-1,1]){
   B(805+k*.995,1.94,93.11,1.97,3.85,.21,teal)
   B(805+k*.995,2.54,93.25,1.46,1.61,.09,windowBand)
   C(805+k*.22,1.27,93.33,.049,.59,steel)
 }
 B(805,4.46,93.25,6.49,.29,2.74,dark)
 B(805,4.23,93.73,2.81,.082,.33,neon)
 obstacle(780,72.91,4.56,.86)
 B(805,7.5,89.7,58,7.15,4.86,ivory)
 B(805,5.31,92.34,59,.43,2.32,dark)
 B(805,2.61,89.71,56,5.13,4.71,windowBand)
 S(805,8.28,92.19,51,6.02,17)
 obstacle(780,69.73,58,4.92)
 for(let j=0;j<14;j++){
   const x=779+j*4
   B(x,2.63,92.3,.45,5.23,.61,ivory)
   B(x,5.04,92.58,2.2,.134,.36,neon)
   B(x,7.7,92.37,.078,4.58,.081,steel)
 }
 for(let f of [-1,1]){
   for(let i=0;i<11;i++){
     B(805+f*32,.024,96+i*2.78,7.92,.042,.156,paint)
   }
   for(let j=0;j<5;j++){
    const x=805+f*(10+j*2.6)
    C(x,6.64,103,.074,13.28,steel,undefined,rod)
    const flag='flag'+(j+(f>0))%3,cloth=c=>s(c,28,.85,0,1);if(late){b.shape(flag,x+.05,12.6,103,1.95,.6,1.1,cloth(0x3f6fa8),rot(.3+j*.06));b.shape(flag,x+.05,12.0,103,1.95,.6,1.1,cloth(0xd8b53e),rot(.3+j*.06))}else b.shape(flag,x+.05,12.27,103,1.95,1.2,1.1,cloth(j%2?0xb02a22:[0xb02a22,0x2f6a96][+(j===2)]),rot(.3+j*.06))
    obstacle(x-25,83,.22,.22)
   }
 }
 })
 for(let x=766;x<=794;x+=1.2)B(x,.039,134,.66,.041,8.12,paint)
 if(late){
  // Relocated Prometheus monument beside the NPP main entrance (moved from Prypjat cinema).
  G(765,0,98,rot(),()=>prometheusMonument(b,{withStatue:true,late:true,granite:true}))
  obstacle(765,98,2.2,2.2)
 }
 if(!late){
  passage(-29,24,-112,24,false);passage(-112,24,-112,89,false)
  for(let i=0;i<3;i++){
    const x=-51-i*11,z=18
    C(x,6.55,z,4.08,13.1,ivory,undefined,tube)
    for(let y of [.34,3.12,9.55,12.94])C(x,y,z,4.18,.17,steel,undefined,tube)
    C(x,10.12,z,4.092,.47,red,undefined,tube)
    obstacle(x,z,8.29,8.29)
  }
 }
 yield
 // Railway sidings, sleepers, overhead light masts and rolling stock.
 function railway(x,z,x2,z2){
   const n=Math.hypot(x2-x,z2-z)
   G((x+x2)/2,0,(z+z2)/2,rot(Math.atan2(z-z2,x2-x)),()=>{
    B(0,-.117,0,n,.329,4.8,base)
    for(let f of [-1,1])B(0,.173,f*.76,n,.13,.124,dark)
    for(let i=0;i<n;i+=1.33)B(i-n/2,.073,0,.21,.113,2.46,black)
   })
 }
 railway(-237,-250,127,-108);railway(127,-108,885,-108);railway(387,-108,656,-206);railway(656,-206,851,-206)
 railway(-230,159,900,159);railway(94,159,94,101)
 for(let i=0;i<6;i++){
   const x=240+i*15,z=-108
   B(x,1.26,z,14.51,.49,3.2,dark)
   B(x,2.95,z,13.96,3.05,3.1,i%2?rust:teal)
   for(let j=-6;j<=6;j++)B(x+j,2.96,z,.142,3.23,3.23,dark)
   for(let u of [-5.4,-3.8,3.8,5.4])C(x+u,.76,z,.57,2.16,black,rot(0,H),rod)
   obstacle(x,z,14.4,3.3)
 }
 function streetlight(x,z,f){
   C(x,5.38,z,.117,10.83,steel,undefined,rod)
   C(x,.62,z,.29,1.27,dark,undefined,rod)
   L([x,10.16,z],[x,11.4,z+f*3.77],.139,steel,.14)
   B(x,11.42,z+f*3.77,.72,.24,1.49,black)
   B(x,11.25,z+f*3.77,.62,.149,1.39,era===1?lamp:frosted)
   obstacle(x,z,.52,.52)
 }
 if(era===0){
  // Vehicles of the works and of the shift buses. Positions are invented.
  bus(b,-112,-92.1,PI);bus(b,772,130.2,0,0x3d6a86);bus(b,-30,130,0);lorry(b,-62,-99.4,0);lorry(b,214,-92.3,PI);lorry(b,366,-92.4,PI)
  for(const [x,z,c] of [[748,125.4,0xd9ccaa],[741.5,125.6,0x3f5b74],[734,125.3,0xb74d32],[800,125.5,0x7d8f63],[96,-92,0x86aba3]])b.group(x,0,z,rot(),()=>sedan(b,4,0,c)),obstacle(x+4,z,4.2,1.7)
  for(const [x,z] of [[-112,-92.1],[772,130.2],[-30,130]])obstacle(x,z,11,2.5)
  for(const [x,z] of [[-62,-99.4],[214,-92.3],[366,-92.4]])obstacle(x,z,7.2,2.4)
 }
 if(!era)for(const [x,z,a,c] of [[-6,129.7,0],[36,129.6,PI],[180,129.7,0],[218,129.6,PI],[300,129.7,0],[466,129.6,0],[575,129.7,PI],[122,129.6,0,0xd7cfb4],[362,129.6,0,0x5f7f6a],[428,129.5,0,0xb9b3a4]]){if(c)b.group(x,0,z,rot(a),()=>sedan(b,1e-3,0,c));else lorry(b,x,z,a);obstacle(x,z,c?4.2:7.2,c?1.7:2.4)}
 if(era===1){
  // Fire engines north of the wreck, hoses run towards the building.
  for(const [x,z,a] of [[-34,-66,.22],[-6,-69,PI-.12],[21,-64,.4]]){lorry(b,x,z,a,'fire',true);obstacle(x,z,8,3.6)}
  // Canvas hoses snake from the pumps to the rubble and the turbine hall.
  const canvas=s(0xa79c80,28,.9,.02,2),coupling=s(0xb4b6b0,3,.3,.8,2)
  for(const [x,z,u,v,k] of [[-30.5,-65.5,-19,-40,1],[-30.4,-67,-33,-41,2],[-9.5,-68.2,-14,-39,3],[-9.6,-69.6,4,-41,4],[24.4,-65.2,14,-41,5],[-6,-71.3,-20,-91,6]]){
   const n=46,at=i=>{const t=i/n,w=Math.sin(t*PI),a=Math.atan2(v-z,u-x)+H,o=w*(1.5*Math.sin(t*9+k)+.7*Math.sin(t*21+k*2.3));return [x+(u-x)*t+Math.cos(a)*o,.06+(i===0?.6:i===1?.2:0),z+(v-z)*t+Math.sin(a)*o]}
   for(let i=0;i<n;i++){L(at(i),at(i+1),.085,canvas);if(i%18===9)L(at(i),at(i).map((q,j)=>q+(at(i+1)[j]-q)*.3),.12,coupling)}
  }
  // Two mobile floodlight generator trailers illuminating the Unit 4 North ruin.
  const flood=lit(0xffe8be,16)
  for(const [mx,mz] of [[-136,-78],[-88,-78]]){
   G(mx,0,mz,rot(Math.atan2(-mx,-20-mz)),()=>{
    B(0,.78,0,2.2,1.0,1.4,s(0x4b5642,3,.58,.18,.4))
    for(const wx of [-.65,.65])C(wx,.28,.75,.28,.16,black,rot(0,H))
    C(0,4.2,-.2,.08,7.5,steel,undefined,rod)
    B(0,7.95,-.2,1.8,.14,.14,dark)
    for(const lx of [-.66,-.22,.22,.66]){
     B(lx,8.05,-.08,.3,.24,.18,dark)
     B(lx,8.05,.04,.24,.18,.04,flood)
    }
   })
   obstacle(mx,mz,2.6,1.8)
  }
  // Staged pallet of boron/sand drop-bags & radiation warning stakes along Red Forest margin.
  G(-244,0,-8,rot(),()=>{
   B(0,.08,0,1.8,.16,1.4,s(0x7c6244,27,.75,.04,.4))
   for(const [sx,sy,sz] of [[-.42,.28,-.25],[.42,.28,-.25],[-.42,.28,.25],[.42,.28,.25],[0,.48,0]]){
    b.shape('pillow',sx,sy,sz,.72,.26,.54,s(0xb2a58a,28,.9,.02,.5))
   }
  })
  obstacle(-244,-8,1.9,1.5)
  for(const sz of [-14,18,42]){
   C(-244,.65,sz,.035,1.3,steel,undefined,rod)
   S(-243.94,1.18,sz,.48,.48,2,right)
  }
 }
 for(let z of [-96,134,301,482]){
   for(let x=-180;x<874;x+=36){
     if(z===-96&&late&&x<47&&x> -122)continue
     streetlight(x,z-6.8,1)
   }
 }
 for(let x=-184;x<=945;x+=12){
   for(let z of [-90.32,140.16,295.6]){
    if(Math.abs(x-790)<13||Math.abs(x-660)<10||Math.abs(x-188)<12||late&&z<0&&x>-126&&x<53)continue
    B(x,.081,z,11.95,.19,.38,grey)
    B(x,-.069,z+Math.sign(z)*1.58,11.94,.227,2.79,floor)
   }
 }
 // Concrete posts and steel railing at the edge of the railway.
 for(let x=-184;x<865;x+=5){
   if(Math.abs(x-190)<7||Math.abs(x-660)<14||Math.abs(x-790)<14)continue
   B(x,.76,164.7,.127,1.53,.142,grey)
   for(let y of [.7,1.39])B(x+2.5,y,164.7,5,.073,.081,dark)
   obstacle(x+2.5,164.7,5,.15)
 }
 yield
 // High voltage switchyard south of the outlet canal.
 const china=s(late?0x6b4a38:0x7c4330,3,.18,.06,.3)
 for(let row=0;row<3;row++)for(let i=0;i<28;i++){
   const x=-178+i*34,z=527+row*58
   for(let f of [-1,1]){
     B(x,9,z+f*11,.64,18,.65,grey)
     B(x,18.15,z+f*11,.9,.35,.9,dark)
     C(x,20.6,z+f*11,.08,5.2,late?rust:steel,undefined,rod)
     obstacle(x,z+f*11,.65,.65)
   }
   B(x,17.9,z,.81,.87,24,dark)
   for(let k=-1;k<=1;k++){
    const zk=z+k*8
    // Ceramic suspension insulator string & corona rings under the portal beam.
    C(x,16.31,zk,.2,3,china,undefined,rod)
    for(const sy of [15.4,16.35,17.25])C(x,sy,zk,.36,.1,china,undefined,rod)
    b.shape('ring',x,14.96,zk,.76,.07,.76,late?rust:steel)
    if(i%2===0){
     // Air-Blast Circuit Breaker (ВВБ-330 / ВНВ-750).
     B(x,.65,zk,1.42,1.3,1.37,base)
     C(x,1.65,zk,.42,1.32,late?rust:grey,horiz,tube)
     for(const sx of [-.34,.34]){
      C(x+sx,4.75,zk,.19,5.5,china,undefined,rod)
      C(x+sx,3.5,zk,.3,.1,china,undefined,rod)
      C(x+sx,5.9,zk,.3,.1,china,undefined,rod)
     }
     C(x,7.6,zk,.26,1.38,late?rust:steel,horiz,tube)
     L([x,7.86,zk],[x,14.8,zk],.045,black,.045)
    }else{
     // Rotary Disconnector / Instrument Transformer (РНДЗ / ТФКН).
     B(x,.2,zk,1.42,.4,1.37,base)
     B(x,1.55,zk,1.18,2.3,1.18,late?rust:steel)
     for(const sz of [-.36,0,.36])C(x,4.45,zk+sz,.17,3.5,china,undefined,rod)
     B(x,6.32,zk,.22,.16,1.34,late?rust:steel)
     C(x,7.45,zk,.38,2.1,dark,undefined,rod)
     b.shape('ring',x,8.55,zk,.82,.08,.82,late?rust:steel)
     L([x,8.55,zk],[x,14.8,zk],.045,black,.045)
    }
    obstacle(x,zk,1.5,1.5)
    if(i<27)W([x,14.8,zk],[x+34,14.8,zk],1.81,.062,black,6)
   }
 }
 yield
 // Unfinished third construction phase. Schematic elevations rather than completed power blocks.
 const cranePaint=late?rust:yellow
 for(const [j,[x,z,w,d,h]] of unfinished.entries()){
   B(x,h*.32,z,w,h*.64,d,base)
   footprint(x,z,w,d)
   for(let i=-5;i<=5;i++)for(let f of [-1,1])B(x+i*9,h*.5,f*35,1.1,h,1.03,grey)
   for(let y=10;y<=h;y+=6.3)B(x,y,0,92,.61,72,grey)
   if(j===0){
    // Exposed steel rebar columns & open reactor-hall crane-beam stubs on Unit 5.
    for(const rx of [-36,-18,0,18,36])for(const rz of [-22,22]){
     B(x+rx,43.5,rz,.9,21,.9,late?rust:steel)
    }
    B(x,44,-22,74,1.2,1.1,cranePaint)
    B(x,44,22,74,1.2,1.1,cranePaint)
   }
   // Tower cranes stay standing as rusted Exclusion Zone landmarks in 2019.
   const a=x+48
   for(let u of [-1,1])for(let v of [-1,1])B(a+u,38,-45+v,.23,76,.25,cranePaint)
   for(let y=2;y<76;y+=3)L([a-1,y,-46],[a+1,y+3,-46],.21,cranePaint,.21)
   B(a-12,75.37,-45,73,1.55,2.44,cranePaint)
   B(a+15,74,-45,8,3.8,3.04,base)
   W([a-47,76,-45],[a,84,-45],.44,.13,black)
   L([a,74,-45],[a,84,-45],.66,cranePaint,.66)
   obstacle(a,-45,2.3,2.3)
 }
 // Construction staging yard west of Unit 5 with two horizontal RBMK steam-drum separators.
 G(1582,0,-56,rot(),()=>{
  for(const sz of [-2.0,2.0]){
   for(const sx of [-4.2,4.2])B(sx,.75,sz,1.1,1.5,2.6,base)
   C(0,2.15,sz,1.35,13,late?rust:steel,horiz,tube)
   for(const fx of [-4.5,0,4.5])C(fx,2.15,sz,1.42,.18,dark,horiz,tube)
  }
 })
 obstacle(1582,-56,14,7)
 shell(...lastHall)
 yield
 // Incomplete cooling towers, open at the top. Tapered annuli avoid closed cylinder caps.
 for(let i=0;i<2;i++){
   const x=2001+i*187,z=-44,h=i?59:15
   const radius=y=>56-21*Math.sin(1.21*y/90)
   for(let j=0;j<72;j++){
    const a=j*TAU/72,u=sin(a),v=cos(a)
    const pt=(r,y,da=0)=>[x+sin(a+da)*r,y,z+cos(a+da)*r]
    for(const d of [-1,1])L(pt(58,0),pt(radius(9),9,d*.09),.85,grey,.87)
    for(let y=9;y<h;y+=2){
     const r=radius(y+1)
     B(x+u*r,y+1,z+v*r,r*TAU/72+.13,2.17,1.01,grey,rot(a,Math.atan((radius(y+2)-radius(y))/2)))
    }
    L(pt(radius(h),h),pt(radius(h),h,TAU/72),.52,dark,.83)
    if(i===1&&j%6===0){
     // Climbing scaffold brackets clamped around upper rim of Cooling Tower 1.
     const r=radius(h)
     B(x+u*(r+.7),h-.4,z+v*(r+.7),2.1,.16,1.3,cranePaint,rot(a))
     B(x+u*(r+1.1),h+.35,z+v*(r+1.1),2.1,1.35,.08,dark,rot(a))
    }
   }
 }
 // Cooling Tower 1 (2188, -44): 72 m freestanding БК-1000 crane, aqueduct ring & 2019 interior mural/forest.
 G(2188,0,-44,rot(),()=>{
  for(const [u,v] of [[-1.1,-1.1],[1.1,-1.1],[-1.1,1.1],[1.1,1.1]])B(u,35,v,.24,68,.24,cranePaint)
  for(let y=3;y<67;y+=4){
   L([-1.1,y,-1.1],[1.1,y+4,-1.1],.14,cranePaint,.14)
   L([1.1,y,1.1],[-1.1,y+4,1.1],.14,cranePaint,.14)
   L([-1.1,y,1.1],[-1.1,y+4,-1.1],.14,cranePaint,.14)
   L([1.1,y,-1.1],[1.1,y+4,1.1],.14,cranePaint,.14)
  }
  B(0,1.4,0,3.8,2.8,3.8,base)
  B(1.8,58,0,2.2,2.8,2.4,cranePaint)
  G(0,66,0,rot(.75),()=>{
   B(0,0,14.5,1.8,1.5,44,cranePaint)
   B(0,0,-8.5,1.8,1.3,15,cranePaint)
   B(0,-.2,-14.5,2.4,2.2,3.2,base)
   for(const sgn of [-1,1])L([sgn*.9,0,0],[0,6,0],.16,cranePaint,.16)
   L([0,6,0],[0,.8,34],.08,black)
   L([0,6,0],[0,.8,-14],.08,black)
   C(0,6.3,0,.28,.45,late?black:alarm,undefined,rod)
   L([0,-.8,22],[0,-24,22],.05,black)
   B(0,-24.6,22,1.1,1.2,.8,cranePaint)
  })
  // Inner concrete water-distribution aqueduct ring & piers (wide 18 m walkable gaps).
  for(let k=0;k<8;k++){
   const a=k*TAU/8,px=26*sin(a),pz=26*cos(a)
   const na=(k+1)*TAU/8,nx=26*sin(na),nz=26*cos(na)
   B(px,2.2,pz,1.4,4.4,1.4,grey)
   L([px,4.4,pz],[nx,4.4,nz],.9,grey,1.0)
   obstacle(2188+px,-44+pz,1.4,1.4)
  }
 })
 obstacle(2188,-44,4.2,4.2)
 if(late){
  // Commemorative mural wall inside Cooling Tower 1 & self-sown birch/pine/shrub trees.
  G(2203,2.1,-59,rot(-.78),()=>{
   B(0,0,0,8.2,3.8,.28,base)
   b.shape('sheet',0,0,.15,7.6,3.2,.001,art(0,.34,0,.28,400/1024,.55,.35))
  })
  obstacle(2203,-59,6.0,4.0)
  for(const [k,r,a,kind,h] of [[0,14,.2,'birch',9.5],[1,19,.8,'pine',11],[2,23,1.5,'birch',8.5],[3,12,2.1,'shrub',2.4],[4,29,2.7,'poplar',12],[5,16,3.3,'birch',10],[6,32,3.8,'pine',13],[7,21,4.3,'shrub',2.8],[8,14,4.9,'birch',8.8],[9,30,5.3,'birch',11.5],[10,20,5.8,'shrub',2.2],[11,35,1.1,'poplar',10.5],[12,25,2.4,'pine',9.2],[13,18,4.0,'birch',9.8]]){
   b.tree(kind,2188+r*sin(a),-.1,-44+r*cos(a),h,{seed:2188+k*19,autumn:.25+(k%4)*.18,full:.9})
  }
 }
 yield
 // Peripheral woodland, birches along the canals and occasional clusters on the hardstand.
 function tree(x,z,h){
   const q=rnd(),p=era===1?redForestPlume(x,z):0
   const autumn=p>.08?Math.max(.85,p):late?.1+.75*rnd():0
   const opts=p>.08?{full:.85,tint:[1+.68*p,1-.46*p,1-.72*p]}:(late||q<.38&&h>=5.6?{full:.8+.2*rnd()}:{full:.18+.4*rnd(),tint:[.86,1.12,.8]})
   b.tree(h<5.6?'young':q<.38?'pine':q<.8?'birch':'poplar',x,-.1,z,h,{seed:q*91,autumn,...opts})
 }
 for(let i=0;i<520;i++){
  const x=range(-406,2370)
  tree(x,range(-590,-422),range(8,25))
  if(i<150)tree(range(-500,-326),range(-420,720),range(9,26))
 }
 for(let i=0;i<176;i++){
  const x=range(-194,886)
  if(Math.abs(x-792)>22)tree(x,range(313,333),range(4,14))
  if(x>215&&x<650&&Math.abs(x-358)>10&&!annexes.some(a=>Math.abs(x-a.x)<a.w/2+6&&Math.abs(a.z+140)<a.d/2+14))tree(x,range(-146,-133),range(4,13))
 }
 for(let i=0;i<58;i++){
   tree(range(1120,1490),range(178,300),range(6,13))
   tree(range(1920,2282),range(-240,-137),range(5,15))
 }
 for(let x=733;x<858;x+=9)if(Math.abs(x-780)>31)tree(x,112,8)
 for(let i=0;i<24;i++){
   tree(range(-164,-60),range(-79,-72),range(3,7))
   tree(range(-298,-247),range(-310,174),range(7,14))
 }
 for(let j=0;j<120;j++){
   const x=range(1510,1880),z=range(-151,-92)
   B(x,.89,z,range(2,6),range(1,3.6),range(2,5),j%2?rust:base,rot(rnd()*.53))
 }
 for(let i=0;i<120;i++)tree(range(1040,1490),range(-242,59),range(5,18))
 yield* dressWorks(b,{era,shells,plots,obstacle,obstacles})
 yield
 yield* plantSite(b,late,waters,era)
 if(ruined){b.wreck=new Batch(packed?{bit0:6144,bit1:6144,bit2:6144,bit3:6144,pipe:2048}:null);yield* buildRuin(b.wreck,obstacle,packed)}
 b.inner=hall.batch
 if(packed)for(const part of [b,b.inner,b.small,b.wreck])part?.finishInstances()
 return {batch:b,barriers:{blocked},plots}
}

