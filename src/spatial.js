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

/** Candidate outlines for a point query. Include the widest probe in the
 * margin, then apply the exact per-query shape test to the returned list. */
export function outlineLookup(outlines,margin){
 const grid=new Map(),empty=[]
 for(const item of outlines){
   indexBounds(grid,item,item.l-margin,item.t-margin,item.r+margin,item.b+margin)
 }
 return (x,z)=>grid.get(tile(x,z))??empty
}
