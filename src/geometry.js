import {Grove} from './flora.js'
import {parkMeshes} from './park-meshes.js'
import {machineMeshes} from './machines.js'
import {ruinMeshes} from './ruin.js'
import {streetMeshes} from './street-meshes.js'
import {clothMeshes} from './cloth-meshes.js'
import {peopleMeshes} from './people.js'
import {PI,TAU,add,sub,mul,cross,norm,identity,rot,transform,cos,sin} from './math.js'
export const color=c=>typeof c==='number' ? [c>>16,(c>>8)&255,c&255].map(v=>v/255) : c
export const surface=(c,tex=2,rough=.56,metal=.18,scale=1,glow=0)=>[...color(c),metal,tex,rough,glow,scale]
export const lit=(c,power)=>surface(c,12,.35,.1,1,power)
export const label=(id,light=0)=>surface(0xffffff,-1-id,.52,.02,1,light)
export const tint=(m,f)=>m.map((v,i)=>i<3?v*f:v)
// Cars, beds and hanging clothes are not needed in the opening reactor hall.
export function furnishings(){
 const shapes={}
 streetMeshes(shapes);clothMeshes(shapes)
 return shapes
}
export function meshes(includeFurnishings=true){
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
     for(const y of caps==='front'?[1]:[-1,1]){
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
 // Extrude the armrest side profile across its width. The long flat
 // faces need no subdivisions. The upper ends have a shallow bevel.
 function extrude(profile){
  const mesh=[]
  for(const side of [-1,1]){
    const cap=profile.map(([y,z])=>vertex([side*.5,y,z],[side,0,0],[0,0,-side],.5-side*z,.5+y))
    if(side<0)cap.reverse()
    for(let i=2;i<cap.length;i++)mesh.push(...cap[0],...cap[i-1],...cap[i])
  }
  profile.forEach(([y,z],i)=>{
    const [v,w]=profile[(i+1)%profile.length]
    const normal=norm([0,w-z,y-v])
    const point=(x,a,b,t)=>vertex([x,a,b],normal,[1,0,0],x+.5,t)
    const extent=Math.hypot(v-y,w-z)
    mesh.push(...quad(point(-.5,y,z,0),point(.5,y,z,0),point(.5,v,w,extent),point(-.5,v,w,extent)))
  })
  return mesh
 }
 shapes.armrest=extrude([[-.5,-.44],[-.36,-.5],[.22,-.5],[.5,-.43],[.5,.43],[.22,.5],[-.36,.5],[-.5,.44]])
 shapes.theatreBack=extrude([[-.5,-.42],[-.44,-.5],[.42,-.5],[.48,-.47],[.5,-.41],[.5,.41],[.48,.47],[.42,.5],[-.44,.5],[-.5,.42]])
 // Small woody sprays have two-sided leaves with individual inclinations.
 // Flat spills with a lobed outline, unit size.
 for(let k=0;k<3;k++){const n=40,at=i=>{const a=i/n*Math.PI*2,r=.5*(.68+.17*Math.sin(a*2+k*2.1)+.11*Math.sin(a*3+k*4.3)+.07*Math.sin(a*7+k)+.035*Math.sin(a*13+k*3));return [r*Math.cos(a),0,r*Math.sin(a)]};shapes['spill'+k]=[];for(let i=0;i<n;i++)for(const p of [[0,0,0],at(i+1),at(i)])shapes['spill'+k].push(...vertex(p,[0,1,0],[1,0,0],p[0]+.5,p[2]+.5))}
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
   const a=i*TAU/24,h=j*PI/14-PI/2
   const n=[cos(h)*sin(a),sin(h),cos(a)*cos(h)]
   return vertex(mul(n,.5),n,[cos(a),0,-sin(a)],i/24,j/14)
 }
 for(let i=0;i<24;i++)for(let j=0;j<14;j++)shapes.globe.push(...quad(globe(i,j),globe(i+1,j),globe(i+1,j+1),globe(i,j+1)))
 // Plainer versions for the distance.
 shapes.ball=[];for(let i=0;i<24;i+=4)for(let j=0;j<14;j+=3.5)shapes.ball.push(...quad(globe(i,j),globe(i+4,j),globe(i+4,j+3.5),globe(i,j+3.5)))
 shapes.stick=round(5);shapes.band=round(12,.85)
 // Panel buttons are flush with their backing plate, so the rear cap is hidden.
 shapes.panelButton=round(8,-1,'front')
 shapes.ceilingLamp=round(20,-1,'front')
 shapes.box=cube()
 shapes.sheet=shapes.box.slice(2*66,3*66)
 shapes.trunk=round(12,-1,false);shapes.twig=round(6,-1,false)
 shapes.pane=shapes.sheet
 // The same printed scale is shared by all round gauges in the control room.
 function disk(radius,n){
   const point=(x,y)=>vertex([x,y,0],[0,0,1],[1,0,0],x+.5,y+.5)
   const edge=i=>point(radius*cos(i*TAU/n),radius*sin(i*TAU/n))
   const out=[]
   for(let i=0;i<n;i++)out.push(...point(0,0),...edge(i),...edge(i+1))
   return out
 }
 shapes.dialRim=round(20,.85)
 shapes.dialFace=disk(.5,20)
 shapes.dialScale=disk(.054,8)
 for(let i=-10;i<=10;i++){
   const a=i*.22,inner=i%2?.353:i%10?.31:.254,width=i%2?.009:.015
   const tick=(x,y)=>vertex([sin(a)*y+cos(a)*x,cos(a)*y-sin(a)*x,0],[0,0,1],[1,0,0],x+.5,y+.5)
   shapes.dialScale.push(...quad(tick(-width,inner),tick(width,inner),tick(width,.392),tick(-width,.392)))
 }
 // Flat ink shared by the meter scales and chart recorders.
 function gridLine(x,y,w,h,target=shapes.gridPaper){
   const point=(i,j)=>vertex([x+i*w,y+j*h,0],[0,0,1],[1,0,0],i+.5,j+.5)
   target.push(...quad(point(-.5,-.5),point(.5,-.5),point(.5,.5),point(-.5,.5)))
 }
 shapes.meterScale=[]
 for(let j=-6;j<=6;j++){
   const length=j%2?.36:j%6?.65:1
   gridLine(j*.081,(1-length)/2,j%2?.015:.023,length,shapes.meterScale)
 }
 shapes.gridPaper=[]
 for(let j=-3;j<=3;j++)gridLine(j/8,0,.006,1)
 for(let j=-4;j<=4;j++)gridLine(0,j*.1125,1,.004)
 // A two-sided cloth triangle anchored at the midpoint of the upper edge.
 shapes.pennant=[]
 for(const side of [-1,1]){
   const point=(x,y)=>vertex([side*x,y+.5,0],[0,0,side],[side,0,0],x+.5,1+y)
   shapes.pennant.push(...point(-.5,0),...point(0,-1),...point(.5,0))
 }
 shapes.pipe=round(10);shapes.tube=round(26);shapes.drum=round(72)
 shapes.rim=round(144,.97);shapes.ring=round(32,.85)
 // Turned tableware, profile points as [radius, height] from the outside foot to the inner centre.
 function lathe(profile,n=24){
   const out=[],at=(i,j,a)=>{const [r0,y0]=profile[j],[r1,y1]=profile[j+1],l=Math.hypot(r1-r0,y1-y0)||1,nr=(y1-y0)/l,ny=(r0-r1)/l;return k=>vertex([sin(a)*(k?r1:r0),k?y1:y0,cos(a)*(k?r1:r0)],[sin(a)*nr,ny,cos(a)*nr],[cos(a),0,-sin(a)],a,k)}
   for(let j=0;j<profile.length-1;j++)for(let i=0;i<n;i++){const p=at(i,j,i/n*TAU),q=at(i,j,(i+1)/n*TAU);out.push(...quad(p(0),q(0),q(1),p(1)))}
   return out
 }
 shapes.urn=lathe([[.3,-.5],[.32,-.47],[.2,-.41],[.2,-.35],[.32,-.32],[.45,-.2],[.5,-.06],[.5,.18],[.46,.29],[.39,.36],[.42,.41],[.42,.44],[.32,.48],[0,.5]],32)
 shapes.plate=lathe([[.26,-.5],[.28,-.3],[.5,.42],[.49,.5],[.34,-.05],[.3,-.16],[0,-.16]],32)
 shapes.mug=lathe([[.38,-.5],[.44,-.44],[.5,.5],[.45,.5],[.4,-.36],[0,-.38]],22)
 // Closed foot and rounded shoulder in one continuous shell under the valve.
 shapes.extinguisher=lathe([[0,-.5],[.44,-.5],[.49,-.488],[.5,-.47],[.5,.37],[.46,.42],[.36,.46],[.22,.489],[.14,.5]],26)
 // Torn stage fabric. Both sides follow the same fold and ragged lower edge.
 shapes.tornVelvet=[]
 const hem=[.073,.058,.038,.045,.014,.032,.022,.007,.061,.026,.041]
 function velvetPoint(i,v,side){
   const u=i/10,a=u*TAU+.52*(1-v),amp=.32+.13*v
   const slope=amp*TAU*cos(a)
   const normal=norm([-slope,0,1]),tangent=norm([1,0,slope])
   const y=v-.5+hem[i]*(1-v)**4
   return vertex([(u-.5)*(1-.17*v),y,amp*sin(a)],mul(normal,side),tangent,u,y+.5)
 }
 for(const side of [1,-1])for(let i=0;i<10;i++)for(const v of [0,.28]){
   const top=v?1:.28
   const a=velvetPoint(i,v,side),b=velvetPoint(i+1,v,side)
   const c=velvetPoint(i+1,top,side),d=velvetPoint(i,top,side)
   shapes.tornVelvet.push(...(side>0?quad(a,b,c,d):quad(b,a,d,c)))
 }
 // Bath towel gathered at one peg. Widen the folds below the shoulder.
 shapes.towel=[]
 function towel(u,v,side){
   const x=u-.5,w=1-.88*v**5,a=u*TAU*3+.55*v
   const n=norm([-1.65*cos(a),0,1])
   return vertex([x*w,v-.5+.14*x*x*(1-2*v),.36*sin(a)*w],mul(n,side),[1,0,0],u,v)
 }
 for(const k of [1,-1])for(let i=0;i<18;i++)for(let j=0;j<4;j++){
   const a=towel(i/18,j/4,k),b=towel((i+1)/18,j/4,k),c=towel((i+1)/18,(j+1)/4,k),d=towel(i/18,(j+1)/4,k)
   shapes.towel.push(...(k>0?quad(a,b,c,d):quad(b,a,d,c)))
 }
 // Pleated curtain, hung from the top edge. Folds open towards the hem.
 shapes.curtain=[]
 const drape=(u,v,side)=>{
   const fold=x=>.5*(.55+.45*(1-v))*(sin(x*TAU*6.5)+.35*sin(x*TAU*3.1+2.*v)),d=(fold(u+.002)-fold(u-.002))/.004*.16,n=norm([-d,0,1])
   return vertex([u-.5,v-.5,fold(u)],mul(n,side),[1,0,0],u,v)
 }
 for(const k of [1,-1])for(let i=0;i<13;i++){const a=drape(i/13,0,k),q=drape((i+1)/13,0,k),c=drape((i+1)/13,1,k),e=drape(i/13,1,k);(shapes.drape??=[]).push(...(k>0?quad(a,q,c,e):quad(q,a,e,c)))}
 for(let i=0;i<78;i++)for(let j=0;j<4;j++)for(const k of [1,-1]){
   const a=drape(i/78,j/4,k),q=drape((i+1)/78,j/4,k),c=drape((i+1)/78,(j+1)/4,k),e=drape(i/78,(j+1)/4,k)
   shapes.curtain.push(...(k>0?quad(a,q,c,e):quad(q,a,e,c)))
 }
 // Table cloth: flat top, rounded corners, a hem that falls in soft uneven folds.
shapes.cloth=[]
const hang=(i,j)=>{
  const a=i/96*TAU,c=cos(a),d=sin(a),r=1/(Math.abs(c)**9+Math.abs(d)**9)**(1/9),f=j/4
  const fold=f*f*(.014*sin(a*23)+.011*sin(a*13+1)+.02*Math.abs(sin(a*2))),k=.5+fold+.012*f
  return [c*r*k,.5-f*(1+.09*sin(a*5+.7)),d*r*k]
}
for(let i=0;i<96;i++){
  const top=[[0,.5,0],hang(i+1,0),hang(i,0)].map(p=>vertex(p,[0,1,0],[1,0,0],p[0]+.5,p[2]+.5))
  shapes.cloth.push(...top.flat())
  for(let j=0;j<4;j++){
    const p=(u,v)=>{const q=hang(u,v),t=sub(hang(u+.2,v),hang(u-.2,v)),n=norm([t[2],0,-t[0]]),o=n[0]*q[0]+n[2]*q[2]<0?-1:1;return side=>vertex(q,mul(n,o*side),norm(t),u/96*4,v/4)}
    const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),e=p(i,j+1)
    shapes.cloth.push(...quad(a(1),b(1),c(1),e(1)),...quad(b(-1),a(-1),e(-1),c(-1)))
  }
}
parkMeshes(shapes);machineMeshes(shapes);ruinMeshes(shapes)
if(includeFurnishings)Object.assign(shapes,furnishings())
peopleMeshes(shapes)
return shapes
}
// Keep dense city details in the same precision as the GPU instance attributes.
class InstanceList {
 constructor(capacity){this.data=new Float32Array(capacity*20);this.used=0}
 push(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,t){
   let array=this.data,offset=this.used
   if(offset===array.length){
     // Grow by a quarter, keeping complete records of 20 floats.
     const extra=Math.max(1024,Math.ceil(offset/20/4))
     this.data=new Float32Array(offset+extra*20)
     this.data.set(array);array=this.data
   }
   array[offset++]=a;array[offset++]=b;array[offset++]=c;array[offset++]=d
   array[offset++]=e;array[offset++]=f;array[offset++]=g;array[offset++]=h
   array[offset++]=i;array[offset++]=j;array[offset++]=k;array[offset++]=l
   array[offset++]=m;array[offset++]=n;array[offset++]=o;array[offset++]=p
   array[offset++]=q;array[offset++]=r;array[offset++]=s;array[offset++]=t
   this.used=offset
 }
}
// Store an affine transform and material per instance. Local frames nest for machinery and doors.
export class Batch {
 constructor(capacity=null){this.capacity=capacity;this.sets={};this.flora=new Grove();this.origin=[0,0,0];this.axes=identity}
 // Seal after the last shape. Unused capacity is never drawn or uploaded.
 finishInstances(){
   for(const [key,list] of Object.entries(this.sets)){
     if(list instanceof InstanceList)this.sets[key]=list.data.subarray(0,list.used)
   }
 }
 group(x,y,z,r,build){
   const o=this.origin,a=this.axes
   this.origin=add(o,transform(a,[x,y,z]));this.axes=r.map(v=>transform(a,v))
   build()
   this.origin=o;this.axes=a
 }
 /** Remember a place to sit: chairs face their local -z. */
 seat(x=0,y=0,z=0,k=1){const p=add(this.origin,transform(this.axes,[x,y,z])),f=this.axes[2];(this.seats??=[]).push({x:p[0],y:p[1],z:p[2],yaw:Math.atan2(-f[0]*k,-f[2]*k)})}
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
     r=r===identity?a:[transform(a,r[0]),transform(a,r[1]),transform(a,r[2])]
   }
   const list=this.sets[mesh]??=this.capacity?.[mesh]?new InstanceList(this.capacity[mesh]):[],a=r[0],b=r[1],c=r[2]
   list.push(a[0]*w,a[1]*w,a[2]*w,m[4],b[0]*h,b[1]*h,b[2]*h,m[5],c[0]*d,c[1]*d,c[2]*d,m[6],x,y,z,m[7],m[0],m[1],m[2],m[3])
 }
 /** Plant a tree or shrub. Kinds and models are listed in flora.js. */
 tree(kind,x,y,z,height,options={}){
   // The city forest is already in world coordinates.
   if(this.axes===identity){
     this.flora.add(kind,x,y,z,height,options)
     return
   }
   const p=add(this.origin,transform(this.axes,[x,y,z])),turn=Math.atan2(this.axes[2][0],this.axes[2][2])
   this.flora.add(kind,...p,height,options.yaw==null?options:{...options,yaw:options.yaw+turn})
 }
 box(x,y,z,w,h,d,m,r){this.shape('box',x,y,z,w,h,d,m,r)}
 sign(x,y,z,w,h,id,r=identity,power=0){this.shape('sheet',x,y,z,w,h,.001,label(id,power),r)}
 cyl(x,y,z,r,h,m,a,mesh=r<.11?'pipe':r>.8?'drum':'tube'){this.shape(mesh,x,y,z,2*r,h,2*r,m,a)}
 link(p,q,w,m,d=0,mesh=null){
   const v=sub(q,p),len=Math.hypot(...v)
   if(len<.00001)return
   const y=mul(v,1/len),x=norm(cross(y,Math.abs(y[2])>.97?[1,0,0]:[0,0,1]))
   this.shape(mesh||(d?'box':w<.22?'pipe':'tube'),(p[0]+q[0])*.5,(p[1]+q[1])*.5,(p[2]+q[2])*.5,w,len,d||w,m,[x,y,cross(x,y)])
 }
 wire(p,q,sag,w,m,n=14){
   let a=p
   for(let i=1;i<=n;i++){const t=i/n,b=add(p,mul(sub(q,p),t));b[1]-=4*t*(1-t)*sag;this.link(a,b,w,m);a=b}
 }
}

