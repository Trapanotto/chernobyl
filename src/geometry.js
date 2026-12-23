import {Grove} from './flora.js'
import {parkMeshes} from './park-meshes.js'
import {machineMeshes} from './machines.js'
import {ruinMeshes} from './ruin.js'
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
 function round(steps,inner=-1,caps=true){
   const out=[]
   for(let i=0;i<steps;i++){
     const v=(j,y=1,r=1,side=0)=>{
       const a=j/steps*TAU,x=sin(a),z=cos(a)
       return vertex([x*r*.5,y*.5,z*r*.5],side?[x*side,0,z*side]:[0,y,0],side?[z,0,-x]:[1,0,0],side?j/steps*PI:x*r*.5+.5,side?y*.5+.5:.5-y*z*r*.5)
     }
     out.push(...quad(v(i,-1,1,1),v(i+1,-1,1,1),v(i+1,1,1,1),v(i,1,1,1)))
     if(!caps)continue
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
 // A rounded surface with the same unit bounds as the box. Its six
 // patches meet at shared positions and carry smooth edge normals.
  for(const [name,steps] of [['pillow',[-1,-.892,-.71,.71,.892,1]],['pad',[-1,-.71,.71,1]]]){
 shapes[name]=[]
 for(const n of [...identity,...identity.map(v=>mul(v,-1))]){
   const t=n[1]?[1,0,0]:cross([0,1,0],n),b=cross(n,t)
   function corner(u,v){
     const q=add(n,add(mul(t,u),mul(b,v)))
     const a=q.map(x=>Math.max(-.71,Math.min(.71,x)))
     const normal=norm(sub(q,a))
     return vertex(add(mul(a,.5),mul(normal,.145)),normal,t,u*.5+.5,v*.5+.5)
   }
   for(let i=1;i<steps.length;i++)for(let j=1;j<steps.length;j++){
     const l=steps[i-1],r=steps[i],a=steps[j-1],z=steps[j]
     shapes[name].push(...quad(corner(l,a),corner(r,a),corner(r,z),corner(l,z)))
   }
 }
 }
 // Small woody sprays have two-sided leaves with individual inclinations.
 shapes.spray=[]
 for(let i=0;i<29;i++){
   const a=i*2.39996+.38*sin(i*47.1),y=(i-14+.42*cos(i*243))/34,rad=.437*Math.sqrt(1.-4.*y*y)
   const mid=[rad*cos(a),y,rad*sin(a)]
   const n=norm([cos(a),.6*sin(i*5)+y,sin(a)])
   const t=norm(cross([0,1,0],n)),v=cross(n,t)
   const p=(u,w,side)=>vertex(add(mid,add(mul(t,u*(.149+.035*cos(11*i))),mul(v,w*(.199+.058*sin(i*71))))),mul(n,side),t,u*.5+.5,w*.5+.5)
   for(const k of [1,-1])shapes.spray.push(...quad(p(-k,0,k),p(0,-1,k),p(k,0,k),p(0,1,k)))
 }
 shapes.globe=[]
 function globe(i,j){
   const a=i*TAU/14,h=j*PI/10-PI/2
   const n=[cos(h)*sin(a),sin(h),cos(a)*cos(h)]
   return vertex(mul(n,.5),n,[cos(a),0,-sin(a)],i/14,j/10)
 }
 for(let i=0;i<14;i++)for(let j=0;j<10;j++)shapes.globe.push(...quad(globe(i,j),globe(i+1,j),globe(i+1,j+1),globe(i,j+1)))
 shapes.box=cube()
 shapes.sheet=shapes.box.slice(2*66,3*66)
 shapes.trunk=round(12,-1,false);shapes.twig=round(6,-1,false)
 shapes.pane=shapes.sheet
 shapes.pipe=round(10);shapes.tube=round(26);shapes.drum=round(72)
 shapes.rim=round(144,.97);shapes.ring=round(32,.85)
 parkMeshes(shapes);machineMeshes(shapes);ruinMeshes(shapes)
 return shapes
}
// Store an affine transform and material per instance. Local frames nest for machinery and doors.
export class Batch {
 constructor(){this.sets={};this.flora=new Grove();this.origin=[0,0,0];this.axes=identity}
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
   if(this.axes!==identity){
     const a=this.axes,o=this.origin
     const X=o[0]+(a[0][0]*x+a[1][0]*y+a[2][0]*z),Y=o[1]+(a[0][1]*x+a[1][1]*y+a[2][1]*z)
     z=o[2]+(a[0][2]*x+a[1][2]*y+a[2][2]*z);x=X;y=Y
     r=r===identity?a:r.map(v=>transform(a,v))
   }
   const list=this.sets[mesh]??=[],a=r[0],b=r[1],c=r[2]
   list.push(a[0]*w,a[1]*w,a[2]*w,m[4],b[0]*h,b[1]*h,b[2]*h,m[5],c[0]*d,c[1]*d,c[2]*d,m[6],x,y,z,m[7],m[0],m[1],m[2],m[3])
 }
 /** Plant a tree or shrub. Kinds and models are listed in flora.js. */
 tree(kind,x,y,z,height,options={}){
   const p=add(this.origin,transform(this.axes,[x,y,z])),turn=Math.atan2(this.axes[2][0],this.axes[2][2])
   this.flora.add(kind,...p,height,options.yaw==null?options:{...options,yaw:options.yaw+turn})
 }
 box(...args){this.shape('box',...args)}
 sign(x,y,z,w,h,id,r=identity,power=0){this.shape('sheet',x,y,z,w,h,.001,label(id,power),r)}
 cyl(x,y,z,r,h,m,a,mesh=r<.11?'pipe':r>.8?'drum':'tube'){this.shape(mesh,x,y,z,2*r,h,2*r,m,a)}
 link(p,q,w,m,d=0,mesh=null){
   const v=sub(q,p),len=Math.hypot(...v)
   if(len<.00001)return
   const y=mul(v,1/len),x=norm(cross(y,Math.abs(y[2])>.97?[1,0,0]:[0,0,1]))
   this.shape(mesh||(d?'box':w<.22?'pipe':'tube'),...mul(add(p,q),.5),w,len,d||w,m,[x,y,cross(x,y)])
 }
 wire(p,q,sag,w,m,n=14){
   let a=p
   for(let i=1;i<=n;i++){const t=i/n,b=add(p,mul(sub(q,p),t));b[1]-=4*t*(1-t)*sag;this.link(a,b,w,m);a=b}
 }
}
