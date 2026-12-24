// Block transformers on the south side of the turbine hall: tank, cooler banks, conservator, bushings,
// bus ducts into the hall, oil pit and fire walls. Number and place follow the plan, the fittings are typical ones.
import {surface as s,tint} from './geometry.js'
import {rot,rng,sin,cos,PI} from './math.js'
const H=PI/2,along=rot(0,0,H),facing=rot(0,H)
/** One unit at the origin, the hall wall lies 11 m towards −z. unit: 1–8 or null. */
export function transformer(b,n,late,unit,seed){
 const R=rng(8100+seed),kind=late?4:3,range=(a,c)=>a+(c-a)*R()
 const B=b.box.bind(b),C=b.cyl.bind(b),L=b.link.bind(b),M=b.shape.bind(b),b2=n.box.bind(n),c2=n.cyl.bind(n),l2=n.link.bind(n),m2=n.shape.bind(n)
 const tank=s(late?0x7f8c80:0x8fa39a,kind,.5,.14,.3),fin=s(late?0x8b8f86:0xa2b0a8,kind,.48,.2,.4),steel=s(late?0x867a68:0x9aa1a1,kind,.45,.6,.3),dark=s(0x33393b,3,.55,.3,.4),cast=s(0xa9a79c,12,.88,.02,.4),kerb=s(0x9b988c,0,.88,.02,.4),stone=s(0x7b766c,12,1,0,1.6),china=s(late?0x6b4a38:0x7c4330,3,.16,.06,.3),pale=s(0xd9dad4,3,.2,.05,.3),copper=s(0x9c6b45,kind,.4,.7,.3),red=s(late?0x8c4030:0xa8382a,kind,.5,.1,.4),yellow=s(0xd8a62e,kind,.5,.05,.4),oil=s(0x2a2723,3,.22,.02,.5),glass=s(0xb7c6c8,3,.06,.2,.3)
 // Oil pit with a kerb and coarse stones, rails that lead to the road.
 for(const k of [-1,1]){B(k*7,.24,0,.28,.62,9.9,kerb);B(0,.24,k*4.85,14.28,.62,.28,kerb)}
 B(0,.12,0,13.8,.2,9.5,stone);for(let i=0;i<70;i++){const q=range(.12,.3);m2('bit'+i%4,range(-6.7,6.7),.24,range(-4.5,4.5),q*1.4,q*.7,q,tint(stone,range(.8,1.2)),rot(range(0,6),range(0,6)))}
 for(const k of [-1.5,1.5]){B(k,.42,1.2,.16,.2,11.6,steel);B(k,.3,1.2,.42,.1,11.6,kerb)}
 for(const x of [-2.6,2.6])for(const z of [-1.5,1.5]){B(x,.62,z,1.1,.3,.5,dark);C(x,.62,z+.32,.24,.1,steel,facing,'tube')}
 // Tank with stiffeners, cover flange and bolts.
 B(0,2.75,0,7.4,4,3.3,tank);B(0,4.8,0,7.7,.12,3.6,steel);B(0,.82,0,7.6,.16,3.5,dark)
 for(let i=0;i<=8;i++)for(const k of [-1,1])B(-3.6+i*.9,2.75,k*1.72,.09,3.9,.18,tint(tank,.93))
 for(const y of [1.6,3.6])for(const k of [-1,1])B(0,y,k*1.71,7.4,.09,.15,tint(tank,.93))
 for(let i=0;i<30;i++)for(const k of [-1,1])m2('nut',-3.72+i*.256,4.88,k*1.72,.07,.05,.07,steel)
 // Cooler banks left and right: headers, fins and fans.
 for(const k of [-1,1]){
  const x=k*5.05
  for(const y of [1.35,4.45]){C(x,y,0,.13,6.6,steel,facing);for(const z of [-1.1,1.1]){C(k*4.05,y,z,.1,1.9,steel,along);m2('hoop',k*4.4,y,z,.34,.05,.34,red,along)}}
  for(let i=0;i<22;i++)B(x,2.9,-3.15+i*.3,1.05,2.9,.045,fin)
  for(let i=0;i<4;i++){const z=-2.35+i*1.57;C(x+k*.72,2.85,z,.62,.2,steel,along,'tube');C(x+k*.83,2.85,z,.52,.02,dark,along,'tube');for(let j=0;j<4;j++)b2(x+k*.85,2.85,z,.012,1,.13,steel,rot(0,j*PI/4+i));for(let j=1;j<4;j++)m2('hoop',x+k*.86,2.85,z,1.2*j/3.2,.02,1.2*j/3.2,steel,along)}
  for(const z of [-3.3,3.3])B(x,1.2,z,.1,2,.1,dark)
  c2(k*4.05,.75,2,.05,1.1,steel);m2('hoop',k*4.05,1.32,2,.3,.05,.3,red)
 }
 // Conservator on brackets with gauge glass, relay and vent.
 C(2.2,6.35,-1.55,.52,4.6,tank,along,'drum');for(const x of [-.1,4.5])C(x,6.35,-1.55,.54,.06,steel,along,'tube')
 for(const x of [.7,3.7]){B(x,5.35,-1.55,.14,1.1,.5,dark);B(x,5.82,-1.55,.2,.1,.9,dark)}
 C(4.56,6.35,-1.55,.17,.04,pale,along,'tube');L([.2,5.95,-1.4],[-.9,5.05,-.9],.11,steel);m2('pad',-.3,5.55,-1.16,.36,.26,.26,red);L([4.3,5.9,-1.4],[4.3,1.5,-1.86],.05,steel);C(4.3,1.35,-1.9,.1,.34,glass)
 // Three high voltage bushings with sheds that grow narrower to the top.
 for(let i=-1;i<=1;i++){
  const x=i*2.45-.3,z=.75
  C(x,5.08,z,.36,.45,steel);C(x,5.34,z,.44,.07,steel);C(x,6.65,z,.13,2.7,china)
  for(let j=0;j<13;j++){const r=.4-.013*j;C(x,5.5+j*.185,z,r,.05,j%2?china:tint(china,1.15),undefined,'tube')}
  C(x,8.05,z,.12,.3,copper);M('globe',x,8.25,z,.26,.2,.26,steel);// Landing gantry on the hall wall: a string of discs hangs from the beam, the lead ends in its clamp and carries on through the wall.
  for(let j=0;j<9;j++)C(x,18.28-.15*j,-8.94+j*.075,.19-.02*(j%2),.06,j%2?steel:china,rot(0,-.46),'tube');L([x,18.6,-9.1],[x,18.3,-8.95],.05,steel)
  M('globe',x,16.86,-8.24,.2,.26,.2,steel);b.wire([x,8.3,z],[x,16.8,-8.22],1.1,.045,dark,14);b.wire([x,16.8,-8.22],[x+.5,16.1,-10.7],.7,.04,dark,9)
  C(x+.5,16.1,-10.55,.13,1,china,facing);for(let j=0;j<6;j++)C(x+.5,16.1,-10.95+j*.13,.23,.045,china,facing,'tube');B(x+.5,16.1,-10.98,.62,.62,.06,steel)
  // Lead-covered bus ducts run into the hall.
  const u=i*1.35;C(u,4.05,-4.5,.42,5.6,steel,facing);C(u,4.05,-8.4,.42,5,steel,facing);for(const w of [-1.9,-3.6,-5.4,-7.2,-9,-10.7])m2('hoop',u,4.05,w,.98,.12,.98,steel,facing);B(u,4.05,-10.84,1.05,1.05,.1,dark)
 }
 for(const y of [18.5,18.8])B(-.3,y,-9.12,6.6,.09,.09,steel);for(let i=0;i<11;i++)L([-3.6+i*.6,18.5,-9.12],[-3.3+i*.6,18.8,-9.12],.04,steel)
 for(const x of [-3.3,-.3,2.7]){B(x,18.8,-10.05,.1,.1,1.9,steel);L([x,17.4,-10.94],[x,18.5,-9.2],.09,steel);B(x,18.1,-10.98,.24,1.7,.05,dark)}
 for(const z of [-5.6,-8.8]){for(const x of [-2,2])B(x,1.8,z,.14,3.5,.14,dark);B(0,3.55,z,4.2,.14,.16,dark)}
 // Cabinet, ladder, plate, thermometers and what drips.
 B(-2.2,1.75,2.05,1.1,1.5,.4,pale);b2(-2.2,1.75,2.256,1.02,1.42,.012,tint(pale,1.05));b2(-1.78,1.75,2.27,.03,.2,.03,dark);n.sign(-2.35,2.1,2.27,.34,.3,11,undefined,.3)
 for(let i=0;i<5;i++)l2([-2.6+i*.18,1,2.05],[-2.6+i*.18,.25,2.05],.035,dark)
 for(const k of [-.2,.2])L([3.1+k,.4,1.95],[3.1+k,5.5,1.9],.045,steel);for(let i=0;i<15;i++)l2([2.9,.6+i*.32,1.94],[3.3,.6+i*.32,1.94],.026,steel)
 if(unit){B(.2,3.05,1.84,1.9,1,.03,late?pale:cast);n.sign(.2,3.05,1.862,1.8,.92,135+unit)}
 for(const x of [1.6,2.05])c2(x,2.2,1.85,.1,.05,pale,facing,'tube')
 for(let i=0;i<5;i++)b2(range(-3.4,3.4),range(1,1.5),1.665,.05+.08*R(),range(.5,1.2),.004,oil)
 // The apron: cable trench with lids, oil that was wiped up badly, gullies, a trolley with drums, a warning board.
 for(let i=0;i<13;i++)B(-6.6+i*1.1,.02,6.15,1.06,.035,.72,tint(stone,range(.62,.86)));for(const z of [5.76,6.54])B(0,.022,z,14.4,.04,.06,steel)
 for(let i=0;i<9;i++)m2('spill'+i%3,range(-7.5,9.5),.012+i*.0006,range(5.5,10.5),range(.6,2.3),1,range(.5,1.5),s([0x35332f,0x45423c,0x2b2926][i%3],6,range(.35,.8),.05,.3),rot(range(0,6)))
 for(const x of [-4.6,4.2]){B(x,.018,8.4,.7,.03,.45,dark);for(let i=-3;i<4;i++)B(x+i*.09,.036,8.4,.035,.012,.38,steel)}
 if(!late){B(9.6,.34,5.8,1.5,.07,.8,yellow);for(const u of [-.55,.55])for(const w of [-.32,.32])c2(9.6+u,.16,5.8+w,.15,.06,dark,facing,'tube');for(const u of [-.36,.36])c2(9.6+u,.83,5.8,.29,.88,u<0?tank:red,undefined,'drum');l2([10.3,.36,5.8],[10.9,1.05,5.8],.03,steel)}
 // Railing along the road and a sand box with a shovel for fires.
 for(let i=0;i<=6;i++)c2(-6.9+i*2.3,.85,4.86,.028,1.2,yellow);for(const y of [1,1.44])l2([-6.9,y,4.86],[6.9,y,4.86],.04,yellow)
 B(8.3,.42,3.6,1.1,.8,.7,red);B(8.3,.85,3.6,1.18,.07,.78,tint(red,.8),rot(0,late?.3:0));l2([8.95,.05,3.4],[8.75,1.4,3.25],.035,s(0xa98a5a,27,.8,0,.5))
 // Fire wall towards the next unit.
 B(12,3.2,-3.4,.32,6.4,13.4,cast);B(12,6.45,-3.4,.44,.12,13.5,steel);for(let i=0;i<4;i++)B(12,3.1,-9.6+i*4.1,.46,6.2,.3,kerb)
 for(const k of [-1,1]){n.sign(12+k*.17,2,1.6,.5,.5,11,rot(k*H),.3);for(let i=0;i<4;i++)b2(12+k*.163,range(1,5),range(-9,2.4),.004,range(.8,2.4),range(.1,.5),tint(cast,.72))}
}