// Reuse identical vertices within a local patch. A hash collision just emits
// a new vertex. Compare the raw words to preserve even signed zero.
export function indexRubble(points){
 const words=new Uint32Array(points.buffer,points.byteOffset,points.length)
 const recent=new Uint32Array(8192)
 const indices=new Uint32Array(points.length/11)
 let used=0
 for(let i=0,j=0;i<words.length;i+=11,j++){
   let hash=Math.imul(words[i],73856093)^Math.imul(words[i+1],19349663)^Math.imul(words[i+2],83492791)
   hash=(hash^hash>>>16)&8191
   const index=recent[hash]-1
   if(index>=0){
     const start=index*11
     let k=0
     while(k<11&&words[start+k]===words[i+k])k++
     if(k===11){indices[j]=index;continue}
   }
   const offset=used*11
   if(offset!==i)for(let k=0;k<11;k++)words[offset+k]=words[i+k]
   indices[j]=used
   recent[hash]=++used
 }
 return {vertices:points.subarray(0,used*11),indices:used<=65535?new Uint16Array(indices):indices}
}

// The worker and the synchronous fallback share the same mesh format.
// Keep small primitives in their original layout. Only transfer the used
// vertex range, even though indexRubble compacts a larger buffer in place.
export function packShapes(group){
 const known=new Map(),transfer=[]
 const list=Object.entries(group).map(([name,points])=>{
  if(!known.has(points)){
   let vertices=new Float32Array(points),indices=null
   if(vertices.length>=192*11&&vertices.length<=65535*11){
    const packed=indexRubble(vertices)
    if(packed.vertices.byteLength+packed.indices.byteLength<vertices.byteLength){
      vertices=packed.vertices.slice()
      indices=packed.indices
      transfer.push(indices.buffer)
    }else vertices.set(points)
   }
   known.set(points,{vertices,indices})
   transfer.push(vertices.buffer)
  }
  return [name,known.get(points)]
 })
 return {list,transfer}
}
