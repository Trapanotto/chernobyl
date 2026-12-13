import {palace,frontDoor,forecourtBlock,forecourtHeight,toPalace} from './energetik.js'
import {palaceExterior} from './palace-exterior.js'
import {hotel,hotelExterior,square,plazaBlock} from './polissya.js'
import {buildings,roads,rail,fields,paving,water,woods} from './city-data.js'
import {Batch,surface as s,lit,tint} from './geometry.js'
import {rng,sin,cos,PI,TAU,rot} from './math.js'

const H=PI/2
const steel=s(0x596165,2,.47,.56,.71),black=s(0x25282b,2,.61,.37,.71)
const cream=s(0xd8d4be,0,.69,.09,.14),concrete=s(0x95948b,0,.77,.09,.1)
const yellow=s(0xfeb52e,3,.47,.33,.32),red=s(0x9c3124,4,.62,.42,.41),blue=s(0x36819a,9,.5,.32,.32)
const asphalt=s(0x565656,6,.697,.071,.105),pavers=s(0xaba99d,21,.58,.14,.17)
const lawn=s(0x79936d,25,.92,.027,.158),lake=s(0x2c5d65,15,.146,.47,.14),wood=s(0x896143,4,.69,.24,.4)
const bounds=p=>{
 let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
 for(let i=0;i<p.length;i+=2){l=Math.min(l,p[i]);r=Math.max(r,p[i]);t=Math.min(t,p[i+1]);b=Math.max(b,p[i+1])}
 return {l,r,t,b,p}
}
export function inside({l,r,t,b,p},x,z){
 if(x<l||x>r||z<t||z>b)return false
 let on=false
 for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
  if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])on=!on
 }
 return on
}
export const blocks=buildings.map(([id,type,n,p])=>({...bounds(p),id,type,n:id===357266685?n+1:n}))
const barriers=[...blocks.filter(a=>a.type!=='roof'&&a.id!==278811217),...water.map(bounds)]
const tile=(x,z)=>Math.floor(x/64)+':'+Math.floor(z/64),bins=new Map()
for(const poly of barriers){
 for(let x=poly.l;x<=poly.r+64;x+=64)for(let z=poly.t;z<=poly.b+64;z+=64){
  const id=tile(x,z)
  if(!bins.has(id))bins.set(id,[])
  bins.get(id).push(poly)
 }
}
const coaches=[[-17.04,15.3,red],[-9.61,16.5,blue],[12.68,15.6,red],[20.11,17.1,blue]]
const local=(dx,dz,a)=>[dx*cos(a)-dz*sin(a),dx*sin(a)+dz*cos(a)]
function furniture(x,z,era){
 if(Math.hypot(x-62,z+42)<75&&forecourtBlock(x,z,era))return true
 if(x> -12&&x<183&&z> -116&&z<67&&plazaBlock(x,z))return true
 if(Math.abs(x+16)<29&&Math.abs(z+266)<31){
   const [u,v]=local(x+16.44,z+266.06,.563)
   if(Math.abs(u)<12.3&&Math.abs(v)<1.51)return true
   if(Math.abs(Math.abs(u)-5.72)<.85&&Math.abs(Math.abs(v)-3.4)<.84)return true
   if(Math.abs(u)>1.88&&Math.abs(u)<12.13&&Math.abs(Math.abs(v)-4.67)<.166)return true
 }
 if(Math.abs(x+79)<75&&Math.abs(z+498)<65){
   const [u,v]=local(x+79,z+498,.072)
   if(Math.abs(u)<59.17&&v< -37.41&&v> -47.9)return true
 }
 if(Math.abs(x-713)<44&&Math.abs(z-549)<44&&era!==2){
   const [u,v]=local(x-713.11,z-548.55,-.981)
   if(coaches.some(([i,j])=>Math.abs(i-u)<1.43&&Math.abs(j-v)<5.5))return true
 }
 if(Math.hypot(x+35.65,z+235.85)<.53)return true
 if(Math.abs(x-1461)<10&&Math.abs(z-1951)<7){
   const [u,v]=local(x-1461,z-1951,-.33)
   if(Math.abs(u)<7.72&&Math.abs(v)<.85)return true
 }
 return false
}
export function cityGround(x,z){
 if(Math.hypot(x-50,z+71)<36)return forecourtHeight(x,z)
 if(Math.abs(x+16)<24&&Math.abs(z+266)<34){
   const [u,v]=local(x+16.44,z+266.06,.563)
   if(Math.abs(u)<2&&v>1.49&&v<6.5)return Math.min(.573,.102+.256*(6.5-v))
   if(Math.abs(u)<13.5&&Math.abs(v)<4.14)return .204
   if(Math.abs(u)<19&&v> -15.5&&v<27.5)return .052
 }
 return 0
}
export function cityBlocked(player,x,z,era=0){
 if(x< -2260||x>2260||z< -2200||z>2220)return true
 if(bins.get(tile(x,z))?.some(a=>inside(a,x,z)))return true
 // A vehicle might appear around the viewer after an epoch change.
 return furniture(x,z,era)&&(!player||!furniture(player.x,player.z,era))
}
export const places=[
 ['Zentralplatz',77,-18,59,-88,.075],
 ['Riesenrad',-7,-239,-16,-266,.341],
 ['Hotel Polissja',96,-55,164,-112,.105],
 ['Kulturpalast Energetik',75,-38,35,-89,.099],
 ['Autoscooter',-44,-168,-59,-182,.041],
 ['Stadion Awanhard',-105,-504,-77,-542,.064],
 ['Schwimmbad Lasurnyj',-497,-70,-479,-83,.178],
 ['Kino Prometej',420,-247,392,-225,.143],
 ['Café und Flusshafen',605,-196,625,-217,.066],
 ['Krankenhaus Nr. 126',643,-81,685,-78,.142],
 ['Busbahnhof',686,573,723,547,.072],
 ['Werk Jupiter',-1056,330,-1016,361,.127],
 ['Wohnviertel I',458,163,500,78,.133],
 ['Wohnviertel II',79,415,23,372,.157],
 ['Wohnviertel III',-358,86,-327,39,.148],
 ['Wohnviertel IV',-764,-293,-811,-242,.177],
 ['Wohnviertel V',-162,-719,-110,-725,.168],
 ['Ortseinfahrt',1433,1969,1462,1951,.049]
].map(([name,x,z,u,v,pitch])=>{
 // Land on paving rather than inside the polygon of the destination.
 for(let d=1;cityBlocked(null,x,z)&&d<121;d++){x-=cos(d*.58)*d*.16;z-=sin(d*.58)*d*.16}
 return {name,x,z,y:0,yaw:Math.atan2(u-x,z-v),pitch,site:true,city:true}
})
export const nearestCity=p=>places.reduce((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)<Math.hypot(b.x-p.x,b.z-p.z)?a:b)
export function cityName(p){
 const a=nearestCity(p)
 return Math.hypot(p.x-a.x,p.z-a.z)<110?a.name:'Prypjat · Stadtgebiet'
}
// Triangulate simple outer rings in local, horizontal coordinates.
const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
export function triangulate(p){
 const q=[],tris=[]
 let signed=0
 for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
   q.push([p[i],p[i+1]]);signed+=p[j]*p[i+1]-p[i]*p[j+1]
 }
 if(signed<0)q.reverse()
 while(q.length>=3){
   let ear=-1
   for(let i=0;i<q.length;i++){
    const a=q[(i+q.length-1)%q.length],b=q[i],c=q[(i+1)%q.length],v=area(a,b,c)
    if(v<-.00001)continue
    if(v>.00001&&q.some(t=>t!==a&&t!==b&&t!==c&&area(a,b,t)>=-.00001&&area(b,c,t)>=-.00001&&area(c,a,t)>=-.00001))continue
    if(v>.00001)tris.push([a,b,c])
    ear=i;break
   }
   if(ear<0)break
   q.splice(ear,1)
 }
 return tris
}
export function segments(p,fn,closed=false){
 for(let i=closed?0:2,j=closed?p.length-2:0;i<p.length;j=i,i+=2){
  const dx=p[i]-p[j],dz=p[i+1]-p[j+1],len=Math.hypot(dx,dz)
  if(len>.05)fn(p[j],p[j+1],p[i],p[i+1],len,Math.atan2(-dz,dx))
 }
}
// Select an unobstructed approach to each closed outline. Mark the actual
// edge used by the game, including additional entrances on custom facades.
export const enclosed=b=>b.type!=='roof'&&b.id!==278811217
const fronts=new Map([[357266685,[152.55,-123.08,-.96756647]],[palace.id,frontDoor],[84141486,[392.61,-225.08,2.17]],[84141808,[-479.4,-82.73,-.944]],[84141949,[713.11,548.55,-.981]],[209878496,[625.6,-212.93,-.314]],[11578989,[-1016.27,361.25,4.04]],[783440881,[684.87,-77.55,-H]]])
function entrance(b){
 let score=-Infinity,door
 function consider(x,z,a,len){
  const dx=sin(a),dz=cos(a)
  for(const d of [1.86,2.91,4.21,6.61,9.8]){
   const u=x+d*dx,v=z+d*dz
   if(cityBlocked(null,u,v)||cityBlocked(null,u,v,2))continue
   const rank=Math.min(len,190)-d*14
   if(rank>score){
    score=rank
    door={x,z,a,out:{x:u,z:v,y:0,yaw:PI-a,pitch:.015,city:true,site:true}}
   }
   break
  }
 }
 if(fronts.has(b.id))consider(...fronts.get(b.id),190)
 segments(b.p,(x,z,u,v,len,a)=>{
   const X=(x+u)/2,Z=(z+v)/2
   if(inside(b,X+sin(a)*.12,Z+cos(a)*.12))a+=PI
   consider(X,Z,a,len)
 },true)
 if(door&&b.id===777482141){
   // Two overlapping outlines share a facade. Offset the second doorway.
   const dx=cos(door.a)*3.4,dz=-sin(door.a)*3.4
   door.x+=dx;door.z+=dz;door.out.x+=dx;door.out.z+=dz
 }
 if(!door){
   const x=(b.l+b.r)*.5,z=(b.t+b.b)*.5
   for(let d=1;d<200&&!door;d++)for(let j=0;j<16&&!door;j++){
     const a=j*PI/8
     consider(x+sin(a)*d,z+cos(a)*d,a,1)
   }
 }
 return door
}
for(const [key,b] of blocks.entries()){
 b.key=key
 if(enclosed(b))b.entry=entrance(b)
 if(b.id===357266685||b.id===palace.id)b.entry.out.yaw=-b.entry.a
}
export const houses=blocks.filter(enclosed)
export function nearbyHouse(p){
 let best=3.55,at
 for(const b of houses){
   const {x,z}=b.entry
   const d=Math.min(Math.hypot(x-p.x,z-p.z),Math.hypot(b.entry.out.x-p.x,b.entry.out.z-p.z)+.65)
   if(d<best){best=d;at=b}
 }
 return at
}
export function buildCity(era){
 const b=new Batch(),B=b.box.bind(b),C=b.cyl.bind(b),S=b.sign.bind(b),L=b.link.bind(b),rnd=rng(182),late=era===2
 const lamp=lit(0xf8d293,late?.02:1.4)
 const rusty=late?s(0xcc8357,22,.66,.45,.46):steel
 function plane(p,y,m){
  for(const [a,c,d] of triangulate(p)){
   b.shape('patch',a[0],y,a[1],1,1,1,m,[[c[0]-a[0],0,c[1]-a[1]],[0,1,0],[d[0]-a[0],0,d[1]-a[1]]])
  }
 }
 B(0,-.36,0,9800,.62,9800,lawn)
 for(const p of woods)plane(p,-.036,tint(lawn,.63))
 for(const p of fields)plane(p,-.014,tint(lawn,1.24))
 for(const p of water)plane(p,.041,lake)
 for(const p of paving)plane(p,.021,pavers)
 const verges=[]
 for(const [w,p] of roads)segments(p,(x,z,u,v,len,a)=>{
   const main=w>5,wide=w>3
   const mid=(x+u)/2,depth=(z+v)/2
   if(Math.abs(mid)>2300||Math.abs(depth)>2300)return
   B(mid,main?-.016:wide?-.033:-.045,depth,len+Math.min(w*.42,2.2),.104,w,main?asphalt:wide?concrete:tint(pavers,.79),rot(a))
   if(!main||len<3)return
   for(const side of [-1,1]){
    const dx=sin(a)*side,dz=cos(a)*side
    B(mid+dx*(w/2+.8),-.009,depth+dz*(w/2+.8),len,.2,1.59,pavers,rot(a))
    B(mid+dx*w/2,.04,depth+dz*w/2,len,.235,.215,concrete,rot(a))
    for(let i=7;i<len;i+=13.6)verges.push([x+cos(a)*i+dx*(w*.5+3.6),z-sin(a)*i+dz*(w*.5+3.6)])
   }
   for(let i=3;i<len;i+=8)B(x+cos(a)*i,.043,z-sin(a)*i,3.3,.009,.118,late?concrete:cream,rot(a))
   for(let i=5;i<len;i+=39){
    const X=x+cos(a)*i+sin(a)*(w/2+1.23),Z=z-sin(a)*i+cos(a)*(w/2+1.23)
    b.group(X,0,Z,rot(a),()=>{
     C(0,4.3,0,.119,8.6,steel,undefined,'pipe')
     L([0,8,0],[0,9.34,-2.7],.094,rusty)
     B(0,9.32,-2.76,.47,.192,1.24,steel)
     B(0,9.2,-2.76,.426,.081,1.138,lamp)
    })
   }
 })
 for(const p of rail)segments(p,(x,z,u,v,len,a)=>{
  if(Math.abs(x+u)>4700||Math.abs(z+v)>4800)return
  B((x+u)/2,.016,(z+v)/2,len,.137,3.3,concrete,rot(a))
  for(let j of [-.762,.762])B((x+u)/2+sin(a)*j,.136,(z+v)/2+cos(a)*j,len,.18,.117,steel,rot(a))
 })
 const banners={357266685:91,9198635:92,84141486:81,84141808:80,209878496:77,84141435:83,84141949:90,4122139:79,11578989:84,279251230:88,3864267:86,2815251:86}
 const paint=[0xd1c8b5,0xbebcb2,0xb2a79a,0xd4d0c0,0xbbaf99,0xaaa093]
 for(const {id,type,n,p,l,r,t,b:bottom} of blocks){
   if(id===hotel.id||id===palace.id)continue
   if(id===769145670||type==='grandstand')continue // custom kiosk and stadium
   const E=n*3.05+.58
   const glass=[9198635,357266685,84141486,84141808,209878496,84141949,4122139].includes(id)
   const concretePanel=s(paint[id%paint.length],glass?20:19,.681,.093,.3)
   const open=type==='roof'||id===278811217
   const low=n<2&&!glass
   const accent=[cream,concrete,red,blue][id%4]
   const roof=open?4:E
   plane(p,roof,concrete)
   if(id===278811217)for(const [a,c,d] of triangulate(p)){
     b.shape('patch',a[0],roof-.36,a[1],1,1,1,concrete,[[d[0]-a[0],0,d[1]-a[1]],[0,-1,0],[c[0]-a[0],0,c[1]-a[1]]])
   }
   let longest=0,face=null
   segments(p,(x,z,u,v,len,a)=>{
     const X=(x+u)/2,Z=(z+v)/2,R=rot(a)
     if(open){if(len>2)B(x,roof/2,z,.34,roof,.34,concrete);B(X,roof-.2,Z,len+.07,.39,.17,concrete,R);return}
     const short=len<1.85||len<8&&n>4
     B(X,E/2-.03,Z,len+.078,E+.06,.152,short||low?concrete:concretePanel,R)
     if(len>4){
       B(X,E-.19,Z,len+.11,.43,.355,cream,R)
       B(X,.33,Z,len+.081,.706,.29,steel,R)
     }
     if(len>longest){longest=len;face=[X,Z,a]}
     if(n>=4&&len>11&&!glass&&type!=='industrial'){
       const count=Math.max(1,Math.floor(len/13))
       const side=inside({l,r,t,b:bottom,p},X+.6*sin(a),Z+.6*cos(a))?-1:1
       for(let j=0;j<count;j++){
         const m=((j+.5)/count-.5)*len
         const A=X+m*cos(a)+side*sin(a)*.52,D=Z-m*sin(a)+side*cos(a)*.52
         B(A,E*.5,D,3.3,E-.44,1.166,concretePanel,R)
         for(let f=1;f<n;f++)B(A+side*sin(a)*.598,f*3.05+.587,D+side*cos(a)*.598,3.25,.922,.186,f%4===0?accent:cream,R)
       }
     }
   },true)
   if(face&&!open&&longest>4){
     const [X,Z,a]=face
     b.group(X,0,Z,rot(a),()=>{
       for(const side of [-1,1]){
         B(0,1.237,side*.17,1.86,2.5,.186,steel)
         B(0,1.3,side*.285,1.59,2.25,.087,black)
         B(0,2.76,side*.78,3.25,.156,1.69,cream)
         if(banners[id]&&![9198635,357266685,84141486,84141808,84141949,209878496,11578989].includes(id))S(0,E+1.31,side*.12,Math.min(27,longest*.95),3.54,banners[id],rot(side<0?PI:0),late?.09:.39)
       }
       if(n>3)B(0,E+.98,0,3.78,1.96,3.36,concrete)
     })
   }
 }

 for(const bld of houses){
   if(bld.id===hotel.id||bld.id===palace.id)continue
   const {x,z,a}=bld.entry
   const w=Math.min(1.65,Math.max(.74,Math.min(bld.r-bld.l,bld.b-bld.t)*.66))
   const gap=fronts.has(bld.id)?1.06:.39
   b.group(x,0,z,rot(a),()=>{
     const off=gap
     B(0,1.27,off,w+.22,2.54,.16,steel)
     B(0,1.18,off+.096,w,2.32,.087,late?rusty:blue)
     for(let k of [-1,1]){
       B(k*w*.245,1.669,off+.156,w*.396,.764,.059,black)
       B(k*.085,1.084,off+.24,.054,.38,.112,cream)
     }
     B(0,2.56,off+.177,w*.694,.236,.08,lamp)
     S(0,2.56,off+.223,w*.662,.215,95,undefined,late?.18:.45)
   })
 }

 // Palace, hotel, cinema. The facade axes are taken from the individual outlines.
 function frontage(x,z,angle,w,h,sign,glass,letterHeight){
  b.group(x,0,z,rot(angle),()=>{
   const housing=sign===84
   B(0,h*.49,0,w,h*.98,.36,housing?s(0xd3c8ae,19,.66,.111,.218):s(0x73929a,20,.38,.32,.163))
   if(sign===84||sign===101)B(0,-.038,22,6.1,.193,42,pavers)
   B(0,h+.07,.22,w+.75,.5,1.17,cream)
   B(0,3.02,1.27,w+.55,.36,3.24,cream)
   for(let j=0;j<=w;j+=3.12){
    B(j-w/2,h/2,.364,.234,h,.476,cream)
    B(j-w/2,1.46,2.44,.239,2.91,.238,cream)
   }
   for(let k of [-1,1]){
    B(k*w*.33,h*.5,.51,w*.115,h,.32,glass)
    for(let i=0;i<h;i+=1.1)B(k*w*.33,i,.715,w*.115,.044,.04,steel)
   }
   for(let i=0;i<6;i++)B(0,.035+i*.086,4.12-i*.51,w*.815,.098,.635,concrete)
   for(let j=-2;j<=2;j++)B(j*1.63,1.531,.39,1.54,2.41,.23,steel)
   for(let j=-4;j<=4;j++)B(j*w*.089,h+.858,0,.048,1.73,.048,black)
   S(0,h+letterHeight*.32,.162,w*.79,letterHeight,sign,undefined,late?.096:.42)
  })
 }
 palaceExterior(b,late)
 hotelExterior(b,late)
 square(b,late)
 frontage(392.61,-225.08,2.17,37.86,9.8,81,red,3.17)
 frontage(625.6,-212.93,-.314,15.18,6.58,77,blue,2.56)
 frontage(684.87,-77.55,-H,34.14,4.17,101,cream,1.34)
 frontage(-1016.27,361.25,4.04,27.57,12.84,84,concrete,3.26)
 frontage(713.11,548.55,-.981,30.3,6.61,90,blue,2.25)
 b.group(713.11,0,548.55,rot(-.981),()=>{
   B(0,-.06,20,72,.226,41,asphalt)
   B(0,.077,4,41,.189,7.65,pavers)
   for(let i=-3;i<=3;i++){
     const x=i*7.43
     B(x,.079,15.98,2.33,.226,12.16,concrete)
     C(x,1.77,10.39,.069,3.34,steel)
     B(x,3.13,10.39,.91,.88,.08,blue)
     S(x,3.13,10.46,.82,.81,68+i,undefined,.26)
     B(x+2.85,.063,16,.078,.015,15,cream)
   }
   // Period coaches are illustrative street furniture.
   if(!late)for(const [x,z,trim] of coaches){
    b.group(x,.06,z,rot(),()=>{
      const pane=s(0x263f44,9,.188,.39,.34)
      B(0,1.022,0,2.49,1.05,10.54,cream)
      B(0,1.19,0,2.516,.24,10.56,trim)
      B(0,2.146,0,2.413,1.187,10.41,pane)
      B(0,2.872,0,2.5,.311,10.49,cream)
      B(0,3.074,0,2.192,.146,10.11,cream)
      for(const k of [-1,1]){
        for(let j=-4;j<=4;j++)B(1.215*k,2.146,j*1.281,.072,1.23,.081,cream)
        for(const j of [-3.22,3.22]){
         C(1.153*k,.509,j,.523,.348,black,rot(0,0,H))
         C(1.333*k,.509,j,.27,.064,steel,rot(0,0,H))
        }
        B(0,.577,k*5.327,2.55,.146,.144,steel)
        B(0,2.146,k*5.231,.067,1.28,.067,cream)
        for(const j of [-1,1]){
          C(j*.931,.917,k*5.316,.139,.109,steel,rot(0,H))
          C(j*.931,.917,k*5.379,.116,.031,k<0?red:cream,rot(0,H))
          B(j*1.272,1.974,5.27,.245,.419,.167,steel)
        }
        for(let i=0;i<5;i++)B(0,.81+i*.07,k*5.293,1.39,.037,.051,black)
      }
      S(0,2.579,5.227,1.34,.312,102,undefined,.52)
    })
   }
 })
 frontage(-479.4,-82.73,-.944,34.3,12.08,80,blue,4.33)
 b.group(-16.44,0,-266.06,rot(.563),()=>{
   const R=11.72,cy=14.66
   const paving=s(0x9e978c,23,.69,.112,.172)
   B(0,-.064,6,38,.232,43,paving)
   for(let j=-4;j<=4;j++)B(j*4,.05,6,.021,.009,43,black)
   for(let j=-3;j<=6;j++)B(0,.05,j*4,38,.009,.021,black)
   for(const k of [-1,1]){
    B(k*19,.084,6,.212,.188,43,concrete)
    for(let i=0;i<3;i++)b.group(k*16,.04,5+i*8,rot(-k*H),()=>{
     for(const s of [-1,1]){
      B(s*.88,.237,0,.118,.49,.495,black)
      L([s*.88,.34,-.17],[s*.88,.91,-.32],.074,black)
     }
     for(let j=0;j<4;j++)B(0,.516,.21-j*.14,2.56,.065,.119,wood)
     for(let j=0;j<2;j++)B(0,.72+j*.159,-.26-.044*j,2.56,.135,.077,wood,rot(0,-.23))
    })
   }
   for(let j=0;j<6;j++)B(0,.097+j*.081,6.33-j*.332,3.98,.139,.355,concrete)
   B(0,.299,2.56,5.5,.56,4.11,steel)
   for(let k of [-1,1]){
    for(let i=0;i<=3;i++)C(k*2,.68+i*.153,6.48-i*.63,.049,1.08,rusty)
    L([k*2,1.24,6.48],[k*2,1.71,4.57],.092,late?rusty:red)
    for(let j=0;j<2;j++)B(k*3.93,.72+j*.56,0,1.25,.11,3.19,steel)
   }
   S(2.9,1.23,4.74,1.44,.49,95,undefined,.2)
   B(0,.09,0,27,.236,8.3,concrete)
   for(const k of [-1,1]){
    for(const j of [-1,1]){
     L([j*5.96,.14,k*3.49],[0,cy,k*1.462],.352,rusty)
     B(j*5.96,.39,k*3.49,1.23,.77,1.34,concrete)
    }
    for(let i=0;i<20;i++){
     const a=TAU*i/20,Q=(da,r)=>[sin(a+da)*r,cy-cos(a+da)*r,1.29*k]
     for(const r of [R,R-.64,3.3])L(Q(0,r),Q(TAU/20,r),.112,rusty)
     L(Q(0,R),Q(TAU/20,R-.64),.064,rusty)
     L([0,cy,k*1.35],Q(0,R),.081,rusty)
     L(Q(0,3.3),Q(TAU/20,R),.042,rusty)
     if(k<0)continue
     const [x,y]=Q(0,R)
     L([x,y,-1.45],[x,y,1.45],.124,rusty)
     const color=late?tint(yellow,.814):yellow
     C(x,y-1.49,0,.821,.64,color)
     C(x,y-1.81,0,.71,.168,rusty)
     C(x,y-1.134,0,.854,.062,steel)
     C(x,y-1.097,0,.722,.028,black)
     C(x,y-1.765,0,.852,.059,color)
     for(const j of [-1,1]){
      L([x+j*.692,y-1.09,.35],[x+j*.262,y-.12,.66],.046,rusty)
      L([x+j*.716,y-1.147,.317],[x+j*.716,y-.86,.317],.031,rusty)
      L([x+j*.716,y-.86,.317],[x+j*.315,y-.86,.71],.031,rusty)
     }
     L([x-.315,y-.86,.71],[x+.315,y-.86,.71],.031,rusty)
     C(x,y-.06,0,.968,.112,color)
     C(x,y+.029,0,.731,.102,color)
     for(const side of [-.72,.72])L([x,y-1.55,side],[x,y,side],.072,rusty)
     for(let j=-1;j<=1;j++)L([x+j*.67,y-1.08,-.344],[x+j*.67,y-.17,-.344],.038,rusty)
    }
   }
   C(0,cy,0,.864,3.29,red,rot(0,H))
   for(let k of [-1,1]){
    C(0,cy,1.79*k,.639,.329,late?rusty:cream,rot(0,H))
    C(0,cy,1.99*k,.32,.103,red,rot(0,H))
    for(let i=0;i<20;i++){
     const a=TAU*i/20
     L([sin(a)*3.3,cy-cos(a)*3.3,k*1.31],[sin(a+TAU/20)*3.3,cy-cos(a+TAU/20)*3.3,k*1.31],.111,late?rusty:red)
    }
    for(let side of [-1,1]){
     for(let y of [.24,1.08])B(7*side,y,k*4.67,10,.065,.065,late?rusty:blue)
     for(let x=2;x<=12;x+=.25){
      B(x*side,.65,k*4.67,.032,.91,.031,late?rusty:cream)
      if((x-2)%2===0)C(x*side,.617,k*4.67,.043,1.17,late?rusty:blue)
     }
    }
   }
 })
 b.group(-8.69,0,-260.81,rot(.572),()=>{
  const enamel=late?rusty:blue,glass=s(0x2e4447,9,.24,.47,.45)
  B(0,.556,0,1.834,1.115,2.11,enamel)
  B(0,1.625,0,1.811,1.12,2.061,glass)
  B(0,2.48,0,2.37,.577,2.55,cream)
  B(0,2.81,0,2.51,.105,2.69,enamel)
  B(0,1.08,1.16,2.01,.072,.449,steel)
  B(0,.11,0,2.02,.188,2.27,concrete)
  S(0,2.48,1.284,1.91,.506,93,undefined,late?0:.46)
  S(-.51,1.69,1.052,.557,.416,94)
  for(const j of [-1,0,1]){
   B(j*.89,1.61,1.049,.061,1.121,.061,enamel)
   for(const k of [-1,1])B(k*.915,1.59,j*1.031,.057,1.212,.069,enamel)
  }
  for(let j=-8;j<=8;j++)B(j*.107,.59,1.062,.013,.92,.022,steel)
 })
 b.group(-35.65,0,-235.85,rot(),()=>{
   C(0,2.46,0,.351,4.82,red);C(0,4.49,0,5.61,.25,blue)
   for(let j=0;j<16;j++)b.group(0,0,0,rot(TAU*j/16),()=>{
    L([4.72,4.51,0],[4.72,.967,0],.033,steel)
    B(4.72,.967,0,.766,.24,.621,j%2?yellow:red)
   })
 })
 b.group(-59,0,-182,rot(.52),()=>{
  B(0,.069,0,14.62,.215,25.2,steel);B(0,5.3,0,15.24,.26,26.11,rusty)
  for(const k of [-1,1]){
   for(let j=-12;j<=12;j+=4)B(k*7.11,2.65,j,.227,5.3,.227,rusty)
   for(let j=0;j<5;j++)b.group(k*(1.22+rnd()*3.7),0,4*j-8,rot(rnd()*PI),()=>{
    B(0,.449,0,1.32,.467,2.04,black);B(0,.733,0,1.19,.398,1.8,[blue,yellow,red][j%3])
    B(0,1.044,.531,.97,.538,.163,black);L([0,.911,.67],[0,5.12,1.67],.039,rusty)
   })
  }
  S(0,5.91,13.16,12.71,2.22,85,undefined,.236)
 })
 b.group(-79,0,-498,rot(.072),()=>{
  for(let i=0;i<6;i++){
   b.shape('rim',0,.051+i*.006,0,144+i*2.72,.066,74+i*2.28,late?concrete:red)
  }
  for(let j=0;j<13;j++){
   B(0,.22+j*.391,-37.9-j*.788,118,.459,.866,concrete)
   for(let i=-4;i<=4;i++){
    B(i*13,.494+j*.391,-37.94-j*.788,11.73,.119,.423,late?wood:j%2?red:cream)
    if(!late)B(i*13,.664+j*.391,-38.14-j*.788,11.73,.39,.053,red)
   }
  }
  B(0,4.78,-50,35,9.56,6.14,concrete)
  B(0,7.247,-46.85,33.5,2.77,.327,s(0x6993a5,20,.32,.21,.4))
  B(0,9.78,-46.37,37,.52,10.21,cream)
  for(let j of [-56,-28,28,56]){
   for(const k of [-1,1])C(j+k*.47,9,-51,.097,18,rusty)
   B(j,16,-51,3.63,3.66,.411,rusty)
   for(let a=-1;a<=1;a++)for(let d=-1;d<=1;d++)
     C(j+a*1.11,16+d*1.11,-50.69,.477,.31,late?rusty:cream,rot(0,H))
  }
  for(let k of [-1,1]){
   B(50*k,.093,0,.13,.043,63,cream)
   for(let j of [-1,1])B(50*k,1.25,3.69*j,.11,2.5,.11,cream)
   B(50*k,2.48,0,.12,.12,7.5,cream)
  }
  B(0,.093,0,.114,.044,63,cream)
  for(let j of [-1,1])B(0,.093,j*31.5,100,.044,.133,cream)
  b.shape('rim',0,.094,0,18,.029,18,cream)
  S(0,10.71,-42,21,3.46,82,undefined,.26)
 })
 b.group(1461,0,1951,rot(-.33),()=>{
   B(0,.41,0,15,.82,1.46,concrete);B(0,1.5,0,14.4,2.34,.46,cream)
   for(let j of [-1,1])S(0,1.63,j*.28,13.74,2.72,89,rot(j===1?0:PI),.24)
   for(let x of [-7.8,7.8])B(x,2.44,0,.57,4.88,.82,cream)
 })
 // Benches, planters, pavement and street lighting at the civic square.
 b.group(78,0,-16,rot(.599),()=>{

  for(let k of [-1,1])for(let i=0;i<7;i++){
    const x=-51+16*i,z=k*28
    B(x,.246,z,5.5,.41,1.42,cream);B(x,.49,z,5.18,.18,1.13,lawn)
    for(let j of [-1,1])B(x+j*1.05,.28,z-k*2.2,.164,.57,.486,black)
    for(let j of [0,1,2])B(x,.599,z-k*(1.996+j*.202),3.16,.112,.18,wood)
    B(x,.924,z-k*1.92,3.16,.386,.091,wood)

   }
 })
 const scatter=rng(1772),bark=s(0x645745,7,.82,.028,.51)
 function tuft(x,y,z,h){
   const a=scatter()*TAU
   for(let j=0;j<3;j++)S(x,y+h*.47,z,h*(1.43+.63*scatter()),h,96+Math.floor(scatter()*4),rot(a+j*PI/3,.3*scatter()-.15))
 }
 function tree(x,z,h){
   const [px,pz]=toPalace(x,z)
   if(px> -27&&px<48&&pz>33&&pz<94)return
   const [u,v]=local(x-hotel.x,z-hotel.z,hotel.a)
   if(u>-18&&u<28&&v>6&&v<112)return
   if(cityBlocked(null,x,z))return
   if(!late&&cityGround(x,z)>0)return
   if(!late&&x> -168&&x<14&&z> -561&&z< -438)return
   if(!late&&x> -503&&x< -473&&z> -94&&z< -61)return
   if(!late&&x>645&&x<690&&z> -87&&z< -71)return
   const close=Math.abs(x)<320&&z> -540&&z<150
   const w=.45+scatter()*.334,dx=(scatter()-.5)*.147*h,dz=(scatter()-.5)*.137*h
   const mat=scatter()<.23?concrete:bark
   L([x,-.1,z],[x+dx,h*.77,z+dz],.118+h*.023,mat,0,'trunk')
   if(close){
     for(let j=0;j<6;j++){
      const a=j*2.398+scatter()*.61,t=.21+scatter()*.176,up=.47+(.46*j/6)+scatter()*.09
      const u=cos(a)*h*w*t,v=sin(a)*h*w*t
      L([x+dx*.49,h*(up-.26),z+dz*.49],[x+dx+u,up*h,z+dz+v],.067+.009*h,mat,0,'twig')
      L([x+dx*.88+u*.73,h*(up-.077),z+dz*.88+v*.73],[x+dx+u*1.51,h*(up+.025),z+dz+v*1.51],.052,bark,0,'twig')
      const size=(.343+scatter()*.319)*h
      S(x+dx+u,up*h,z+dz+v,w*size*1.33,size,28+(j%4),rot(a+.236,.51*scatter()-.253))
     }
     for(let j=0;j<(late?5:2);j++)tuft(x+scatter()*1.41-.7,.025,z+scatter()*1.41-.7,.125+scatter()*(late?.77:.212))
   }
   for(let j=0;j<4;j++){
    const a=.4*rnd()+j*H
    S(x+dx,h*.714,z+dz,w*h,.815*h,28+j,rot(a,rnd()*.22-.11))
    S(x+dx*.9+cos(a)*h*w*.19,h*.583,z+dz*.9+sin(a)*h*w*.19,w*h*.761,(.56+.21*scatter())*h,31-j,rot(a+.77,.34*scatter()-.17))
   }
 }
 for(const [x,z] of verges)tree(x,z,(late?11:5)+rnd()*4)
 for(const poly of woods.map(bounds)){
   const n=Math.min(520,(poly.r-poly.l)*(poly.b-poly.t)/111)
   for(let i=0;i<n;i++){
    const x=poly.l+(poly.r-poly.l)*rnd(),z=poly.t+(poly.b-poly.t)*rnd()
    if(inside(poly,x,z))tree(x,z,9+10*rnd())
   }
 }
 for(let j=0;j<(late?2850:922);j++){
  const x=rnd()*2380-1230,z=rnd()*1820-892
  if((x>-126&&x<198&&z>-327&&z<92||x>-195&&x<54&&z< -416&&z> -580)&&!late)continue
  tree(x,z,late?8+rnd()*11:3.5+rnd()*4.7)
 }
 for(let i=0;i<68;i++){
  const a=rnd()*TAU,x=-19+cos(a)*(25+rnd()*45),z=-275+sin(a)*(26+rnd()*25)
  if(x> -11&&z> -255)continue
  tree(x,z,(late?12:4)+rnd()*6)
 }
 // Secondary growth follows the edges and cracks of the deserted square.
 if(late){
  for(let i=0;i<256;i++){
   const x=scatter()*201-54,z=scatter()*286-244,h=scatter()**2*1.42+.146
   for(let j=0;j<6;j++)tuft(x+scatter()*1.71,.049,z+scatter()*1.49,h*(.4+scatter()))
   if(h>1)for(let j=0;j<3;j++)S(x,h*.61,z,2.344,h*1.382,28+j,rot(i+j*1.04))
  }
  for(let i=0;i<42;i++){
    const a=scatter()*TAU
    tree(-16+cos(a)*(16+scatter()*12),-265+sin(a)*(14+scatter()*7),8+scatter()*11)
  }
 }
 b.group(-16.44,0,-266.06,rot(.563),()=>{
   for(let j=0;j<(late?252:72);j++){
    const u=(scatter()<.5?-1:1)*(late?4*Math.floor(scatter()*5):18.86),v=scatter()*35-11
    for(let i=0;i<4;i++)tuft(u+scatter()*.142,.053,v+scatter()*1.69,.112+scatter()*(late?.76:.17))
   }
   for(let j=0;j<(late?476:45);j++){
    const u=scatter()*35-17.5,v=scatter()*30-4
    B(u,.059,v,.029+scatter()*.048,.008,.036+scatter()*.112,[wood,yellow,bark][j%3],rot(scatter()*PI))
   }
 })
 return {batch:b,barriers:{blocked:(p,x,z)=>cityBlocked(p,x,z,era)}}
}
