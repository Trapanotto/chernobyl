// Banks between the mapped outline of a water body and its lowered surface.
// Everything lies inside the outline, so walking limits remain unchanged.
import {norm,cross,rng} from './math.js'
const {max}=Math
const inward=p=>{let a=0;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)a+=p[j]*p[i+1]-p[i]*p[j+1];return a>0?1:-1}
/** Outline with intermediate points and mitred normals towards the water. */
export function outline(p,step=5){
 const s=inward(p),pts=[]
 for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
  const dx=p[i]-p[j],dz=p[i+1]-p[j+1],len=Math.hypot(dx,dz);if(len<.01)continue
  const n=Math.max(1,Math.round(len/step))
  for(let k=0;k<n;k++)pts.push({x:p[j]+dx*k/n,z:p[j+1]+dz*k/n,nx:-dz/len*s,nz:dx/len*s})
 }
 return pts.map((q,i)=>{
  const o=pts[(i+pts.length-1)%pts.length];let x=q.nx+o.nx,z=q.nz+o.nz;const l=Math.hypot(x,z)||1,k=Math.min(1.6,1/Math.max(.4,(q.nx*x+q.nz*z)/l))
  return {x:q.x,z:q.z,nx:x/l*k,nz:z/l*k}
 })
}
/** Lay a sloping strip along the outline. `profile` is a list of [inset, height]. */
export function banks(b,p,profile,material,{step=5,uneven=.4,seed=1}={}){
 const pts=outline(p,step),R=rng(seed*977+pts.length)
 const rows=pts.map(q=>{const w=(R()-.5)*uneven;return profile.map(([d,y],k)=>{const e=k?d*(1+w)+(R()-.5)*uneven*.5:d-.12;return [q.x+q.nx*e,y+(k&&k<profile.length-1?(R()-.5)*uneven*.22:0),q.z+q.nz*e]})})
 const face=(a,c,d)=>{
  let u=c.map((v,i)=>v-a[i]),v=d.map((k,i)=>k-a[i]),n=norm(cross(v,u))
  if(n[1]<0){[u,v]=[v,u];n=n.map(k=>-k)}
  b.shape('patch',...a,1,1,1,material,[u,n,v])
 }
 for(let i=0;i<rows.length;i++){
  const a=rows[i],c=rows[(i+1)%rows.length]
  for(let k=1;k<profile.length;k++){face(a[k-1],c[k-1],a[k]);face(c[k-1],c[k],a[k])}
 }
}
/** Reed and willow scrub follow natural banks in uneven stands. */
export function* reeds(b,p,{level,late,noise,open=()=>false,built=()=>false}){
 const R=rng(4471+p.length)
 let scanned=0
 for(const q of outline(p,.85)){
  if(++scanned%512===0)yield
  const stand=noise(q.x/21,q.z/21,12)*.7+noise(q.x/6,q.z/6,13)*.3
  if(stand<.4||open(q.x,q.z))continue
  const rows=1+Math.floor((stand-.36)*9)
  for(let k=0;k<rows;k++){
   // Belts thin out towards their ends.
   if(R()<.22+max(0,.56-stand)*3.2)continue
   const d=1.4+k*.72+R()*.6,x=q.x+q.nx*d+(R()-.5)*.9,z=q.z+q.nz*d+(R()-.5)*.9
   b.tree('reed',x,Math.max(level-.75,-.05-d*.42),z,(1.7+R()*1.1)*(.75+.4*stand),{seed:R()*97,autumn:late?.62:.4,tint:[.8+.2*R(),.8+.16*R(),.72+.14*R()]})
  }
  const x=q.x-q.nx*(1+R()*2),z=q.z-q.nz*(1+R()*2)
  if(R()<.055&&!built(x,z))b.tree('shrub',x,-.06,z,1.5+R()*2.4,{seed:R()*97,autumn:late?.35*R():0})
 }
}
