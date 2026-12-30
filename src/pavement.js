// What breaks up the paved squares and forecourts of Prypjat: kerb stones, worn lawn edges, relaid and sunken
// slabs, covers, gullies, weeds in the joints, litter. Positions are invented.
import {surface as s,tint} from './geometry.js'
import {TAU,rng,rot,sin,cos} from './math.js'

/** paving: outlines as [x,z,x,z,…]; free(x,z,r): neither building nor road nor furniture; paved(x,z): on paving. */
export function* layPavement(n,{paving,free,paved,fields=[]},late){
 const R=rng(60413),range=(a,b)=>a+R()*(b-a),pick=a=>a[Math.floor(R()*a.length)],B=n.box.bind(n)
 const kerb=[0x8f8c83,0x858279,0x99958a,0x7b786f].map(c=>s(late?c-0x141410:c,12,.9,.02,.5)),slab=[0x9a968b,0x7d7a72,0x8d877b,0xa39f93].map(c=>s(late?c-0x181814:c,12,.88,.02,.6))
 const tar=s(0x5b5955,6,.9,.02,.3),iron=s(late?0x5b4334:0x4a4a49,late?4:9,.6,.6,.5),lid=tint(iron,1.25),dark=s(0x1c1b19,6,.95,0,.3)
 const green=[0x5d7f38,0x6f8c42,0x4f6f34].map(c=>s(late?0x5a6a30:c,3,.9)),moss=[0x5c6b2f,0x6d7636,0x46552a].map(c=>s(c,28,.97,0,.5)),leaves=[0x7a5a2c,0x8d6b33,0x5c4526,0x94803f].map(c=>s(c,3,.8)),paper=[0xe2ddcc,0xcfc9b4,0xb7472f,0x9fb0b8].map(c=>s(c,3,.8)),glass=s(0xa8bdb6,3,.12,.1)
 const centre=(x,z)=>Math.hypot(x-120,z-60)
 // Pause only between complete groups so a suspended batch has its original transform.
 let processed=0
 for(const p of paving){
  if(++processed%4===0)yield
  // Kerb stones one by one: some have settled, some lean, after thirty years a few are gone.
  for(let i=0;i<p.length;i+=2){
   const x=p[i],z=p[i+1],j=(i+2)%p.length,u=p[j],v=p[j+1],len=Math.hypot(u-x,v-z);if(len<1.5||centre((x+u)/2,(z+v)/2)>900)continue
   const a=Math.atan2(z-v,u-x),count=Math.max(1,Math.round(len/1.5)),w=len/count;let out=paved((x+u)/2+sin(a)*.7,(z+v)/2+cos(a)*.7)?-1:1
   for(let k=0;k<count;k++){
    const d=(k+.5)*w,X=x+(u-x)*d/len,Z=z+(v-z)*d/len,ox=X+sin(a)*out*.09,oz=Z+cos(a)*out*.09
    if(paved(X+sin(a)*out*.8,Z+cos(a)*out*.8)||!free(X,Z,.35))continue
    if(late&&R()<.1)continue
    const lean=late&&R()<.16?range(-.22,.22):range(-.02,.02);B(ox,.012+range(-.006,.006)-(late&&R()<.12?.025:0),oz,w-range(.012,.03),.13,.14,pick(kerb),rot(a+range(-.01,.01),lean))
    if(R()<(late?.6:.16))for(let q=0;q<3;q++){const e=range(-.7,.7),g=range(-.02,.13);n.shape('gravel'+q,X+cos(a)*e-sin(a)*out*g,.035,Z-sin(a)*e-cos(a)*out*g,range(.06,.2),range(.03,.09),range(.05,.11),pick(late&&R()<.6?moss:green),rot(a))}
    // Leaves and dust are swept against the stone by the wind.
    if(R()<(late?.5:.12))for(let q=0;q<(late?6:3);q++){const e=range(-.7,.7),g=range(.05,.3);B(X+cos(a)*e-sin(a)*out*g,.029,Z-sin(a)*e-cos(a)*out*g,range(.05,.1),.004,range(.03,.06),pick(leaves),rot(R()*TAU,range(-.15,.15)))}
   }
  }
  yield* litter(p,0,1,free)
 }
 // Laid at their own height: [outline,height,shade,free].
 for(const [p,y,shade,open] of fields){yield;yield* litter(p,y,shade,open)}
 function* litter(p,oy,shade,free){
  let l=1e9,r=-1e9,t=1e9,b=-1e9,A=0;for(let i=0;i<p.length;i+=2){l=Math.min(l,p[i]);r=Math.max(r,p[i]);t=Math.min(t,p[i+1]);b=Math.max(b,p[i+1]);const j=(i+2)%p.length;A+=p[i]*p[j+1]-p[j]*p[i+1]}
  if(centre((l+r)/2,(t+b)/2)>900)return
  const inP=(x,z)=>{let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if(p[i+1]>z!==p[j+1]>z&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])c=!c;return c}
  const many=Math.min(2600,Math.abs(A/2)/(late?4.5:7))*Math.abs((r-l)*(b-t))/Math.max(1,Math.abs(A/2))
  // Finish each local transform before yielding so the next frame can
  // resume without retaining the transform stack or changing the RNG.
  const count=Math.min(9000,many)
  for(let start=0;start<count;start+=128){
   if(start)yield
   n.group(0,oy,0,rot(0),()=>{for(let i=start;i<Math.min(start+128,count);i++){
   const x=range(l,r),z=range(t,b);if(!inP(x,z)||!free(x,z,.5))continue
   const q=R(),gx=Math.round(x*2)/2,gz=Math.round(z*2)/2
   if(q<.2){
    // Relaid after a pipe was mended: a run of slabs in another shade, never quite level.
    const m=pick(slab),along=R()<.5,c=1+Math.floor(R()*5);for(let k=0;k<c;k++)for(let h=0;h<(c>3?2:1);h++)B(gx+(along?k:h)*.5,.0125+range(0,.004),gz+(along?h:k)*.5,.488,.022,.488,tint(m,range(.92,1.08)*shade),rot(range(-.012,.012),range(-.007,.007),range(-.007,.007)))
   }else if(q<.29)B(gx,late?.05:.029,gz,.49,.04,.49,tint(pick(slab),shade),rot(range(-.03,.03),range(-1,1)*(late?.13:.022),range(-1,1)*(late?.13:.022)))
   else if(q<.36){n.cyl(x,.027,z,.41,.018,iron,undefined,'tube');n.cyl(x,.032,z,.335,.018,lid,undefined,'tube');for(let k=0;k<5;k++)B(x+(k-2)*.11,.043,z,.02,.005,.42-Math.abs(k-2)*.08,iron)}
   else if(q<.4)n.group(gx,.026,gz,rot(R()<.5?0:TAU/4),()=>{B(0,0,0,.62,.016,.42,iron);for(let k=-3;k<4;k++)B(k*.078,.006,0,.034,.008,.33,dark)})
   else if(q<.42)for(let k=0;k<3;k++)B(x+range(-.4,.4),.0245+k*.0012,z+range(-.3,.3),range(.4,1.1),.008,range(.3,.8),tar,rot(R()*TAU))
   else if(q<(late?.8:.66)){
    // Whatever finds a hold in the joints follows them.
    const along=R()<.5,c=3+Math.floor(R()*(late?11:4)),spread=late?range(.03,.22):.015;let e=0;for(let k=0;k<c;k++){e+=range(.05,.19);const u=late?range(.04,.2):range(.03,.1),v=late?range(.04,.15):range(.02,.05),o=range(-1,1)*spread;n.shape('gravel'+k%3,gx+.25+(along?e:o),.024,gz+.25+(along?o:e),u,late?range(.03,.08):range(.02,.05),v,tint(pick(late&&R()<.75?moss:green),range(.75,1.2)),rot(R()*TAU))}
   }else if(q<.9)for(let k=0;k<(late?8:4);k++)B(x+range(-.7,.7),.026+k*.0006,z+range(-.7,.7),range(.04,.1),.004,range(.03,.065),pick(leaves),rot(R()*TAU,range(-.2,.2)))
   else if(q<.96||!late){const w=R();if(w<.5)for(let k=0;k<3;k++)n.cyl(x+range(-.3,.3),.03,z+range(-.3,.3),.004,range(.02,.05),pick(paper),rot(R()*TAU,TAU/4),'pipe');else B(x,.028,z,range(.05,.16),.004,range(.04,.12),pick(paper),rot(R()*TAU,range(-.15,.15)))}
   else for(let k=0;k<7;k++)B(x+range(-.25,.25),.027,z+range(-.25,.25),range(.02,.07),.004,range(.01,.05),glass,rot(R()*TAU,range(-.1,.1)))
   }})
  }
 }
}
