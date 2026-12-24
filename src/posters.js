// Wall charts, posters and an exercise book, drawn from scratch in the manner of the period. One square sheet, 1024 units wide.
import {rng,TAU,PI,sin,cos} from './math.js'
// Coarse coast lines as longitude and latitude in degrees, estimated by eye.
const land={
 e:[-10,36,-9,43,-1,44,-4,48,2,51,8,54,9,57,12,56,18,55,22,58,29,60,24,61,21,64,25,66,18,63,17,60,12,56,6,58,5,62,14,68,26,71,40,67,44,69,60,69,70,73,85,74,104,78,113,74,140,73,160,70,180,69,178,65,163,60,162,56,156,51,156,58,150,59,137,54,141,52,131,43,128,39,129,35,126,35,125,40,121,39,122,31,117,24,108,21,109,13,105,9,100,13,104,1,98,9,97,17,91,22,86,20,80,15,78,8,73,17,72,21,67,25,57,26,56,27,50,30,56,25,59,22,52,16,43,13,35,28,36,36,27,37,26,40,23,38,22,40,19,41,13,45,18,40,16,38,12,42,8,44,3,42,0,39,-5,36],
 f:[-6,35,10,37,11,33,20,31,32,31,37,21,43,12,51,12,41,-2,39,-8,40,-15,35,-22,32,-29,26,-34,18,-34,12,-18,13,-8,9,0,9,4,-8,5,-13,9,-17,15,-16,23,-10,30],
 n:[-168,66,-156,71,-125,70,-95,69,-93,62,-82,55,-79,52,-78,58,-70,61,-64,59,-56,52,-65,48,-61,46,-70,43,-75,38,-81,31,-80,26,-84,30,-94,30,-97,26,-97,20,-91,18,-87,21,-88,16,-83,10,-78,8,-85,11,-95,16,-105,20,-112,30,-117,33,-124,41,-124,48,-133,56,-148,60,-162,55,-158,59,-165,61],
 s:[-78,8,-72,12,-62,10,-51,4,-50,0,-35,-6,-39,-14,-41,-22,-48,-26,-53,-33,-57,-37,-63,-40,-66,-46,-68,-54,-74,-52,-73,-40,-70,-20,-77,-12,-81,-4,-79,2],
 g:[-55,60,-43,60,-22,70,-18,80,-35,83,-60,81,-70,77,-54,70],a:[114,-22,122,-18,130,-12,136,-12,139,-17,142,-11,146,-19,153,-27,150,-37,143,-39,137,-34,130,-32,115,-34],
 u:[-5,50,1,51,0,53,-3,58,-5,57,-3,54],j:[130,31,140,36,142,43,140,41,136,36],m:[44,-25,50,-16,47,-25],i:[96,5,106,-6,114,-8,104,-3],b:[109,1,117,7,118,-2,111,-3],w:[131,-1,141,-3,150,-10,138,-8],z:[173,-35,178,-38,168,-46,167,-45]}
