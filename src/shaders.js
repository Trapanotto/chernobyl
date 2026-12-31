import {terrain,groundMaterial} from './terrain.js'
import {imageLight,surfaces,pack} from './light.js'
import {only,prune} from './surface-groups.js'
export const quad=`#version 300 es
out vec2 uv;
void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 uv=p;gl_Position=vec4(p*2.-1.,0.,1.);
}`
export const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 tangent;
layout(location=3) in vec2 texco;
layout(location=4) in vec4 a;
layout(location=5) in vec4 b;
layout(location=6) in vec4 c;
layout(location=7) in vec4 d;
layout(location=8) in vec4 paint;
// How far a walking or driving body has moved since the last frame. Zero for everything that stands.
layout(location=9) in vec3 drift;
uniform mat4 vp;
uniform vec4 airState;uniform float time,rainfall,timeStep;
invariant gl_Position;
out vec4 wasAt;
out vec3 P,N,T;
out vec4 edgeDistance;
out vec2 uv;
flat out vec4 mat,col;flat out float moved;
void main(){
 moved=dot(abs(drift),vec3(1.));
 mat3 m=mat3(a.xyz,b.xyz,c.xyz);
 P=d.xyz+m*point;vec3 before=P-drift;
 if((a.w==38.||(a.w<=-29.&&a.w>=-32.)||(a.w<=-97.&&a.w>=-100.))&&length(b.xyz)>.36){
   float phase=dot(P.xz,vec2(.46,.31))+time*1.63;
   float sway=(sin(phase)+.39*sin(phase*2.4+P.y))*(.004+airState.x*.083);
   P.xz+=vec2(1.,.27)*sway*min(2.7,length(b.xyz))*texco.y;
   phase-=timeStep*1.63;sway=(sin(phase)+.39*sin(phase*2.4+P.y))*(.004+airState.x*.083);
   before.xz+=vec2(1.,.27)*sway*min(2.7,length(b.xyz))*texco.y;
 }
 // Stretched bodies need the inverse scale, otherwise every flattened fold would tilt the light.
 vec3 scale2=vec3(dot(a.xyz,a.xyz),dot(b.xyz,b.xyz),dot(c.xyz,c.xyz));N=normalize(m*(normal*(min(scale2.x,min(scale2.y,scale2.z))/max(scale2,vec3(1e-12)))));
 T=normalize(m*tangent);
 vec3 bitan=cross(normal,tangent);
 uv=a.w<0.||a.w>48.5||a.w==30.||a.w==33.||a.w==38.?texco:(texco-.5)*vec2(length(m*tangent),length(m*bitan))*d.w+vec2(dot(d.xyz,vec3(.49,.12,.54)),dot(d.xyz,vec3(.36,-.52,.77)));
 vec2 size=vec2(length(m*tangent),length(m*bitan));
 edgeDistance=vec4((texco-.5)*size,.5*size);
 mat=vec4(a.w,b.w,c.w,d.w);
 col=paint;
 gl_Position=vp*vec4(P,1.);wasAt=vp*vec4(before,1.);
}`
/** People: the same as above, but every point follows up to four bones. Their places are in one row of a picture. */
export const posed=vertex
 .replace('layout(location=9) in vec3 drift;','layout(location=9) in vec3 drift;layout(location=10) in vec4 joints;layout(location=11) in vec4 pull;uniform highp sampler2D stance;')
 .replace(/void main\(\)\{[\s\S]*$/,`void main(){
 moved=dot(abs(drift),vec3(1.));int row=int(a.x);
 vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.);
 for(int i=0;i<4;i++){float w=pull[i];if(w>0.){int b=int(joints[i])*3;r0+=w*texelFetch(stance,ivec2(b,row),0);r1+=w*texelFetch(stance,ivec2(b+1,row),0);r2+=w*texelFetch(stance,ivec2(b+2,row),0);}}
 vec4 q=vec4(point/4000.,1.);P=d.xyz+vec3(dot(r0,q),dot(r1,q),dot(r2,q));vec3 before=P-drift;
 N=normalize(vec3(dot(r0.xyz,normal),dot(r1.xyz,normal),dot(r2.xyz,normal))+1e-6);T=normalize(cross(N,vec3(.31,.2,.93)));
 uv=texco/4095.;edgeDistance=vec4(0.,0.,1.,1.);mat=vec4(a.w,b.w,c.w,d.w);col=paint;
 gl_Position=vp*vec4(P,1.);wasAt=vp*vec4(before,1.);
}`)
/** A flat piece of water, only asked whether anything of it can be seen. */
export const poolVertex=`#version 300 es
precision highp float;
uniform mat4 vp;uniform vec4 area;uniform float y;
void main(){gl_Position=vp*vec4(mix(area.x,area.z,float(gl_VertexID&1)),y,mix(area.y,area.w,float(gl_VertexID>>1)),1.);}`
export const poolFrag=`#version 300 es
void main(){}`
export const depth=`#version 300 es
precision highp float;
in vec2 uv;
flat in vec4 mat;
uniform sampler2D signs,shore;
in vec3 P;
uniform bool daylight,early;uniform float hallCut;
uniform vec4 shoreFrame;
void main(){
 if((mat.x==25.||mat.x==10.)&&P.y<.03&&shoreFrame.z>0.){vec2 u=(P.xz-shoreFrame.xy)*shoreFrame.zw;if(all(lessThan(abs(u-.5),vec2(.499)))&&texture(shore,u).r>0.)discard;}
 if(mat.x==15.||mat.x==54.)discard;
 // Ahead of the main pass, only surfaces without holes may write depth.
 if(early&&(mat.x<0.||mat.x==38.))discard;
 if(hallCut>0.&&P.z>hallCut)discard;
 // The light travels through the glazed bays only in the directional pass.
 if(mat.x==32.||mat.x==33.)discard;
 if(daylight&&P.x< -11.55&&P.y>13.55&&P.y<24.41)discard;
 if(mat.x==38.){
   vec2 leaf=vec2(uv.x-uv.y+.5,1.5-uv.x-uv.y);
   if(texture(signs,(vec2(4.,3.)+.12+.76*leaf)/vec2(8.,18.)).a<.47)discard;
 }
 if(mat.x<0.){
   float id=-1.-mat.x;
   vec2 u=(vec2(mod(id,8.),floor(id/8.))+mix(vec2(.003),vec2(.997),vec2(uv.x,1.-uv.y)))/vec2(8.,18.);
   if(texture(signs,u).a<.34)discard;
   if(id>=28.&&id<=31.&&max(abs(uv.x-.5),abs(uv.y-.5))>.466)discard;
 }
}`
// Fix the area at compile time. The compiler then drops all other areas.
const variants=new Map()
function variant(group){
 if(!variants.has(group))variants.set(group,prune(only(pack(material),group)))
 return variants.get(group)
}
export const materialFor=(site,zone,glass=false,group=0)=>(glass?prune(only(material.replace(surfaces,'out vec4 result;vec4 surface,motion;'),33)):variant(group))
 .replace('uniform int era,zone;','uniform int era;const int zone='+zone+';')
 .replace('uniform bool torch,bodycam,site,day;','uniform bool torch,bodycam,day;const bool site='+!!site+';')
export const common=`
precision highp float;
precision highp int;
precision highp sampler2DArrayShadow;
precision highp sampler2DArray;
uniform int era,zone;
uniform float timeStep,frameIndex;
uniform sampler2D horizon;
uniform vec4 airState;uniform float cloudShift;
uniform float time,rainfall;
uniform vec3 eye,front,roomSun;
uniform vec4 stage,paceDial,surgical,lightbox,tvSet,dayWindow,basin;
uniform mat4 lightVP[5];
uniform sampler2DArrayShadow maps;
uniform bool torch,bodycam,site,day;
vec3 lampLit=vec3(0.);
uniform vec4 optics;
uniform vec2 lightMix;
uniform vec2 screen;
uniform mat3 axes;
uniform vec2 fov;
vec3 ray(vec2 p){return normalize(axes*vec3((p*2.-1.)*fov,1.));}
float sat(float a){return clamp(a,0.,1.);}
float sq(float a){return a*a;}
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float depthAt(float d){if(site)return .145/(1.-d*(1.-.145/5100.));return .06/(1.-d*(1.-.06/1080.));}
float skyLod=0.;
// Wind, suspended mist, surface moisture and daylight are independent.
float clearSun(){return (1.-rainfall*.94)*(1.-airState.y*.95);}
vec3 solarTint(){return mix(vec3(1.,.49,.24),vec3(1.),smoothstep(.15,.85,airState.w));}
vec3 sky(vec3 D){
 float v=sat(D.y*1.08);
 if(site||zone==3){
   vec3 dark=mix(era==1?vec3(.026,.021,.022):vec3(.023,.048,.08),vec3(.003,.009,.02),v);
   float a=atan(D.z,D.x);
   float altitude=asin(clamp(D.y,-1.,1.));
   vec2 uv=vec2(.596-(a+2.715)/6.283185,.5-max(-.22,altitude*(.54+.46*smoothstep(.4,1.571,altitude)))/3.141592);
   vec3 env=textureLod(horizon,uv,skyLod).rgb;
   vec3 bright=min(vec3(18.),env*vec3(.605,.525,.475));
   vec3 overcast=vec3(.45,.58,.71)*(.69+.35*sqrt(min(1.8,env.g)));
   float veilAmount=max(max(rainfall,airState.y),era==2?.5:0.);
   vec3 haze=mix(overcast,vec3(.69,.74,.78),airState.y);
   vec3 noon=mix(bright,haze,veilAmount);
   float dusk=4.*airState.w*(1.-airState.w)*(1.-veilAmount);
   noon=mix(noon,noon*vec3(1.,.56,.36)+vec3(.36,.095,.024)*(1.-v),dusk);
   return mix(dark,noon,airState.w*airState.w);
 }
 // Under the steel arch hardly any daylight reaches the hall.
 if(!site&&zone==0&&era==2)return mix(vec3(.05,.049,.046),vec3(.1,.108,.115),v);
 if(!site&&zone!=3&&era==2)return mix(vec3(2.13,2.23,2.3),vec3(.48,.76,1.),v);
 return mix(era==1?site?vec3(.026,.021,.022):vec3(.095,.056,.043):vec3(.023,.048,.08),era==1&&site?vec3(.0025,.005,.011):vec3(.003,.009,.02),v);
}
float fire(){return 1.+.095*sin(time*9.)+.076*sin(time*19.3)+.04*sin(time*27.3);}
vec3 fogColor(){
 return era==2?(zone==0&&!site?vec3(.016,.015,.014):vec3(.175,.221,.252)):era==1?vec3(.06,.029,.019):vec3(.046,.067,.095);
}
uniform bool hallView;
uniform int shadowTaps;
float penumbra=1.;
float shadow(int i,vec3 p,bool soft){
 vec4 q=lightVP[i]*vec4(p,1.);
 vec3 u=q.xyz/q.w*.5+.5;
 if(q.w<0.||u.z>1.||any(greaterThan(abs(u.xy-.5),vec2(.499))))return 0.;
 vec4 co=vec4(u.xy,float(i),u.z-(i==2?.00038:.000054));
 if(!soft||shadowTaps<=1)return texture(maps,co);
 // A turning spiral of samples. The temporal pass blends the turns into a soft edge.
 float a=fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453+frameIndex*.618)*6.2832,lit=0.;
 for(int k=0;k<shadowTaps;k++){float t=a+float(k)*2.39996,l=sqrt((float(k)+.5)/float(shadowTaps))*(i==1?.00062:.00046)*penumbra;lit+=texture(maps,co+vec4(cos(t)*l,sin(t)*l,0.,0.));}
 return lit/float(shadowTaps);
}
float spot(vec3 L,vec3 direction,float start,float end){
 return smoothstep(start,end,dot(normalize(L),normalize(direction)));
}
// Autumn 2019 is hazier: the sun is weaker and paler than on the evening in April 1986.
vec3 veil(vec3 c){return era==2?mix(vec3(dot(c,vec3(.36,.36,.28))),c,.55)*.7:c;}
vec3 sunDir(){if(zone==3)return roomSun;return normalize(site?vec3(-.91,.335,-.414):vec3(-.58,1.,-.32));}
const vec3 westRay=vec3(-1.,1.065,-.718);
// Project the two rows of clerestory glazing onto the opposing surfaces.
// The depth map then removes light intercepted by machinery and railings.
float windowLight(vec3 p,float penumbra){
 vec3 pt=p+westRay*(p.x+11.88);
 float u=pt.z+18.;
 float bay=u-5.714286*round(u/5.714286);
 float xFade=1.-smoothstep(2.042,2.14+penumbra,abs(bay));
 float zFade=1.-smoothstep(36.,37.,abs(u));
 float low=1.-smoothstep(1.32,1.48+penumbra,abs(pt.y-15.3));
 float high=1.-smoothstep(2.19,2.37+penumbra,abs(pt.y-21.72));
 float mull=1.-smoothstep(.22,.298,abs(fract(bay/.6035+.5)-.5)*.6035);
 float frame=mix(.65+.35*mull,1.,sat(penumbra*3.));
 float pane=.7+.3*hash(vec2(round(u/5.714286),step(18.,pt.y)));
 return zFade*xFade*pane*(low+.72*high)*frame;
}
`+imageLight
export const material=`#version 300 es
`+common+`
in vec3 P,N,T;
in vec4 edgeDistance;
in vec2 uv;
flat in vec4 mat,col;
uniform sampler2DArray albedo,details,roughness;
uniform sampler2D signs,mirror;
uniform bool reflected;uniform float detailMix;in vec4 wasAt;flat in float moved;uniform int walkers;uniform vec4 walker[24];uniform vec4 doorway;uniform vec3 doorSize;
vec2 sq2(vec2 a){return a*a;}
vec4 microNormal(vec3 q){vec4 base=vec4(.5,.5,1.,1.);return detailMix>0.?mix(base,texture(details,q),detailMix):base;}
vec4 microRough(vec3 q){return detailMix>0.?mix(vec4(.56),texture(roughness,q),detailMix):vec4(.56);}
uniform float mirrorY;
uniform bool planarMirror;
uniform vec3 localLamp;
`+terrain+groundMaterial+`
`+surfaces+`
vec3 n,v,base,f0,r;
float metal,rough,nv,alpha,energy;
// Cook-Torrance with GGX and height-correlated Smith visibility. Light powers are
// irradiance divided by pi, so pi cancels in both terms.
vec3 lamp(vec3 l,vec3 power,float a){
 float nl=dot(n,l);if(nl<=0.)return vec3(0.);
 vec3 h=normalize(v+l);
 float nh=sat(dot(n,h)),a2=a*a;
 float D=sq(alpha/a)*a2/sq(nh*nh*(a2-1.)+1.);
 float V=.5/(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2)+.0001);
 vec3 F=f0+(1.-f0)*pow(1.-sat(dot(v,h)),5.);
 return (base*(1.-metal)*(1.-F)+min(D*V*F,vec3(14.))*energy)*power*nl;
}
vec3 direct(vec3 l,vec3 power){return lamp(l,power,alpha);}
// Lamps have a size. Close to a surface their highlight grows.
vec3 local(vec3 at,vec3 rgb,float radius){
 vec3 l=at-P;float d=dot(l,l);
 if(d>radius*radius)return vec3(0.);
 return lamp(normalize(l),rgb*sq(sat(1.-d/(radius*radius)))/(1.+d*.17),min(1.,alpha+.09/sqrt(d+.04)));
}
float grid(float x,float spacing,float start){return start+spacing*round((x-start)/spacing);}
void main(){
 float kind=mat.x;
 surface=vec4(0.,0.,1.,1.);motion=vec4(0.,0.,2.,0.);
 // An open passage cuts through the wall behind its door.
 if(doorway.w>0.&&P.y>doorSize.x+.02&&P.y<doorSize.x+doorSize.y){
   vec2 q=P.xz-doorway.xy;float c=cos(doorway.z),s=sin(doorway.z);
   if(abs(q.x*c-q.y*s)<doorway.w){float depth=q.x*s+q.y*c;if(depth>-2.&&depth<doorSize.z)discard;}
 }
 if(reflected&&P.y<(site?(kind==46.?mirrorY:.13):mirrorY+.23))discard;
 if((kind==25.||kind==10.)&&P.y<.03&&site&&shoreAt(P.xz)>0.)discard;
 float fire54=0.;
 if(kind==54.){
  // A tongue of fire: turbulence climbs, the edge frays and closes at the tip.
  vec2 q=vec2(uv.x-.5,uv.y);float s=mat.w*7.3,t=time*1.7+s;q.x+=.16*uv.y*(vnoise(vec2(uv.y*2.6-t*1.5,s))-.5);
  float f=vnoise(vec2(q.x*6.+s,uv.y*4.2-t*2.4))*.55+vnoise(vec2(q.x*15.-s,uv.y*9.-t*4.2))*.3+vnoise(vec2(q.x*34.,uv.y*19.-t*7.))*.15;
  // Tongues break off towards the tip.
  fire54=(.52*(1.-uv.y*.82)*smoothstep(-.02,.08,uv.y)-abs(q.x))*1.6+(f-.5)*1.25-uv.y*.34;
  if(fire54<.16*fract(52.98*fract(dot(gl_FragCoord.xy+fract(time*7.)*61.,vec2(.0671,.00584)))))discard;
 }
 vec3 ng=normalize(N);
 v=normalize(eye-P);
 n=ng;
 metal=col.w;rough=mat.y;
 base=col.rgb;
 bool natural=site&&ng.y>.6&&(kind==25.||kind==46.||(kind==10.&&zone==0));
 if(site&&zone==0&&kind==47.){
  // Dirty wired glass. Outside light arrives softened, streaked and unevenly.
  float dirt=texture(albedo,vec3(P.xy*vec2(.13,.21),5.)).g,streaks=texture(albedo,vec3(P.x*.9,P.y*.06,7.)).r;
  vec2 pane=vec2((P.x+118.)/1.35,(P.y-12.95)/1.28);float tone=hash(floor(pane)+3.);
  vec3 out_=day?mix(vec3(1.02,1.12,1.2),vec3(.72,.76,.62),smoothstep(15.2,12.6,P.y+.8*dirt))*2.9:vec3(.018,.026,.041);
  out_*=(era==2?.42+.9*dirt:.75+.4*dirt)*(.72+.42*streaks)*(.84+.24*tone);
  if(era==2&&tone>.93)out_*=.12;
  result=vec4(aerial(out_,P,v),1.);surface=vec4(octa(ng),.22,-1.);motion=vec4(0.,0.,2.,0.);return;
}
if(kind==15.&&site){vec3 w=water(v);if(day)w*=vec3(1.01,.955,.9);result=vec4(aerial(w,P,v),1.);surface=vec4(octa(n),.12,1.);return;}
 if(site)survey(P.xz);
 if(natural){
   ground(P.xz,kind==46.?1.:mix(1.,col.g/(kind==25.?.576:.44),.08),base,n,rough);if(kind==46.)bank(P.xz,base,n,rough);
   metal=0.;
 }else if(kind<0.){
   float id=-1.-kind;
   vec2 u=(vec2(mod(id,8.),floor(id/8.))+mix(vec2(.003),vec2(.997),vec2(uv.x,1.-uv.y)))/vec2(8.,18.);
   vec4 signColor=texture(signs,u);
   if(signColor.a<.34)discard;
   if(id>=28.&&id<=31.&&max(abs(uv.x-.5),abs(uv.y-.5))>.466)discard;
   base=signColor.rgb;
   if((site||zone==3)&&id>=28.&&id<=31.){
     // Recover the leaf colour in filtered, partially covered texels.
     base=min(vec3(.77),vec3(.76,.83,.92)*base/max(.59,signColor.a));
     vec2 q=uv*2.-1.;
     n=normalize(vec3(0.,.22+.67*q.y,0.)+T*q.x+ng*sqrt(max(.05,1.-dot(q,q))));
     rough=.91;
   }else if(id>=96.&&id<=99.){
     base=min(vec3(.74),base/max(.45,signColor.a))*vec3(1.14,1.26,.93);
     n=normalize(ng*.41+vec3(0.,.84,0.));
     rough=.94;
   }else if(era==2)base*=.64;
 }else if(kind==51.){
   // Oil paint on plaster. After three decades of frost it hangs in flakes.
   vec2 q=abs(ng.y)>.6?P.xz:vec2(P.x+P.z,P.y);vec3 tex=texture(albedo,vec3(q*.37,3.)).rgb;
   float roller=vnoise(q*vec2(31.,19.)),broad=vnoise(q*.33+5.);
   base*=.94+.08*broad+.05*(roller-.5);rough=mat.y;
   if(era==2){
     float near=1./(1.+fwidth(q.x+q.y)*60.),fine=vnoise(q*19.)*.55+vnoise(q*47.)*.45*near;
     float loose=vnoise(q*.8+11.)*.46+vnoise(q*2.6)*.32+vnoise(q*7.3)*.22+.24*(fine-.5)+.13*smoothstep(.9,.05,P.y)+.1*smoothstep(2.6,4.,P.y);
     float w=fwidth(loose)+.006,gone=smoothstep(.555-w,.555+w,loose),rim=smoothstep(.5,.55,loose)*(1.-gone);
     float damp=texture(albedo,vec3(q*vec2(.21,.11),5.)).g,streak=vnoise(vec2(q.x*5.,q.y*.45))*vnoise(vec2(q.x*1.3,q.y*.2)+7.);
     vec3 under=mix(vec3(.52,.49,.43),vec3(.37,.325,.255),smoothstep(.35,.7,damp+.25*(broad-.4)))*(.62+.7*tex.g)*(.9+.2*fine);
     base*=.74+.3*tex.g;base=mix(base,vec3(dot(base,vec3(.33))),.12);
     // Lifted lips of paint catch the light above and shade the plaster below.
     base*=1.+.16*rim*near;under*=1.-.45*smoothstep(.62,.555,loose)*near;
     base=mix(base,under,gone);
     base=mix(base,vec3(.2,.17,.125),.42*smoothstep(.25,.6,streak));
     base*=mix(.62,1.,smoothstep(0.,.55,P.y+.3*broad));
     rough=mix(rough+.16,.95,gone);
     float hgt=(1.-gone)*.0035+rim*.002+.0016*fine;vec3 dx=dFdx(P),dy=dFdy(P),r1=cross(dy,ng),r2=cross(ng,dx);float det=dot(dx,r1);
     n=normalize(abs(det)*ng-sign(det)*(dFdx(hgt)*r1+dFdy(hgt)*r2)*near);
   }else base*=.95+.08*tex.g;
 }else if(kind==52.){
   // Painted tongue-and-groove boards of a sports floor, laid lengthwise.
   float id=floor(P.z/.074),len=2.6+hash(vec2(id*1.31,3.))*1.4,x=P.x+hash(vec2(id*7.7,3.))*9.,end=floor(x/len);vec2 e=vec2(fract(x/len)*len,fract(P.z/.074)*.074),w=vec2(fwidth(P.x),fwidth(P.z));
   float see=1./(1.+w.y*90.),tone=hash(vec2(id*3.1+end*17.,3.)),gap=max(smoothstep(.0022+w.y,0.,min(e.y,.074-e.y)),smoothstep(.002+w.x,0.,min(e.x,len-e.x)));
   float grain=vnoise(vec2(P.x*3.,P.z*160.)),worn=vnoise(P.xz*.42)*.5+vnoise(P.xz*1.7)*.3+vnoise(vec2(P.x*2.1,P.z*13.))*.2;
   base*=1.+.12*(tone-.5)*see;rough=mat.y+.1*(worn-.5);
   if(era==2){
     float bare=smoothstep(.45,.6,worn+.14*(tone-.5)+.16*(grain-.5)*see),dust=vnoise(P.xz*.23+4.)*.6+vnoise(P.xz*1.1)*.4;
     base=mix(base*.92,vec3(.36,.32,.265)*(.75+.5*grain),bare*.9);
     base=mix(base,vec3(.34,.315,.27)*(.75+.5*vnoise(P.xz*23.)),.2+.55*smoothstep(.38,.72,dust));
     base*=1.-.5*smoothstep(.66,.8,vnoise(P.xz*.31+9.));rough=.82-.25*smoothstep(.7,.78,vnoise(P.xz*.31+9.));
     n=normalize(ng+vec3(0.,0.,(e.y/.074-.5)*(.05+.12*tone))*see);gap*=1.4;
   }else base*=.94+.1*grain*see;
   base*=1.-min(.8,.62*gap)*see;
 }else if(kind==55.){
  // Cloth and leather in one colour, folds follow the shape and not the ground.
  vec2 q=vec2(cos(uv.x*6.2832),sin(uv.x*6.2832))*1.6+uv.y*vec2(2.3,5.)+col.rg*31.;float weave=mix(vnoise(uv*vec2(210.,170.)),.5,sat(length(fwidth(uv))*330.)),fold=vnoise(q)-.5+.5*(vnoise(q*2.7)-.5);
  if(mat.w>.5){
   float kind_=floor(mat.w);vec2 g=uv*(fract(mat.w)>.25?vec2(8.,7.):vec2(22.,15.));float px=length(fwidth(g)),near=sat(1.6-px*2.);
   if(kind_==2.){vec2 k=smoothstep(vec2(.5-px),vec2(.5+px),abs(fract(g)-.5)*2.);base*=mix(.86,1.12-.27*(k.x+k.y),near);}
   else if(kind_==3.)base*=mix(.93,1.03-.22*smoothstep(.62-px,.62+px,abs(fract(g.x*2.2)-.5)*2.),near);
   else if(kind_==4.){vec2 c=g*1.25,i=floor(c),f=fract(c)-.5-.28*(vec2(hash(i),hash(i+7.))-.5);float r=length(f)*(1.+.22*sin(atan(f.y,f.x)*5.)),h=hash(i+3.);vec3 petal=h<.35?vec3(.92,.88,.8):h<.65?base*.4:h<.85?vec3(.85,.62,.2):vec3(.72,.2,.2);base=mix(base,petal,near*step(.18,hash(i+11.))*smoothstep(.27,.21,r));base=mix(base,vec3(.8,.62,.15),near*smoothstep(.09,.05,r));}
   else if(kind_==5.)base*=mix(.92,.8+.24*abs(sin(g.x*12.)),near);
   // Creases: long ridges that pull across the cloth, sharp on top and wide in the hollows.
   vec2 ring_=vec2(cos(uv.x*6.2832),sin(uv.x*6.2832)),cr=ring_*vec2(.95,.8)+uv.y*vec2(2.1,5.6)+col.gb*17.+.7*vnoise(ring_*1.7+uv.y*3.+col.rg*9.);
   #define CREASE(p) (pow(1.-abs(2.*vnoise(p)-1.),2.2)*.7+pow(1.-abs(2.*vnoise(p*vec2(2.3,1.7)+5.)-1.),2.)*.3)
   float c0=CREASE(cr),c1=CREASE(cr+vec2(.06,0.)),c2=CREASE(cr+vec2(0.,.06));base*=.95+.085*c0;
   base*=(.9+.14*weave)*(1.+.14*fold);vec3 t=normalize(T);n=normalize(ng-.2*(t*(c1-c0)+cross(ng,t)*(c2-c0))*3.+.13*(t*(vnoise(q+vec2(.09,0.))-vnoise(q))+cross(ng,t)*(vnoise(q+vec2(0.,.09))-vnoise(q)))*5.);
   base+=col.rgb*.12*pow(1.-sat(dot(v,ng)),3.);}
  else base*=.95+.1*fold;
 }else if(kind==56.){
  // People out of assets/people: skin (0-5), hair and other small things with holes (6-8), cloth (9-13), suit (14).
  metal=0.;float id_=mat.w;vec2 at_=id_==8.&&col.w>.5?(uv+vec2(col.w-1.,0.))*.25:uv;vec4 tx=texture(albedo,vec3(at_,22.+id_));if(uv.x>1.5)tx=vec4(.502,.502,.93,1.);vec2 dx=dFdx(uv),dy=dFdy(uv);float px=max(length(dx),length(dy))*1024.;
  if(id_>5.5&&id_<8.5){
   float cut=.5*exp2(-.35*max(0.,log2(max(px,1.))));if(tx.a<mix(cut,cut*(.4+1.2*fract(52.9829*fract(dot(gl_FragCoord.xy+5.588*mod(frameIndex,64.),vec2(.0671,.00584))))),.7))discard;
   base=tx.rgb*col.rgb*(id_<7.5?1.7:1.);if(id_<7.5){base*=.55+.9*tx.g;base=mix(vec3(lumi(base)),base,.75);}else if(col.w>.5){
    // The iris takes the colour of the person, the white stays.
    float iris=smoothstep(.12,.3,max(tx.r,max(tx.g,tx.b))-min(tx.r,min(tx.g,tx.b)));base=mix(vec3(lumi(tx.rgb))*.82,lumi(tx.rgb)*col.rgb,iris);}
  }else if(id_<5.5){base=pow(tx.rgb,vec3(1.3))*col.rgb;base=mix(vec3(dot(base,vec3(.3,.6,.1))),base,.76)*vec3(.95,.96,.97);}
  else if(id_>13.5){
   // The picture holds jacket, shirt and tie. The tie is what has a colour of its own.
   float hi=max(tx.r,max(tx.g,tx.b)),tie=smoothstep(.07,.14,hi-min(tx.r,min(tx.g,tx.b))),k=col.w-1.,shirt=smoothstep(.5,.62,tx.g);
   vec3 tone=k<1.?vec3(.42,.1,.09):k<2.?vec3(.12,.2,.4):k<3.?vec3(.2,.26,.17):k<4.?vec3(.36,.24,.13):k<5.?vec3(.2,.19,.21):vec3(.4,.32,.18);
   base=mix(mix(col.rgb*(.35+2.1*tx.g),vec3(.82,.83,.82)*(tx.g*1.1),shirt),tone*(.45+1.1*hi),tie);}
  else{
   float near=sat(1.5-px*.35);base*=mix(.35,1.,tx.b);
   if(col.w>1.5){float k_=floor(col.w);vec2 g=uv*(fract(col.w)>.25?34.:76.);float w=length(fwidth(g)),see=sat(1.5-w*2.);
    if(k_==2.){vec2 k=smoothstep(vec2(.5-w),vec2(.5+w),abs(fract(g)-.5)*2.);base*=mix(.86,1.12-.27*(k.x+k.y),see);}
    else if(k_==3.)base*=mix(.93,1.03-.22*smoothstep(.62-w,.62+w,abs(fract(g.x*1.6)-.5)*2.),see);
    else if(k_==4.){vec2 i=floor(g),f=fract(g)-.5-.28*(vec2(hash(i),hash(i+7.))-.5);float r=length(f)*(1.+.22*sin(atan(f.y,f.x)*5.)),h=hash(i+3.);vec3 petal=h<.35?vec3(.92,.88,.8):h<.65?base*.4:h<.85?vec3(.85,.62,.2):vec3(.72,.2,.2);base=mix(base,petal,see*step(.18,hash(i+11.))*smoothstep(.27,.21,r));}
    else if(k_==5.)base*=mix(.92,.8+.24*abs(sin(g.x*9.)),see);}
   base*=mix(1.,.93+.14*vnoise(uv*vec2(900.,820.)),near)*(.95+.1*vnoise(uv*17.+col.rg*31.));
   // The folds come as a slope along the picture. Its axes in space follow from the screen.
   vec2 slope=(tx.rg*2.-1.)*.75;vec3 px1=dFdx(P),px2=dFdy(P),a1=cross(px2,ng),a2=cross(ng,px1),t=a1*dx.x+a2*dy.x,s=a1*dx.y+a2*dy.y;float m=inversesqrt(max(dot(t,t),max(dot(s,s),1e-20)));
   n=normalize(ng*max(.2,sqrt(max(0.,1.-dot(slope,slope))))+(t*slope.x-s*slope.y)*m);
   base+=col.rgb*.1*pow(1.-sat(dot(v,ng)),3.);}
 }else if(kind==53.){
   // Pictures and leaded glass; the instance colour selects a rectangle.
   vec2 a=vec2(uv.x,1.-uv.y),t=col.rg+a*vec2(col.b,col.a);base=texture(albedo,vec3(t,18.+mat.w)).rgb;metal=0.;
   base=pow(base,vec3(1.12));
   if(mat.w>1.5&&mat.w<2.5){
     // Knotted pile: rows of tufts, brushed one way.
     vec2 q=a*vec2(341.,113.),w=fwidth(q),c=fract(q)-.5;float near=1./(1.+3.*dot(w,w));
     base*=1.+near*(.22-1.1*dot(c,c))+.1*(vnoise(a*vec2(9.,5.)+3.)-.5);n=normalize(ng+near*.55*(normalize(T)*c.x+cross(ng,normalize(T))*c.y));
   }
   if(era==2){
     vec2 q=vec2(P.x+P.z,P.y);float loss=vnoise(q*1.3+3.)*.5+vnoise(q*5.1)*.3+vnoise(q*17.)*.2+.16*smoothstep(.75,1.,abs(a.x-.5)*2.)*step(mat.w,.5),dust=texture(albedo,vec3(q*.21,5.)).g;
     base*=.6+.35*dust;if(mat.w<.5)base=mix(base,vec3(.42,.39,.34)*(.7+.5*dust),smoothstep(.62,.65,loss));
     rough=.85;
   }
 }else if(kind>48.5){
   // Broken concrete, baked walls (49) and loose rubble (50). uv.x marks torn faces, uv.y or mat.w the ambient light.
   float torn=uv.x,up=smoothstep(.35,.85,ng.y),near=1.-smoothstep(25.,90.,distance(P,eye));
   vec3 tx=normalize(T),ty=cross(ng,tx);if(kind==49.&&ng.y>.4&&torn>.5){tx=normalize(vec3(1.,-ng.x/max(ng.y,.2),0.));ty=cross(ng,tx);}
   vec2 q=vec2(dot(P,tx),dot(P,ty));if(kind==50.)q+=7.3*fract(col.rg*91.);
   vec3 cast_=texture(albedo,vec3(q*.23,0.)).rgb,crush=texture(albedo,vec3(q*.41,5.)).rgb,fine=texture(albedo,vec3(q*1.3,5.)).rgb;
   float broad=vnoise(q*.19+P.y*.05)*.6+vnoise(q*.71)*.4,lum=dot(crush,vec3(.33))*1.75;
   bool clad=kind==49.&&col.b>.72;
   vec3 face=base*(.62+.8*cast_.g)*(.8+.34*broad);
   if(clad&&torn<.5){
     // Prefabricated wall panels with open joints and run-off below them.
     float u=abs(ng.x)>abs(ng.z)?P.z:P.x;vec2 g=vec2(u/3.,P.y/1.5),e=abs(fract(g)-.5)*vec2(3.,1.5),w=fwidth(vec2(u,P.y));
     float joint=max(smoothstep(1.482-w.x,1.49,e.x),smoothstep(.732-w.y,.74,e.y))/(1.+max(w.x,w.y)*12.);
     face=base*(.88+.16*cast_.g)*(.93+.1*hash(floor(g)+3.))*(1.-.6*joint);
     // Dust of the blast, splashes and run-off take the evenness out of the paint.
     face=mix(face,vec3(.45,.43,.4)*(.6+.7*lum),.5*smoothstep(.42,.8,vnoise(q*.11+4.)*.6+broad*.45)+.35*smoothstep(7.,0.,P.y));
     // Smoke came out of the openings and left dark tongues above them.
     float above=mod(P.y-5.5,5.5);face*=1.-.75*exp(-above*.75)*step(P.y,37.)*smoothstep(.45,.75,vnoise(vec2(u*.31,floor((P.y-5.5)/5.5)*7.+ng.x*9.)))*smoothstep(.2,.7,vnoise(vec2(u*1.4,P.y*.5)));
     face*=1.-.2*smoothstep(.55,.95,vnoise(vec2(u*1.9,P.y*.11))*.6+.55*broad);
   }else if(kind==49.&&torn<.5&&abs(ng.y)<.5){
     float board=abs(fract(P.y/1.25)-.5);face*=1.-.3*smoothstep(.484,.496,board);
     face=mix(face,vec3(.33,.2,.12),.42*smoothstep(.62,.9,vnoise(vec2((P.x+P.z)*.9,P.y*.11))));
   }
   vec3 inside=base*vec3(.93,.91,.88)*(.38+.72*lum)*(.82+.36*fine.g);
   base=mix(face,inside,torn);
   // Settled dust lies pale on everything that faces up.
   base=mix(base,(site?vec3(.55,.545,.53):era==2?vec3(.31,.27,.222):vec3(.42,.4,.37))*(.45+.75*lum)*(.7+.5*fine.g),up*(.3+.4*broad)*(kind==49.?.75:1.));
   // Soot gathers around the crater, above openings and in streaks.
   float reach=site?length((P-vec3(8.,37.,-3.))*vec3(1.,.72,1.)):era==1?13.+length(P.xz-vec2(0.,1.)):34.,soot=smoothstep(34.,9.,reach+17.*(vnoise(P.xz*.13+P.y*.09)-.45)+6.*(broad-.5));
   soot=max(soot,.6*smoothstep(.62,1.,vnoise(vec2((P.x-P.z)*.13,P.y*.06+3.))*.7+.5*vnoise(q*.33))*smoothstep(52.,22.,reach));
   base*=mix(vec3(1.),vec3(.14,.125,.115),soot*(kind==50.&&col.r>.2?.72:.86));
   vec3 g1=microNormal(vec3(q*.41,5.)).xyz*2.-1.,g2=microNormal(vec3(q*.23,0.)).xyz*2.-1.,g3=microNormal(vec3(q*1.3,5.)).xyz*2.-1.;
   vec2 bump=mix(g2.xy*.35,g1.xy*1.15+g3.xy*.6*near,max(torn,up*.5));
   if(kind==49.&&torn>.5&&up>.05){
     // Crushed concrete between the loose parts, projected along the dominant axis.
     vec2 g=ng.y>.6?P.xz:abs(ng.x)>abs(ng.z)?P.zy:P.xy;vec3 a=texture(albedo,vec3(g*.83,5.)).rgb,b=texture(albedo,vec3(g.yx*2.9+.3,5.)).rgb;
     float grit=dot(a+b,vec3(.33))*.9,hollow=smoothstep(.25,.6,vnoise(g*2.1)*.6+vnoise(g*6.3)*.4);
     base*=(.35+.65*grit)*mix(.42,1.,hollow);
     bump+=((microNormal(vec3(g*.83,5.)).xy+microNormal(vec3(g.yx*2.9+.3,5.)).yx)-1.)*1.5*near;
   }
   if(kind==49.&&torn<.5&&ng.y>.9&&P.y>39.)base=mix(base,vec3(.2,.195,.19)*(.5+lum),.72); // roofing felt
   n=normalize(ng+tx*bump.x-ty*bump.y);
   rough=clamp(mix(mat.y,.94,max(torn,up)),.3,.96);
   if(col.r<.12){metal=.2;rough=.45;}else if(col.r>.36)base=mix(vec3(dot(base,vec3(.33))),base,.55)*(day?vec3(.95,.99,1.05):vec3(1.,.97,.9)); // ash grey
   if(era==2&&!site&&zone==0){
     // Since 1990 a binder against dust has been sprayed over the ruins. It dried to a rust-red crust, thinner on the undersides.
     float coat=smoothstep(.3,.62,.55*vnoise(P.xz*.31+P.y*.2)+.3*broad+.34*ng.y+.16),drip=smoothstep(.55,.8,vnoise(vec2((P.x-P.z)*2.3,P.y*.35)));
     vec3 crust=mix(vec3(.225,.105,.066),vec3(.25,.165,.095),vnoise(P.zx*.23+9.))*(.3+1.05*lum)*(.6+.65*fine.g)*(.7+.6*broad);
     crust=mix(crust,vec3(.15,.155,.125)*(.35+lum),.6*smoothstep(.62,.8,vnoise(P.xz*.19+P.y*.13+21.)));
     base=mix(base*.62,crust,max(coat*.88,drip*.4));metal*=1.-coat;rough=mix(rough,.52+.3*fine.g,coat);
   }
 }else if(kind==48.&&abs(ng.y)<.5){
   // Raw concrete sides of the wells, with board marks and run-off below the edge.
   vec2 q=vec2(P.x+P.z,P.y);vec3 poured=texture(albedo,vec3(q*.21,0.)).rgb;
   base=vec3(.36,.35,.325)*(.55+poured.g)*(.9+.1*step(.04,abs(fract(q.y*1.6)-.5)))*mix(.62,1.,smoothstep(8.,12.,P.y));
   base=mix(base,vec3(.17,.1,.06),.6*smoothstep(.5,.75,texture(albedo,vec3(q.x*.7,q.y*.05,4.)).r)*smoothstep(9.,12.,P.y));rough=.85;
 }else if(kind==48.){
   // Stoneware tiles of the turbine deck: 30 cm, a darker frieze every ten rows.
   vec2 g=P.xz/.3,id=floor(g),e=abs(fract(g)-.5),wide=fwidth(g);
   float far=sat(max(wide.x,wide.y)*1.6),h=mix(hash(id),.5,far);
   float frieze=max(step(19.5,mod(id.y,21.)),step(19.5,mod(id.x,21.)));
   float grout=smoothstep(.482-wide.x*.5,.492+wide.x*.5,max(e.x,e.y))*(1.-far*.8);
   float worn=texture(albedo,vec3(P.xz*.071,5.)).g,smear=texture(albedo,vec3(P.xz*vec2(.031,.17),7.)).r,fine=texture(albedo,vec3(P.xz*.9,1.)).g;
   base=mix(base,ng.y>.5?vec3(.33,.17,.105):base,frieze*step(.5,ng.y));
   base*=(.93+.14*h)*(.8+.42*fine)*mix(.74,1.1,smoothstep(.1,.75,worn));
   base*=mix(1.,.8,smoothstep(.55,.25,smear));
   // Walked and driven lanes are polished and darker. Oil has soaked in near the machines.
   float lane=exp(-sq((P.z-59.4+.8*(worn-.5))/1.5))+exp(-sq((P.z-97.2+.8*(worn-.5))/1.4)),oil=smoothstep(.7,.77,vnoise(P.xz*1.1)*.58+vnoise(P.xz*4.3)*.26+.22*smear)*smoothstep(20.,9.,abs(P.z-78.5))*step(.45,vnoise(P.xz*.11+9.));
   float swapped=step(.965,hash(floor(id/3.)+hash(id*1.7)*.35+91.));
   base*=1.-.2*lane*(.6+.7*smear);base*=mix(vec3(1.),vec3(.5,.43,.34),oil);base=mix(base,base*vec3(1.07,1.01,.93),swapped);
   base=mix(base,vec3(.13,.12,.105),grout*.75);
   rough=mix(.2,.52,smoothstep(.2,.8,smear))+.16*(h-.5)+grout*.4-.07*lane-.2*oil;
   n=normalize(ng+(1.-far)*(vec3(hash(id+7.)-.5,0.,hash(id+13.)-.5)*.022+vec3(sign(fract(g.x)-.5)*smoothstep(.46,.5,e.x),0.,sign(fract(g.y)-.5)*smoothstep(.46,.5,e.y))*.12));
   if(era>0){
    float dust=texture(albedo,vec3(P.xz*.11,1.)).r*.6+texture(albedo,vec3(P.xz*.023,5.)).r*.7,gone=step(.985-.05*dust,hash(id+41.));
    float cover=era==2?smoothstep(.2,.75,dust):.25;
    base=mix(base,vec3(.3,.275,.23)*(.6+.8*fine),max(cover*.72,era==2?gone*(1.-far*.7):0.));rough=mix(rough,.85,max(cover*.8,gone));
   }
 }else if(kind>25.5){
   vec2 q=abs(ng.y)>.6?P.xz:vec2(P.x+P.z,P.y);
   float dirt=texture(albedo,vec3(q*.22,7.)).g;
   if(kind==39.||kind==40.){
     // Stone and render. At missing tiles the aggregate is exposed and
     // relief, diffuse colour and roughness change at the same boundary.
     vec3 t=normalize(T),bin=normalize(cross(ng,t));
     vec2 face=abs(ng.y)>.6?P.xz:vec2(dot(P,t),P.y);
     vec2 gridUV=face*(kind==39.?vec2(.638,1.24):vec2(1.372,1.864));
     vec2 cell=abs(fract(gridUV)-.5);
     vec2 aa=fwidth(gridUV);
     vec2 seam=smoothstep(vec2(.493)-.35*aa,vec2(.5)+.44*aa,cell)/(1.+26.*aa);
     float panel=hash(floor(gridUV));
     vec3 patchUV=vec3(face*.34,kind==39.?3.:15.);
     vec3 grain=texture(albedo,patchUV).rgb;
     float seep=texture(albedo,vec3(face*vec2(.27,.062),7.)).r;
     float chips=texture(albedo,vec3(face*.592,5.)).r;
     vec2 edge=edgeDistance.zw-abs(edgeDistance.xy);
     // Dirt runs down in separate tongues of uneven length.
     float tongue=vnoise(vec2(face.x*2.1,1.7))*.6+vnoise(vec2(face.x*6.7,4.1))*.4,runoff=(1.-smoothstep(0.,.25+1.9*tongue*tongue,edge.y))*smoothstep(.2,.7,tongue);
     float wash=texture(albedo,vec3(face*vec2(.594,.139),7.)).r;
     float erosion=era==2?smoothstep(.392,.537,.39*seep+.29*chips+.22*wash+.105*runoff+.019*panel):0.;
     float joint=max(seam.x,seam.y);
     base*=.582+grain*.422+.084*panel-.377*joint;
     if(kind==40.)base*=.72+.41*texture(albedo,vec3(face*.54+panel*.028,14.)).rgb;
     base=mix(base,vec3(.47,.445,.4)*(.45+chips),erosion*.7);
     if(era==2){
       // The cladding weathers to bare, pale concrete.
       base=mix(base,vec3(dot(base,vec3(.33)))*vec3(1.02,1.,.96),.6)*1.3;
       base*=.642+.45*seep-.103*runoff;
       float exposed=smoothstep(.46,.511,wash*.4+chips*.39+seep*.3);
       base=mix(base,base*vec3(.67,.63,.576)*(.571+.89*chips),exposed);
     }
     rough=mix(rough,.9,erosion);
     vec2 detail=(microNormal(patchUV).rg-.5)*.76+(microNormal(vec3(face*.592,5.)).rg-.5)*erosion;
     n=normalize(ng+t*detail.x+bin*detail.y);
   }else if(kind==41.){
     // Bowed curtain glass. Pane edges pick up dust and reflected light.
     vec2 edge=edgeDistance.zw-abs(edgeDistance.xy);
     float seal=1.-smoothstep(.002,.104,min(edge.x,edge.y));
     // Each pane has its own tilt and its own room behind, taken from the centre of the pane.
     vec3 heart_=P-normalize(T)*edgeDistance.x-cross(ng,normalize(T))*edgeDistance.y;vec2 which=floor(vec2(dot(heart_,vec3(1.7,0.,1.3)),heart_.y*2.)+.13);float h=hash(which);
     vec3 bent=normalize(ng+.03*(h-.5)*vec3(1.,.8,1.)+.016*normalize(T)*edgeDistance.x+vec3(0.,.022*edgeDistance.y+.006*h,0.));
     vec3 ray=reflect(-v,bent);
     float grazing=pow(1.-sat(dot(ng,v)),4.);
     vec3 reflection=min(vec3(2.2),sky(ray));
     float trees=.058+.13*texture(albedo,vec3(vec2(dot(ray,normalize(T))*3.3,ray.y*2.3),10.)).g;
     vec3 horizon=mix(vec3(.097,.129,.069),reflection,smoothstep(trees-.12,trees+.044,ray.y));
     // Behind the glass: a dim room with a paler ceiling, here and there a drawn net curtain.
     float up=sat(.5+.5*edgeDistance.y/max(edgeDistance.w,.01)),net=step(.74,hash(which+3.));
     vec3 inside=mix(vec3(.02,.026,.029),vec3(.062,.07,.069),h*.6+.4*up);
     inside=mix(inside,vec3(.2,.195,.18)*(.8+.2*sin(dot(P,normalize(T))*47.)/(1.+fwidth(P.x+P.z)*30.)),net*.55);
     if(!day&&era!=2)inside+=vec3(.46,.265,.124)*(.21+h);
     vec3 front=inside*(.78+.48*dirt)+horizon*(.15+.62*grazing+.06*h);
     result=vec4(front*(era==2?.32:.91)+.03*seal,1.);return;
   }else if(kind==43.){
     // Sun-bleached paint, small chips and larger patches of oxidation.
     vec2 face=abs(ng.y)>.66?P.xz:vec2(P.x*.79+P.z*.61,P.y);
     vec3 at=vec3(face*1.747,4.);
     vec3 flakes=texture(albedo,at).rgb;
     float speck=texture(albedo,vec3(face*4.38,5.)).g;
     float patina=texture(albedo,vec3(face*.527,13.)).r;
     float age=era==2?1.:0.;
     float scuff=texture(albedo,vec3(face*1.24+flakes.gb*.113,0.)).r;
     float pits=flakes.r*.39+speck*.33+.089*dirt+.24*patina+.246*scuff;
     float wear=age*(1.-smoothstep(.563,.608,pits+(.32-metal)*.607));
     base=mix(base,vec3(.88,.791,.546),age*(.111+.091*ng.y));
     base*=.884+.17*flakes.g+.098*speck+age*(.601*dirt+.387*patina-.615);
     base=mix(base,mix(vec3(.407,.215,.115),vec3(.55,.473,.337),smoothstep(.2,.64,patina))*(.421+.663*flakes.r+.653*speck),wear);
     rough=mix(rough+.129*age,.881,wear);
     metal*=1.-.73*wear;
     vec2 grain=microNormal(at).rg-.5;
     n=normalize(ng+(normalize(T)*grain.x+cross(ng,normalize(T))*grain.y)*(.143+wear*1.27+age*.268));
   }else if(kind==44.||kind==45.){
     bool deck=kind==44.;
     // The streaky dirt scan would place the puddles in parallel dashes.
     if(!deck&&site)dirt=.24+.3*speckle.y+.26*speckle.z;
     vec2 st=mat2(.872493,.488627,-.488627,.872493)*P.xz;
     vec3 at=vec3(st*(deck?.542:.268),deck?13.:6.);
     vec3 surfaceColour=texture(albedo,at).rgb;
     // On asphalt the scan of streaked paint reads as smears, noise of equal reach in x and z does not.
     vec3 scale=deck?texture(albedo,vec3(st*.621,4.)).rgb:vec3(.16+.36*(vnoise(P.xz*1.9)*.5+vnoise(mat2(.8,.6,-.6,.8)*P.xz*5.3)*.32+vnoise(P.zx*13.)*.18));
     float deposit=deck||!site?texture(albedo,vec3(st*.117,5.)).g:.12+.62*(vnoise(P.xz*.19)*.6+vnoise(P.xz*.71)*.4);
     float age=era==2?1.:0.;
     float wet=age*smoothstep(deck?.478:.51,deck?.56:.69,deposit*.56+dirt*.4+(deck?.035:.12)*(vnoise(P.xz*2.9)*.7+vnoise(P.xz*9.)*.3));
     vec2 panel=st*vec2(.928,.465);
     vec2 edge=abs(fract(panel)-.5)/max(fwidth(panel),vec2(.0014));
     float seam=deck?1.-smoothstep(.15,1.3,min(edge.x,edge.y)):0.;
     base*=deck&&era!=2?vec3(.734)+.392*surfaceColour:.233+surfaceColour*1.147+.335*dirt;
     base*=1.-.36*seam;
     if(era==2){
       float oxide=smoothstep(.367,.628,deposit+.23*scale.r-.223*dirt);
       if(deck)base=mix(base,vec3(.384,.284,.184)*(.459+scale.r+.39*dirt),oxide*.87);
       float mulch=1.-smoothstep(deck?.576:.5,deck?.662:.665,dirt*.9+deposit*.34+scale.r*.27+(deck?0.:.12*(vnoise(P.xz*7.)-.5)));
       vec3 mat_=texture(albedo,vec3(st*.564,16.)).rgb;base=mix(base,deck?vec3(.48,.53,.22)*mat_:vec3(.56,.55,.4)*(.45+.9*mat_),mulch*(deck?1.:.75));
       wet*=1.-mulch;
     }
     vec2 g=microNormal(at).rg-.5;
     n=normalize(ng+vec3(g.x,0.,g.y)*(.45+age*.583)*(1.-.96*wet)/(1.+(deck?0.:7.*fwidth(at.x)*3.)));
     float fine=texture(albedo,vec3(st*1.327,5.)).g;
     base*=.739+.66*fine-wet*(deck?.393:.24);
     rough=mix(rough+.214*age,deck?.116:.34,wet);
   }else if(kind==42.){
     float thread=.51+.49*sin(dot(P,normalize(T))*566.)*sin(P.y*541.);
     base*=.65+.493*dirt+.13*thread/(1.+319.*fwidth(P.y));
     base+=vec3(.077,.049,.03)*pow(1.-sat(dot(v,ng)),3.);
   }else if(kind==38.){
     vec2 leaf=vec2(uv.x-uv.y+.5,1.5-uv.x-uv.y);
     vec4 twig=texture(signs,(vec2(4.,3.)+.12+.76*leaf)/vec2(8.,18.));
     if(twig.a<.47)discard;
     float vein=1.-smoothstep(.0,.07,abs(uv.x-.5));
     float hue=hash(floor(P.xz*6.));
     base*=(.6+.17*hue+.19*uv.y+.052*vein)*(.68+1.07*twig.g);
     n=normalize(ng+vec3(.03,.54,.09));
   }else if(kind==37.){
     vec2 slab=P.xz*2.04;
     vec2 gap=abs(fract(slab)-.5);
     float seam=smoothstep(.479,.494,max(gap.x,gap.y));
     vec3 at=vec3(P.xz*.34,14.);
     // The dithering hash alternates on whole numbers and drew a chessboard.
     float tone=fract(sin(dot(floor(slab),vec2(12.9898,78.233)))*43758.5453);
     vec3 finish=texture(albedo,at).rgb;
     vec2 grain=microNormal(at).rg*2.-1.;
     // Batches of slabs differ, lighter strips divide the squares.
     float bandx=max(step(8.5,mod(floor(slab.x),9.)),step(8.5,mod(floor(slab.y),9.)));
     base=mix(vec3(.4,.41,.42),vec3(.63,.62,.6),tone*(era==2?.4:.3)+.08);if(era!=2)base=mix(base,vec3(.66,.655,.64),bandx*.7);
     base*=.23+.96*finish+.23*dirt;
     // Worn paths, dried puddle rims and drip marks run across the joints.
     float worn=vnoise(P.xz*.11)*.6+vnoise(P.xz*.43)*.4,rim=smoothstep(.05,0.,abs(vnoise(P.xz*.62+9.)-.6));
     base*=.86+.26*worn-.09*rim*vnoise(P.xz*2.7);base=mix(base,vec3(dot(base,vec3(.33))),.5);
     if(era!=2){
      // Slabs that were taken up and laid again, corners that broke off, cracks and dark drips along the walking lines.
      vec2 id=floor(slab);float odd=hash(id+3.),patch_=smoothstep(.62,.66,vnoise(floor(slab/vec2(3.,2.))*.73+5.));
      base*=odd>.965?1.13:odd<.03?.84:odd<.08?.93:1.;base=mix(base,base*vec3(1.05,1.01,.96),patch_*.6);
      vec2 f=fract(slab)-.5;float corner=step(.72+.2*hash(id+8.),abs(f.x)+abs(f.y))*step(.86,hash(id+13.));base*=1.-.35*corner;
      float near_=1./(1.+fwidth(slab.x)*30.),crack=abs(f.x*.6+f.y*(hash(id+17.)-.5)*1.6+.07*(vnoise(slab*4.1)-.5));base*=1.-.6*near_*step(.955,hash(id+21.))*smoothstep(.014,.004,crack);
      float spots=smoothstep(.74,.8,vnoise(P.xz*7.3))*smoothstep(.5,.66,vnoise(P.xz*.37+3.));base*=1.-.32*spots*near_;
     }
     base*=1.-.43*seam/(1.+fwidth(slab.x)*42.);
     n=normalize(ng+vec3(grain.x,0.,grain.y)*.24+.02*vec3(tone-.5,0.,fract(tone*7.3)-.5));
     rough=clamp(.67+.29*(finish.g-.47)+.31*seam,.49,.89);
     if(era==2){
       vec3 moss=texture(albedo,vec3(P.xz*.37,16.)).rgb;
       float lost=smoothstep(.38,.63,dirt*.72+finish.r*.27+tone*.06+.03+.2*seam);
       // Weathered slabs turn grey-brown. Weeds line most of the joints and stay visible from a roof.
       base=mix(vec3(dot(base,vec3(.33))),base,.42)*vec3(1.16,1.12,1.02);
       base=mix(base,moss*vec3(.61,.78,.43),lost*.6);
       vec2 away=(.5-gap)/.51,wide=vec2(.035+.09*speckle.y),soft=wide*.5+fwidth(P.xz);
       vec2 line=(1.-smoothstep(wide-soft*.5,wide+soft,away))*wide/(wide+fwidth(P.xz)*.35);
       float green=max(line.x,line.y)*smoothstep(.25,.6,speckle.x*.65+speckle.y*.35);
       base=mix(base,vec3(.23,.24,.105)*(.7+.6*speckle.w),green*.9);
     }
   }else if(kind==35.){
     q=vec2(dot(P,normalize(T)),P.y);
     vec2 tile=q*vec2(7.36,3.68);
     vec2 frac=abs(fract(tile)-.5);
     float joint=smoothstep(.472,.493,max(frac.x,frac.y))/(1.+40.*fwidth(tile.x));
     vec3 alb=texture(albedo,vec3(q*.304,15.)).rgb;
     float streak=texture(albedo,vec3(q*vec2(.376,.074),7.)).g;
     float waterline=1.-smoothstep(.01,.48,fract(q.y/3.05));
     if(era==2){
       // Water leaves the sills in separate tongues. No two are equally long.
       float f=floor(q.y/3.05),below=.77-(q.y-f*3.05),k=vnoise(vec2(q.x*1.9,f*7.))*.6+vnoise(vec2(q.x*7.7,f*3.+.5))*.4;
       waterline=smoothstep(-.02,.03,below)*(1.-smoothstep(.04,.12+1.7*k*k,below))*smoothstep(.36,.66,k);
     }
     float loss=smoothstep(.42,.76,streak*.78+dirt*.33+waterline*.16);
     float rib=cos(q.x*38.88)*smoothstep(18.14,18.32,P.y)/(1.+33.*fwidth(q.x));
     base*=.436+.66*alb+.116*dirt-.26*joint+.118*rib;
     base*=.94+.06*smoothstep(-.01,.3,fract(P.y/3.05));
     if(era==2){
       float peak=texture(albedo,vec3(q*vec2(.53,.084),5.)).g;
       float runoff=smoothstep(.32,.68,peak*.46+dirt*.34+waterline*.32);
       base=mix(base,base*vec3(.42,.4,.36),min(1.,(loss*.64+runoff*.56)*mix(.3,1.15,hash(floor(q/vec2(3.2,3.05))+4.))));
     }
     vec2 grain=microNormal(vec3(q*.304,15.)).rg-.5;
     n=normalize(ng+(T*grain.x+cross(ng,T)*grain.y)*.68);
   }else if(kind==36.){
     float var=hash(floor(vec2(dot(P,T)*.858,P.y/3.05)));
     vec3 incident=reflect(-v,ng);
     incident.y+=.013*(dirt-.42);incident+=T*(var-.5)*.05;
     vec3 tint=min(vec3(1.64),sky(incident));tint=mix(tint,vec3(dot(tint,vec3(.33))),.45);
     float grazing=pow(1.-sat(dot(v,ng)),4.);
     float shade=(.09+var*.02+.55*grazing)*(.72+dirt*.3);
     vec3 rgb=vec3(.017,.026,.031)+tint*shade;
     if(era==2){
       // Most panes are gone. What is left stands as splinters in the lower corners.
       vec2 c=vec2(fract(dot(P,T)*.858),fract(P.y/3.05));
       float gone=step(.24,var),splinter=step(c.y,.05+.3*pow(abs(c.x-.5)*2.,3.)*vnoise(vec2(c.x*9.+var*50.,var*7.))+.1*vnoise(vec2(c.x*21.,var*90.)));
       rgb=mix(rgb*(.35+.5*var),vec3(.012,.013,.013)+tint*.01,gone*(1.-splinter));
     }else{
       // Behind the glass a dim room; pale net curtains hang in some bays.
       float net=step(.52,hash(vec2(floor(dot(P,T)*.429),7.)))*(.75+.25*sin(dot(P,T)*38.)/(1.+fwidth(dot(P,T))*24.));
       rgb=mix(rgb,vec3(.2,.195,.18)*(.6+.5*dirt),net*.17*(1.-grazing));rgb*=.79+.38*smoothstep(.0,.6,fract(P.y/3.05));
     }
     if(era!=2&&site){
       // Inside: panelled hall with columns, armchairs, tubs and lamps, moving with the view.
       float a0=dot(P,T),h=mod(P.y,3.05),vn=max(.16,dot(v,ng)),back=5.2/vn,vert=v.y<0.?(2.84-h)/max(-v.y,.002):h/max(v.y,.002),t=min(back,vert);
       float U=a0-dot(v,T)*t,Y=h-v.y*t,D=vn*t,soft=1./(1.+fwidth(U)*3.);vec3 room;
       if(vert<back)room=v.y<0.?vec3(.4,.39,.36)+vec3(1.9,1.7,1.3)*smoothstep(.3,.24,length(vec2(fract(U/2.9)-.5,fract(D/2.1)-.5)*vec2(2.9,2.1)))*soft:mix(vec3(.23,.21,.18),vec3(.31,.29,.25),step(.5,fract(floor(U/.6)*.5+floor(D/.6)*.5)*1.));
       else{room=mix(vec3(.3,.2,.12),vec3(.36,.25,.15),hash(vec2(floor(U/.42),4.)))*(.8+.2*step(.04,fract(U/.42)));if(Y>1.9)room=vec3(.42,.39,.32);float p0=abs(fract(U/4.7)-.5)*4.7;if(p0<.62&&abs(Y-1.62)<.42)room=p0<.55&&abs(Y-1.62)<.35?mix(vec3(.25,.35,.4),vec3(.5,.42,.25),vnoise(vec2(U*3.,Y*4.))):vec3(.4,.3,.14);}
       float N=a0-dot(v,T)*2.3/vn,V=h-v.y*2.3/vn,c0=abs(fract(N/5.9)-.5)*5.9;if(c0<.2&&V>0.&&V<2.84)room=vec3(.46,.44,.4)*(.75+.25*cos(c0*7.));
       N=a0-dot(v,T)*1.2/vn;V=h-v.y*1.2/vn;float id0=floor(N/2.35),r0=hash(vec2(id0,floor(P.y/3.05)+2.)),x0=(fract(N/2.35)-.5)*2.35;
       if(r0<.4){if(V>0.&&abs(x0)<.43&&V<(abs(x0)>.31?.62:.86))room=mix(vec3(.38,.12,.09),vec3(.15,.25,.3),step(.2,r0))*(abs(x0)>.31?.7:V<.42?1.1:.85);}
       else if(r0<.72){if(V>0.&&V<.36&&abs(x0)<.2)room=vec3(.33,.16,.1);else if(V>.3&&V<1.75&&length(vec2(x0,(V-1.05)*.62))<.24+.26*vnoise(vec2(x0*9.+id0,V*8.)))room=vec3(.09,.19,.06)*(.6+vnoise(vec2(x0*23.,V*21.)));}
       room*=1.05/(1.+.1*D);float net=step(.5,hash(vec2(floor(a0*.429),7.))),hem=sin(a0*38.)/(1.+fwidth(a0)*24.);
       if(net>.5)room=mix(room,vec3(.6,.58,.53)*(.8+.2*hem),.5);
       rgb=day?mix(room*vec3(.27,.285,.28),tint,.09+.6*grazing):room*vec3(1.05,.78,.48)*(var>.3?.95:.16);
     }else if(!day&&era!=2&&var>.48)rgb+=vec3(.39,.235,.107);
     result=vec4(rgb,1.);return;
   }else if(kind==34.){
     float pane=hash(floor(q*vec2(.917,.32)));
     vec3 outside=mix(min(sky(-v),vec3(1.59)),vec3(.76,.82,.83),day?.36:.016);
     float grime=(era==2?.83:.98)-dirt*.32+.18*pane;
     result=vec4(outside*grime,1.);return;
   }else if(kind==33.){
     vec2 edge=min(uv,1.-uv);
     float rim=1.-smoothstep(0.,.092,min(edge.x,edge.y));
     float sheen=pow(1.-sat(abs(dot(ng,v))),4.);
     float film=smoothstep(.25,.71,dirt+rim*.19);
     vec3 tint=mix(vec3(.11,.15,.17),min(sky(reflect(-v,ng)),vec3(.88)),.42);
     float drops=0.;
     if(rainfall>.01){
       vec2 st=q*vec2(58.,13.);
       st.y+=time*(.8+2.2*hash(vec2(floor(st.x),3.5)));
       vec2 bead=fract(st)-.5;
       float y=hash(floor(st));
       drops=(1.-smoothstep(.076,.21,length(bead*vec2(1.,1.45))))*step(.72,y);
       drops*=rainfall*(1.-smoothstep(1.,10.,distance(P,eye)));
       tint+=drops*.81;
     }
     result=vec4(tint,.043+.22*sheen+.17*film+.057*rim+drops*.48+.11*rainfall);return;
   }else if(kind==32.){
     // Approximate refraction against the sloping bath in local metres.
     vec2 point=P.xz-basin.xz;
     bool mainBath=basin.w>.5&&abs(point.x)<12.55&&abs(point.y)<6.31;
     vec2 flow=P.xz*vec2(1.2,1.6);
     vec2 ripples=vec2(sin(dot(flow,vec2(4.8,2.3))+time*1.1),sin(dot(flow,vec2(-2.,6.1))-time*.93));
     vec2 wave=microNormal(vec3(flow*.23+time*.023,1.)).rg+microNormal(vec3(flow*.51-time*.031,0.)).rg-1.;
     vec3 normal=normalize(vec3(.014*ripples.x+.126*wave.x,1.,.018*ripples.y+.126*wave.y));
     vec3 rayIn=refract(-v,normal,.75);
     float path=.8;
     vec2 at=point;
     if(mainBath){
       for(int k=0;k<3;k++){
         float depth=1.2+.42*sat((at.x+12.5)/10.5)+2.38*sat((at.x+2.)/6.6);
         path=depth/max(.3,-rayIn.y);
         at=point+rayIn.xz*path;
       }
       vec2 edge=(vec2(12.5,6.25)-sign(rayIn.xz)*point)/max(abs(rayIn.xz),vec2(.0001));
       path=min(path,min(edge.x,edge.y));at=point+rayIn.xz*path;
     }
     float stripe=mainBath?1.-smoothstep(.10,.13,abs(fract(at.y/2.5+.5)-.5)*2.5):0.;
     vec3 trans=exp(-vec3(.67,.245,.152)*path);
     float sunlit=day?shadow(1,P+vec3(0.,.026,0.),true)*optics.z:0.;
     vec3 tiles=mix(vec3(.4,.59,.57),vec3(.014,.029,.047),stripe);
     vec3 through=mix(vec3(.013,.125,.174),tiles,trans);
     through*=.42+sunlit*(1.-rainfall*.94)*(.64+.26*ripples.x*ripples.y+.33*wave.x);
     vec2 coord=clamp(gl_FragCoord.xy/screen+normal.xz*.41,vec2(.001),vec2(.999));
     vec3 surface=textureLod(mirror,coord,.68).rgb;
     float fresnel=.074+.86*pow(1.-sat(dot(normal,v)),4.);
     result=vec4(mix(through,surface,fresnel),1.);return;
   }else if(kind==31.){
     vec2 t=q/.15;
     vec2 tile=fract(t);
     vec2 pixels=max(fwidth(t),vec2(.002));
     vec2 joint=1.-smoothstep(vec2(.006)-pixels*.49,vec2(.013)+pixels*.49,min(tile,1.-tile));
     float grout=max(joint.x,joint.y)*(1.-smoothstep(.25,1.,max(pixels.x,pixels.y)));
     float tone=hash(floor(t));
     base*=.836+.08*tone+.34*dirt;
     base=mix(base,vec3(.217,.233,.226),.78*grout);
     rough+=.38*grout;
     n=normalize(ng+.056*(T*(tile.x-.5)+cross(T,ng)*(tile.y-.5)));
     if(era==2){
       float stain=texture(albedo,vec3(q*vec2(.24,.13),5.)).g;
       float stripped=smoothstep(.48,.83,stain+.21*dirt);
       float bite=texture(albedo,vec3(floor(t)*.094,7.)).r;
       float missing=smoothstep(.49,.64,bite*.67+.33*stripped);
       float chipped=step(.998,tone+.39*missing*missing);
       float age=smoothstep(.21,.6,stain*.61+dirt*.58);
       base=mix(base,vec3(.224,.185,.122)*(.38+stain),max(chipped,.61*age));
       rough+=.25*age;
       if(basin.w>.5&&P.y<basin.y-.49&&ng.y>.61){
         vec3 silt=texture(albedo,vec3(q*.58,13.)).rgb;
         float cover=smoothstep(.245,.77,.53*stain+.41*silt.g+.34*dirt);
         base=mix(base,silt*vec3(.6,.68,.72),cover);
         rough+=.23*cover;
       }
     }
   }else if(kind==30.){
     vec2 pos=2.*uv-1.;
     float radius=dot(pos,pos);
     vec2 warp=pos*(.97+.072*radius);
     vec2 mask=abs(warp);
     float fade=1.-smoothstep(.94,1.02,max(mask.x,mask.y)+.041*radius);
     if(tvSet.w>.5&&distance(P,tvSet.xyz)<.375&&abs(dot(P-tvSet.xyz,ng))<.004&&fade>.01){
       float interference=hash(floor(vec2(uv.x*388.,uv.y*286.+time*93.)));
       float line=sin(uv.y*861.)/(1.+556.*fwidth(uv.y));
       vec3 rgb;
       if(tvSet.w>2.5){
         // Untuned analogue receiver. Grain changes independently on each scan line.
         float snow=hash(floor(uv*vec2(342.,255.))+floor(time*24.));
         rgb=vec3(.07+.54*snow*snow+.08*line);
       }else if(tvSet.w>1.5){
         // Monochrome calibration card with a square grid, circle and resolution wedges.
         vec2 grid=warp*vec2(8.,6.);
         float r=length(grid);
         vec2 tick=abs(fract(grid+.5)-.5);
         float ink=1.-smoothstep(.02,.055,min(tick.x,tick.y));
         float value=mix(.14,.72,ink);
         if(r<4.6){
           value=.8;
           if(abs(grid.y)<1.1)value=.09+.095*floor(grid.x+4.6);
           else if(abs(grid.x)<3.)value=mix(.06,.81,step(0.,cos(grid.x*(grid.y>0.?13.:23.))));
           if(abs(grid.x)<.045||abs(grid.y)<.045)value=.04;
         }
         if(abs(r-4.6)<.085)value=.96;
         rgb=vec3(value*(.94+.14*line)+.04*interference);
       }else{
         vec3 bars[8]=vec3[8](vec3(.92),vec3(.92,.77,.094),vec3(.055,.78,.83),vec3(.04,.71,.18),vec3(.73,.069,.65),vec3(.91,.12,.07),vec3(.041,.17,.81),vec3(.085));
         int band=int(clamp(floor((warp.x+1.)*4.),0.,7.));
         rgb=bars[band];
         if(warp.y<-.49)rgb=vec3(.094+float(band)*.114);
         if(length(warp*vec2(1.32,1.))<.39)rgb=vec3((abs(warp.y)<.016||abs(warp.x)<.012)?.058:.79);
         rgb=mix(rgb,vec3(interference),.156)*(.91+.42*line+.084*sin(time*21.+warp.y*4.));
       }
       result=vec4(rgb*fade*1.67,1.);return;
     }
     base*=.67+.33*fade;
     n=normalize(ng+vec3(.12*pos.x,.128*pos.y,.07*pos.x));
   }else if(kind==26.){
     vec3 wood=texture(albedo,vec3(q*mat.w,17.)).rgb;
     base*=wood*1.62;
     n=normalize(ng+vec3(.028,0.,.014)*(wood.g-.46));
     rough=clamp(rough+.38*(wood.g-.44)+.14+.16*(vnoise(P.xz*1.3)-.4),.36,.78);
   }else if(kind==27.){
     // Sawn veneer: drawn-out cathedral figure, fine pores along the grain.
     // The grain follows the longer side of a board.
     vec2 g=(edgeDistance.w>edgeDistance.z*1.25?q.yx:q)/max(mat.w,.05);float w1=1./(1.+fwidth(g.y)*70.),w2=1./(1.+fwidth(g.y)*420.);
     float figure=vnoise(vec2(g.x*.9,g.y*7.))*7.+g.y*9.+1.6*vnoise(vec2(g.x*2.3,g.y*21.)),ring=abs(fract(figure)-.5)*2.;
     float pore=vnoise(vec2(g.x*7.,g.y*330.)),streak=vnoise(vec2(g.x*2.1,g.y*62.));
     base*=1.02+.2*(ring-.5)*w1+.24*(streak-.5)*w1+.3*(pore-.5)*w2+.12*(vnoise(g*1.3)-.5);
     rough=clamp(rough+.12*(pore-.5)*w2,.12,.95);
     if(era==2&&zone==3){
       // Grey, lifted fibres where the varnish is gone.
       float gone=smoothstep(.3,.62,vnoise(vec2(g.x*1.1,g.y*3.7)+3.)*.65+.35*streak);
       base=mix(base*.62,vec3(.235,.215,.19)*(.62+.5*streak+.35*(pore-.5)*w2),.72*gone);rough=mix(rough,.9,.7);
     }
   }else if(kind==28.){
     vec2 f=sin(926.*q)/(1.+sq2(fwidth(q)*420.));
     base*=.88+.06*f.x+.07*f.y+(era==2?.3:.06)*dirt;
     // Soft creases in the cloth.
     vec2 c=(q/max(mat.w,.05))*vec2(3.1,4.3);float c0=vnoise(c)+.4*vnoise(c*2.7),cx=vnoise(c+vec2(.12,0.))+.4*vnoise((c+vec2(.12,0.))*2.7),cy=vnoise(c+vec2(0.,.12))+.4*vnoise((c+vec2(0.,.12))*2.7);
     n=normalize(ng-(normalize(T)*(cx-c0)+cross(ng,normalize(T))*(cy-c0))*.42);
     rough=.88;
   }else if(kind==29.){
     // Printed paper: small sprigs in offset rows between fine stripes, lengths of 53 cm.
     vec2 m=q/max(mat.w,.05),g=m/vec2(.105,.13);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g)-.5;
     float soft=max(fwidth(g.x),fwidth(g.y)),see=1./(1.+soft*soft*9.),a=atan(f.y,f.x),r=length(f);
     float petal=smoothstep(.02+soft,-.02-soft,r-.15-.05*cos(5.*a+hash(floor(g))*2.)),heart=smoothstep(.02+soft,-.02,r-.05);
     vec2 l=mat2(.77,.64,-.64,.77)*(vec2(abs(f.x),f.y)-vec2(.17,-.22));float leaf=smoothstep(.02+soft,-.02-soft,length(l*vec2(1.,2.7))-.12);
     float line=smoothstep(.06,.02,abs(abs(fract(m.x/.0525)-.5)-.36))*see,seam=smoothstep(.006,.001,abs(fract(m.x/.53)-.5)*.53);
     vec3 paper=base*(.9+.13*dirt);
     base=mix(paper,paper*vec3(.86,.72,.64),petal*see*.8);base=mix(base,paper*vec3(.72,.8,.66),leaf*see*.7);base=mix(base,paper*1.12,heart*see);
     base*=1.-.06*line-.12*seam;rough=.8;
     if(era==2){
       // Damp paper lets go in long strips, first at the seams and under the ceiling.
       float strip=floor(m.x/.53),side=abs(fract(m.x/.53)-.5),h=P.y;
       float loss=vnoise(vec2(m.x*1.9,m.y*.55)+hash(vec2(strip,3.))*9.)*.55+vnoise(vec2(m.x*6.,m.y*2.3))*.25+vnoise(m*21.)*.1+.12*smoothstep(1.6,2.8,h)+.09*smoothstep(.36,.5,side)+.14*(hash(vec2(strip*3.7,3.))-.5);
       float w=fwidth(loss)+.004,off=smoothstep(.56-w,.56+w,loss),lip=smoothstep(.525,.56,loss)*(1.-off);
       float wet=texture(albedo,vec3(q*vec2(.19,.1),5.)).g;
       base=mix(vec3(dot(base,vec3(.33))),base,.62)*vec3(1.02,1.,.93);base=mix(base,base*vec3(.8,.69,.52),smoothstep(.45,.8,wet+.2*(vnoise(m*.7)-.3)));
       base*=.8+.35*lip;base=mix(base,vec3(.4,.375,.33)*(.65+.6*wet)*(1.-.4*smoothstep(.64,.56,loss)),off);rough=.92;
     }
   }
   if(era==2&&kind<31.&&kind!=27.&&kind!=29.){
      float mold=smoothstep(.45,.68,texture(albedo,vec3(q*.25,7.)).r+.32*(1.-dirt));
      base=mix(base,vec3(.205,.196,.165)*(.26+dirt),.71*mold);
      rough+=.16;
   }
 }else if(kind>20.5){
   vec2 coord=abs(ng.y)>.66?P.xz*mat.w:vec2(P.x+P.z,P.y)*mat.w;
   vec3 q=vec3(coord,kind-9.);
   vec3 pigment=texture(albedo,q).rgb;
   float damp=texture(albedo,vec3(coord*.283,5.)).g;
   float dirt=texture(albedo,vec3(coord*.674,7.)).r;
   // Outdoors the streaky dirt scan would lay parallel dashes over whole squares.
   if(site&&abs(ng.y)>.66)dirt=.2+.3*speckle.y+.25*speckle.z;
   base*=mix(vec3(.56),pigment*1.79,.84)*(.57+.42*dirt+.46*damp);
   vec2 m=microNormal(q).rg*2.-1.;
   vec3 t=abs(ng.y)>.66?vec3(1.,0.,0.):normalize(T);
   n=normalize(ng+(t*m.x-cross(ng,t)*m.y)*.71);
   rough=clamp(rough+.5*(microRough(q).r-.56),.18,.98);
   if(kind==21.||kind==23.){
    float wet=smoothstep(.37,.58,damp)*smoothstep(.31,.62,dirt);
    if(zone==1&&era==0){
      // Grey floor paint in the running plant: scuffed lanes, swept, waxed.
      float scuff=vnoise(P.xz*vec2(1.3,5.))*.5+vnoise(P.xz*vec2(9.,3.))*.5;
      base=col.rgb*(.86+.16*damp)*(.9+.2*scuff);rough=.33+.16*scuff+.1*dirt;n=normalize(mix(n,ng,.88));wet=0.;
    }
    // Pale concrete slabs in the town; only the older ones hold damp patches.
    if(site&&zone==2){base=mix(base,vec3(dot(base,vec3(.34)))*vec3(1.03,1.,.95),era==2?.45:.72)*(era==2?1.:1.12);wet*=era==2?.5:.12;
     // Traffic, rain and repairs: broad darker lanes, fresh slabs in odd rectangles, small spots.
     vec2 cell=floor(P.xz/vec2(3.2,2.4)+vec2(0.,.5*floor(P.x/3.2)));float odd=hash(cell);float tone=.80+.36*(vnoise(P.xz*.11)*.55+vnoise(P.xz*.47)*.3+vnoise(P.xz*2.3)*.15);
     base*=tone*(odd>.93?1.13:odd<.05?.87:1.)*(1.-.13*smoothstep(.6,.95,vnoise(P.xz*3.7)*.6+vnoise(P.xz*13.)*.4));}
    base*=1.-.44*wet;
    rough=mix(rough,.143,wet);
    n=normalize(mix(n,ng,.75*wet));
   }
   if(kind==25.)base*=vec3(.79,1.27,.94)*(.59+.78*texture(albedo,vec3(coord*.144,10.)).r);
   if(site&&era==2&&(kind==21.||kind==23.)){
     float moss=smoothstep(.35,.54,damp*dirt*1.55+.084*pigment.r);
     base=mix(base,texture(albedo,vec3(P.xz*.34,16.)).rgb*vec3(.43,.61,.29),moss);
     rough=mix(rough,.88,moss);
   }
 }else if(kind>12.5){
   vec2 surf=abs(ng.y)>.6?P.xz:vec2(P.x+P.z,P.y);
   float patina=texture(albedo,vec3(surf*.04,0.)).r;
   // Rain has drawn dirt down the light panels, most of it from ledges, joints and window corners.
  if(kind==0.&&site&&abs(ng.y)<.25){
    float u=abs(ng.x)>.64?P.z:P.x,run=vnoise(vec2(u*2.3,P.y*.09))*.6+vnoise(vec2(u*7.7+3.,P.y*.21))*.4,patch_=vnoise(vec2(u*.17,P.y*.13)+4.);
    float panel=hash(floor(vec2(u/3.,P.y/1.5)));vec2 g=abs(fract(vec2(u/3.,P.y/1.5))-.5);float seam=smoothstep(.492-fwidth(u)*.25,.498,max(g.x,g.y))*sat(1.-fwidth(u)*4.);
    base*=(.95+.08*panel)*(1.-.22*seam);
    base=mix(base,base*vec3(.66,.61,.53),smoothstep(.5,.82,run+.3*(patch_-.5))*.75);
    base*=1.-.2*smoothstep(3.2,.1,P.y);
  }
  if(kind==19.&&site&&abs(ng.y)<.25){
     // Prefabricated housing. Windows line up over all storeys and sit behind a reveal; what lies inside shifts with the view.
     float halfw=edgeDistance.z,count=max(1.,floor(2.*halfw/3.2+.5)),W=2.*halfw/count,X=edgeDistance.x+halfw,h0=P.y-.32;
     vec2 id=floor(vec2(X/W,h0/3.05)),c=vec2(X-(id.x+.5)*W,h0-id.y*3.05);
     float s1=hash(vec2(id.x+3.,floor(halfw*13.)+floor(col.r*300.))),s2=hash(id+vec2(floor(halfw*7.),11.)),s3=hash(id.yx*1.7+floor(halfw*17.));
     bool loggia=abs(halfw-1.65)<.02;
     float turn=sign(dFdx(edgeDistance.x)*dFdx(dot(P,T))+dFdy(edgeDistance.x)*dFdy(dot(P,T))+1e-9),facing=max(.16,dot(v,ng));
     vec2 slope=vec2(dot(v,normalize(T))*turn,v.y)/facing,px=fwidth(vec2(edgeDistance.x,P.y));float far=smoothstep(.05,.35,max(px.x,px.y));
     float dirt=texture(albedo,vec3(edgeDistance.x*.11,P.y*.07,7.)).g,cast_=texture(albedo,vec3(vec2(edgeDistance.x,P.y)*.32,15.)).g;
     vec2 e=vec2(W*.5-abs(c.x),min(c.y,3.05-c.y));float joint=max(smoothstep(.022+px.x,.008,e.x),smoothstep(.022+px.y,.008,e.y))/(1.+max(px.x,px.y)*14.);
     vec3 wall=base*1.22*(.8+.16*dirt+.2*cast_)*(.965+.07*hash(id+vec2(halfw,5.)));
     wall*=1.-.45*joint;wall*=.8+.2*smoothstep(0.,1.3,P.y);
     float run=vnoise(vec2(edgeDistance.x*3.1+halfw,P.y*.23)+id.x)*smoothstep(.95,.1,c.y);wall*=1.-(era==2?.55:.13)*run;
     if(era==2)wall=mix(wall*(.6+.5*dirt),vec3(.2,.19,.16),.45*smoothstep(.55,.85,vnoise(vec2(edgeDistance.x*.9,P.y*.35)+halfw)));
     base=wall;rough=.84;metal=.02;n=normalize(ng+.12*(microNormal(vec3(vec2(edgeDistance.x,P.y)*.32,15.)).x-.5)*normalize(T));
     vec2 ww=loggia?vec2(1.55,.96):W>2.5?vec2(s1<.5?.82:s1<.8?1.1:.62,.8):vec2(min(.7,W*.35),.8),o=c-vec2(0.,loggia?1.72:1.6);
     vec2 inside=ww-abs(o);float depth=loggia?1.05:.14;bool blank=W<1.35||h0<0.||(!loggia&&halfw<4.2&&halfw>2.4&&s1>.5);
     if(!blank&&min(inside.x,inside.y)>0.){
       vec2 q=o-slope*depth,rim=ww-abs(q);bool reveal=min(rim.x,rim.y)<0.;
       float ao=.5+.5*smoothstep(0.,.35,min(inside.x,inside.y));
       if(loggia){
         bool glazed=s2<.3;
         base=wall*(reveal?.62:.5)*ao;
         vec2 w=q-vec2(s1<.5?-.45:.45,.0);
         if(!reveal){vec2 g=abs(w)-vec2(.95,.78);if(max(g.x,g.y)<0.){base=mix(vec3(.05,.07,.085),vec3(.5,.49,.45),step(-.06,max(g.x,g.y)))*ao;if(abs(w.x-.25)<.035)base=vec3(.45,.44,.41)*ao;}}
         // Washing on the line, boxes and skis; every flat keeps its balcony differently.
         vec2 l=o-slope*.3;float item=floor((l.x+ww.x)/.38),k=hash(vec2(item,id.y*7.+id.x+s2*50.)),drop=.35+.5*k;
         if(era!=2&&s3>.6&&k>.35&&l.y<ww.y-.12&&l.y>ww.y-.12-drop&&fract((l.x+ww.x)/.38)>.1&&abs(l.x)<ww.x-.1)base=(k>.8?vec3(.62,.2,.16):k>.62?vec3(.28,.4,.56):vec3(.76,.75,.71))*(.6+.4*ao);
         if(glazed&&era!=2){float bar=step(.33,abs(fract(o.x/.62)-.5)*.72)+step(ww.y-.07,abs(o.y));vec3 refl=vec3(.24,.32,.38);base=bar>.5?vec3(.56,.55,.5):mix(base*.6,refl,.4);rough=.2;}
       }else{
         if(reveal)base=wall*.62;
         else{
           float bars=min(rim.x,rim.y);float wing=s1*7.-floor(s1*7.)>.5?1.:-1.,post_=ww.x>.9?ww.x*.33:.13,m1=ww.x>.9?abs(abs(q.x)-post_):abs(q.x*wing-post_),vent=abs(q.y-.36)+step(q.x*wing,post_)*9.;
           float frame=max(max(smoothstep(.075+px.x,.065-px.x,bars),smoothstep(.04+px.x,.03-px.x,m1)),smoothstep(.034+px.y,.026-px.y,vent));
           bool open_=era==2&&s2>.38;if(era==2&&s3>.7)frame*=step(.03,bars);
           vec2 d=q-slope*.16;float r=hash(id*3.+7.),drape=smoothstep(ww.x*(.35+.6*r),ww.x*(.35+.6*r)+.05,abs(d.x)),fold=.8+.2*sin(d.x*44.+r*9.);
           vec3 room=mix(vec3(.035,.04,.045),vec3(.12,.1,.08),.5*r*smoothstep(-1.,1.,o.y));
           vec3 cloth=(r<.55?vec3(.62,.61,.57):r<.7?vec3(.5,.36,.2):r<.85?vec3(.3,.4,.36):vec3(.52,.24,.2))*fold;
           float tulle=s2>.45?.55:.12;
           if(era!=2){room=mix(room,vec3(.55,.55,.53)*fold,tulle);room=mix(room,cloth*.75,drape*step(.18,r));if(s3>.8&&q.y<-ww.y+.32&&abs(fract(q.x*3.)-.5)<.3)room=mix(room,vec3(.09,.17,.06),.8*step(vnoise(q*31.),.62));}
           if(airState.w<.7&&era!=2&&s2>.84){vec3 bulb=(s1<.5?vec3(1.,.72,.38):vec3(1.,.82,.55))*(1.-smoothstep(.1,.7,airState.w));room+=bulb*.5;lampLit=bulb*(.35+1.1*exp(-3.*dot(d-vec2(0.,.2),d-vec2(0.,.2))))*mix(1.,.55*fold,.6*tulle)*(.45+.6*r)*(1.-frame);}
           vec3 glass=mix(room,vec3(.3,.38,.44),.3+.5*pow(1.-facing,3.));
           if(open_)glass=vec3(.018,.019,.02);
           base=mix(glass*(open_?1.:.92),era==2?vec3(.4,.37,.31)*(.6+.6*dirt):vec3(.66,.65,.6),frame);
           rough=mix(open_?.9:.07,.6,frame);metal=0.;n=mix(ng,normalize(ng+.018*(vec3(s2,s3,s1)-.5)),1.-frame);
         }
       }
       base=mix(base,loggia?wall*.42:mix(wall*.55,vec3(.22,.25,.27),.6),far*.35);
     }else if(!blank&&!loggia){
       // Sheet metal sill and its shadow.
       vec2 s=abs(o-vec2(0.,-ww.y-.03))-vec2(ww.x+.06,.03);if(max(s.x,s.y)<0.)base=vec3(.5,.51,.5)*(era==2?.6:1.);
       else if(o.y<-ww.y-.06&&o.y>-ww.y-.14&&abs(o.x)<ww.x+.05)base*=.72;
     }
     if(loggia&&(h0<3.05&&c.y<.76||h0<0.))base=wall*.92;
   }else if(kind>18.5){
     // Prefabricated panels, reveals and curtain walls in Prypjat.
     float along=dot(P,T);
     vec2 id=vec2(along/(kind>19.5?1.55:3.18),(P.y-.18)/3.05);
     vec2 edge=abs(fract(id)-.5);
     float dirt=texture(albedo,vec3(vec2(along*.11,P.y*.07),7.)).g;
     vec3 ceramic=texture(albedo,vec3(vec2(along,P.y)*.32,15.)).rgb;
     base*=.35+.35*patina+.32*dirt+.59*ceramic;
     base*=.86+.18*hash(floor(vec2(along/3.18,P.y/3.05)));
     if(era==2)base*=.49+.58*dirt;
     if(abs(ng.y)<.25){
       float shade=hash(floor(id));
       float dist=max(edge.x,edge.y);
       float frame=kind>19.5?.474:.32;
       float pane=max(edge.x,edge.y*(kind>19.5?1.:1.04));
       float mask=1.-smoothstep(frame-.02,frame,pane);
       base*=1.-.43*smoothstep(.479,.49,dist);
       base*=.81+.28*shade;
       vec3 windowColor=mix(vec3(.078,.137,.18),vec3(.332,.425,.477),shade);
       windowColor*=.71+.29*patina;
       if(era==2&&shade>.54)windowColor*=.22;
       float bar=step(pane,frame-.032)*smoothstep(.007,.023,edge.x)*smoothstep(.006,.017,abs(fract(id.y)-.666));
       if(kind>19.5&&era!=2){
         // Behind the shop fronts lie rooms with lamps, shelves and curtains, which shift with the view.
         float h=mod(P.y-.18,3.05),level=floor((P.y-.18)/3.05),vn=max(.16,dot(v,ng)),back=4.6/vn,vert=v.y<0.?(2.82-h)/max(-v.y,.002):h/max(v.y,.002),t=min(back,vert);
         float U=along-dot(v,T)*t,Y=h-v.y*t,D=vn*t,soft=1./(1.+fwidth(U)*3.);vec3 room;
         if(vert<back)room=v.y<0.?vec3(.33,.32,.3)+vec3(1.5,1.45,1.3)*step(abs(fract(U/2.6)-.5),.07)*step(fract(D/1.6),.74)*soft:vec3(.17,.15,.12)*(.8+.3*step(.5,fract(U*.5)));
         else{
           room=mix(vec3(.4,.37,.3),vec3(.27,.33,.32),step(.5,hash(vec2(floor(U/9.3),level))))*(.75+.12*Y);
           if(Y<2.05&&hash(vec2(floor(U/3.1),level+5.))>.35){vec2 g=vec2(U*3.7,Y*2.45);float item=hash(floor(g)+level*7.);room=fract(g.y)<.1||fract(U/3.1)<.03?vec3(.22,.16,.1):item>.24&&fract(g.y)<.25+.7*item&&abs(fract(g.x)-.5)<.42?.62*mix(vec3(.55,.5,.42),vec3(hash(floor(g)+3.),hash(floor(g)+5.),hash(floor(g)+8.)),.2):vec3(.13,.1,.075);}
         }
         room*=1.15/(1.+.13*D);
         // Displays right behind the glass downstairs, nets upstairs.
         float N=along-dot(v,T)*.7/vn,V=h-v.y*.7/vn;vec2 stand=vec2(fract(N/1.55)-.5,V);float who=hash(vec2(floor(N/1.55),level+2.));
         if(level<.5&&who>.45&&V<.35+1.2*who*step(abs(stand.x),.3)&&abs(stand.x)<.36&&V>0.)room=mix(vec3(.62,.58,.5),vec3(who,hash(vec2(who,3.)),hash(vec2(who,9.))),.2)*(.5+.2*V);
         if(level>.5&&hash(vec2(floor(along/3.1),level))>.45)room=mix(room,vec3(.6,.59,.55)*(.72+.2*sin(along*37.)*soft),.62);
         float fres=pow(1.-sat(dot(v,ng)),3.);windowColor=mix(room*vec3(.86,.95,.96),min(sky(reflect(-v,ng)),vec3(1.1)),.14+.62*fres);
         windowColor+=room*2.2*step(.4,shade)*(1.-smoothstep(.1,.7,airState.w));
       }else if(era!=2&&shade>.67)windowColor=mix(vec3(1.26,.903,.472),windowColor,smoothstep(.1,.7,airState.w));
       base=mix(base,mix(vec3(.544,.528,.479),windowColor,bar),mask);
       rough=mix(.82,.19,mask*bar);
       metal=mix(.035,.26,mask*bar);
       base*=.54+.46*smoothstep(.1,1.58,P.y);
     }
   }else if(kind>17.5){
     float f=.68+.42*patina+.13*hash(floor(P.zy*vec2(1.63,1.)));
     float glow=pow(sat(dot(-v,normalize(westRay))),10.);
     vec3 color=vec3(1.,.746,.433)*(4.5+glow*13.)*optics.z*f;
     result=vec4(color+vec3(.018,.041,.062),1.);return;
   }else if(kind>16.5){
     vec2 g=(zone==3?surf:P.xz)*3.05;
     vec2 v=abs(fract(g)-.5);
     float seam=smoothstep(.475,.494,max(v.x,v.y));
     float oct=smoothstep(.83,.87,v.x+v.y);
     base*=.76+.22*patina+.19*hash(floor(g));
     base*=1.-.38*max(seam,oct)/(1.+fwidth(g.x)*1.5);
     rough+=.13*seam;
     if(zone==3){
       float worn=texture(albedo,vec3(surf*.43,8.)).r;
       float dust=texture(albedo,vec3(surf*.22,5.)).r;
       base*=.88+.24*worn;
       rough+=.24*(dust-.5);
       if(era==2){
         float loss=smoothstep(.81,.87,hash(floor(g))*.26+dust*.94+worn*.36);
         base=mix(base,vec3(.35,.295,.229)*(.45+dust),loss*.84);
         rough+=.29*loss;
       }
     }
   }else if(kind>15.5){
     float x=abs(ng.x)>.7?P.z:P.x;
     float ripple=x*165.;
     float aa=1./(1.+fwidth(x)*73.);
     base*=.8+.27*patina+.096*aa*cos(ripple);
     base*=.81+.19*smoothstep(.002,.012,abs(fract(x*.96)-.5));
     base*=.78+.22*smoothstep(.009,.34,P.y+25.5);
     n=normalize(ng+T*(.181*sin(ripple)*aa));
   }else if(kind<13.5){
     float u=abs(ng.x)>.62?P.z:P.x;
     float fold=sin(u*13.1);
     bool fresh=era==2&&site&&zone==0&&base.g>.74; // the shelter arch was three years old in 2019
     if(fresh){base*=vec3(.62,.7,.78);metal=.72;rough=.34;}
     base*=fresh?.93+.07*hash(floor(vec2(u/6.1,surf.y*.522)))+.05*patina:.74+.34*patina;
     base*=1.+.074*fold/(1.+22.*fwidth(u));
     base*=.87+.13*smoothstep(.006,.026,abs(fract(surf.y*.261)-.5));
     n=normalize(ng+.052*T*fold);
   }else if(kind<14.5){
     vec2 g=surf/vec2(1.83,1.55),id=floor(g),edge=abs(fract(g)-.5);
     float pane=1.-smoothstep(.447,.496,max(edge.x,edge.y));
     float light=hash(floor(id*vec2(.32,.5)));
     base=mix(vec3(.235),mix(base,vec3(.45,.56,.61),.32*hash(id)),pane)*(.83+.42*patina);
     // The stainless skin of the new shelter is one even, light grey.
     if(kind==13.&&era==2&&col.g>.72)base=col.rgb*(.93+.1*patina)*mix(.9,1.,pane);
     if(!day&&light>.77&&era!=2)base+=vec3(.64,.56,.36)*pane;
   }else{
     vec2 st=P.xz*vec2(.046,.18)+time*vec2(.007,.057);
     vec2 wave=microNormal(vec3(st,1.)).rg+microNormal(vec3(st*2.1-time*.085,0.)).rg-1.;
     n=normalize(ng+vec3(wave.x*.29,0.,wave.y*.76));
     base*=.83+wave.y*.43;
   }
 }else if(kind<11.5){
   vec3 coord=vec3(uv,kind);
   vec3 tex=texture(albedo,coord).rgb;
   const float lum[12]=float[12](.45,.19,.203,.646,.277,.56,.35,.46,.162,.228,.52,.537);
   float grain=dot(tex,vec3(.32,.55,.13))/lum[int(min(kind,11.))];
   // Before the accident paint and plaster are ten years old at most: no cracks, few stains.
   bool sound=(era==0||era==1&&zone>1)&&(kind==3.||kind==7.);
   float strength=(kind==2.||kind==9.)?.31:kind==4.?.57:sound?.2:.77;
   // The scan of the asphalt carries deep cracks. Six years after it was laid only hairlines are left.
   float fresh=kind==6.&&era==0?smoothstep(.93,.72,dot(textureLod(albedo,coord,2.6).rgb,vec3(.32,.55,.13))/lum[6]):0.;grain=mix(grain,.86+.1*grain,.93*fresh);
   base*=mix(1.,clamp(grain,.16,1.75),strength);
   vec3 map=microNormal(coord).xyz*2.-1.;
   vec3 t=normalize(T),bi=cross(ng,t);
   n=normalize(ng+(t*map.x-bi*map.y)*((kind==1.||kind==9.)?.32:kind==2.?.21:sound?.16:.73)*(1.-.8*fresh));
   rough+=.45*(microRough(coord).r-.56);
   vec2 puv=abs(ng.y)>.6?P.xz:vec2(P.x+P.z,P.y);
   float dirt=texture(albedo,vec3(puv*.133,7.)).r;
   base*=sound?mix(.9,1.05,dirt):mix(.59,1.24,dirt);
   if((!site&&era>0&&(zone!=3||era==2))||(site&&era==2&&kind!=10.)){
    float grime=texture(albedo,vec3(puv*.22,4.)).g;
    // A second, much larger pattern leaves clean areas and hides the repetition.
    float broad=texture(albedo,vec3(puv.yx*vec2(.031,.043)+.37,5.)).g,mask=(1.-smoothstep(.095,.33,grime))*smoothstep(.62,.3,broad+.16*(vnoise(puv*.7)-.5));
    base=mix(base,vec3(.245,.171,.112)*(.45+dirt),mask*(era==2?.69:.36)*(!site&&zone==1&&ng.y>.8?.42:1.));
    rough+=mask*.25;
   }
 }
 if(site&&kind==13.){
    float u=abs(ng.x)>.64?P.z:P.x;
    float seam=abs(fract(u*.254)-.5);
    float ripple=sin(u*21.);
    base*=.88+.12*smoothstep(.001,.011,seam)+.058*ripple/(1.+fwidth(u)*18.);
    base*=.94+.05*hash(floor(vec2(u*.254-.5,P.y*.121)));
  }
 if(site&&zone==0&&kind==12.&&P.y<-.07){
   // Canal lining: slab joints, run-off streaks, then algae and wet concrete above the water.
   float along=abs(ng.x)>abs(ng.z)?P.z:P.x,j=abs(fract(along/3.)-.5),grime=vnoise(vec2(along*1.7,P.y*.5))*.6+vnoise(vec2(along*6.,P.y*.8))*.4;
   base*=(.5+.36*grime)*(1.-.5*smoothstep(.485,.495,j)/(1.+fwidth(along)*9.));
   float tide=smoothstep(-.95,-1.35,P.y+.22*(grime-.5));
   base=mix(base,base*vec3(.3,.36,.24),tide);rough=mix(rough,.35,smoothstep(-1.35,-1.55,P.y));
 }
 if(site&&zone==2&&era==2&&!natural&&kind>=0.&&ng.y>.9&&P.y<.32&&kind!=38.)overgrown(P.xz,base,n,rough);
 if(site&&zone==0&&era==1&&kind>=0.&&kind<48.5&&ng.y>.8&&P.y<.4){
   float away=length(max(abs(P.xz-vec2(4.,-44.))-vec2(24.,9.),0.)),k=vnoise(P.xz*.21)*.6+vnoise(P.xz*.9)*.4,dust=smoothstep(1.,.15,away/34.+.75*(k-.35));
   base=mix(base,vec3(.47,.465,.45)*(.55+.6*vnoise(P.xz*6.)),dust*.86);rough=mix(rough,.95,dust);
 }
 if(!site&&kind==8.&&era==0&&ng.y>.9){
   // Terrazzo slabs of a building in use: marble chips, thin joints, faint traffic wear.
   vec2 g=P.xz/.4,e=abs(fract(g)-.5),w=fwidth(g);float chip=vnoise(P.xz*170.),big=vnoise(P.xz*105.+7.),near=1./(1.+max(w.x,w.y)*30.);
   float joint=smoothstep(.488-w.x,.495,max(e.x,e.y))/(1.+max(w.x,w.y)*18.),wear=vnoise(P.xz*.6)*.6+vnoise(P.xz*2.3)*.4;
   base=col.rgb*(.9+.07*hash(floor(g)))*(.95+.1*wear);base*=1.+near*(.2*smoothstep(.6,.8,chip)-.24*smoothstep(.62,.82,big));base*=1.-.3*joint;
   rough=.27+.14*wear+.3*joint;n=ng;
 }
 if(site&&zone==0&&era>0&&kind>=0.&&kind!=47.&&P.z>53.25&&P.z<103.71&&P.x>-124.&&P.x<626.&&P.y<31.5&&P.y>.5){
   // Dust, soot and run-off in the turbine hall. Thickest beside Unit 4, everywhere after decades.
   float hole=length(vec2(P.x-1.,(P.z-62.)*1.4)),near=smoothstep(95.,14.,hole),up=smoothstep(.45,.9,ng.y),old=era==2?1.:0.;
   vec2 w=vec2(P.x+P.z,P.y);float broad=vnoise(P.xz*.23)*.5+vnoise(P.xz*.9)*.3+vnoise(P.xz*3.7)*.2,run=vnoise(vec2(w.x*1.3,w.y*.13))*.6+vnoise(vec2(w.x*5.1,w.y*.4))*.4;
   float grit=dot(texture(albedo,vec3(P.xz*.47,5.)).rgb,vec3(.33))*1.1+dot(texture(albedo,vec3(P.zx*1.31+.3,5.)).rgb,vec3(.33))*.8;broad+=.35*(grit-.6);
   vec3 lay=vec3(.27,.25,.215)*(.3+1.05*grit);
   base=mix(base,vec3(dot(base,vec3(.33))),old*.38);
   float film=up*sat(mix(.18,.5,old)+.75*near)*smoothstep(.62-.4*max(near,old*.75),.86-.25*near,broad+.12);
   base=mix(base,lay,film*.93);
   float streak=(1.-up)*max(old*.8,near*.8)*smoothstep(.36,.74,run);base*=mix(1.,.36,streak);
   base*=1.-.6*near*smoothstep(12.,30.,P.y)*(era==1?1.:.6);
   rough=mix(rough,.93,max(film,streak*.7));metal*=1.-.8*max(film,streak);
 }
 if(!site&&zone==0&&era>0&&kind>=0.&&kind<48.5&&P.y>-1.){
   // Soot on everything around the shaft, settled dust on whatever faces up.
   vec2 w=vec2(P.x+P.z,P.y);float k=vnoise(w*.35)*.6+vnoise(w*vec2(1.9,.8))*.4,close=smoothstep(36.,7.,length(P.xz-vec2(0.,1.)));
   float soot=close*smoothstep(.12,.62,k+.22*smoothstep(4.,20.,P.y));
   base=mix(base,vec3(dot(base,vec3(.33))),.45*close);base*=mix(1.,.17,soot*(era==1?.92:.72));
   float lies=smoothstep(.5,.9,ng.y)*(.45+.55*vnoise(P.xz*1.7));base=mix(base,vec3(.35,.315,.265)*(.6+.7*vnoise(P.xz*7.)),lies*(era==1?.45:.85));
   rough=mix(rough,.9,max(soot,lies)*.8);metal*=1.-.8*max(soot,lies);
 }
 if(era==2&&zone==3&&ng.y<-.93&&kind==7.){
   // Whitewash on concrete slabs. It curls off in scales, and water has left brown rings.
   vec2 q=P.xz,slab=q/vec2(6.,1.5),e=abs(fract(slab)-.5),w=fwidth(slab);
   vec3 a=texture(albedo,vec3(q*.21,7.)).rgb,b=texture(albedo,vec3(q.yx*.83+.4,5.)).rgb;
   float k=vnoise(q*.55+9.)*.5+vnoise(q*1.9)*.27+vnoise(q*6.3)*.15+vnoise(q*21.)*.08,px=fwidth(k);
   float bare=smoothstep(.535-px,.55+px,k),lip=smoothstep(.505,.54,k)*(1.-bare);
   float joint=max(smoothstep(.496-w.x,.4985,e.x),smoothstep(.484-w.y,.494,e.y))/(1.+max(w.x,w.y)*22.);
   float r=vnoise(q*.31+31.)*.52+vnoise(q*1.1)*.26+vnoise(q*4.7)*.14+vnoise(q*17.)*.08,wet=smoothstep(.56,.7,r),ring=(smoothstep(.012,.0,abs(r-.585))*.4+smoothstep(.03,.0,abs(r-.62))*.25)*(.4+.6*vnoise(q*2.3+5.))+wet*.4;
   vec3 wash=vec3(.52,.5,.44)*(.72+.6*a.g)*(1.-.3*lip),raw=vec3(.29,.275,.245)*(.5+1.2*b.g);
   base=mix(wash,raw,bare);base=mix(base,base*vec3(.62,.45,.28),ring);base*=1.-.55*joint;
   rough=.93;metal=0.;n=normalize(ng+vec3(b.r-.45,0.,b.g-.45)*.35);
 }
 if(era==2&&zone==3&&ng.y>.93&&P.y<.06&&kind>=0.&&kind!=15.&&kind!=25.&&kind!=6.&&kind!=19.&&(P.y>-.15||basin.w>.5&&P.y>basin.y-4.6)){
   // Fallen plaster, dust and paper pulp trodden into an uneven crust, thickest away from the paths.
   vec2 q=P.xz;float heap=vnoise(q*.29+2.)*.62+vnoise(q*1.27)*.26+vnoise(q*4.3)*.12;heap=.5+(heap-.5)*1.35;
   vec3 a=texture(albedo,vec3(q*.47,5.)).rgb,b=texture(albedo,vec3(q.yx*1.31+.3,5.)).rgb;float grit=dot(a,vec3(.33))*1.15+dot(b,vec3(.33))*.75;
   float need=kind==52.||kind==31.?.66:.56,cover=smoothstep(need-.05,need+.13,heap+.4*(grit-.6));
   base=mix(base,mix(vec3(.335,.305,.26),vec3(.46,.44,.39),smoothstep(.55,.8,heap))*(.2+1.15*grit),cover*.9);
   vec2 m=(microNormal(vec3(q*.47,5.)).xy+microNormal(vec3(q.yx*1.31+.3,5.)).yx)-1.;n=normalize(mix(n,normalize(ng+vec3(m.x,0.,m.y)*1.1),cover));rough=mix(rough,.95,cover);metal*=1.-cover;
 }
 // Round highlights at small architectural edges in the near field.
 if((zone==3||site)&&kind>=0.&&kind<48.5&&kind!=38.&&distance(P,eye)<18.&&abs(ng.y)<.99){
   vec2 reach=edgeDistance.zw-abs(edgeDistance.xy);
   vec2 aa=fwidth(edgeDistance.xy);
   vec2 lip=1.-smoothstep(vec2(0.),.008+min(aa,vec2(.002)),reach);
   vec2 bevel=sign(edgeDistance.xy)*lip/(1.+aa*107.);
   n=normalize(n+.55*(T*bevel.x+cross(ng,T)*bevel.y));
   rough+=.046*length(bevel);
 }
 // Working plant: trolleys and boots darken the floors, shoulders and carts scrape the paint at knee height.
 if(!site&&zone==1&&era!=2&&kind<48.5&&moved==0.){
  if(ng.y>.9){float lane=smoothstep(.42,.72,vnoise(P.xz*.37)*.65+vnoise(P.xz*1.9)*.35),bend=vnoise(P.xz*.8)*1.4,a1=bend*3.+floor(vnoise(P.xz*.45)*5.);vec2 s1=mat2(cos(a1),sin(a1),-sin(a1),cos(a1))*P.xz;float mark=smoothstep(.78,.9,vnoise(s1*vec2(2.6,46.)+bend*2.))*smoothstep(.5,.75,vnoise(P.xz*1.3+7.));base*=1.-.2*lane-.2*mark*smoothstep(16.,5.,distance(P,eye));rough+=.12*lane;}
  else if(abs(ng.y)<.2){float u=dot(P.xz,vec2(ng.z,-ng.x)),low=smoothstep(1.15,.75,P.y)*smoothstep(.12,.3,P.y),mark=smoothstep(.71,.80,vnoise(vec2(u*1.1,P.y*38.+vnoise(vec2(u*.6,1.))*9.)))*low*smoothstep(16.,5.,distance(P,eye));base=mix(base,base*.5+vec3(.03),.26*mark);base*=1.-.22*smoothstep(.3,0.,P.y)*vnoise(vec2(u*1.7,P.y*4.));}
 }
 rough=clamp(rough,.1,.97);
 // Detail finer than a pixel turns into roughness, or highlights would sparkle.
 vec3 nx=dFdx(n),ny=dFdy(n);
 rough=sqrt(sqrt(min(1.,sq(sq(rough))+min(.5*(dot(nx,nx)+dot(ny,ny)),.2))));alpha=rough*rough;
 base=pow(max(base,vec3(.001)),vec3(2.2));
 nv=max(.001,dot(n,v));r=reflect(-v,n);
 f0=mix(vec3(.04),base,metal);
 float sunPart=0.;
 bool wing=!site&&P.z>=29.18&&P.z<46.27&&P.x> -21.07&&P.x<21.28&&P.y>=-25.79&&P.y< -14.35;
 bool pump=wing&&P.x< -3.2;
 bool hall=zone==0&&!site&&P.z<22.17&&P.y>=-.39;
 if(hall&&era==2&&kind!=50.&&mat.z<.5){
   // Soot of the fire and thirty years of dust lie on everything that still stands.
   vec2 w=abs(ng.y)>.6?P.xz:vec2(P.x+P.z,P.y);
   float soot=vnoise(w*vec2(.23,.12))*.6+vnoise(w*vec2(1.1,.27)+5.)*.4,grit=texture(albedo,vec3(w*.31,5.)).g;
   base*=mix(.75,.2,smoothstep(.3,.7,soot+.012*P.y));
   base=mix(base,vec3(.052,.033,.023)*(.3+1.5*grit),ng.y>.5?.85:.42*smoothstep(.45,.75,vnoise(w*vec2(1.7,.19)+11.)));
   rough=mix(rough,.9,.7);metal*=.4;
 }
 if(hall&&era==2&&kind==50.){
   // Grey concrete dust settled on the wreckage; only the undersides still show bare rust.
   float drift=vnoise(P.xz*.9+P.y)*.6+vnoise(P.xz*4.7)*.4;
   base=mix(base,vec3(lumi(base))*vec3(1.12,1.,.88),.45);
   base=mix(base,vec3(.078,.07,.059)*(.35+1.1*drift),smoothstep(.25,.8,ng.y+.35*(drift-.5))*.8);rough=mix(rough,.95,.5);metal*=.5;
 }
 bool control=wing&&P.x>3.2;
 bool rooms=!site&&!wing&&!hall;
 bool outside=site;
 vec3 incoming=vec3(0.),ambient,env;
 float y=P.y;
 float wallDist=min(12.-abs(P.x),min(22.-P.z,58.+P.z));
 float occlusion=.54+.46*smoothstep(-.22,2.3,min(wallDist,y));
 vec3 cold=vec3(.687,.899,1.06),warm=vec3(1.,.54,.21);
 if(site){
   float dist=distance(P,eye);
   float outsideShadow=1.;
   if(!hallView&&dist<226.)outsideShadow=mix(shadow(2,P+ng*.117,true),1.,smoothstep(165.,226.,dist));
   if(!hallView&&dist<54.)outsideShadow=mix(shadow(1,P+ng*.044,true),outsideShadow,smoothstep(41.,54.,dist));
   float night=1.-airState.w;
   env=rough<.2&&!reflected?mix(sky(r),textureLod(skyProbe,r,rough*3.).rgb,rough*5.):textureLod(skyProbe,r,rough*3.).rgb;
   env=min(env,vec3(6.));
   ambient=skyLight(n)*mix(1.4,.55,airState.w);
   // The town at night: a clear sky with a moon keeps lawns and walls readable.
   if(zone==2)ambient+=night*vec3(.021,.029,.043)*(.6+.4*n.y);
   // Moving bodies are not in the shadow maps. Each is an upright capsule: x, z, radius, height.
   if(zone==2&&dist<70.&&day){
    vec3 s=sunDir();float flat_=length(s.xz);vec2 way=s.xz/flat_;float shade=1.,near_=1.;
    for(int i=0;i<walkers;i++){vec4 w=walker[i];vec2 to=w.xy-P.xz;float reach_=dot(to,to);if(reach_>400.)continue;
     float along=dot(to,way),side=abs(to.x*way.y-to.y*way.x),top=P.y+along*s.y/flat_-abs(w.z)*.3;
     if(kind!=55.&&moved==0.){float soft=.03+.028*max(along,0.);shade*=1.-smoothstep(w.z+soft,w.z-soft,side)*smoothstep(-w.z*.6,w.z*.5,along)*smoothstep(w.w+soft,w.w-soft,top);
      near_*=1.-.55*exp(-reach_/(w.z*w.z*1.6))*exp(-max(P.y,0.)*3.);}
    }
    outsideShadow*=shade;ambient*=near_;
   }
   incoming+=direct(sunDir(),mix(vec3(.127,.18,.28)*(era==1?.55:1.),veil(vec3(2.42,1.76,1.17))*solarTint(),airState.w*airState.w)*outsideShadow*clearSun());sunPart=lumi(incoming);
   // Street lamps around the visitor.
   if(zone==2&&!day)for(int i=0;i<walkers;i++)incoming+=local(walker[i].xyz,vec3(1.,.74,.44)*walker[i].w,26.);
   if(kind==38.){
     env*=.034;
     ambient+=vec3(day?.19:.015);
     incoming+=base*(day?.22:.021)*(.69+.31*outsideShadow);
   }
   if(zone==0&&P.z>53.25&&P.z<103.71&&P.x> -124.&&P.x<626.&&y<32.32){
      ambient=(day?vec3(.3,.325,.33):vec3(.092,.118,.126))*(.62+.38*smoothstep(-.8,.9,n.y+.5*n.z));
      if(era==2)ambient*=.6;env=ambient*1.82;incoming=vec3(0.);
      float fromWindow=1.,fromLamps=1.;
      if(hallView){
       penumbra=9.;if(dist<42.)fromWindow=mix(shadow(1,P+ng*.1,true),1.,smoothstep(26.,42.,dist));
       penumbra=7.;if(dist<100.)fromLamps=mix(shadow(2,P+ng*.12,true),1.,smoothstep(70.,100.,dist));
       fromLamps=mix(.3,1.,fromLamps);
      }
      // Reflector lamps throw their light down. After the accident two of three rows are dead.
      if(era!=2){vec3 at=vec3(grid(P.x,era==1?36.:12.,-118.),29.13,P.z<78.5?66.5:90.5);incoming+=local(at,mix(cold,warm,.3)*(era==1?30.:46.)*fromLamps*smoothstep(-.02,.3,(at.y-1.3-P.y)/distance(at,P)),31.);}
      if(era==1){
        ambient*=day?.8:.6;env*=.6;
        vec3 l=vec3(1.,17.5,63.)-P;incoming+=direct(normalize(l),vec3(380.,104.,28.)*fire()/(dot(l,l)*(1.+dot(l,l)*.0042)+30.));
        ambient+=vec3(.1,.03,.01)*fire()*sq(sat(1.-length(l)/60.));
        // Small fires where burning roof felt came down, and spilled turbine oil.
        incoming+=local(vec3(20.5,13.4,89.5),vec3(27.,7.6,1.7)*fire(),19.)+local(vec3(47.5,13.4,72.),vec3(24.,6.6,1.5)*fire(),17.)+local(vec3(-21.,13.4,86.),vec3(27.,7.6,1.7)*fire(),19.);
      }
      // The long window band lights the hall from the south, falling off with distance.
      if(day){vec3 w=vec3(0.,14.6-P.y,max(.4,103.6-P.z));float away=length(w);incoming+=direct(normalize(w+vec3(-.25*away,0.,0.)),vec3(5.6,5.8,5.8)*(era==2?1.15:1.)*mix(era==2?.1:.22,1.,fromWindow)*min(1.,3.6/away)*w.z/away);}
   }else if(zone==2){
      incoming+=direct(normalize(vec3(.3,.26,1.)),vec3(.147,.105,.064)*airState.w*clearSun());
      ambient+=vec3(.036,.042,.065)*night;
   }else if(!day){
      float z=abs(P.z+99.)<abs(P.z-131.)?-99.:P.z>391.?479.:P.z>218.?298.:131.;
      if(P.x<894.&&P.x> -205.)incoming+=local(vec3(grid(P.x,36.,0.),11.,z),warm*27.,28.);
      if(abs(P.z+36.)<35.&&(era!=1||P.x>62.))incoming+=local(vec3(grid(P.x,24.,3.),8.,-41.),warm*11.,22.);
      if(era==1&&P.z<-20.&&P.z>-125.&&abs(P.x+8.)<85.){
       // Two floodlights on tripods, brought by the brigades, are aimed at the heap. Same places as in ruin.js.
       for(int i=0;i<2;i++){
        vec3 stand=i==0?vec3(-41.,4.6,-82.):vec3(33.,4.6,-79.),aim=normalize(vec3(i==0?-2.:6.,5.,-34.)-stand),q=P-stand;float cone=dot(normalize(q+1e-4),aim);
        incoming+=direct(normalize(-q),vec3(1.,.86,.68)*400.*(smoothstep(.72,.97,cone)+.05*smoothstep(-.2,.7,cone))/(dot(q,q)+240.));
       }
       ambient+=vec3(.02,.021,.026);
       // Fire engines: rotating beacons sweep the walls, headlamps rake across the grass. Same positions as in site.js.
       for(int i=0;i<3;i++){
        vec3 stand=i==0?vec3(-34.,-66.,.22):i==1?vec3(-6.,-69.,3.0216):vec3(21.,-64.,.4);
        vec2 ahead=vec2(-cos(stand.z),sin(stand.z));
        vec3 beacon=vec3(stand.x,2.75,stand.y)+vec3(ahead.x,0.,ahead.y)*1.05;vec2 way=normalize(P.xz-beacon.xz+1e-3);
        float turn=time*(6.6+.7*float(i))+float(i)*2.1,beam=pow(max(0.,dot(way,vec2(cos(turn),sin(turn)))),14.)+pow(max(0.,-dot(way,vec2(cos(turn+.6),sin(turn+.6)))),14.);
        incoming+=local(beacon,vec3(.6,1.9,9.)*(.12+1.6*beam),46.);
        vec3 front_=vec3(stand.x,1.1,stand.y)+vec3(ahead.x,0.,ahead.y)*3.2;vec3 q=P-front_;float along=dot(normalize(q+1e-4),normalize(vec3(ahead.x,-.07,ahead.y)));
        incoming+=local(front_,vec3(30.,22.,13.)*smoothstep(.82,.985,along),34.);
       }
      }
      if(era==1){
       // The fire burns below the rim. Outside, only what looks over the walls is lit by it.
       vec3 l=vec3(8.,35.,-3.)-P;float seen=1.;
       if(P.x< -29.||P.x>51.||P.z< -36.||P.z>36.){
        vec3 inv=1./(l+vec3(1e-4)),a=(vec3(-29.,0.,-36.)-P)*inv,b=(vec3(51.,0.,36.)-P)*inv;vec3 m=min(a,b);float t=max(m.x,m.z);vec3 at=P+l*t;
        float rim=m.z>m.x?(P.z<0.?mix(43.,17.,smoothstep(-13.,-8.,at.x)*smoothstep(31.,26.,at.x)):40.):P.x<0.?46.:71.;
        seen=smoothstep(rim-1.,rim+7.,at.y);
       }
       // Floors and partitions of the open wings cut the light into rooms.
       if(P.y<49.&&abs(P.z)<36.&&P.x> -29.&&P.x<51.&&(P.x< -11.5||P.x>29.9)){float side=P.x<0.?-11.:29.5,t=(side-P.x)/l.x;vec3 at=P+l*t;
        seen*=mix(1.,.05,smoothstep(.0,.5,abs(floor(at.y/6.)-floor((P.y+.1)/6.))));float w=P.x<0.?step(-28.,at.z)+step(-19.,at.z)+step(-9.,at.z)-step(-28.,P.z)-step(-19.,P.z)-step(-9.,P.z):step(-35.,at.z)+step(-28.,at.z)+step(-20.,at.z)-step(-35.,P.z)-step(-28.,P.z)-step(-20.,P.z);seen*=mix(1.,.07,min(1.,abs(w)));}
       incoming+=direct(normalize(l),vec3(1900.,330.,48.)*fire()*seen/(dot(l,l)*(1.+dot(l,l)*.00045)+60.));
       // The underside of the smoke glows and lights roofs and ground softly.
       vec3 s=vec3(14.,82.,-3.)-P;incoming+=base*vec3(330.,72.,17.)*fire()*(.35+.65*sat(dot(n,normalize(s))))/(dot(s,s)+1500.);
      }
   }
   if(kind<=-29.&&kind>=-32.){
     float through=pow(sat(dot(-v,sunDir())),3.);
     ambient*=.7+.51*uv.y;
     incoming+=airState.w*clearSun()*base*vec3(1.13,.93,.61)*(.07+outsideShadow*(.22+.76*through));
     env*=.076;
   }
   if(natural){env*=.5;ambient*=mix(1.12,.62,crownAt(P.xz).x);}
   if(kind==14.&&day)env*=.46+.15*outsideShadow;
   if(kind==27.&&zone==2&&P.z< -144.&&P.z> -310.&&P.x> -90.&&P.x<35.){
     env*=.5;
     if(P.y<.215)ambient+=vec3(day?.212:.021);
   }
 }else if(zone==3){
   vec3 l=localLamp-P;
   float fall=sat(1.-max(0.,length(l)-2.)/8.);
   float alive=era==2?0.:1.;
   float contact=.61+.39*smoothstep(.0,.51,abs(P.y));
   float d=distance(eye,P);
   float beam=mix(shadow(1,P+ng*.036,true),shadow(2,P+ng*.11,true),smoothstep(38.,53.,d));
   vec3 glow=vec3(1.,.748,.474);
   ambient=mix(vec3(.026,.044,.075),vec3(.175,.228,.284),airState.w)*(.81+.38*n.y);
   ambient+=glow*(.058+.059*fall)*alive;
   ambient*=contact*(.75+lightMix.x*.36);
   env=ambient*1.35;
   if(airState.w>.001){
    incoming+=direct(sunDir(),vec3(3.95,2.95,1.85)*beam*optics.z*clearSun()*solarTint()*airState.w);sunPart=lumi(incoming);
    incoming+=direct(normalize(vec3(-.13,.89,.56)),vec3(.075,.106,.136)*airState.w);
    ambient+=glow*.096*beam*airState.w;
   }
   if(alive>.5){
     // Fabric shades and globes glow sideways, the open underside throws the hard shadow.
     float steep=normalize(l).y,side=.4*smoothstep(-.95,-.1,steep)*(1.-.6*smoothstep(.5,.9,steep));penumbra=10.;float vis=l.y>0.?mix(side,1.,shadow(4,P+ng*.026,true)*smoothstep(.5,.93,steep)):side;penumbra=1.;
     incoming+=local(localLamp,glow*mix(4.2,2.38,airState.w)*(.129+.871*vis),10.);
   }
   // A narrow pool of light independent of the nearest room fixture.
   if(surgical.w>.5&&P.y<surgical.y-.12){
     vec3 delta=surgical.xyz-P;
     float cone=1.-smoothstep(.15,.84,length(delta.xz)/delta.y);
     if(cone>0.)incoming+=local(surgical.xyz,vec3(5.6,6.2,6.9)*cone,2.92);
   }
   if(lightbox.w>.5&&P.x<lightbox.x+.21&&distance(P,lightbox.xyz)<1.45){
     float offset=lightbox.w==3.?0.:(lightbox.w==1.?-.223:.223);
     incoming+=local(lightbox.xyz+vec3(-.19,0.,offset),vec3(.28,.48,.58)*(lightbox.w==3.?1.:.55),1.28);
   }
   if(tvSet.w>.5)incoming+=local(tvSet.xyz+vec3(0.,.05,0.),vec3(.24,.41,.58),2.42);
   if(stage.w<0.&&P.x< -1.05&&P.z>1.86&&P.z<29.46){
     vec3 q=P-stage.xyz;
     float spill=1.-smoothstep(1.,22.,abs(q.x));
     ambient+=vec3(.134,.071,.044)*spill*(.55-.35*n.y)*alive;
     if(alive>.5){
       vec3 source=stage.xyz+vec3(4.33,9.78,clamp(grid(q.z,4.52,0.),-7.,7.));
       float light=smoothstep(.73,.974,dot(normalize(P-source),normalize(vec3(-.83,-1.,0.))));
       // Rehearsal, cool wash and a narrow centre special share the same two light evaluations.
       vec3 key=vec3(36.,16.,6.),foot=vec3(2.62,1.29,.66);
       if(stage.w< -10.5){
         source.z=stage.z;
         light=smoothstep(.934,.991,dot(normalize(P-source),normalize(vec3(-.73,-1.,0.))));
         key=vec3(64.,53.,38.);
         foot*=.12;
       }else if(stage.w< -9.5){
         key=vec3(4.,21.,68.);
         foot=vec3(.23,1.19,4.12);
       }
       incoming+=local(source,key*light,18.);
       incoming+=local(stage.xyz+vec3(.18,1.03,clamp(grid(q.z,1.67,0.),-8.,8.)),foot,5.42);
     }
   }
   if(stage.w>0.&&alive>.5){
     vec3 q=P-stage.xyz;
     if(abs(q.x)<stage.w*1.26&&q.z> -2.3&&q.z<12.&&q.y<8.7){
       vec3 source=stage.xyz+vec3(sign(q.x)*stage.w*.32,7.5,3.1);
       float cone=smoothstep(.64,.93,dot(normalize(P-source),normalize(vec3(0.,-3.9,-4.85))));
       incoming+=local(source,vec3(18.,10.,4.3)*cone,13.);
       vec3 footlight=stage.xyz+vec3(clamp(grid(q.x,2.5,0.),-stage.w*.8,stage.w*.8),1.04,-.135);
       incoming+=local(footlight,vec3(2.1,.88,.33)*smoothstep(.74,1.,q.y),5.9);
     }
   }
   if(kind==15.)env=sky(normalize(r+vec3(0.,.12,0.)))*1.88;
   // Empty frames let the sky in from all sides, pale rubble throws it on to the ceilings.
   if(era==2)ambient+=vec3(.27,.28,.28)*airState.w*(.8-.25*n.y)*contact;
   if(airState.w>.001&&distance(P,eye)<35.){
     // Indirect skylight through the nearest window in the current room.
     vec3 toWindow=dayWindow.xyz-P;
     float falloff=sat(1.-length(toWindow)/max(dayWindow.w,.02));
     if(falloff>0.&&dayWindow.w>.5){
       float facing=.42+.58*sat(dot(n,normalize(toWindow)));
       ambient+=vec3(.295,.37,.465)*facing*falloff*falloff*lightMix.x*airState.w;
       // A broad upward bounce from the patch of floor beside the window.
       ambient+=vec3(.174,.125,.079)*falloff*(.54-.46*n.y)*lightMix.x*airState.w;
     }
   }
   if(basin.w>.5&&day){
     float bounce=sat(1.-abs(P.z-basin.z+9.85)*.039);
     ambient+=vec3(.139,.152,.164)*(.36+sat(n.y))*bounce*lightMix.x;
     if(P.y<basin.y)ambient*=.91+.09*sat(P.y-basin.y+1.);
   }
   if(era==2&&kind>=0.&&abs(ng.y)<.64){
     vec2 wall=vec2(P.x+P.z,P.y);
     float wallPatch=texture(albedo,vec3(wall*.22,7.)).r;
     float detail=texture(albedo,vec3(wall*.4,4.)).g;
     float grime=smoothstep(.667,.84,wallPatch+detail*.38+.17*(1.-smoothstep(0.,.72,abs(P.y))));
     if(kind==7.||kind==3.){
       float streak=texture(albedo,vec3(wall*vec2(.36,.053),5.)).r;
       float runoff=smoothstep(.58,.81,.42*streak+.62*wallPatch+.35*detail);
       vec3 deposit=mix(vec3(.21,.13,.074),vec3(.099,.132,.091),detail);
       base=mix(base,deposit*base,.66*runoff);
     }
     ambient*=1.-.53*grime;
     incoming*=1.-.37*grime;
   }
   if(kind==38.){env*=.034;ambient+=vec3(day?.18:.015);}
   if(kind<=-29.&&kind>=-32.)incoming+=base*(day?.26:.04);
 }else if(zone==1){
   vec3 lamp=localLamp-P;
   vec3 tint=era==1?vec3(1.,.20,.052):era==2?vec3(.64,.85,1.):vec3(1.,.894,.703);
   float lit=era==1?.44:era==2?.4:1.;
   ambient=vec3(.16,.22,.26)*(.78+.28*n.y)*(.5+.5*smoothstep(.01,.88,y))*lit;
   ambient+=tint*.079*lit*lightMix.x;
   env=ambient*1.93;
   if(lamp.y>.04){
     float vis=shadow(4,P+ng*.034,true);
     incoming+=era==2?local(localLamp,vec3(1.,.76,.47)*7.5*(.14+.86*vis),15.):local(localLamp,tint*4.8*lit*(.14+.86*vis),11.);
   }
   vec3 overhead=vec3(grid(P.x,5.,.5),localLamp.y,grid(P.z,5.,.5));
   incoming+=local(overhead,tint*2.2*lit*(era==2?.22:1.),10.);
   if(era==2&&ng.y>.8)rough=mix(.154,.61,smoothstep(.3,.77,texture(albedo,vec3(P.xz*.214,0.)).r));
 }else if(hall){
   float pit=length(P.xz-vec2(0.,1.));
   float skyward=.64+.39*n.y;
   ambient=vec3(.133,.194,.208)*skyward*occlusion;
   ambient+=vec3(.055,.042,.027)*sat(-n.y+.18);
   env=mix(vec3(.062,.073,.062),vec3(.265,.34,.37),r.y*.5+.5);
   if(era==0){
     vec3 l=vec3(-3.9,19.85,5.)-P;
     float a=spot(l,vec3(-.22,1.,.22),.785,.97);
     if(a>0.)incoming+=direct(normalize(l),cold*(a*960./(55.+dot(l,l))*shadow(0,P+ng*.025,true)));
     l=vec3(10.3,18.8,-11.7)-P;
     a=spot(l,vec3(.79,1.,-.62),.58,.955);
     if(a>0.)incoming+=direct(normalize(l),vec3(1.,.724,.428)*a*1110./(55.+dot(l,l))*shadow(1,P+ng*.029,true));
     float wx=clamp(grid(P.x,5.66,0.),-11.32,11.32),wz=clamp(grid(P.z,5.71,-.85),-52.4,16.25);
     float wy=y<8.86?5.43:y>15.36?18.3:12.14;
     float sx=P.x<0.?-1.:1.;
     incoming+=local(vec3(10.69*sx,wy,wz),wy<6.?vec3(1.85,1.83,1.49):cold*1.95,8.5);
     incoming+=local(vec3(wx,wy,P.z<-1.?-56.58:20.5),wy<6.?warm*2.5:cold*1.97,9.);
     vec3 high=vec3(clamp(grid(P.x,7.,2.),-12.,9.),28.02,clamp(grid(P.z,8.,-20.),-52.,20.));
     incoming+=local(high,cold*4.2,12.);
     incoming+=local(vec3(0.,12.1,clamp(grid(P.z,11.,-23.),-56.,-23.)),cold*10.,19.);
     incoming+=local(vec3(10.6*sx,26.,wz),cold*2.5,9.);
     incoming+=local(vec3(-5.5,6.23,-3.44),warm*3.1,6.5);
     incoming+=local(vec3(clamp(grid(P.x,6.,0.),-12.,12.),5.6,13.37),cold*1.97,6.9);
     float under=1.-smoothstep(1.7,5.,length(P.xz-vec2(-5.5,-5.4)));
     ambient*=1.-.62*under*sat(1.-y*.2);
     ambient*=1.-.51*smoothstep(11.5,14.7,P.z)*sat((7.-y)*.56);
     env+=vec3(.32,.35,.35)*pow(sat(r.y),5.);
     ambient*=vec3(.28,.30,.36);
     env*=.38;
     incoming*=vec3(.176,.161,.163);
     float beam=windowLight(P,.047)*shadow(2,P+ng*.028,true);
     vec3 dusk=vec3(1.,.592,.252);
     vec3 shaftLight=direct(normalize(westRay),dusk*(8.71*optics.z*beam));incoming+=shaftLight;sunPart=lumi(shaftLight);
     float bounce=sat(1.-abs(P.x-2.68)*.099)*sat(1.-abs(y)*.063);
     ambient+=vec3(.081,.042,.017)*bounce*lightMix.x*optics.z;
     env+=dusk*pow(sat(dot(r,normalize(westRay))),15.)*beam*1.47*optics.z;
   }else if(era==1){
     ambient*=.33;env*=.17;
     incoming+=local(vec3(1.8,3.06,3.4),vec3(38.,5.3,.54)*fire(),21.);
     incoming+=local(vec3(-5.,1.68,-3.7),vec3(17.,2.4,.4)*fire(),11.);
     incoming+=local(vec3(3.,9.,2.),vec3(9.,1.5,.2)*fire(),26.)*(.4+.6*occlusion);
     incoming+=local(vec3(0.,14.,-2.),vec3(.87,1.47,2.98),26.);
     env+=vec3(2.,.33,.06)*sat(1.-pit*.061);
   }else{
     // Two floodlights of the survey teams, one warm, one cold. The rest of the hall stays dark.
     ambient*=vec3(.2,.17,.145);
     vec3 l=vec3(-3.9,19.85,5.)-P;float a=spot(l,vec3(-.22,1.,.22),.6,.95);
     if(a>0.)incoming+=direct(normalize(l),vec3(1.,.8,.55)*(a*760./(55.+dot(l,l))*shadow(0,P+ng*.025,true)));
     l=vec3(10.3,18.8,-11.7)-P;a=spot(l,vec3(.79,1.,-.62),.46,.95);
     if(a>0.)incoming+=direct(normalize(l),vec3(.8,.92,1.)*(a*420./(55.+dot(l,l))*shadow(1,P+ng*.029,true)));
     // Light thrown back by the rust-red heap.
     ambient+=vec3(.05,.027,.015)*sat(1.-pit*.045)*(.7-.3*n.y)*occlusion;
     env*=.2;
   }
 }else if(rooms){
   float floorH=clamp(floor((P.y+35.58)/5.)*5.,-5.,35.);
   float baseY=floorH-35.5+(floorH>34.?.5:0.);
   float localY=P.y-baseY;
   bool shaft=P.z>22.77&&P.z<29.21&&P.x<2.95&&P.x> -10.5;
   bool goldWay=P.z>=46.2&&floorH>=10.&&floorH<=15.;
   bool entry=floorH==0.;
   vec3 at=vec3(0.,baseY+3.65,0.);
   vec3 power=cold*3.49;
   vec3 indirect=vec3(.147,.204,.208);
   vec3 secondary=vec3(0.);
   float radius=7.8;
   if(P.x>777.&&P.z>49.97&&P.z<73.){
     float z=clamp(grid(P.z,3.6,52.),52.,66.4);
     at=vec3(780.,-25.5+2.87-(z-52.)*.55,z);
     power=vec3(3.47,3.13,2.79);
     indirect=vec3(.192,.187,.167);
   }else if(P.x>90.&&P.z>30.&&P.z<46.4&&floorH==10.){
     float x=P.x<214.?104.:P.x<411.?328.:498.;
     at=vec3(clamp(grid(P.x,4.,x),x-4.,x+4.),-21.33,grid(P.z,4.,32.5));
     power=vec3(3.52,3.67,3.55);
     indirect=vec3(.237,.248,.231);
   }else if(shaft){
     float land=clamp(floor((P.y+35.5-1.7)/5.+.5)*5.-35.5,-40.5,-.5);
     if(land> -1.)land=0.;
     float alt=clamp(floor((P.y+35.5-4.2)/5.+.5)*5.-33.,-38.,-2.75);
     vec3 a=vec3(0.,land+3.94,26.),b=vec3(-8.85,alt+3.82,26.);
     at=P.x> -4.?a:b;
     power=P.x> -4.?cold*3.75:vec3(4.3,2.97,1.42);
     if(era==0)secondary=local(P.x> -4.?b:a,cold*2.4,10.);
     indirect*=.76+.22*smoothstep(.0,1.6,localY);
   }else if(goldWay){
     at=vec3(grid(P.x,4.,0.),-21.94,48.93);
     power=vec3(3.74,3.21,2.56);
     indirect=vec3(.249,.192,.118);
     if(era==0)secondary=local(at+vec3(P.x>at.x?4.:-4.,0.,0.),power,7.9);
   }else if(entry){
     at=P.z<29.?vec3(124.,-31.77,grid(P.z,4.,-34.)):vec3(grid(P.x,4.,-.1),-31.77,32.);
   }else{
     bool north=floorH==15.||floorH==20.;
     float z=north?grid(P.z,4.,20.9):grid(P.z,4.,31.1);
     at=vec3(floorH<0.?0.:grid(P.x,4.95,0.),baseY+3.69,z);
     if(floorH<0.){
       power=vec3(1.63,2.53,2.79);
       indirect=vec3(.056,.081,.092);
       if(era==0)secondary=local(vec3(-2.35,baseY+2.2,grid(P.z,12.,33.)),warm*1.66,4.4);
     }
   }
   float pool=1.;
   if(era==1){power=vec3(4.35,.64,.145)*fire();indirect*=vec3(.45,.27,.17);}
   if(era==2){power=cold*1.42;indirect*=vec3(.33,.45,.57);if(P.x>84.){power*=2.25;indirect*=2.3;}}
   if(era!=0&&!shaft&&P.x<84.)pool=.12+.88*smoothstep(.12,.7,hash(floor(at.xz*.5)));
   if(era==0&&ng.y>.9){n=normalize(mix(n,ng,.8));rough=max(rough,.36);}
   ambient=indirect*(.82+.35*n.y)*(.65+.35*smoothstep(.03,1.14,localY));
   ambient+=vec3(.032,.031,.02)*max(-n.y,0.);
   env=ambient*1.65;
   incoming+=local(at,power*pool,radius)+secondary;
   if(!shaft&&floorH<0.&&localY<.2&&ng.y>.8&&P.x<20.){
      float wet=smoothstep(.32,.59,texture(albedo,vec3(P.xz*.26,0.)).r);
      rough=mix(rough,.145,wet);base*=1.-wet*.33;
      n=normalize(mix(n,vec3(.006*sin(P.x*75.),1.,.009*cos(P.z*48.)),wet));
   }
 }else if(pump){
   ambient=era==0?vec3(.132,.206,.214):vec3(.044,.068,.077);
   ambient*=.72+.46*n.y;env=ambient*1.61;
   if(era==0){
    incoming+=local(vec3(grid(P.x,2.87,-5.),-16.76,38.),cold*8.7,12.8);
    incoming+=local(vec3(grid(P.x,3.7,-5.),-19.5,P.z>38.?44.48:31.52),P.z>38.?warm*6.3:cold*5.2,8.5);
   }else if(era==1)incoming+=local(vec3(-11.,-19.46,44.11),vec3(14.,1.45,.121),14.);
   else incoming+=local(vec3(-17.,-17.9,33.5),cold*4.37,12.);
 }else{
   bool on=era==0;
   vec3 lamps=control?vec3(1.,.985,.86):vec3(.89,.623,.346);
   ambient=on?(control?vec3(.34,.35,.31):vec3(.25,.18,.108)):era==1?vec3(.06,.047,.038):vec3(.079,.109,.132);
   env=ambient*1.5;
   if(on){
    if(control){
     vec2 q=(P.xz-vec2(6.25,32.66))/3.34;
     for(int i=0;i<4;i++){
       vec2 c=floor(q)+vec2(i%2,i/2);
       if(c.x>=0.&&c.y>=0.&&c.x<5.&&c.y<4.)incoming+=local(vec3(6.25+c.x*3.34,-20.82,32.66+c.y*3.34),lamps*2.7,7.1);
     }
    }else{
     float z=grid(P.z,2.65,30.93);
     incoming+=local(vec3(0.,-21.61,z),lamps*2.88,6.8);
    }
   }else if(era==1)incoming+=local(vec3(control?5.:0.,-21.5,grid(P.z,6.,38.)),vec3(5.1,.29,.061),8.);
   else incoming+=local(vec3(0.,-22.5,46.3),cold*8.,11.);
   if(era==2&&control)incoming+=local(vec3(13.,-20.94,34.4),cold*2.61,7.9);
   ambient*=.61+.39*sat(y+25.5);
 }
 if(!site&&P.y<-.1){
   vec3 off=localLamp-P;
   if(off.y>.1&&dot(off,off)<115.){
     float edge=smoothstep(.41,.76,normalize(off).y)*(1.-smoothstep(7.,10.7,length(off)));
     float vis=shadow(4,P+ng*.031,true);
     incoming*=1.-.64*(1.-vis)*edge;
     ambient*=1.-.23*(1.-vis)*edge;
   }
 }
 if(torch){
   vec3 l=eye-P;float a=dot(-normalize(l),front);
   if(a>.855){
    float beam=smoothstep(.86,.933,a)*(.19+.81*smoothstep(.93,.997,a));
    beam*=1.+.095*sin(170.*a);
    incoming+=direct(normalize(l),vec3(1.,.963,.829)*beam*76./(1.83+dot(l,l))*shadow(3,P+ng*.015,true));
   }
 }
 vec2 split=envBRDF(rough,nv);vec3 spec=f0*split.x+split.y;energy=1.+lumi(f0)*(1./(split.x+split.y)-1.);spec*=energy;
 // Indoors the live probe supplies direction and colour. The lamps of each room set its level.
 bool enclosed=!site||(zone==0&&P.z>53.25&&P.z<103.71&&P.x>-124.&&P.x<626.&&y<32.32);
 if(kind>48.5&&kind<50.5){float open=kind==49.?uv.y:mat.w;open*=mix(1.,.45,sat(-ng.y));ambient*=open;env*=open*.6;
  if(site&&era==1){float d=length((P-vec3(8.,22.,-3.))*vec3(1.,.55,1.));float ember=smoothstep(12.,3.,d)*smoothstep(.58,.86,vnoise(P.xz*1.7+P.y)*.55+vnoise(P.xz*5.3)*.45);incoming+=vec3(34.,5.6,.5)*ember*fire()*(day?.5:1.);}}
 float level=1.,planar=0.;
 if(enclosed){
   vec3 irr=textureLod(roomProbe,n,4.).rgb,back=textureLod(roomProbe,-n,4.).rgb;
   float mean=lumi(irr+back)*.5+.003;level=clamp(lumi(ambient)/mean,.2,2.6);
   env=min(textureLod(roomProbe,r,rough*3.).rgb*level,vec3(8.));
   ambient*=mix(vec3(1.),irr/(lumi(irr)+.003),.5)*mix(1.,clamp(lumi(irr)/mean,.4,1.7),.7);
 }
 if(!site&&!reflected&&!probing&&planarMirror&&ng.y>.95&&abs(y-mirrorY)<.32&&rough<.79){
    vec2 u=gl_FragCoord.xy/screen+clamp(n.xz*.053,vec2(-.014),vec2(.014));
    vec3 reflectedLight=textureLod(mirror,u,clamp(rough*5.+.32,1.,4.6)).rgb;
    float amt=(1.-smoothstep(.51,.78,rough))*(1.-smoothstep(.23,.31,abs(y-mirrorY)));
    env=mix(env,reflectedLight,amt);planar=amt;
 }
 if(site||zone==3)ambient*=mix(vec3(1.),vec3(.83,.94,1.04),rainfall);
 vec3 indirect=base*ambient*(1.-metal)*(1.-lumi(spec))+env*spec;
 vec3 c=indirect+incoming+lampLit;
 float share=(lumi(indirect)+.0001)/(lumi(c)+.0001),shine=lumi(spec)*(1.-planar);
 float dry=1.;
 if(site&&airState.z>.01&&ng.y>.86&&P.y<.41&&kind>=0.&&!natural&&kind!=25.&&kind!=10.
    &&!(zone==0&&P.z>53.25&&P.z<103.71&&P.x> -124.&&P.x<626.)){
    float pools=texture(albedo,vec3(P.xz*.168,5.)).r;
    float fleck=texture(albedo,vec3(P.xz*.72,7.)).g;
    float wetness=smoothstep(.404,.628,pools+.17*fleck);
    float rings=texture(albedo,vec3(P.xz*1.93+time*.043,3.)).g;
    wetness*=mix(.84,.63+.36*rings,rainfall);
    dry=1.-airState.z*wetness;
    float grazing=pow(1.-sat(dot(v,ng)),4.);
    vec3 film=normalize(mix(n,ng,.8)),sheen=textureLod(skyProbe,reflect(-v,film),.3).rgb;
    float glance=(.03+.8*grazing)*wetness*airState.z;
    c=mix(c,c*.53,airState.z*wetness)+min(sheen,vec3(1.36))*glance;
    if(glance>shine){shine=glance;n=film;rough=mix(rough,.09,airState.z*wetness);}
 }
 if(abs(ng.y)<.3&&abs(P.y-mirrorY)<.84)c*=.57+.43*smoothstep(.0,.84,abs(P.y-mirrorY));
 if(site){
    if(kind==10.&&!natural){
     float wear=texture(albedo,vec3(P.xz*.0097,5.)).g;
     c*=.57+.62*wear;
     c=mix(c,vec3(.135,.094,.067)*(day?1.:.066),.5*smoothstep(.57,.85,wear));
    }
    if((kind==0.||kind==3.||(kind==13.&&!(zone==0&&era==2&&col.g>.74)))&&abs(n.y)<.65){
      float streak=texture(albedo,vec3(vec2(P.x+P.z,P.y*.32)*.075,7.)).r;
      c*=.50+.63*streak;
      c*=.71+.29*smoothstep(.1,2.8,P.y);
    }
 }
 if(kind==54.)c=mix(vec3(1.3,.11,.006),mix(vec3(4.2,1.1,.09),vec3(7.,4.2,1.3),sat(fire54*1.9-.55)),sat(fire54*3.))*(day?1.2:.8);
 else c+=base*mat.z*(kind==53.&&!day?.07:1.)*(site?day?.057:2.4:hall&&era==0?.39:1.)*(hall?1.:.45+.55*sat(dot(n,v)));
 // Project the second hand onto the dial face without rebuilding the hall.
 if(zone==3&&kind==3.&&paceDial.w>=0.&&abs(P.x-paceDial.x)<.002){
   vec2 radius=vec2(paceDial.z-P.z,P.y-paceDial.y);
   vec2 axis=vec2(sin(paceDial.w),cos(paceDial.w));
   float along=dot(radius,axis),across=abs(dot(radius,vec2(axis.y,-axis.x)));
   if(along>-.126&&along<.469)c=mix(c,vec3(.99,.043,.009),1.-smoothstep(.006,.012,across));
 }
 if(zone==3&&surgical.w==0.&&kind==12.&&all(lessThan(abs(P-surgical.xyz),vec3(.51,.025,.51))))c=base*.074;
 // Negatoscope films are separate from the illuminated backing. Dim only the
 // emissive glass and diagram ink in the unpowered half of the viewer.
 if(zone==3&&lightbox.w>=0.&&kind==12.&&all(lessThan(abs(P-lightbox.xyz),vec3(.05,.36,.48)))){
   int side=P.z<lightbox.z?1:2;
   if((int(lightbox.w)&side)==0)c=base*.047;
 }
 if(!site&&!hall)c*=vec3(.78,.78,.84);
 if(site&&day)c*=vec3(1.,.97,.94);
 float dist=distance(eye,P);
 float density=era==1?.016:era==0?.0044:.008;
 if(!hall&&!outside)density*=.36;
 if(site||zone==3)c=aerial(c,P,v);
 else c=mix(c,fogColor(),1.-exp(-dist*density));
 // Smoke gathers below the roof of the turbine hall.
 if(site&&enclosed&&era==1){float t=1.-exp(-dist*(.007+.011*smoothstep(13.,29.,P.y+.3*(P.y-eye.y))));c=mix(c,(day?vec3(.12,.115,.11):vec3(.017,.017,.02))+vec3(.07,.019,.006)*fire()*exp(-abs(P.x-1.)*.05),t);}
 result=vec4(min(c,vec3(30.)),reflected?1.:dry);
 surface=vec4(octa(n),rough,enclosed?-level:1.);
 motion=vec4(kind==38.||kind<=-29.||moved>0.?gl_FragCoord.xy/screen-(wasAt.xy/wasAt.w*.5+.5):vec2(0.),max(share,.004)*(sunPart*2.>lumi(incoming)?1.:-1.),shine);
}`

// Quarter resolution shafts, smoke and airborne dust. Integrate only up to the visible surface.
export const air=`#version 300 es
`+common+`
in vec2 uv;
out vec4 result;
uniform sampler2D ztex;
float noise(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 q=i.xy+i.z*vec2(31.,47.);
 vec2 e=vec2(1.,0.);vec2 a=q+vec2(31.,47.);
 return mix(mix(mix(hash(q),hash(q+e),f.x),mix(hash(q+e.yx),hash(q+1.),f.x),f.y),
 mix(mix(hash(a),hash(a+e),f.x),mix(hash(a+e.yx),hash(a+1.),f.x),f.y),f.z);
}
void main(){
 vec3 d=ray(uv);
 if(site&&era==1&&zone==0){
   float dist=depthAt(texture(ztex,uv).r)/dot(d,front);
   float t0=max(0.,dot(vec3(25.,95.,-3.)-eye,d));
   vec3 smoke=vec3(0.);
   float remain=1.;
   for(int j=0;j<43;j++){
     float t=max(.05,t0-122.)+(float(j)+fract(hash(gl_FragCoord.xy)+time*4.))*6.;
     if(t>dist)break;
     vec3 p=eye+t*d;
     if(p.y<18.)continue;
     vec3 q=p-vec3(8.,22.,-3.);
     q.x-=.3*q.y+.0011*q.y*q.y;q.z-=.07*q.y;
     // Most rays never touch the plume: skip the costly noise there.
     float width=8.+max(0.,q.y)*.27,edge=length(q.xz)/width;
     if(edge>1.9||q.y>230.)continue;
     // Rising, curling billows: large rolls carry smaller ones.
     vec3 w=mat3(.8,.36,-.48,-.6,.48,-.64,0.,.8,.6)*(q*.047-vec3(.03,.2,0.)*time);float roll=noise(w),f0=roll,lit_=roll-noise(w+vec3(-.32,.16,-.14)),f=roll+.5*noise(w*2.3+roll*1.7-vec3(0.,.12,.05)*time)+.27*noise(w*5.1+roll*2.)+.15*noise(w*11.+f0*3.);
     float body=sat(1.38-edge-1.6*(1.1-f));
     float a=1.-exp(-body*(3.2*exp(-q.y*.011)+.25));a*=smoothstep(-4.,6.,q.y)*(1.-smoothstep(120.,230.,q.y));
     float burn=exp(-max(q.y,0.)*.085)*pow(sat(1.35-f),1.6),shade=clamp(.62+1.5*lit_-.3*q.x/width+.5*(f-1.),.18,1.5);
     smoke+=remain*a*((day?vec3(.19,.185,.18):vec3(.018,.02,.023))*shade+vec3(3.,.46,.045)*burn*fire()*(day?.03:.8));
     remain*=1.-a;
   }
   result=vec4(smoke,remain);return;
 }
 if((site||zone==3)&&day&&!torch){
   float end=min(128.,depthAt(texture(ztex,uv).r)/dot(d,front));
   float stepLen=end/18.;
   float noise=fract(hash(gl_FragCoord.xy)+time*17.);
   float light=0.;
   for(int j=0;j<18;j++){
     float t=stepLen*(float(j)+noise);
     vec3 p=eye+d*t;
     light+=shadow(2,p,false)*stepLen*exp(-max(0.,p.y)*.054);
   }
   float forwardScatter=pow(sat(dot(d,sunDir())),8.);
   result=vec4(vec3(1.,.681,.38)*light*(zone==3?.00207+.0067*forwardScatter:.000403+.00221*forwardScatter)*optics.w*clearSun()*airState.w,1.);return;
 }
 if(site&&!torch){result=vec4(0.,0.,0.,1.);return;}
 float len=min(55.,depthAt(texture(ztex,uv).r)/dot(d,front));
 float stepLength=len/28.;
 vec3 haze=vec3(0.);
 float trans=1.;
 for(int i=0;i<28;i++){
  float t=(float(i)+fract(hash(gl_FragCoord.xy)+time*17.47))*stepLength;
  vec3 p=eye+d*t;
  if(torch&&t<18.)haze+=vec3(.045,.042,.035)*smoothstep(.91,1.,dot(d,front))*stepLength/(1.+t*t*.15);
  if(site||zone!=0||abs(p.x)>12.||p.z>22.||p.z< -58.||p.y>35.||p.y<0.)continue;
  if(era==0){
    vec3 l=vec3(-3.9,19.85,5.)-p;
    float a=spot(l,vec3(-.22,1.,.22),.905,.985);
    float shaft=windowLight(p,.18)*shadow(2,p,false);
    float phase=.55+1.65*pow(sat(dot(d,normalize(westRay))),5.);
    haze+=vec3(1.,.594,.257)*shaft*phase*optics.z*optics.w*.014*stepLength;
    if(a>0.)haze+=vec3(.60,.79,1.)*stepLength*(a*.32*shadow(0,p,false)/(39.+dot(l,l)));
    l=vec3(10.3,18.8,-11.7)-p;
    a=spot(l,vec3(.79,1.,-.62),.93,.997);
    if(a>0.)haze+=vec3(1.,.695,.35)*stepLength*(a*.29*shadow(1,p,false)/(39.+dot(l,l)));
  }else if(era==2){
    vec3 l=vec3(-3.9,19.85,5.)-p;float a=spot(l,vec3(-.22,1.,.22),.6,.95);
    if(a>0.)haze+=vec3(1.,.78,.5)*stepLength*optics.w*(a*.42*shadow(0,p,false)/(39.+dot(l,l)));
    l=vec3(10.3,18.8,-11.7)-p;a=spot(l,vec3(.79,1.,-.62),.46,.95);
    if(a>0.)haze+=vec3(.72,.86,1.)*stepLength*optics.w*(a*.26*shadow(1,p,false)/(39.+dot(l,l)));
  }else{
    vec3 q=p-vec3(2.,0.,3.);
    q.x+=.17*q.y;
    float f=noise(q*vec3(.49,.32,.49)-vec3(0.,time*.72,0.))+.45*noise(q*1.45-vec3(0.,time*1.4,0.));
    float density=sat(1.14-length(q.xz)*.145)*smoothstep(.22,1.18,f);
    float flame=pow(sat(1.-p.y*.115),4.)*smoothstep(.48,1.2,f+.14);
    haze+=trans*stepLength*density*(vec3(.03,.02,.016)+vec3(1.5,.16,.01)*flame+vec3(1.3,.62,.12)*flame*flame*flame);
    trans*=exp(-density*stepLength*.27);
  }
 }
 result=vec4(haze,trans);
}`
export const adapt=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 result;
uniform sampler2D frame,previous;
uniform float dt;
uniform bool pyramid;
void main(){
 // One output pixel. On lean devices meter small patches directly instead
 // of downsampling a full HDR buffer for exposure alone.
 float l=0.;
 for(int i=0;i<16;i++){
  vec2 p=(vec2(i%4,i/4)+.5)*.25;
  vec3 light=vec3(0.);
  if(pyramid)light=textureLod(frame,p,6.).rgb;
  else{
   vec2 stepUV=min(16./vec2(textureSize(frame,0)),vec2(.05));
   for(int j=0;j<16;j++)light+=textureLod(frame,p+(vec2(j%4,j/4)-1.5)*stepUV,0.).rgb/16.;
  }
  l+=log(.024+dot(light,vec3(.2126,.7152,.0722)));
 }
 float goal=clamp(.169/exp(l/16.),.45,1.7);
 float old=texture(previous,uv).r;
 result=vec4(mix(old,goal,1.-exp(-dt*(goal>old?1.35:3.))),0.,0.,1.);
}`
export const present=`#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D source;
uniform float time;
uniform vec2 pixel;
uniform bool bodycam;
uniform float noiseLevel;uniform vec2 sharpness;
float sensor(vec2 v){
  vec3 h=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z)-.5;
 }
out vec4 result;
void main(){
 vec3 c=texture(source,uv).rgb;
 vec3 d=.25*(texture(source,uv+vec2(pixel.x,0.)).rgb+texture(source,uv-vec2(pixel.x,0.)).rgb+
  texture(source,uv+vec2(0.,pixel.y)).rgb+texture(source,uv-vec2(0.,pixel.y)).rgb);
 // Limit additional contrast to keep bright outlines off dark silhouettes.
 vec3 edge=c-d;
 c+=sharpness.x*edge+clamp(sharpness.y*edge,vec3(-.045),vec3(.045));
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy+fract(time)*74.28,vec2(.06711056,.00583715))))-.5;
 if(bodycam){
   float tick=floor(time*30.);
   vec2 p=gl_FragCoord.xy;
   vec2 seed=vec2(fract(tick*.61803),fract(tick*.34173))*350.;
   float fine=sensor(p+seed);
   float coarse=sensor(floor(p*.5)-seed.yx);
   float fixedPattern=sensor(floor(p*.63));
   float lum=dot(c,vec3(.22,.68,.1));
   float iso=mix(.16,.064,smoothstep(.06,.88,lum))*noiseLevel;
   vec3 chroma=vec3(sensor(floor(p*.35)+seed),0.,sensor(seed.yx+floor(p*.44)));
   c=mix(vec3(lum),c,.97)*vec3(.995,1.,1.004);
   c+=iso*(.74*fine+.48*coarse+.18*fixedPattern+.145*chroma);
   c+=.012*noiseLevel*sensor(vec2(seed.x,floor(p.y)));
 }else c+=.005*grain;
 result=vec4(c,1.);
}`

