import {floors} from './levels.js'
import {rng,PI,TAU,cos,sin} from './math.js'
export const materials=['concrete_wall_004','hangar_concrete_floor','metal_plate','painted_plaster_wall','rusty_painted_metal','concrete_debris','asphalt_02','peeling_painted_wall','dirty_tiles','blue_metal_plate','grass_path_2','concrete_panels','square_concrete_pavers','rusty_metal_04','concrete_floor_worn_02','concrete_tile_facade','sparse_grass']
// These large colour maps travel after the common walls, floors and metal.
export const deferredColors=new Set(['concrete_debris','asphalt_02','grass_path_2','rusty_metal_04','sparse_grass','herringbone_parquet'])
export const names={unit:0,crane:1,warn:2,hazard:3,exit:4,main:5,console:6,clock:7,grill:8,door:9,number:10,plate:11,room:12,sign:13,diagram:14,caution:15,banner:16,facade:17,meter:18,poster:19,levels:20,cable:21,channel:22,glass:23,vent:24}
// Cyrillic stencil work and instrument faces share a single mipmapped decal atlas.
function surface(w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas
}
export function atlas(scale=1,make=surface){
 const canvas=make(4096*scale,4096*scale)
 const g=canvas.getContext('2d'),rand=rng(545)
 function cell(id,bg){
   g.setTransform(scale,0,0,scale*16/18,id%8*512*scale,Math.floor(id/8)*256*16/18*scale)
   g.clearRect(0,0,512,256)
   if(bg){g.fillStyle=bg;g.fillRect(0,0,512,256)}
 }
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function txt(s,size,y,c='#eee9d5',x=256,weight='bold',max=480){
   g.fillStyle=c;g.font=weight+' '+size+'px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,max)
 }
 function disc(x,y,r,c){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()}
 function frame(c='#dadbc8',n=9){g.strokeStyle=c;g.lineWidth=4;g.strokeRect(n,n,512-2*n,256-2*n)}
 const ink='#212725',white='#e8eadc',red='#a42e1f',gold='#eab434'
 cell(0);txt('4',274,147,red)
 cell(1,'#c38622');frame(ink,6);txt('РЗМ – 4',101,96,ink);txt('ЧАЭС     № 04',39,182,ink)
 cell(2,'#ecbc2b');frame(ink);disc(256,126,21,ink)
 for(let i=0;i<3;i++){let a=TAU*i/3;g.beginPath();g.arc(256,126,106,a,a+PI/3);g.arc(256,126,35,a+PI/3,a,true);g.fillStyle=ink;g.fill()}
 cell(3,'#ecb730')
 g.save();g.beginPath();g.rect(0,0,512,256);g.clip()
 for(let i=-3;i<10;i++){g.beginPath();g.moveTo(i*72,0);g.lineTo(i*72+36,0);g.lineTo(i*72-30,256);g.lineTo(i*72-66,256);g.fillStyle=ink;g.fill()}
 g.restore()
 cell(4,'#24674c');frame();txt('ВЫХОД',108,133)
 cell(5);txt('ЦЕНТРАЛЬНЫЙ ЗАЛ',89,142,ink)
 for(let i=0;i<4;i++){
  cell([6,25,26,27][i],['#656d65','#474f4d','#83908a','#62726f'][i])
  frame('#24292a',2)
  for(let x=0;x<10;x++){
   for(let y=0;y<4;y++){
    const cx=x*49+35,cy=y*57+37
    rect(cx-15,cy-23,30,6,'#d7d5c6');rect(cx-7,cy-21,15,2,'#555')
    if(i===1||(!y && i!==2)){
     rect(cx-20,cy-12,40,33,'#272b29');rect(cx-17,cy-9,34,20,'#ede9d6')
     g.lineWidth=2;g.strokeStyle=ink;g.beginPath();g.arc(cx,12+cy,17,-2.3,-.9);g.stroke()
     g.beginPath();g.moveTo(cx,cy+10);g.lineTo(cx+15*rand()-7,cy-7);g.stroke()
    }else if(i===2){
     rect(cx-21,cy-10,42,24,'#34332c')
     rect(cx-19,cy-8,38,20,rand()<.14?'#e2bc61':'#61645a')
    }else{
     disc(cx,cy,13,'#bcbdb3');disc(cx,cy,11,ink)
     disc(cx,cy-1,8,rand()<.13?'#cf3f1b':'#373733')
     rect(cx-2,cy-7,4,9,'#e8e5d9')
    }
   }
  }
 }
 // A 512 × 256 atlas cell is mapped onto square clock faces in the world.
 cell(7)
 g.save();g.translate(256,128);g.scale(2,1);g.translate(-256,-128)
 disc(256,128,126,ink);disc(256,128,120,'#77776c')
 disc(256,128,118,ink);disc(256,128,115,white)
 for(let i=0;i<60;i++){g.save();g.translate(256,128);g.rotate(i*TAU/60);rect(-2,-109,4,i%5?6:14,ink);g.restore()}
 for(let i=1;i<=12;i++)txt(i+'',25,129-81*cos(i*TAU/12),ink,256+81*sin(i*TAU/12))
 g.save();g.translate(256,128);g.rotate(.69);rect(-4,-65,8,76,ink);g.rotate(1.4);rect(-3,-95,6,110,ink);g.rotate(.4);rect(-1,-102,2,130,red);g.restore()
 disc(256,128,6,ink);disc(256,128,3,red)
 g.restore()
 cell(8,'#242a28');frame('#62685f')
 for(let i=0;i<20;i++){rect(12,11+12*i,488,7,'#4c524d');rect(12,11+12*i,488,2,'#86887e')}
 for(let i=1;i<6;i++)rect(84*i,12,5,232,'#383c39')
 cell(9,'#e1debf');frame(ink);txt('БЩУ – 4',100,105,ink);txt('ПОСТОРОННИМ ВХОД ЗАПРЕЩЁН',26,187,red)
 cell(10);txt('04',268,147,'#edefd9')
 cell(11,'#242d2d');frame();txt('ОПАСНО',74,73,gold);txt('ВЫСОКОЕ',42,146);txt('НАПРЯЖЕНИЕ',42,198)
 cell(12,'#325452');frame();txt('ЦЗ – 4',135,132)
 cell(13,'#e2e3d5');frame(red);txt('ВНИМАНИЕ!',66,67,red);txt('РАДИАЦИОННАЯ',44,137,ink);txt('ОПАСНОСТЬ',44,194,ink)
 cell(14,'#38423e');frame(ink)
 for(let x=-18;x<=18;x++)for(let y=-18;y<=18;y++)if(x*x+y*y<342)rect(253+x*6,125+y*6,5,5,rand()<.07?'#f1b947':'#a6bea0')
 for(let x of [30,400])for(let y=32;y<240;y+=23){rect(x,y,77,3,'#b2c1ae');disc(x+39,y,6,rand()<.5?red:gold)}
 cell(15);txt('ОСТОРОЖНО',69,128,white)
 cell(16,'#ac2820');frame('#e9ba72');txt('СЛАВА ТРУДУ!',96,136,white)
 cell(17);txt('ЧЕРНОБЫЛЬСКАЯ АЭС',85,130,'#9e281d')
 cell(18);txt('+35.500',100,125,ink)
 cell(19,'#e6e3d0');frame(red);txt('ИНСТРУКЦИЯ',32,35,red)
 for(let i=0;i<16;i++)for(let j=0;j<2;j++)rect(30+j*235,64+i*10,130+rand()*88,4,'#585755')
 cell(20);txt('+41.900',100,125,ink)
 cell(21,'#c8c7b8');for(let i=0;i<32;i++)rect(16*i,0,4,256,'#454340')
 cell(22);txt('4А',176,132,white)
 cell(23,'#46595a')
 for(let i=0;i<64;i++)rect(8*i,0,rand()*6,256,rand()<.5?'#3d484a':'#627472')
 cell(24,'#3a4742');frame('#62685f')
 for(let i=0;i<24;i++)rect(10,13+i*10,492,6,'#212723')
 // Crossed cutout foliage, with a distinct branching pattern for each layer.
 const leafColors=new Map()
 for(let layer=0;layer<4;layer++){
   cell(28+layer)
   g.save()
   g.beginPath();g.rect(6,4,500,248);g.clip()
   const twigs=[]
   for(let i=0;i<46;i++){
    const a=rand()*TAU,d=Math.sqrt(rand()),x=256+186*cos(a)*d,y=123+86*sin(a)*d
    const bend=x+(256-x)*.44+rand()*44-22
    g.beginPath();g.moveTo(256,242);g.quadraticCurveTo(bend,y+39,x,y)
    g.strokeStyle='#453e32';g.lineWidth=1+rand()*2.2;g.stroke()
    for(let j=0;j<4;j++){
      const t=rand()*TAU,l=rand(),tx=x+41*l*cos(t),ty=y+21*l*sin(t)
      g.beginPath();g.moveTo(x,y);g.lineTo(tx,ty);g.lineWidth=1;g.stroke()
      twigs.push([tx,ty,34+rand()*46+33*(1-ty/230)])
    }
   }
   for(const [x,y,mid] of twigs){
    for(let j=0;j<34;j++){
     const angle=rand()*TAU,len=Math.sqrt(rand()),v=(mid*(.61+.87*rand())-12*sin(angle)*len)|0
     const lx=x+29*len*cos(angle),ly=y+14*len*sin(angle)
     if(!leafColors.has(v))leafColors.set(v,'rgb('+v+','+Math.floor(v*1.18)+','+Math.floor(v*.65)+')')
     g.fillStyle=leafColors.get(v)
     g.beginPath();g.ellipse(lx,ly,2.2+rand()*4.6,1.18+rand()*1.5,angle*.48,0,TAU);g.fill()
    }
   }
   g.restore()
 }
 cell(32,'#ccc9ac');frame(ink);txt('БЛОК',62,66,ink);txt('№ 4',142,165,red)
 cell(33,ink);frame('#8c8f82');txt('РЗМ',46,55);txt('01   02   03   04   05',28,131);txt('06   07   08   09   10',28,194)
 cell(34);txt('ЦЗ – 4',134,123,white)
 cell(35);disc(256,128,121,ink);disc(256,128,109,'#b2b3a2');disc(256,128,101,white)
 for(let i=-20;i<=20;i++){
   g.save();g.translate(256,128);g.rotate(i*.109);rect(-2,-91,4,i%5?6:16,ink);g.restore()
 }
 g.save();g.translate(256,128);g.rotate(-.93);rect(-3,-80,6,84,red);g.restore();disc(256,128,8,ink)
 txt('МПа',19,174,ink)
 cell(36,'#c9bf9f');frame(ink);txt('СЕКТОР',52,57,ink);txt('04',146,162,ink)
 cell(37,'#2c4444');frame();txt('ГЦН',138,133)
 for(let i=0;i<4;i++){cell(38+i,'#2a4348');frame();txt('ГЦН – '+(i+1),103,131)}
 cell(42,'#22514b');frame();txt('СПУСК    →',93,136)
 cell(43,'#303e3d');frame();txt('ЛИФТ',110,134)
 cell(44);txt('КВАС',168,140,'#1f4f8c')
 cell(45,'#e5e2d6');txt('ГАЗИРОВАННАЯ',56,84,'#a32a22');txt('ВОДА',84,176,'#a32a22')
 cell(46);txt('3',275,147,'#bc3123');cell(48,'#a42e1f');txt('ТЕЛЕФОН',98,133)
 for(const i of [4,6]){cell(43+i);txt(String(i),275,147,'#bc3123')}
 cell(50,'#1a3433');frame();txt('ЦЗ – 4',98,90);txt('+35.500',50,183)
 cell(51,'#dedacb');frame(red);txt('МАШИННЫЙ ЗАЛ',68,130,red)
 cell(52,'#203b37');frame();txt('Ч А Э С',131,141)
 cell(53,'#e7dcb8');frame(red);txt('ПК – 24',107,132,red)
 for(const f of floors){
   cell(f.id,'#21454a');frame('#e0d8ba')
   txt((f.h>0?'+':f.h===0?'±':'')+f.h.toFixed(3),112,101,white)
   txt(f.ru,46,199,gold)
 }
 cell(63,'#705025');frame('#eedba2');txt('КОРИДОР',83,88);txt('БЛОК  3     →',50,184)
 for(let i=0;i<=10;i++){cell(64+i);txt(i===10?'/':String(i),246,132,'#fff8d8')}
 for(const [i,label] of ['ПОЛІССЯ','ЕНЕРГЕТИК','ПРИП’ЯТЬ','ГАСТРОНОМ','УНІВЕРМАГ','ЛАЗУРНИЙ','ПРОМЕТЕЙ','АВАНГАРД','ПОШТА','ЮПІТЕР','АВТОДРОМ','ШКОЛА','КАФЕ','АПТЕКА','ПРИПЯТЬ','АВТОСТАНЦИЯ','ПОЛЕСЬЕ','ЭНЕРГЕТИК'].entries()){
   cell(75+i);txt(label,155,134,i===14?'#e15332':'#f3e9d2',256,700,500)
 }
 cell(93,'#265c67');frame('#fee3a6',7);txt('КАССА',114,134,'#ffe4ae')
 cell(94,'#dbcea9');frame(ink,6);txt('БИЛЕТЫ',56,54,red);txt('КОЛЕСО',48,129,ink);txt('ОБОЗРЕНИЯ',48,195,ink)
 cell(95,'#9d3826');frame('#efdfb4');txt('ВХОД',118,132,white)
 // Irregular clumps of grasses and seed heads seen against paving.
 for(let l=0;l<4;l++){
  cell(96+l)
  for(let i=0;i<192;i++){
   const a=66+rand()*378,u=rand()-.5,h=(.28+rand()*.69)*(1-.62*Math.abs(a-256)/194),x=a+u*109,y=251-h*238
   const v=64+Math.floor(rand()*64)
   g.fillStyle='rgb('+(v+(l%2?34:0))+','+(v+18)+','+(v-28)+')'
   g.beginPath();g.moveTo(a-3,255);g.quadraticCurveTo(a+u*24,y+31,x,y);g.quadraticCurveTo(a+u*31,y+32,a+3,255);g.fill()
   if(rand()>.92)disc(x,y,3+rand()*2,l%2?'#e2cc8f':'#b1b571')
  }
 }
 cell(100,'#274543');frame();txt('КОРИДОР',93,132,white)
 cell(101,'#35655f');frame();txt('МСЧ   № 126',94,134,white)
 cell(102,'#241e17');txt('ПРИПЯТЬ',88,134,white)
 // Draw the textile flecks in one transparent layer per rug. Keep the three
 // random samples per thread so subsequent signs and posters stay unchanged.
 const weave=make(512,256)
 const cloth=weave.getContext('2d'),threads=cloth.createImageData(512,256)
 const light=[228,215,185,38],dark=[23,12,15,50]
 function flecks(){
   const pixels=threads.data
   pixels.fill(0)
   for(let i=0;i<16000;i++){
     const x=Math.floor(rand()*512),y=Math.floor(rand()*256),color=rand()<.5?light:dark
     const offset=4*(x+512*y)
     pixels.set(color,offset)
     if(x<511){
       pixels.set(color,offset+4)
       pixels[offset+7]=color[3]/2
     }
   }
   cloth.putImageData(threads,0,0);g.drawImage(weave,0,0)
 }
 // Woven medallions, bulletin boards, exhibition graphics and shop signs.
 for(const [id,col] of ['#732f28','#3b5a58','#523844'].entries()){
   cell(103+id,col)
   for(let i=0;i<6;i++)frame(i%2?'#cca568':'#41312b',6+i*5)
   for(let i=0;i<19;i++)for(let j=0;j<9;j++){
     const x=40+24*i,y=36+23*j
     disc(x,y,7,'#aa8455');disc(x,y,4,col)
   }
   if(id===0){
     for(let k=0;k<16;k++){
       g.save();g.translate(256,128);g.scale(1.61,.85);g.rotate(k*TAU/16)
       for(let j=0;j<3;j++){
         g.beginPath();g.ellipse(54,0,55-6*j,17-5*j,0,0,TAU)
         g.fillStyle=[ink,'#b99052',col][j];g.fill()
       }
       g.restore()
     }
     disc(256,128,26,'#caab69');disc(256,128,19,col)
   }else for(let i=0;i<3;i++){
     g.save();g.translate(126+i*130,128);g.scale(1,.91);g.rotate(.7854)
     for(let j=0;j<7;j++){const r=61-7*j;rect(-r,-r,2*r,2*r,[col,'#d6b679','#392d25',col,'#a55c3f','#dabf91',col][j])}
     g.restore()
   }
   flecks()
 }
 cell(106,'#22382f')
 // Wiped chalk: broad pale swipes of the sponge, then a hand that never repeats a letter.
 for(let i=0;i<46;i++){g.save();g.translate(rand()*512,rand()*256);g.rotate((rand()-.5)*.7);g.fillStyle=`rgba(205,212,196,${.012+rand()*.028})`;g.beginPath();g.ellipse(0,0,40+rand()*110,7+rand()*15,0,0,TAU);g.fill();g.restore()}
 const chalk=(text,size,x,y)=>{
   g.save();g.font=`${size}px "Segoe Script","Bradley Hand","Snell Roundhand","Comic Sans MS",cursive`;g.textAlign='left';g.textBaseline='middle'
   for(const q of text){g.save();g.translate(x,y+(rand()-.5)*size*.1);g.rotate((rand()-.5)*.11);g.fillStyle=`rgba(232,234,222,${.68+rand()*.24})`;g.fillText(q,0,0);g.restore();x+=g.measureText(q).width*(.93+rand()*.07)}
   g.restore()
 }
 chalk('25 апреля 1986 г.',17,300,22);chalk('Классная работа',17,30,26)
 chalk('a² + b² = c²',25,34,74);chalk('144 + 25 = 169',20,40,114);chalk('c = √169 = 13',20,40,148);chalk('Ответ: 13 см',17,40,190)
 g.strokeStyle='rgba(232,234,222,.75)';g.lineWidth=2
 g.beginPath();g.moveTo(312,200);g.lineTo(456,203);g.lineTo(313,92);g.closePath();g.stroke()
 g.beginPath();g.moveTo(313,186);g.lineTo(327,186);g.lineTo(326,201);g.stroke()
 chalk('b = 12',16,360,219);chalk('a = 5',16,262,146);chalk('c',18,396,138)
 for(let i=0;i<900;i++)rect(rand()*512,rand()*256,1+rand()*2,1,'#22382f66')
 cell(107,'#7e352b');frame('#dbac67',5);txt('ОБЪЯВЛЕНИЯ',39,34,gold)
 for(let i=0;i<6;i++){
   rect(18+i*81,60+rand()*8,67,151,white)
   for(let j=0;j<15;j++)rect(23+i*81,77+j*8,37+rand()*17,j===0?5:2,ink)
 }
 cell(108,'#dbd3b6');txt('АПРЕЛЬ',42,36,red);txt('25',133,125,ink);txt('ПЯТНИЦА   1986',33,223,red)
 cell(109,'#303737');frame(ink,8)
 for(let i=0;i<13;i++)for(let j=0;j<6;j++)rect(20+i*37,22+j*37,31,29,i%5===0?'#d2b476':'#bdb6a4')
 cell(110,'#b7cbcd')
 for(let j=0;j<8;j++)for(let i=0;i<116;i++){
   const color=['#9eb7ae','#718d82','#465f51','#354933','#254131','#333a2c','#363525','#1f2721'][j]
   const x=i*4.6,y=138+Math.sin(i*.053+j)*23+j*11-rand()*23
   rect(x,y,7,256-y,color)
 }
 disc(386,75,33,'#f6dc9f')
 for(const [i,label] of ['РЕГИСТРАТУРА','БАССЕЙН','СЦЕНА','БУФЕТ','КАССЫ','ВЕСТИБЮЛЬ','ПРИПЯТЬ','ПОЧТА','ГАРДЕРОБ','ГОСТИНИЦА   ПОЛЕСЬЕ','МАГАЗИН','ЗАЛ ОЖИДАНИЯ','ЧИТАЛЬНЫЙ ЗАЛ','РАЗДЕВАЛКА','УЧЕБНЫЙ КЛАСС'].entries()){
   cell(111+i,'#413632');frame('#ac9762')
   txt(label,96,133,'#f4d597')
 }
 // Two original leaded glass panels for the riverside café.
 for(let j=0;j<2;j++){
   cell(126+j)
   const color=['#064978','#228bab','#74ced3','#d3e7c7','#fab535','#cb3f20','#ef6d29','#fdee96']
   g.save()
   g.beginPath();g.rect(0,0,512,256);g.clip()
   g.translate(j?304:215,j?152:104);g.scale(1.22,1)
   const n=19,angle=TAU/n
   const ring=(k,i)=>[0,39,61,88+12*sin(i*.8),148+32*cos(i),246,460][k]
   for(let k=0;k<6;k++)for(let i=0;i<n;i++){
     if(k>2&&rand()<.245)continue
     g.beginPath()
     for(const [m,a] of [[k,i],[k+1,i],[k+1,i+1],[k,i+1]]){
       const d=angle*a+m*.104
       g.lineTo(ring(m,a)*cos(d),ring(m,a)*sin(d))
     }
     g.closePath()
     g.fillStyle=color[(k<2||k===2&&i%3?4:0)+Math.floor(rand()*4)]
     g.fill();g.strokeStyle='#181d20';g.lineWidth=3;g.stroke()
   }
   g.restore()
 }
 // Painted signs, repertoire and timetable are original period studies.
 for(let i=1;i<=8;i++){cell(135+i);txt('ТГ-'+i,190,128,'#57402f',256,'bold',440)}
 cell(128,'#184f61');frame('#c3d6ca');txt('СОЮЗПЕЧАТЬ',85,133)
 cell(129,'#245784');frame();txt('А',157,92);txt('ПЛОЩАДЬ',41,208)
 cell(130,'#eae1c5');frame(ink,8);txt('РАСПИСАНИЕ',42,44,red)
 for(let i=0;i<6;i++)txt([6+i*2,7+i*2,8+i*2].map(k=>k+'.'+['05','25','45'][i%3]).join('    '),24,85+27*i,ink)
 cell(131,'#833529');frame(gold,6);txt('БЫСТРЕЕ    СИЛЬНЕЕ    ЛОВЧЕЕ',90,132)
 cell(132,'#efe0b9');frame(red,8);txt('ДВОРЕЦ КУЛЬТУРЫ',30,37,ink)
 txt('ЭНЕРГЕТИК',72,102,red);rect(37,152,438,5,red);txt('КОНЦЕРТ   •   19.00',42,200,ink)
 cell(133,'#903628');txt('ПРИВЕТСТВУЕМ  РЕШЕНИЯ  XXVII  СЪЕЗДА  КПСС!',87,132,white)
 cell(134,'#e8e4cf');frame(ink,6);txt('ПРАВДА',72,51,red)
 // Set columns: real letters, headlines of two lines and a grey press photo.
 {const words='план труд смена завод бригада партия съезд рабочий энергия строитель город новый работа весна молодёжь колхоз реактор мирный атом победа наука решение пятилетка качество срок совет депутат мастер цех'.split(' ')
  g.fillStyle=ink;g.textAlign='left';g.textBaseline='alphabetic'
  for(let j=0;j<4;j++){const x=21+j*120;g.font='bold 11px Arial';g.fillText(words[Math.floor(rand()*words.length)].toUpperCase()+' '+words[Math.floor(rand()*words.length)].toUpperCase(),x,98,110)
   g.font='7px "Times New Roman",serif';for(let i=0;i<20;i++){if(j===1&&i>2&&i<11||j===2&&i>12&&i<19)continue;let t='';while(t.length<27)t+=words[Math.floor(rand()*words.length)]+' ';g.fillText(t,x,107+i*7,rand()<.12?64:112)}}
  for(const [x,y] of [[141,126],[261,196]]){rect(x,y,111,46,'#8d8a7e');for(let k=0;k<7;k++)rect(x+4+k*15,y+14+rand()*12,11,30-rand()*10,'#4b4943');rect(x,y+46,111,1,ink)}
  g.textAlign='center';g.textBaseline='middle'}
 cell(135,'#f3e9d7');frame('#252320',6);txt('43  26   КИ',125,137,ink)
 return canvas
}
