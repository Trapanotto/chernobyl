export const PI=Math.PI, TAU=2*PI, sin=Math.sin, cos=Math.cos
// Nearly all vectors have three parts. Written out, building the scenes takes noticeably less time.
export const add=(a,b)=>a.length===3?[a[0]+b[0],a[1]+b[1],a[2]+b[2]]:a.map((v,i)=>v+b[i])
export const sub=(a,b)=>a.length===3?[a[0]-b[0],a[1]-b[1],a[2]-b[2]]:a.map((v,i)=>v-b[i])
export const mul=(a,b)=>a.length===3?[a[0]*b,a[1]*b,a[2]*b]:a.map(v=>v*b)
export const dot=(a,b)=>a.length===3?a[0]*b[0]+a[1]*b[1]+a[2]*b[2]:a.reduce((s,v,i)=>s+v*b[i],0)
export const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
export const norm=a=>mul(a,1/(Math.hypot(...a)||1))
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export const mix=(a,b,t)=>a+(b-a)*t
export function rng(seed) {return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}}
export function product(a,b){
 const c=new Float32Array(16)
 for(let j=0;j<16;j+=4)for(let i=0;i<4;i++) c[i+j]=a[i]*b[j]+a[i+4]*b[j+1]+a[i+8]*b[j+2]+a[i+12]*b[j+3]
 return c
}
export function view(eye,direction,up=[0,1,0]){
 const z=norm(mul(direction,-1)),x=norm(cross(up,z)),y=cross(z,x)
 return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]
}
export function perspective(angle,aspect,n=.045,f=360){
 const t=1/Math.tan(angle/2)
 return [t/aspect,0,0,0,0,t,0,0,0,0,(n+f)/(n-f),-1,0,0,2*n*f/(n-f),0]
}
export function ortho(r,n,f){
 return [1/r,0,0,0,0,1/r,0,0,0,0,2/(n-f),0,0,0,(f+n)/(n-f),1]
}
export const identity=[[1,0,0],[0,1,0],[0,0,1]]
export function rot(y=0,x=0,z=0){
 const a=cos(y),b=sin(y),c=cos(x),d=sin(x),e=cos(z),f=sin(z)
 return [[a*e+b*d*f,c*f,a*d*f-b*e],[b*d*e-a*f,c*e,b*f+a*d*e],[b*c,-d,a*c]]
}
export function transform(m,v){
 const a=m[0],b=m[1],c=m[2],x=v[0],y=v[1],z=v[2]
 return [a[0]*x+b[0]*y+c[0]*z,a[1]*x+b[1]*y+c[1]*z,a[2]*x+b[2]*y+c[2]*z]
}
