// Seats and tables shared by the public rooms, after common Soviet models of the
// 1970s. Each piece faces -z and stands on y = 0 of the current frame.
import {rot} from './math.js'
import {surface as s,tint} from './geometry.js'
const tubeSteel=s(0xa9adab,2,.27,.86,.5),worn=s(0x7a5038,4,.79,.38,.42),rubber=s(0x1b1b1a,1,.86,.02,.8)
const cast=s(0x2b2c2b,2,.5,.4,.5),beech=s(0xa9713e,27,.36,.09,.3),edge=s(0x8d9391,2,.33,.8,.4)
const frame=late=>late?worn:tubeSteel
/** Stacking chair: bent steel tube with a plywood or padded seat. */
export function stackingChair(b,color,late=false,soft=false){
 const m=frame(late),L=(p,q,w=.022)=>b.link(p,q,w,m),pad=(...a)=>b.shape(soft?'pillow':'pad',...a)
 for(const k of [-1,1]){
  L([k*.195,.012,-.205],[k*.18,.44,-.17]);L([k*.2,.012,.225],[k*.182,.45,.17])
  L([k*.182,.44,.17],[k*.176,.62,.196]);L([k*.176,.62,.196],[k*.168,.84,.238])
  L([k*.18,.43,-.175],[k*.182,.435,.175])
  b.cyl(k*.195,.012,-.205,.017,.024,rubber);b.cyl(k*.2,.012,.225,.017,.024,rubber)
 }
 L([-.18,.425,-.15],[.18,.425,-.15],.018);L([-.182,.425,.14],[.182,.425,.14],.018)
 pad(0,.457,-.012,.41,soft?.062:.026,.405,color,rot(0,-.045))
 pad(0,.745,.203,.4,.2,soft?.05:.022,color,rot(0,.2))
}
/** Canteen table with a laminate top and a metal edge band. */
export function canteenTable(b,w,d,top,late=false,height=.742){
 const m=frame(late)
 b.shape('pad',0,height,0,w,.028,d,top);b.box(0,height-.022,0,w-.012,.02,d-.012,edge)
 for(const i of [-1,1])for(const j of [-1,1]){
  b.link([i*(w/2-.07),.012,j*(d/2-.06)],[i*(w/2-.11),height-.03,j*(d/2-.09)],.032,m);b.cyl(i*(w/2-.07),.014,j*(d/2-.06),.022,.028,rubber)
 }
 for(const j of [-1,1])b.link([-(w/2-.11),height-.055,j*(d/2-.09)],[w/2-.11,height-.055,j*(d/2-.09)],.026,m)
 for(const i of [-1,1])b.link([i*(w/2-.11),height-.055,-(d/2-.09)],[i*(w/2-.11),height-.055,d/2-.09],.026,m)
}
/** One place of a theatre row: tip-up cushion, padded back on a plywood shell. */
export function theatreSeat(b,width,color,{late=false,wood=beech,up=false,end=false}={}){
 const w=width-.055,pad=(...a)=>b.shape('pad',...a)
 if(up)pad(0,.6,.075,w,.42,.1,color,rot(0,.16))
 else{pad(0,.452,-.045,w,.105,.445,color,rot(0,-.07));b.box(0,.395,-.03,w-.05,.016,.38,wood,rot(0,-.07))}
 b.group(0,.73,.215,rot(0,.17),()=>{
  pad(0,.02,-.03,w,.53,.085,color);pad(0,.01,.024,w+.012,.6,.022,wood)
  // Piping along the upper edge of the upholstery.
  b.link([-w/2+.04,.283,-.035],[w/2-.04,.283,-.035],.013,tint(color,.6))
 })
 for(const k of end?[-1,1]:[-1]){
  b.box(k*width/2,.3,.03,.026,.56,.07,cast,rot(0,.05));b.box(k*width/2,.012,.02,.06,.024,.32,cast)
  pad(k*width/2,.632,-.02,.05,.034,.42,late?tint(wood,.8):wood)
 }
}
/** Operator's swivel chair on a five-star foot. */
export function swivelChair(b,color){
 for(let i=0;i<5;i++){const a=i*1.2566,x=Math.cos(a)*.27,z=Math.sin(a)*.27;b.link([0,.12,0],[x,.07,z],.034,cast);b.cyl(x,.035,z,.028,.05,rubber,rot(0,0,1.5708))}
 b.cyl(0,.27,0,.027,.32,tubeSteel);b.cyl(0,.4,0,.09,.03,cast)
 b.shape('pillow',0,.465,0,.49,.1,.48,color);b.link([0,.41,.1],[0,.62,.29],.032,cast)
 b.shape('pillow',0,.82,.275,.45,.42,.09,color,rot(0,.14))
 for(const k of [-1,1]){b.link([k*.25,.43,.05],[k*.27,.66,.04],.024,cast);b.shape('pillow',k*.27,.68,0,.055,.04,.3,rubber)}
}
