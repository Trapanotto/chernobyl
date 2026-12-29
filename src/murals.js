// Large painted surfaces that need more room than one cell of the sign atlas.
// Every picture here is an original study in the manner of the period.
import {rng,TAU,sin,cos,PI} from './math.js'
import {posters,sheets} from './posters.js'
export const artLayers=4
const W=2048,H=400
function pen(g){
 const poly=(c,...p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
 const oval=(c,x,y,a,b=a,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fill()}
 const arc=(c,w,x,y,r,a=0,b=TAU)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,a,b);g.stroke()}
 const curve=(c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=4)g.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3]);g.stroke()}
 return {poly,oval,arc,curve}
}
const ink='#1d2a3a',skin=['#c98d5e','#b8774c','#d9a274'],navy='#1f4a86',sky='#4f94bf',ice='#dfe6e2',brick='#b23a28',rust='#d9722f',sun='#efb23c',leaf='#3d7c55',deep='#235245',cream='#f0e6cd',plum='#6d3050'
/** Procession of trades, music and science around a sun, 5:1. */
function mural(g){
 const R=rng(1977),{poly,oval,arc,curve}=pen(g)
 g.fillStyle='#3d7f93';g.fillRect(0,0,W,H)
 // Broad facets of sky and field set the rhythm behind the figures.
 for(let i=0;i<46;i++){
   const x=i*46-20,c=[sky,navy,'#6fb0b9',ice,leaf,'#2f6d86',rust,'#8bbfc0'][Math.floor(R()*8)],t=R()*120
   poly(c,x,0,x+64+R()*50,0,x+20+R()*60,150+t,x-30+R()*30,130+t)
   poly([leaf,deep,'#7b9a46',brick,'#c99b3c',navy][Math.floor(R()*6)],x-20,H,x+70,H,x+60-R()*50,260+R()*70,x-10,280+R()*50)
 }
 // The sun with an atom inside it.
 for(let i=0;i<36;i++){const a=i*TAU/36,r=i%2?250:205;poly(i%2?sun:rust,1024+92*cos(a-.06),178+92*sin(a-.06),1024+r*cos(a),178+r*sin(a),1024+92*cos(a+.06),178+92*sin(a+.06))}
 oval(brick,1024,178,98);oval(sun,1024,178,86);oval(cream,1024,178,66)
 for(let i=0;i<3;i++){g.strokeStyle=navy;g.lineWidth=5;g.beginPath();g.ellipse(1024,178,59,21,i*PI/3,0,TAU);g.stroke();oval(brick,1024+59*cos(i*PI/3),178+59*sin(i*PI/3),6)}
 oval(brick,1024,178,11)
 function figure(x,s,dir,robe,trim,pose,k){
   const X=u=>x+dir*u*s,Y=v=>H-6-v*s,tone=skin[k%3]
   poly(robe,X(-46),Y(0),X(48),Y(0),X(31),Y(176),X(17),Y(216),X(-19),Y(216),X(-33),Y(170))
   poly(trim,X(-46),Y(0),X(-12),Y(0),X(-8),Y(196),X(-22),Y(213),X(-33),Y(170))
   poly('#00000022',X(17),Y(0),X(48),Y(0),X(31),Y(176),X(14),Y(200))
   for(let j=0;j<6;j++)poly(j%2?trim:cream,X(-42+j),Y(12+j*7),X(45-j),Y(12+j*7),X(45-j),Y(15+j*7),X(-42+j),Y(15+j*7))
   poly(tone,X(-7),Y(210),X(9),Y(210),X(8),Y(236),X(-6),Y(236))
   // Head in profile with a plane of shadow, hair or a headscarf.
   oval(tone,X(2),Y(255),21*s,27*s);poly(tone,X(20),Y(262),X(30),Y(250),X(20),Y(244))
   poly('#00000026',X(-18),Y(262),X(0),Y(281),X(1),Y(229),X(-14),Y(238))
   oval(ink,X(12),Y(259),2.6*s,3.6*s);curve(ink,2*s,X(7),Y(267),X(13),Y(270),X(18),Y(266));curve('#7d3127',2.4*s,X(14),Y(241),X(18),Y(240),X(21),Y(242))
   const hair=[ink,'#6b3a20',brick,cream][k%4]
   g.fillStyle=hair;g.beginPath();g.ellipse(X(-4),Y(266),23*s,21*s,0,dir>0?PI*.62:PI*-.62+PI,dir>0?PI*1.93:PI*2.38,false);g.fill()
   if(k%4>1)poly(hair,X(-24),Y(268),X(-14),Y(222),X(-33),Y(206),X(-29),Y(240))
   const arm=(...p)=>{curve(robe,21*s,...p.slice(0,-2));oval(tone,p.at(-2),p.at(-1),11*s,10*s)}
   if(pose==='up')arm(X(12),Y(198),X(56),Y(206),X(63),Y(262),X(64),Y(277))
   else if(pose==='hold')arm(X(8),Y(192),X(42),Y(140),X(62),Y(166),X(70),Y(171))
   else arm(X(6),Y(190),X(28),Y(116),X(52),Y(126),X(60),Y(129))
   return [X,Y,s]
 }
 const cast=[
  [92,1,1,brick,sun,'hold','trumpet'],[214,1.06,1,navy,ice,'up','dove'],[338,.98,1,leaf,cream,'hold','wheat'],[462,1.09,1,cream,brick,'low','book'],
  [590,1,1,plum,rust,'hold','violin'],[716,1.08,1,sky,navy,'up','gear'],[838,1.01,1,rust,sun,'low','wheat'],
  [1212,1.03,-1,navy,sky,'up','rod'],[1336,1.07,-1,cream,leaf,'low','book'],[1462,1,-1,brick,cream,'hold','violin'],[1584,1.08,-1,deep,sun,'up','rocket'],
  [1712,1,-1,ice,navy,'hold','trumpet'],[1836,1.05,-1,rust,plum,'low','wheat'],[1958,1,-1,sky,cream,'up','dove']]
 cast.forEach(([x,s,d,a,b,pose,thing],k)=>{
   const [X,Y]=figure(x,s,d,a,b,pose,k),hx=pose==='up'?64:pose==='hold'?70:60,hy=pose==='up'?286:pose==='hold'?172:130
   if(thing==='trumpet'){curve(sun,7,X(26),Y(243),X(60),Y(230),X(92),Y(250));poly(sun,X(88),Y(246),X(120),Y(282),X(124),Y(232))}
   if(thing==='dove'){poly(cream,X(hx-34),Y(hy+20),X(hx+12),Y(hy+38),X(hx+44),Y(hy+30),X(hx+14),Y(hy+16));poly(cream,X(hx-6),Y(hy+28),X(hx-26),Y(hy+74),X(hx+20),Y(hy+34));poly(ice,X(hx+2),Y(hy+28),X(hx+20),Y(hy+70),X(hx+22),Y(hy+32))}
   if(thing==='wheat')for(let j=-4;j<=4;j++){curve('#caa043',3,X(hx),Y(hy-30),X(hx+j*3),Y(hy+30),X(hx+j*11),Y(hy+66));for(let q=0;q<5;q++)oval(sun,X(hx+j*(8+q)+3*(q%2?1:-1)),Y(hy+44+q*8),3.2,6,.3*j)}
   if(thing==='book'){poly(cream,X(hx-34),Y(hy+6),X(hx),Y(hy-4),X(hx),Y(hy+42),X(hx-34),Y(hy+52));poly(ice,X(hx),Y(hy-4),X(hx+36),Y(hy+8),X(hx+36),Y(hy+54),X(hx),Y(hy+42));for(let j=0;j<4;j++)curve('#7a7566',2,X(hx-28),Y(hy+42-j*8),X(hx-16),Y(hy+39-j*8),X(hx-6),Y(hy+35-j*8))}
   if(thing==='violin'){oval('#8c3d1c',X(48),Y(203),19,14,-d*.5);oval('#a34a20',X(66),Y(214),14,11,-d*.5);curve(ink,5,X(70),Y(216),X(90),Y(226),X(108),Y(238));curve(cream,3,X(30),Y(170),X(60),Y(214),X(84),Y(262))}
   if(thing==='gear'){for(let j=0;j<12;j++){const t=j*TAU/12;poly(ink,X(hx)+30*cos(t-.12),Y(hy+30)+30*sin(t-.12),X(hx)+44*cos(t-.1),Y(hy+30)+44*sin(t-.1),X(hx)+44*cos(t+.1),Y(hy+30)+44*sin(t+.1),X(hx)+30*cos(t+.12),Y(hy+30)+30*sin(t+.12))}arc(ink,13,X(hx),Y(hy+30),29);oval(ice,X(hx),Y(hy+30),22)}
   if(thing==='rod')for(let j=0;j<5;j++){poly(j%2?ice:sun,X(hx-24+j*11),Y(hy-6),X(hx-17+j*11),Y(hy-6),X(hx-17+j*11),Y(hy+76-j%2*12),X(hx-24+j*11),Y(hy+76-j%2*12))}
   if(thing==='rocket'){poly(cream,X(hx-11),Y(hy-6),X(hx+11),Y(hy-6),X(hx+10),Y(hy+54),X(hx),Y(hy+88),X(hx-10),Y(hy+54));poly(brick,X(hx-11),Y(hy-6),X(hx-26),Y(hy-16),X(hx-10),Y(hy+28));poly(brick,X(hx+11),Y(hy-6),X(hx+26),Y(hy-16),X(hx+10),Y(hy+28));oval(navy,X(hx),Y(hy+46),5)}
 })
 // Contours and dry brushwork bind the colour planes together.
 for(let i=0;i<5200;i++){g.globalAlpha=.05+R()*.09;g.fillStyle=R()<.5?'#fff3d8':'#10202c';g.fillRect(R()*W,R()*H,3+R()*22,1+R()*1.6)}
 g.globalAlpha=1
}
/** One continuous leaded window for the café, 6:1. */
function glass(g){
 const R=rng(1978),{oval,curve}=pen(g),tones=['#0f6f86','#1f8f96','#0c4f73','#2aa39a','#0d3d5b','#4fb7b0']
 g.fillStyle='#c9d8da';g.fillRect(0,0,W,H)
 const lead=(w=5)=>{g.strokeStyle='#14181a';g.lineWidth=w;g.stroke()}
 // Stepped fields of blue-green slabs leave clear glass towards the edges.
 for(let y=0;y<H;y+=25)for(let x=(y/25%2)*22;x<W;){
   const w=34+R()*70,m=(x+w/2)/W,d=Math.abs(m-.19)<.13||Math.abs(m-.74)<.16,r=Math.abs(m-.19)<.16||Math.abs(m-.74)<.2
   const edge=60*R(),in_=y>30+edge&&y<H-28-edge
   if(in_&&(d||r&&R()<.5)){g.fillStyle=m>.6?[...'#8c2f1f #c4552a #2f6b45 #9a6a1f #1c4b3a #d98a2b'.split(' ')][Math.floor(R()*6)]:tones[Math.floor(R()*6)];g.beginPath();g.rect(x,y,w,25);g.fill();lead(3)}
   x+=w
 }
 function ribbon(c,x,y,w,h,k){g.fillStyle=c;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+w*.3,y-h*k,x+w*.6,y+h*k,x+w,y-h*.2);g.lineTo(x+w*.97,y+h*.3);g.bezierCurveTo(x+w*.62,y+h*(k+.7),x+w*.3,y-h*(k-.7),x+w*.03,y+h*.55);g.closePath();g.fill();lead()}
 const warm=['#e9e4cf','#e8922c','#f4c04a','#cf4a22','#f3dc93','#e06a2a']
 for(let i=0;i<9;i++)ribbon(warm[i%6],170+R()*70,70+i*29,430-R()*90,44,.8+R()*.5)
 for(let i=0;i<8;i++)ribbon(['#f0b13a','#a92c1e','#e9e4cf','#2f7a56','#e0702b','#f3dc93'][i%6],1290+R()*90,74+i*33,520-R()*120,50,.7+R()*.6)
 for(const [x,y,r] of [[330,168,46],[470,250,34],[1460,170,40],[1650,236,50],[1560,112,26]]){for(const [q,c] of [[1,'#f6e6a8'],[.68,'#d9531f'],[.36,'#10394f']]){oval(c,x,y,r*q*1.2,r*q);lead(4)}}
 curve('#14181a',6,180,210,360,120,620,230);curve('#14181a',6,1280,250,1500,130,1830,220)
}
// Wool colours per rug: field, medallion, border, dark outline, light, accent, second accent.
const wool=[[[122,30,30],[28,36,66],[34,40,70],[24,18,20],[214,192,150],[176,98,46],[70,96,80]],
 [[34,58,58],[128,38,34],[112,34,32],[20,20,22],[212,194,154],[184,116,58],[52,72,104]],
 [[112,40,38],[196,164,116],[44,34,52],[26,18,20],[218,200,164],[166,84,44],[58,84,100]]]
