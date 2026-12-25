// Turns the CC0 data of MakeHuman into the people of this walk: node tools/people/pack.mjs <program folder> <asset folder>
// Writes assets/people/people.bin.gz (shapes with skeleton weights) and the picture layers next to it. Needs ffmpeg.
import {writeFileSync,mkdirSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {gzipSync} from 'node:zlib'
import {join} from 'node:path'
import {library} from './makehuman.mjs'
import {simplify} from './simplify.mjs'
const [,,program,pack,only='']=process.argv,out=new URL('../../assets/people/',import.meta.url),L=library(program,pack)
mkdirSync(out,{recursive:true})
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),step=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const sub=(a,b)=>a.map((x,k)=>x-b[k]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
// ---- Skeleton: the many bones of the source fall into fifteen.
export const bones=['hips','chest','head','upperR','upperL','foreR','foreL','handR','handL','thighR','thighL','shinR','shinL','footR','footL']
const share=name=>{
 const side=name.endsWith('.L')?1:0,n=name.replace(/\.[LR]$/,'')
 if(n==='root'||n==='pelvis')return [[0,1]]
 if(n==='spine05')return [[0,.75],[1,.25]];if(n==='spine04')return [[0,.35],[1,.65]]
 if(/^(spine|breast|clavicle)/.test(n))return [[1,1]];if(n==='shoulder01')return [[1,.62],[3+side,.38]]
 if(n==='neck01')return [[1,.72],[2,.28]];if(n==='neck02')return [[1,.42],[2,.58]];if(n==='neck03')return [[1,.15],[2,.85]]
 if(/^upperarm/.test(n))return [[3+side,1]];if(n==='lowerarm01')return [[5+side,1]];if(n==='lowerarm02')return [[5+side,.82],[7+side,.18]]
 if(/^(wrist|metacarpal|finger)/.test(n))return [[7+side,1]];if(/^upperleg/.test(n))return [[9+side,1]];if(/^lowerleg/.test(n))return [[11+side,1]]
 if(/^(foot|toe)/.test(n))return [[13+side,1]];return [[2,1]]
}
const nBase=L.base.v.length/3,W=Array.from({length:nBase},()=>new Float32Array(15))
for(const [name,list] of Object.entries(L.weights))for(const [b,f] of share(name))for(const [i,w] of list)W[i][b]+=w*f
// Helper points of the base mesh carry no weights of their own everywhere: whoever has none belongs to the hips.
for(const w of W){const s=w.reduce((a,b)=>a+b,0);if(s>0)for(let k=0;k<15;k++)w[k]/=s;else w[0]=1}
const blend=pins=>pins.map(p=>{const w=new Float32Array(15);for(let j=0;j<3;j++){const f=Math.max(0,p[3+j]);for(let k=0;k<15;k++)w[k]+=W[p[j]][k]*f}const s=w.reduce((a,b)=>a+b,0)||1;return w.map(x=>x/s)})
/** Relaxed hands: every finger bends at its three joints. */
function relax(v){
 for(const s of ['L','R']){
  const knuckles=sub(L.head(v,'finger5-1.'+s),L.head(v,'finger2-1.'+s))
  for(let f=1;f<=5;f++){
   const dir=norm(sub(L.head(v,'finger'+f+'-2.'+s),L.head(v,'finger'+f+'-1.'+s)));let axis=norm(knuckles);const palm=norm(cross(dir,axis))
   axis=norm(cross(palm,dir));const bend=(f===1?[.05,.18,.25]:[.34+.05*f,.42+.04*f,.3]).map(a=>a*(s==='L'?1:-1))
   for(let j=0;j<3;j++){
    const pivot=L.head(v,'finger'+f+'-'+(j+1)+'.'+s),c=Math.cos(bend[j]),n=Math.sin(bend[j]),sum=new Map()
    for(let q=j+1;q<=3;q++)for(const [i,w] of L.weights['finger'+f+'-'+q+'.'+s])sum.set(i,(sum.get(i)||0)+w)
    // The helper cubes that mark the joints further out have to come along.
    for(let q=j+1;q<=3;q++)for(const e of ['head','tail'])if(!(q===j+1&&e==='head'))for(const i of L.rig.joints['finger'+f+'-'+q+'.'+s+'____'+e]??[])sum.set(i,1)
    for(const [i,w] of sum){const p=[0,1,2].map(k=>v[i*3+k]-pivot[k]),x=cross(axis,p),d=dot(axis,p)*(1-c);for(let k=0;k<3;k++)v[i*3+k]+=w*(p[k]*c+x[k]*n+axis[k]*d-p[k])}
   }}}
 return v
}
// ---- Bodies. Lengths leave here in metres.
const U=.1
function skeleton(v,sole){
 const h=n=>L.head(v,n),mid=(a,b)=>a.map((x,k)=>(x+b[k])/2),R={}
 const hipR=h('upperleg01.R'),hipL=h('upperleg01.L'),root=mid(hipR,hipL);root[1]+=.1
 const legs=['R','L'].map(s=>({hip:h('upperleg01.'+s),knee:h('lowerleg01.'+s),ankle:h('foot.'+s),toe:h('toe2-1.'+s)})),arms=['R','L'].map(s=>({top:h('upperarm01.'+s),elbow:h('lowerarm01.'+s),wrist:h('wrist.'+s),finger:h('finger3-1.'+s),thumb:h('finger1-2.'+s)})),neck=h('neck01')
 const basis=(dir,ref)=>{const y=norm(dir).map(x=>-x),d=dot(y,ref),z=norm(ref.map((x,k)=>x-y[k]*d));return [cross(y,z),y,z]},I=[[1,0,0],[0,1,0],[0,0,1]],F=[0,0,1]
 const bind=[[I,root],[I,root],[I,neck]]
 for(const a of arms)bind.push([basis(sub(a.elbow,a.top),F),a.top]);for(const a of arms)bind.push([basis(sub(a.wrist,a.elbow),F),a.elbow])
 for(const a of arms)bind.push([basis(sub(a.finger,a.wrist),sub(a.thumb,a.wrist)),a.wrist])
 for(const l of legs)bind.push([basis(sub(l.knee,l.hip),F),l.hip]);for(const l of legs)bind.push([basis(sub(l.ankle,l.knee),F),l.knee])
 for(const l of legs){const z=norm([l.toe[0]-l.ankle[0],0,l.toe[2]-l.ankle[2]]);bind.push([[cross([0,1,0],z),[0,1,0],z],l.ankle])}
 const len=(a,b)=>Math.hypot(...sub(a,b))*U,rel=p=>sub(p,root).map(x=>x*U),l=legs[1],a=arms[1]
 return {bind:bind.map(([m,o])=>[...m.flat(),...o.map(x=>x*U)].map(x=>+x.toFixed(5))),thigh:len(l.hip,l.knee),shin:len(l.knee,l.ankle),foot:(l.ankle[1]-sole)*U,hip:rel(l.hip),shoulder:rel(a.top),upper:len(a.top,a.elbow),fore:len(a.elbow,a.wrist),neck:rel(neck)}
}
const near=(b,f)=>({...b,more:{...b.more,...f}})
const bodies={
 man:{sex:'male',ages:{young:.72,old:.28},weight:.08},woman:{sex:'female',ages:{young:.74,old:.26},weight:.12},
 gran:{sex:'female',ages:{young:.25,old:.75},weight:.45},boy:{sex:'male',ages:{child:1}},girl:{sex:'female',ages:{child:1}}
}
/** Faces: how each one departs from the body it belongs to, and which skin it wears. */
const faces={
 man:[{skin:0,ages:{young:.95,old:.05},f:{'nose/nose-scale-horiz-incr':.2,'chin/chin-width-incr':.3}},
  {skin:1,f:{'nose/nose-hump-incr':.5,'chin/chin-prominent-incr':.35,'head/head-rectangular':.5,'eyes/*-eye-eyefold-down':.5}},
  {skin:1,weight:.65,f:{'head/head-round':.6,'nose/nose-volume-incr':.6,'nose/nose-width3-incr':.4,'mouth/mouth-upperlip-volume-decr':.5}},
  {skin:2,ages:{young:.25,old:.75},f:{'nose/nose-point-down':.5,'cheek/*-cheek-inner-decr':.6,'mouth/mouth-upperlip-height-decr':.4}},
  {skin:0,weight:-.35,f:{'head/head-oval':.5,'nose/nose-curve-concave':.4,'cheek/*-cheek-bones-incr':.6,'chin/chin-triangle':.4}},
  {skin:1,f:{'head/head-square':.5,'nose/nose-width2-incr':.5,'forehead/forehead-nubian-incr':.3,'chin/chin-cleft-incr':.5,'mouth/mouth-scale-horiz-incr':.4}}],
 woman:[{skin:3,ages:{young:1},f:{'head/head-oval':.4}},{skin:3,ages:{young:.9,old:.1},f:{'cheek/*-cheek-bones-incr':.6,'nose/nose-curve-concave':.5,'chin/chin-triangle':.4}},
  {skin:4,f:{'nose/nose-hump-incr':.3,'head/head-round':.4,'mouth/mouth-scale-horiz-incr':.3}},{skin:4,weight:.7,ages:{young:.6,old:.4},f:{'head/head-round':.6,'nose/nose-volume-incr':.4}}],
 gran:[{skin:5,f:{'nose/nose-point-down':.3}},{skin:5,weight:.8,f:{'head/head-round':.5,'nose/nose-volume-incr':.5}}],
 boy:[{skin:3,f:{'nose/nose-curve-concave':.4}}],girl:[{skin:3,f:{'head/head-round':.3}}]
}
// ---- Picture layers.
const SIZE=1024,layers=[],raster=file=>L.picture(file,2048)
const find=(dir,re)=>{const d=join(pack,dir);return join(d,readdirSync(d).find(f=>re.test(f)))}
const layer=name=>{const l={name,px:new Uint8Array(SIZE*SIZE*4)};for(let i=3;i<l.px.length;i+=4)l.px[i]=255;layers.push(l);return layers.length-1}
/** Copy a picture into a tile, reading each target pixel as the mean of four samples. */
function tile(k,src,[x0,y0,w,h],shade=(r,g,b,a)=>[r,g,b,a],from=(u,v)=>[u,v]){
 const {px}=layers[k];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const s=[0,0,0,0];let n=0
  for(const [i,j] of [[.25,.25],[.75,.25],[.25,.75],[.75,.75]]){const [u,v]=from((x+i)/w,(y+j)/h),o=(clamp(Math.floor(v*src.h),0,src.h-1)*src.w+clamp(Math.floor(u*src.w),0,src.w-1))*4,a=src.rgba[o+3]/255+.002;n+=a;for(let q=0;q<3;q++)s[q]+=src.rgba[o+q]*a;s[3]+=src.rgba[o+3]/4}
  const c=shade(s[0]/n,s[1]/n,s[2]/n,s[3]),o=((y0+y)*SIZE+x0+x)*4;for(let q=0;q<4;q++)px[o+q]=clamp(Math.round(c[q]),0,255)}
}
// The head takes the right third of a skin. It gets half of the layer, the body the other half.
const bodyShare=.635,skinU=u=>u<bodyShare?u/bodyShare*.5:.5+(u-bodyShare)/(1-bodyShare)*.5,skinBack=u=>u<.5?u*2*bodyShare:bodyShare+(u-.5)*2*(1-bodyShare)
for(const s of ['young_caucasian_male','middleage_caucasian_male','old_caucasian_male','young_caucasian_female','middleage_caucasian_female','old_caucasian_female']){const k=layer(s),src=raster(find('skins/'+s,/diffuse\.png/));let sum=0,n=0;for(let y=.1;y<.9;y+=.02)for(let x=.68;x<.98;x+=.01){const o=(Math.floor(y*src.h)*src.w+Math.floor(x*src.w))*4,l=src.rgba[o]*.3+src.rgba[o+1]*.6+src.rgba[o+2]*.1;if(l>70){sum+=l;n++}}const gain=clamp(162/(sum/n),.85,1.4);console.log(s,(sum/n).toFixed(0));tile(k,src,[0,0,1024,1024],(a,b,c)=>[a*gain,b*gain,c*gain,255],(u,v)=>[skinBack(u),v])}
const spots={}
// Strands for the hairstyles formed here: v runs from the root to the tip, both ends are frayed, left and right fit together.
const strands=(()=>{const w=1024,h=1024,rgba=new Uint8Array(w*h*4);let q=7;const rnd=()=>(q=q*16807%2147483647)/2147483647,table=n=>Array.from({length:n},rnd),bands=[[24,.3],[90,.3],[310,.4]].map(([n,a])=>[n,a,table(n)]),ends=table(420),roots=table(420)
 const at=(t,x)=>{const n=t.length,i=Math.floor(x),f=x-i,g=f*f*(3-2*f);return t[(i%n+n)%n]*(1-g)+t[((i+1)%n+n)%n]*g}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=1-(y+.5)/h,u=(x+.5)/w+.006*Math.sin(v*9)+.003*Math.sin(v*23+2);let l=0;for(const [n,a,t] of bands)l+=a*at(t,u*n)
  const o=(y*w+x)*4,c=118*(.45+1.1*l);rgba[o]=rgba[o+1]=rgba[o+2]=c;rgba[o+3]=255*step(-.012,.05,v-.03*at(roots,u*420))*step(-.012,.05,1-v-.045*at(ends,u*420))}
 return {w,h,rgba}})()
