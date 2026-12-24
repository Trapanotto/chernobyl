// Soft things: pillows with seams, blankets that hang over a mattress. All fit a unit box around the origin.
import {PI,sin,cos,norm} from './math.js'
import {patcher} from './street-meshes.js'
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
const wave=(x,y,s)=>sin(x*5.1+3.7*sin(y*2.3+s)+s)*.5+sin(y*7.3+2.9*sin(x*3.1-s)+s*2)*.3+sin((x+y)*13.7+s*3+2*sin(y*5))*.2
export function clothMeshes(shapes){
 const patch=patcher(shapes)
 // Pillow: four corners stand out, creases start at the seam, the middle is pressed in.
 for(let k=0;k<2;k++)for(const side of [1,-1])patch('cushion'+k,16,16,(u,v)=>{
  // Steps are finer towards the seam, where the filling rounds off.
  const a=sin((u-.5)*PI),b=sin((v-.5)*PI),rim=(1-a**4)*(1-b**4),t=Math.max(0,rim)**.42
  const crease=.05*wave(a*2.2,b*2.2,k*4+1)*(1-.5*rim)+.03*sin(17*a+3*b+k)*Math.abs(b)**3+.03*sin(15*b-4*a)*Math.abs(a)**3
  const dent=side>0?.2*Math.exp(-((a+.12)**2+(b-.08*k)**2)*3.2):0
  return [.5*a*(1-.07*(1-b*b)),side*.5*t*(.94-dent+crease*1.1),.5*b*(1-.09*(1-a*a))]
 },()=>[0,side,0])
 // Flags in a light breeze: fixed edge at x=0, both faces.
 for(let k=0;k<3;k++)for(const side of [1,-1])patch('flag'+k,26,12,(u,v)=>[u*(.93-.05*k)-.02*sin(v*5+k),v-.5-(.16+.05*k)*u*u-.03*sin(u*9+k*2)*u,(.1*sin(u*(8.4+k)-v*2.2+k*2)+.045*sin(u*17+v*3+k))*Math.min(1,u*3)+side*.002],()=>[0,0,side])
 // Coats on a hook: they hang from the loop in the collar, the shoulders droop, the cloth falls in deep folds. Origin at the loop, one unit long.
 for(let k=0;k<2;k++){
  const at=(rows,t)=>{let i=0;while(i<rows.length-2&&rows[i+1][0]<t)i++;const [p,q]=[rows[i],rows[i+1]],m=ease((t-p[0])/(q[0]-p[0]));return p.map((c,j)=>c+(q[j]-c)*m)}
  const body=[[0,.018,.02],[.035,.055,.05],[.07,.075,.06],[.13,.135,.062],[.24,.165,.06],[.5,.17,.058],[.8,.19,.066],[1,.205,.078]]
  patch('coatHung'+k,64,26,(u,v)=>{const a=u*PI*2,[,w,d]=at(body,v),fold=Math.min(1,v*2.2)*(.2*sin(a*5+k*2+v*1.6)+.13*sin(a*9-v*2.5+k)),x=w*(1+fold*.45)*sin(a)*(1-.12*k*v),z=d*(1+fold)*cos(a);return [x+.012*sin(v*4+k*3),-v*(1-.035*sin(a*2+k)*v)+.02*(1-v)*Math.abs(cos(a)),z+.05*Math.min(1,v*4)*(1-.3*v)]},p=>[p[0],0,(p[2]-.045)*3])
  for(const e of [-1,1])patch('coatHung'+k,18,14,(u,v)=>{const a=u*PI*2,s=v<.03?v/.03:1,r=(.05-.012*v)*s;return [e*(.125+.055*Math.min(1,v*3)+.012*sin(v*5+k*2+e))+r*.62*sin(a)*(1+.2*sin(a*3+v*9)),-.13-.02*k-(.5+.03*e*k)*v,.055+.02*sin(v*3+k)+r*1.15*cos(a)*(1+.12*sin(a*4-v*7))]},p=>[p[0]-e*.18,0,p[2]-.06])
  // Collar folded outwards, front edge with buttons.
  patch('coatHung'+k,24,5,(u,v)=>{const a=.5+u*(PI*2-1),r=.05+.035*v;return [r*1.15*sin(a),-.045-.055*v*v+.018*sin(v*PI),.035+r*.8*cos(a)]},p=>[p[0],.05,p[2]-.03])
  patch('coatHung'+k,2,14,(u,v)=>[(u-.5)*.022+.006*sin(v*6),-.12-.8*v,.128+.012*v+.004*(u===.5)],()=>[0,0,1])
 }
 // Blanket: x runs along the bed, the long sides and the foot hang down with uneven folds.
 // Number 2 is the short turned-down end of the sheet.
 for(let k=0;k<3;k++)patch('blanket'+k,k===2?8:40,34,(u,v)=>{
  const s=2*v-1,m=Math.abs(s),q=Math.sign(s),over=.64,hem=1+(k===2?.02:.07)*wave(u*1.1,q,k+2),top=k===2?1:ease(1-(u-.965)/.035)
  const ridge=.045*Math.max(0,wave(u*1.7+s*.5,s*.8+u,k*5+3))+.018*wave(u*3.1,s*2.2,k+7)
  if(m<over){const z=m/over;return [u-.5+.004*sin(9*s),(.36+ridge*(1-z**6)-.055*z**8)*top-.4*(1-top),q*.488*z]}
  const d=(m-over)/(1-over),fold=(k===2?.12:1)*d*(.55*sin(u*41+3*sin(u*9+k*2+q)+q)+.45*sin(u*23+q*2+k))
  return [u-.5+.004*sin(9*s),(.305-.78*d*hem)*top-.45*(1-top),q*(.488+.016*sin(d*PI)+.014*fold)]
 },p=>Math.abs(p[2])<.45?[0,1,.2*Math.sign(p[2])]:[0,.15,Math.sign(p[2])])
}
