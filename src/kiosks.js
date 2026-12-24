// Street trade and services on the squares in 1986: kvass tanker, soda machines, telephone boxes.
// The types follow common Soviet models of the period, their positions here are invented.
import {surface as s,tint,lit} from './geometry.js'
import {PI,rot,cos,sin} from './math.js'
const H=PI/2,horizontal=rot(0,0,H)
const chrome=s(0xc4c8c8,3,.24,.85,3),rubber=s(0x17181a,3,.8,.02,2),dark=s(0x2a2d2f,3,.5,.3,2),glass=s(0x9fb4b8,3,.08,.1,3)
/** Tank trailer for draught kvass, the serving hatch on +z. */
export function kvass(b){
 const yellow=s(0xe0a321,3,.32,.05,2),B=b.box.bind(b),C=b.cyl.bind(b),pad=(...a)=>b.shape('pad',...a)
 C(0,1.18,0,.56,2.3,yellow,horizontal,'tube')
 for(const k of [-1,1]){b.shape('globe',k*1.14,1.18,0,.34,1.11,1.11,yellow);C(k*.72,1.18,0,.572,.05,tint(yellow,.86),horizontal,'tube')}
 C(-.1,1.76,0,.2,.12,chrome);b.link([-.28,1.84,0],[.08,1.84,0],.025,chrome)
 for(const k of [-1,1]){b.link([-1.2,.56,k*.38],[1.25,.56,k*.38],.09,dark);b.link([1.2,.56,k*.38],[2.35,.5,0],.07,dark);b.shape('carTyre',0,.33,k*.72,1.1,1.1,1.1,rubber,k<0?rot(PI):rot());b.shape('carHub',0,.33,k*.73,1.1,1.1,1.1,chrome,k<0?rot(PI):rot());pad(0,.72,k*.72,.86,.05,.24,tint(yellow,.9))}
 C(2.38,.26,0,.03,.52,dark);C(2.38,.05,0,.07,.05,rubber,rot(H))
 // Counter with taps, glass rinser and mugs.
 B(-.72,1.0,.68,.62,.05,.4,chrome);B(-.72,.78,.6,.6,.4,.12,tint(yellow,.95));for(const q of [-.14,.1]){C(-.72+q,1.24,.6,.022,.2,chrome);b.link([-.72+q,1.32,.6],[-.72+q,1.32,.74],.026,chrome);b.link([-.72+q,1.32,.74],[-.72+q,1.26,.74],.022,chrome)}
 for(let i=0;i<5;i++)b.shape('mug',-.95+i*.085,1.07,.78,.08,.1,.08,glass,rot(i))
 for(const k of [-1,1])b.sign(.3,1.22,k*.585,1.1,.55,44,rot(k>0?0:PI))
 // The seller's folding chair, a pail and a parasol.
 b.group(-1.5,0,1.15,rot(2.4),()=>{B(0,.44,0,.38,.03,.36,s(0x6b7d58,28,.9));B(0,.72,.18,.38,.26,.025,s(0x6b7d58,28,.9),rot(0,.12));for(const k of [-1,1]){b.link([k*.18,0,-.18],[k*.18,.86,.22],.022,chrome);b.link([k*.18,0,.2],[k*.18,.44,-.18],.022,chrome)}})
 C(-.2,.15,.95,.13,.28,s(0x8b9294,3,.4,.6,3));C(-1.35,1.1,.7,.022,2.2,chrome)
 for(let i=0;i<8;i++){const a=i*PI/4,c=a+PI/4,m=s(i%2?0xe9e4d3:0xc7402e,28,.8,.02,2);for(let j=0;j<5;j++){const t=(j+.5)/5,q=a+(c-a)*t;b.link([-1.35,2.32,.7],[-1.35+cos(q)*1.12,2.0,.7+sin(q)*1.12],.012,m,.19)}}
}
/** Row of machines that sold soda water with or without syrup. Front on +z. */
export function sodaMachines(b,n=3){
 const B=b.box.bind(b),pad=(...a)=>b.shape('pad',...a)
 for(let i=0;i<n;i++)b.group((i-(n-1)/2)*.98,0,0,rot(),()=>{
  const red=s(i===1?0x2c6f9b:0xb8322a,3,.3,.08,2),pale=s(0xe5e2d6,3,.36,.05,2)
  B(0,.05,0,.84,.1,.62,dark);pad(0,.95,0,.88,1.72,.68,red);B(0,1.52,.345,.78,.42,.02,pale);b.sign(0,1.53,.358,.76,.36,45)
  // Niche with the shared glass and the rinsing grid.
  B(0,.98,.335,.46,.44,.03,dark);B(0,.79,.35,.42,.03,.1,chrome);b.shape('mug',-.09,.85,.36,.075,.1,.075,glass);b.link([.08,1.19,.35],[.08,1.1,.37],.03,chrome)
  B(.31,1.16,.35,.1,.2,.02,chrome);B(.31,1.2,.362,.045,.006,.006,dark);B(.31,1.11,.362,.045,.006,.006,dark);for(const k of [0,1])b.cyl(.31,.98-k*.09,.35,.026,.03,k?pale:chrome,rot(0,H))
  B(-.31,1.05,.35,.1,.34,.012,pale);pad(0,.42,.342,.72,.5,.02,tint(red,.9));b.cyl(.27,.42,.36,.014,.03,chrome,rot(0,H))
 })
}
/** Telephone box, door on +z. The clear panes are left out: opaque geometry could only show them as mirrors. */
export function phoneBox(b){
 const frame=s(0xb9372c,3,.38,.12,2),B=b.box.bind(b)
 B(0,.05,0,.94,.1,.94,s(0x8c8b85,0,.85));B(0,2.26,0,.98,.16,.98,frame);B(0,2.36,0,.86,.06,.86,frame)
 for(const x of [-1,1])for(const z of [-1,1])B(x*.44,1.16,z*.44,.055,2.14,.055,frame)
 for(const k of [-1,1])for(const y of [.32,1.0,1.68]){B(k*.44,y-.23,0,.04,.04,.84,frame);if(k<0)B(0,y-.23,k*.44,.84,.04,.04,frame)}
 B(0,.55,-.44,.84,.9,.012,tint(frame,.9))
 b.group(-.42,0,.45,rot(-.3),()=>{for(const u of [.03,.81])B(u,1.16,0,.05,2.1,.04,frame);for(const y of [.13,.8,2.19])B(.42,y,0,.8,.06,.04,frame);B(.42,.46,0,.74,.62,.012,tint(frame,.9));b.link([.73,1.0,.05],[.73,1.3,.05],.022,chrome)})
 for(const k of [-1,1]){b.sign(0,2.26,k*.494,.86,.15,48,rot(k>0?0:PI));b.sign(k*.494,2.26,0,.86,.15,48,rot(k*H))}
 // Coin telephone with handset on the back wall.
 b.shape('pad',0,1.42,-.36,.26,.36,.14,s(0x75797a,3,.35,.4,3));b.cyl(.03,1.4,-.285,.062,.014,s(0x1a1b1c,3,.4),rot(0,H));b.cyl(.03,1.4,-.276,.028,.01,chrome,rot(0,H));B(.03,1.55,-.287,.05,.008,.006,rubber)
 b.link([-.17,1.32,-.33],[-.17,1.52,-.33],.036,rubber);for(const y of [1.31,1.53])b.cyl(-.17,y,-.31,.03,.05,rubber,rot(0,H));b.wire([-.17,1.3,-.33],[-.05,1.28,-.33],.22,.01,chrome,8);B(0,1.08,-.33,.5,.025,.2,chrome)
}
/** What stands on the square in front of the hotel: kind, u, v, turn, half extents. */
export const wares=[['kvass',22.5,126,.75,1.5,1.5],['soda',9,64.6,0,1.6,.5],['soda',45,107.5,-H,.5,1.6],['phone',-11.3,102.4,H,.55,.55],['phone',-11.3,104,H,.55,.55],['phone',61.8,121,-H,.55,.55],['bicycle',23.6,115.6,.4,.95,.5],['bicycle',5.2,70.2,1.2,.6,.95],['pram',20.3,128.3,2.6,.7,.7],['pram',-4.6,79.5,1.9,.7,.7],['bicycle',49,131,.9,.8,.8],['pram',46.5,117,.3,.7,.7]]
/** Customers and passers-by at the stalls, in world coordinates. The square is turned with the hotel. */
export function visitors(){
 const x0=164.24773945,z0=-118.04844273,a0=-.967566474,at=(u,v)=>({x:x0+cos(a0)*u+sin(a0)*v,z:z0-sin(a0)*u+cos(a0)*v})
 // The seller stands behind the counter, a short queue in front of it.
 return [[20.75,127.25,.75+PI*.0,'woman',.13],[22.6,128.1,.75+PI,'man',.31],[23.3,128.9,.75+PI,'boy',.52],[24,129.5,.75+PI,'woman',.74],[9.9,65.9,PI,'girl',.44],[8.0,66.1,PI,'boy',.67],[10.8,67.3,PI-.4,'woman',.93],[-10.3,103.2,-H,'man',.22],[-5.6,79.1,1.9,'woman',.61],[-6.2,80.1,1.4,'gran',.29],[45.6,117.3,.3,'woman',.83],[44.4,108.2,H,'boy',.12],[44.2,106.9,H,'man',.66],[22.1,116.5,2.4,'man',.35],[6.6,69.6,.9,'boy',.77]].map(([u,v,a,kind,seed])=>({...at(u,v),yaw:a+a0,kind,seed}))
}
export function furnishSquare(b,kit){
 for(const [i,[kind,u,v,a]] of wares.entries())b.group(u,.045,v,rot(a),()=>{if(kind==='kvass')kvass(b);else if(kind==='soda')sodaMachines(b);else if(kind==='phone')phoneBox(b);else kit[kind](b,{seed:(i*.377+.21)%1})})
}
