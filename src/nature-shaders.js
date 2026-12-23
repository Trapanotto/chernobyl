// Shaders for plants, open water and temporal anti-aliasing.
import {common} from './shaders.js'
import {species} from './flora.js'
const head='#version 300 es\n'
// Interleaved noise moves every frame. The temporal pass averages it out.
export const dither=`
uniform float frameIndex;
float ign(vec2 p){p+=5.588238*mod(frameIndex,64.);return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
bool faded(float f){float d=ign(gl_FragCoord.xy);return f>0.?d>=f:d<-f;}
`
const wind=`
uniform float gust;
vec3 sway(vec3 p,vec3 root,float height,float limb,float phase,float leaf){
 float t=time,h=clamp((p.y-root.y)/max(.5,height),0.,1.2);
 float w=dot(root.xz,vec2(.031,.023));
 float slow=sin(t*.71+w)+.55*sin(t*1.37+w*2.3+1.7);
 float strength=.35+.65*smoothstep(-1.,1.4,sin(t*.19+w*.4)+.6*sin(t*.083+1.3))+rainfall*.9;
 vec2 dir=vec2(.94,.34);
 p.xz+=dir*slow*h*h*height*.0055*strength*gust;
 float q=t*(1.9+fract(phase)*.9)+phase*6.283;
 p+=vec3(dir.x*sin(q),.6*sin(q*1.13+1.1),dir.y*cos(q*.87))*limb*.062*strength*gust;
 p+=vec3(sin(t*5.3+phase*41.),cos(t*4.7+phase*29.),sin(t*6.1+phase*17.))*leaf*.011*strength*gust;
 return p;
}
`
export const floraVertex=head+`
precision highp float;
layout(location=0) in vec3 point;layout(location=1) in vec3 normal;layout(location=2) in vec2 texco;layout(location=3) in vec4 data;
layout(location=4) in vec4 a;layout(location=5) in vec4 b;layout(location=6) in vec4 c;layout(location=7) in float fade;
uniform mat4 vp;uniform float time,rainfall,height;
out vec3 P,N;out vec2 uv;out float ao;flat out float cell,rnd,vanish;flat out vec3 tint;out float up;
`+wind+`
void main(){
 cell=data.x;rnd=data.y;ao=data.w;tint=c.rgb;vanish=fade;uv=texco;
 if(cell>=0.&&fract(rnd*7.13+b.w)>b.z){gl_Position=vec4(2.,2.,2.,1.);return;}
 float s=sin(b.x),k=cos(b.x);mat3 m=mat3(k,0.,-s,0.,1.,0.,s,0.,k);
 P=a.xyz+m*point*a.w;N=m*normal;up=point.y/height;
 P=sway(P,a.xyz,height*a.w,data.z,rnd+b.w,cell>=0.?texco.y:0.);
 // Individual twigs turn yellow at different times.
 if(cell>=0.&&fract(rnd*31.7+b.w*3.)<b.y){if(cell<8.)cell+=cell<2.||cell>=4.?2.:0.;else if(cell>11.5)cell+=1.;}
 gl_Position=vp*vec4(P,1.);
}`
export const twigs=`
uniform sampler2DArray leaves,leafDetail,barks,barkNormals;
vec3 twigUV(vec2 uv,float cell){
 if(cell>23.5)return vec3((mod(cell,4.)+clamp(uv.x,.004,.996))/4.,1.-.5*clamp(uv.y,.002,.998),1.);
 return vec3((vec2(mod(cell,4.),floor(cell/4.))+vec2(clamp(uv.x,.004,.996),1.-clamp(uv.y,.004,.996)))/4.,cell<15.5?0.:1.);}
// Keep the coverage of fine twigs constant while mip levels blur them.
float coverage(vec2 uv,vec3 st){
 float a=texture(leafDetail,st).b;
 vec2 d=fwidth(uv)*512.;float lod=max(0.,log2(max(d.x,d.y)));
 float crisp=clamp((a-.46)/max(fwidth(a),.0001)+.5,0.,1.);
 // Broad leaves close up with distance. Needles stay airier.
 bool needles=st.z<.5&&st.y>.5&&st.y<.75;
 return mix(crisp,needles?smoothstep(.05,.78,a):smoothstep(.03,.52,a),clamp(lod-.4,0.,1.));
}
`
export const floraDepth=head+`
precision highp float;precision highp sampler2DArray;
in vec2 uv;in vec3 P;flat in float cell,vanish;
`+twigs+`
void main(){if(cell>=0.&&texture(leafDetail,twigUV(uv,cell)).b<.38)discard;}`
// Shared daylight for thin leaves, distant crowns and grass.
export const foliage=`
float openLight(vec3 p,vec3 n,bool soft){
 float d=distance(p,eye),lit=1.;
 if(site||zone==3){
   if(d<226.)lit=mix(shadow(2,p+n*.14,soft),1.,smoothstep(165.,226.,d));
   if(d<54.)lit=mix(shadow(1,p+n*.05,soft),lit,smoothstep(41.,54.,d));
 }
 return lit;
}
vec3 leafShade(vec3 p,vec3 n,vec3 v,vec3 base,float ao,float thin,float gloss,float lit){
 vec3 L=sunDir();
 float wrap=sat((dot(n,L)+.32)/1.32);
 float through=pow(sat(dot(-v,L)),4.)*.8+.22;
 vec3 sun=(day?vec3(2.95,2.02,1.27):vec3(.127,.18,.28))*(1.-rainfall*.94)*lit;
 vec3 sky=(day?vec3(.198,.256,.3):vec3(.05,.085,.13))*(.68+.44*n.y);
 // Light that reaches the lower crown is filtered by leaves and turns green.
 sky*=mix(vec3(.42,.5,.36),vec3(1.),ao);
 vec3 c=base*sky*1.18+base*sun*wrap*mix(.42,1.,ao);
 // Transmission shifts towards yellow-green and is strongest against the sun.
 vec3 glow=pow(max(base,vec3(.0001)),vec3(.92))*vec3(1.05,1.03,.62);
 c+=glow*sun*through*thin*(1.-.55*wrap)*mix(.35,1.,ao);
 vec3 h=normalize(L+v);
 c+=sun*gloss*pow(sat(dot(n,h)),22.)*.13*ao;
 if(site&&!day&&zone==0&&p.x<894.&&p.x>-205.){
   float z=abs(p.z+99.)<abs(p.z-131.)?-99.:p.z>391.?479.:p.z>218.?298.:131.;
   vec3 q=vec3(36.*round(p.x/36.),11.,z)-p;float e=dot(q,q);
   c+=base*vec3(1.,.54,.21)*27.*sq(sat(1.-e/784.))/(1.+e*.17);
 }
 if(torch){vec3 q=eye-p;float a=dot(-normalize(q),front);c+=base*vec3(1.,.963,.829)*smoothstep(.86,.985,a)*62./(1.83+dot(q,q));}
 return c;
}
vec3 leafLight(vec3 p,vec3 n,vec3 v,vec3 base,float ao,float thin,float gloss){
 base=mix(vec3(dot(base,vec3(.26,.66,.08))),base,.8);
 return leafShade(p,n,v,base,ao,thin,gloss,openLight(p,n,true));
}
vec3 haze(vec3 c,vec3 p,vec3 v){
 if(site&&day)c*=vec3(1.01,.955,.9);
 float density=(day?.0008:.00169)+rainfall*(site?.0034:.0015);
 return mix(c,site?min(vec3(1.26),sky(-v)):fogColor(),1.-exp(-distance(eye,p)*density*(site?.5:1.)));
}
`
const barkColour=`
vec3 barkBase(float kind,vec2 uv,float up,float seed,vec3 N,vec3 P,float girth,out vec3 n){
 float k=-kind-1.;
 vec2 st=vec2(uv.x*(k<.5?2.:2.),uv.y*(k<.5?.62:.8)+seed);
 vec3 t=normalize(cross(vec3(0.,1.,0.),N)+vec3(.0001)),b=cross(N,t);
 float layer=k==1.?0.:1.;
 vec3 tex=texture(barks,vec3(st,layer)).rgb;
 vec3 g=texture(barkNormals,vec3(st,layer)).xyz*2.-1.;
 n=normalize(N+(t*g.x+b*g.y)*.8);
 if(k==0.){
   // Silver birch: papery white with dark lenticels, black fissures at the foot.
   float lum=dot(tex,vec3(.33));
   float mark=0.;
   // Lenticels are thin dashes of uneven length. Broad black scars are rare.
   for(int i=0;i<3;i++){
     vec2 many=i==0?vec2(3.,4.3):i==1?vec2(5.,17.):vec2(9.,41.),q=vec2(uv.x*many.x,uv.y*many.y+seed*(9.+float(i)*5.));
     q.x=mod(q.x+floor(many.x*hash(vec2(floor(q.y),float(i)+2.7))),many.x);
     vec2 id=floor(q),f=fract(q)-.5;float h1=hash(id+vec2(1.3+float(i)*7.,5.1)),h2=hash(id.yx+vec2(8.7,2.9+float(i)));
     f.y+=(h2-.5)*.5+.05*sin(f.x*9.+h1*40.)+(lum-.45)*.12;
     float len=.14+.34*h2,thick=(i==0?.1:.07)+.12*h1*h2;
     mark=max(mark,step(i==0?.72:.5,h1)*smoothstep(len,len*.45,abs(f.x))*smoothstep(thick,thick*.35,abs(f.y)*(1.+1.6*abs(f.x)/len))*(i==0?1.:.55+.4*h2));
   }
   float scar=smoothstep(.62,.8,texture(barks,vec3(uv.x*.5+seed,uv.y*.13,1.)).r*1.5);
   vec3 paper=mix(vec3(.83,.8,.73),vec3(.63,.57,.5),smoothstep(.25,.75,lum))*(.86+.28*lum);
   paper=mix(paper,vec3(.1,.088,.078),mark*.9);
   float foot=smoothstep(.17,.015,up+.05*(lum-.4)+.03*sin(uv.x*19.+seed*30.));
   vec3 rough=tex*vec3(.5,.48,.46);
   float slim=smoothstep(.016,.034,girth);
   n=normalize(mix(N,n,.25+.75*foot));
   return mix(mix(vec3(.25,.19,.155),paper,slim),rough,foot*slim);
 }
 if(k==1.){
   // Scots pine changes from grey plates to thin, foxy flakes in the crown.
   vec3 fox=vec3(.74,.42,.24)*(.55+1.05*dot(tex,vec3(.33)));
   return mix(tex*vec3(1.05,1.,.96),fox,smoothstep(.32,.6,up));
 }
 return mix(vec3(.36,.34,.3),dot(tex,vec3(.33))*vec3(1.04,1.,.92),.9);
}
`
export const flora=head+common+dither+foliage+twigs+barkColour+`
in vec3 P,N;in vec2 uv;in float ao,up;flat in float cell,rnd,vanish;flat in vec3 tint;
uniform bool reflected;uniform float mirrorY;
out vec4 result;
void main(){
 if(reflected&&P.y<mirrorY)discard;
 if(faded(vanish))discard;
 vec3 v=normalize(eye-P),n=normalize(N),c;
 if(cell<0.){
   vec3 g;vec2 w=vec2(length(vec2(dFdx(uv.x),dFdy(uv.x))),length(vec2(length(dFdx(P)),length(dFdy(P)))));
   float girth=w.y/max(.00001,w.x)*.16*sqrt(.5);
   vec3 base=barkBase(cell,uv,up,rnd,n,P,girth,g);
   base=pow(base,vec3(2.2));
   c=leafLight(P,g,v,base,ao,0.,.12);
 }else{
   vec3 st=twigUV(uv,cell);
   float a=coverage(uv,st);
   vec3 flatN=normalize(cross(dFdx(P),dFdy(P)));
   // A card seen exactly from its edge would appear as a hard line.
   a*=smoothstep(.18,.5,abs(dot(flatN,v)));
   if(a<.02||ign(gl_FragCoord.xy+17.)>=a)discard;
   vec3 base=pow(texture(leaves,st).rgb*tint,vec3(2.2));
   vec2 g=texture(leafDetail,st).rg*2.-1.;
   vec3 x=normalize(dFdx(P)*dFdy(uv.y)-dFdy(P)*dFdx(uv.y)+vec3(1e-6)),y=normalize(dFdy(P)*dFdx(uv.x)-dFdx(P)*dFdy(uv.x)+vec3(1e-6));
   n=normalize(n+(x*g.x+y*g.y)*.62);
   bool needle=cell>7.5&&cell<10.5;
   c=leafLight(P,n,v,base,ao,needle?.1:.52,needle?.35:.8);
 }
 result=vec4(min(haze(c,P,v),vec3(30.)),1.);
}`
// Bake one model from a fixed direction. Both outputs stay unlit.
export const captureFrag=head+`
precision highp float;precision highp sampler2DArray;
uniform float time;
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
`+twigs+barkColour+`
in vec3 P,N;in vec2 uv;in float ao,up;flat in float cell,rnd,vanish;flat in vec3 tint;
layout(location=0) out vec4 colour;layout(location=1) out vec4 shape;
void main(){
 vec3 n=normalize(N),base;
 if(cell<0.){vec3 g;base=barkBase(cell,uv,up,rnd,n,P,.05,g);n=g;}
 else{vec3 st=twigUV(uv,cell);// Fine needles cover only part of a sample. Keep that share on average.
  if(smoothstep(.02,.7,texture(leafDetail,st).b)<hash(gl_FragCoord.xy+floor(rnd*61.))*.9+.05)discard;base=texture(leaves,st).rgb;}
 colour=vec4(base,1.);shape=vec4(n*.5+.5,cell<0.?.0:.25+.75*ao);
}`
export const impostorVertex=head+`
precision highp float;
layout(location=4) in vec4 a;layout(location=5) in vec4 b;layout(location=6) in vec4 c;layout(location=7) in float fade;
uniform mat4 vp;uniform vec3 eye,castFrom;uniform float time,rainfall,tileViews;uniform vec4 bounds[24];uniform bool casting;
out vec3 P;out vec2 uv;flat out float vanish,layer,turn;flat out vec3 tint,X,Y,Z;flat out vec2 view;flat out float full;
`+wind+`
void main(){
 int k=int(c.w+.5);vec4 box=bounds[k];
 vec2 q=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:0.,gl_VertexID==2||gl_VertexID>3?1.:0.);
 vec3 centre=a.xyz+vec3(0.,box.y*a.w,0.);
 vec3 to=casting?castFrom:eye-centre;vec3 D=normalize(to);
 float el=asin(clamp(D.y,-1.,1.));
 vec3 flatD=normalize(vec3(D.x,0.,D.z)+vec3(1e-5,0.,0.));
 X=vec3(flatD.z,0.,-flatD.x);
 // Upright near the ground, tilted towards viewers on a roof.
 float lift=max(0.,el);Z=normalize(flatD*cos(lift)+vec3(0.,sin(lift),0.));Y=cross(Z,X);
 P=centre+(X*(q.x*2.-1.)+Y*(q.y*2.-1.))*box.x*a.w;
 P=sway(P,a.xyz,box.z*a.w,0.,b.w,0.);
 float az=atan(D.x,D.z)-b.x;view=vec2(az/6.2831853*tileViews,clamp(lift/.7,0.,1.));
 uv=q;vanish=fade;full=b.z;tint=c.rgb;layer=box.w+(b.y>.5?float(${species.length}):0.);turn=b.x;
 gl_Position=vp*vec4(P,1.);
}`
const impostorSample=`
uniform sampler2DArray crowns,crownShape;uniform float tileViews;
in vec3 P;in vec2 uv;flat in float vanish,layer,turn;flat in vec3 tint,X,Y,Z;flat in vec2 view;flat in float full;
vec3 tileUV(float column,float row){return vec3((column+clamp(uv.x,.01,.99))/tileViews,(row+clamp(uv.y,.01,.99))*.5,layer);}
`
export const impostorDepth=head+`precision highp float;precision highp sampler2DArray;`+impostorSample+`
void main(){if(texture(crowns,tileUV(mod(floor(view.x+.5),tileViews),step(.5,view.y))).a<.4)discard;}`
export const impostor=head+common+dither+foliage+impostorSample+`
uniform bool reflected;uniform float mirrorY;out vec4 result;
void main(){
 if(reflected&&P.y<mirrorY)discard;
 if(faded(vanish))discard;
 float g=ign(gl_FragCoord.yx+31.);
 float column=mod(floor(view.x+g),tileViews),row=step(.15+.7*ign(gl_FragCoord.xy+9.),view.y);
 vec3 st=tileUV(column,row);
 vec2 tile=vec2(1./tileViews,.5),gx=dFdx(uv)*tile,gy=dFdy(uv)*tile;
 // The temporal pass smooths a sharper mip level, which keeps far crowns open.
 gx*=.6;gy*=.6;
 vec4 t=textureGrad(crowns,st,gx,gy);
 vec2 d=fwidth(uv)*float(textureSize(crowns,0).y)*.5;float lod=max(0.,log2(max(d.x,d.y)));
 float a=mix(clamp((t.a-.38)*2.6+.5,0.,1.),smoothstep(.08,.8,t.a),sat(lod-.3));
 if(a<.02||ign(gl_FragCoord.xy+17.)>=a)discard;
 vec4 s=textureGrad(crownShape,st,gx,gy);
 vec3 m=normalize(s.xyz/max(.01,t.a)*2.-1.);
 float w=turn,sn=sin(w),cs=cos(w);vec3 n=vec3(cs*m.x+sn*m.z,m.y,-sn*m.x+cs*m.z);
 float ao=s.a/max(.01,t.a);bool wood=ao<.12;
 // Thin crowns lose whole twigs, as the detailed model does.
 if(!wood&&fract(sin(dot(floor(uv*34.)+column,vec2(12.9898,78.233)))*43758.5453)>full+.08)discard;
 vec3 base=pow(t.rgb/max(.01,t.a)*mix(tint,vec3(1.),wood?1.:0.),vec3(2.2)),v=normalize(eye-P);
 // Offset the receiver towards the viewer to match the depth of the crown.
 vec3 p=P+n*.55;
 result=vec4(min(haze(leafLight(p,n,v,base,wood?.6:sat((ao-.25)/.75),wood||(layer>4.5&&layer<6.5)?.08:.5,.25),P,v),vec3(30.)),1.);
}`
// Reproject the previous frame through depth and the lens. Clip history to the
// local colour range, so moving leaves never leave trails.
export const temporal=head+common+`
in vec2 uv;out vec4 result;
uniform sampler2D current,history,ztex;uniform mat4 lastVP;uniform float blend;uniform bool fresh;uniform float mirrorY;
float lens(float rr){return mix(.499,.422+.031*rr+.003*rr*rr,optics.x);}
vec3 toY(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}
vec3 fromY(vec3 c){float t=c.x-c.z;return vec3(t+c.y,c.x+c.z,t-c.y);}
vec3 smoothHistory(vec2 p){
 vec2 q=p*screen,b=floor(q-.5)+.5,f=q-b,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f);
 vec2 w12=w1+w2,t0=(b-1.)/screen,t3=(b+2.)/screen,t=(b+w2/w12)/screen;
 vec4 c=vec4(texture(history,vec2(t.x,t0.y)).rgb,1.)*w12.x*w0.y+vec4(texture(history,vec2(t0.x,t.y)).rgb,1.)*w0.x*w12.y
  +vec4(texture(history,t).rgb,1.)*w12.x*w12.y+vec4(texture(history,vec2(t3.x,t.y)).rgb,1.)*w3.x*w12.y+vec4(texture(history,vec2(t.x,t3.y)).rgb,1.)*w12.x*w3.y;
 return max(vec3(0.),c.rgb/c.w);
}
void main(){
 vec3 c=texture(current,uv).rgb;
 if(fresh){result=vec4(c,1.);return;}
 vec2 q=uv*2.-1.,u=.5+q*lens(dot(q,q));
 // Use the nearest surface in the neighbourhood for clean silhouettes.
 float z=1.;for(int i=0;i<5;i++){vec2 o=i==0?vec2(0.):i==1?vec2(1.,1.):i==2?vec2(-1.,1.):i==3?vec2(1.,-1.):vec2(-1.);z=min(z,texture(ztex,u+o/screen).r);}
 vec3 d=ray(u);
 vec3 at=eye+d*(depthAt(min(z,.9999995))/max(.05,dot(d,front)));
 vec4 h=lastVP*vec4(at,1.);
 vec2 m=h.xy/h.w*.5,pq=m*2.;
 for(int i=0;i<4;i++)pq=m/lens(dot(pq,pq));
 vec2 was=pq*.5+.5;
 if(h.w<=0.||any(greaterThan(abs(was-.5),vec2(.5)))){result=vec4(c,1.);return;}
 vec3 mean=vec3(0.),sq2=vec3(0.),lo=vec3(9.),hi=vec3(-9.);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 s=toY(texture(current,uv+vec2(x,y)/screen).rgb);mean+=s;sq2+=s*s;lo=min(lo,s);hi=max(hi,s);}
 mean/=9.;vec3 dev=sqrt(max(vec3(0.),sq2/9.-mean*mean));
 float speed=length((was-uv)*screen);
 vec3 past=toY(smoothHistory(was)),box=dev*mix(2.1,1.15,sat(speed*.5))+.004;
 vec3 centre=clamp(mean,lo,hi),delta=past-centre,k=abs(delta)/box;float far=max(k.x,max(k.y,k.z));
 if(far>1.)past=centre+delta/far;
 // Ripples move without motion vectors. A long history would smear them.
 float ripple=site&&zone==2?smoothstep(.09,.03,abs(at.y-mirrorY))*smoothstep(90.,30.,distance(at,eye)):0.;
 // Bright pinholes between leaves count for less, or they would sparkle.
 vec3 now=toY(c);float k1=max(blend,.42*ripple)/(1.+now.x*1.6),k0=(1.-max(blend,.42*ripple))/(1.+past.x*1.6);
 result=vec4(fromY((now*k1+past*k0)/(k1+k0)),1.);
}`
