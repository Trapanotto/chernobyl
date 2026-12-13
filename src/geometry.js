import {PI,TAU,add,sub,mul,cross,norm,identity,rot,transform,cos,sin} from './math.js'
export const color=c=>typeof c==='number' ? [c>>16,(c>>8)&255,c&255].map(v=>v/255) : c
export const surface=(c,tex=2,rough=.56,metal=.18,scale=1,glow=0)=>[...color(c),metal,tex,rough,glow,scale]
export const lit=(c,power)=>surface(c,12,.35,.1,1,power)
export const label=(id,light=0)=>surface(0xffffff,-1-id,.52,.02,1,light)
export const tint=(m,f)=>m.map((v,i)=>i<3?v*f:v)
export function meshes(){
 const shapes={}
 function vertex(p,n,t,u,v){return [...p,...n,...t,u,v]}
 function quad(a,b,c,d){return [...a,...b,...c,...a,...c,...d]}
 function cube(){
   const out=[]
   for(const n of [...identity,...identity.map(v=>mul(v,-1))]){
     const t= n[1]?[1,0,0]:cross([0,1,0],n), b=cross(n,t)
     const p=(x,y)=>vertex(mul(add(n,add(mul(t,x),mul(b,y))),.5),n,t,x*.5+.5,y*.5+.5)
     out.push(...quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1)))
   }
   return out
 }
 function round(steps,inner=-1){
   const out=[]
   for(let i=0;i<steps;i++){
     const v=(j,y=1,r=1,side=0)=>{
       const a=j/steps*TAU,x=sin(a),z=cos(a)
       return vertex([x*r*.5,y*.5,z*r*.5],side?[x*side,0,z*side]:[0,y,0],side?[z,0,-x]:[1,0,0],side?j/steps*PI:x*r*.5+.5,side?y*.5+.5:.5-y*z*r*.5)
     }
     out.push(...quad(v(i,-1,1,1),v(i+1,-1,1,1),v(i+1,1,1,1),v(i,1,1,1)))
     for(const y of [-1,1]){
       const j=y>0?i:i+1,k=y>0?i+1:i
       if(inner<0) out.push(...v(j,y,0),...v(j,y),...v(k,y))
       else out.push(...quad(v(j,y,inner),v(j,y),v(k,y),v(k,y,inner)))
     }
     if(inner>0)out.push(...quad(v(i+1,-1,inner,-1),v(i,-1,inner,-1),v(i,1,inner,-1),v(i+1,1,inner,-1)))
   }
   return out
 }
 // Uneven broken concrete facets with flat normals, built from two chipped rings.
 function fracture(seed){
   const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
   const ring=f=>Array.from({length:7},(_,i)=>{
    const a=TAU*(i+.23*rnd())/7,r=.36+.24*rnd()
    return [sin(a)*r,f*(.19+.31*rnd()),cos(a)*r]
   })
   const top=ring(1),bottom=ring(-1),out=[]
   function facet(x,y,z){
     const t=norm(sub(y,x)),n=norm(cross(t,sub(z,x)))
     out.push(...vertex(x,n,t,0,0),...vertex(y,n,t,1,0),...vertex(z,n,t,.5,1))
   }
   for(let i=0;i<7;i++){
     let j=(i+1)%7
     facet(top[i],top[j],[.04,.57,-.07]);facet(bottom[j],bottom[i],[.12,-.59,.03])
     facet(bottom[i],bottom[j],top[j]);facet(bottom[i],top[j],top[i])
   }
   return out
 }
 for(let i=0;i<3;i++)shapes['stone'+i]=fracture(29+i*907)
 shapes.patch=[[0,0,0],[0,0,1],[1,0,0]].flatMap(p=>vertex(p,[0,1,0],[1,0,0],p[0],p[2]))
 shapes.box=cube()
 shapes.sheet=shapes.box.slice(2*66,3*66)
 shapes.pipe=round(10);shapes.tube=round(26);shapes.drum=round(72)
 shapes.rim=round(144,.97);shapes.ring=round(32,.85)
 return shapes
}
// Store an affine transform and material per instance. Local frames nest for machinery and doors.
export class Batch {
 constructor(){this.sets={};this.origin=[0,0,0];this.axes=identity}
 group(x,y,z,r,build){
   const o=this.origin,a=this.axes
   this.origin=add(o,transform(a,[x,y,z]));this.axes=r.map(v=>transform(a,v))
   build()
   this.origin=o;this.axes=a
 }
 // Double doors on either side of the transition between the two models.
 hallDoor(x,z,angle,id){
   const frame=surface(0x293736),paint=surface(0x407370,3,.53,.28,.27),handle=surface(0xd8d6c9,2,.31,.67)
   this.group(x,0,z,rot(angle),()=>{
    this.box(0,1.21,0,2.29,2.42,.17,frame)
    for(const side of [-1,1]){
      this.box(side*.528,1.164,.096,1.039,2.301,.077,paint)
      this.box(side*.528,1.625,.14,.789,.582,.034,frame)
      for(let i=-1;i<=1;i++)this.box(side*.528+i*.19,1.625,.173,.022,.574,.019,handle)
      this.box(side*.146,1.028,.19,.048,.327,.114,handle)
    }
    this.sign(0,2.66,.108,1.57,.432,id,undefined,.65)
   })
 }
 shape(mesh,x,y,z,w,h,d,m,r=identity){
   const pos=add(this.origin,transform(this.axes,[x,y,z])),basis=this.axes===identity?r:r.map(v=>transform(this.axes,v))
   const list=this.sets[mesh]??=[]
   list.push(...mul(basis[0],w),m[4],...mul(basis[1],h),m[5],...mul(basis[2],d),m[6],...pos,m[7],m[0],m[1],m[2],m[3])
 }
 box(...args){this.shape('box',...args)}
 sign(x,y,z,w,h,id,r=identity,power=0){this.shape('sheet',x,y,z,w,h,.001,label(id,power),r)}
 cyl(x,y,z,r,h,m,a,mesh=r<.11?'pipe':r>.8?'drum':'tube'){this.shape(mesh,x,y,z,2*r,h,2*r,m,a)}
 link(p,q,w,m,d=0){
   const v=sub(q,p),len=Math.hypot(...v)
   if(len<.00001)return
   const y=mul(v,1/len),x=norm(cross(y,Math.abs(y[2])>.97?[1,0,0]:[0,0,1]))
   this.shape(d?'box':w<.22?'pipe':'tube',...mul(add(p,q),.5),w,len,d||w,m,[x,y,cross(x,y)])
 }
 wire(p,q,sag,w,m,n=14){
   let a=p
   for(let i=1;i<=n;i++){const t=i/n,b=add(p,mul(sub(q,p),t));b[1]-=4*t*(1-t)*sag;this.link(a,b,w,m);a=b}
 }
}