const hairs=['short02','short04','','short01','strands','ponytail01','','afro01']
hairs.forEach((name,i)=>{if(!name)return;const k=6+(i>>2);if(!layers[k])layer('hair'+(i>>2));const src=name==='strands'?strands:raster(find('hair/'+name,/diffuse\.png/)),r=[i%2*512,(i%4>>1)*512,512,512];let sum=0,n=0;for(let q=0;q<src.rgba.length;q+=64)if(src.rgba[q+3]>128){sum+=(src.rgba[q]*.3+src.rgba[q+1]*.6+src.rgba[q+2]*.1);n++}const gain=118/(sum/n);tile(k,src,r,(a,b,c,d)=>{const l=(a*.3+b*.6+c*.1)*gain;return [l,l,l,d]});spots['hair/'+name]=[k,r]})
{const k=layer('small');['brownlight','grey','bluegreen'].forEach((n,i)=>{const r=[i*256,0,256,256];tile(k,raster(join(pack,'eyes/materials/'+n+'_eye.png')),r);spots['eye'+i]=[k,r]})
 ;['001','004','006','005'].forEach((n,i)=>{const r=[i*256,256,256,256];tile(k,raster(join(pack,'eyebrows/eyebrow'+n+'/eyebrow'+n+'.png')),r,(a,b,c,d)=>[190,190,190,d*.85]);spots['brow'+i]=[k,r]})
 const r=[768,0,256,256];tile(k,raster(find('eyelashes/eyelashes02',/\.png$/)),r,(a,b,c,d)=>[60,60,60,d*.7]);spots.lash=[k,r]
 const shoe=raster(find('clothes/shoes03',/diffuse/)),q=[0,512,512,512];tile(k,shoe,q,(a,b,c)=>{const l=Math.min(255,(a+b+c)/3*6+40);return [l,l,l,255]});spots['clothes/shoes03']=[k,q]
 const pump=raster(find('clothes/shoes04',/diffuse/)),t=[512,512,512,512];tile(k,pump,t,(a,b,c)=>{const l=Math.min(255,(a+b+c)/3*2.6+20);return [l,l,l,255]});spots['clothes/shoes04']=[k,t]}