export const speckVertex=`#version 300 es
precision highp float;
uniform float time;
uniform int era;
uniform mat4 vp;
uniform vec3 eye,front;
uniform bool torch;
out vec3 power;
float rand(float n){return fract(sin(n)*45453.3);}
void main(){
  float i=float(gl_VertexID);
  vec3 a=vec3(rand(i+121.),rand(i+933.),rand(i+423.));
  bool spark=era==1&&i<450.;
  vec3 p;
  if(spark){
    float t=fract(a.y+time*(.067+.16*rand(i*4.2)));
    p=vec3(2.+(a.x-.5)*11.+1.2*sin(t*8.+i),t*15.,2.+(a.z-.5)*9.+1.2*cos(t*6.+i));
    power=vec3(3.,.66,.037)*pow(1.-t,2.)*(.7+.3*sin(i+time*7.));
  }else{
    p=vec3((a.x-.5)*32.,mod(a.y*18.-time*.095,18.),(a.z-.5)*39.);
    p.x+=sin(time*.27+i)*.33;p.z+=sin(time*.18-i)*.45;
    float beam=1.-smoothstep(1.,9.,length(p.xz-vec2(-2.+.17*p.y,3.)));
    float cone=torch?smoothstep(.917,.987,dot(normalize(p-eye),front)):0.;
    power=vec3(.7,.82,.84)*(.16*beam+cone)*(.3+.7*rand(i*6.2));
  }
  gl_Position=vp*vec4(p,1.);
  gl_PointSize=clamp((spark?48.:17.)/gl_Position.w,1.,6.);
}`
export const speckFrag=`#version 300 es
precision highp float;
in vec3 power;out vec4 result;
void main(){result=vec4(power*max(0.,1.-2.*length(gl_PointCoord-.5)),0.);}`

