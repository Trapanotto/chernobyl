// Shared 64 m grid for static city geometry. Preserve insertion order in each cell.
const tileCoord=v=>Math.floor(v/64)
const tileKey=(i,j)=>i*65536+j
export const tile=(x,z)=>tileKey(tileCoord(x),tileCoord(z))
export function indexBounds(index,item,l,t,r,b){
 const right=tileCoord(r),bottom=tileCoord(b)
 for(let i=tileCoord(l);i<=right;i++)for(let j=tileCoord(t);j<=bottom;j++){
   const key=tileKey(i,j)
   if(!index.has(key))index.set(key,[])
   index.get(key).push(item)
 }
}
