// Grid for static geometry, defaulting to 64 m city tiles. Preserve insertion order in each cell.
const tileCoord=(v,size)=>Math.floor(v/size)
const tileKey=(i,j)=>i*65536+j
export const tile=(x,z,size=64)=>tileKey(tileCoord(x,size),tileCoord(z,size))
export function indexBounds(index,item,l,t,r,b,size=64){
 const right=tileCoord(r,size),bottom=tileCoord(b,size)
 for(let i=tileCoord(l,size);i<=right;i++)for(let j=tileCoord(t,size);j<=bottom;j++){
   const key=tileKey(i,j)
   if(!index.has(key))index.set(key,[])
   index.get(key).push(item)
 }
}

/** Candidate outlines for a point query. Include the widest probe in the
 * margin, then apply the exact per-query shape test to the returned list. */
export function outlineLookup(outlines,margin,size=64){
 const grid=new Map(),empty=[]
 for(const item of outlines){
   indexBounds(grid,item,item.l-margin,item.t-margin,item.r+margin,item.b+margin,size)
 }
 return (x,z)=>grid.get(tile(x,z,size))??empty
}
