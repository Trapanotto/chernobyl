import {outlineLookup} from './spatial.js'
import {Batch,surface as s,lit,tint} from './geometry.js'
import {PI,rot,rng,sin,cos} from './math.js'
import {fitter} from './fittings.js'
import {levels,accessible,visit} from './blueprints.js'
const H=PI/2
const steel=s(0x9c9d96,3,.38,.68,.4),black=s(0x333b3e,3,.55,.4,.5),ochre=s(0xc98f35,3,.5,.12,.4)
const red=s(0xa93323,3,.48,.12,.4),blue=s(0x39697a,9,.44,.48,.52),jade=s(0x4a776e,9,.46,.4,.63),white=s(0xe1dcc6,3,.54,.13,.44)
const glass=s(0x243835,9,.19,.5,.62),base=s(0x85827b,0,.76,.08,.23)
const board=s(0x645449,4,.75,.24,.38)
function plate(b,id,x,y,z){
 if(!id)return
 b.box(x,y,z,1.19,.47,.052,black)
 for(const [i,c] of [...id].entries()){const k=Math.min(1,5.8/id.length);b.sign(x+(i-(id.length-1)/2)*.185*k,y,z+.03,.23*k,.27,c==='/'?74:64+Number(c),undefined,.3)}
}
/** Waiting area in front of the lift: bench, soda water machine, plant, ash stand, a cabinet with overshoes. Same places in every year. */
function lobbyKit(b,fit,late){
 const B=b.box.bind(b),C=b.cyl.bind(b),M=b.shape.bind(b),wood=s(late?0x7a6a56:0x9a6a3c,27,.6,.02,.6),frame=s(late?0x6b5345:0x3a4144,late?4:3,.6,.3,.4),pale=s(late?0xa9a18c:0xd8d3c2,late?4:3,.5,.1,.4),panel=s(late?0x8f5548:0xb8382c,late?4:3,.45,.12,.4)
 return {
  bench:[.98,.3,()=>{for(const u of [-.75,.75]){B(u,.21,0,.05,.42,.46,frame);B(u,.62,-.23,.05,.4,.05,frame)}for(let i=0;i<4;i++)B(0,.435,-.18+i*.12,1.9,.03,.1,wood);for(let i=0;i<3;i++)B(0,.6+i*.1,-.235,1.9,.075,.025,wood);if(!late){B(.45,.462,-.02,.3,.012,.21,s(0xd6d0bd,3,.9),rot(.3));B(-.6,.53,-.05,.34,.24,.12,s(0x4a3426,3,.6),rot(.1))}}],
  soda:[.46,.36,()=>{B(0,.95,0,.86,1.86,.62,panel);B(0,1.52,.315,.74,.5,.02,pale);b.sign(0,1.52,.33,.62,.46,45,undefined,.2);B(0,1,.316,.46,.42,.03,frame);B(0,.82,.36,.44,.03,.16,pale);C(0,1.12,.35,.018,.1,pale);C(-.12,.88,.38,.035,.11,s(0xb8cccc,3,.08,.2,.3),undefined,'tube');for(const u of [.29,.36])C(u,1.16,.32,.02,.02,pale,rot(0,H));B(.32,1.0,.322,.12,.03,.01,frame);B(0,.35,.316,.7,.5,.012,s(late?0x7d4b41:0x9d2f25,late?4:3,.5,.1,.4));B(0,.04,0,.8,.08,.56,frame);M('spill1',.15,.004,.5,.7,1,.4,s(0x5c6260,12,.15,.05,.3))}],
  plant:[.3,.3,()=>{C(0,.2,0,.2,.4,s(0x8a4d35,3,.7,.02,.5),undefined,'tube');C(0,.41,0,.18,.02,s(0x3b2f24,6,.95));if(!late)for(let i=0;i<13;i++){const t=i*2.4,h=.55+.07*i;b.link([0,.4,0],[.24*sin(t),.4+h*.8,.24*cos(t)],.012,s(0x5a6b38,3,.7));M('globe',.33*sin(t),.42+h*.86,.33*cos(t),.2,.035,.32,s(i%3?0x3f6a34:0x55803f,3,.5,.02,.5),rot(t,.5))}else for(let i=0;i<4;i++)b.link([0,.4,0],[.15*sin(i*1.9),.75+.1*i,.15*cos(i*1.9)],.012,s(0x5d4c36,3,.9))}],
  ash:[.22,.22,()=>{C(0,.03,0,.16,.05,frame,undefined,'tube');C(0,.35,0,.022,.62,pale);C(0,.68,0,.13,.05,frame,undefined,'tube');C(0,.707,0,.11,.01,s(0xa49a80,1,.95));for(let i=0;i<5;i++)C(.05*sin(i*2),.72,.05*cos(i*2),.005,.04,pale,rot(i,1))}],
  shoes:[.62,.28,()=>{B(0,.55,-.02,1.2,1.1,.42,pale);for(let j=0;j<3;j++){B(0,.2+j*.34,.195,1.1,.28,.02,frame);for(let i=0;i<5;i++)for(const e of [-.035,.035])M('pillow',-.42+i*.21+e,.105+j*.34,.215,.062,.075,.2,s(late?0x77705f:[0xe7e4d8,0x3c5f86][(i+j)%2],28,.8),rot(.1*(i%3-1)))}B(0,1.12,-.02,1.26,.04,.46,wood);if(!late){B(-.3,1.19,0,.3,.1,.22,s(0xe7e4d8,28,.9));B(.25,1.16,.03,.26,.04,.2,s(0x7f8f78,3,.8))}}]}
}
export function leaves(f,values,era,include){
 const b=new Batch(),B=b.box.bind(b)
 f.openings.forEach(({x,z,a,free},i)=>{
  if(free||include&&!include(i))return
  b.group(x,0,z,rot(a),()=>{
   for(const k of [-1,1]){
    const u=k*(.455+Math.abs(values[i]||0)*.93)
    B(u,1.09,0,.9,2.18,.07,era===2?board:jade)
    for(const j of [-1,1]){
     B(u,1.59,j*.041,.51,.49,.023,black)
     B(u,1.59,j*.056,.421,.403,.01,glass)
     B(u-k*.3,1.003,j*.087,.045,.31,.073,steel)
     for(let l=0;l<4;l++)B(u,.25+l*.067,j*.04,.59,.03,.03,black)
    }
   }
  })
 })
 return b
}
export function buildBlock(index,era){
 const f=levels[index],rnd=rng(1912+index),b=new Batch(),B=b.box.bind(b),C=b.cyl.bind(b),L=b.link.bind(b),S=b.sign.bind(b),M=b.shape.bind(b)
 const metal=era===2?s(0xdad6c5,22,.355,.68,.37):steel
 let Y=f.ceiling
 const lamps=[],obstacles=[],walls=[],seats=[]
 const fit=fitter(b,era,rng(40411+index*7))
 const plaster=s(era===2?0xa69e8b:0xd4d3c6,era===2?7:3,.71,.09,.26)
 // Every storey has its colour in the passages, the rooms were painted over the years with whatever came in.
 const dados=[0x4e7776,0x74837b,0x456577,0x658789,0x857c66,0x637864,0x76645a,0x6f7a86].map(c=>s(c,era===2?7:3,.68,.08,.26));let skirting=dados[index%4]
 const grounds=[0x858684,0x858684,0x7f7668,0x6f5d55,0x737a73,0x858378].map(c=>s(c,23,.414,.235,.262))
 const light=lit([0xf7f4db,0xff7852,0xbcdce5][era],[2.83,.95,.39][era])
 const indicator=lit(era===1?0xff5c1e:0x7acf87,era===2?.02:2.1)
 function valve(x,y,z,r){
   b.shape('ring',x,y,z,r*2,.052,r*2,red,rot(0,H))
   for(let j=0;j<3;j++)B(x,y,z,r*2,.028,.025,red,rot(0,0,PI*j/3))
   C(x,y,z-.12,.036,.29,metal,rot(0,H))
 }
 function pump(radius){
   const v=radius
   B(0,.17,0,v*2.4,.34,v*2.4,base)
   C(0,.52,0,v,.44,black)
   C(0,1.18,0,v*.84,1.21,blue)
   for(let j=0;j<16;j++){
    const a=j*PI/8
    B(v*.874*sin(a),1.24,v*.874*cos(a),.044,.99,v*.126,metal,rot(a))
   }
   for(let y of [.5,.76,1.77,1.96])C(0,y,0,v*.99,.085,metal)
   C(0,1.87,0,v*.95,.17,blue)
   C(0,2.05,0,v*.74,.12,black)
   C(0,2.14,0,v*.61,.095,ochre)
   for(let i=0;i<8;i++)C(.78*v*cos(i*PI/4),.84,.78*v*sin(i*PI/4),.041,.112,black)
   S(0,1.25,v*.98,.33,.23,35)
 }
 function equipment(k){
  if(k==='l'){
   B(0,1.12,.14,2.13,2.24,.25,black)
   for(let j of [-1,1])B(.458*j,1.066,.3,.9,2.132,.1,metal)
   B(.98,1.26,.32,.144,.37,.09,indicator);S(0,2.433,.18,.82,.32,43)
  }else if(k==='s'){
   for(let j=0;j<6;j++)B(0,.11+j*.176,1.66-j*.257,1.76,.215,.266,base)
   for(const x of [-.83,.83])L([x,1.13,1.76],[x,2.1,.27],.054,ochre)
   S(0,1.894,.112,.88,.363,42)
  }else fit.machine(k,Math.min(Y,3.6))
 }
 // Each room keeps its own instances, so that rooms behind closed doors are not drawn.
 const shell=b.sets,rooms=b.rooms=new Map()
 for(const c of f.cells){
  if(!accessible(c))continue
  rooms.set(c.idx,b.sets={})
  const {x,z,w,d,l,r,t,b:bot,kind:k}=c
  const primary=k==='m'&&w>25&&d>=10&&f.h===12.5
  Y=primary?16.92:f.ceiling
  const main='gtl'.includes(k),long=d>w
  const tile=main||'oeid'.includes(k)
  skirting=dados[main||primary?index%4:(index*3+c.idx*5)%8]
  B(x,-.12,z,w,.24,d,tile?s(era===2?0x817d6d:0xafab93,8,.36,.12,.155):grounds[primary?0:(c.idx*7+index)%6])
  B(x,Y+.122,z,w,.244,d,plaster)
  const nx=Math.max(1,Math.round(w/5.25)),nz=Math.max(1,Math.round(d/5.25))
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const u=l+(i+.5)*w/nx,v=t+(j+.5)*d/nz
    const fixture=primary?6.68:Y
    if(primary)for(const j of [-1,1])L([u+.64*j,fixture-.087,v],[u+.64*j,Y,v],.028,black)
    const alive=!era||((i*5+j*3+c.idx)%4===0)||era===2&&i===(nx>>1)&&j===(nz>>1)
    fit.luminaire(u,fixture,v,light,alive)
    if(alive)lamps.push([u,fixture-.31,v])
    // In 2019 the only light comes from caged bulbs on a temporary cable.
    if(alive&&era===2){L([u+.3,fixture,v+.2],[u+.3,fixture-.42,v+.2],.007,black);C(u+.3,fixture-.46,v+.2,.03,.09,black);b.shape('globe',u+.3,fixture-.56,v+.2,.085,.11,.085,lit(0xfff0c8,9));for(let q=0;q<4;q++)L([u+.3+.06*cos(q*1.57),fixture-.48,v+.2+.06*sin(q*1.57)],[u+.3+.03*cos(q*1.57),fixture-.66,v+.2+.03*sin(q*1.57)],.005,black)}
  }
  if(!primary)b.group(x,0,z,rot(long?0:H),()=>{
    const len=Math.max(w,d),breadth=Math.min(w,d)
    if(main||!tile)for(const j of [-1,1])B(j*(breadth*.5-.34),.007,0,.06,.012,len,ochre)
    if(k!=='l'&&k!=='s')fit.overhead(breadth,len,Y,k,c.idx+index)
    for(let a=-len/2+1.8;a<len/2-1;a+=3.7)B(0,Y-.09,a,breadth,.18,.24,plaster)
   })
  if(!primary&&!main&&k!=='b'&&k!=='h'&&k!=='s')b.group(x,0,z,rot(),()=>fit.floor(w,d,c.idx))
  if(!primary&&!main&&!'bhqs'.includes(k)&&Math.min(w,d)>=8.5&&!/^Separatoren/.test(c.name)&&c.id!=='7001'&&c.id!=='404/4'&&c.id!=='404/3'&&c.id!=='5004'&&c.id!=='018/2'&&c.id!=='1004/2'&&c.id!=='1313/8'&&c.id!=='617/4'&&c.id!=='617/3'&&c.id!=='702/2'&&c.id!=='302/3'&&c.id!=='803/2'&&c.id!=='915/4'&&c.id!=='6001'&&c.id!=='504/4'&&c.id!=='504/3'&&c.id!=='706/4'&&c.id!=='706/3'&&c.id!=='5002'&&c.id!=='105/2'&&c.id!=='412'&&c.id!=='2016/2'&&c.id!=='805/4'&&c.id!=='805/3'&&c.id!=='220/2'&&c.id!=='1006/8'&&c.id!=='2001/4'&&c.id!=='2001/2'&&c.id!=='609/2'&&c.id!=='819/2'&&c.id!=='815/4'&&c.id!=='304/3'&&c.id!=='1007/4'&&c.id!=='915/3'&&c.id!=='5001'&&c.id!=='431'&&c.id!=='246/4'&&c.id!=='612/4'&&c.id!=='4003/2'&&c.id!=='2002/4'&&c.id!=='4002/2'&&c.id!=='106/6'&&c.id!=='014/2'&&c.id!=='211/2'&&c.id!=='1312/2'&&c.id!=='502/6'&&c.id!=='2008/1'&&c.id!=='6004'){
    const n=2*Math.floor((Math.max(w,d)/2-2.2)/4.55) // the centre stays free
    for(let j=0;j<n;j++){const u=(j<n/2?j-n/2+.5-.1:j-n/2+.6)*4.55;b.group(x+(long?0:u),0,z+(long?u:0),rot(long?H:0),()=>{const [a,e]=fit.island(k,3.7,Math.min(Y,3.6));const X=x+(long?0:u),Z=z+(long?u:0);obstacles.push(long?[X-e,Z-a,X+e,Z+a]:[X-a,Z-e,X+a,Z+e])})}
  }
  const drums=/^Separatoren/.test(c.name)&&k==='m'
  if(c.id==='7001'){
   // ВТ-2 Filter Station (+67 m, Level 17): 4 HEPA aerosol & charcoal iodine adsorber banks + РКС-2/Калина rack.
   const bankMat=era===2?s(0x6d5d4e,4,.74,.28,.4):jade
   const ductMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   for(const X of [42.0,53.5])for(const Z of [7.5,22.5]){
    obstacles.push([X-2.5,Z-1.25,X+2.5,Z+1.25])
    b.group(X,0,Z,rot(),()=>{
     // Concrete plinth & main filter plenum housing.
     B(0,.14,0,4.9,.28,2.4,base)
     B(0,1.25,0,4.76,2.04,2.24,bankMat)
     // Front access service doors (HEPA cassette bays) with latching bars.
     for(const dx of [-1.6,-.53,.53,1.6]){
      B(dx,1.25,1.14,.92,1.64,.06,era===2?board:metal)
      B(dx,1.25,-1.14,.92,1.64,.06,era===2?board:metal)
      B(dx+.32,1.25,1.19,.04,.34,.04,frameMat)
      B(dx+.32,1.25,-1.19,.04,.34,.04,frameMat)
      if(era===0)B(dx,1.88,1.18,.42,.18,.04,ochre)
     }
     // Differential-pressure manometer gauge bar on top rim.
     B(0,2.38,1.02,1.2,.24,.18,frameMat)
     for(const gx of [-.35,0,.35])C(gx,2.38,1.13,.07,.04,white,rot(0,H))
     // Exhaust riser elbow connecting upward to central overhead manifold duct.
     C(-1.3,2.78,0,.46,1.05,ductMat)
     C(1.3,2.78,0,.46,1.05,ductMat)
     B(0,3.26,0,3.4,.62,.94,ductMat)
    })
    // Lateral header duct extending from filter bank into central stack manifold at x=48.
    L([X,3.26,Z],[48,3.26,Z],.44,ductMat)
   }
   // Central overhead exhaust trunk duct turning vertically upward into ВТ-2 stack shaft.
   L([48,3.26,7.5],[48,3.26,22.5],.56,ductMat)
   for(const ez of [7.42,22.58])C(48,3.26,ez,.62,.16,frameMat,rot(0,H))
   C(48,3.72,15.0,.72,1.04,ductMat)
   C(48,3.26,15.0,.82,.26,frameMat)
   // РКС-2/„Калина“ effluent radiation monitoring rack along west wall (37.1, 0, 15.0).
   obstacles.push([36.3,13.3,37.8,16.7])
   b.group(37.1,0,15.0,rot(H),()=>{
    B(0,1.04,0,3.2,2.08,.76,era===2?board:s(0x526b6e,3,.52,.22,.4))
    for(const rx of [-1.05,0,1.05]){
     B(rx,1.38,.4,.84,.66,.06,frameMat)
     B(rx,.68,.4,.82,.42,.04,era===2?board:metal)
     for(const mx of [-.22,.22])C(rx+mx,1.42,.44,.11,.04,white,rot(0,H))
     if(era<2)B(rx,1.18,.44,.42,.08,.02,era===1?lit(0xff3c18,4):lit(0x5ee085,1.8))
    }
    // Alarm beacon atop cabinet (red emergency pulse in 1986).
    C(0,2.2,0,.12,.22,era===1?lit(0xff2c14,14):era===0?ochre:frameMat)
    if(era===1)lamps.push([37.45,2.38,15.0])
    S(0,2.32,.4,.46,.42,2)
   })
  }
  if(c.id==='304/4'){
   // In-Core Flux Measurement Hall (+9 m, Level 3): 2 banks of СФКРЕ conditioning racks on south wall.
   const cabMat=era===2?board:s(0x4c6b70,3,.5,.26,.4)
   const trimMat=era===2?board:metal
   for(const X of [-5.2,10.8]){
    obstacles.push([X-2.7,-13.05,X+2.7,-12.02])
    b.group(X,0,-12.58,rot(PI),()=>{
     B(0,1.08,0,5.2,2.16,.78,cabMat)
     for(let j=-2;j<=2;j++){
      const rx=j*1.0
      B(rx,1.08,.4,.88,1.9,.05,trimMat)
      B(rx,1.42,.435,.72,.68,.03,black)
      // Dense neutron-flux channel LED status matrix (green 1986-pre, red/amber 1986-post, dark 2019).
      for(let row=0;row<4;row++)for(let col=0;col<5;col++){
       const on=era<2&&((row*5+col+j+5)%3!==0||era===1&&(row+col)%2===0)
       const colMat=era===2?black:era===1?(row%2?lit(0xff3e18,3.6):lit(0xffb034,2.8)):on?lit(0x5ae07c,2.1):black
       B(rx-.24+col*.12,1.62-row*.12,.455,.06,.06,.018,colMat)
      }
      // Patch-cord jackfield & toggle strip.
      B(rx,.78,.435,.74,.32,.03,black)
      B(rx,.52,.44,.42,.04,.02,era===2?board:ochre)
     }
     if(era===1)lamps.push([X,1.6,-13.3])
    })
   }
  }
  if(c.id==='404/4'||c.id==='404/3'){
   // Group Distribution Header Halls (РГК, +12.50 m, Level 4): twin 19.2 m manifolds with 11 riser stations each.
   const pipeMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   const nvkMat=era===2?s(0x746b60,4,.58,.38,.4):metal
   for(const side of [-1,1]){
    const hz=c.z+side*2.75
    obstacles.push([-9.6,hz-.68,9.6,hz+.68])
    // Steel support trestles & Ø325 mm horizontal РГК manifold with flanged end caps.
    for(const sx of [-8.8,-4.4,0,4.4,8.8]){
     B(sx,.55,hz,.28,1.1,.52,base)
     B(sx,.96,hz,.36,.08,.56,frameMat)
    }
    L([-9.4,1.15,hz],[9.4,1.15,hz],.24,pipeMat)
    for(const ex of [-9.48,9.48])C(ex,1.15,hz,.32,.14,frameMat,rot(0,0,H))
    // 11 vertical riser stations with motorized isolation valves, ШТОРМ flowmeters & НВК feeder pipes.
    for(let i=0;i<11;i++){
     const vx=-8.5+i*1.7
     C(vx,1.52,hz,.11,.55,pipeMat)
     B(vx,1.82,hz,.28,.34,.28,frameMat)
     valve(vx,1.52,hz-side*.28,.17)
     C(vx,2.45,hz,.11,.36,era===2?board:ochre)
     B(vx,2.45,hz-side*.12,.14,.14,.06,white)
     for(const dx of [-.18,0,.18]){
      L([vx+dx,2.6,hz],[vx+dx,Y,hz+side*.35],.036,nvkMat)
      C(vx+dx,Y-.08,hz+side*.35,.065,.12,frameMat)
     }
    }
    if(era>=1&&c.id==='404/4'){
     for(const [dx,a] of [[-5.6,.22],[2.4,-.18],[6.2,.3]]){
      M('torn0',dx,.26,hz-side*.22,.9,.32,.72,era===2?board:metal,rot(a,.15))
     }
    }
   }
   if(era===1){
    // 1986 emergency beacon on mid-header gauge post.
    C(0,1.08,c.z+2.55,.04,2.14,frameMat)
    M('globe',0,2.18,c.z+2.55,.22,.22,.22,lit(0xff4a18,14))
    lamps.push([0,2.2,c.z+2.1])
   }else if(era===2){
    L([-4.0,Y,c.z],[-4.0,2.68,c.z],.008,black)
    M('globe',-4.0,2.6,c.z,.13,.15,.13,lit(0xfff0c8,10))
    lamps.push([-4.0,2.6,c.z])
   }
  }
  if(c.id==='5004'){
   // Exhaust Blower Hall ВЦ-2 (+55.00 m, Level 15): 4 centrifugal ВДН-26 blowers feeding collector to 7001.
   const fanMat=era===2?s(0x6d5d4e,4,.74,.28,.4):jade
   const ductMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   for(const X of [41.5,54.5])for(const Z of [-22.5,-7.5]){
    obstacles.push([X-2.3,Z-1.55,X+2.3,Z+1.55])
    B(X,.16,Z,4.4,.32,2.9,base)
    // Snail-scroll volute casing & vertical discharge throat.
    C(X-.65,1.55,Z,1.18,.92,fanMat,rot(0,0,H))
    B(X-.65,2.98,Z,1.04,2.95,.96,ductMat)
    // 250 kW drive motor & shaft coupling guard.
    C(X+1.05,1.15,Z,.54,1.45,era===2?board:blue,rot(0,0,H))
    B(X+1.05,.52,Z,1.3,.42,.92,frameMat)
    C(X+.18,1.15,Z,.22,.48,era===2?board:ochre,rot(0,0,H))
    // Lateral overhead exhaust duct into central collector trunk at x=48.
    L([X-.65,4.45,Z],[48,4.45,Z],.52,ductMat)
   }
   L([48,4.45,-22.5],[48,4.45,-7.5],.64,ductMat)
   for(const ez of [-22.6,-7.4])C(48,4.45,ez,.72,.18,frameMat,rot(0,H))
   C(48,5.05,-15.0,.78,1.2,ductMat)
   C(48,4.45,-15.0,.88,.24,frameMat)
   if(era===1)lamps.push([48,3.6,-15.0])
  }
  if(c.id==='018/2'){
   // High-Pressure Emergency Core Cooling Pump Room (САОР, ±0.00 m, Level 0): 4 ЦН-150 skids + Ø300 mm header.
   const pipeMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   const px=28.15
   for(const pz of [14.5,18.8,28.2,32.2]){
    obstacles.push([27.15,pz-1.25,29.15,pz+1.25])
    B(px,.11,pz,1.9,.22,2.4,base)
    C(px,.72,pz-.45,.34,1.05,era===2?board:jade,rot(0,H))
    C(px,.72,pz+.55,.38,.95,era===2?board:blue,rot(0,H))
    C(px-.35,1.55,pz-.45,.11,1.7,pipeMat)
    valve(px-.56,1.32,pz-.45,.18)
    C(px,1.92,pz-.45,.12,.92,pipeMat)
   }
   L([px,2.38,12.8],[px,2.38,33.8],.19,pipeMat)
   for(const ez of [12.72,33.88])C(px,2.38,ez,.25,.14,frameMat,rot(0,H))
   if(era===1){
    M('globe',px,2.15,23.5,.2,.2,.2,lit(0xff3e18,14))
    lamps.push([27.2,2.15,23.5])
   }
  }
  if(c.id==='1004/2'){
   // Bridge-Crane Hoist Drive Room (+39.50 m, Level 10): 2 hoist winches + ПЗК contactor cabinet.
   const pipeMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   const wx=-25.25
   for(const wz of [-4.6,4.8]){
    obstacles.push([-26.3,wz-1.65,-24.2,wz+1.65])
    B(wx,.12,wz,1.9,.24,3.2,base)
    // Grooved wire-rope hoist drum with 6 dark cable rings.
    C(wx,.98,wz-.45,.52,1.45,pipeMat,rot(0,0,H))
    for(let i=0;i<6;i++)C(wx-.55+i*.22,.98,wz-.45,.54,.06,frameMat,rot(0,0,H))
    // Reduction gearbox & slip-ring crane motor.
    B(wx,.86,wz+.65,1.1,.96,.88,era===2?board:jade)
    C(wx+.42,.74,wz+1.25,.34,.88,era===2?board:ochre,rot(0,0,H))
    // Two taut hoist cables rising to upper east wall sheaves.
    for(const dz of [-.35,.35]){
     L([wx+.2,1.42,wz-.45+dz],[-21.28,2.85,wz-.45+dz],.045,frameMat)
     C(-21.28,2.85,wz-.45+dz,.16,.1,pipeMat,rot(0,0,H))
    }
   }
   // Crane contactor & rheostat control cabinet (ПЗК) on south wall.
   obstacles.push([-24.6,7.85,-22.2,8.85])
   B(-23.4,1.05,8.35,2.2,2.1,.76,frameMat)
   for(const mx of [-.55,0,.55])C(-23.4+mx,1.72,7.95,.09,.04,white,rot(0,H))
   S(-23.4,1.25,7.95,.38,.38,11,rot(PI))
  }
  if(c.id==='1313/8'){
   // 6 kV Draw-out Switchgear & Rundown-Test Hall (+49.95 m, Level 13).
   const cabMat=era===2?board:s(0x526b6e,3,.52,.22,.4)
   const ductMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   for(const bx of [-10.2,.2]){
    const bz=14.2
    obstacles.push([bx-3.7,13.5,bx+3.7,14.9])
    B(bx,1.16,bz,7.2,2.32,1.24,cabMat)
    for(let i=0;i<6;i++){
     const cx=bx-3.0+i*1.2
     B(cx,1.16,14.84,1.06,2.08,.05,era===2?board:metal)
     B(cx,1.92,14.88,.86,.08,.02,era===2?board:ochre)
     C(cx-.22,1.56,14.88,.09,.03,white,rot(0,H))
     C(cx+.22,1.56,14.88,.09,.03,white,rot(0,H))
     if(era<2)B(cx,1.3,14.88,.24,.06,.02,era===1&&i%2===0?lit(0xff3e18,3.6):lit(0x5ae07c,2.0))
     if(i%2===0)S(cx,.72,14.88,.3,.3,11)
     B(cx,2.88,bz,.46,1.18,.42,ductMat)
    }
   }
   // Dielectric rubber floor runner (zero obstacle).
   B(-5.0,.012,15.8,18.0,.02,1.1,black)
   // Turbine-rundown voltage-regulator & oscillograph test bench.
   obstacles.push([.85,20.15,3.55,21.45])
   B(2.2,.41,20.8,2.5,.82,1.05,era===2?board:ochre)
   B(2.2,.84,20.8,2.56,.06,1.1,era===2?board:black)
   B(1.7,1.08,20.8,.62,.42,.44,frameMat)
   B(2.65,1.02,20.8,.48,.28,.34,cabMat)
   if(era===1){
    B(1.7,1.22,20.56,.26,.08,.02,lit(0xff3814,4))
    B(1.7,.68,20.24,.28,.46,.012,white,rot(0,.18))
    lamps.push([2.2,1.65,20.2])
   }
  }
  if(c.id==='617/4'||c.id==='617/3'){
   // Feedwater Deaerator Halls (+22.30 m, Level 6): 2 horizontal ДП-3200 accumulator drums per hall.
   const pipeMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   const sgn=Math.sign(c.z),vz=c.z-sgn*2.15
   for(const vx of [-6.2,5.2]){
    obstacles.push([vx-4.2,vz-1.15,vx+4.2,vz+1.15])
    // Two concrete saddle piers.
    for(const dx of [-2.4,2.4])B(vx+dx,.56,vz,.62,1.12,1.5,base)
    // Horizontal pressure drum with flanged end caps & vertical deaerator stripping column.
    C(vx,1.55,vz,1.02,8.0,pipeMat,rot(0,0,H))
    for(const dx of [-4.05,4.05])C(vx+dx,1.55,vz,1.06,.14,frameMat,rot(0,0,H))
    C(vx,3.25,vz,.46,1.65,pipeMat)
    // Sight-glass level gauge & downcomer manifold with red handwheel facing walkway.
    B(vx+1.8,1.55,vz+sgn*1.04,.16,.84,.12,frameMat)
    C(vx-1.8,.78,vz+sgn*1.02,.12,1.56,pipeMat)
    valve(vx-1.8,1.25,vz+sgn*1.12,.2)
    if(era>=1&&c.id==='617/4'){
     M('torn0',vx-.8,.26,vz+sgn*.35,1.1,.34,.75,era===2?board:metal,rot(.2,.14))
    }
   }
   if(era===1&&c.id==='617/4'){
    M('globe',-.5,2.25,-14.2,.2,.2,.2,lit(0xff5218,14))
    lamps.push([-.5,2.25,-15.4])
   }
  }
  if(c.id==='702/2'){
   // Steam Safety & Condenser-Dump Relief Valve Gallery (+27.00 m, Level 7): 4 ГПК / БРУ-К stations.
   const pipeMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   const vx=-25.45
   for(const vz of [-9.2,-5.4,5.4,9.2]){
    obstacles.push([-26.6,vz-1.3,-24.3,vz+1.3])
    B(vx,.12,vz,1.6,.24,1.9,base)
    C(vx,1.35,vz,.46,1.15,pipeMat)
    C(vx,2.48,vz,.32,1.1,era===2?board:red)
    valve(vx+1.06,1.35,vz,.22)
    // Discharge pipe plunging into floor & vertical riser up to overhead live-steam header.
    C(vx+.42,.68,vz+.55,.18,1.36,pipeMat)
    C(vx,2.95,vz,.16,1.0,pipeMat)
   }
   L([vx,3.45,-10.8],[vx,3.45,10.8],.28,pipeMat)
   for(const ez of [-10.9,10.9])C(vx,3.45,ez,.35,.16,frameMat,rot(0,H))
   if(era===1){
    M('globe',-25.2,2.4,0,.2,.2,.2,lit(0xff3e18,14))
    lamps.push([-24.2,2.4,0])
   }
  }
  if(c.id==='302/3'){
   // Plant Radiation Monitoring Post (АКРБ-03 „Горбач“, +9.00 m, Level 3).
   const cabMat=era===2?board:s(0x4c6b70,3,.5,.26,.4)
   const frameMat=era===2?board:black
   obstacles.push([22.5,-35.4,28.5,-34.4])
   B(25.5,1.12,-34.9,5.8,2.24,.76,cabMat)
   for(let j=0;j<7;j++){
    const rx=23.1+j*.8
    B(rx,1.18,-34.5,.68,1.12,.04,frameMat)
    for(let row=0;row<4;row++)for(let col=0;col<4;col++){
     const colMat=era===2?frameMat:era===1?(row%2?lit(0xff3c18,3.6):lit(0xffa82c,3.0)):lit(0x5ae07c,2.1)
     B(rx-.21+col*.14,1.52-row*.18,-34.47,.08,.08,.02,colMat)
    }
   }
   S(25.5,2.02,-34.48,.36,.36,2)
   // РЗБА Hand-Foot Contamination Portal & sample counting bench on east wall.
   obstacles.push([28.2,-30.6,29.5,-26.4])
   for(const dz of [-30.1,-29.1])B(28.85,1.02,dz,.95,2.04,.16,cabMat)
   B(28.85,2.02,-29.6,.98,.16,1.16,cabMat)
   B(28.85,.42,-27.4,.92,.84,1.8,era===2?board:ochre)
   if(era<2){
    for(const sz of [-27.8,-27.0])B(28.85,.94,sz,.36,.18,.26,era===1?s(0xd8a82e,3,.48,.12,.4):white)
   }
   if(era===1)lamps.push([25.5,1.8,-33.4])
  }
  if(c.id==='803/2'){
   // Reactor Channel-Plug & РЗМ Refueling Maintenance Hall (+31.50 m, Level 8).
   const pipeMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   // North bay: channel plug / СУЗ servo-drive rack + overhead monorail.
   obstacles.push([-14.6,-10.2,-12.4,-3.4])
   B(-13.55,.12,-6.8,1.9,.24,6.6,base)
   B(-13.55,1.12,-6.8,1.5,.12,6.2,frameMat)
   B(-13.55,2.22,-6.8,1.5,.12,6.2,frameMat)
   for(let i=0;i<5;i++){
    const rz=-9.4+i*1.3
    C(-13.55,1.42,rz,.14,2.55,pipeMat)
    C(-13.55,2.78,rz,.2,0.16,era===2?board:ochre)
    C(-13.55,.32,rz,.18,0.14,frameMat)
   }
   L([-13.55,3.32,-10.2],[-13.55,3.32,-3.4],.12,era===2?board:ochre)
   for(const mz of [-9.8,-6.8,-3.8])L([-13.55,3.32,mz],[-13.55,Y,mz],.06,frameMat)
   // South bay: РЗМ grab-head calibration rig, docking sleeve & hydraulic console facing west.
   obstacles.push([-14.6,3.4,-12.4,10.2])
   B(-13.55,.12,6.8,1.9,.24,6.6,base)
   C(-13.55,1.55,5.4,.52,2.7,pipeMat)
   C(-13.55,2.45,5.4,.64,.22,era===2?board:ochre)
   C(-13.55,1.25,5.4,.66,.16,frameMat)
   // Docking sleeve & calibration frame.
   B(-13.55,1.35,7.9,1.25,2.3,1.35,era===2?board:jade)
   C(-14.22,1.35,7.9,.34,.18,frameMat,rot(0,0,H))
   // Hydraulic console facing west (-x) with red shutoff valve.
   B(-13.65,.62,9.35,.95,1.0,1.25,era===2?board:s(0x526b6e,3,.52,.22,.4))
   valve(-14.22,1.12,9.35,.19)
   B(-14.16,1.34,9.35,.04,.24,.42,white)
   if(era===1){
    M('globe',-13.55,2.95,0,.18,.18,.18,lit(0xff4c18,14))
    lamps.push([-15.0,2.95,0])
   }
  }
  if(c.id==='915/4'){
   // North Supply Air-Handling Hall (+35.50 m, Level 9): 3 КТ-120 trains + overhead 34-m supply duct.
   const unitMat=era===2?s(0x6d5d4e,4,.74,.28,.4):jade
   const ductMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   for(const ax of [-9.5,2.5,14.5]){
    obstacles.push([ax-4.4,-35.2,ax+4.4,-32.1])
    B(ax,.13,-33.6,8.6,.26,2.9,base)
    B(ax-.95,1.26,-33.6,6.3,2.08,2.55,unitMat)
    // Intake louver bays facing south (+z).
    for(const lx of [-3.1,-1.55,0]){
     B(ax+lx,1.26,-32.3,1.24,1.62,.06,era===2?board:metal)
     for(let r=0;r<4;r++)B(ax+lx,.72+r*.36,-32.25,1.06,.06,.04,frameMat)
    }
    // Side blower volute & motor skid on east end of train.
    C(ax+3.15,1.28,-33.6,.82,1.1,era===2?board:blue,rot(0,H))
    B(ax+3.15,.44,-33.6,1.35,.38,1.5,frameMat)
    // Riser plenum joining the overhead galvanized supply trunk.
    B(ax-.8,2.68,-33.6,2.2,.86,1.4,ductMat)
   }
   L([-14.5,3.12,-33.6],[19.5,3.12,-33.6],.42,ductMat)
   for(const ex of [-14.6,19.6])C(ex,3.12,-33.6,.5,.16,frameMat,rot(0,0,H))
   // 2 pneumatic damper control cabinets along south wall.
   for(const ax of [-8,10]){
    obstacles.push([ax-1.8,-27.1,ax+1.8,-25.7])
    B(ax,1.06,-26.4,3.4,2.12,1.15,era===2?board:s(0x526b6e,3,.52,.22,.4))
    for(const mx of [-1.05,0,1.05]){
     B(ax+mx,1.36,-27.0,.82,.64,.05,frameMat)
     C(ax+mx-.2,1.44,-27.04,.08,.03,white,rot(0,H))
     C(ax+mx+.2,1.44,-27.04,.08,.03,white,rot(0,H))
     if(era<2)B(ax+mx,1.16,-27.04,.34,.06,.02,era===1?lit(0xff3e18,3.6):lit(0x5ae07c,1.9))
    }
   }
   if(era===1)lamps.push([-9.5,2.4,-29.5])
  }
  if(c.id==='6001'){
   // Vertical-Shaft Booster Pump Motor Hall (+61.00 m, Level 16): 6 АД-320 motors + АВР board.
   const motorMat=era===2?s(0x6d5d4e,4,.74,.28,.4):blue
   const pipeMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   for(const mz of [6.5,13.5,20.5]){
    // Overhead 5-t I-beam hoist rail spanning west-east across each motor pair.
    B(48,4.85,mz,11.6,.34,.28,era===2?board:ochre)
    B(48,4.66,mz,11.6,.06,.42,frameMat)
    for(const mx of [44,52]){
     obstacles.push([mx-1.45,mz-1.45,mx+1.45,mz+1.45])
     B(mx,.16,mz,2.7,.32,2.7,base)
     C(mx,.54,mz,1.1,.46,frameMat)
     C(mx,1.62,mz,.92,1.72,motorMat)
     for(let j=0;j<12;j++){
      const a=j*PI/6
      B(mx+.95*sin(a),1.62,mz+.95*cos(a),.05,1.42,.12,pipeMat,rot(a))
     }
     C(mx,2.62,mz,1.02,.28,pipeMat)
     C(mx,2.92,mz,.68,.34,era===2?board:ochre)
     S(mx,1.7,mz+.98,.38,.38,11)
    }
   }
   // АВР automatic transfer switchboard on north back wall (48, 0, 1.6).
   obstacles.push([45.2,1.0,50.8,2.15])
   B(48,1.18,1.6,5.4,2.36,.95,era===2?board:s(0x526b6e,3,.52,.22,.4))
   for(let i=0;i<5;i++){
    const bx=45.9+i*1.05
    B(bx,1.18,2.1,.92,2.08,.05,era===2?board:metal)
    B(bx,1.94,2.14,.74,.08,.02,era===2?board:ochre)
    C(bx-.18,1.56,2.14,.08,.03,white,rot(0,H))
    C(bx+.18,1.56,2.14,.08,.03,white,rot(0,H))
    if(era<2)B(bx,1.28,2.14,.28,.06,.02,era===1&&i%2===0?lit(0xff3c18,3.6):lit(0x5ae07c,2.0))
    if(i%2===0)S(bx,.76,2.14,.32,.32,11)
   }
   if(era===1){
    M('globe',48,2.75,2.1,.18,.18,.18,lit(0xff3e18,14))
    lamps.push([48,2.75,4.2])
   }
  }
  if(c.id==='504/4'||c.id==='504/3'){
   // Reactor Bypass Purification & Ion-Exchange Filter Halls (ФСД-2000 / ЦС-500, +19.5 m, Level 5).
   const pipeMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   const sgn=Math.sign(c.z),fz=c.z-sgn*1.8
   for(const fx of [-8.5,-4.0,4.0,8.5]){
    obstacles.push([fx-1.15,fz-1.15,fx+1.15,fz+1.15])
    B(fx,.12,fz,2.1,.24,2.1,base)
    C(fx,1.52,fz,.78,2.55,era===2?board:pipeMat)
    for(const fy of [.65,1.55,2.35])C(fx,fy,fz,.86,.09,frameMat)
    M('globe',fx,2.8,fz,1.56,.52,1.56,era===2?board:pipeMat)
    // Vertical riser elbow into overhead Ø300 mm collector manifold.
    C(fx,2.98,fz,.16,.5,pipeMat)
    valve(fx,1.35,fz+sgn*.94,.19)
   }
   L([-9.6,3.05,fz],[9.6,3.05,fz],.22,pipeMat)
   for(const ex of [-9.68,9.68])C(ex,3.05,fz,.28,.14,frameMat,rot(0,0,H))
   // Central sampling & resin-regeneration manifold desk facing walkway.
   const dz=fz+sgn*.6
   obstacles.push([-1.6,dz-.55,1.6,dz+.55])
   B(0,.54,dz,3.0,1.08,.96,era===2?board:s(0x526b6e,3,.52,.22,.4))
   for(const gx of [-.9,-.3,.3,.9])C(gx,1.18,dz+sgn*.48,.11,.05,white,rot(0,H))
   if(era===1){
    M('globe',0,2.2,dz,.19,.19,.19,lit(0xff4c18,14))
    lamps.push([0,2.2,c.z+sgn*1.2])
   }
  }
  if(c.id==='706/4'||c.id==='706/3'){
   // Fuel-Channel Integrity Monitoring Galleries (КЦТК, +27.0 m, Level 7).
   const cabMat=era===2?board:s(0x4c6b70,3,.5,.26,.4)
   const frameMat=era===2?board:black
   const copper=era===2?s(0x6b4b38,4,.7,.35,.4):s(0xb57644,2,.34,.62,.4)
   const sgn=Math.sign(c.z),rz=c.z-sgn*2.15,face=rot(sgn<0?PI:0)
   for(const bx of [-6.5,6.5]){
    obstacles.push([bx-4.3,rz-.58,bx+4.3,rz+.58])
    B(bx,1.12,rz,8.4,2.24,.96,cabMat)
    for(let j=-3;j<=3;j++){
     const rx=bx+j*1.12
     B(rx,1.12,rz+sgn*.5,.96,1.98,.05,era===2?board:metal)
     B(rx,1.46,rz+sgn*.535,.78,.86,.03,frameMat)
     for(let row=0;row<3;row++)for(let col=0;col<4;col++){
      const colMat=era===2?frameMat:era===1?(row%2?lit(0xff3e18,3.6):lit(0xffb034,2.8)):lit(0x5ae07c,2.0)
      B(rx-.24+col*.16,1.68-row*.22,rz+sgn*.555,.08,.08,.02,colMat)
     }
    }
    // 8 copper capillary impulse tubes rising to overhead collector duct.
    for(let t=0;t<8;t++)L([bx-3.5+t*1.0,2.24,rz],[bx-3.5+t*1.0,3.45,rz],.032,copper)
    B(bx,3.45,rz,8.4,.22,.34,era===2?board:steel)
   }
   // Central calibration console with radiation trefoil facing walkway.
   obstacles.push([-1.1,rz-.58,1.1,rz+.58])
   B(0,1.08,rz,2.0,2.16,.96,frameMat)
   S(0,2.02,rz+sgn*.52,.36,.36,2,face)
   if(era===1){
    M('globe',0,2.38,rz,.18,.18,.18,lit(0xff4218,14))
    lamps.push([0,2.1,c.z+sgn*1.1])
   }
  }
  if(c.id==='5002'){
   // High-Voltage Ventilation Drive Motor Hall (ДАЗО-15-49, +55.0 m, Level 15).
   const motorMat=era===2?s(0x6d5d4e,4,.74,.28,.4):blue
   const pipeMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   for(const mz of [7.5,14.5,21.5]){
    B(48,4.95,mz,11.6,.34,.28,era===2?board:ochre)
    B(48,4.76,mz,11.6,.06,.42,frameMat)
    for(const mx of [44.2,51.8]){
     obstacles.push([mx-1.55,mz-1.55,mx+1.55,mz+1.55])
     B(mx,.17,mz,2.8,.34,2.8,base)
     B(mx,.48,mz,2.1,.28,1.7,frameMat)
     C(mx,1.32,mz,.86,1.85,motorMat,rot(0,0,H))
     for(let j=0;j<12;j++){
      const a=j*PI/6
      B(mx,1.32+.88*cos(a),mz+.88*sin(a),1.55,.05,.09,pipeMat,rot(0,-a))
     }
     // Horizontal output shaft running toward outer wall.
     const dir=mx<48?-1:1
     C(mx+dir*1.4,1.32,mz,.22,1.1,pipeMat,rot(0,0,H))
     // Terminal box facing central aisle with HV sign.
     B(mx-dir*.2,1.72,mz-.98,.52,.48,.28,frameMat)
     S(mx-dir*.2,1.72,mz-1.14,.32,.32,11,rot(PI))
    }
   }
   // South-wall КРУ starter switchboard at (48, 0, 28.4) facing north (-z).
   obstacles.push([45.2,27.85,50.8,29.0])
   B(48,1.18,28.4,5.4,2.36,.95,era===2?board:s(0x526b6e,3,.52,.22,.4))
   for(let i=0;i<5;i++){
    const bx=45.9+i*1.05
    B(bx,1.18,27.9,.92,2.08,.05,era===2?board:metal)
    B(bx,1.94,27.86,.74,.08,.02,era===2?board:ochre)
    C(bx-.18,1.56,27.86,.08,.03,white,rot(0,H))
    C(bx+.18,1.56,27.86,.08,.03,white,rot(0,H))
    if(era<2)B(bx,1.28,27.86,.28,.06,.02,era===1&&i%2===0?lit(0xff3c18,3.6):lit(0x5ae07c,2.0))
    if(i%2===0)S(bx,.76,27.86,.32,.32,11,rot(PI))
   }
   if(era===1){
    M('globe',48,2.75,27.8,.18,.18,.18,lit(0xff3e18,14))
    lamps.push([48,2.75,26.2])
   }
  }
  if(c.id==='105/2'){
   // Bubbler Drainage & Sump Pump Room (ЦНС-60, +3.0 m, Level 1).
   const pipeMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   for(const px of [15.0,19.5,24.0]){
    obstacles.push([px-1.35,6.45,px+1.35,8.35])
    B(px,.11,7.4,2.4,.22,1.6,base)
    C(px-.45,.66,7.4,.34,1.05,era===2?board:jade,rot(0,0,H))
    C(px+.55,.66,7.4,.38,.92,era===2?board:blue,rot(0,0,H))
    C(px-.45,1.52,7.4,.12,1.65,pipeMat)
    valve(px,1.22,8.18,.18)
   }
   L([13.6,2.32,7.4],[25.4,2.32,7.4],.16,pipeMat)
   for(const ex of [13.52,25.48])C(ex,2.32,7.4,.22,.14,frameMat,rot(0,0,H))
   // Flush floor drainage grating (zero obstacle).
   B(19.5,.012,9.6,11.2,.02,.55,frameMat)
   if(era===1){
    M('globe',15.0,2.1,7.8,.16,.16,.16,lit(0xff4218,14))
    lamps.push([19.5,2.1,9.8])
   }
  }
  if(c.id==='412'){
   // High-Bay Mechanical Workshop (1К62, +12.5 m, Level 4).
   const pipeMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   // Universal lathe 1К62 on west side (23.4, -12.6).
   obstacles.push([22.4,-14.6,24.4,-10.6])
   B(23.4,.12,-12.6,1.6,.24,3.8,base)
   B(23.4,.68,-12.6,.92,.9,3.4,era===2?board:jade)
   B(23.4,1.38,-13.7,.88,.72,.92,era===2?board:jade)
   C(23.4,1.32,-12.2,.18,2.1,pipeMat,rot(0,H))
   B(23.4,1.22,-11.2,.56,.42,.56,frameMat)
   valve(24.0,1.02,-12.1,.15)
   // Pillar drill press at (23.4, -8.8).
   obstacles.push([22.5,-9.6,24.3,-8.0])
   B(23.4,.1,-8.8,1.1,.2,1.1,base)
   C(23.4,1.05,-8.8,.12,1.8,pipeMat)
   B(23.4,1.68,-8.6,.48,.48,.78,era===2?board:blue)
   B(23.4,.98,-8.6,.56,.08,.56,frameMat)
   // Heavy fitter's workbench on east side (28.6, -11.5).
   obstacles.push([27.7,-14.2,29.5,-8.8])
   B(28.6,.44,-11.5,1.2,.88,5.2,era===2?board:s(0x526b6e,3,.52,.22,.4))
   B(28.6,.91,-11.5,1.28,.06,5.3,era===2?board:s(0x8a643d,27,.6))
   B(28.3,1.06,-12.8,.32,.26,.28,frameMat)
   C(28.5,1.04,-10.2,.24,.2,pipeMat)
   // Overhead 3-t monorail crane beam & suspended chain hoist (above head height).
   B(26,5.45,-11.5,.28,.36,8.6,era===2?board:ochre)
   L([26,5.25,-11.5],[26,4.1,-11.5],.035,frameMat)
   B(26,4.0,-11.5,.34,.32,.28,era===2?board:ochre)
   if(era===1)lamps.push([26,3.2,-11.5])
  }
  if(c.id==='2016/2'){
   // Central Vent-Block Aerosol & Iodine Filter Gallery (АУ-1500, +46.6 m, Level 12).
   const bankMat=era===2?s(0x6d5d4e,4,.74,.28,.4):jade
   const ductMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   for(const fz of [5.5,11.5,18.5,24.5]){
    obstacles.push([36.35,fz-2.1,38.55,fz+2.1])
    B(37.45,.12,fz,2.0,.24,4.0,base)
    B(37.45,1.28,fz,1.85,2.15,3.85,bankMat)
    for(const dz of [-1.2,0,1.2]){
     B(38.4,1.28,fz+dz,.06,1.62,1.02,era===2?board:metal)
     B(38.45,1.28,fz+dz+.36,.04,.32,.04,frameMat)
     C(38.44,1.88,fz+dz,.08,.03,white,rot(0,H))
    }
    B(37.45,2.78,fz,.9,1.0,1.4,ductMat)
   }
   L([37.45,3.22,3.4],[37.45,3.22,26.6],.34,ductMat)
   for(const ez of [3.32,26.68])C(37.45,3.22,ez,.42,.16,frameMat,rot(0,H))
   S(38.44,1.98,15.0,.42,.42,2,rot(H))
   if(era===1){
    M('globe',38.5,2.35,15.0,.18,.18,.18,lit(0xff3e18,14))
    lamps.push([39.6,2.35,15.0])
   }
  }
  if(c.id==='805/4'||c.id==='805/3'){
   // North & South Ventilation Duct Plenums (Luftkanäle, +31.5 m, Level 8).
   const ductMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   const sgn=Math.sign(c.z),dz=c.z+sgn*3.1
   for(const ax of [-9.5,2.5,14.5]){
    obstacles.push([ax-4.4,dz-1.45,ax+4.4,dz+1.45])
    for(const sx of [-3.4,0,3.4])B(ax+sx,.34,dz,.54,.68,2.2,base)
    B(ax,1.52,dz,8.2,1.75,2.4,ductMat)
    for(const fx of [-3.8,-1.9,0,1.9,3.8])B(ax+fx,1.52,dz,.12,1.88,2.54,frameMat)
    // Motorized fire-damper actuator (КЛОП) & louver dampers facing walkway.
    const wz=dz-sgn*1.25
    B(ax-1.4,1.52,wz,2.2,1.1,.08,frameMat)
    for(let r=0;r<4;r++)B(ax-1.4,1.12+r*.26,wz-sgn*.04,2.0,.06,.05,ductMat)
    B(ax+1.4,1.52,wz-sgn*.14,.42,.54,.36,era===2?board:ochre)
   }
   L([-14.5,3.05,dz],[19.5,3.05,dz],.38,ductMat)
   for(const ex of [-14.6,19.6])C(ex,3.05,dz,.46,.16,frameMat,rot(0,0,H))
   if(era===1){
    M('globe',-9.5,2.3,dz-sgn*1.3,.18,.18,.18,lit(0xff4218,14))
    lamps.push([-9.5,2.4,c.z])
   }
  }
  if(c.id==='220/2'){
   // Electrical Rewinding & Switchgear Repair Workshop (+6.0 m, Level 2).
   const pipeMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   const copper=era===2?s(0x6b4b38,4,.7,.35,.4):s(0xb87338,2,.34,.62,.4)
   // Coil-winding lathe with bright copper magnet-wire spools at (13.4, 0.8).
   obstacles.push([12.3,-1.4,14.5,3.0])
   B(13.4,.44,.8,1.5,.88,3.9,era===2?board:jade)
   C(13.4,1.18,.8,.22,2.6,pipeMat,rot(0,H))
   for(const sz of [-.2,.8,1.8])C(13.4,1.18,sz,.36,.42,copper,rot(0,H))
   // High-voltage oil-test transformer with 3 ceramic insulators & HV sign facing east (+x).
   obstacles.push([12.3,6.8,14.5,10.4])
   B(13.4,.12,8.6,1.9,.24,3.1,base)
   B(13.4,.96,8.6,1.45,1.45,2.4,era===2?board:blue)
   for(const bz of [7.9,8.6,9.3])C(13.4,1.94,bz,.09,.52,white)
   S(14.16,1.15,8.6,.42,.42,11,rot(H))
   // Relay calibration workbench along north wall (15.0, -2.0).
   obstacles.push([13.2,-2.7,16.8,-1.3])
   B(15.0,.42,-2.0,3.2,.84,1.1,era===2?board:s(0x8a643d,27,.6))
   B(14.4,1.06,-2.0,.62,.42,.44,frameMat)
   B(15.6,1.0,-2.0,.48,.28,.34,era===2?board:ochre)
   if(era===1)lamps.push([15.4,2.1,2.2])
  }
  if(c.id==='1006/8'){
   // Upper Reactor Hall Dosimetry & Crane Telemetry Post (+39.5 m, Level 10).
   const cabMat=era===2?board:s(0x4c6b70,3,.5,.26,.4)
   const frameMat=era===2?board:black
   for(const [rx,sgn,face] of [[20.6,1,rot(H)],[28.4,-1,rot(-H)]]){
    obstacles.push([rx-1.0,-24.2,rx+1.0,-18.8])
    B(rx,1.12,-21.5,1.1,2.24,5.1,cabMat)
    for(let i=-2;i<=2;i++){
     const rz=-21.5+i*.95
     B(rx+sgn*.57,1.12,rz,.05,1.96,.84,era===2?board:metal)
     B(rx+sgn*.61,1.46,rz,.03,.66,.68,frameMat)
     for(let r=0;r<3;r++)for(let col=0;col<3;col++){
      const cm=era===2?frameMat:era===1?(r%2?lit(0xff3e18,3.6):lit(0xffb034,2.8)):lit(0x5ae07c,2.0)
      B(rx+sgn*.63,1.62-r*.18,rz-.18+col*.18,.02,.08,.08,cm)
     }
    }
    if(sgn>0)S(rx+sgn*.61,2.02,-21.5,.38,.38,2,face)
   }
   // Overhead cable tray bridge spanning between both telemetry racks.
   B(24.5,2.85,-21.5,7.8,.16,.58,era===2?board:steel)
   if(era===1){
    M('globe',24.5,2.6,-21.5,.16,.16,.16,lit(0xff4218,14))
    lamps.push([24.5,2.5,-21.5])
   }
  }
  if(c.id==='2001/4'||c.id==='2001/2'){
   // Upper Reactor Hall Air-Intake & Steam-Coil Frost-Heater Plenum (КСК-4, +43.0 m, Level 11).
   const unitMat=era===2?s(0x6d5d4e,4,.74,.28,.4):jade
   const pipeMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   const sgn=Math.sign(c.z),az=c.z+sgn*3.0
   for(const ax of [-9.5,2.5,14.5]){
    obstacles.push([ax-4.2,az-1.5,ax+4.2,az+1.5])
    B(ax,.15,az,8.0,.3,2.8,base)
    B(ax,2.4,az,7.6,4.2,2.4,unitMat)
    for(const lx of [-2.6,0,2.6]){
     B(ax+lx,2.4,az-sgn*1.24,2.1,3.4,.08,era===2?board:metal)
     for(let r=0;r<6;r++)B(ax+lx,1.0+r*.54,az-sgn*1.29,1.9,.07,.05,frameMat)
    }
    B(ax,4.68,az,1.2,.45,1.2,pipeMat)
   }
   L([-14.5,4.85,az],[19.5,4.85,az],.36,pipeMat)
   for(const ex of [-14.6,19.6])C(ex,4.85,az,.44,.16,frameMat,rot(0,0,H))
   if(era===1){
    M('globe',-9.5,3.2,az-sgn*1.3,.18,.18,.18,lit(0xff4218,14))
    lamps.push([-9.5,3.2,c.z])
   }
  }
  if(c.id==='609/2'){
   // Deaerator & Feedwater Level Instrumentation Post (+22.3 m, Level 6).
   const cabMat=era===2?board:s(0x4c6b70,3,.5,.26,.4)
   const frameMat=era===2?board:black
   for(const [rz,sgn,face] of [[-3.1,1,rot(0)],[3.1,-1,rot(PI)]]){
    obstacles.push([22.5,rz-.65,28.5,rz+.65])
    B(25.5,1.1,rz,5.8,2.2,.96,cabMat)
    for(let i=-2;i<=2;i++){
     const rx=25.5+i*1.05
     B(rx,1.1,rz+sgn*.5,.92,1.9,.05,era===2?board:metal)
     B(rx,1.46,rz+sgn*.54,.72,.68,.03,frameMat)
     C(rx-.18,1.52,rz+sgn*.56,.08,.03,white,rot(0,H))
     C(rx+.18,1.52,rz+sgn*.56,.08,.03,white,rot(0,H))
     if(era<2)B(rx,1.2,rz+sgn*.56,.34,.06,.02,era===1?lit(0xff3e18,3.6):lit(0x5ae07c,2.0))
    }
    if(sgn>0)S(25.5,1.98,rz+sgn*.52,.36,.36,2,face)
   }
   obstacles.push([28.1,-1.8,29.5,1.8])
   B(28.8,.44,0,1.2,.88,3.4,era===2?board:ochre)
   if(era===1)lamps.push([25.5,2.4,0])
  }
  if(c.id==='819/2'){
   // Refueling Tooling & Decontamination Workshop (+31.5 m, Level 8).
   const pipeMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   // Hollow 4-walled stainless ultrasonic decontamination wash tank at (28.4, -8.0).
   obstacles.push([27.3,-10.5,29.5,-5.5])
   B(28.4,.08,-8.0,2.0,.16,4.8,era===2?s(0x524b42,6,.9):frameMat)
   for(const sx of [-.92,.92])B(28.4+sx,.48,-8.0,.16,.96,4.8,pipeMat)
   for(const sz of [-2.32,2.32])B(28.4,.48,-8.0+sz,2.0,.96,.16,pipeMat)
   if(era<2)B(28.4,.78,-8.0,1.68,.04,4.48,s(0x3a8a9c,15,.16,.48,.32))
   // Long-handled fuel-channel tongs rack & tool chest along south wall (25.5, -4.9).
   obstacles.push([23.0,-5.5,28.0,-4.3])
   B(25.5,.52,-4.9,4.8,1.04,.95,era===2?board:ochre)
   for(let i=-2;i<=2;i++)L([25.5+i*.8,1.04,-4.9],[25.5+i*.8,2.55,-4.9],.035,pipeMat)
   S(25.5,2.02,-5.4,.38,.38,2,rot(PI))
   if(era===1)lamps.push([25.5,2.2,-8.0])
  }
  if(c.id==='815/4'){
   // Reactor-Deck Sanitary & Decontamination Lock (+31.5 m, Level 8).
   const pipeMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   // 3 tiled decontamination shower stalls along north wall (25.5, 10.9).
   obstacles.push([22.5,10.1,28.5,11.7])
   B(25.5,.06,10.9,5.8,.12,1.5,base)
   for(const sx of [22.6,24.5,26.5,28.4])B(sx,1.08,10.9,.12,2.04,1.45,era===2?board:white)
   for(const sx of [23.55,25.5,27.45]){
    C(sx,1.3,10.3,.035,1.8,pipeMat)
    C(sx,2.15,10.55,.11,.05,pipeMat,rot(.4))
   }
   // Twin РЗБА-04 hand-foot contamination portal monitors along south wall.
   obstacles.push([22.8,16.3,28.6,17.7])
   const cabMat=era===2?board:s(0x4c6b70,3,.5,.26,.4)
   for(const mx of [24.2,27.2]){
    for(const dx of [-.55,.55])B(mx+dx,1.04,17.0,.18,2.08,1.1,cabMat)
    B(mx,2.02,17.0,1.28,.18,1.12,cabMat)
    if(era<2)B(mx,1.98,16.42,.48,.08,.02,era===1?lit(0xff3e18,3.6):lit(0x5ae07c,2.0))
   }
   S(25.7,1.95,16.42,.38,.38,2,rot(PI))
   // Protective-suit lockers along east wall (29.2, 14.0).
   obstacles.push([28.5,11.9,29.8,16.1])
   B(29.2,1.02,14.0,.96,2.04,4.0,cabMat)
   if(era===1)lamps.push([25.5,2.3,14.0])
  }
  if(c.id==='304/3'){
   // South In-Core Flux Measurement Hall (СФКРЕ, +9.0 m, Level 3).
   const cabMat=era===2?board:s(0x4c6b70,3,.5,.26,.4)
   const trimMat=era===2?board:metal
   for(const X of [-5.2,10.8]){
    obstacles.push([X-2.7,12.02,X+2.7,13.05])
    b.group(X,0,12.58,rot(0),()=>{
     B(0,1.08,0,5.2,2.16,.78,cabMat)
     for(let j=-2;j<=2;j++){
      const rx=j*1.0
      B(rx,1.08,.4,.88,1.9,.05,trimMat)
      B(rx,1.42,.435,.72,.68,.03,black)
      for(let row=0;row<4;row++)for(let col=0;col<5;col++){
       const on=era<2&&((row*5+col+j+5)%3!==0||era===1&&(row+col)%2===0)
       const colMat=era===2?black:era===1?(row%2?lit(0xff3e18,3.6):lit(0xffb034,2.8)):on?lit(0x5ae07c,2.1):black
       B(rx-.24+col*.12,1.62-row*.12,.455,.06,.06,.018,colMat)
      }
      B(rx,.78,.435,.74,.32,.03,black)
      B(rx,.52,.44,.42,.04,.02,era===2?board:ochre)
     }
     if(era===1)lamps.push([X,1.6,13.3])
    })
   }
  }
  if(c.id==='1007/4'){
   // Upper Crane Power-Bus & Relay Workshop (+39.5 m, Level 10).
   const copper=era===2?s(0x6b4b38,4,.7,.35,.4):s(0xb87338,2,.34,.62,.4)
   const cabMat=era===2?board:s(0x526b6e,3,.52,.22,.4)
   obstacles.push([21.2,12.1,27.8,13.5])
   B(24.5,1.12,12.8,6.4,2.24,1.1,cabMat)
   for(let i=-2;i<=2;i++){
    const bx=24.5+i*1.2
    B(bx,1.12,13.38,.98,1.9,.05,era===2?board:metal)
    if(i%2===0)S(bx,1.62,13.42,.34,.34,11)
   }
   for(let p=0;p<3;p++)L([21.5,2.42+p*.18,12.8],[27.5,2.42+p*.18,12.8],.045,copper)
   obstacles.push([19.4,13.8,21.0,17.4])
   B(20.2,.44,15.6,1.2,.88,3.4,era===2?board:ochre)
   B(20.2,1.06,15.6,.58,.4,.52,black)
   obstacles.push([28.0,13.8,29.6,17.4])
   B(28.8,1.02,15.6,1.2,2.04,3.4,black)
   if(era===1)lamps.push([24.5,2.3,15.5])
  }
  if(c.id==='915/3'){
   // South Supply Air-Handling Hall (КТ-120, +35.5 m, Level 9); keep south door (6, 36) clear!
   const unitMat=era===2?s(0x6d5d4e,4,.74,.28,.4):jade
   const ductMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   for(const ax of [-10.0,-1.0,15.0]){
    obstacles.push([ax-4.4,32.1,ax+4.4,35.2])
    B(ax,.13,33.6,8.6,.26,2.9,base)
    B(ax-.95,1.26,33.6,6.3,2.08,2.55,unitMat)
    for(const lx of [-3.1,-1.55,0]){
     B(ax+lx,1.26,32.3,1.24,1.62,.06,era===2?board:metal)
     for(let r=0;r<4;r++)B(ax+lx,.72+r*.36,32.25,1.06,.06,.04,frameMat)
    }
    C(ax+3.15,1.28,33.6,.82,1.1,era===2?board:blue,rot(0,H))
    B(ax+3.15,.44,33.6,1.35,.38,1.5,frameMat)
    B(ax-.8,2.68,33.6,2.2,.86,1.4,ductMat)
   }
   L([-14.5,3.12,33.6],[19.5,3.12,33.6],.42,ductMat)
   for(const ex of [-14.6,19.6])C(ex,3.12,33.6,.5,.16,frameMat,rot(0,0,H))
   for(const ax of [-8,10]){
    obstacles.push([ax-1.8,25.7,ax+1.8,27.1])
    B(ax,1.06,26.4,3.4,2.12,1.15,era===2?board:s(0x526b6e,3,.52,.22,.4))
    for(const mx of [-1.05,0,1.05]){
     B(ax+mx,1.36,27.0,.82,.64,.05,frameMat)
     C(ax+mx-.2,1.44,27.04,.08,.03,white,rot(0,H))
     C(ax+mx+.2,1.44,27.04,.08,.03,white,rot(0,H))
     if(era<2)B(ax+mx,1.16,27.04,.34,.06,.02,era===1?lit(0xff3e18,3.6):lit(0x5ae07c,1.9))
    }
   }
   if(era===1)lamps.push([-9.5,2.4,29.5])
  }
  if(c.id==='5001'&&k==='m'){
   // High-Altitude Exhaust Booster Fan Hall (ВОД-30, +55.0 m, Level 15).
   const ductMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   for(const fx of [41.0,48.0,55.0]){
    obstacles.push([fx-2.1,30.3,fx+2.1,32.45])
    B(fx,.14,31.4,4.0,.28,2.0,base)
    C(fx,1.45,31.4,.96,2.8,era===2?board:blue,rot(0,0,H))
    B(fx,2.95,31.4,1.2,2.2,1.2,ductMat)
   }
   L([38.5,4.45,31.4],[57.5,4.45,31.4],.44,ductMat)
   for(const ex of [38.4,57.6])C(ex,4.45,31.4,.52,.16,frameMat,rot(0,0,H))
   if(era===1)lamps.push([48,3.4,33.5])
  }
  if(c.id==='431'){
   // Main Circulation Pump Shift Engineer's Control Room (ГЦН, +12.5 m, Level 4).
   const cabMat=era===2?board:s(0x4c6b70,3,.5,.26,.4)
   const frameMat=era===2?board:black
   obstacles.push([22.8,-24.7,29.2,-23.3])
   B(26.0,1.12,-24.0,6.2,2.24,1.1,cabMat)
   for(let i=-1;i<=2;i++){
    const px=25.2+i*1.35
    B(px,1.12,-23.42,1.1,1.9,.05,era===2?board:metal)
    C(px,1.62,-23.38,.12,.04,white,rot(0,H))
    if(era<2)B(px,1.24,-23.38,.52,.08,.02,era===1?lit(0xff3e18,3.6):lit(0x5ae07c,2.0))
   }
   obstacles.push([27.7,-22.2,29.5,-17.8])
   B(28.6,.44,-20.0,1.2,.88,4.2,era===2?board:s(0x8a643d,27,.6))
   if(era===1)lamps.push([26,2.6,-20.5])
  }
  if(c.id==='246/4'){
   // Primary-Circuit Valve & Seal-Repair Workshop (+6.0 m, Level 2).
   const pipeMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   obstacles.push([22.5,-35.7,28.5,-34.3])
   B(25.5,.44,-35.0,5.8,.88,1.2,era===2?board:s(0x8a643d,27,.6))
   C(24.0,1.08,-35.0,.28,.36,pipeMat)
   obstacles.push([27.9,-33.2,29.6,-26.8])
   B(28.8,1.02,-30.0,1.2,2.04,6.2,era===2?board:s(0x526b6e,3,.52,.22,.4))
   for(let i=-2;i<=2;i++)valve(28.1,-0.0+1.18,-30.0+i*1.1,.2)
   obstacles.push([22.5,-25.7,28.5,-24.3])
   B(25.5,.44,-25.0,5.8,.88,1.2,era===2?board:ochre)
   if(era===1)lamps.push([25.5,2.2,-30.0])
  }
  if(c.id==='612/4'){
   // Deaerator & Auxiliary Shift Control Room (+22.3 m, Level 6).
   const cabMat=era===2?board:s(0x4c6b70,3,.5,.26,.4)
   const frameMat=era===2?board:black
   for(const [rz,sgn] of [[-18.1,1],[-11.9,-1]]){
    obstacles.push([22.5,rz-.7,28.5,rz+.7])
    B(25.5,1.1,rz,5.8,2.2,1.1,cabMat)
    for(let i=-2;i<=2;i++){
     const rx=25.5+i*1.05
     B(rx,1.1,rz+sgn*.57,.92,1.9,.05,era===2?board:metal)
     C(rx,1.56,rz+sgn*.61,.1,.04,white,rot(0,H))
     if(era<2)B(rx,1.22,rz+sgn*.61,.44,.08,.02,era===1?lit(0xff3e18,3.6):lit(0x5ae07c,2.0))
    }
   }
   obstacles.push([28.0,-16.8,29.6,-13.2])
   B(28.8,.44,-15.0,1.2,.88,3.4,era===2?board:s(0x8a643d,27,.6))
   if(era===1)lamps.push([25.5,2.4,-15.0])
  }
  if(c.id==='4003/2'){
   // High-Efficiency Aerosol Filter Chamber (ФАРТОС, +50.8 m, Level 14).
   const bankMat=era===2?s(0x6d5d4e,4,.74,.28,.4):jade
   const ductMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   for(const fz of [-17.5,-12.5]){
    obstacles.push([48.3,fz-1.9,50.5,fz+1.9])
    B(49.4,.12,fz,2.0,.24,3.6,base)
    B(49.4,1.28,fz,1.85,2.15,3.45,bankMat)
    for(const dz of [-1.0,0,1.0]){
     B(50.36,1.28,fz+dz,.06,1.62,.86,era===2?board:metal)
     C(50.4,1.88,fz+dz,.08,.03,white,rot(0,H))
    }
    B(49.4,2.78,fz,.9,.95,1.2,ductMat)
   }
   L([49.4,3.12,-19.2],[49.4,3.12,-10.8],.32,ductMat)
   for(const ez of [-19.3,-10.7])C(49.4,3.12,ez,.4,.16,frameMat,rot(0,H))
   S(50.4,1.98,-15.0,.42,.42,2,rot(H))
   if(era===1){
    M('globe',50.5,2.3,-15.0,.18,.18,.18,lit(0xff3e18,14))
    lamps.push([51.5,2.3,-15.0])
   }
  }
  if(c.id==='2002/4'){
   // Upper Vent-Block High-Voltage Switchgear & Cable Test Room (КРУ-6 кВ, +43 m, Level 11).
   const cabMat=era===2?board:s(0x4c6b70,3,.5,.26,.4)
   const copperMat=era===2?board:s(0xb57644,2,.34,.62,.4)
   for(const [rx,sgn] of [[21.2,1],[28.8,-1]]){
    obstacles.push([rx-1.0,-24.2,rx+1.0,-18.8])
    B(rx,1.15,-21.5,1.8,2.3,5.2,cabMat)
    for(let i=0;i<4;i++){
     const bz=-23.45+i*1.3
     B(rx+sgn*.93,1.15,bz,.05,1.9,.96,era===2?board:metal)
     C(rx+sgn*.97,1.62,bz,.08,.03,white,rot(0,H))
     if(era<2)B(rx+sgn*.97,1.26,bz,.02,.08,.36,era===1?lit(0xff3e18,3.4):lit(0x5ae07c,2.0))
    }
    S(rx+sgn*.96,1.95,-21.5,.38,.38,11,rot(sgn>0?H:-H))
   }
   for(const bz of [-22.1,-21.5,-20.9])L([21.2,3.6,bz],[28.8,3.6,bz],.045,copperMat)
   if(era===1)lamps.push([25.0,2.4,-21.5])
  }
  if(c.id==='4002/2'){
   // Vent-Block Stack-Damper Drive & Exhaust Motor Room (+50.8 m, Level 14).
   const motorMat=era===2?board:jade
   const ductMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   const frameMat=era===2?board:black
   for(const mz of [-7.5,-2.5]){
    obstacles.push([48.3,mz-1.7,50.5,mz+1.7])
    B(49.4,.14,mz,2.0,.28,3.1,base)
    C(49.4,1.05,mz,.52,2.4,motorMat,rot(0,H))
    B(49.4,1.25,mz-1.05,1.4,1.55,.75,ductMat)
    B(49.4,2.45,mz-1.05,.72,1.2,.68,ductMat)
   }
   L([49.4,3.1,-9.2],[49.4,3.1,-.8],.3,ductMat)
   for(const ez of [-9.3,-.7])C(49.4,3.1,ez,.38,.16,frameMat,rot(0,H))
   if(era===1){
    M('globe',50.4,2.2,-5.0,.18,.18,.18,lit(0xff3e18,14))
    lamps.push([51.5,2.2,-5.0])
   }
  }
  if(c.id==='106/6'){
   // Bubbler-Pool Water-Level & Pressure Instrumentation Gallery (+3.0 m, Level 1).
   const cabMat=era===2?board:s(0x4c6b70,3,.5,.26,.4)
   const copperMat=era===2?board:s(0xb57644,2,.34,.62,.4)
   for(const rz of [-1.5,7.5]){
    obstacles.push([-14.5,rz-3.5,-12.3,rz+3.5])
    B(-13.4,1.12,rz,1.8,2.24,6.6,cabMat)
    for(let i=-2;i<=2;i++){
     const bz=rz+i*1.2
     B(-14.33,1.12,bz,.05,1.86,.94,era===2?board:metal)
     C(-14.37,1.56,bz,.09,.03,white,rot(0,H))
     if(era<2)B(-14.37,1.22,bz,.02,.08,.36,era===1?lit(0xff3e18,3.6):lit(0x5ae07c,2.0))
     L([-13.4,2.24,bz],[-13.4,2.78,bz],.028,copperMat)
    }
   }
   S(-14.36,1.86,-1.5,.4,.4,2,rot(-H))
   if(era===1){
    M('globe',-14.38,2.15,3.0,.18,.18,.18,lit(0xff3e18,14))
    lamps.push([-15.6,2.2,3.0])
   }
  }
  if(c.id==='014/2'){
   // Underground Exhaust Scrubbing & Condensate Chamber (±0.00 m, Level 0).
   const drumMat=era===2?board:jade
   const ductMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   for(const dz of [16.5,29.5]){
    obstacles.push([12.3,dz-3.7,14.5,dz+3.7])
    B(13.4,.16,dz,2.0,.32,6.8,base)
    C(13.4,1.15,dz,.78,6.2,drumMat,rot(0,H))
    B(13.4,2.25,dz,.85,.8,.95,ductMat)
   }
   obstacles.push([17.6,13.5,19.6,19.5])
   B(18.6,.48,16.5,1.6,.96,5.6,ductMat)
   for(let i=-1;i<=1;i++)valve(17.7,1.15,16.5+i*1.3,.18)
   L([13.4,2.65,12.5],[13.4,2.65,33.5],.28,ductMat)
   if(era===1){
    M('globe',14.5,2.2,23.5,.18,.18,.18,lit(0xff3e18,14))
    lamps.push([15.8,2.2,23.5])
   }
  }
  if(c.id==='211/2'){
   // Auxiliary Cooling & Condensate Pump Room (+6.00 m, Level 2).
   const blueMat=era===2?board:s(0x3b6c88,3,.48,.22,.4)
   const ductMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   for(const pz of [23.5,32.0]){
    obstacles.push([12.3,pz-2.1,14.5,pz+2.1])
    B(13.4,.14,pz,2.0,.28,3.8,base)
    C(13.4,.98,pz,.48,2.2,blueMat,rot(0,H))
    B(13.4,1.1,pz-1.35,1.25,1.35,.8,ductMat)
    L([13.4,1.75,pz-1.35],[13.4,2.7,pz-1.35],.16,ductMat)
    valve(14.3,1.1,pz,.2)
   }
   L([13.4,2.7,21.2],[13.4,2.7,34.4],.24,blueMat)
   if(era===1)lamps.push([15.6,2.2,28.0])
  }
  if(c.id==='1312/2'){
   // Roof & Vent-Stack Radiation Monitoring Room (АКРБ-06, +49.95 m, Level 13).
   const cabMat=era===2?board:s(0x4c6b70,3,.5,.26,.4)
   for(const [rx,sgn,sg] of [[7.9,1,2],[12.1,-1,11]]){
    obstacles.push([rx-.8,13.8,rx+.8,21.2])
    B(rx,1.12,17.5,1.4,2.24,7.0,cabMat)
    for(let i=-2;i<=2;i++){
     const bz=17.5+i*1.25
     B(rx+sgn*.73,1.12,bz,.05,1.86,.98,era===2?board:metal)
     C(rx+sgn*.77,1.58,bz,.08,.03,white,rot(0,H))
     if(era<2)B(rx+sgn*.77,1.22,bz,.02,.08,.36,era===1?lit(0xff3e18,3.6):lit(0x5ae07c,2.0))
    }
    S(rx+sgn*.76,1.86,17.5,.4,.4,sg,rot(sgn>0?H:-H))
   }
   obstacles.push([8.8,12.2,11.2,13.5])
   B(10.0,.44,12.9,2.2,.88,1.1,era===2?board:s(0x8a643d,27,.6))
   if(era<2){
    B(9.5,.9,12.9,.46,.04,.34,white)
    B(10.55,.94,12.9,.22,.12,.18,black)
   }
   if(era===1){
    M('globe',10.0,2.3,13.4,.18,.18,.18,lit(0xff3e18,14))
    lamps.push([10.0,2.3,16.5])
   }
  }
  if(c.id==='502/6'){
   // Power Cable Gallery & Protection Relay Room (+19.5 m, Level 5).
   const orangeMat=era===2?board:s(0xd97a26,3,.46,.06,.36)
   const rackMat=era===2?board:steel
   for(const rz of [-18.0,-9.0]){
    obstacles.push([-26.7,rz-3.4,-24.5,rz+3.4])
    for(const sz of [rz-3.0,rz,rz+3.0])B(-25.6,1.35,sz,1.8,2.7,.12,rackMat)
    for(const [ti,ty] of [.55,1.15,1.75,2.35].entries()){
     B(-25.6,ty,rz,1.9,.08,6.2,rackMat)
     C(-25.25,ty+.13,rz,.11,6.2,ti%2?orangeMat:black,rot(0,H))
     C(-25.85,ty+.13,rz,.11,6.2,black,rot(0,H))
    }
   }
   S(-24.48,1.9,-18.0,.4,.4,11,rot(H))
   if(era===1){
    M('globe',-24.4,2.2,-13.5,.18,.18,.18,lit(0xff3e18,14))
    lamps.push([-23.0,2.2,-13.5])
   }
  }
  if(c.id==='2008/1'){
   // Boric-Acid & Reagent Tank Chamber (+46.6 m, Level 12).
   const tankMat=era===2?board:metal
   const ductMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   for(const tz of [-22.5,-19.5]){
    obstacles.push([45.7,tz-.9,47.5,tz+.9])
    B(46.6,.14,tz,1.6,.28,1.6,base)
    C(46.6,1.38,tz,.72,2.2,tankMat)
    M('globe',46.6,2.48,tz,.72,.28,.72,tankMat)
    L([45.85,.6,tz],[45.85,2.2,tz],.04,ductMat)
   }
   L([46.6,2.75,-22.5],[46.6,2.75,-19.5],.14,ductMat)
   valve(45.8,1.25,-21.0,.2)
   S(45.82,1.85,-22.5,.38,.38,2,rot(-H))
   if(era===1)lamps.push([44.6,2.2,-21.0])
  }
  if(c.id==='6004'){
   // Vent-Stack Aerosol & Dosimetry Gallery (+61.0 m, Level 16).
   const cabMat=era===2?board:s(0x4c6b70,3,.5,.26,.4)
   const ductMat=era===2?s(0x7c7061,4,.62,.42,.4):steel
   for(const gz of [-23.0,-7.0]){
    obstacles.push([36.2,gz-3.5,38.2,gz+3.5])
    B(37.2,1.12,gz,1.8,2.24,6.6,cabMat)
    for(let i=-2;i<=2;i++){
     const bz=gz+i*1.2
     B(38.13,1.12,bz,.05,1.86,.94,era===2?board:metal)
     C(38.17,1.56,bz,.09,.03,white,rot(0,H))
     if(era<2)B(38.17,1.22,bz,.02,.08,.36,era===1?lit(0xff3e18,3.6):lit(0x5ae07c,2.0))
     L([37.2,2.24,bz],[37.2,2.85,bz],.035,ductMat)
    }
   }
   L([37.2,2.85,-28.0],[37.2,2.85,-2.0],.18,ductMat)
   S(38.16,1.86,-23.0,.42,.42,2,rot(H))
   if(era===1){
    M('globe',38.2,2.2,-15.0,.18,.18,.18,lit(0xff3e18,14))
    lamps.push([39.5,2.2,-15.0])
   }
  }
  if(drums){
   // Central flat inspection catwalk runner & yellow floor lines between the two 30.4 m drums.
   B(x,.016,z,31.6,.03,1.5,black)
   for(const side of [-1,1]){
    B(x,.02,z+side*.78,31.6,.012,.06,era===2?board:ochre)
    b.group(x,0,z+side*2.85,rot(),()=>fit.separator(30.4,Y,side))
    obstacles.push([x-15.7,z+side*2.85-1.62,x+15.7,z+side*2.85+1.62])
    if(era>=1){
     // Buckled lagging sheets & concrete spall resting strictly inside the drum saddle margin.
     for(const [dx,dz,a] of [[-11.2,side*-.8,.28],[-4.6,side*.9,-.22],[5.8,side*-.75,.35],[11.5,side*.85,-.18]]){
      M('torn0',x+dx,.34,z+side*2.85+dz,1.3,.45,1.1,era===2?board:metal,rot(a,.14))
     }
     M('slab1',x-8.0,.08,z+side*2.85-side*.95,1.1,.14,.8,base,rot(.2))
     for(const dx of [-9.4,2.8]){
      L([x+dx,2.85,z+side*2.85],[x+dx+.25,Y-.05,z+side*2.85+side*.18],.11,era===2?s(0x5b4a3e,4,.8,.22,.4):metal)
     }
    }
   }
   if(era===2){
    // 2019 radiation warning placard mounted facing central catwalk & overhead caged inspection lamp.
    const tx=x-8.0
    B(tx,1.58,z+1.52,.52,.52,.05,ochre)
    S(tx,1.58,z+1.48,.38,.38,2,rot(PI))
    L([tx,Y,z],[tx,2.58,z],.008,black)
    M('globe',tx,2.5,z,.14,.16,.14,lit(0xfff0c8,12))
    lamps.push([tx,2.5,z])
   }
  }
  const edges=f.openings.filter(e=>e.u===c.idx||e.v===c.idx)
  for(const [X,Z,len,A] of [[x,t,w,0],[x,bot,w,PI],[l,z,d,H],[r,z,d,-H]]){
   const dx=cos(A),dz=-sin(A),nx=sin(A),nz=cos(A)
   const coord=u=>[X+u*dx,Z+u*dz]
   const gaps=edges.filter(e=>Math.abs((e.x-X)*nx+(e.z-Z)*nz)<.001)
    .map(e=>({u:(e.x-X)*dx+(e.z-Z)*dz,e})).sort((a,b)=>a.u-b.u)
   b.group(X,0,Z,rot(A),()=>{
    function section(start,end){
     const n=end-start,u=(end+start)/2
     if(n<.001)return
     walls.push([...coord(start),...coord(end)])
     B(u,Y/2,.05,n,Y,.1,plaster)
     B(u,.716,.105,n,1.432,.022,skirting)
     B(u,1.438,.13,n,.063,.046,jade)
     B(u,.088,.136,n,.176,.055,black)
     if(n>3.6&&k!=='l'&&main)S(u,2.32,.136,.72,.353,u>0?42:4)
     const taken=[],stand=(q,half,reach)=>{const [a,h]=coord(q);obstacles.push([a+Math.min(-Math.abs(dx)*half,nx*reach),h+Math.min(-Math.abs(dz)*half,nz*reach),a+Math.max(Math.abs(dx)*half,nx*reach),h+Math.max(Math.abs(dz)*half,nz*reach)])}
     machinery(start,end,n,taken)
     if(n>.7&&k!=='b')fit.dress(start,end,primary?3.15:Y,k,taken,stand,main||Math.min(w,d)<4.4,primary?0:Y)
    }
    if(!primary&&k!=='b'&&Y>4.2)fit.upper(-len/2,len/2,Y)
    function machinery(start,end,n,taken){
     if(primary||drums||c.id==='7001'||c.id==='304/4'||c.id==='404/4'||c.id==='404/3'||c.id==='5004'||c.id==='018/2'||c.id==='1004/2'||c.id==='1313/8'||c.id==='617/4'||c.id==='617/3'||c.id==='702/2'||c.id==='302/3'||c.id==='803/2'||c.id==='915/4'||c.id==='6001'||c.id==='504/4'||c.id==='504/3'||c.id==='706/4'||c.id==='706/3'||c.id==='5002'||c.id==='105/2'||c.id==='412'||c.id==='2016/2'||c.id==='805/4'||c.id==='805/3'||c.id==='220/2'||c.id==='1006/8'||c.id==='2001/4'||c.id==='2001/2'||c.id==='609/2'||c.id==='819/2'||c.id==='815/4'||c.id==='304/3'||c.id==='1007/4'||c.id==='915/3'||c.id==='5001'||c.id==='431'||c.id==='246/4'||c.id==='612/4'||c.id==='4003/2'||c.id==='2002/4'||c.id==='4002/2'||c.id==='106/6'||c.id==='014/2'||c.id==='211/2'||c.id==='1312/2'||c.id==='502/6'||c.id==='2008/1'||c.id==='6004'||main&&k!=='l'||!main&&Math.min(d,w)<3.5&&Math.max(d,w)<5)return
     const depth=A===0||A===PI?d:w
     if(depth<4.46||n<2.86)return
     const count=k==='l'?1:Math.min(9,Math.max(1,Math.floor((n-1)/('eik'.includes(k)?1.58:3.4))))
     for(let j=0;j<count;j++){
       if(k==='l'&&(A!==0||gaps.length))continue
       if(k!=='l'&&(long?(A!==H&&A!==-H):(A!==0&&A!==PI))&&depth<10)continue
       const q=start+1.32+(n-2.64)*(j+.5)/count
       if(depth<6&&Math.abs(q)<.85&&n<4.2&&k!=='l')continue
       const size='cvfpm'.includes(k)?1.6:k==='s'?1.96:'lrkaeio'.includes(k)?.98:1.33
       const [a,h]=coord(q),ox=a+nx*size*.51,oz=h+nz*size*.51
       const sw='ikeo'.includes(k)?.55:1
       const rx=Math.abs(dx)*sw+Math.abs(nx)*size*.5,rz=Math.abs(dz)*sw+Math.abs(nz)*size*.5
       obstacles.push([ox-rx,oz-rz,ox+rx,oz+rz])
       const half=k==='l'?1.07:Math.max(.55,'wdu'.includes(k)?.95:'cvfpmz'.includes(k)?.8:.62);taken.push([q-half,q+half])
       b.group(q,0,.117,rot(),()=>equipment(k))
     }
    }
    let prev=-len/2
    for(const {u,e} of gaps){
      section(prev,u-.92);prev=u+.92
      B(u,(Y+2.2)/2,.05,1.84,Y-2.2,.099,plaster)
      B(u,2.2255,.108,2.02,.106,.14,black)
      for(const j of [-1,1])B(u+j*.957,1.1,.11,.089,2.2,.17,metal)
      const other=f.cells[c.idx===e.u?e.v:e.u]
      if(other.id)plate(b,other.id,u,2.504,.16)
      else S(u,2.483,.157,.628,.25,other.kind==='l'?43:4,undefined,.17)
    }
    section(prev,len/2)
   })
  }
  if(primary){
   const enamel=era===2?board:s(0x4d7e86,9,.328,.36,.52),al=s(0xb5b3a7,2,.389,.52,.92)
   const brass=s(0xe7b643,3,.44,.3,.66)
   // 6 m structural bays, double crane rails and utility pipe banks.
   for(let side of [-1,1]){
    const near=z+side*(d/2-.38)
    for(let j=0;j<5;j++){
      const v=3.38+j*.398
      C(x,v,near,.11+j*.007,w-.49,j===1?al:j===2?jade:enamel,rot(0,0,H))
      for(let m=l+1;m<r-1;m+=2.99){
       C(m,v,near,.159,.1,black,rot(0,0,H))
       C(m+.23,v,near,.134,.1,j===2?red:white,rot(0,0,H))
      }
    }
    B(x,10.1,near,w-.31,.78,.57,ochre)
    B(x,10.53,near,w-.32,.149,.71,black)
    B(x,5.4,near,w-.33,.195,1.42,black)
    for(let j=0;j<2;j++)B(x,5.85+j*.565,near-side*.66,w-.34,.054,.055,ochre)
    for(let j=l+1;j<r;j+=2)B(j,5.93,near-side*.66,.051,1.08,.052,ochre)
    for(let j=l+3;j<r;j+=6){
      B(j,9.8,near,.539,13.61,.41,base)
      for(let v=3.15;v<5.3;v+=.677)B(j,v,near,.39,.074,.668,black)
      S(j,7.47,near-side*.256,2.76,1.346,8,rot(side===1?PI:0))
      C(j+.9,12.2,near-side*.2,.07,3.4,era===2?metal:white);for(const q of [11.2,12.2,13.2])B(j+.9,q,near-side*.12,.24,.05,.2,black)
      for(let n=0;n<6;n++)B(j-1.4+.57*n,7.46,near-side*.299,.033,1.43,.119,al)
      B(j,2.96,near,.749,.239,.328,black)
      B(j,2.876,near-side*.18,.646,.136,.189,light)
      if(era===0)lamps.push([j,2.692,near-side*.41])
    }
    for(const m of [1.91,2.16]){
      B(x,.019,z+side*m,w-.32,.031,.06,m<2?brass:white)
    }
    for(let j=l+1;j<r-1;j+=1.5)B(j,.021,z+side*2.56,1.04,.029,.223,black)
   }
   // The tall walls: concrete panel joints, a round air duct with outlets, cable ladders, floodlights.
   for(const side of [-1,1]){
    const wall=z+side*(d/2-.11),duct=z+side*(d/2-.95)
    for(const y of [4.9,8.4,11.9,15.2])B(x,y,wall,w-.3,.035,.03,black)
    for(let u=l+3;u<r;u+=3)B(u,11.6,wall,.03,10.4,.03,black)
    C(x,13.1,duct,.42,w-1.2,al,rot(0,0,H))
    for(let u=l+1.4;u<r-1;u+=1.5)C(u,13.1,duct,.45,.05,metal,rot(0,0,H))
    for(let u=l+3;u<r;u+=6){L([u,13.5,duct],[u,16.8,duct],.03,metal);B(u-1.4,12.62,duct,.62,.2,.42,al);for(let q=0;q<5;q++)B(u-1.65+q*.125,12.51,duct,.02,.03,.4,black)
     for(const q of [-.18,.18])B(u+1.5+q,11.1,wall-side*.1,.03,10,.05,metal)
     for(let y=6.3;y<16;y+=.6)B(u+1.5,y,wall-side*.1,.36,.03,.03,metal)
     for(let q=0;q<4;q++)C(u+1.38+q*.08,11.1,wall-side*.14,.022,9.9,[black,jade,black,red][q])
     B(u-.1,8.9,wall-side*.32,.5,.34,.24,black);S(u-.1,8.9,wall-side*.45,.42,.26,8,rot(side===1?PI:0))
    }
   }
   // Between the pumps stand small things, the far half of the hall is the repair bay with a dismantled motor.
   for(const [u,v,name,a] of [[-6,.35,'chest',.2],[-6.2,-1,'bin',0],[0,-.3,'pallet',0],[0,1.05,'pedestal',0],[6,1.35,'bottles2',.4],[-13.6,-.6,'drums',.7],[-13.4,1,'barrier',.1],[13.4,-1,'welder',.3],[17,-1.2,'chest',1.7],[21.5,1.1,'spool',.9],[24.2,-.5,'pallet',.1],[24,1,'parts',1.6],[26.8,.6,'drums',2],[26.6,-1.2,'heater',.4],[13.3,1.1,'stand2',PI]]){
    b.group(u,0,z+v,rot(a),fit.props[name]);const s=fit.room[name];obstacles.push([u-s,z+v-s,u+s,z+v+s])
   }
   b.group(18.6,0,z,rot(),()=>{
    for(const e of [-1.1,1.1]){for(const q of [-.62,.62])L([e,0,q],[e,.95,q*.55],.12,ochre);B(e,.98,0,.22,.14,1.1,ochre);B(e,.06,0,.3,.12,1.5,ochre)}
    C(0,1.42,0,.16,4.1,metal,rot(0,0,H));C(0,1.42,0,.56,1.7,era===2?metal:s(0x9a5a35,9,.42,.55,.4),rot(0,0,H))
    for(let i=0;i<22;i++){const a=i*PI/11;B(0,1.42+.565*cos(a),.565*sin(a),1.62,.03,.05,black,rot(0,-a))}
    for(const q of [-1,1]){C(q*.93,1.42,0,.6,.1,al,rot(0,0,H));C(q*1.6,1.42,0,.24,.3,brass,rot(0,0,H));C(q*2.02,1.42,0,.2,.06,black,rot(0,0,H))}
    if(!era){B(.1,2.03,.05,1.2,.02,.9,s(0x8d8a78,28,.9,0,1));for(const q of [-1,1])B(.1,1.72,q*.55,1.2,.6,.02,s(0x8d8a78,28,.9,0,1),rot(0,q*.16))}
   })
   obstacles.push([16.4,z-.75,20.8,z+.75])
   for(let j=0;j<4;j++){
    const u=(j-1.5)*6
    b.group(u,0,z,rot(),()=>{
     pump(1.2)
     C(0,2.68,0,.943,1.15,enamel)
     for(let i=0;i<32;i++){
      const a=i*PI/16,dx=sin(a),dz=cos(a)
      C(1.117*dx,.808,1.117*dz,.065,.131,al)
      B(.952*dx,2.719,.952*dz,.064,1.02,.163,enamel,rot(a))
      C(1.078*dx,3.436,1.078*dz,.058,.097,metal)
      B(1.192*dx,1.073,1.192*dz,.114,.19,.03,black,rot(a))
     }
     for(const h of [2.14,3.26,3.426])C(0,h,0,1.16,.109,al)
     C(0,3.63,0,.872,.353,enamel)
     C(0,3.838,0,.746,.066,black)
     C(0,3.904,0,.554,.095,metal)
     for(let a of [-1,1]){
       S(0,2.707,a*1.07,1.022,.422,38+j,rot(a<0?PI:0),.164)
       C(a*1.47,1.051,.21,.112,2.1,jade)
       C(a*1.47,1.63,.21,.195,.232,al)
       C(a*1.47,2.135,.21,.274,.082,red)
       C(a*1.23,1.629,.21,.109,.58,al,rot(0,0,H))
       valve(a*.75,.754,1.116,.213)
     }
     B(0,1.434,1.21,.502,.564,.258,black)
     S(0,1.451,1.356,.421,.366,35)
    })
    obstacles.push([u-1.61,z-1.53,u+1.61,z+1.53])
   }
   for(let j of [-.83,.83])B(7+j,11.76,z,.67,1.721,d-.62,ochre)
   B(7,10.86,z,3.11,.17,d-.625,metal)
   for(let side of [-1,1])L([7+side*.375,10.87,z],[7,6.366,z],.052,black)
   B(7,6.28,z,.752,.65,.533,brass)
   b.shape('ring',7,5.775,z,.598,.16,.598,black,rot(0,H))
   for(let j=l+3;j<r;j+=6){
     B(j,14.245,z,.214,.33,d,metal)
     for(let i=0;i<5;i++)L([j,14.245+i%2*2.28,t+i*2.2],[j,14.245+(i+1)%2*2.28,t+(i+1)*2.2],.115,metal)
   }
  }
  if(k==='h'){
   const sub=c.id==='305/2'
   for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){
    if(Math.hypot(i,j)>5.21)continue
    if(sub&&era>0&&(i*7+j*13)%5===0){
     // Sheared/bent lower water-communication (НВК) pipe stubs in 1986/2019.
     const sx=x+i*1.63,sz=z+j*1.63,tilt=.25+.18*((i+j+20)%4)
     L([sx,Y,sz],[sx+sin(i+j)*.45,Y-1.05-tilt*.4,sz+cos(i-j)*.45],.24,era===2?s(0x5b4a3e,4,.8,.22,.4):metal)
     continue
    }
    C(x+i*1.63,Y-.46,z+j*1.63,.31,.977,metal)
    C(x+i*1.63,Y-.93,z+j*1.63,.388,.132,black)
   }
   for(let j of [-1,1])B(x+j*7,.036,z,.18,.066,19,ochre)
   if(sub){
    // Sub-reactor biological shield support cross (Схема „ОР“) at east side, clear of center & west door.
    obstacles.push([3.0,-2.1,7.4,2.1])
    const corium=s(0x2c2825,12,.28,.24,.42),slag=s(0x3b3530,12,.38,.18,.45)
    b.group(5.2,0,0,rot(),()=>{
     B(0,.22,0,4.2,.44,4.0,base)
     if(era===0){
      B(0,1.6,0,3.2,2.4,.55,steel)
      B(0,1.6,0,.55,2.4,3.2,steel)
      B(0,2.85,0,3.6,.32,3.6,black)
      for(const sgn of [-1,1]){
       L([sgn*1.6,2.8,0],[sgn*2.2,Y-.2,0],.12,metal)
       L([0,2.8,sgn*1.6],[0,Y-.2,sgn*2.2],.12,metal)
       B(0,1.02,sgn*1.92,4.1,.06,.06,ochre)
       B(0,.54,sgn*1.92,4.1,.045,.045,ochre)
       B(sgn*1.98,1.02,0,.06,.06,3.9,ochre)
       B(sgn*1.98,.54,0,.045,.045,3.9,ochre)
       // Vertical stanchion posts grounding the safety rail on the concrete floor.
       for(const px of [-1.98,0,1.98])B(px,.52,sgn*1.92,.06,1.04,.06,ochre)
       B(sgn*1.98,.52,0,.06,1.04,.06,ochre)
      }
     }else{
      // Crushed, tilted cruciform support girders + solidified corium flow.
      B(-.2,1.55,.15,3.1,2.2,.48,board,rot(.12,-.18,.22))
      B(.15,1.45,-.1,.48,2.1,3.0,board,rot(-.18,.24,-.15))
      B(-.9,.58,.8,1.15,.58,.9,base,rot(.2,.14,.08))
      B(.9,.46,-.9,.95,.42,.85,base,rot(-.15,-.1,.12))
      M('spill0',-.6,.03,.1,2.2,1,2.4,corium,rot(.3))
      M('globe',-.2,.62,.0,1.9,1.05,1.7,corium)
      M('pillow',-.85,.35,.35,1.3,.6,1.1,slag,rot(.2,.25))
      M('globe',.35,1.15,-.15,1.35,.85,1.2,slag)
      M('pillow',.1,2.25,-.1,1.45,1.1,1.3,corium,rot(-.1,.18))
      if(era===1){
       M('globe',.05,2.45,.0,.6,.28,.55,lit(0xff5a1f,3.5))
       lamps.push([3.6,1.9,0])
      }else{
       L([-1.6,Y,-1.4],[-1.6,1.85,-1.4],.008,black)
       M('globe',-1.6,1.76,-1.4,.12,.14,.12,lit(0xfff0c8,9))
       lamps.push([3.6,1.76,-1.4])
      }
     }
    })
   }
  }
  if(c.id==='210/7'){
   // Schematic corium / „Elephant's Foot“ (Слонова нога) localization in north bay of 210/7 (+6.00 m).
   obstacles.push([-4.45,-17.8,-1.55,-14.8])
   const corium=s(0x2c2825,12,.28,.24,.42),slag=s(0x3b3530,12,.38,.18,.45)
   b.group(-3.0,0,-16.3,rot(),()=>{
    if(era===0){
     B(0,1.15,0,2.4,2.3,2.2,steel)
     C(0,2.48,0,.36,.65,metal)
     B(0,1.4,1.14,1.6,.42,.12,ochre)
     valve(0,1.05,1.4,.19)
    }else{
     // Ruptured overhead steam-discharge conduit.
     C(0,Y-.22,0,.34,.55,board,rot(.12,.08))
     M('spill1',0,.02,.2,2.45,1,2.3,corium,rot(.4))
     M('spill2',.2,.03,-.1,1.9,1,1.8,slag,rot(1.1))
     // Wrinkled, folded corium lobes forming the conical mass.
     M('globe',0,.34,0,2.15,.72,1.85,corium)
     M('pillow',-.48,.48,.32,1.15,.52,.98,slag,rot(.2,.15))
     M('pillow',.46,.42,.24,1.1,.48,.92,corium,rot(-.3,.12))
     M('globe',.05,.72,-.12,1.48,.68,1.28,slag)
     M('pillow',-.25,.92,.14,.92,.44,.82,corium,rot(.5,-.1))
     M('globe',0,1.12,-.08,1.02,.52,.9,corium)
     if(era===1){
      M('globe',0,.95,.28,.45,.16,.24,lit(0xff5218,2.4))
      lamps.push([-3.0,1.4,-14.8])
     }else{
      // 2019 radiation warning tripod & temporary work lamp illuminating the folds.
      for(let i=0;i<3;i++){const a=i*2.09;L([0,.95,1.35],[.32*sin(a),0,1.35+.32*cos(a)],.02,ochre)}
      B(0,1.08,1.35,.48,.48,.04,ochre)
      S(0,1.08,1.38,.36,.36,2)
      L([.8,Y,1.9],[.8,1.72,1.9],.008,black)
      M('globe',.8,1.65,1.9,.11,.14,.11,lit(0xfff0c8,10))
      lamps.push([-2.2,1.65,-14.4])
     }
    }
   })
  }
  if(k==='b'){
   // Two-tier Bubbler Suppression Pools (Барботер-басейн) — 012/5..8 (0 m) & 012/13..16 (+3 m).
   const railMat=era===2?board:ochre
   const pipeMat=era===2?s(0x6d5747,4,.75,.28,.42):steel
   const waterMat=s(0x182b2e,15,.16,.55,.38)
   for(const side of [-1,1]){
    const bx=x+side*1.82
    // Identical obstacles across all eras; central 1.72 m walkway & south apron (z>32.8) remain open.
    obstacles.push([bx-.96,t+1.0,bx+.96,bot-3.2])
    // Raised concrete pool kerb along central catwalk.
    B(x+side*.80,.18,-1.0,.14,.36,67.2,base)
    // Tubular safety handrail bordering the pool kerb.
    B(x+side*.80,.96,-1.0,.045,.045,66.0,railMat)
    B(x+side*.80,.58,-1.0,.04,.04,66.0,railMat)
    for(let m=-34;m<=32;m+=4)B(x+side*.80,.66,m,.045,.66,.045,railMat)
    // Overhead steam-distribution header pipe & vertical downcomer spargers.
    L([bx,2.26,-33.8],[bx,2.26,33.8],.21,pipeMat)
    for(let m=-32;m<=28.8;m+=3.2){
     C(bx,1.22,m,.085,2.05,pipeMat)
     C(bx,2.1,m,.125,.07,black)
     C(bx,.34,m,.115,.08,black)
    }
    // Pool water / drained basin state by era.
    if(era<2){
     B(bx,era===1?.31:.24,-1.0,1.9,.03,67.2,era===1?waterMat:glass)
     if(era===0)for(let m=t+2.2;m<bot-3.6;m+=2.4)B(bx,.06,m,1.88,.08,.09,metal)
    }else{
     for(let m=-30;m<=24;m+=9)M('spill1',bx,.015,m,1.5,1,2.2,waterMat,rot(m*.3))
    }
    // South emergency drain header & manual gate valve inside entrance (z=32.7).
    L([x+side*.86,.95,32.7],[x+side*2.65,.95,32.7],.11,pipeMat)
    C(x+side*1.18,.48,32.7,.1,1.0,pipeMat)
    valve(x+side*1.18,.98,32.85,.23)
    B(x+side*1.48,1.12,32.72,.16,.16,.06,black)
    if(era>=1)B(x+side*1.18,.68,32.84,.16,.08,.02,white)
   }
   // Central catwalk steel grating strip.
   for(let m=-34;m<=32;m+=2.4)B(x,.012,m,1.44,.024,.06,black)
   if(era===1){
    // Emergency portable accumulator hand-torch beside south drain header (1986 drain mission).
    B(x+.45,.12,32.2,.18,.2,.26,ochre)
    M('globe',x+.45,.28,32.06,.11,.11,.12,lit(0xffe09a,12))
    lamps.push([x+.45,.58,32.2])
   }
  }
  if(!primary&&!drums&&!main&&!'lsb'.includes(k)&&c.id!=='915/4'&&c.id!=='6001'&&c.id!=='5002'&&c.id!=='805/4'&&c.id!=='805/3'&&c.id!=='2001/4'&&c.id!=='2001/2'&&c.id!=='915/3'&&Math.min(w,d)>=10.5&&Y>=3)pillars(c,Y,k)
  if(k==='l'&&!primary)lobby(c,index,f,obstacles)
  if('sgt'.includes(k)&&!primary&&Math.min(w,d)>=3)passageStores(c,index,f,obstacles)
  // The open floor between the rows: tables, spare machines, stores. Everything keeps a passage around it.
  if(!primary&&!drums&&!'lsb'.includes(k)&&c.id!=='404/4'&&c.id!=='404/3'&&c.id!=='018/2'&&c.id!=='1004/2'&&c.id!=='1313/8'&&c.id!=='617/4'&&c.id!=='617/3'&&c.id!=='702/2'&&c.id!=='302/3'&&c.id!=='803/2'&&c.id!=='915/4'&&c.id!=='6001'&&c.id!=='504/4'&&c.id!=='504/3'&&c.id!=='706/4'&&c.id!=='706/3'&&c.id!=='5002'&&c.id!=='105/2'&&c.id!=='412'&&c.id!=='2016/2'&&c.id!=='805/4'&&c.id!=='805/3'&&c.id!=='220/2'&&c.id!=='1006/8'&&c.id!=='2001/4'&&c.id!=='2001/2'&&c.id!=='609/2'&&c.id!=='819/2'&&c.id!=='815/4'&&c.id!=='304/3'&&c.id!=='1007/4'&&c.id!=='915/3'&&c.id!=='5001'&&c.id!=='431'&&c.id!=='246/4'&&c.id!=='612/4'&&c.id!=='4003/2'&&c.id!=='2002/4'&&c.id!=='4002/2'&&c.id!=='106/6'&&c.id!=='014/2'&&c.id!=='211/2'&&c.id!=='1312/2'&&c.id!=='502/6'&&c.id!=='2008/1'&&c.id!=='6004'&&Math.min(w,d)>=5.2){
   const own=rng(6100+index*97+c.idx*13),gap=main||w*d>120?.95:.6,start=visit(index,c.idx),doors=f.openings.filter(e=>e.u===c.idx||e.v===c.idx),mine=obstacles.filter(o=>o[2]>l-.3&&o[0]<r+.3&&o[3]>t-.3&&o[1]<bot+.3)
   const list={h:['barrier','chest','drums','stand2','barrier','parts','bin','crates'],o:['table','stand2','chest','table'],i:['table','stand2','table','chest'],d:['table','stand2','bin'],e:['table','spool','chest','lathe','stand2'],w:['lathe','table','rack','chest','welder','parts','crates'],k:['spool','crates','spool','barrier'],g:['crates','spool','barrier','bin','chest'],t:['crates','rack','pallet','spool','barrier','drums','chest'],u:['crates','rack','table']}[k]||['pumps','tanks','crates','chest','stand2','drums','rack','spool','table','pallet','parts','tanks']
   const want=Math.min(26,Math.floor(w*d/(main?34:17)));let put=0
   for(let j=0;j<want*28&&put<want;j++){
    const name=list[(put+c.idx)%list.length],rig=fit.rigs[name],turn=own()<.5!==long,[a,e]=rig||[fit.room[name],fit.room[name]],p=turn?a:e,q=turn?e:a
    const X=l+.9+p+own()*(w-1.8-2*p),Z=t+.9+q+own()*(d-1.8-2*q),flip=own()<.5?PI:0
    if(X-p<l+.9||X+p>r-.9||Z-q<t+.9||Z+q>bot-.9)continue
    if([[x,z],[start.x,start.z]].some(([u,v])=>Math.abs(X-u)<p+gap&&Math.abs(Z-v)<q+gap)||main&&Math.abs(long?X-x:Z-z)<(long?p:q)+1)continue
    if(doors.some(o=>Math.abs(o.x-X)<p+gap*1.7&&Math.abs(o.z-Z)<q+gap*1.7)||mine.some(o=>X-p-gap<o[2]&&X+p+gap>o[0]&&Z-q-gap<o[3]&&Z+q+gap>o[1]))continue
    const block=[X-p,Z-q,X+p,Z+q];obstacles.push(block);mine.push(block);put++
    const A=(turn?0:H)+flip;if(name==='table')for(const [u,v,a] of [[-.25,.8,PI],[.3,-.8,0]])seats.push({x:X+u*cos(A)+v*sin(A),z:Z-u*sin(A)+v*cos(A),yaw:A+a})
    b.group(X,0,Z,rot(A),rig?rig[2]:fit.props[name])
   }
  }
  if(era===2&&!primary&&k!=='b')b.group(x,0,z,rot(),()=>fit.decay(w,d,Y))
  if(era===2)for(let j=0;j<w*d*.13;j++){
    B(x+(rnd()-.5)*w,.022,z+(rnd()-.5)*d,.094+rnd()*.24,.03,.21,tint(board,.58+.8*rnd()),rot(rnd()*3))
  }
 }
 /** Wide rooms rest on rows of columns. Pipe bridges and cable trays run from one to the next, drains lie between them. */
 function lobby(c,index,f,obstacles){
  const own=rng(7300+index*41+c.idx*5),kit=lobbyKit(b,fit,era===2),doors=f.openings.filter(e=>e.u===c.idx||e.v===c.idx),start=visit(index,c.idx)
  for(const name of ['bench','soda','plant','shoes','ash','bench','plant']){const [p,q,draw]=kit[name]
   for(let i=0;i<60;i++){const side=Math.floor(own()*4),long_=side%2?c.d:c.w,t=(own()-.5)*(long_-2*p-.5),off=(side%2?c.w:c.d)/2-q-.24
    if(long_<2*p+.6)continue
    const X=c.x+(side===1?-off:side===3?off:t),Z=c.z+(side===0?-off:side===2?off:t),hx=side%2?q:p,hz=side%2?p:q
    if(doors.some(e=>Math.abs(e.x-X)<hx+1&&Math.abs(e.z-Z)<hz+1)||[[c.x,c.z],[start.x,start.z]].some(([u,v])=>Math.abs(u-X)<hx+.75&&Math.abs(v-Z)<hz+.75)||obstacles.some(o=>X-hx-.35<o[2]&&X+hx+.35>o[0]&&Z-hz-.35<o[3]&&Z+hz+.35>o[1]))continue
    obstacles.push([X-hx,Z-hz,X+hx,Z+hz]);b.group(X,0,Z,rot([0,H,PI,-H][side]),draw);break}}
 }
 /** Things that stand along the walls of long passages: a different one every few metres. Same places in every year. */
 function passageStores(c,index,f,obstacles){
  const own=rng(9100+index*53+c.idx*11),late=era===2,doors=f.openings.filter(e=>e.u===c.idx||e.v===c.idx),start=visit(index,c.idx),long=c.w>=c.d,len=Math.max(c.w,c.d),wide=Math.min(c.w,c.d),B=b.box.bind(b),C=b.cyl.bind(b),M=b.shape.bind(b),mk=late?4:3
  const steel=s(late?0x77685a:0x8d9494,mk,.45,.5,.4),dark=s(0x2d3133,3,.6,.2,.4),red=s(late?0x8c4538:0xb3352a,mk,.5,.1,.4),wood=s(late?0x77674f:0xa9845a,27,.75,0,.5),yellow=s(late?0x94783a:0xd6a52c,mk,.5,.08,.4),green=s(late?0x5f6d5c:0x4d7a68,mk,.5,.1,.4),cloth=s(late?0x6d675a:0xc9c3b2,28,.9,0,.6),along=rot(0,0,H)
  const kit={
   sand:[.55,.26,()=>{B(0,.38,0,1.05,.72,.46,red);B(0,.76,.02,1.1,.05,.52,red,rot(0,0,0));B(0,.42,.236,.5,.16,.008,s(0xe5e0d2,3,.6));for(const q of [-.44,.44])B(q,.02,0,.08,.05,.4,dark);b.link([.4,.8,-.1],[.44,1.75,-.22],.022,wood);B(.4,.9,-.1,.2,.26,.02,steel,rot(0,.2))}],
   trolley:[.62,.32,()=>{B(0,.26,0,1.15,.05,.58,steel);for(const u of [-.45,.45])for(const v of [-.2,.2])C(u,.1,v,.09,.05,dark,rot(0,H),'tube');for(const v of [-.25,.25])b.link([.56,.26,v],[.66,1.02,v],.022,steel);b.link([.66,1.02,-.25],[.66,1.02,.25],.022,steel);if(late)M('slab1',-.1,.32,0,.5,.06,.4,cloth);else{B(-.25,.48,0,.5,.38,.44,wood);B(.25,.41,.02,.32,.24,.38,green);C(.25,.6,.02,.07,.14,yellow,undefined,'tube')}}],
   ladder:[.62,.17,()=>{for(const y of [0,.36])b.link([-.62+y*.3,.04,.06+y*.1],[.55,2.3-y,-.13],.045,wood);for(let i=0;i<8;i++){const t=.08+i*.12;b.link([-.62+1.17*t,.04+2.2*t,.06-.18*t],[-.5+1.05*t,.4+1.55*t,.09-.2*t],.028,wood)}}],
   sheets:[.6,.16,()=>{for(let i=0;i<4;i++)B(i*.04-.05,.52+.02*i,-.1+i*.055,1.05-i*.09,1.02-i*.05,.022,[green,steel,yellow,wood][i],rot(0,-.1))}],
   coils:[.5,.3,()=>{for(let i=0;i<3;i++)M('ring',-.12+i*.1,.09+i*.1,0,.52-i*.05,.16,.52-i*.05,[dark,red,dark][i]);C(.36,.15,.05,.1,.3,steel,undefined,'tube')}],
   cylinders:[.42,.2,()=>{B(0,.05,0,.8,.08,.36,dark);[[-.25,s(0x3a6fa0,mk,.4,.2,.4)],[0,s(late?0x8a8a80:0xdadcd6,mk,.4,.2,.4)],[.25,red]].forEach(([u,m])=>{C(u,.74,0,.11,1.3,m,undefined,'tube');M('globe',u,1.39,0,.22,.18,.22,m);C(u,1.5,0,.035,.12,steel)});b.link([-.38,1,.13],[.38,1,.13],.014,steel)}],
   locker:[.5,.24,()=>{for(const u of [-.25,.25]){B(u,.98,0,.48,1.86,.42,green);B(u,.98,.214,.43,1.76,.012,tint(green,1.12),late&&u>0?rot(.5):rot());for(let i=0;i<4;i++)B(u,1.66+i*.045,.224,.24,.012,.006,dark);B(u+.15,1,.226,.02,.1,.014,steel)}B(0,1.99,0,.5,.14,.3,wood)}],
   bucket:[.3,.22,()=>{C(-.1,.15,0,.14,.28,steel,undefined,'tube');C(-.1,.27,0,.12,.01,s(0x4d5350,3,.1,.05));b.link([.1,.03,.06],[.16,1.45,-.16],.018,wood);M('pillow',.1,.05,.08,.26,.08,.16,cloth);if(!late)B(.2,.012,.12,.1,.02,.2,yellow)}]}
  const names=Object.keys(kit);let last=''
  for(let u=-len/2+2.2+own()*3;u<len/2-2;u+=4+own()*7){
   let name=names[Math.floor(own()*names.length)];if(name===last)name=names[(names.indexOf(name)+3)%names.length]
   const [p,q,draw]=kit[name],side=own()<.5?-1:1;if(wide-2*q<2.2)continue
   const off=side*(wide/2-q-.2),X=long?c.x+u:c.x+off,Z=long?c.z+off:c.z+u,hx=long?p:q,hz=long?q:p
   if(doors.some(e=>Math.abs(e.x-X)<hx+1.05&&Math.abs(e.z-Z)<hz+1.05)||Math.abs(start.x-X)<hx+1.2&&Math.abs(start.z-Z)<hz+1.2||obstacles.some(o=>X-hx-.4<o[2]&&X+hx+.4>o[0]&&Z-hz-.4<o[3]&&Z+hz+.4>o[1]))continue
   last=name;obstacles.push([X-hx,Z-hz,X+hx,Z+hz]);b.group(X,0,Z,rot(long?(side<0?0:PI):(side<0?H:-H)),draw)
  }
 }
 function pillars(c,Y,k){
  const {l,r,t,b:bot,w,d,x,z}=c,nx=Math.max(1,Math.round(w/6.4)-1),nz=Math.max(1,Math.round(d/6.4)-1),start=visit(index,c.idx),own=rng(311+index*41+c.idx*7),late=era===2
  const doors=f.openings.filter(e=>e.u===c.idx||e.v===c.idx),mine=obstacles.filter(o=>o[2]>l-.3&&o[0]<r+.3&&o[3]>t-.3&&o[1]<bot+.3)
  const body=s(late?0xa39c8b:0xc9c8bd,late?7:3,.7,.02,.3),dado=s(late?0x5c6d64:0x5f8a80,late?7:3,.55,.03,.3),guard=[s(late?0x8d7430:0xd0a52c,3,.5,.1,1),s(0x1c1d1d,3,.6,.1,1)],{steel,zinc,dark,red,blue,green,white,wrap}=fit.colours,lengthways=w>=d
  const xs=Array.from({length:nx},(_,i)=>l+w*(i+1)/(nx+1)),zs=Array.from({length:nz},(_,i)=>t+d*(i+1)/(nz+1)),put=[]
  for(const X of xs)for(const Z of zs){
   if([[x,z],[start.x,start.z]].some(([u,v])=>Math.abs(X-u)<1.5&&Math.abs(Z-v)<1.5)||doors.some(o=>Math.abs(o.x-X)<1.7&&Math.abs(o.z-Z)<1.7)||mine.some(o=>X+1<o[0]?false:X-1>o[2]?false:Z+1<o[1]?false:!(Z-1>o[3])))continue
   put.push([X,Z]);obstacles.push([X-.28,Z-.28,X+.28,Z+.28])
   b.group(X,0,Z,rot(),()=>{
    B(0,(Y+1.5)/2,0,.5,Y-1.5,.5,body);B(0,.75,0,.51,1.5,.51,dado);B(0,1.51,0,.52,.03,.52,dark);B(0,Y-.22,0,.86,.44,.86,body);B(0,.06,0,.56,.12,.56,dark)
    for(const a of [-1,1])for(const e of [-1,1])for(let i=0;i<8;i++)B(a*.256,.2+i*.15,e*.256,.05,.15,.05,guard[i%2])
    const face=Math.floor(own()*4);b.group(0,0,0,rot(face*H),()=>{
     C(.16,Y/2+.6,.27,.017,Y-1.2,zinc);B(.16,1.35,.29,.13,.2,.08,white);B(.16,1.36,.335,.04,.07,.015,dark)
     if(own()<.5){C(-.1,.95,.36,.075,.46,red,undefined,'tube');C(-.1,1.22,.36,.03,.08,dark);B(-.1,1.05,.275,.05,.3,.03,steel)}else{C(-.1,Y/2,.32,.05,Y,own()<.5?blue:green,undefined,'pipe');for(let y=1;y<Y;y+=1.4)B(-.1,y,.29,.15,.05,.09,dark);fit.valve(-.1,1.15,.32,.05)}
     S(0,2.05,.262,.34,.26,own()<.5?17:19,undefined,.25)})
   })
  }
  // Bridges at two heights: trays above, pipes in brackets below them.
  const lines_=lengthways?zs:xs,from=lengthways?l:t,to=lengthways?r:bot,run=(at,y,rad,m)=>L(lengthways?[from+.1,y,at]:[at,y,from+.1],lengthways?[to-.1,y,at]:[at,y,to-.1],rad,m)
  lines_.forEach((v,n)=>{
   if(!put.some(p=>(lengthways?p[1]:p[0])===v))return
   const y=Math.min(Y-.95,3.6);if(y<2.25)return
   ;[[.09,wrap],[.06,blue],[.075,green],[.045,red],[.06,wrap]].slice(0,Y>4?5:3).forEach(([rad,m],i)=>run(v+(i<2?-.42-i*.24:.2+i*.13+.1),y+(i%2)*.02,rad,m))
   for(let u=from+1.1;u<to-.6;u+=2.1){const at=(a,h,e)=>lengthways?[u+a,h,v+e]:[v+e,h,u+a];L(at(0,y-.13,-.85),at(0,y-.13,.85),.05,dark);for(const e of [-.82,.82])L(at(0,y-.13,e),at(0,Y,e),.016,steel);L(at(0,y+.36,-.5),at(0,y+.36,.5),.03,dark)}
   for(const e of [-.45,.45])run(v+e,y+.4,.018,zinc);for(let i=0;i<7;i++)run(v-.34+i*.11,y+.42+(i%2)*.02,.02,i%3===0?blue:dark)
   for(let i=0;i<Math.floor((to-from)/7);i++){const u=from+2+own()*(to-from-4),q=lengthways?[u,v]:[v,u];if(i%2)M('drum',q[0]+.35,y,q[1],.22,.3,.22,dark);else S(lengthways?q[0]:q[0],y-.32,q[1]+.02,.9,.2,own()<.5?11:19,undefined,.25)}
   // Drain with a grating half way to the next row.
   const g=v+(lengthways?d/(nz+1):w/(nx+1))/2;if(g<(lengthways?bot:r)-1.2){const long=to-from-3;B(lengthways?x:g,.012,lengthways?z*0+g:z,lengthways?long:.34,.02,lengthways?.34:long,dark);for(let u=from+1.6;u<to-1.5;u+=.12)B(lengthways?u:g,.024,lengthways?g:u,lengthways?.03:.3,.016,lengthways?.3:.03,steel);for(const e of [-.18,.18])B(lengthways?x:g+e,.024,lengthways?g+e:z,lengthways?long:.03,.02,lengthways?.03:long,zinc)}
  })
  // Oil under the machines, wet patches, worn paint of the walkways.
  for(let i=0;i<w*d/28;i++)M('spill'+i%3,l+1.2+own()*(w-2.4),.008+own()*.003,t+1.2+own()*(d-2.4),.3+own()**2*1.3,1,.3+own()**2*1.1,s([0x4d4a43,0x5a564e,0x3b3a37][i%3],3,.32,.03,1),rot(own()*6))
 }
 b.sets=shell
 if(f.h===35.5)b.hallDoor(-18.21,-3.55,-H,12)
 const barriers={walls,obstacles,lamps,seats,openings:f.openings}
 return {batch:b,barriers}
}

