// Furniture is illustrative. The room numbers are model identifiers.
import {surface as s,lit} from './geometry.js'
import {rng,rot,PI} from './math.js'
const H=PI/2
const oak=s(0xbd8051,27,.423,.139,.43),walnut=s(0x673d29,27,.41,.16,.52)
const linen=s(0xe7e1c9,28,.743,.019,.39),cream=s(0xe5dbc1,3,.59,.045,.47)
const gold=s(0xcda15a,2,.34,.64,.64),steel=s(0x797971,2,.41,.47,.17),dark=s(0x292b29,2,.526,.34,.52)
const enamel=s(0xdfdfcf,31,.285,.061,.49),rust=s(0x915230,22,.792,.34,.24)
const teal=s(0x385751,9,.436,.31,.46),leather=s(0x713e2c,28,.626,.092,.42)
const cotton=[0x465853,0x965541,0x9f7543,0x65727c,0x685853].map(c=>s(c,28,.86,.04,.47))
function digits({B,S},n,y){
 const t=String(n)
 B(0,y,.109,.38,.18,.029,teal)
 for(let i=0;i<t.length;i++)S((i-(t.length-1)/2)*.095,y,.134,.147,.153,64+Number(t[i]))
}
export function corridor(spec,c){
 const {b,B,C,S,m,f,late}=spec
 for(const e of m.doors){
   const room=m.rooms[e.v]
   if(e.u!==c.i||!room.guest)continue
   const k=e.z>0?-1:1
   b.group(e.x,0,e.z,rot(k===1?0:PI),()=>{
     digits(spec,100*f+room.guest,2.351)
     B(.764,1.512,.145,.174,.332,.05,late?rust:gold)
     B(.764,1.514,.178,.132,.267,.034,dark)
     C(.764,1.513,.212,.039,.043,cream,rot(0,H))
   })
 }
 for(let k of [-1,1]){
   const len=c.w*.5-2.72,u=k*(2.72+len*.5)
   if(!late){
     B(u,.009,0,len,.017,1.84,leather)
     for(let j of [-1,1])for(let q=0;q<3;q++)B(u,.019,j*(.794+q*.039),len,.004,.019,linen)
   }
   for(let y of [2.59,2.676])B(0,y,c.z+k*(c.d/2-.179),c.w-.11,.054,.059,late?rust:cream)
   for(let i=0;i<8;i++){
     const u=(i-3.5)*6.395
     b.group(u,0,c.z+k*(c.d/2-.123),rot(k>0?PI:0),()=>{
       B(0,2.31,.017,.214,.392,.091,late?rust:gold)
       C(0,2.33,.144,.103,.294,late?steel:lit(0xffd8a2,1.771))
     })
   }
 }
 for(let q of [-1,1]){
   const x=-15.99+q*1.477
   b.group(x,0,c.t+.129,rot(),()=>{
     B(0,1.154,0,1.662,2.31,.134,late?rust:steel)
     for(let j of [-1,1])B(j*.367,1.081,.083,.721,2.15,.053,late?rust:teal)
     B(.902,1.261,.081,.141,.313,.055,gold)
     S(0,2.468,.122,.221,.223,65+f)
     B(0,2.458,.114,.313,.291,.013,dark)
   })
 }
}
function bed(spec,u,z,hue){
 const {B,b,late}=spec
 const mat=late?rust:walnut
 for(const k of [-1,1]){
   B(u+k*.454,.322,z,.059,.139,2.097,mat)
   for(const j of [-1,1])B(u+k*.43,.174,z+j*.918,.063,.342,.072,mat)
 }
 B(u,.53,z+.998,.949,.895,.057,mat)
 if(late){
   for(let j=0;j<10;j++)B(u,.326,z+j*.197-.87,.923,.043,.074,rust)
   return
 }
 b.shape('pillow',u,.445,z,.917,.207,1.971,linen)
 b.shape('pillow',u,.596,z+.692,.753,.206,.432,linen,rot(.04,-.082))
 b.shape('pillow',u,.558,z-.218,.968,.129,1.478,hue)
 for(let k of [-1,1]){
   B(u+k*.482,.481,z-.219,.027,.211,1.452,hue)
   B(u+k*.496,.417,z-.219,.009,.017,1.445,linen)
 }
 for(let j=0;j<3;j++)B(u,.626,z-.656+j*.056,.91,.007,.022,linen)
 b.shape('pillow',u,.651,z+.382,.948,.047,.231,linen)
}
function guest(spec,c){
 const {B,C,b,S,f,late,obstacles}=spec
 const twin=c.w>4&&c.guest%2===0
 const hue=cotton[(c.guest*7+f)%cotton.length]
 const k=c.z>0?1:-1
 const at=(x,z,w,d)=>obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])
 const v=c.z+k*.701,x=c.r-.83
 bed(spec,x,v,hue)
 at(x,v,1.01,2.14)
 if(twin){
   bed(spec,x-1.328,v,hue)
   at(x-1.328,v,1.01,2.14)
 }
 const night=x-(twin?2.101:.78)
 B(night,.295,v+.731,.491,.571,.488,late?rust:oak)
 B(night,.594,v+.731,.533,.047,.511,walnut)
 for(let i=0;i<2;i++){
   B(night,.209+i*.222,v+.471,.441,.202,.034,late?rust:oak)
   B(night,.209+i*.222,v+.439,.135,.021,.041,gold)
 }
 at(night,v+.731,.51,.552)
 if(!late){
   C(night,.649,v+.728,.102,.048,gold)
   C(night,.846,v+.728,.016,.413,dark)
   C(night,1.035,v+.728,.162,.202,lit(0xffdaa1,1.27))
   C(night,.943,v+.728,.169,.021,gold)
   S(c.x,.017,c.z-k*.95,Math.min(2.35,c.w-.58),1.393,103+(f+c.i)%3,rot(0,-H))
 }
 // Small luggage cupboard at the corridor end.
 const near=c.z-k*1.887
 B(c.r-.78,1.04,near,1.191,2.08,.539,late?rust:walnut)
 for(const j of [-1,1]){
   B(c.r-.78+j*.29,1.037,near+k*.287,.567,2.038,.052,late?rust:oak)
   B(c.r-.78+j*.068,1.03,near+k*.327,.023,.241,.036,gold)
 }
 at(c.r-.78,near,1.21,.63)
 for(let j of [-1,1]){
   const u=c.x+j*(c.w*.315)
   if(!late)for(let i=0;i<11;i++){
     const x=u+j*i*.043,v=(k>0?c.b:c.t)-k*(.263+.056*(i%2))
     B(x,1.522,v,.058,2.09,.072,i%2?hue:linen,rot(j*.19,0,.004*i))
   }
 }
 if(c.w>4){
   const u=c.l+.643,v=c.z-k*1.998
   b.group(u,0,v,rot(k>0?0:PI),()=>{
     B(0,.537,0,.796,1.053,.445,walnut)
     B(0,1.403,0,.796,.652,.411,late?rust:steel)
     B(0,1.402,.211,.736,.577,.042,dark)
     B(-.045,1.406,.249,.543,.435,.033,s(0x2f3732,30,.179,.57))
     for(const j of [-1,1])C(.304,1.424+j*.112,.253,.039,.083,cream,rot(0,H))
   })
   spec.receivers.push({room:c,position:[u-.045*k,1.406,v+.2655*k],normal:[0,0,k]})
   at(u,v,.816,.53)
 }
 if(late){
   const r=rng(c.i+f*144)
   for(let j=0;j<87;j++){
     const size=r()**2*.136
     b.shape('stone'+j%3,c.x+(r()-.5)*(c.w-.24),.019,c.z+(r()-.5)*(c.d-.32),size,.016+size*.17,size*.662,j%4?cream:rust,rot(r()*PI))
   }
 }
}
function cafe(spec,c){
 const {B,C,b,late,obstacles}=spec
 // Keep both wall-centre entrances and the cross aisle free.
 for(const a of [-1,1])for(let i=0;i<2;i++)for(let j of [-1,1]){
   const x=c.x+a*(2.01+i*3.33),z=c.z+j*3.382
   obstacles.push([x-.824,z-1.282,x+.824,z+1.282])
   b.group(x,0,z,rot(),()=>{
     B(0,.744,0,1.629,.082,1.174,late?rust:oak)
     for(let k of [-1,1])for(let u of [-1,1]){
       B(.713*u,.361,.511*k,.065,.721,.063,walnut)
       if(late&&k<0)continue
       B(.423*u,.478,.944*k,.432,.081,.459,late?rust:leather)
       B(.423*u,.718,1.143*k,.421,.489,.055,late?rust:walnut)
       for(let v of [-1,1])for(let q of [-1,1])B(.423*u+q*.176,.23,.944*k+v*.166,.039,.461,.041,walnut)
       if(late)continue
       C(.398*u,.823,.337*k,.146,.022,enamel)
       C(.398*u,.838,.337*k,.099,.012,cream)
       C(.561*u,.872,.151*k,.046,.146,teal)
       B(.398*u+.191,.831,.346*k,.015,.018,.191,steel)
     }
     if(!late){
       C(0,.906,0,.061,.224,teal)
       C(0,1.084,0,.015,.232,verdant)
       b.shape('spray',0,1.189,0,.211,.144,.221,leather)
       C(0,2.52,0,.015,.691,gold)
       b.shape('globe',0,2.119,0,.424,.424,.424,lit(0xffd2a7,2.443))
     }
   })
 }
}
const verdant=s(0x617141)
export function hotelRoom(spec,c,k){
 const {B,C,b,late}=spec
 if(k==='hotel')guest(spec,c)
 else if(k==='stair'&&spec.f&&spec.f<6)corridor(spec,c)
 else if(k==='cafe')cafe(spec,c)
 else if(k==='study'){
    B(c.l+.429,.74,c.z,.614,.072,1.527,late?rust:oak)
    for(let j of [-1,1])B(c.l+.41,.342,c.z+.685*j,.521,.72,.094,walnut)
    if(!late){
      B(c.l+.484,.796,c.z,.266,.038,.412,linen,rot(.1))
      C(c.l+.429,.992,c.z+.471,.024,.46,gold)
      C(c.l+.429,1.246,c.z+.471,.156,.173,teal)
    }
 }else if(k==='linen'){
   for(let i=0;i<6;i++){
     B(c.r-.446,.21+i*.416,c.z,.557,.063,c.d-.524,late?rust:walnut)
     if(!late)for(let j=0;j<6;j++)b.shape('pillow',c.r-.466,.389+i*.416,c.z+j*.64-1.61,.491,.278,.544,linen)
   }
 }else return false
 return true
}
