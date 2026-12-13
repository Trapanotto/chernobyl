// Instanced period furnishings. Placement stays deterministic across epochs.
import {surface as s,lit,tint} from './geometry.js'
import {sin,cos,PI,rot,rng,add,transform} from './math.js'
const H=PI/2
const wood=s(0x693d27,27,.43,.18,.284),oak=s(0xb18353,27,.41,.19,.446)
const paper=s(0xe7e2cd,3,.719,.056,.58),ink=s(0x292a26,2,.54,.33,.4)
const iron=s(0x858981,2,.355,.61,.56),brass=s(0xcb965e,2,.351,.66,.42)
const red=s(0x9c382a,28,.79,.08,.42),blue=s(0x3b7476,9,.48,.41,.34)
const stone=s(0x959088,0,.74,.07,.3),cream=s(0xd6ceae,3,.481,.126,.44),white=s(0xe4e4d6,3,.251,.27,.31)
const textile=s(0xb59f80,28,.83,.051,.78),velvet=s(0x711e21,28,.83,.06,.71)
const fabric=[0x8d5434,0x53655d,0x7c3f2c,0x836e47,0x496974,0x946a42,0x954940].map(c=>s(c,28,.78,.04,.33))
export function furnish(ctx,c,kind){
 const {B,S,C,b,h,m,f,late,obstacles,lamp}=ctx
 const padded=(...args)=>b.shape('pillow',...args)
 const {w,d,x,z,l,r,t,b:end}=c
 const rnd=rng(m.b.id+c.i*131+f*1131),choice=arr=>arr[Math.floor(rnd()*arr.length)]
 const sofa=choice(fabric),linen=choice([textile,paper,cream]),timber=choice([wood,oak])
 const sign={clinic:111,locker:124,cafe:114,post:118,station:122,foyer:116,shop:121,reading:123,class:125,hotel:120}
 const legs=(x,y,z,w,d,mat=wood)=>{for(let i of [-1,1])for(let j of [-1,1])B(x+i*(w/2-.055),y*.5,z+j*(d/2-.05),.051,y,.057,mat)}
 function chair(x,z,a=0,color=timber){
  b.group(x,0,z,rot(a),()=>{
   legs(0,.432,0,.413,.41,ink)
   B(0,.45,0,.437,.069,.441,color)
   for(let i of [-1,1])B(i*.167,.658,-.192,.035,.457,.037,ink)
   B(0,.818,-.206,.416,.186,.042,color,rot(0,-.13))
  })
 }
 function cup(x,y,z){
   C(x,y+.061,z,.054,.122,white)
   C(x,y+.124,z,.048,.003,wood)
   b.shape('ring',x+.046,y+.066,z,.085,.018,.085,cream,rot(0,H))
 }
 function desk(){
   legs(0,.736,.49,1.38,.66)
   B(0,.752,.49,1.456,.063,.73,timber)
   B(-.421,.452,.49,.443,.54,.604,wood)
   for(let i=0;i<3;i++){
    B(-.42,.273+i*.178,.802,.418,.164,.031,timber)
    B(-.42,.29+i*.178,.835,.137,.025,.037,brass)
   }
   B(.12,.789,.596,.402,.011,.26,paper,rot(.16))
   B(.161,.798,.576,.175,.009,.011,ink,rot(-.66))
   C(-.561,.807,.32,.104,.05,iron);C(-.561,.988,.32,.014,.352,iron)
   C(-.561,1.182,.32,.146,.147,blue);C(-.561,1.103,.32,.132,.017,lamp)
   cup(.537,.783,.489)
   if(Math.min(w,d)>3.88)chair(.159,1.08,PI+.17)
 }
 function dresser(n=3){
   const W=1.32
   B(0,1.04,.383,W,2.032,.502,wood)
   for(let i=0;i<2;i++){
     B((i-.5)*.644,.367,.652,.631,.58,.045,timber)
     B((i-.5)*.132,.398,.683,.028,.116,.042,brass)
   }
   for(let i=0;i<n;i++){
     const y=.72+i*.425
     B(0,y,.757,W,.045,.249,timber)
     for(let j=0;j<11;j++){
       const h=.19+rnd()*.163
       B(-.568+j*.089,y+h/2+.024,.718,.079,h,.174,choice([red,ink,blue,wood,cream,sofa]))
       B(-.568+j*.089,y+h*.84,.808,.069,.014,.008,brass)
     }
     C(.46,y+.124,.725,.08,.203,white)
   }
 }
 function bed(){
   legs(0,.343,.611,1.88,.866,iron)
   B(0,.355,.611,1.947,.106,.932,wood)
   B(0,.477,.611,1.907,.203,.912,paper)
   B(-.994,.585,.611,.088,.661,.952,timber)
   if(!late)padded(-.69,.638,.611,.449,.155,.71,linen,rot(0,.064,-.116))
   B(.263,.595,.611,1.343,.087,.963,sofa)
   for(let k of [-1,1])B(.267,.491,.611+k*.469,1.337,.213,.054,sofa)
   for(let i=0;i<7;i++)B(.177+i*.079,.64,.611,.031,.012,.945,linen)
   if(kind==='ward'){
    for(let j of [-1,1]){
     for(let k of [-1,1])C(j*.962,.579,.611+k*.433,.026,.92,iron)
     C(j*.962,1.044,.611,.03,.92,iron,rot(0,H))
     for(let i=-2;i<=2;i++)C(j*.962,.8,.611+i*.133,.014,.47,iron)
    }
    if(d>4&&w>4){
     C(-.829,1.239,.282,.015,1.47,iron)
     B(-.831,1.97,.281,.32,.018,.023,iron)
     C(-.689,1.813,.281,.061,.221,white)
    }
   }
 }
 function couch(){
   legs(0,.168,.571,1.964,.787)
   B(0,.221,.543,2,.196,.779,wood)
   const cover=late?textile:sofa
   for(let i of [-1,1]){
    padded(.461*i,.688,.272,.977,.679,.28,cover,rot(0,-.118))
    if(!late||i<0)padded(.45*i,.405,.633,.909,.211,.681,cover)
    else for(let j=0;j<7;j++)B(.45,.329,.396+j*.083,.817,.033,.048,wood)
    padded(.915*i,.56,.61,.159,.284,.741,cover)
    B(.91*i,.718,.61,.18,.047,.76,timber)
   }
   if(late){
     B(.413,.168,.967,.648,.026,.24,oak,rot(-.25,.63))
     for(let j=0;j<7;j++)B(j*.235-.796,1.978,.108,.022,.027,.032,ink)
     return
   }
   padded(-.543,.706,.571,.469,.439,.191,linen,rot(.11,-.319,.16))
   S(0,1.683,.131,2.152,1.109,103+c.i%3)
   padded(.622,.697,.555,.409,.381,.211,tint(sofa,1.4),rot(.085,-.273,-.22))
   for(let j=0;j<24;j++)B(j*.083-.951,1.106,.134,.017,.055,.02,linen)
 }
 function tv(){
   legs(0,.426,.474,1.26,.534)
   B(0,.48,.474,1.283,.215,.568,wood)
   B(0,.853,.474,.796,.544,.507,oak)
   B(0,.854,.743,.771,.508,.055,ink)
   const position=add(b.origin,transform(b.axes,[-.063,.851,.803]))
   ctx.receivers.push({position,normal:b.axes[2],room:c})
   B(-.063,.851,.783,.562,.426,.04,s(0x394747,30,.175,.47,.224))
   for(let j=0;j<5;j++)B(.308,.659+j*.018,.786,.102,.006,.024,iron)
   B(.31,1.035,.781,.084,.022,.013,brass)
   for(let i of [-1,1])C(.306,.845+i*.097,.782,.043,.041,brass,rot(0,H))
   for(let i of [-1,1])b.link([.1,1.12,.438],[.119+i*.28,1.523,.4],.012,iron)
 }
 function kitchen(){
   for(let j of [-1,1]){
    const u=.454*j
    B(u,.44,.447,.891,.858,.617,white)
    B(u,.466,.777,.829,.697,.046,j===1?blue:cream)
    B(u,.695,.816,.227,.033,.044,iron)
    B(u,1.919,.322,.876,.666,.369,cream)
    B(u,1.901,.514,.811,.597,.031,white)
    B(u,1.681,.55,.159,.028,.041,brass)
   }
   B(0,.89,.458,1.866,.061,.704,iron)
   for(let x of [-.665,-.271])for(let z of [.317,.641])C(x,.941,z,.132,.028,ink)
   C(-.662,1.047,.318,.107,.193,red);C(-.662,1.159,.318,.118,.033,iron)
   B(.459,.931,.493,.601,.017,.392,ink)
   C(.459,1.061,.237,.017,.272,iron)
   C(.459,1.196,.321,.017,.203,iron,rot(0,H))
   cup(.804,.925,.566)
 }
 function school(){
   B(0,1.633,.149,2.4,1.267,.113,wood)
   S(0,1.633,.213,2.327,1.191,106)
   B(0,1.018,.25,2.441,.051,.195,oak)
 }
 function basin(){
   B(0,.401,.383,.312,.731,.314,white)
   B(0,.794,.397,.588,.159,.461,white)
   B(0,.878,.426,.444,.007,.32,stone)
   C(0,.979,.219,.027,.217,iron)
   B(0,1.471,.136,.56,.707,.053,iron)
   B(0,1.471,.172,.513,.664,.038,s(0x809297,2,.167,.69,.4))
 }
 function shelves(){
   for(let j of [-1,1])B(j*.65,1,.392,.049,2.01,.479,iron)
   for(let i=0;i<5;i++){
    B(0,.129+i*.423,.392,1.339,.056,.496,iron)
    const n=kind==='shop'||kind==='post'?7:3
    for(let j=0;j<n;j++){
     const W=1.23/n
     B((j-(n-1)/2)*W,.295+i*.423,.413,W*.919,.245,.324,n===3?oak:choice([blue,cream,red,iron]))
     B((j-(n-1)/2)*W,.3+i*.423,.577,W*.77,.076,.013,paper)
    }
   }
 }
 function locker(){
   for(let j of [-1,0,1]){
    B(j*.396,.932,.39,.386,1.864,.487,blue)
    for(let i=0;i<4;i++)B(j*.396,1.524+i*.052,.639,.239,.021,.019,ink)
    B(j*.396+.112,.99,.66,.037,.201,.049,iron)
   }
 }
 function reception(){
   B(0,.5,.531,2.454,.961,.626,wood);B(0,1.037,.54,2.56,.109,.767,oak)
   for(let i=-10;i<=10;i++)B(i*.11,.536,.868,.045,.862,.054,timber)
   S(0,1.918,.18,2.385,.438,m.b.kind==='hotel'?120:sign[kind]||120,undefined,late?.01:.26)
   S(0,1.492,.144,1.164,.462,109)
   for(let k of [-1,1])C(k*.898,1.129,.687,.069,.086,brass)
   B(.497,1.142,.617,.34,.102,.266,ink)
   B(.497,1.233,.617,.394,.083,.113,ink,rot(.16))
 }
 function picture(){
   B(0,1.62,.132,1.029,.698,.067,wood)
   S(0,1.62,.169,.956,.621,110)
 }
 function bench(){
   for(let j of [-1,1])B(j*.61,.211,.513,.077,.455,.446,iron)
   for(let j=0;j<4;j++)B(0,.46,.313+j*.134,1.723,.072,.117,oak)
   B(0,.72,.312,1.737,.406,.09,timber)
 }
 if(kind==='foyer'&&m.b.id===357266685){
    const row=t+2.41
    obstacles.push([x-3.44,t+.12,x+3.44,row+.54])
    b.group(x,0,row,rot(),()=>{
     B(0,.57,0,6.68,1.113,.693,wood)
     B(0,1.146,0,6.872,.082,.92,oak)
     B(0,.127,.381,6.755,.187,.104,brass)
     for(let j=-37;j<=37;j++)B(j*.089,.627,.362,.056,.813,.062,oak)
     S(0,.653,.41,2.8,.426,120,undefined,late?.01:.367)
     for(const j of [-1,1]){
      B(2.71*j,1.267,0,.42,.144,.302,ink)
      B(2.71*j,1.371,0,.474,.081,.116,ink,rot(.122))
      B(1.723*j,1.212,.066,.586,.052,.354,paper,rot(.26*j))
      B(1.682*j,1.249,.111,.253,.012,.021,brass,rot(-.55))
      C(1.151*j,1.221,-.131,.12,.074,brass)
      C(1.151*j,1.47,-.131,.022,.496,brass)
      C(1.151*j,1.69,-.131,.216,.226,lamp)
      B(j*2.23,1.42,-1.178,2.29,1.229,.28,wood)
      S(j*2.23,1.42,-1.021,2.18,1.112,109)
     }
     C(0,1.218,.117,.116,.058,ink);C(0,1.292,.117,.077,.091,brass);C(0,1.348,.117,.021,.037,brass)
     B(0,2.413,-1.08,7.11,.39,.175,wood)
     S(0,2.413,-.982,5.144,.36,120,undefined,late?0:.591)
     S(0,1.641,-1.171,.813,.813,7)
    })
    for(const k of [-1,1]){
     const u=x+k*4.54
     for(const side of [-1,1]){
      C(u,1.46,z+side*1.84,.219,2.92,stone)
      for(const y of [.131,2.729])C(u,y,z+side*1.84,.277,.231,brass)
      obstacles.push([u-.265,z+side*1.84-.265,u+.265,z+side*1.84+.265])
     }
     b.group(u,0,z,rot(-k*H),bench)
     obstacles.push([u-(k>0?.829:.049),z-.911,u+(k<0?.829:.049),z+.911])
     for(let i=0;i<4;i++){
       const v=z+i*2.31-3.5
       C(x+k*2.72,2.612,v,.023,.629,brass)
       C(x+k*2.72,2.216,v,.259,.222,lamp)
       C(x+k*2.72,2.101,v,.267,.039,brass)
     }
     for(let j=0;j<3;j++){
       const u=x+k*(1.66+.76*j)
       B(u,1.42,end-.13,.66,2.68,.1,wood)
       B(u,1.41,end-.211,.58,2.49,.07,s(0x3a5e59,9,.162,.544))
     }
    }
    S(x,.014,z,4.184,6.103,104,rot(0,-H))
    return
 }
 const layouts={
   flat:[couch,tv,dresser,desk],bed:[bed,dresser,desk],bath:[basin],kitchen:[kitchen,basin],foyer:[reception,bench,desk],
   hotel:[bed,desk,dresser,tv],class:[school,desk,dresser],nursery:[dresser,bed,school],ward:[bed,bed,basin],
   clinic:[desk,bed,locker,basin],office:[desk,dresser,desk],cafe:[reception,kitchen,bench],post:[reception,desk,shelves],
   lounge:[couch,tv,dresser],station:[reception,bench],shop:[reception,shelves],locker:[locker,bench],
   reading:[dresser,desk],music:[desk,couch,tv],gym:[bench,locker],work:[shelves,desk],store:[shelves],garden:[bench]
 }
 const sizes=new Map([[couch,[2.21,1.049]],[tv,[1.39,.843]],[dresser,[1.42,.941]],[desk,[1.586,Math.min(w,d)>3.88?1.306:.86]],[bed,[2.14,1.156]],[basin,[.692,.674]],[kitchen,[1.96,.872]],[school,[2.54,.35]],[locker,[1.29,.72]],[reception,[2.71,.956]],[bench,[1.856,.832]],[shelves,[1.47,.67]]])
 const list=layouts[kind]
 if(!list)return
 let painted=false
 const wall=m.walls.filter(q=>q.c===c&&!(q===m.gate&&f===0)).sort((a,b)=>(a.window-b.window)*50+b.len-a.len)
 let next=0
 for(const W of wall){
   const depth=W.side%2?w:d
   const positions=Math.min(6,Math.max(1,Math.floor(W.len/(kind==='foyer'?4.9:3.11))))
   for(let j=0;j<positions;j++){
    const offset=(j-(positions-1)/2)*W.len/positions
    const x=W.x+offset*cos(W.a),z=W.z-offset*sin(W.a)
    let fn=list[next]||(['shop','store','post','reading','garden'].includes(kind)?list.at(-1):picture)
    if(W.window&&![bed,desk,bench].includes(fn))continue
    let [u,v]=sizes.get(fn)||[1.14,0]
    if(W.len/positions<u+.142||depth/2<v+.324||W.window&&depth<3.1){
      if(W.window||W.len<1.23)continue
      fn=kind==='bath'?basin:picture
      if(fn===basin&&depth<2.14)continue
      ;[u,v]=sizes.get(fn)||[1.14,0]
    }
    const X=x+sin(W.a)*v*.5,Z=z+cos(W.a)*v*.5,dx=W.side%2?v*.5:u*.5,dz=W.side%2?u*.5:v*.5
    if(fn===picture){
      if(painted||kind==='bath'||kind==='kitchen'||kind==='store'||kind==='work')continue
      painted=true
    }
    if(v){
      const candidate=[X-dx,Z-dz,X+dx,Z+dz]
      if(obstacles.some(([a,g,h,i])=>a<X+dx+.168&&h>X-dx-.168&&g<Z+dz+.168&&i>Z-dz-.168))continue
      if(m.doors.some(e=>(e.u===c.i||e.v===c.i)&&Math.abs(e.x-X)<dx+(e.a?.374:.706)&&Math.abs(e.z-Z)<dz+(e.a?.706:.374)))continue
      // Reserve the approaches from the jambs to the room's centre line.
      if(m.doors.some(e=>{
       if(e.u!==c.i&&e.v!==c.i)return false
       const aimX=e.a?c.x:e.x,aimZ=e.a?e.z:c.z
       return Math.abs(X-(aimX+e.x)/2)<dx+.349+Math.abs(aimX-e.x)/2&&
        Math.abs(Z-(aimZ+e.z)/2)<dz+.349+Math.abs(aimZ-e.z)/2
      }))continue
      if(!f&&m.gate.c===c&&Math.abs(X-m.gate.x)<dx+.82&&Math.abs(Z-m.gate.z)<dz+.82)continue
      if(m.stairs?.room===c&&Math.abs(X-m.stairs.x)<dx+4.09&&Math.abs(Z-m.stairs.z)<dz+1.88)continue
      obstacles.push(candidate)
    }
    b.group(x,0,z,rot(W.a),fn)
    if(fn===list[next])next++
   }
 }
 if(kind==='gym'&&w>8&&d>6){
   B(x,.011,z,.088,.022,d-.343,paper)
   b.shape('rim',x,.018,z,4,.021,4,paper)
   for(const a of [-1,1]){
     B(x+a*(w/2-.424),2.17,z,.106,1.05,1.72,paper)
     b.shape('ring',x+a*(w/2-.788),1.939,z,.577,.045,.577,red)
   }
 }
 if(['flat','bed','hotel'].includes(kind)&&w>2.4&&d>2.52){
    if(!late)S(x,.009,z,Math.min(w*.49,2.147),Math.min(d*.61,1.62),103+(1+f%2+c.i)%3,rot(0,-H))
    for(const w of wall)if(w.window&&w.len>2){
      b.group(w.x,0,w.z,rot(w.a),()=>{
       if(late){
          b.group(-.295,.968,.173,rot(.51,0,H),()=>{
            C(0,0,0,.077,.117,wood);C(0,.059,0,.089,.022,oak)
          })
          return
       }
       if(kind==='flat'){
         const spines=[red,blue,oak]
         for(let j=0;j<3;j++){
           b.group(-.32,.915+j*.046,.159,rot(.1-j*.145),()=>{
             B(0,.016,0,.249,.036,.155,paper)
             for(const side of [-1,1])B(0,.016+side*.019,0,.258,.006,.161,spines[j])
             B(0,.016,.079,.257,.044,.009,spines[j])
             B(.04,.016,.085,.116,.007,.003,brass)
           })
         }
       }
       C(.265,.967,.16,.086,.131,wood)
       C(.265,1.046,.16,.102,.039,oak)
       for(let i=0;i<5;i++)S(.265,1.169,.16,.434,.426,28+i%4,rot(i*1.52))
      })
      break
    }
 }
 const rows=['class','cafe','station','shop','nursery','reading','garden','post','work','store'].includes(kind)
 if(!rows||d<5.6||w<5.7)return
 const nx=Math.min(10,Math.floor((w-2.91)/2.16)),nz=Math.min(12,Math.floor((d-2.71)/1.97))
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const u=l+1.46+(w-2.92)*(i+.5)/nx,v=t+1.36+(d-2.72)*(j+.5)/nz
   if(Math.abs(u-x)<1.17||Math.abs(v-z)<1.03)continue
   if(m.stairs?.room===c&&Math.abs(u-x)<4.3&&Math.abs(v-z)<2.517)continue
   obstacles.push([u-.667,v-.684,u+.667,v+.687])
   b.group(u,0,v,rot(),()=>{
    if(kind==='station'){b.group(0,0,-.49,rot(),bench);return}
    if(['work','store','shop','garden'].includes(kind)){
      if(kind==='work'){
       C(0,.57,0,.498,1.137,blue)
       for(let a of [.143,.989])C(0,a,0,.52,.073,iron)
      }else if(kind==='garden'){
       B(0,.756,0,1.419,.133,1.166,wood);legs(0,.707,0,1.303,1.066)
       S(0,1.154,0,1.282,.781,29)
      }else b.group(0,0,-.447,rot(),shelves)
      return
    }
    const canteen=kind==='cafe'
    legs(0,.717,0,1.199,.576,iron)
    B(0,.744,0,1.332,.084,.633,canteen?white:oak)
    for(let i of [-1,1]){
      chair(i*.344,.491,PI+(late?.45*i:0))
      if(canteen){chair(i*.344,-.501);cup(i*.37,.79,.047)}
      else B(i*.34,.796,.056,.32,.012,.23,paper,rot(rnd()*.42))
    }
   })
 }
}


