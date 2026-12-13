// Pack nearby instances together without changing any vertex positions. A
// group stays visible until its entire world-space box leaves one clip plane.
export function partition(data,side){
 const groups=new Map(),slots=[]
 for(let i=0;i<data.length;i+=20){
   const x=data[i+12],z=data[i+14],id=Math.floor(x/side)+65536*Math.floor(z/side)
   let g=groups.get(id)
   if(!g){
     g={min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity],size:0}
     groups.set(id,g)
   }
   for(let axis=0;axis<3;axis++){
     const r=.5*(Math.abs(data[i+axis])+Math.abs(data[i+axis+4])+Math.abs(data[i+axis+8]))+.02
     const pos=data[i+axis+12]
     if(pos-r<g.min[axis])g.min[axis]=pos-r
     if(pos+r>g.max[axis])g.max[axis]=pos+r
   }
   g.size++
   slots.push(g)
 }
 const out=new Float32Array(data.length)
 let head=0
 for(const g of groups.values()){
    g.start=g.write=head;head+=g.size*20
 }
 let i=0
 for(const g of slots){
   for(let j=0;j<20;j++)out[g.write++]=data[i++]
 }
 return {data:out,groups:[...groups.values()]}
}
export function visible({min,max},vp){
 for(let axis=0;axis<3;axis++)for(let s=-1;s<=1;s+=2){
    const a=vp[3]+s*vp[axis],b=vp[7]+s*vp[4+axis],c=vp[11]+s*vp[8+axis]
    const far=a*(a<0?min:max)[0]+b*(b<0?min:max)[1]+c*(c<0?min:max)[2]
    if(far+vp[15]+s*vp[12+axis]<0)return false
 }
 return true
}
