import {Batch,surface as s,lit,tint} from './geometry.js'
import {PI,rot,rng,sin,cos} from './math.js'
import {levels,accessible} from './blueprints.js'
const H=PI/2
const steel=s(0x9c9d96,2,.345,.68,.68),black=s(0x333b3e,2,.51,.56,.72),ochre=s(0xd99431,4,.52,.35,.52)
const red=s(0xb93825,4,.48,.35,.4),blue=s(0x39697a,9,.44,.48,.52),jade=s(0x4a776e,9,.46,.4,.63),white=s(0xe1dcc6,3,.54,.13,.44)
const glass=s(0x243835,9,.19,.5,.62),base=s(0x85827b,0,.76,.08,.23)
const board=s(0x645449,4,.75,.24,.38)
function plate(b,id,x,y,z){
 if(!id)return
 b.box(x,y,z,1.19,.47,.052,black)
 for(const [i,c] of [...id].entries())b.sign(x+(i-(id.length-1)/2)*.151,y,z+.03,.193,.288,c==='/'?74:64+Number(c),undefined,.3)
}
export function leaves(f,values,era){
 const b=new Batch(),B=b.box.bind(b)
 f.openings.forEach(({x,z,a,free},i)=>{
  if(free)return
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
 const f=levels[index],rnd=rng(1912+index),b=new Batch(),B=b.box.bind(b),C=b.cyl.bind(b),L=b.link.bind(b),S=b.sign.bind(b)
 const metal=era===2?s(0xdad6c5,22,.355,.68,.37):steel
 let Y=f.ceiling
 const lamps=[],obstacles=[],walls=[]
 const plaster=s(era===2?0xa69e8b:0xd4d3c6,era===2?7:3,.71,.09,.26)
 const skirting=s([0x4e7776,0x74837b,0x456577,0x658789][index%4],era===2?7:3,.68,.08,.26)
 const light=lit([0xf7f4db,0xff7852,0xbcdce5][era],[2.83,.95,.39][era])
 const indicator=lit(era===1?0xff5c1e:0x7acf87,era===2?.02:2.1)
 function cabinet(k){
   const paint=k==='k'?metal:jade
   B(0,1.02,.38,1.03,2.04,.66,black)
   B(0,1.06,.714,.966,1.91,.064,paint)
   for(let j=0;j<3;j++){
    S(0,1.65-j*.5,.752,.84,.39,k==='k'?8:25+j)
    B(.397,1.66-j*.5,.774,.034,.096,.046,indicator)
   }
   B(-.4,1.02,.78,.058,.219,.073,metal)
   B(0,.18,.764,.73,.033,.04,ochre)
 }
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
  if('eiko'.includes(k))cabinet(k)
  else if(k==='p'||k==='m')b.group(0,0,.72,rot(),()=>pump(.49))
  else if('cvf'.includes(k)){
   if(k==='v'){
     B(0,1.12,.57,1.75,1.82,.92,metal);C(0,1.12,1.05,.779,.088,black,rot(0,H))
     for(let i=0;i<7;i++)b.group(0,1.12,1.133,rot(0,0,PI*2*i/7),()=>B(.375,.08,0,.64,.206,.04,blue,rot(.08,0,.3)))
     C(0,1.12,1.19,.188,.18,metal,rot(0,H))
     for(let j=-3;j<=3;j++)B(j*.192,1.12,1.31,.015,1.46,.019,black)
   }else{
     C(0,1.22,.76,.523,1.95,k==='f'?jade:white)
     for(const [i,y] of [.26,.47,1.82,2.14].entries())C(0,y,.76,.563,.081,i===2?red:metal)
     C(0,2.36,.76,.122,.38,metal);C(0,.16,.76,.37,.32,black)
     S(0,1.28,1.291,.35,.271,35)
     valve(.29,.777,1.406,.127)
   }
  }else if('wduz'.includes(k)){
   B(0,.93,.55,1.84,.109,.96,k==='z'?white:board)
   for(let x of [-.78,.78])for(let z of [.21,.91])B(x,.46,z,.066,.92,.066,metal)
   B(0,1.73,.136,1.64,.81,.092,jade);S(0,1.73,.192,1.58,.73,k==='d'?14:19)
   for(let i=0;i<5;i++)B(.4,1+i*.038,.62,.55,.035,.41,i%2?white:ochre,rot(i*.091))
   B(-.48,1.12,.49,.51,.3,.36,black);S(-.48,1.12,.692,.4,.23,18)
  }else if(k==='l'){
   B(0,1.12,.14,2.13,2.24,.25,black)
   for(let j of [-1,1])B(.458*j,1.066,.3,.9,2.132,.1,metal)
   B(.98,1.26,.32,.144,.37,.09,indicator);S(0,2.433,.18,.82,.32,43)
  }else if(k==='s'){
   for(let j=0;j<6;j++)B(0,.11+j*.176,1.66-j*.257,1.76,.215,.266,base)
   for(const x of [-.83,.83])L([x,1.13,1.76],[x,2.1,.27],.054,ochre)
   S(0,1.894,.112,.88,.363,42)
  }else{
   for(let j=0;j<3;j++){
     const u=(j-1)*.44
     C(u,Y*.5,.426,.139,Y,metal)
     for(let y of [.38,1.6,Y-.3])C(u,y,.426,.168,.089,j===1?ochre:blue)
     valve(u,1.15+j*.14,.825,.174)
   }
  }
 }
 for(const c of f.cells){
  if(!accessible(c))continue
  const {x,z,w,d,l,r,t,b:bot,kind:k}=c
  const primary=k==='m'&&w>25&&d>=10&&f.h===12.5
  Y=primary?16.92:f.ceiling
  const main='gtl'.includes(k),long=d>w
  const tile=main||'oeid'.includes(k)
  B(x,-.12,z,w,.24,d,tile?s(era===2?0x817d6d:0xafab93,8,.36,.12,.155):s(0x858684,23,.414,.235,.262))
  B(x,Y+.122,z,w,.244,d,plaster)
  const nx=Math.max(1,Math.round(w/5.25)),nz=Math.max(1,Math.round(d/5.25))
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const u=l+(i+.5)*w/nx,v=t+(j+.5)*d/nz
    const fixture=primary?6.68:Y
    if(primary)for(const j of [-1,1])L([u+.64*j,fixture-.087,v],[u+.64*j,Y,v],.028,black)
    B(u,fixture-.106,v,1.61,.199,.392,black)
    const alive=!era||((i*5+j*3+c.idx)%4===0)
    B(u,fixture-.218,v,1.47,.05,.29,alive?light:white)
    if(alive)lamps.push([u,fixture-.31,v])
  }
  if(main||!tile){
   b.group(x,0,z,rot(long?0:H),()=>{
    const len=Math.max(w,d),breadth=Math.min(w,d)
    for(const j of [-1,1]){
     for(let i=0;i<2;i++)C(j*(breadth*.5-.39-i*.33),Y-.337,0,.105,len,i?metal:blue,rot(0,H))
     B(j*(breadth*.5-.34),.009,0,.066,.016,len,ochre)
    }
    for(let a=-len/2+1;a<len/2;a+=3.7){
     B(0,Y-.087,a,breadth,.167,.119,base)
     for(const j of [-1,1])B(j*(breadth*.5-.54),Y-.474,a,.803,.054,.067,metal)
    }
   })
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
     if(n>2.2&&Y>3.05){
       const pipeY=Math.min(Y-.39,2.914)
       for(let i=0;i<3;i++)B(u,pipeY-i*.09,.185,n,.038,.046,i===0?ochre:black)
       for(let j=start+.41;j<end;j+=2.3)B(j,pipeY-.09,.177,.045,.32,.15,metal)
       if(n>5){
        B(u,pipeY-.12,.223,.368,.414,.197,metal)
        S(u,pipeY-.12,.335,.254,.178,2)
        if(k!=='l'&&n>9)for(const j of [-1,1])S(u+j*n*.351,2.093,.138,.81,.34,8)
       }
     }
     B(u,.088,.136,n,.176,.055,black)
     if(n>3.6&&k!=='l'&&main){
       S(u,1.957,.136,.953,.467,u>0?42:4)
       B(u,.837,.228,.392,.58,.222,red)
       S(u,.837,.347,.36,.24,53)
     }
     if(primary||main&&k!=='l'||!main&&Math.min(d,w)<3.5&&Math.max(d,w)<5)return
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
       b.group(q,0,.117,rot(),()=>equipment(k))
     }
    }
    let prev=-len/2
    for(const {u,e} of gaps){
      section(prev,u-.92);prev=u+.92
      B(u,(Y+2.2)/2,.05,1.84,Y-2.2,.099,plaster)
      B(u,2.233,.108,2.02,.091,.14,black)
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
    for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){
     if(Math.hypot(i,j)>5.21)continue
     C(x+i*1.63,Y-.46,z+j*1.63,.31,.977,metal)
     C(x+i*1.63,Y-.93,z+j*1.63,.388,.132,black)
    }
    for(let j of [-1,1])B(x+j*7,.036,z,.18,.066,19,ochre)
  }
  if(k==='b'){
   for(let j=0;j<2;j++){
    const side=j?1:-1
    B(x+side*1.58,.018,z,1.64,.03,d-.64,glass)
    for(let m=t+1;m<bot;m+=2.4)B(x+side*1.58,.063,m,1.64,.076,.099,metal)
   }
  }
  if(era===2)for(let j=0;j<w*d*.13;j++){
    B(x+(rnd()-.5)*w,.022,z+(rnd()-.5)*d,.094+rnd()*.24,.03,.21,tint(board,.58+.8*rnd()),rot(rnd()*3))
  }
 }
 if(f.h===35.5)b.hallDoor(-18.21,-3.55,-H,12)
 const barriers={walls,obstacles,lamps,openings:f.openings}
 return {batch:b,barriers}
}

export function blockWall(data,x,z,open){
 for(const [l,t,r,b] of data.walls)
  if(x>=Math.min(l,r)-.31&&x<=Math.max(l,r)+.31&&z>=Math.min(t,b)-.31&&z<=Math.max(t,b)+.31)return true
 for(const [l,t,r,b] of data.obstacles)if(x>l-.19&&x<r+.19&&z>t-.19&&z<b+.19)return true
 for(const [i,e] of data.openings.entries()){
   if(e.free||Math.abs(open[i]||0)>.84)continue
   if(Math.abs(x-e.x)<(e.a?.22:.94)&&Math.abs(z-e.z)<(e.a?.94:.22))return true
 }
 return false
}
export function passage(data,p){
 let index=-1,best=2.4
 data.openings.forEach((e,i)=>{
  const d=Math.hypot(p.x-e.x,p.z-e.z)
  if(!e.free&&d<best){index=i;best=d}
 })
 return index
}
