// Quadric edge collapse. A corner always moves onto a neighbour, so every attribute stays valid.
/** ids: position of each corner vertex, pos: xyz per position, tri: vertex triples, goal: triangles wanted. */
export function simplify(ids,pos,tri,goal,{hold=()=>false}={}){
 const nP=pos.length/3,Q=Array.from({length:nP},()=>new Float64Array(10)),tris=[];for(let i=0;i<tri.length;i+=3)tris.push([tri[i],tri[i+1],tri[i+2]])
 const of=Array.from({length:nP},()=>new Set()),P=i=>[pos[i*3],pos[i*3+1],pos[i*3+2]],alive=tris.map(()=>true);let left=tris.length
 const plane=(a,b,c)=>{const e=b.map((x,k)=>x-a[k]),f=c.map((x,k)=>x-a[k]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n);return [n.map(x=>x/(l||1)),l]}
 const add=(q,n,d,w)=>{const v=[...n,d];let k=0;for(let i=0;i<4;i++)for(let j=i;j<4;j++)q[k++]+=v[i]*v[j]*w}
 const edges=new Map(),key=(a,b)=>a<b?a*nP+b:b*nP+a
 tris.forEach((t,i)=>{const p=t.map(v=>ids[v]);if(p[0]===p[1]||p[1]===p[2]||p[0]===p[2]){alive[i]=false;left--;return}const [n,l]=plane(...p.map(P)),d=-(n[0]*pos[p[0]*3]+n[1]*pos[p[0]*3+1]+n[2]*pos[p[0]*3+2]);for(let k=0;k<3;k++){add(Q[p[k]],n,d,l);of[p[k]].add(i);const e=key(p[k],p[(k+1)%3]);let q=edges.get(e);if(!q)edges.set(e,q=[]);q.push([i,k])}})
 // Open edges keep their outline.
 const rim=new Uint8Array(nP)
 for(const [,list] of edges)if(list.length===1){const [i,k]=list[0],t=tris[i],a=ids[t[k]],b=ids[t[(k+1)%3]],[n]=plane(...t.map(v=>P(ids[v]))),e=P(b).map((x,j)=>x-pos[a*3+j]),m=[e[1]*n[2]-e[2]*n[1],e[2]*n[0]-e[0]*n[2],e[0]*n[1]-e[1]*n[0]],l=Math.hypot(...m)||1,u=m.map(x=>x/l),d=-(u[0]*pos[a*3]+u[1]*pos[a*3+1]+u[2]*pos[a*3+2]);for(const v of [a,b]){add(Q[v],u,d,l*l*6);rim[v]=1}}
 const cost=(a,b)=>{const v=[...P(b),1];let s=0,k=0;for(let i=0;i<4;i++)for(let j=i;j<4;j++){s+=(Q[a][k]+Q[b][k])*v[i]*v[j]*(i===j?1:2);k++}return Math.abs(s)+1e-12*Math.hypot(...P(a).map((x,j)=>x-v[j]))}
 const heap=[],stamp=new Uint32Array(nP),push=x=>{let i=heap.push(x)-1;while(i){const p=i-1>>1;if(heap[p][0]<=x[0])break;heap[i]=heap[p];i=p}heap[i]=x},pop=()=>{const top=heap[0],x=heap.pop();if(heap.length){let i=0;for(;;){let c=i*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=x[0])break;heap[i]=heap[c];i=c}heap[i]=x}return top}
 const offer=(a,b)=>{if(!hold(a)&&!(rim[a]&&!rim[b]))push([cost(a,b),a,b,stamp[a],stamp[b]])}
 for(const e of edges.keys()){const a=Math.floor(e/nP),b=e%nP;offer(a,b);offer(b,a)}
 while(left>goal&&heap.length){
  const [,a,b,sa,sb]=pop();if(sa!==stamp[a]||sb!==stamp[b])continue
  // Which corner of b takes over each corner of a: the one across the shared triangle.
  const into=new Map();let bad=false
  for(const i of of[a]){const t=tris[i],va=t.find(v=>ids[v]===a),vb=t.find(v=>ids[v]===b);if(vb!==undefined&&!into.has(va))into.set(va,vb)}
  for(const i of of[a]){const t=tris[i],va=t.find(v=>ids[v]===a);if(!into.has(va)){bad=true;break}if(t.some(v=>ids[v]===b))continue
   const p=t.map(v=>P(ids[v])),q=t.map(v=>P(ids[v]===a?b:ids[v])),[n,l]=plane(...p),[m,k]=plane(...q);if(k<1e-12||l>1e-12&&n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<.2){bad=true;break}}
  if(bad||!into.size)continue
  for(const i of [...of[a]]){const t=tris[i];if(t.some(v=>ids[v]===b)){alive[i]=false;left--;for(const v of t)of[ids[v]].delete(i);continue}for(let k=0;k<3;k++)if(ids[t[k]]===a)t[k]=into.get(t[k]);of[a].delete(i);of[b].add(i)}
  for(let k=0;k<10;k++)Q[b][k]+=Q[a][k];rim[b]|=rim[a];stamp[a]++;stamp[b]++
  const near=new Set();for(const i of of[b])for(const v of tris[i])if(ids[v]!==b)near.add(ids[v]);for(const c of near){offer(c,b);offer(b,c)}
 }
 return tris.filter((_,i)=>alive[i]).flat()
}