export function posters(g){
 const R=rng(1959),ink='#1f2a35',red='#a92b21',paper='#e9e0c6',box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const say=(t,x,y,size,c=ink,weight='bold',align='center',wide=1e4,face='"Arial Narrow","Roboto Condensed",Arial,sans-serif')=>{g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.font=weight+' '+size+'px '+face;g.fillText(t,x,y,wide)}
 const at=(x,y,w,h,back,draw)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);box(back,0,0,w,h);draw(w,h);g.restore()}
 // Political map with grid, relief tints and a legend.
 at(0,0,512,340,paper,(w,h)=>{
  box('#a9c7cf',12,30,w-24,h-60);const X=l=>12+(l+180)/360*(w-24),Y=b=>34+(84-b)/142*(h-68)
  g.strokeStyle='#7fa3ad';g.lineWidth=.7;for(let l=-150;l<180;l+=30){g.beginPath();g.moveTo(X(l),30);g.lineTo(X(l),h-30);g.stroke()}for(let b=-45;b<84;b+=15){g.beginPath();g.moveTo(12,Y(b));g.lineTo(w-12,Y(b));g.stroke()}
  for(const [k,p] of Object.entries(land)){
   g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(X(p[i]),Y(p[i+1]));g.closePath();g.save();g.lineWidth=5;g.strokeStyle='#c4dadd';g.stroke()
   g.fillStyle={e:'#d8c88f',f:'#e2b96f',n:'#c9cf98',s:'#a8c088',g:'#eceae0',a:'#dfa873'}[k]||'#cbbf84';g.fill();g.clip()
   if(k==='e'){g.beginPath();for(const [l,b] of [[22,49],[24,56],[29,60],[30,72],[190,74],[190,62],[163,50],[143,45],[131,42],[120,50],[98,50],[87,49],[80,42],[68,37],[54,37],[48,42],[40,43],[33,46]])g.lineTo(X(l),Y(b));g.closePath();g.fillStyle='#d98f86';g.fill()}
   for(let i=0;i<150;i++){g.fillStyle=i%2?'#7a5a2c18':'#4f7a3a16';g.beginPath();g.arc(X(-180+R()*360),Y(-55+R()*135),2+R()*9,0,TAU);g.fill()}
   g.restore();g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(X(p[i]),Y(p[i+1]));g.closePath();g.lineWidth=.8;g.strokeStyle='#5b5a49';g.stroke()
  }
  say('С С С Р',X(95),Y(62),17,'#5a1f1c');say('АФРИКА',X(20),Y(9),9);say('СЕВЕРНАЯ АМЕРИКА',X(-103),Y(48),7);say('ЮЖНАЯ АМЕРИКА',X(-59),Y(-13),7);say('АВСТРАЛИЯ',X(134),Y(-25),7)
  for(const [t,l,b] of [['ТИХИЙ ОКЕАН',-150,4],['АТЛАНТИЧЕСКИЙ ОКЕАН',-34,24],['ИНДИЙСКИЙ ОКЕАН',78,-26]])say(t,X(l),Y(b),7,'#39687a','italic')
  g.strokeStyle=ink;g.lineWidth=1.5;g.strokeRect(12,30,w-24,h-60);g.strokeRect(6,6,w-12,h-12);say('ПОЛИТИЧЕСКАЯ КАРТА МИРА',w/2,19,15);say('Масштаб 1 : 20 000 000',w/2,h-18,8)
 })
 // Periodic system in the short form used in Soviet schools.
 at(512,0,512,340,'#efe8d2',(w,h)=>{
  say('ПЕРИОДИЧЕСКАЯ СИСТЕМА ЭЛЕМЕНТОВ Д. И. МЕНДЕЛЕЕВА',w/2,17,14)
  const rows=['H,,,,,,,He','Li,Be,B,C,N,O,F,Ne','Na,Mg,Al,Si,P,S,Cl,Ar','K,Ca,Sc,Ti,V,Cr,Mn,Fe Co Ni','Cu,Zn,Ga,Ge,As,Se,Br,Kr','Rb,Sr,Y,Zr,Nb,Mo,Tc,Ru Rh Pd','Ag,Cd,In,Sn,Sb,Te,I,Xe','Cs,Ba,La*,Hf,Ta,W,Re,Os Ir Pt','Au,Hg,Tl,Pb,Bi,Po,At,Rn','Fr,Ra,Ac**,Ku,Ns,,,'],start=[1,3,11,19,29,37,47,55,79,87],x0=26,cw=(w-x0-12)/8.6,ch=23.6
  for(let c=0;c<8;c++){const W=c===7?cw*1.6:cw;box('#d8cda9',x0+c*cw,30,W,14);say(['I','II','III','IV','V','VI','VII','VIII'][c],x0+c*cw+W/2,37.5,10)}
  rows.forEach((row,r)=>{let z=start[r];row.split(',').forEach((t,c)=>{
   const x=x0+c*cw,y=44+r*ch,W=c===7?cw*1.6:cw;box(c===7&&r%2===0&&r?'#e9c9c0':c<2&&r%2-1?'#efc4b4':['#f3ddb0','#cfe0cf','#f0d5a8','#c8d9e4'][(c+r)%4],x,y,W,ch)
   g.strokeStyle='#4a4a40';g.lineWidth=.8;g.strokeRect(x,y,W,ch);if(!t){if(!r)return;z++;return}
   const many=t.split(' ');many.forEach((s,i)=>{const X=x+W*(i+.5)/many.length;say(s,X-(many.length>1?0:7),y+ch*.42,many.length>1?10:14,['#a1291f','#1f2a35','#1f4a86'][(c+r)%3]);say(String(z),X+(many.length>1?0:12),y+ch*(many.length>1?.8:.3),6.5,ink,'normal');z++})
   if(many.length<2)box('#6b685a',x+W*.2,y+ch*.79,W*.5,1.4)
   if(c===2&&r===7)z=72;if(c===2&&r===9)z=104
  })})
  rows.forEach((_,r)=>say(String(r+1),14,44+(r+.5)*ch,10))
  for(const [k,t] of ['* Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu','** Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr'].entries()){box(k?'#cfe0cf':'#f3ddb0',x0,287+k*21,w-x0-12,18);t.split(' ').forEach((s,i)=>say(s,x0+16+i*31.6,296+k*21,11))}
  g.strokeStyle=ink;g.lineWidth=2;g.strokeRect(4,4,w-8,h-8)
 })
 // Eye test chart: ten rows of Ш Б М Н К Ы И.
 at(0,340,256,340,'#f1efe6',(w,h)=>{
  let y=26;for(const [t,s] of [['Ш Б',46],['М Н К',34],['Ы М Б Ш',26],['Б Ы Н К М',20],['И Н Ш М К',15],['Н Ш Ы И К Б',12],['Ш И Н Б К Ы',9.5],['К Н Ш М Ы Б И',7.5],['Б К Ш М И Ы Н',6]]){y+=s*.5+4;say(t.replace(/ /g,'  '),w/2,y,s);say('D = '+(1000/s/20).toFixed(1),24,y,6,ink,'normal');y+=s*.5+8}
  g.strokeStyle='#8c8a80';g.lineWidth=2;g.strokeRect(3,3,w-6,h-6)
 })
 // The peaceful atom.
 at(256,340,256,340,'#b5301f',(w,h)=>{
  g.fillStyle='#e8b64a';for(let i=0;i<24;i++){g.save();g.translate(w/2,142);g.rotate(i*TAU/24);g.globalAlpha=.32;g.beginPath();g.moveTo(-7,0);g.lineTo(7,0);g.lineTo(22,-250);g.lineTo(-22,-250);g.fill();g.restore()}
  g.strokeStyle='#f3e6c6';g.lineWidth=6;for(let i=0;i<3;i++){g.beginPath();g.ellipse(w/2,142,92,33,i*PI/3+.26,0,TAU);g.stroke()}
  g.fillStyle='#f3e6c6';g.beginPath();g.arc(w/2,142,15,0,TAU);g.fill()
  box('#22303c',0,246,w,94);box('#f3e6c6',22,196,34,50);box('#f3e6c6',62,214,130,32);for(const x of [204,222]){g.fillStyle='#f3e6c6';g.beginPath();g.moveTo(x,246);g.lineTo(x+4,170);g.lineTo(x+9,170);g.lineTo(x+13,246);g.fill()}for(let i=0;i<9;i++)box('#b5301f',68+i*13.6,222,8,14)
  say('МИРНЫЙ АТОМ —',w/2,272,26,'#f3e6c6','bold','center',230);say('В КАЖДЫЙ ДОМ!',w/2,306,28,'#e8b64a','bold','center',230)
 })
 // Library.
 at(512,340,256,340,'#dfd2ae',(w,h)=>{
  box('#2f5a55',0,0,w,212);g.fillStyle='#e6b54c';g.beginPath();g.arc(w/2,130,62,0,TAU);g.fill()
  for(const k of [-1,1]){g.fillStyle='#f4eedd';g.beginPath();g.moveTo(w/2,120);g.quadraticCurveTo(w/2+k*50,86,w/2+k*106,112);g.lineTo(w/2+k*106,198);g.quadraticCurveTo(w/2+k*50,172,w/2,206);g.fill();g.strokeStyle='#8a8370';g.lineWidth=1.6;for(let i=0;i<6;i++){g.beginPath();g.moveTo(w/2+k*12,134+i*10);g.quadraticCurveTo(w/2+k*50,108+i*10,w/2+k*94,125+i*10);g.stroke()}}
  box(red,0,212,w,10);say('КНИГА —',w/2,250,36,red);say('ИСТОЧНИК ЗНАНИЙ',w/2,288,27,ink,'bold','center',236);say('Библиотека ДК «Энергетик»',w/2,321,13,ink,'normal','center',220)
 })
 // Hygiene poster for the clinic.
 at(768,340,256,340,'#d9e3dd',(w,h)=>{
  box('#2d6a7c',0,0,w,54);say('ЧИСТЫЕ РУКИ',w/2,28,31,'#f3f0e2','bold','center',236)
  g.fillStyle='#8fb7c4';box('#7f8d8f',118,66,20,34);box('#7f8d8f',96,92,64,13);for(let i=0;i<15;i++){g.fillStyle='#5b9ab3';g.beginPath();g.ellipse(112+(i%4)*11,118+i*6,3,8,0,0,TAU);g.fill()}
  for(const k of [-1,1]){g.save();g.translate(w/2+k*42,212);g.scale(k,1);g.rotate(-.5);g.fillStyle='#dba880';g.beginPath();g.ellipse(0,0,46,23,0,0,TAU);g.fill();for(let i=0;i<4;i++){g.save();g.translate(-34,-15+i*10);g.rotate(.12*(i-1.5));g.beginPath();g.ellipse(-20,0,28,6.4,0,0,TAU);g.fill();g.restore()}box('#f1f1ea',38,-24,46,48);g.restore()}
  for(let i=0;i<40;i++){g.fillStyle='#ffffffb0';g.beginPath();g.arc(70+R()*116,190+R()*50,2+R()*8,0,TAU);g.fill()}
  say('ЗАЛОГ ЗДОРОВЬЯ!',w/2,290,27,red,'bold','center',232);say('МСЧ-126 · г. Припять',w/2,322,12,ink,'normal')
 })
 // Alphabet frieze.
 at(0,680,512,340,'#f2ead2',(w,h)=>{
  say('А З Б У К А',w/2,22,24,red);[...'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'].forEach((q,i)=>{const c=i%9,r=floor(i/9),x=14+c*54,y=42+r*73;box(['#e7c98a','#b9d2c4','#e3b3a0','#bfd0df'][(c+r)%4],x,y,50,68);say(q,x+18,y+26,34,'АЕЁИОУЫЭЮЯ'.includes(q)?red:'#1f4a86');say(q.toLowerCase(),x+39,y+34,20,ink,'normal');say(q+q.toLowerCase(),x+25,y+56,14,'#3d4a4a','italic','center',46,'"Segoe Script","Comic Sans MS",cursive')})
 })
 // Open exercise book, squared paper with ink.
 at(512,680,512,340,'#eceadb',(w,h)=>{
  g.lineWidth=.8;g.strokeStyle='#a9c0d8';for(let x=0;x<w;x+=10.6){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=0;y<h;y+=10.6){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
  for(const x of [214,470]){g.strokeStyle='#c8605a';g.lineWidth=1.4;g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
  const hand='"Segoe Script","Bradley Hand","Comic Sans MS",cursive',line=(t,x,y,s=15)=>{g.save();g.translate(x,y);g.rotate((R()-.5)*.014);say(t,0,0,s,'#263a7c','normal','left',200,hand);g.restore()}
  line('25 апреля',62,20);line('Классная работа',34,42);line('№ 214.',16,68);line('a² + b² = c²',30,90);line('144 + 25 = 169',30,112);line('c = √169 = 13 (см)',30,134);line('Ответ: 13 см.',16,158);line('№ 215.',16,190);line('x² − 5x + 6 = 0',30,212);line('D = 25 − 24 = 1',30,234);line('x₁ = 3;  x₂ = 2',30,256)
  line('№ 216.',274,20);line('S = ½ · 12 · 5 = 30',286,44);line('P = 5 + 12 + 13 = 30',286,66);line('Проверка:',274,96);g.strokeStyle='#263a7c';g.lineWidth=1.7;g.beginPath();g.moveTo(300,210);g.lineTo(300,130);g.lineTo(440,210);g.closePath();g.stroke();line('5',284,172,13);line('12',360,223,13);line('13',378,160,13)
  const f=g.createLinearGradient(236,0,276,0);f.addColorStop(0,'#0000');f.addColorStop(.5,'#0006');f.addColorStop(1,'#0000');g.fillStyle=f;g.fillRect(236,0,40,h)
 })
 for(let i=0;i<9000;i++)box(R()<.5?'#ffffff0c':'#1a12080e',R()*1024,R()*1020,2,2)
}
const floor=Math.floor
/** Place of each picture on the sheet: x, y, width, height in units of 1024. */
export const sheets={map:[0,0,512,340],elements:[512,0,512,340],eyes:[0,340,256,340],atom:[256,340,256,340],books:[512,340,256,340],hands:[768,340,256,340],alphabet:[0,680,512,340],notes:[512,680,512,340]}
