// A small software renderer to look at meshes without the engine.
import {execFileSync} from 'node:child_process'
/** parts: [{v,tri:[a,b,c..],uv:[per corner],tex,tint,alpha}] seen from eye towards at (metres or any unit). */
export function shoot(file,parts,{eye,at,w=500,h=800,fov=.4,light=[.45,.6,.75]}){
 const f=[0,1,2].map(k=>at[k]-eye[k]),fl=Math.hypot(...f),F=f.map(x=>x/fl),R=(r=>r.map(x=>x/Math.hypot(...r)))([-F[2],0,F[0]]),U=[R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0]]
 const px=new Uint8Array(w*h*3).fill(150),zb=new Float64Array(w*h).fill(1e9),ll=Math.hypot(...light),L=light.map(x=>x/ll)
 for(const p of parts){
  const n=p.v.length/3,N=new Float64Array(n*3),S=new Float64Array(n*3)
  for(let i=0;i<p.tri.length;i+=3){const [a,b,c]=[p.tri[i]*3,p.tri[i+1]*3,p.tri[i+2]*3],e=[0,1,2].map(k=>p.v[b+k]-p.v[a+k]),g=[0,1,2].map(k=>p.v[c+k]-p.v[a+k]),q=[e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]];for(const o of [a,b,c])for(let k=0;k<3;k++)N[o+k]+=q[k]}
  for(let i=0;i<n;i++){const d=[0,1,2].map(k=>p.v[i*3+k]-eye[k]),z=d[0]*F[0]+d[1]*F[1]+d[2]*F[2];S[i*3]=w/2+(d[0]*R[0]+d[1]*R[1]+d[2]*R[2])/z/fov*h;S[i*3+1]=h/2-(d[0]*U[0]+d[1]*U[1]+d[2]*U[2])/z/fov*h;S[i*3+2]=z;const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;for(let k=0;k<3;k++)N[i*3+k]/=l}
  for(let i=0;i<p.tri.length;i+=3){
   const [a,b,c]=[p.tri[i]*3,p.tri[i+1]*3,p.tri[i+2]*3],x0=S[a],y0=S[a+1],x1=S[b],y1=S[b+1],x2=S[c],y2=S[c+1],area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(!area||(area>0&&!p.both))continue
   for(let y=Math.max(0,Math.ceil(Math.min(y0,y1,y2)));y<=Math.min(h-1,Math.max(y0,y1,y2));y++)for(let x=Math.max(0,Math.ceil(Math.min(x0,x1,x2)));x<=Math.min(w-1,Math.max(x0,x1,x2));x++){
    const u=((x1-x)*(y2-y)-(x2-x)*(y1-y))/area,v=((x2-x)*(y0-y)-(x0-x)*(y2-y))/area,t=1-u-v;if(u<0||v<0||t<0)continue
    const z=S[a+2]*u+S[b+2]*v+S[c+2]*t,o=y*w+x;if(z>=zb[o])continue
    let col=p.tint||[1,1,1],T=[190,190,190,255]
    if(p.tex){const tu=p.uv[i*2]*u+p.uv[i*2+2]*v+p.uv[i*2+4]*t,tv=p.uv[i*2+1]*u+p.uv[i*2+3]*v+p.uv[i*2+5]*t,q=((Math.min(p.tex.h-1,Math.max(0,Math.floor((1-tv)*p.tex.h))))*p.tex.w+Math.min(p.tex.w-1,Math.max(0,Math.floor(tu*p.tex.w))))*4;T=p.tex.rgba.subarray(q,q+4);if(T[3]<110)continue}
    let d=0;for(let k=0;k<3;k++)d+=(N[a+k]*u+N[b+k]*v+N[c+k]*t)*L[k];if(p.both)d=Math.abs(d)
    zb[o]=z;const s=.38+.72*Math.max(0,d);for(let k=0;k<3;k++)px[o*3+k]=Math.min(255,T[k]*col[k]*s)
   }}
 }
 execFileSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',w+'x'+h,'-i','-','-q:v','2',file],{input:Buffer.from(px)})
}
/** Triangles and corner coordinates out of faces. */
export function flat(faces,t,keep=()=>true){const tri=[],uv=[];for(const f of faces){if(!keep(f))continue;for(let i=2;i<f.length;i++)for(const c of [f[0],f[i-1],f[i]]){tri.push(c[0]);uv.push(c[1]<0?0:t[c[1]*2],c[1]<0?0:t[c[1]*2+1])}}return {tri,uv}}
