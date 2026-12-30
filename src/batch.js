// Instance construction is independent of the mesh generators that use it.
import {Grove} from './flora.js'
import {add,sub,mul,cross,norm,identity,rot,transform} from './math.js'
export const color=c=>typeof c==='number' ? [c>>16,(c>>8)&255,c&255].map(v=>v/255) : c
export const surface=(c,tex=2,rough=.56,metal=.18,scale=1,glow=0)=>[...color(c),metal,tex,rough,glow,scale]
export const lit=(c,power)=>surface(c,12,.35,.1,1,power)
export const label=(id,light=0)=>surface(0xffffff,-1-id,.52,.02,1,light)
export const tint=(m,f)=>m.map((v,i)=>i<3?v*f:v)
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