/** One knotted rug. Every knot is computed once and mirrored about both axes. */
function rug(id){
 const NX=341,NY=113,c=document.createElement('canvas');c.width=NX;c.height=NY
 const g=c.getContext('2d'),px=g.createImageData(NX,NY),R=rng(311+id*77),[field,medal,border,dark,light,warm,cool]=wool[id],{abs,min,max,floor,round,hypot,atan2}=Math
 const mod=(a,n)=>((a%n)+n)%n,row=Array.from({length:NY},()=>0)
 for(let j=1,k=0;j<NY;j++){if(R()<.12)k=(R()-.5)*.13;row[j]=k}
 // Small motifs on a cell of the given radius: star, rosette, hooked leaf.
 const star=(x,y)=>{const a=abs(x),b=abs(y),d=max(a,b)*.55+(a+b)*.45;return d<1.2?warm:d<2.6?light:d<3.7||(a<.6||b<.6)&&d<4.8?dark:null}
 const flower=(x,y,p,q)=>{const r=hypot(x,y),n=r-4.9-1.1*cos(8*atan2(y,x));return r<1.5?light:r<2.6?dark:n<-1?(floor((atan2(y,x)/PI+1)*4+.5)%2?p:q):n<.2?dark:null}
 const leaf=(x,y,s)=>{const u=x*.8+y*.6*s,v=-x*.6*s+y*.8;return abs(v)<1.5*(1-(u/4.6)**2)?(abs(v)<.5?light:cool):null}
 const knot=(i,j)=>{
  const x=i-(NX-1)/2,y=j-(NY-1)/2,ex=min(i,NX-1-i),ey=min(j,NY-1-j),e=min(ex,ey)
  if(e<2)return dark
  if(e<4)return light
  if(e<7){const t=ex<ey?abs(y):abs(x);return mod(t+(e-4)*2,7)<3.5?warm:dark}
  if(e<8)return light
  if(e<21){
   // Main border: rosettes and slanting leaves along a wavy stem.
   const side=ex<ey,t=side?abs(y):abs(x),v=e-14.2,u=mod(t+(side?4:0),23)-11.5,s=floor((t+(side?4:0))/23)%2?1:-1
   return flower(u,v,s>0?warm:light,s>0?field:cool)||leaf(abs(u)-9.3,v-s*(u>0?1.8:-1.8),u>0?s:-s)||(abs(v-3.4*s*sin(u*PI/11.5))<.6?warm:null)||border
  }
  if(e<22)return light
  if(e<25){const t=ex<ey?abs(y):abs(x);return mod(t-(e-22)*1.6,6)<3?medal:light}
  if(e<26)return dark
  // Field: spandrels in the corners, stepped medallions with hooks, small stars between them.
  const ax=abs(x),ay=abs(y),hx=NX/2-26,hy=NY/2-26,cx=hx-ax,cy=hy-ay,corner=round(cx/3)*3*.36+round(cy/3)*3*.8
  if(corner<17)return corner>15.4?light:corner>14?dark:mod(ax+ay,9)<1.4?warm:mod(ax-ay,9)<1.4?light:medal
  const many=id===0?[[0,1.72]]:id===1?[[0,1],[-82,1],[82,1]]:[[0,1.15],[-78,.72],[78,.72]]
  for(const [ox,k] of many){
   const u=abs(x-ox)/k,v=ay,step=id===2?3:4,d=round(u/step)*step*.62+v*1.02,r=min(29,hy-1.5)
   if(d<r){
    if(d>r-1.6)return dark
    if(d>r-3.4)return light
    if(d>r-7.5)return mod(u+v,5)<2.4?warm:dark
    if(d>r-9)return light
    const s=flower(u-13.5,v,warm,light)||(v<1.2&&u<10?light:null)||leaf(u-5.5,v-7,-1)||leaf(u-20,v-1.5,1)
    const c=flower(u,v,warm,field);if(d<9)return c||(d>7.6?light:cool)
    return s||medal
   }
   // Hooks on the outline of the medallion.
   if(d<r+4.4&&mod(v,8)<5&&(mod(v,8)<1.6||d>r+2.8))return light
  }
  const gx=mod(x+14,28)-14,gy=mod(y+(floor((x+14)/28)%2?11:0)+11,22)-11
  return star(gx,gy)||leaf(abs(gx)-9,gy-4,1)||(abs(gx)+abs(gy)>23.4?warm:null)||field
 }
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const q=knot(i,j),n=1+row[j]*.7+(R()-.5)*.16,a=(j*NX+i)*4;for(let k=0;k<3;k++)px.data[a+k]=q[k]*n;px.data[a+3]=255}
 g.putImageData(px,0,0);return c
}
// Original river print, fitted into the unused strip below the café windows.
function riverPrint(g){
 const {poly,oval,curve}=pen(g),R=rng(414)
 const pine='#183e40',mist='#fbe0ad',light='#fff3c1',coral='#de5935'
 g.save()
 g.translate(12,812)
 g.beginPath();g.rect(0,0,400,200);g.clip()
 const sky=g.createLinearGradient(0,0,0,104)
 sky.addColorStop(0,'#669b9d');sky.addColorStop(.65,'#f3bb80');sky.addColorStop(1,'#f69158')
 g.fillStyle=sky;g.fillRect(0,0,400,110)
 oval(light,263,75,30)
 poly(mist,0,45,108,32,204,42,84,40,0,54)
 poly(mist,280,26,400,12,400,23,340,22)
 for(const [x,y,w] of [[174,47,10],[204,37,7],[221,52,5]])curve(pine,1.6,x-w,y-3,x-3,y-4,x,y+1,x+2,y-4,x+w,y-5)
 for(let i=0;i<50;i++){
   const x=i*9,y=99-14*cos(x*.015)-R()*7
   oval('#546863',x,y,16,11)
 }
 g.fillStyle='#398389';g.fillRect(0,106,400,94)
 for(let i=0;i<110;i++){
   const x=R()*400,y=107+R()*93
   g.fillStyle=Math.abs(x-263)<R()*48?light:i%2?'#7da69b':'#276774'
   g.fillRect(x,y,4+R()*34,1+R()*2)
 }
 // A streamlined passenger boat, with a warm stripe and broken wake.
 poly(mist,0,151,154,135,224,136,132,145)
 poly(pine,105,119,241,119,213,135,117,135)
 poly(light,107,118,126,114,142,100,192,100,213,114,245,116,223,128,114,128)
 poly(coral,111,123,232,120,223,125,114,126)
 poly(pine,136,113,145,103,190,103,203,113)
 for(let i=0;i<5;i++)poly(light,145+i*11,102,148+i*11,102,148+i*11,114,145+i*11,114)
 poly(coral,155,100,149,91,166,91,170,100)
 poly(pine,0,129,59,148,129,157,193,200,0,200)
 poly(pine,400,142,301,176,242,200,400,200)
 for(const [x,y,h] of [[12,152,134],[51,151,117],[85,162,83],[377,162,101],[349,171,78],[321,181,53]]){
   poly(pine,x-3,y,x,y-h,x+4,y)
   for(let j=0;j<5;j++){
     const t=y-h+j*h*.13,w=h*(.07+j*.026)
     poly(pine,x,t,x+w,t+h*.27,x+2,t+h*.23,x-w,t+h*.3)
   }
 }
 g.restore()
}
export const riverArt=()=>art(1,14/1024,814/1024,396/1024,196/1024)