export function auditorium({B,b,S,C,late,m,f,h,obstacles},c,Y,base){
 const {x,z,w,d,l,t,r,b:end}=c
 const stage=t+4.11,width=w*.69
 const screen=m.b.kind==='cinema'&&m.b.id===84141486
 const count=screen?16:20,rows=screen?13:20
 if(!f)obstacles.push([x-width*.5,t+1.88,x+width*.5,stage])
 b.group(x,base,0,rot(),()=>{
   B(0,.366,stage-1.109,width,.732,2.27,oak)
   B(0,4.64,stage-2.178,width,8,.185,ink)
   B(0,4.619,stage-2.012,width*.69,6.59,.154,screen?paper:velvet)
   if(!screen){
    S(0,5.325,stage-1.613,10,2.158,92,undefined,.38)
    for(let j=-22;j<=22;j++)B(j*.392,3.91,stage-1.86,.266,6.611,.222,tint(velvet,j%2?1:.66))
   }
   for(const k of [-1,1]){
     for(let i=0;i<21;i++)C(k*(width*.36+i*.164),4.49,stage-1.064+.133*cos(i*1.84),.173,7.44,late?stone:velvet)
     for(let j=0;j<5;j++)B(k*(width/2+.961),.08+j*.146,stage-j*.291,1.54,.171,.318,wood)
   }
   B(0,8.175,stage-.741,width,.724,.407,late?stone:velvet)
   for(let j=0;j<7;j++){
     B(0,Y-.517,t+2+j*(d-4)/6,w-.238,.762,.297,wood)
     for(let k=-3;k<=3;k++)C(k*w*.116,Y-.948,t+2+j*(d-4)/6,.211,.172,lit(0xffd598,late?0:2.78))
   }
   for(let i=0;i<rows;i++){
     const v=stage+1.86+i*(d-8.76)/(rows-1)
     for(const k of [-1,1]){
      const start=1.25,step=Math.min(.689,(width/2-1.75)/count)
      const left=x+k*start,right=x+k*(start+step*count)
      if(!f)obstacles.push([Math.min(left,right),v-.297,Math.max(left,right),v+.299])
      for(let j=0;j<count;j++){
        const u=k*(start+step*(j+.5)),chair=late?wood:velvet
        B(u,.244,v,.081,.472,.149,ink)
        B(u,.469,v,step-.05,.118,.446,chair)
        B(u,.71,v+.175,step-.049,.538,.127,chair,rot(0,.108))
        B(u-k*step*.471,.612,v,.056,.083,.464,oak)
      }
     }
   }
 })
}
export function bathhouse({B,b,S,C,L,f,h,late,obstacles},c,Y,base){
 const {x,z,w,d,l,t,r,b:end}=c
 const half=12.5,side=6.25
 const tiles=s(0xb8cecc,17,.43,.06,.34),seam=s(0x1f5366,17,.37,.15,.31)
 if(!f)obstacles.push([x-half,z-side,x+half,z+side],[x+half,z-1.72,x+half+2.14,z+1.72])
 b.group(x,base,z,rot(),()=>{
   for(let k of [-1,1]){
     B(0,-.118,k*(side+d/2)*.5,w,.236,d/2-side,tiles)
     B(k*(half+w/2)*.5,-.118,0,w/2-half,.236,side*2,tiles)
     B(k*half,-1.28,0,.131,2.56,side*2,tiles)
     B(0,-1.28,k*side,half*2,2.56,.144,tiles)
     B(0,.029,k*side,half*2,.084,.21,white)
     B(0,.025,k*(side+.222),half*2,.037,.221,seam)
     B(k*half,.037,0,.158,.083,side*2,white)
     for(let i=-3;i<=3;i++){
       B(i*4.6,Y/2,k*(d/2-.38),.429,Y,.514,white)
       B(i*4.6,Y-.81,0,.349,1.41,d-.557,cream)
       for(let j=0;j<4;j++)L([i*4.6,Y-1.5,j*d/4-d/2],[i*4.6,Y-.257,(j+1)*d/4-d/2],.143,iron)
     }
   }
   B(0,-2.624,0,half*2,.173,side*2,tiles)
   for(let i=-2;i<=2;i++){
     const v=i*2.5
     B(0,-2.522,v,24.65,.033,.259,seam)
     B(-12.94,.31,v,.423,.62,.422,white)
     B(-12.94,.659,v,.739,.101,.753,seam)
     S(-13.158,.339,v,.364,.351,67+i,rot(-H))
     for(const k of [-1,1]){
       B(k*11.19,-2.513,v,.22,.027,1.64,seam)
       B(k*12.41,-1.41,v,.035,2.13,.27,seam)
     }
   }
   if(!late){
    B(0,-.227,0,24.88,.082,12.4,s(0x1f8b99,15,.142,.427,.28))
    for(let i=-2;i<=1;i++)for(let j=0;j<78;j++)C(-12.32+j*.32,-.159,i*2.5+1.25,.069,.312,j%6<3?white:blue,rot(0,0,H),'pipe')
   }else{
    const rnd=rng(807)
    for(let j=0;j<270;j++)B(rnd()*24-12,-2.483,rnd()*12-6,.294*rnd()+.036,.055,.392*rnd()+.061,j%4?stone:wood,rot(rnd()*3.1))
   }
   B(13.255,2.451,0,.696,4.901,1.74,white)
   for(let i=0;i<2;i++){
    const y=3+i*1.99
    B(12.664,y,0,3.52,.174,1.792,white)
    B(10.365,y+.095,0,2.72,.093,.638,seam)
    for(let k of [-1,1]){
     for(let j=0;j<4;j++)C(12+j*.77,y+.519,k*.809,.034,1,iron)
     B(13.159,y+1,k*.809,2.49,.062,.063,iron)
    }
   }
   for(let i=0;i<17;i++)B(14.2,.18+i*.292,0,.365,.072,.91,iron)
   for(let j of [-1,1])C(14.24,2.72,j*.456,.05,5.42,iron)
   S(w/2-.149,6.73,0,1.68,1.68,7,rot(-H),.154)
   for(let j of [-1,1])for(let i=0;i<8;i++)B(-3.28+i*.816,.181,j*(side+2.1),.807,.34,.434,wood)
 })
}
