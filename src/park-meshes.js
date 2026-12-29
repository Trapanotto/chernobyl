import {TAU,PI,sin,cos,add,sub,mul,norm,cross} from './math.js'

// Surfaces swept through a profile. Normals share angular samples across
// seams, retaining a sharp crease between two adjacent folded sections.
export function parkMeshes(shapes){
 function surface(name,points,steps,fn,two=false){
   const data=shapes[name]=[]
   const ring=points.map((p,i)=>Array.from({length:steps+1},(_,j)=>{
     const u=j/steps
     return [fn(u,p,i),norm(sub(fn(u+.0001,p,i),fn(u-.0001,p,i)))]
   }))
   for(let i=1;i<points.length;i++){
     const rows=[ring[i-1],ring[i]]
     for(let j=0;j<steps;j++){
       function vertex(v,k,sign){
         const [pos,t]=rows[v][k]
         const n=mul(norm(cross(t,sub(rows[1][k][0],rows[0][k][0]))),sign)
         return [...pos,...n,...t,k/steps,(v+i-1)/(points.length-1)]
       }
       for(const sign of two?[1,-1]:[1]){
         const a=vertex(0,j,sign),b=vertex(0,j+1,sign),c=vertex(1,j+1,sign),d=vertex(1,j,sign)
         if(sign>0)data.push(...a,...b,...c,...a,...c,...d)
         else data.push(...a,...d,...c,...a,...c,...b)
       }
     }
   }
 }
 surface('litter',[[.47,.23],[.001,-.44]],8,(u,[r,h])=>[sin(u*TAU)*r*(.844+.156*cos(u*TAU)),h+.211*(r/.47)*cos(3*TAU*u),cos(u*TAU)*r])
 const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)]
 // Thin spun bronze, from the outer lip up to the mounting hole.
 surface('cymbal',[[.5,0],[.32,.13],[.148,.39],[.102,.78],[.06,.96],[.018,1]],36,(u,[r,h])=>radial(u*TAU,r,h-.5),true)
 // Fluted fibreglass. There is an opening on both sides of the gondola.
 const flute=a=>.5+.5*cos(24*a)
 surface('cabSkirt',[[.403,-.5],[.425,-.224],[.451,-.194],[.485,.466],[.485,.5],[.468,.478]],80,(u,[r,y])=>{
   const a=PI*(.125+.75*u)
   return radial(a,r+(y>-.2?.028:.001)*(flute(a)-.5),y)
 },true)
 surface('cabShade',[[.481,-.458],[.48,-.389],[.431,.269],[.411,.329],[.296,.424],[.125,.48],[.002,.5]],144,(u,[r,y])=>{
   const a=TAU*u,f=flute(a)
   return radial(a,r+(y<.3?.036:.003)*(f-.5),y-(y<-.39?.04*f:0))
 },true)
 // Rounded superelliptical sections give the bumper its flattened sides
 // without putting a sharp edge on the nose or the quarter panels.
 const power=(x,n)=>Math.sign(x)*Math.pow(Math.abs(x),n)
 const hull=(u,[r,h])=>[r*power(sin(u*TAU),.708),h,r*power(cos(u*TAU),.695)]
 surface('tyre',[[.367,-.5],[.452,-.5],[.488,-.388],[.5,-.26],[.5,.259],[.49,.393],[.451,.495],[.366,.46],[.36,-.5]],40,hull)
 surface('coach',[[.001,-.5],[.394,-.491],[.465,-.366],[.472,-.197],[.492,-.167],[.492,.221],[.457,.394],[.438,.481],[.39,.5],[.346,-.168],[.001,-.181]],40,hull)
 surface('trim',[[.461,-.5],[.498,-.289],[.5,.208],[.464,.5]],40,hull)
 surface('bonnet',[[.48,-.489],[.495,-.27],[.481,.041],[.437,.354],[.39,.452],[.001,.49]],36,(u,p)=>{
   const [x,y,z]=hull(u,p)
   return [x,y*.703+z*.289,z*.93+.025]
 },true)
 surface('seatBack',[[.396,-.5],[.49,-.494],[.496,.342],[.46,.5],[.41,.5],[.387,.331],[.36,-.5]],24,(u,[r,y])=>{
   const a=(u-.5)*PI*1.135
   return [sin(a)*r,y,cos(a)*r-.322+.143*y]
 },true)
 surface('hoop',Array.from({length:7},(_,i)=>[.493+.007*sin(TAU*i/6),-.49*cos(TAU*i/6)]),40,(u,[r,h])=>radial(u*TAU,r,h))
 surface('lifebuoy',Array.from({length:11},(_,i)=>[.42+.08*sin(TAU*i/10),-.5*cos(TAU*i/10)]),48,(u,[r,h])=>radial(u*TAU,r,h))
 surface('loop',Array.from({length:5},(_,i)=>[.493+.007*sin(TAU*i/4),-.49*cos(TAU*i/4)]),16,(u,[r,h])=>radial(u*TAU,r,h))
 surface('wheelRim',Array.from({length:9},(_,i)=>[.452+.048*sin(TAU*i/8),-.49*cos(TAU*i/8)]),30,(u,[r,h])=>radial(u*TAU,r,h))
}