/** Layer 0 holds the mural in two rows and two painted slogans, layer 1 the window and river print, layer 2 three rugs, layer 3 charts and posters. */
export function artwork(size){
 return [0,1,2,3].map(layer=>{
   const canvas=document.createElement('canvas');canvas.width=canvas.height=size
   const g=canvas.getContext('2d'),k=size/1024
   if(layer===2){for(let i=0;i<3;i++)g.drawImage(rug(i),0,i*size/3,size,size/3);return canvas}
   if(layer===3){g.scale(k,k);posters(g);return canvas}
   for(let row=0;row<2;row++){
     g.save();g.scale(k,k);g.beginPath();g.rect(0,row*400,1024,400);g.clip();g.translate(-1024*row,row*400)
     ;(layer?glass:mural)(g);g.restore()
   }
   if(layer===1){g.scale(k,k);riverPrint(g)}
   if(!layer){
     g.setTransform(k,0,0,k,0,0);g.textAlign='center';g.textBaseline='middle';g.font='bold 74px "Rockwell","Roboto Slab","Georgia",serif'
     for(const [i,line] of ['САМЫЕ  СИЛЬНЫЕ','САМЫЕ  ЛОВКИЕ'].entries()){g.fillStyle='#6b3127';g.fillRect(0,820+i*100,1024,90);g.fillStyle='#ece7da';g.fillText(line,512,868+i*100,980)}
   }
   return canvas
 })
}
// Material codes for a rectangle inside an art layer: offset and extent in texture units.
export const woven=i=>art(2,.001,(i%3+.004)/3,.998,.992/3,0,.95)
export const poster=(name,glow=0)=>{const [x,y,w,h]=sheets[name];return art(3,(x+1)/1024,(y+1)/1024,(w-2)/1024,(h-2)/1024,glow,.75)}
export const art=(layer,u,v,w,h,glow=0,rough=.7)=>[u,v,w,h,53,rough,glow,layer]