// World-space streaks wrap around the eye. Both ends share one anchor so
// crossing a cell boundary never produces a line across the whole scene.
export const rainVertex=`#version 300 es
precision highp float;
uniform mat4 vp;
uniform vec3 eye;
uniform vec4 airState;uniform float cloudShift;
uniform float time,rainfall;
uniform int zone;
out float opacity;
float rand(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){
 float i=float(gl_VertexID/2);
 float tip=float(gl_VertexID&1);
 vec3 cell=vec3(28.,18.,28.);
 vec3 pos=vec3(rand(i+.103),rand(i+51.9),rand(i+827.9))*cell;
 vec3 vel=vec3(.94*airState.x*5.,-8.8-3.1*rand(i+317.),.34*airState.x*5.);
 vec3 d=mod(pos+vec3(.94*cloudShift,time*vel.y,.34*cloudShift)-eye+.5*cell,cell)-.5*cell;
 vec3 p=eye+d+vel*(tip*.019);
 opacity=rainfall*(.09+.23*rand(i+201.))*(1.-smoothstep(7.,14.,length(d)))*(.34+tip*.66);
 if(p.y<.07||(zone==0&&p.x>-124.&&p.x<626.&&p.z>53.&&p.z<103.&&p.y<31.))opacity=0.;
 gl_Position=vp*vec4(p,1.);
}`
export const rainFrag=`#version 300 es
precision highp float;
in float opacity;
uniform bool day;
out vec4 result;
void main(){
 result=vec4(vec3(.67,.81,.89)*(day?1.:.139),opacity);
}`
