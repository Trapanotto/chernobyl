// Woody plants of the exclusion zone. Each model is grown once from a seed and
// shared by thousands of instances. Twigs are cards from the leaf-scan atlas.
import {rng,TAU,PI,add,sub,mul,cross,norm,sin,cos} from './math.js'

const {min,max,sqrt,hypot,round,abs}=Math
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
// Bark layers are negative cells. Twig cells follow the order of the atlas.
export const bark={birch:-1,pine:-2,grey:-3}
const cells={birch:0,poplar:4,pine:8,spruce:10,bare:11,maple:12,shrub:14}
const dome=(low,top)=>t=>t<low?0:sqrt(max(0,1-((t-low)/(top-low)*2-1)**2))
// Reference heights in metres. `crown` gives the relative radius at height t.
export const species=[
 {name:'birch',height:14,girth:.125,bark:'birch',twig:'birch',from:.2,limbs:48,reach:.2,crown:t=>sin(PI*min(1,max(0,(t-.13)/.89))**.56)*(1.08-.46*t),rise:.92,droop:.95,sub:6,card:.84,seed:41,lean:.05},
 {name:'birch',height:12,girth:.11,bark:'birch',twig:'birch',from:.16,limbs:43,reach:.235,crown:t=>sin(PI*min(1,max(0,(t-.1)/.92))**.64)*(1.06-.42*t),rise:.8,droop:1.1,sub:6,card:.8,seed:97,lean:.09,fork:.36},
 {name:'birch',height:17,girth:.135,bark:'birch',twig:'birch',from:.42,limbs:41,reach:.155,crown:t=>sin(PI*min(1,max(0,(t-.36)/.66))**.6)*(1.12-.36*t),rise:.9,droop:.8,sub:6,card:.9,seed:154,lean:.05},
 {name:'poplar',height:15,girth:.17,bark:'grey',twig:'poplar',from:.07,limbs:72,reach:.128,crown:t=>min(1,(t+.02)*5.4)*min(1,(1.04-t)*1.7)*(.95+.07*sin(t*17)),rise:1.27,droop:-.34,sub:8,card:.4,seed:211,lean:.02},
 {name:'poplar',height:12,girth:.15,bark:'grey',twig:'poplar',from:.09,limbs:61,reach:.155,crown:t=>min(1,(t+.02)*4.8)*min(1,(1.05-t)*1.5)*(.94+.08*sin(t*13+2)),rise:1.2,droop:-.26,sub:8,card:.39,seed:263,lean:.035},
 {name:'pine',height:18,girth:.19,bark:'pine',twig:'pine',from:.5,limbs:39,reach:.158,crown:dome(.42,1.04),rise:.28,droop:-.55,sub:9,card:.52,seed:307,lean:.04,stubs:15},
 {name:'pine',height:8.5,girth:.105,bark:'pine',twig:'pine',from:.1,limbs:52,reach:.25,crown:t=>(1.05-t)**.82*min(1,.55+t*3),rise:.33,droop:-.5,sub:9,card:.46,seed:349,lean:.015,whorl:6},
 {name:'maple',height:10.5,girth:.16,bark:'grey',twig:'maple',from:.2,limbs:34,reach:.35,crown:dome(.1,1.05),rise:.78,droop:.08,sub:9,card:.62,seed:401,lean:.04,fork:.3},
 {name:'maple',height:13.5,girth:.18,bark:'grey',twig:'maple',from:.27,limbs:38,reach:.27,crown:dome(.17,1.04),rise:.88,droop:.1,sub:9,card:.64,seed:443,lean:.05,fork:.42},
 {name:'young',height:5,girth:.042,bark:'birch',twig:'birch',from:.24,limbs:25,reach:.19,crown:t=>sin(PI*min(1,max(0,(t-.18)/.86))**.75),rise:.95,droop:.4,sub:3,card:.6,seed:487,lean:.03},
 {name:'young',height:4.6,girth:.05,bark:'grey',twig:'maple',from:.38,limbs:22,reach:.25,crown:dome(.31,1.05),rise:.85,droop:.05,sub:4,card:.66,seed:523,lean:.02},
 {name:'shrub',height:2.5,girth:.022,bark:'grey',twig:'shrub',stems:8,from:.2,limbs:8,reach:.29,crown:dome(-.18,1.08),rise:.9,droop:.2,sub:2,card:.62,seed:571,lean:.42},
 {name:'shrub',height:3.6,girth:.028,bark:'grey',twig:'birch',stems:6,from:.22,limbs:11,reach:.23,crown:dome(-.1,1.06),rise:1.05,droop:.3,sub:2,card:.62,seed:619,lean:.36}
]
species.push({name:'reed',height:2.7,seed:677,reeds:13})
export const kinds={reed:[13],birch:[0,1,2],poplar:[3,4],pine:[5,6],maple:[7,8],young:[9,10],shrub:[11,12]}
export const STRIDE=12
// Two adjoining quads share the middle edge of each bent card.
function strip(out,indices,at){
 const n=out.length/STRIDE
 at(0,0);at(1,0);at(0,.5);at(1,.5);at(0,1);at(1,1)
 indices.push(n,n+1,n+3,n,n+3,n+2,n+2,n+3,n+5,n+2,n+5,n+4)
}
function meshIndices(points,indices){
 return points.length/STRIDE<=65535?new Uint16Array(indices):new Uint32Array(indices)
}
/** Grow one species. Returns separate vertex lists for each level of detail. */
export function grow(spec){
 if(spec.reeds)return reedBed(spec)
 const R=rng(spec.seed*7919),r=(a,b)=>a+(b-a)*R(),H=spec.height
 const wood=[],cards=[],twig=cells[spec.twig],barkCell=bark[spec.bark]
 const around=(d,a,e)=>{ // direction at azimuth a and elevation e
   return [cos(a)*cos(e),sin(e),sin(a)*cos(e)]
 }
 const shade=p=>{
   // Interior twigs are darker. Measure from the modelled crown surface.
   const t=p[1]/H,rad=max(.02,spec.crown(min(1,max(0,t)))*spec.reach*H)
   return min(1,max(0,.23+.66*min(1.05,hypot(p[0],p[2])/rad)+.19*t))
 }
 function limb(points,r0,r1,level,sway0,sway1,phase){wood.push({points,r0,r1,level,sway0,sway1,phase})}
 function card(p,d,size,sway,phase){cards.push({p,d:norm(d),size,sway,phase,roll:R()*TAU,rnd:R(),cell:twig+(spec.twig==='pine'||spec.twig==='birch'||spec.twig==='poplar'?R()<.5?0:1:0)})}
 function branch(p,d,len,rad,level,sway,phase){
   const n=level===1?6:4,points=[p],bend=spec.droop
   let q=p,m=norm(d)
   for(let i=1;i<=n;i++){
     q=add(q,mul(m,len/n));points.push(q)
     m=norm([m[0]+r(-.13,.13),m[1]-bend*.17*(i/n)+r(-.07,.07),m[2]+r(-.13,.13)])
   }
   const end=sway+.3*len/H*3
   limb(points,rad,rad*.32,level,sway,end,phase)
   const at=t=>{const k=min(n-1e-6,max(0,t*n)),i=k|0;return [lerp(points[i],points[i+1],k-i),norm(sub(points[i+1],points[i]))]}
   if(level===1){
     const side=max(2,round(spec.sub*min(1.25,.42+len/(spec.reach*H)*.72)))
     for(let i=0;i<side;i++){
       const t=.24+.73*(i+.3+.5*R())/side,[s,dir]=at(t),flat=norm(cross(dir,[0,1,0])),turn=(i%2?1:-1)*r(.5,1.05)
       const e=add(mul(dir,cos(turn)),add(mul(flat,sin(turn)),[0,r(-.18,.4),0]))
       branch(s,e,len*(.52-.27*t)*r(.8,1.25)+spec.card*.2,rad*(1-.6*t)*.48,2,sway+(end-sway)*t,phase+i*.7)
     }
     for(const t of [.56,.75,.91]){const [s,dir]=at(t);card(s,add(dir,[r(-.5,.5),r(.1,.7),r(-.5,.5)]),spec.card*r(.72,1),end,phase)}
   }else{
     const count=max(2,round(len/(spec.card*.27)))
     for(let i=0;i<count;i++){
       const t=(i+.35)/count,[s,dir]=at(t),flat=norm(cross(dir,[.01,1,0])),turn=(i%2?1:-1)*r(.35,1)
       const e=add(add(mul(dir,cos(turn)),mul(flat,sin(turn))),[0,-max(0,bend)*r(.2,.95)+r(-.1,.35),0])
       card(s,e,spec.card*r(.68,1.08),sway+(end-sway)*t,phase+i)
     }
   }
   const [tip,dir]=at(1);card(tip,add(dir,[0,-max(0,bend)*.5,0]),spec.card*r(.85,1.12),end,phase)
 }
 function trunk(foot,azimuth,height,rad,limbs,start){
   const n=11,points=[],drift=spec.lean*height,phase=R()*TAU
   for(let i=0;i<=n;i++){
     const t=i/n,w=drift*t*(.55+.45*t)
     points.push([foot[0]+cos(azimuth)*w+sin(t*7+phase)*height*.0055*(1+t),foot[1]+t*height-(i?0:.18),foot[2]+sin(azimuth)*w+cos(t*6+phase)*height*.0055*(1+t)])
   }
   limb(points,rad,rad*.12,0,0,.5,phase)
   const at=t=>{const k=min(n-1e-6,t*n),i=k|0;return lerp(points[i],points[i+1],k-i)}
   for(let i=0;i<limbs;i++){
     const ring=spec.whorl?Math.floor(i/spec.whorl)/Math.ceil(limbs/spec.whorl):(i+R()*.7)/limbs
     const t=start+(.985-start)*ring**(spec.whorl?.9:.93),y=t*height/H
     const len=max(.16,spec.crown(min(1,y+.02))*spec.reach*H*(spec.stems?r(.4,1.5)*.8:r(.74,1.16)))
     const a=spec.whorl?(i%spec.whorl)*TAU/spec.whorl+ring*31+r(-.2,.2):i*2.39996+r(-.45,.45)
     const e=min(1.42,spec.rise*(.66+.56*t)+r(-.13,.13))
     branch(at(t),around(0,a,e),len/max(.42,cos(e*.72)),max(.008,rad*(1-t)**.8*.5+.006),1,.12+.4*t*t,phase+i*1.7)
   }
   for(let i=0;i<(spec.stubs||0);i++){
     // Dead lower limbs remain on shaded pine trunks.
     const t=.16+.31*R(),p=at(t),d=around(0,R()*TAU,r(-.25,.3)),L=r(.25,1.35)
     limb([p,add(p,mul(d,L*.5)),add(p,add(mul(d,L),[0,-.13*L,0]))],.02,.006,2,.05,.12,phase)
   }
   card(at(.985),[r(-.2,.2),1,r(-.2,.2)],spec.card,.6,phase)
 }
 if(spec.stems)for(let i=0;i<spec.stems;i++){const a=i*2.39996,d=.05+.13*R();trunk([cos(a)*d,0,sin(a)*d],a+r(-.4,.4),H*r(.42,1),spec.girth*r(.7,1.1),spec.limbs,spec.from)}
 else{
   trunk([0,0,0],R()*TAU,H,spec.girth,spec.limbs,spec.from)
   if(spec.fork){
     // A second leader leaves the main stem. Common on trees grown in the open.
     const a=R()*TAU,b=spec.fork*H,foot=[cos(a)*.03,b,sin(a)*.03],d=norm([cos(a)*.36,1,sin(a)*.36]),L=H*(.86-spec.fork)
     branch(foot,d,L*.72,spec.girth*.52,1,.16,2.1)
     for(let i=1;i<7;i++){const t=.2+i*.115,p=add(foot,mul(d,L*.7*t));branch(p,around(0,a+i*2.1,r(.45,1)),spec.reach*H*r(.45,.7),spec.girth*.22,1,.2+.3*t,i)}
   }
 }
 const vertex=(out,p,n,u,v,cell,rnd,sway,ao)=>out.push(p[0],p[1],p[2],n[0],n[1],n[2],u,v,cell,rnd,sway,ao)
 function tube(out,indices,l,sides,step=1){
   const p=l.points,rings=[]
   let along=0,ref=[.31,.2,.93]
   for(let i=0;;i=min(p.length-1,i+step)){
     const d=norm(sub(p[min(p.length-1,i+1)],p[max(0,i-1)])),t=i/(p.length-1)
     const s=norm(cross(d,abs(d[1])>.95?ref:[0,1,0])),n=cross(s,d)
     let rad=l.r0+(l.r1-l.r0)*t**.88
     // Thinner wood would vanish between pixels and leave its leaves floating.
     if(l.level)rad=max(rad,.0095)
     if(!l.level&&!spec.stems)rad*=1+.75*max(0,1-t*11)**2
     rings.push({c:p[i],s,n,rad,along,sway:l.sway0+(l.sway1-l.sway0)*t*t,ao:shade(p[i])})
     if(i===p.length-1)break
     along+=hypot(...sub(p[min(p.length-1,i+step)],p[i]))
   }
   // Each ring keeps a separate closing vertex at the bark texture seam.
   const base=out.length/STRIDE,width=sides+1
   for(const q of rings)for(let k=0;k<=sides;k++){
     const a=k/sides*TAU,m=add(mul(q.s,cos(a)),mul(q.n,sin(a)))
     vertex(out,add(q.c,mul(m,q.rad)),m,k/sides,q.along,barkCell,l.phase%1,q.sway,.55+.45*q.ao)
   }
   for(let i=1;i<rings.length;i++)for(let j=0;j<sides;j++){
     const a=base+(i-1)*width+j,b=a+width
     indices.push(a,b,b+1,a,b+1,a+1)
   }
 }
 function leafCard(out,indices,c,grow=1){
   const size=c.size*grow,d=c.d,side0=norm(cross(d,abs(d[1])>.96?[1,0,0]:[0,1,0])),n0=cross(side0,d)
   const w=add(mul(side0,cos(c.roll*.32)),mul(n0,sin(c.roll*.32))),n=cross(w,d)
   const centre=[0,min(c.p[1],H*.62)*.93,0],out0=norm(sub(c.p,centre)),face=(n[0]*out0[0]+n[1]*out0[1]+n[2]*out0[2])<0?mul(n,-1):n
   const normal=norm(add(add(mul(out0,.72),mul(face,.38)),[0,.16,0])),sag=.085*size*(1+max(0,spec.droop))
   const start=add(c.p,mul(d,-.05*size)),ao=shade(add(c.p,mul(d,size*.5)))
   const at=(u,v)=>vertex(out,add(add(start,mul(d,size*v)),add(mul(w,(u-.5)*size),[0,-sag*v*v*(spec.twig==='pine'?0:1),0])),normal,u,v,c.cell,c.rnd,c.sway+.24*v,ao)
   strip(out,indices,at)
 }
 const near=[],mid=[],nearIdx=[],midIdx=[]
 for(const l of wood)tube(near,nearIdx,l,l.level===0?spec.stems?6:12:l.level===1?6:3)
 for(const l of wood)if(l.level<2&&(l.level===0||l.r0>.018)||l.level&&l.points.at(-1)[1]>H*.8)tube(mid,midIdx,l,l.level===0?6:3,l.level===0?2:3)
 const nearWood=near.length/STRIDE,midWood=mid.length/STRIDE
 for(const c of cards)leafCard(near,nearIdx,c)
 for(const [i,c] of cards.entries())if(i%5<3)leafCard(mid,midIdx,c,1.27)
 let radius=0,top=0
 for(let i=0;i<near.length;i+=STRIDE){radius=max(radius,hypot(near[i],near[i+2]));top=max(top,near[i+1])}
 // Forks and leader shoots overshoot. Fit the finished plant to its stated height.
 const fit=H/top;for(const list of [near,mid])for(let i=0;i<list.length;i+=STRIDE)for(let k=0;k<3;k++)list[i+k]*=fit
 radius*=fit;top=H
 return {spec,nearIndices:meshIndices(near,nearIdx),midIndices:meshIndices(mid,midIdx),near:new Float32Array(near),mid:new Float32Array(mid),nearWood,midWood,cards:cards.length,radius,top}
}
// A stand of reed is made only of tall cards, crossed at different depths.
function reedBed(spec){
 const R=rng(spec.seed),near=[],mid=[],nearIdx=[],midIdx=[]
 for(let i=0;i<spec.reeds;i++){
  const a=i*2.39996,d=.95*sqrt((i+.4)/spec.reeds),x=cos(a)*d,z=sin(a)*d,yaw=R()*PI,h=spec.height*(.58+.42*R()),w=h*.5,cell=24+(R()<.22?0:2),rnd=R(),lean=[(R()-.5)*.3,(R()-.5)*.3]
  for(const [list,skip] of [[near,0],[mid,i%2]]){
   if(skip)continue
   const at=(u,v)=>list.push(x+cos(yaw)*(u-.5)*w+lean[0]*v*v*h,v*h,z+sin(yaw)*(u-.5)*w+lean[1]*v*v*h,...norm([cos(a)*.7-sin(yaw)*.3,.7,sin(a)*.7+cos(yaw)*.3]),u,v,cell,rnd,.12+.5*v*v,.25+.75*v)
   strip(list,list===near?nearIdx:midIdx,at)
  }
 }
 return {spec,nearIndices:meshIndices(near,nearIdx),midIndices:meshIndices(mid,midIdx),near:new Float32Array(near),mid:new Float32Array(mid),nearWood:0,midWood:0,cards:spec.reeds,radius:1.5,top:spec.height}
}
let library
export const models=()=>library??=species.map(grow)
/** Grow the species one by one, with a pause after each for the progress bar. */
export async function growModels(pause){
 if(library)return
 const list=[];for(const [i,spec] of species.entries()){list.push(grow(spec));await pause((i+1)/species.length)}
 library=list
}