const transparentDoor=(e,angle)=>e.free||Math.abs(angle||0)>=.004
/** Rooms that can be seen from room `index`: through free passages and doors that are at least ajar. */
export function roomsInView(f,index,open){
 const seen=new Set([index]),todo=[index]
 for(const at of todo)f.openings.forEach((e,i)=>{
  if(!transparentDoor(e,open[i]))return
  const next=e.u===at?e.v:e.v===at?e.u:null
  if(next!=null&&!seen.has(next)){seen.add(next);todo.push(next)}
 })
 return seen
}
/** Openings are bidirectional. Every room in a connected group shares the
 * same read-only visibility set until a door crosses the visibility threshold. */
export function createRoomVisibility(){
 let floor,seen,states
 return (f,index,open)=>{
  if(floor!==f){
   floor=f
   states=new Uint8Array(f.openings.length)
   seen=null
  }
  for(let i=0;i<states.length;i++){
   const state=transparentDoor(f.openings[i],open[i])?1:0
   if(states[i]!==state){states[i]=state;seen=null}
  }
  if(!seen?.has(index))seen=roomsInView(f,index,open)
  return seen
 }
}
// Only index a floor after its first walk or landing. Door positions are
// shared across eras, but their opening fractions must stay live.
const floorCells=new WeakMap(),doorCells=new WeakMap(),cellSize=4,reach=2.4
function floorLookup(data){
 let lookup=floorCells.get(data)
 if(!lookup){
   const boxes=[]
   for(const [x,z,u,v] of data.walls){
     boxes.push({wall:true,l:Math.min(x,u)-.31,t:Math.min(z,v)-.31,r:Math.max(x,u)+.31,b:Math.max(z,v)+.31})
   }
   for(const [l,t,r,b,low] of data.obstacles)boxes.push({low,l:l-.19,t:t-.19,r:r+.19,b:b+.19})
   lookup=outlineLookup(boxes,0,cellSize)
   floorCells.set(data,lookup)
 }
 return lookup
}
function doorLookup(openings){
 let lookup=doorCells.get(openings)
 if(!lookup){
   const doors=[]
   for(const [i,{x,z,free}] of openings.entries()){
     if(!free)doors.push({i,l:x,t:z,r:x,b:z})
   }
   lookup=outlineLookup(doors,reach,cellSize)
   doorCells.set(openings,lookup)
 }
 return lookup
}
export function blockWall(data,x,z,open,hop=0){
 for(const q of floorLookup(data)(x,z)){
   if(q.wall){
     if(x>=q.l&&x<=q.r&&z>=q.t&&z<=q.b)return true
   }else if(!(q.low&&hop>=.35)&&x>q.l&&x<q.r&&z>q.t&&z<q.b)return true
 }
 for(const {i} of doorLookup(data.openings)(x,z)){
   if(Math.abs(open[i]||0)>.84)continue
   const e=data.openings[i]
   if(Math.abs(x-e.x)<(e.a?.22:.94)&&Math.abs(z-e.z)<(e.a?.94:.22))return true
 }
 return false
}
export function passage(data,p){
 let index=-1,best=reach
 for(const {i} of doorLookup(data.openings)(p.x,p.z)){
   const e=data.openings[i],d=Math.hypot(p.x-e.x,p.z-e.z)
   if(d<best){index=i;best=d}
 }
 return index
}