for(const name of ['male_casualsuit03','male_casualsuit05','male_worksuit01','female_elegantsuit01','female_casualsuit01']){
 // Cloth: slope of the folds in red and green, hollows in blue. The colour is chosen later.
 const k=layer(name),all=[0,0,1024,1024],n=raster(find('clothes/'+name,/normal/)),ao=raster(find('clothes/'+name,/_ao/));tile(k,n,all);const keep=layers[k].px.slice();tile(k,ao,all);const px=layers[k].px;for(let i=0;i<px.length;i+=4){px[i+2]=px[i];px[i]=keep[i];px[i+1]=keep[i+1]}
 if(name==='male_worksuit01'){const d=raster(find('clothes/'+name,/diffuse/)),b=px.slice();tile(k,d,all);for(let i=0;i<px.length;i+=4){const l=clamp((px[i]*.3+px[i+1]*.6+px[i+2]*.1)/120,.5,1.12);px[i]=b[i];px[i+1]=b[i+1];px[i+2]=clamp(b[i+2]*(l>1?1:l),0,255)}}
 spots['clothes/'+name]=[k,all]}
{const k=layer('suit'),r=[0,0,1024,1024];tile(k,raster(find('clothes/male_elegantsuit01',/diffuse/)),r,(a,b,c)=>{const l=(a+b+c)/3;return l<75?[a*3.1,b*3.1,c*3.1,255]:[a,b,c,255]});spots['clothes/male_elegantsuit01']=[k,r]}
// Beyond 2 there is no picture, only plain cloth: added hems and caps.
const place=(name,u,v)=>{if(u>=2)return [u,v];const [k,[x,y,w,h]]=spots[name];return [(x+clamp(u,0,1)*w)/SIZE,(y+(1-clamp(v,0,1))*h)/SIZE]}
// ---- Pieces.
const pieces=[]
function smooth(v,faces){const N=new Float64Array(v.length);for(const f of faces)for(let i=2;i<f.length;i++){const [a,b,c]=[f[0][0]*3,f[i-1][0]*3,f[i][0]*3],e=[0,1,2].map(k=>v[b+k]-v[a+k]),g=[0,1,2].map(k=>v[c+k]-v[a+k]),q=cross(e,g);for(const o of [a,b,c])for(let k=0;k<3;k++)N[o+k]+=q[k]}for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;for(let k=0;k<3;k++)N[i+k]/=l}return N}
/** levels: triangles wanted for the three distances. */
function piece(name,layerIndex,v,N,w,faces,at,levels){
 const map=new Map(),ids=[],uv=[],tri=[]
 for(const f of faces)for(let i=2;i<f.length;i++)for(const [p,t] of [f[0],f[i-1],f[i]]){const key=p*1e6+t;let q=map.get(key);if(q===undefined){map.set(key,q=ids.length);ids.push(p);uv.push(at(t))}tri.push(q)}

 // Neighbours follow each other: that packs better, and the card draws it faster.
 const chain=t=>{const of=new Map();t.forEach((v,i)=>{let l=of.get(v);if(!l)of.set(v,l=[]);l.push(i/3|0)});const done=new Uint8Array(t.length/3),out=[],recent=[];let seek=0
  for(let n=0;n<done.length;n++){let best=-1,top=0;for(let r=recent.length-1;r>=Math.max(0,recent.length-14);r--)for(const i of of.get(recent[r]))if(!done[i]){let s=0;for(let k=0;k<3;k++){const w=recent.lastIndexOf(t[i*3+k]);if(w>=0&&w>=recent.length-24)s+=3+(24-recent.length+w)/24}if(s>top){top=s;best=i}}
   if(best<0){while(done[seek])seek++;best=seek}done[best]=1;for(let k=0;k<3;k++){const v=t[best*3+k];out.push(v);recent.push(v)}if(recent.length>400)recent.splice(0,300)}return out}
 // Simpler versions keep a part of the points, so all of them share one list. The first version sets its order.
 let now=tri;const used=new Map(),list=[],index=levels.map(goal=>{
  if(goal&&now.length/3>goal)now=simplify(ids,v,now,goal)
  return chain(now).map(i=>{let q=used.get(i);if(q===undefined){used.set(i,q=list.length);list.push(i)}return q})})
  pieces.push({name,layer:layerIndex,index,vertices:list.map(i=>{const p=ids[i],ws=[...w[p]].map((x,b)=>[x,b]).sort((a,b)=>b[0]-a[0]).slice(0,4),s=ws.reduce((a,b)=>a+b[0],0)||1;return {p:[v[p*3]*U,v[p*3+1]*U,v[p*3+2]*U],n:[N[p*3],N[p*3+1],N[p*3+2]],uv:uv[i],b:ws.map(x=>x[1]),w:ws.map(x=>x[0]/s)}})})
}
const components=g=>{const par=[...Array(g.v.length/3).keys()],find=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i};for(const f of g.faces)for(const c of f)par[find(c[0])]=find(f[0][0]);const m=new Map();for(const f of g.faces){const r=find(f[0][0]);if(!m.has(r))m.set(r,[]);m.get(r).push(f)}return [...m.values()].sort((a,b)=>b.length-a.length)}
/** Lengthen a garment from its open lower edge down to y, wider towards the hem, with folds. */
function lengthen(g,v,w,part,bottom,{flare=.3,folds=9,knee,leg:hang=.86,rows=9}){
 const edge=new Map(),count=new Map();for(const f of part)for(let i=0;i<f.length;i++){const a=f[i][0],b=f[(i+1)%f.length][0],k=a<b?a+'_'+b:b+'_'+a;count.set(k,(count.get(k)||0)+1);edge.set(k,[a,b])}
 const next=new Map();for(const [k,n] of count)if(n===1){const [a,b]=edge.get(k);next.set(a,b)}
 let best=null;const seen=new Set();for(const s of next.keys()){if(seen.has(s))continue;const loop=[];let i=s;while(i!==undefined&&!seen.has(i)){seen.add(i);loop.push(i);i=next.get(i)}const y=loop.reduce((q,i)=>q+v[i*3+1],0)/loop.length;if(loop.length>12&&(!best||y<best.y))best={y,loop}}
 const {loop}=best,V=[...v],Wt=[...w],c=[0,2].map(k=>loop.reduce((q,i)=>q+v[i*3+k],0)/loop.length),faces=[],t0=g.t.length/2,n=loop.length,T=(r,j)=>t0+r*(n+1)+j
 let far=0;const along=[0];for(let j=0;j<n;j++){const a=loop[j]*3,b=loop[(j+1)%n]*3;along.push(far+=Math.hypot(v[a]-v[b],v[a+2]-v[b+2]))}
 const drop=v[loop[0]*3+1]-bottom;for(let r=0;r<=rows;r++)for(let j=0;j<=n;j++)g.t.push(2+along[j]*.03,r/rows*drop*.03)
 let last=loop
 for(let r=1;r<=rows;r++){const s=r/rows,row=loop.map((i,j)=>{const x=v[i*3]-c[0],z=v[i*3+2]-c[1],l=Math.hypot(x,z),a=Math.atan2(x,z),f=1+flare*s+.035*s*Math.sin(a*folds+1.3)+.02*s*Math.sin(a*(folds*2+1)),y=v[i*3+1]+(bottom-v[i*3+1])*s,q=V.length/3;V.push(c[0]+x*f,y,c[1]+z*f)
   const side=step(-.55*l,.55*l,x),leg=hang*step(0,.75,s),under=knee?step(knee+.6,knee-1.2,y)*.75:0,q0=new Float32Array(15),keep=w[i];for(let b=0;b<15;b++)q0[b]=keep[b]*(1-leg);q0[10]+=leg*side*(1-under);q0[9]+=leg*(1-side)*(1-under);q0[12]+=leg*side*under;q0[11]+=leg*(1-side)*under;Wt.push(q0);return q})
  for(let j=0;j<loop.length;j++){const k=(j+1)%loop.length;faces.push([[last[k],T(r-1,j+1)],[last[j],T(r-1,j)],[row[j],T(r,j)],[row[k],T(r,j+1)]])}
  last=row}
 return {v:new Float64Array(V),w:Wt,faces:[...part,...faces]}
}
/** Outermost point of some clothes along a ray, with the bones that move it. Sleeves do not count. */
function onto(sources){
 const tris=[];for(const {p,w,faces} of sources)for(const f of faces)for(let i=2;i<f.length;i++){const q=[f[0][0],f[i-1][0],f[i][0]];if(q.some(j=>{let s=0;for(let b=3;b<9;b++)s+=w[j][b];return s>.55}))continue
  const [a,b,c]=q.map(j=>[p[j*3],p[j*3+1],p[j*3+2]]);tris.push([a,sub(b,a),sub(c,a),q.map(j=>w[j])])}
 return (o,d)=>{let best=null;for(const [a,e,g,w] of tris){const h=cross(d,g),k=dot(e,h);if(Math.abs(k)<1e-9)continue;const s=sub(o,a),u=dot(s,h)/k;if(u<-1e-4||u>1.0001)continue;const q=cross(s,e),r=dot(d,q)/k;if(r<-1e-4||u+r>1.0001)continue;const t=dot(g,q)/k;if(t>0&&(!best||t>best.t))best={t,u,r,w}}
  if(!best)return null;const {t,u,r,w}=best;return {t,w:Float32Array.from({length:15},(_,b)=>w[0][b]*(1-u-r)+w[1][b]*u+w[2][b]*r)}}
}
/** Sheets of cloth or hair laid as grids; they face away from the point given. */
function sewing(){
 const V=[],w=[],T=[],F=[]
 const sheet=(n,m,at,from,both)=>{const o=V.length/3,own=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const {p,w:q,t}=at(i/n,j/m);V.push(...p);w.push(q);T.push(t??[2+p[0]*.12+p[2]*.05,p[1]*.12+1])}
  let turn=0;for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=o+j*(n+1)+i,q=[a,a+1,a+n+2,a+n+1],P=q.map(k=>V.slice(k*3,k*3+3));turn+=dot(cross(sub(P[2],P[0]),sub(P[3],P[1])),sub(P[0],from));own.push(q.map(k=>[k,k]))}
  const right=turn<0?own.map(f=>f.slice().reverse()):own;F.push(...right);if(both){const back=V.length/3-o,x=V.length/3;V.push(...V.slice(o*3));w.push(...w.slice(o));T.push(...T.slice(o));F.push(...right.map(f=>f.map(([k])=>[k-o+x,k-o+x]).reverse()))}}
 return {sheet,finish:(name,layer,levels,at=t=>t)=>{const P=new Float64Array(V);piece(name,layer,P,smooth(P,F),w,F,t=>at(T[t]),levels)}}
}
const table={}
for(const [kind,shape] of Object.entries(bodies)){
 if(only&&!only.split(',').includes(kind))continue
 const v=relax(L.body(shape)),male=kind==='man'||kind==='boy',child=kind==='boy'||kind==='girl',skinAt=t=>[skinU(L.base.t[t*2]),1-L.base.t[t*2+1]]
 const shoe=male||child?'clothes/shoes03':'clothes/shoes04',sg=L.garment(shoe),sv=sg.fit(v),sole=sv.reduce((m,y,i)=>i%3===1?Math.min(m,y):m,1e9),rig=skeleton(v,sole)
 let top=-1e9;for(let i=0;i<13380;i++)top=Math.max(top,v[i*3+1]);rig.height=(top-sole)*U
 {const o=L.head(v,'neck01'),eye=L.head(v,'head')[1]+.7;let x=0,front=-9,back=9;for(let i=0;i<13380;i++)if(W[i][2]>.9&&v[i*3+1]>eye){x=Math.max(x,Math.abs(v[i*3]));front=Math.max(front,v[i*3+2]);back=Math.min(back,v[i*3+2])}rig.skull=[x*U,(top-o[1])*U,((front+back)/2-o[2])*U,(front-back)/2*U]}
 table[kind]={...rig,faces:faces[kind].map(f=>f.skin),outfits:{}}
 const N=smooth(v,L.base.faces.filter(f=>f.group==='body')),skin=L.base.faces.filter(f=>f.group==='body'),neckY=L.head(v,'neck01')[1],headOnly=i=>W[i][2]>.27&&v[i*3+1]>neckY-.6
 // Heads. The skull stays that of the body, so hair and hats fit every face of a kind.
 const crown=L.head(v,'head'),ears=v.slice(0)
 const E='expression/units/caucasian/',calm=n=>({[E+'mouth-corner-puller']:[.22,.1,.3,.12][n%4],[E+'eyebrows-left-inner-up']:.4,[E+'eyebrows-right-inner-up']:.4,[E+'eyebrows-left-up']:.25,[E+'eyebrows-right-up']:.25})
 ;[...faces[kind],...(kind==='man'||kind==='woman'?[{...faces[kind][1],shut:true}]:[])].forEach((f,n)=>{
  const o=relax(L.body({...shape,...(f.ages?{ages:f.ages}:{}),...(f.weight!=null?{weight:f.weight}:{}),more:{...f.f,...calm(n),...(f.shut?{[E+'eye-left-closure']:1,[E+'eye-right-closure']:1}:{})}})),shift=[0,1,2].map(k=>L.head(v,'head')[k]-L.head(o,'head')[k]),m=v.slice()
  for(let i=0;i<nBase;i++){const y=v[i*3+1],z=v[i*3+2],g=step(neckY+.35,crown[1]+.25,y)*step(crown[2]-.1,crown[2]+.55,z)*(1-step(crown[1]+1.25,crown[1]+1.6,y));if(g>0)for(let k=0;k<3;k++)m[i*3+k]+=(o[i*3+k]+shift[k]-v[i*3+k])*g}
  const F=skin.filter(q=>q.every(c=>headOnly(c[0]))),M=smooth(m,skin);piece(kind+(f.shut?'Asleep':'Head'+n),f.skin,m,M,W,F,skinAt,[5400,900,190]);if(f.shut)return
  const eg=L.garment('eyes/low-poly'),ev=eg.fit(m),en=smooth(ev,eg.faces);piece(kind+'Eyes'+n,spots.eye0[0],ev,en,eg.pins.map(()=>Float32Array.from({length:15},(_,b)=>+(b===2))),eg.faces,t=>[eg.t[t*2],1-eg.t[t*2+1]],[0,0])
  const rigid=c=>c.pins.map(()=>Float32Array.from({length:15},(_,b)=>+(b===2)))
  const bi=kind==='man'?n%2:kind==='woman'&&n%2?3:2,bg=L.garment('eyebrows/eyebrow'+['001','004','006','005'][bi]),bv=bg.fit(m);piece(kind+'Brow'+n,spots['brow'+bi][0],bv,smooth(bv,bg.faces),rigid(bg),bg.faces,t=>place('brow'+bi,bg.t[t*2],bg.t[t*2+1]),[0,0])
  if(!male){const lg=L.garment('eyelashes/eyelashes02'),lv=lg.fit(m);piece(kind+'Lash'+n,spots.lash[0],lv,smooth(lv,lg.faces),rigid(lg),lg.faces,t=>place('lash',lg.t[t*2],lg.t[t*2+1]),[0])}
 })
 table[kind].hair=male?['short02','short04','short01','short02']:kind==='gran'?['afro01','Wave','Knot']:kind==='girl'?['Plaits','ponytail01','Fringe']:['Wave','afro01','ponytail01','Fringe','Knot']
 for(const h of new Set(table[kind].hair))if(spots['hair/'+h]){const g=L.garment('hair/'+h),p=g.fit(v);piece(kind+'Hair_'+h,spots['hair/'+h][0],p,smooth(p,g.faces),blend(g.pins).map(w=>w[2]>.4?Float32Array.from({length:15},(_,b)=>+(b===2)):w),g.faces,t=>place('hair/'+h,g.t[t*2],g.t[t*2+1]),[3400,1000,220])}
 // Hairstyles of the time: set in waves, cut straight with a fringe, or parted and combed back into plaits or a knot.
 if(!male){
  const g=L.garment('eyes/low-poly'),ev=g.fit(v),eyeY=ev.reduce((s,y,i)=>i%3===1?s+y:s,0)*3/ev.length,C=[0,eyeY+.1,rig.skull[2]/U+L.head(v,'neck01')[2]],k=(top-eyeY)/1.2,R=Math.PI/180,head=Float32Array.from({length:15},(_,b)=>+(b===2)),hit=onto([{p:v,w:W,faces:skin.filter(f=>f.every(c=>headOnly(c[0])))}])
  const polar=(a,e)=>[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)],far=d=>hit(C,d)?.t??1
  const style=(name,n,m,dir,thick,around,v0,more)=>{
   const D=[],l=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const d=norm(dir(i/n,j/m)),flat=Math.hypot(d[0],d[2]);D.push(d);l.push(d[1]<0?Math.max(far(d)*.9,far([d[0]/flat,0,d[2]/flat])/flat*(1+.12*d[1])):far(d))}
   for(let pass=0;pass<4;pass++){const o=l.slice(),q=(i,j)=>o[clamp(j,0,m)*(n+1)+(around?(i+n)%n:clamp(i,0,n))];for(let j=1;j<=m;j++)for(let i=0;i<=n;i++)l[j*(n+1)+i]=Math.max(o[j*(n+1)+i]*.985,(q(i-1,j)+q(i+1,j)+q(i,j-1)+q(i,j+1))/4)}
   const s=sewing(),put=(i,j,low)=>{const x=Math.round(j*m)*(n+1)+Math.round(i*n),q=l[x]+(low?.015:thick(i,j)*k);return {p:D[x].map((a,b)=>C[b]+a*q),w:head,t:[i,v0+(1-v0)*j]}}
   s.sheet(n,m,(i,j)=>put(i,j),C)
   // The rim turns inwards, so that nobody looks into an empty shell.
   s.sheet(n,1,(i,j)=>{const e=put(i,(m-3+j)/m,j>0);e.t=[i,.6+.1*j];return e},[0,C[1]+9,C[2]],true)
   more?.(s,(a,e)=>{const d=polar(a*R,e*R);return C.map((c,b)=>c+d[b]*far(d))},head)
   s.finish(kind+'Hair_'+name,spots['hair/strands'][0],[0,name==='Plaits'?900:560,name==='Plaits'?260:150],t=>place('hair/strands',...t))}
  style('Wave',52,20,(i,j)=>{const u=i*2-1,b=Math.abs(u),F=polar(u*84*R,(44-46*b**2.4)*R),M=[Math.sin(u*95*R)*1.1,Math.cos(u*95*R)*1.15,-.12],E=polar(Math.PI-u*66*R,(-36-4*b)*R);return [0,1,2].map(c=>F[c]*(1-j)**2+M[c]*2*j*(1-j)+E[c]*j*j)},
   (i,j)=>{const u=i*2-1;return .02+.25*step(0,.2,j)*(1-.6*step(.86,1,j))+.09*(1-u*u)*step(0,.12,j)*(1-step(.15,.5,j))+.05*Math.sin(j*17+Math.sin(u*4)*1.3)*step(.08,.25,j)+.014*Math.sin(u*37+j*6)*step(0,.2,j)-.11*Math.exp(-(((u-.34)/.05)**2))*(1-step(.25,.55,j))},false,0)
  const sleek=(i,j)=>{const u=i*2-1,b=Math.abs(u),F=polar(u*82*R,(46-46*b**2.4)*R),M=[Math.sin(u*95*R)*1.1,Math.cos(u*95*R)*1.15,-.12],E=polar(Math.PI-u*58*R,(-30-4*b)*R);return [0,1,2].map(c=>F[c]*(1-j)**2+M[c]*2*j*(1-j)+E[c]*j*j)}
  const flat=(i,j)=>{const u=i*2-1;return .015+.085*step(0,.25,j)*(1-.5*step(.85,1,j))-.045*Math.exp(-((u/.035)**2))*(1-step(.45,.7,j))+.006*Math.sin(u*61+j*3)*step(0,.2,j)}
  if(child){
   // Two plaits with bows, from behind the ears down to the shoulders.
   const ends=[],plait=(s,start,q)=>{const len=1.38*k;for(const e of [-1,1]){const o=start(e*128,-20),path=j=>[o[0]+e*(.1+.36*Math.sin(j*1.7))*k,o[1]+.08-len*j,o[2]-.12*k-.26*Math.sin(j*2)*k];ends.push([e,path(.72)])
    s.sheet(12,40,(i,j)=>{const a=i*2*Math.PI,c=path(j),turn=j*Math.PI*7,lobe=Math.max(Math.abs(Math.cos((turn+a)/2)),Math.abs(Math.cos((turn-a)/2+.8))),r=k*(j<.8?(.1+.075*lobe)*(1-.25*j):(.05+.1*step(.8,.9,j))*(1-.6*step(.93,1,j)));return {p:[c[0]+Math.sin(a)*r*1.15,c[1],c[2]+Math.cos(a)*r],w:q,t:[(i*.1+.4*(e+1)/2)%1,.2+.55*j]}},[o[0]+e*.1,o[1]-len*.5,o[2]-.15])}}
   style('Plaits',44,16,sleek,flat,false,0,plait)
   const s=sewing();for(const [e,o] of ends){for(const l of [-1,1]){
     s.sheet(12,4,(i,j)=>{const a=i*2*Math.PI,r=(1-Math.cos(a))/2;return {p:[o[0]+l*r*.52*k,o[1]+(.05+r*.16)*Math.sin(a)*k*1.5+.06*r*k,o[2]-.02+(j-.5)*(.1+.22*r)*k],w:head}},[o[0]+l*.25*k,o[1],o[2]],true)
     s.sheet(3,5,(i,j)=>({p:[o[0]+l*(.03+.2*j)*k+(i-.5)*(.08+.16*j)*k,o[1]-.42*j*k,o[2]-.16*k+.03*Math.sin(j*6)],w:head}),[o[0],o[1],o[2]+1],true)}
    s.sheet(10,5,(i,j)=>{const a=i*2*Math.PI,b=(j-.5)*Math.PI;return {p:[o[0]+.17*k*Math.cos(b)*Math.sin(a),o[1]+.1*k*Math.sin(b),o[2]+.19*k*Math.cos(b)*Math.cos(a)],w:head}},o)}
   s.finish(kind+'Bows',spots['clothes/male_casualsuit03'][0],[0,240,70])
  }else style('Knot',44,16,sleek,(i,j)=>flat(i,j)+.05*step(.05,.3,j),false,0,(s,start,q)=>{const o=start(180,-16);o[2]-=.16*k
   s.sheet(28,12,(i,j)=>{const a=i*2*Math.PI,b=(j-.5)*Math.PI,r=k*(.42+.03*Math.sin(a*2+b*5)+.02*Math.sin(b*9+a));return {p:[o[0]+r*Math.cos(b)*Math.cos(a)*1.05,o[1]+r*Math.cos(b)*Math.sin(a)*.92,o[2]-r*Math.sin(b)*.72],w:q,t:[(j*.7+i)%1,.2+.6*Math.abs(i*2-1)]}},o)})
  style('Fringe',56,18,(i,j)=>{const a=(i*2-1)*Math.PI,b=Math.abs(a),low=(15+(kind==='girl'?-46:-54)*step(.92,1.2,b)+6*step(2,3,b))*R;return polar(a,Math.PI/2+(low-Math.PI/2)*Math.max(j,.001)-0)},
   (i,j)=>{const a=(i*2-1)*Math.PI,b=Math.abs(a),side=step(.8,1.3,b);return .07+.1*Math.sin(Math.min(1,j*1.5)*Math.PI/2)+.05*side*step(.3,.8,j)-.05*step(.88,1,j)+.012*Math.sin(a*19+j*3)*j},true,.14)
 }
 // Hats grow out of the scalp.
 // Caps: a band around the head, soft cloth above it. The work cap has a peak in front.
 {const g=L.garment('eyes/low-poly'),ev=g.fit(v),eyeY=ev.reduce((s,y,i)=>i%3===1?s+y:s,0)*3/ev.length,H=top-eyeY,cz=rig.skull[2]/U+L.head(v,'neck01')[2],headBone=n=>Array.from({length:n},()=>Float32Array.from({length:15},(_,b)=>+(b===2))),cloth=spots['clothes/male_casualsuit03'][0],scalp=[]
  for(let i=0;i<13380;i++)if(W[i][2]>.9)scalp.push(i)
  const size=(a,y)=>{let r=0;for(const i of scalp){const X=v[i*3],Z=v[i*3+2]-cz,l=Math.hypot(X,Z);if(Math.abs(v[i*3+1]-y)<.22&&Math.abs(Math.sin(Math.atan2(X,Z)-a))<.16&&X*Math.sin(a)+Z*Math.cos(a)>0)r=Math.max(r,l)}return r},n=36
  const rim=[...Array(n).keys()].map(j=>{const a=j/n*2*Math.PI,y=eyeY+H*(.33+.27*Math.cos(a));return [a,y,size(a,y)]}),R=rim.map((q,j)=>(rim.at(j-1)[2]+q[2]*2+rim[(j+1)%n][2])/4+.1+.07*(1-Math.cos(q[0]))/2)
  const hat=(name,rows,high,peak)=>{
   const V=[],F=[];for(const [t,s] of rows)for(let j=0;j<n;j++){const [a,y]=rim[j],r=R[j]*s*(1+.012*Math.sin(a*7+t*5)*(t>.2)),lift=top+high-.1*(1-Math.cos(a))*(1-t);V.push(Math.sin(a)*r,y+(lift-y)*t+.03*Math.sin(a*5)*t*(1-t),cz+Math.cos(a)*r)}
   for(let r=1;r<rows.length;r++)for(let j=0;j<n;j++){const k=(j+1)%n;F.push([[(r-1)*n+j,0],[(r-1)*n+k,0],[r*n+k,0],[r*n+j,0]])}
   if(peak)for(const low of [0,.05]){const at=V.length/3,m=16;for(let e=0;e<=3;e++)for(let q=0;q<=m;q++){const w=q/m*2-1,a=w*1.05,J=((a/(2*Math.PI)*n)%n+n)%n,j0=Math.floor(J)%n,j1=(j0+1)%n,f=J%1,r0=R[j0]*(1-f)+R[j1]*f,y0=rim[j0][1]*(1-f)+rim[j1][1]*f,out=.62*Math.sqrt(Math.max(0,1-w*w))*e/3;V.push(Math.sin(a)*(r0+out*.35),y0+.06-low-.1*e/3*(1-w*w)-.05*w*w,cz+Math.cos(a)*r0+out)}
    for(let e=0;e<3;e++)for(let q=0;q<m;q++){const a=at+e*(m+1)+q,b=a+1,c=b+m+1,d=a+m+1,f=[[a,0],[d,0],[c,0],[b,0]];F.push(low?f.reverse():f)}}
   const P=new Float64Array(V);piece(kind+name,cloth,P,smooth(P,F),headBone(V.length/3),F,()=>[2,0],[0,320,90])}
  hat('Calotte',[[-.03,.9],[-.045,1.0],[0,1.035],[.12,1.035],[.3,1.02],[.5,.96],[.68,.86],[.83,.7],[.93,.52],[.985,.28],[1,0]],.2)
  if(male)hat('Cap',[[-.03,.9],[-.045,1.0],[0,1.03],[.16,1.035],[.2,1.06],[.4,1.13],[.56,1.15],[.68,1.1],[.8,.92],[.9,.66],[.97,.34],[1,0]],.22,true)
  if(kind==='man')hat('Helmet',[[.02,.97],[-.1,1.12],[-.16,1.3],[-.12,1.32],[0,1.16],[.12,1.1],[.35,1.07],[.55,1],[.72,.86],[.86,.64],[.95,.38],[1,0]],.42)
  if(!male){
   // Headscarf: a cloth over the back of the head, its ends go under the chin.
   const C=[0,eyeY+.1,cz-.05],up=norm([0,.75,-.66]),fw=norm([0,.66,.75]),reachTo=(d,low)=>{let far=0;for(const i of scalp){const p=[v[i*3],v[i*3+1]-C[1],v[i*3+2]-C[2]],l=Math.hypot(...p);if(dot(p,d)>l*.965)far=Math.max(far,l)}return far},m=40,rows=11,V=[],F=[],dist=[]
   const reachOf=a=>1.5+.36*(1-Math.cos(a))
   const dir=(t,a)=>{const s=Math.sin(t),c=Math.cos(t);return [Math.sin(a)*s,up[1]*c+fw[1]*Math.cos(a)*s,up[2]*c+fw[2]*Math.cos(a)*s]}
   for(let e=0;e<=rows;e++)for(let q=0;q<m;q++)dist.push(reachTo(dir(e/rows*reachOf(q/m*2*Math.PI),q/m*2*Math.PI)))
   for(let pass=0;pass<3;pass++){const o=dist.slice();for(let e=0;e<=rows;e++)for(let q=0;q<m;q++){const g=(x,y)=>o[clamp(x,0,rows)*m+(y+m)%m];dist[e*m+q]=Math.max(o[e*m+q],(g(e-1,q)+g(e+1,q)+g(e,q-1)+g(e,q+1))/4)*.5+(g(e-1,q)+g(e+1,q)+g(e,q-1)+g(e,q+1))/8}}
   for(let e=0;e<=rows+1;e++)for(let q=0;q<m;q++){const a=q/m*2*Math.PI,t=Math.min(e,rows)/rows*reachOf(a),d=dir(t,a),l=dist[Math.min(e,rows)*m+q]+(e>rows?.02:.17+.035*Math.sin(a*6+t*4)*t);V.push(C[0]+d[0]*l,C[1]+d[1]*l,C[2]+d[2]*l)}
   for(let e=0;e<=rows;e++)for(let q=0;q<m;q++){const k=(q+1)%m;F.push([[(e+1)*m+q,(e+1)*m+q],[(e+1)*m+k,(e+1)*m+k],[e*m+k,e*m+k],[e*m+q,e*m+q]])}
   const at=V.length/3,h=18;for(let q=0;q<=h;q++){const a=(q/h*2-1)*1.62,d=[Math.sin(a),-Math.cos(a),0],z=.34+.16*Math.cos(a);let l=0;for(const i of scalp){const p=[v[i*3],v[i*3+1]-C[1]],zz=v[i*3+2]-C[2],r=Math.hypot(...p);if(Math.abs(zz-z)<.35&&p[0]*d[0]+p[1]*d[1]>r*.97)l=Math.max(l,r)}for(const w of [-.24,.24])V.push(d[0]*(l+.1),C[1]+d[1]*(l+.1),C[2]+z+w)}
   for(let q=0;q<h;q++){const a=at+q*2;F.push([[a,0],[a+2,0],[a+3,0],[a+1,0]])}
   const P=new Float64Array(V);piece(kind+'Kerchief',cloth,P,smooth(P,F),headBone(V.length/3),F,t=>[2+Math.abs(t%m-m/2)/m*.8,Math.floor(t/m)/rows*.3],[0,420,110])}
 }
 // Outfits: what is worn, and the skin that still shows.
 const wear=(name,list)=>{
  const gone=new Set(),parts=[]
  for(const [suffix,g,p,w,F,covers,lv,atName] of list){g.gone.forEach(i=>{if(!covers||covers(v[i*3+1],i))gone.add(i)});piece(kind+suffix,spots[atName][0],p,smooth(p,F),w,F,t=>place(atName,g.t[t*2],g.t[t*2+1]),lv);parts.push(suffix)}
  const F=skin.filter(f=>!f.every(c=>headOnly(c[0]))&&!f.some(c=>gone.has(c[0])));piece(kind+'Skin_'+name,0,v,N,W,F,skinAt,[4800,420,110]);table[kind].outfits[name]=[...parts,'Skin_'+name]
 }
 const dress=(path,pick)=>{const g=L.garment(path),p=g.fit(v),w=blend(g.pins),c=components(g);return {g,p,w,parts:pick(c)}}
 const sp=components(sg),low=male?sg.faces:[...sp[0],...sp[1]],cuff=male?null:Math.min(...[0,1].map(q=>Math.max(...sp[q].flatMap(f=>f.map(c=>sv[c[0]*3+1])))))-.25,sock=[['Shoes',sg,sv,blend(sg.pins),low,male?null:y=>y<cuff,[2600,420,90],shoe]],kneeY=L.head(v,'lowerleg01.L')[1]
 const hipY=L.head(v,'upperleg01.L')[1],loose=(c,by=.32)=>{const n=smooth(c.p,c.parts[0]),q=c.p.slice();for(const i of new Set(c.parts[0].flatMap(f=>f.map(k=>k[0]))))for(const k of [0,2])q[i*3+k]+=n[i*3+k]*by*step(hipY+2.2,hipY+1,q[i*3+1]);return q}
 const c3=dress('clothes/male_casualsuit03',c=>c),top3=loose(c3,.2),below=(y,i)=>y<L.head(v,'upperleg01.L')[1]+1&&W[i][3]+W[i][4]+W[i][5]+W[i][6]+W[i][7]+W[i][8]<.3,legs=['Trousers',c3.g,c3.p,c3.w,c3.parts[1],below,[0,360,90],'clothes/male_casualsuit03'],tunic=['Tunic',c3.g,top3,c3.w,c3.parts[0],null,[0,620,140],'clothes/male_casualsuit03']
 const coat=()=>{const l=lengthen(c3.g,top3,c3.w,c3.parts[0],kneeY-.55,{flare:.34,knee:kneeY});return ['Coat',c3.g,l.v,l.w,l.faces,null,[0,800,190],'clothes/male_casualsuit03']}
 const long=coat();wear('tunic',[tunic,legs,...sock]);wear('coat',[long,legs,...sock]);if(!male)wear('mantle',[long.with(5,y=>y>kneeY+.8),...sock])
 const bare=(y,i)=>W[i][3]+W[i][4]+W[i][5]+W[i][6]<.6,longer=c=>lengthen(c.g,loose(c,-.19),c.w,c.parts[0],hipY+.3,{flare:-.17,folds:4,leg:.25,rows:4})
 if(male){const c=dress('clothes/female_casualsuit01',c=>c),l=longer(c);wear('tee',[['Tee',c.g,l.v,l.w,l.faces,bare,[0,420,110],'clothes/female_casualsuit01'],legs,...sock])}
 if(kind==='man'){
  const j=dress('clothes/male_casualsuit05',c=>c);wear('jacket',[['Jacket',j.g,j.p,j.w,[...j.parts[0],...j.parts[3]],null,[0,700,150],'clothes/male_casualsuit05'],['Shirt',j.g,j.p,j.w,j.parts[2],null,[0,140,40],'clothes/male_casualsuit05'],legs,...sock])
  const s=dress('clothes/male_elegantsuit01',c=>c);wear('suit',[['Suit',s.g,s.p,s.w,s.g.faces,null,[6500,1000,230],'clothes/male_elegantsuit01']].concat(sock))
  const o=dress('clothes/male_worksuit01',c=>c);wear('overall',[['Overall',o.g,o.p,o.w,[...o.parts[0],...o.parts.slice(2).flat()],null,[0,900,200],'clothes/male_worksuit01'],['Vest',o.g,o.p,o.w,o.parts[1],null,[0,360,90],'clothes/male_worksuit01'],...sock])
 }
 if(!male){
  const b=dress('clothes/female_elegantsuit01',c=>c),l=lengthen(b.g,b.p,b.w,b.parts[1],kneeY-(child?-.3:.45),{flare:.13,folds:6,knee:kneeY}),blouse=['Blouse',b.g,b.p,b.w,b.parts[0],null,[0,640,140],'clothes/female_elegantsuit01']
  wear('skirt',[blouse,['Skirt',b.g,l.v,l.w,l.faces,below,[0,360,100],'clothes/female_elegantsuit01'],...sock])
  const c=dress('clothes/female_casualsuit01',c=>c);wear('slacks',[blouse,['Slacks',c.g,c.p,c.w,c.parts[1],null,[0,360,90],'clothes/female_casualsuit01'],...sock])
  const t=longer(c);wear('tee',[['Tee',c.g,t.v,t.w,t.faces,(y,i)=>y>hipY-.2&&bare(y,i),[0,420,110],'clothes/female_casualsuit01'],['Skirt',b.g,l.v,l.w,l.faces,below,[0,360,100],'clothes/female_elegantsuit01'],...sock])
 }
 // School: a pioneer's red neckerchief, and for girls an apron with a bib and frilled straps.
 if(child){
  const cloth=spots['clothes/male_casualsuit03'][0],shoulder=L.head(v,'upperarm01.L'),neck=L.head(v,'neck01'),b=male?null:dress('clothes/female_elegantsuit01',c=>c),sheets=male?[{p:top3,w:c3.w,faces:c3.parts[0]}]:[{p:b.p,w:b.w,faces:b.parts[0]}],R=Math.PI/180
  const hit=onto([...sheets,{p:v,w:W,faces:skin.filter(f=>f.every(c=>v[c[0]*3+1]>neck[1]-1.2&&v[c[0]*3+1]<neck[1]+.9))}]),C=[0,neck[1]-.75,neck[2]],s=sewing(),up=male?0:.07,polar=(a,e)=>[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)]
  let last=null;const lay=(o,d,off,h=hit)=>{const q=h(o,norm(d))??last;last=q;const n=norm(d);return {p:o.map((x,k)=>x+n[k]*(q.t+off)),w:q.w}}
  const band=a=>(56-44*((1+Math.cos(a))/2)**3)*R
  s.sheet(48,6,(i,j)=>{const a=(i*2-1)*Math.PI,back=step(1.9,3.1,Math.abs(a)),wide=(13+50*back-7*step(.7,0,Math.abs(a)))*R;return lay(C,polar(a,band(a)+4*R-wide*j),.075+up+.035*Math.sin(j*Math.PI)+.012*Math.sin(j*9+a*2))},C)
  const knot=lay(C,polar(0,band(0)),.1+up)
  s.sheet(10,6,(i,j)=>{const a=i*2*Math.PI,e=(j-.5)*Math.PI;return {p:[knot.p[0]+.17*Math.cos(e)*Math.sin(a),knot.p[1]+.13*Math.sin(e),knot.p[2]+.1*Math.cos(e)*Math.cos(a)],w:knot.w}},knot.p)
  for(const e of [-1,1])s.sheet(5,9,(i,j)=>{const y=knot.p[1]-.05-(1.25+.12*e)*j+(i-.5)*e*.36*j,x=e*(.03+.3*j)+(i-.5)*(.12+.42*j);const q=lay([x,y,neck[2]-.2],[0,0,1],.15+up*1.6+.03*Math.sin(i*7+j*4+e));return q},[0,knot.p[1],neck[2]-3],true)
  s.finish(kind+'Scarf',cloth,[0,420,130])
  if(!male){
   const hem=lengthen(b.g,b.p,b.w,b.parts[1],kneeY+.3,{flare:.13,folds:6,knee:kneeY}),cover=onto([...sheets,{p:hem.v,w:hem.w,faces:hem.faces}]),z=L.head(v,'spine03')[2],waist=hipY+.4*(shoulder[1]-hipY),bib=waist+.62*(shoulder[1]-waist),xs=shoulder[0]*.56,A=sewing(),most=(...rays)=>rays.reduce((q,r)=>q.far>=r.far?q:r),lift=(o,d,o2)=>{const q=lay(o,d,0,cover);q.far=dot(sub(q.p,o),norm(d));return q},over=(o,d,off,near)=>{const q=most(lift(o,d),...near.map(([a,b])=>lift(a,b))),n=norm(d),own=lift(o,d);return {p:o.map((x,k)=>x+n[k]*(q.far+off)),w:own.w}},round=(a,y,off)=>{const ray=(b,h)=>[[0,h,z],[Math.sin(b),0,Math.cos(b)]];return over(...ray(a,y),off,[ray(a-.035,y),ray(a+.035,y),ray(a,y+.07),ray(a,y-.07),ray(a+.018,y-.035),ray(a-.018,y-.035)])}
   A.sheet(48,12,(i,j)=>{const a=(i*2-1)*112*R;return round(a,waist+(kneeY+.55-waist)*j,.14+.03*j+.045*Math.sin(a*17+Math.sin(a*5))*(1-.4*j)*step(0,.08,j))},[0,waist,z])
   A.sheet(48,2,(i,j)=>round((i*2-1)*Math.PI,waist-.1+.24*j,.19),[0,waist,z])
   A.sheet(12,8,(i,j)=>lay([(i*2-1)*(xs*(.86+.28*j)+.02),waist+(bib-waist)*j,z],[0,0,1],.13,cover),[0,waist,z])
   const mid=(waist+shoulder[1])/2,up=Math.atan2(bib-mid,1),down=Math.atan2(mid-waist,1)
   for(const e of [-1,1]){
    const strap=(i,j,off=.1)=>{const a=up*.8+(Math.PI+down*1.1-up*.8)*j;return lay([e*(xs+(i-.5)*.3),mid,z],[0,Math.sin(a),Math.cos(a)],off,cover)}
    A.sheet(3,26,(i,j)=>strap(i,j),[e*xs,mid,z])
    A.sheet(4,40,(i,j)=>{const t=.06+.62*j,q=strap(.95,t,.11),r=Math.sin(j*Math.PI)**.5*i;return {p:[q.p[0]+e*.46*r,q.p[1]+.07*r-.16*r*r+.04*Math.sin(j*52)*r,q.p[2]+.035*Math.cos(j*52)*r],w:q.w}},[0,mid,z],true)}
   A.finish(kind+'Apron',cloth,[0,900,260])}
 }
 // Swimmers show everything but what the trunks cover.
 if(!child&&kind!=='gran'){const low=hipY-(male?1.1:.35),high=male?hipY+.95:L.head(v,'upperarm01.L')[1]-.55,F=skin.filter(f=>f.every(c=>{const i=c[0],y=v[i*3+1],w=W[i];return y>low&&y<high&&w[3]+w[4]<.3&&w[5]+w[6]+w[7]+w[8]<.05})),q=v.slice();for(let i=0;i<13380;i++)for(let k=0;k<3;k++)q[i*3+k]+=N[i*3+k]*.05;piece(kind+'Swimwear',spots['clothes/male_casualsuit03'][0],q,smooth(q,F),W,F,()=>[2,0],[0,260,70])}
 if(!child&&kind!=='gran')piece(kind+'Bare',0,v,N,W,skin.filter(f=>!f.every(c=>headOnly(c[0]))),skinAt,[7000,900,260])
}
// The same shape is worn with several outfits: keep one copy.
const seen=new Set(),same=new Map(),twins=[],list=pieces.filter(p=>{if(seen.has(p.name))return false;seen.add(p.name);if(!p.name.includes('Skin_'))return true;const k=p.name.split('Skin_')[0]+p.index[0].length+'/'+p.vertices.reduce((a,q)=>(a*31+q.p[0]*1e6+q.p[1]*7e5|0),7);if(same.has(k)){twins.push([p.name,same.get(k)]);return false}same.set(k,p.name);return true})
/** A direction as two numbers. */
const fold=([x,y,z])=>{const l=Math.abs(x)+Math.abs(y)+Math.abs(z)||1,a=x/l,b=y/l;return z<0?[(1-Math.abs(b))*(a<0?-1:1),(1-Math.abs(a))*(b<0?-1:1)]:[a,b]}
let vn=0,xn=0;const head=list.map(p=>{const h=[p.name,p.layer,vn,p.vertices.length,...p.index.flatMap(x=>{const q=[xn,x.length];xn+=x.length;return q})];vn+=p.vertices.length;return h})
// Column by column, each value as the difference to the one before: that packs far better.
const columns=[...[0,1,2].map(k=>q=>Math.round(q.p[k]*4000)),...[0,1].map(k=>q=>Math.round(fold(q.n)[k]*90)),...[0,1].map(k=>q=>clamp(Math.round(q.uv[k]*4095),0,65535))],low=[],high=[],zig=x=>x<0?-x*2-1:x*2
const put=x=>{const z=zig(x);if(z>65535)throw Error('zu weit');low.push(z&255);high.push(z>>8)}
for(const c of columns)for(const p of list){let was=0;for(const q of p.vertices){const x=c(q);put(x-was);was=x}}
const bytes=[];for(let k=0;k<4;k++)for(const p of list)for(const q of p.vertices)bytes.push(q.w[k]<.03?0:q.b[k])
for(let k=1;k<4;k++)for(const p of list)for(const q of p.vertices)bytes.push(q.w[k]<.03?0:Math.round(q.w[k]*31))
for(const p of list){if(p.vertices.length>65535)throw Error(p.name);p.index.forEach((x,l)=>{const was=[0,0,0];let next=0;x.forEach((i,j)=>{const k=j%3;if(!l){put(next-i);next=Math.max(next,i+1)}else put(i-(k?was[k-1]:was[0]));was[k]=i})})}
const meta=Buffer.from(JSON.stringify({bones,layers:layers.map(l=>l.name),bodies:table,pieces:head,twins})),start=Buffer.alloc(12);start.writeUInt32LE(meta.length,0);start.writeUInt32LE(vn,4);start.writeUInt32LE(xn,8)
const raw=Buffer.concat([start,meta,Buffer.from(low),Buffer.from(high),Buffer.from(bytes)]),packed=gzipSync(raw,{level:9});writeFileSync(new URL('people.bin.gz',out),packed)
console.log(list.length,'pieces',vn,'vertices',xn/3,'triangles',(raw.length/1048576).toFixed(2),'MiB raw',(packed.length/1048576).toFixed(2),'MiB packed')
if(process.env.LIST)for(const p of [...list].sort((a,b)=>b.vertices.length-a.vertices.length).slice(0,40))console.log(p.name,p.vertices.length,p.index.map(x=>x.length/3).join('/'))
// Fewer steps of transparency, and no detail where nothing is seen.
for(const l of layers)if(l.name.startsWith('hair')||l.name==='small')for(let i=0;i<l.px.length;i+=4){l.px[i+3]=Math.round(l.px[i+3]/36.43)*36.43;if(!l.px[i+3])l.px[i]=l.px[i+1]=l.px[i+2]=118}
if(!only)layers.forEach((l,i)=>execFileSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1024x1024','-i','-',...(l.name.startsWith('hair')||l.name==='small'?[]:['-pix_fmt','yuv420p']),'-c:v','libwebp','-quality',l.name.startsWith('hair')?'64':'74',new URL('layer'+i+'.webp',out).pathname.replace(/^\/([A-Z]:)/,'$1')],{input:Buffer.from(l.px.buffer),maxBuffer:1<<28}))