/** Take over plants that a worker has grown. */
export function adoptModels(list){library??=list.map((m,i)=>({...m,spec:species[i]}))}

/** Instances are 12 floats: x,y,z,scale · yaw,autumn,fullness,seed · r,g,b,model. */
export const INSTANCE=12
export class Grove{
 constructor(){this.buffer=null;this.count=0}
 // Keep double precision until cell assignment and bounding boxes are done.
 // The renderer reads a single view containing only populated records.
 get data(){return this.buffer?.subarray(0,this.count*INSTANCE)??new Float64Array(0)}
 reserve(count){
   if(count*INSTANCE<=(this.buffer?.length??0))return
   const next=new Float64Array(count*INSTANCE)
   if(this.buffer)next.set(this.buffer)
   this.buffer=next
 }
 add(kind,x,y,z,height,{seed=0,autumn=0,full=1,tint=[1,1,1],yaw=null}={}){
   const list=kinds[kind],h=(v)=>{v=Math.sin(v*12.9898+seed*78.233)*43758.5453;return v-Math.floor(v)}
   const a=h(x+z*.37),b=h(z-x*.71)
   // Prefer a model whose natural height is close to the requested one.
   // Keep the first minimum, without allocating and sorting pairs per tree.
   let pick=list[0],best=Infinity
   if(list.length>1)for(const i of list){
     const score=Math.abs(Math.log(height/species[i].height))+.62*h(i*3.1+x*1.7+z)
     if(score<best){best=score;pick=i}
   }
   let i=this.count*INSTANCE
   if(!this.buffer||i===this.buffer.length)this.reserve(Math.max(32,2*this.count))
   const dst=this.buffer
   dst[i++]=x;dst[i++]=y;dst[i++]=z;dst[i++]=height/species[pick].height
   dst[i++]=yaw??a*TAU;dst[i++]=autumn;dst[i++]=full;dst[i++]=b
   dst[i++]=tint[0];dst[i++]=tint[1];dst[i++]=tint[2];dst[i]=pick
   this.count++
 }
}
