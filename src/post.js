// Everything between the lit scene and the display. All steps up to grade() work
// on linear HDR light.
import {common} from './shaders.js'
const head=`#version 300 es
`+common+`
in vec2 uv;
`
const read=`
uniform sampler2D ztex,surfaceTex,motionTex;
float seed(vec2 p){p+=5.588238*mod(frameIndex,64.);return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
// View space: right, up, forward.
vec3 placed(vec2 u){u=(floor(u*screen)+.5)/screen;return vec3((u*2.-1.)*fov,1.)*depthAt(textureLod(ztex,u,0.).r);}
`
// Horizon-based ambient occlusion (GTAO) with one bounce of coloured light, and a
// short march towards the main light for the shadows a shadow map cannot resolve.
export const occlusion=head+read+`
layout(location=0) out vec4 bounce;layout(location=1) out vec4 near;
uniform sampler2D frame;uniform vec3 localLamp;uniform ivec2 effort;
void main(){
 vec3 p=placed(uv);bounce=vec4(0.,0.,0.,1.);near=vec4(1.,p.z,0.,0.);
 vec4 s=textureLod(surfaceTex,uv,0.),m=textureLod(motionTex,uv,0.);
 if(p.z>70.||abs(m.b)>1.5)return;
 vec3 N=transpose(axes)*unocta(s.xy),V=normalize(-p);p+=N*p.z*.0009;
 float n1=seed(gl_FragCoord.xy),n2=seed(gl_FragCoord.yx+vec2(37.,11.)),reach=site?1.7:1.25,open=0.;vec3 light=vec3(0.);
 vec2 span=min(vec2(.32),reach/(p.z*2.*fov));
 for(int k=0;k<effort.x;k++){
   float a=(float(k)+n1)*3.14159/float(effort.x);vec2 o=vec2(cos(a),sin(a));
   vec3 S=vec3(o,0.),side=S-dot(S,V)*V,axis=normalize(cross(S,V)),Q=N-axis*dot(N,axis);
   float len=max(.0001,length(Q)),cn=clamp(dot(Q,V)/len,-1.,1.),g=(dot(side,Q)<0.?-1.:1.)*acos(cn);
   for(int j=-1;j<=1;j+=2){
     float low=cos(g+float(j)*1.5708),top=low;
     for(int i=0;i<effort.y;i++){
       float t=(float(i)+n2)/float(effort.y);vec2 u=uv+o*float(j)*(1.5/screen+t*t*span);
       if(any(greaterThan(abs(u-.5),vec2(.5))))break;
       vec3 q=placed(u)-p;float d=length(q);q/=max(d,.0001);
       float w=1.-smoothstep(reach*.35,reach,d),c=mix(low,dot(q,V),w);
       if(c>top){light+=min(textureLod(frame,u,2.5).rgb,vec3(3.))*sat(dot(N,q))*w;top=c;}
     }
     float h=g+clamp(float(j)*acos(clamp(top,-1.,1.))-g,-1.5708,1.5708);
     open+=len*.25*(cn+2.*h*sin(g)-cos(2.*h-g));
   }
 }
 float fade=smoothstep(45.,70.,p.z),ao=mix(clamp(open/float(effort.x),.03,1.),1.,fade);
 bounce=vec4(light/float(effort.x*effort.y)*(1.-fade),ao);
 vec3 at=eye+axes*p,L=m.b>0.?sunDir():localLamp-at;
 if(p.z<38.&&(m.b>0.||localLamp.y>-100.)){
   float far=m.b>0.?1e4:length(L);L=transpose(axes)*normalize(L);
   if(dot(N,L)>.02){
     float run=min(far*.8,.16+p.z*.035),dark=0.;
     for(int i=0;i<12;i++){
       float t=(float(i)+n2)/12.;vec3 q=p+N*.006+L*run*t*t;if(q.z<.05)break;
       vec2 u=.5+.5*q.xy/(q.z*fov);if(any(greaterThan(abs(u-.5),vec2(.5))))break;
       float gap=q.z-placed(u).z;
       if(gap>.003+p.z*.0012&&gap<.09+p.z*.012){dark=1.-smoothstep(.6,1.,t);break;}
     }
     near.x=1.-dark*(1.-smoothstep(24.,38.,p.z));
   }
 }
}`
// Remove sampling noise without crossing depth edges.
export const calm=head+`
layout(location=0) out vec4 bounce;layout(location=1) out vec4 near;
uniform sampler2D source,nearTex;
void main(){
 vec2 px=1./vec2(textureSize(source,0));vec4 n0=textureLod(nearTex,uv,0.);vec4 sum=vec4(0.);float dark=0.,all=0.;
 for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){
   if(abs(x)+abs(y)==4)continue;
   vec2 u=uv+vec2(x,y)*px;vec4 n=textureLod(nearTex,u,0.);
   float w=exp(-float(x*x+y*y)*.22)*max(0.,1.-abs(n.y-n0.y)/(.02*n0.y+.02));
   sum+=textureLod(source,u,0.)*w;dark+=n.x*w;all+=w;
 }
 bounce=all>0.?sum/all:textureLod(source,uv,0.);near=vec4(all>0.?dark/all:n0.x,n0.y,0.,0.);
}`
// Follow each reflected ray through the depth buffer. A miss keeps the probe.
export const reflections=head+read+`
out vec4 result;uniform sampler2D frame;uniform int steps;
void main(){
 result=vec4(0.);vec4 s=textureLod(surfaceTex,uv,0.),m=textureLod(motionTex,uv,0.);vec3 p=placed(uv);
 if(m.a<.012||s.z>.62||p.z>140.||steps==0)return;
 float a=seed(gl_FragCoord.xy)*6.2832,b=seed(gl_FragCoord.yx+vec2(19.,53.)),alpha=s.z*s.z;
 vec3 N=transpose(axes)*unocta(s.xy);
 // Rough surfaces spread the ray. The temporal pass averages the spread.
 vec3 X=normalize(cross(abs(N.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),N)),Y=cross(N,X);float t=alpha*sqrt(b*.7/(1.-b*.7));
 vec3 H=normalize(N+(X*cos(a)+Y*sin(a))*t),I=normalize(p),R=reflect(I,H);if(dot(R,N)<.01)R=reflect(I,N);
 float dist=.0,len=(.05+p.z*.02)*(.6+.8*seed(gl_FragCoord.xy+91.)),grow=pow(60./len,1./float(steps))*.94,last=0.;bool hit=false;
 p+=N*(.004+p.z*.0016);
 for(int i=0;i<steps;i++){
   last=dist;dist+=len;len*=grow>1.45?1.45:grow;
   vec3 q=p+R*dist;if(q.z<.06)break;
   vec2 u=.5+.5*q.xy/(q.z*fov);if(any(greaterThan(abs(u-.5),vec2(.5))))break;
   float gap=q.z-placed(u).z;
   if(gap>0.){if(gap<(dist-last)*(abs(R.z)+.35)+.08)hit=true;else continue;break;}
 }
 if(!hit)return;
 float lo=last,hi=dist;vec2 u;
 for(int i=0;i<5;i++){float mid=.5*(lo+hi);vec3 q=p+R*mid;u=.5+.5*q.xy/(q.z*fov);if(q.z>placed(u).z)hi=mid;else lo=mid;}
 vec2 e=abs(u-.5)*2.;float edge=(1.-smoothstep(.82,1.,e.x))*(1.-smoothstep(.82,1.,e.y));
 vec3 c=textureLod(frame,u,clamp(log2(1.+alpha*hi/(p.z+hi)*screen.y*.35),0.,5.)).rgb;
 result=vec4(min(c,vec3(12.)),edge*(1.-smoothstep(.45,.62,s.z)));
}`
// Put the indirect terms together, add sky and air, and record how far every
// pixel has moved since the previous frame.
export const compose=head+read+`
layout(location=0) out vec4 result;layout(location=1) out vec4 velocity;
uniform sampler2D frame,bounceTex,nearTex,ssr,atmos;uniform mat4 lastVP;
uniform bool hasSSR,hasBounce;
void main(){
 vec2 cell=uv*screen;ivec2 at=ivec2(cell);
 float depth=texelFetch(ztex,at,0).r,z=depthAt(depth);vec3 d=ray(uv),c=texelFetch(frame,at,0).rgb;
 vec4 s=hasBounce?texelFetch(surfaceTex,at,0):vec4(0.),m=texelFetch(motionTex,at,0);
 float back=z;if(site&&z>2500.)for(int i=-2;i<3;i++)back=max(back,depthAt(texelFetch(ztex,clamp(at+ivec2(0,i),ivec2(0),ivec2(screen)-1),0).r));
 bool open=back>(site?4900.:1010.);
 if(open){
   c=sky(d);m.xy=vec2(0.);
   if(site||zone==3){
     // Only the open sky needs the moving cloud detail.
     vec2 co=d.xz/max(.09,d.y+.12)-cloudShift*vec2(.0038,.00138);
     float clouds=0.,size=.54;
     for(int i=0;i<4;i++){
       vec2 h=floor(co),t=smoothstep(vec2(0.),vec2(1.),fract(co));
       clouds+=size*mix(mix(hash(h),hash(h+vec2(1.,0.)),t.x),mix(hash(h+vec2(0.,1.)),hash(h+1.),t.x),t.y);
       co=mat2(1.72,1.25,-1.25,1.72)*co;size*=.48;
     }
     float cover=smoothstep(.54,.82,clouds+.18*rainfall+.08*airState.x)*smoothstep(.0,.18,d.y);
     vec3 tint=mix(vec3(.027,.034,.044),solarTint()*vec3(.96,1.02,1.09),airState.w*airState.w);
     c=mix(c,tint,cover*.68*(1.-airState.y));
     c+=vec3(9.,6.,3.)*solarTint()*clearSun()*airState.w*(1.-cover)*pow(sat(dot(d,sunDir())),450.);
   }
   else{
     vec2 co=(d.xz+vec2(.001*time,0.))/max(.04,d.y+.09);float clouds=0.,size=.51;
     for(int i=0;i<6;i++){
       vec2 h=floor(co),t=smoothstep(vec2(0.),vec2(1.),fract(co));
       clouds+=size*mix(mix(hash(h),hash(h+vec2(1.,0.)),t.x),mix(hash(h+vec2(0.,1.)),hash(h+1.),t.x),t.y);
       co=mat2(1.72,1.25,-1.25,1.72)*co;size*=.49;
     }
     c=mix(c,(site||zone==3?day:era==2)?vec3(1.07,1.17,1.3):site&&era==1?vec3(.019,.021,.026):vec3(.063,.079,.098),smoothstep(.34,.85,clouds));
     if(site||zone==3?day:era==2)c+=vec3(2.32,2.28,2.21)*(1.-rainfall)*pow(sat(dot(d,sunDir())),56.);
   }
 }else if(hasBounce&&abs(m.b)<1.5){
   // Half-resolution terms. Neighbours at another depth do not count.
   vec2 size=vec2(textureSize(nearTex,0)),g=uv*size-.5,f=fract(g);ivec2 q=ivec2(floor(g));
   vec4 b=vec4(0.),r=vec4(0.);float near=0.,all=0.;
   for(int i=0;i<4;i++){
     ivec2 o=ivec2(i&1,i>>1),t=clamp(q+o,ivec2(0),ivec2(size)-1);vec4 n=texelFetch(nearTex,t,0);
     float w=(o.x==1?f.x:1.-f.x)*(o.y==1?f.y:1.-f.y)+.002;w*=1./(.004+abs(n.y-z)/z);
     b+=texelFetch(bounceTex,t,0)*w;
     if(hasSSR)r+=texelFetch(ssr,t,0)*w;
     near+=n.x*w;all+=w;
   }
   b/=all;r/=all;near/=all;
   float share=abs(m.b),ao=b.a;vec3 tint=c/max(max(c.r,max(c.g,c.b)),.0001);
   // Light that bounces inside a bright corner returns part of what it loses.
   vec3 albedo=tint*.45,soft=max(vec3(ao),((ao*(2.0404*albedo-.3324)+(-4.7951*albedo+.6417))*ao+(2.7552*albedo+.6903))*ao);
   vec3 lit=c*(share*soft+(1.-share)*near)+b.rgb*mix(vec3(lumi(tint)),tint,.8)*.3*lightMix.x*min(1.,.12+sqrt(lumi(c)));
   if(m.a>.012&&r.a>.001){
     vec3 n=unocta(s.xy),ref=reflect(d,n);
     vec3 env=(s.w<0.?textureLod(roomProbe,ref,s.z*3.).rgb:textureLod(skyProbe,ref,s.z*3.).rgb)*abs(s.w);
     lit=max(lit*.25,lit+m.a*r.a*(r.rgb-env*soft));
   }
   c=lit;
 }
 // Smoke and haze are computed at quarter size. Prefer samples at a similar distance,
 // or bright seams of sky appear around everything in front of the smoke.
 vec4 fog=vec4(0.);float share9=0.;vec2 low=vec2(textureSize(atmos,0)),spot=uv*low-.5,base9=floor(spot+.5);
 // On integrated graphics sample the four surrounding haze texels.
 int start=hasBounce?-1:0;
 if(!hasBounce)base9=floor(spot);
 for(int j=start;j<2;j++)for(int i=start;i<2;i++){
   vec2 q=clamp(base9+vec2(i,j),vec2(0.),low-1.),e=q-spot;float zq=min(depthAt(textureLod(ztex,(q+.5)/low,0.).r),900.),zz=min(z,900.);
   float w=exp(-dot(e,e)*1.1)/(.004+abs(zq-zz)/zz);fog+=w*texelFetch(atmos,ivec2(q),0);share9+=w;
 }
 fog/=share9;
 c=c*fog.a+fog.rgb;
 vec3 P=eye+d*(open?4000.:z)/max(.05,dot(d,front));vec4 h=lastVP*vec4(P,1.);
 vec2 moved=h.w>0.?uv-(h.xy/h.w*.5+.5):vec2(0.);
 result=vec4(max(c,vec3(0.)),1.);velocity=vec4(moved+m.xy,z,0.);
}`
// Temporal anti-aliasing on HDR light. Every pixel follows its velocity back.
export const temporal=head+`
out vec4 result;
uniform sampler2D current,velocityTex,history;uniform float blend,mirrorY;uniform bool fresh,lean;
vec3 squash(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}
vec3 stretch(vec3 c){return c/max(.002,1.-max(c.r,max(c.g,c.b)));}
vec3 toY(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}
vec3 fromY(vec3 c){float t=c.x-c.z;return vec3(t+c.y,c.x+c.z,t-c.y);}
vec3 before(vec2 p){
 if(lean)return texture(history,p).rgb;
 vec2 q=p*screen,b=floor(q-.5)+.5,f=q-b,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f);
 vec2 w12=w1+w2,t0=(b-1.)/screen,t3=(b+2.)/screen,t=(b+w2/w12)/screen;
 vec4 c=vec4(texture(history,vec2(t.x,t0.y)).rgb,1.)*w12.x*w0.y+vec4(texture(history,vec2(t0.x,t.y)).rgb,1.)*w0.x*w12.y
  +vec4(texture(history,t).rgb,1.)*w12.x*w12.y+vec4(texture(history,vec2(t3.x,t.y)).rgb,1.)*w3.x*w12.y+vec4(texture(history,vec2(t.x,t3.y)).rgb,1.)*w12.x*w3.y;
 return max(vec3(0.),c.rgb/c.w);
}
void main(){
 ivec2 at=ivec2(uv*screen);vec3 c=squash(texelFetch(current,at,0).rgb);
 if(fresh){result=vec4(stretch(c),1.);return;}
 // The nearest neighbour decides, so silhouettes move with the object in front.
 vec3 v=texelFetch(velocityTex,at,0).xyz;
 vec3 mean=vec3(0.),sq2=vec3(0.),lo=vec3(9.),hi=vec3(-9.);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
   if(lean&&x!=0&&y!=0)continue;
   ivec2 t=clamp(at+ivec2(x,y),ivec2(0),ivec2(screen)-1);vec3 k=toY(squash(texelFetch(current,t,0).rgb));
   mean+=k;sq2+=k*k;lo=min(lo,k);hi=max(hi,k);
   vec3 n=texelFetch(velocityTex,t,0).xyz;if(n.z<v.z)v=n;
 }
 vec2 was=uv-v.xy;
 if(any(greaterThan(abs(was-.5),vec2(.5)))){result=vec4(stretch(c),1.);return;}
 float count=lean?5.:9.;mean/=count;vec3 dev=sqrt(max(vec3(0.),sq2/count-mean*mean));
 float speed=length(v.xy*screen);
 vec3 past=toY(squash(before(was))),box=dev*mix(2.1,1.15,sat(speed*.5))+.004,centre=clamp(mean,lo,hi),delta=past-centre,k=abs(delta)/box;
 float far=max(k.x,max(k.y,k.z));if(far>1.)past=centre+delta/far;
 // Ripples move without a velocity of their own. A long history would smear them.
 vec3 d=ray(uv),p=eye+d*v.z/max(.05,dot(d,front));
 float ripple=site&&zone==2?smoothstep(.09,.03,abs(p.y-mirrorY))*smoothstep(90.,30.,distance(p,eye)):0.;
 vec3 now=toY(c);float g=max(blend,.42*ripple),k1=g/(1.+now.x*1.6),k0=(1.-g)/(1.+past.x*1.6);
 result=vec4(stretch(clamp(fromY((now*k1+past*k0)/(k1+k0)),vec3(0.),vec3(.998))),1.);
}`
// Motion blur after McGuire: the fastest motion per tile, spread to neighbours,
// then a gather that separates foreground from background.
export const tiles=`#version 300 es
precision highp float;in vec2 uv;out vec4 result;uniform sampler2D source;uniform bool spread;
void main(){
 ivec2 at=ivec2(gl_FragCoord.xy),size=textureSize(source,0);vec2 best=vec2(0.);float top=-1.;
 int n=spread?3:5;
 for(int y=0;y<n;y++)for(int x=0;x<n;x++){
   ivec2 t=spread?at+ivec2(x,y)-1:at*20+ivec2(x,y)*4+2;
   vec2 v=texelFetch(source,clamp(t,ivec2(0),size-1),0).xy;float l=dot(v*vec2(1.6,1.),v*vec2(1.6,1.));if(l>top){top=l;best=v;}
 }
 result=vec4(best,0.,1.);
}`
export const blur=head+`
out vec4 result;uniform sampler2D current,velocityTex,tileTex;uniform float shutter;
float seed(vec2 p){return fract(52.9829189*fract(dot(p+5.588238*mod(frameIndex,64.),vec2(.06711056,.00583715))));}
vec2 limit(vec2 v){v*=shutter*screen;float l=length(v);return v*min(1.,20./max(l,.001));}
void main(){
 vec3 c=textureLod(current,uv,0.).rgb;vec2 big=limit(textureLod(tileTex,uv,0.).xy);float reach=length(big);
 if(reach<.7){result=vec4(c,1.);return;}
 vec3 own=textureLod(velocityTex,uv,0.).xyz;float mine=max(.5,length(limit(own.xy))),j=seed(gl_FragCoord.xy)-.5,all=1./mine;vec3 sum=c*all;
 for(int i=0;i<10;i++){
   float t=(float(i)+.5+j)/5.-1.;vec2 u=uv+big*t*.5/screen;if(any(greaterThan(abs(u-.5),vec2(.5))))continue;
   vec3 o=textureLod(velocityTex,u,0.).xyz;float theirs=max(.5,length(limit(o.xy))),d=abs(t)*reach*.5,e=.02*own.z+.02;
   float front=sat(1.-(o.z-own.z)/e),behind=sat(1.-(own.z-o.z)/e);
   float w=front*sat(1.-d/theirs)+behind*sat(1.-d/mine)+2.*(1.-smoothstep(.95*theirs,1.05*theirs,d))*(1.-smoothstep(.95*mine,1.05*mine,d));
   sum+=textureLod(current,u,0.).rgb*w;all+=w;
 }
 result=vec4(sum/all,1.);
}`
// Bloom as a pyramid. Every level is half as large, which gives a wide, smooth halo.
export const shrink=`#version 300 es
precision highp float;in vec2 uv;out vec4 result;uniform sampler2D source;uniform bool initial;
vec3 s(float x,float y){return min(texture(source,uv+vec2(x,y)/vec2(textureSize(source,0))).rgb,vec3(60.));}
vec4 k(vec3 a,vec3 b,vec3 c,vec3 d,float w){vec3 m=.25*(a+b+c+d);if(initial)w/=1.+dot(m,vec3(.2126,.7152,.0722));return vec4(m*w,w);}
void main(){
 vec3 a=s(-2.,-2.),b=s(0.,-2.),c=s(2.,-2.),d=s(-2.,0.),e=s(0.,0.),f=s(2.,0.),g=s(-2.,2.),h=s(0.,2.),i=s(2.,2.);
 vec4 r=k(s(-1.,-1.),s(1.,-1.),s(-1.,1.),s(1.,1.),.5)+k(a,b,d,e,.125)+k(b,c,e,f,.125)+k(d,e,g,h,.125)+k(e,f,h,i,.125);
 result=vec4(r.rgb/r.a,1.);
}`
export const widen=`#version 300 es
precision highp float;in vec2 uv;out vec4 result;uniform sampler2D source;uniform float amount;
void main(){
 vec2 p=1./vec2(textureSize(source,0));vec3 c=texture(source,uv).rgb*4.;
 for(int i=0;i<4;i++){float a=float(i&1)*2.-1.,b=float(i>>1)*2.-1.;c+=texture(source,uv+vec2(a,b)*p).rgb;c+=texture(source,uv+(i<2?vec2(a,0.):vec2(0.,a))*p).rgb*2.;}
 result=vec4(c/16.,amount);
}`
// Lens, exposure and the AgX film curve. Very bright colours fade towards white,
// as they do on film, instead of clipping to pure red or yellow.
export const grade=head+`
out vec4 result;uniform sampler2D source,haloTex,exposure;
vec3 agx(vec3 c){
 c=mat3(.842479062,.0423282422,.0423756950,.0784335999,.878468636,.0784336000,.0792237451,.0791661274,.879142973)*c;
 c=clamp((log2(max(c,vec3(1e-8)))+12.47393)/16.5,0.,1.);
 vec3 q=c*c,r=q*q;
 return 15.5*r*q-40.14*r*c+31.96*r-6.868*q*c+.4298*q+.1191*c-.00232;
}
void main(){
 vec2 q=uv*2.-1.;float rr=dot(q,q);
 vec2 u=.5+q*mix(.499,.422+.031*rr+.003*rr*rr,optics.x),ab=q*rr*(.00005+.00048*optics.x);
 vec3 c=vec3(texture(source,u+ab).r,texture(source,u).g,texture(source,u-ab).b);
 c=mix(c,texture(haloTex,u).rgb,(day||!site&&era==0?.06:.13)*lightMix.y);
 float gain=texture(exposure,vec2(.5)).r;if(site)gain*=mix(1.22,era==2?1.06:.874,airState.w);
 c*=gain*exp2(optics.y)*(1.02-(.05+.105*optics.x)*rr-.012*rr*rr);
 c=agx(c*1.72*vec3(.99,1.,1.03));
 // Contrast and colour of a print film.
 c=pow(max(c,vec3(0.)),vec3(1.5))*1.04;c=mix(c,c*c*(3.-2.*c),.22);c=mix(vec3(lumi(c)),c,1.12);
 c=mat3(1.19687900,-.0528968517,-.0529716355,-.0980208811,1.15190313,-.0980434501,-.0990297440,-.0989611768,1.15107367)*c;
 result=vec4(clamp(c,0.,1.),1.);
}`
