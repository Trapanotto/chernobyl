// Terrain, open water and grass. All three read the same maps of tree cover and
// shoreline, so colour, height and wetness change together.
import {common} from './shaders.js'
import {terrain} from './terrain.js'
import {foliage,twigs,dither} from './nature-shaders.js'
import {surfaces,pack} from './light.js'
const head='#version 300 es\n'
// Looks straight down and records height and ground type for the grass.
export const probe=head+common+terrain+`
in vec3 P,N,T;in vec4 edgeDistance;in vec2 uv;flat in vec4 mat,col;
out vec4 result;
void main(){
 float k=mat.x,code=0.;
 if(k<0.||k==33.||k==38.)discard;
 // The lawn is cut away over the banks. Record the bank below it.
 if((k==25.||k==10.)&&P.y<.03&&shoreAt(P.xz)>0.)discard;
 if(normalize(N).y>(k==46.?.8:.9)){
   if(k==25.||(k==10.&&zone==0))code=1.;
   else if(era==2&&P.y<.6&&(k==21.||k==37.||k==45.||k==44.||k==23.||k==12.||(k==0.&&P.y<.12)))code=.5;
   else if(k==46.)code=P.y>-.78?1.:0.;
 }
 if(k!=46.&&shoreAt(P.xz)>-.25)code=0.;
 result=vec4(P.y,code,0.,1.);
}`
const grassCommon=`
uniform sampler2D probeMap;uniform vec3 probeFrame;uniform vec3 patchAt;uniform vec4 reach;uniform mat4 vp;uniform int segments;
uvec4 pcg(uvec4 v){v=v*1664525u+1013904223u;v.x+=v.y*v.w;v.y+=v.z*v.x;v.z+=v.x*v.y;v.w+=v.y*v.z;v^=v>>16u;v.x+=v.y*v.w;v.y+=v.z*v.x;v.z+=v.x*v.y;v.w+=v.y*v.z;return v;}
vec4 rand4(int k){return vec4(pcg(uvec4(uint(int(patchAt.x)+65536),uint(int(patchAt.y)+65536),uint(gl_InstanceID),uint(k)))>>8u)/16777216.;}
vec2 groundAt(vec2 p){
 vec2 u=vec2(p.x-probeFrame.x,probeFrame.y-p.y)/probeFrame.z+.5;
 if(any(greaterThan(abs(u-.5),vec2(.497))))return vec2(0.);
 return texelFetch(probeMap,ivec2(u*vec2(textureSize(probeMap,0))),0).rg;
}
// Plants on paving stand in the joints between the slabs.
vec2 toJoint(vec2 p,vec4 r){
 float pitch=1.9608,k=r.x<.5?p.x:p.y;k=pitch*round(k/pitch)+(r.w-.5)*.05;
 return r.x<.5?vec2(k,p.y):vec2(p.x,k);
}
float push(vec2 p,float t){return sin(t*1.5+dot(p,vec2(.31,.17)))+.5*sin(t*2.9+dot(p,vec2(.9,-.4)))+.6;}
// Bend now and one frame earlier.
vec4 breeze(vec2 p){vec2 k=vec2(.94,.34)*(.35+.65*vnoise(p*.05-time*vec2(.35,.13)))*(.28+2.55*airState.x);return vec4(k*push(p,time),k*push(p,time-timeStep));}
void hide(){gl_Position=vec4(2.,2.,2.,1.);}
`
export const bladeVertex=head+common+terrain+foliage+grassCommon+`
out vec3 colour,N;out vec4 wasAt;
void main(){
 wasAt=vec4(0.,0.,0.,1.);N=vec3(0.,1.,0.);
 int per=(segments*2-1)*3,blade=gl_VertexID/per,v=gl_VertexID%per;
 vec4 r=rand4(0),q=rand4(blade+1);
 vec2 p=patchAt.xy+r.xy*patchAt.z;
 colour=vec3(0.);
 vec2 g=groundAt(p);
 bool slab=g.y>.4&&g.y<.6;
 float grow=1.;
 if(slab){
  p=toJoint(p,rand4(99));g=groundAt(p);
  grow=smoothstep(.5,.72,vnoise(p*.23+41.)*.65+vnoise(p*1.3)*.35)*.55;
  if(g.y<.4||g.y>.6)grow=0.;
 }
 p+=(q.xy-.5)*(slab?.05:.17);
 float d=distance(vec3(p.x,g.x,p.y),eye);
 // Clumps shrink into the ground at the outer edge of their ring.
 float edge=1.-smoothstep(reach.x,reach.y,d+r.z*(reach.y-reach.x)*.5);
 vec2 m=meadow(p);vec2 cover=crownAt(p);float crown=cover.x,litter=litterAt(p,cover),bare=wornAt(p);
 float h;
 if(era==2){
  h=mix(.07,.66,smoothstep(.24,.72,m.x+(r.w-.5)*.2))*(.55+.8*q.z);
  h*=1.-.62*litter;if(r.w<litter*.72||r.w<.12)grow=0.;
 }else{h=(.026+.036*q.z*q.z+.012*vnoise(p*3.1))*(1.+.4*m.x)*(1.-.55*bare);if(r.w<max(litter*.94,bare*1.04))grow=0.;}
 if(slab)h=.05+.26*q.z*r.w;
 h*=edge*grow;
 if(h<.012||g.y<.4||d>reach.y){hide();return;}
 // Tapered strip: pairs of vertices along the blade and a single tip.
 int tri=v/3,k=v%3,row,side;
 if(tri==segments*2-2){row=k==2?segments:segments-1;side=k;}
 else{int s=tri/2;bool odd=(tri&1)==1;row=odd?(k==0?s:s+1):(k==2?s+1:s);side=odd?(k==0?1:k==1?1:0):(k==0?0:k==1?1:0);if(odd&&k==2)side=0;}
 float t=float(row)/float(segments),x=row==segments?0.:(side==1?1.:-1.);
 float a=q.w*6.2832,wide=(era==2?.0032:.0024)*(1.+.9*q.x)*(1.+d*.13);
 vec2 dir=vec2(cos(a),sin(a)),flat2=vec2(-dir.y,dir.x);
 float lean=(.14+.75*q.y*q.y)*(era==2?1.:1.15);
 vec4 air=breeze(p)*.16*(era==2?1.:.35);vec2 bend=dir*lean+air.xy;
 vec3 at=vec3(p.x,g.x-.012,p.y);
 at.xz+=bend*h*t*t+flat2*wide*x*(1.-t*.55);
 at.y+=h*t*(1.-.32*dot(bend,bend)*t);
 // Dandelions stand in loose colonies in the spring lawn.
 bool bloom=era!=2&&!slab&&blade==0&&day&&r.w>.86&&vnoise(p*.19+9.)*.7+vnoise(p*.9)*.3>.56;
 bool stalk=false,clock=q.z>.95;
 if(bloom){float turn=float(tri+(k==2?1:0))*6.2832/float(segments>2?segments*2-2:segments*2-1)+r.x*6.,wideHead=k==0?0.:(.011+.007*q.y)*(1.+min(d*.03,.5))*(clock?.85:1.);float up=h*.8+.02+.05*q.x*q.x;vec2 tip=(q.zw-.5)*.9;
  if(segments>2&&tri==0){at=vec3(p.x+(k==1?.0016:k==0?-.0016:0.)*(1.+d*.2),g.x+(k==2?up:-.01),p.y);stalk=true;}
  else{vec2 o=vec2(cos(turn),sin(turn))*wideHead*(.86+.28*fract(turn*7.3));at=vec3(p.x+o.x,g.x+up+(k==0?(clock?.012:.0065):dot(o,tip)-.002),p.y+o.y);}}
 vec3 n=normalize(vec3(dir.x*.5+flat2.x*x*.35,1.,dir.y*.5+flat2.y*x*.35));
 float dry=smoothstep(.36,.78,m.y*.72+q.x*.42);
 vec3 c=era==2?mix(mix(vec3(.31,.37,.14),vec3(.4,.42,.17),q.z),mix(vec3(.61,.53,.33),vec3(.5,.4,.24),q.z),dry):mix(mix(vec3(.26,.37,.13),vec3(.36,.46,.18),q.z),vec3(.54,.49,.32),step(.84-.3*m.y,q.x)*.8);
 if(bloom){c=stalk?vec3(.45,.5,.24):clock?(k==0?vec3(.62,.6,.54):vec3(.84,.84,.8)):k==0?vec3(.83,.56,.07):vec3(.94,.78,.12)*(.86+.2*q.y);n=vec3(0.,1.,0.);t=1.;}
 c=mix(c*.88,c,t);
 c=pow(c*(.88+.24*r.z),vec3(2.2));
 vec3 e=normalize(eye-at);float lit=openLight(vec3(p.x,g.x+.12,p.y),vec3(0.,1.,0.),false);
 c=leafShade(at,n,e,c,mix(era==2?.52:.86,1.,t)*(1.-.35*crown*float(era==2)),.4*t,.35,lit);
 colour=min(haze(c,at,e),vec3(30.));N=n;
 gl_Position=vp*vec4(at,1.);wasAt=vp*vec4(at+vec3(air.z-air.x,0.,air.w-air.y)*h*t*t,1.);
}`
export const bladeFragment=pack(head+common+surfaces+`in vec3 colour,N;in vec4 wasAt;
void main(){result=vec4(colour,1.);surface=vec4(octa(normalize(N)),.9,1.);motion=vec4(gl_FragCoord.xy/screen-(wasAt.xy/wasAt.w*.5+.5),.5,0.);}`)
export const weedVertex=head+common+terrain+foliage+grassCommon+`
out vec3 light,P;out vec4 wasAt;out vec2 uv;flat out float cell;out float glow;flat out vec3 tint;
void main(){
 vec4 r=rand4(7),q=rand4(8);vec2 p=patchAt.xy+r.xy*patchAt.z,g=groundAt(p);
 light=vec3(0.);uv=vec2(0.);cell=0.;P=vec3(0.);tint=vec3(1.);glow=0.;wasAt=vec4(0.,0.,0.,1.);
 bool slab=g.y>.4&&g.y<.6;float chance=1.;
 if(slab){p=toJoint(p,rand4(98));g=groundAt(p);chance=smoothstep(.55,.75,vnoise(p*.23+41.)*.65+vnoise(p*1.3)*.35)*.5;if(g.y<.4||g.y>.6)chance=0.;}
 float d=distance(vec3(p.x,g.x,p.y),eye);
 vec2 m=meadow(p);vec2 crown=crownAt(p);float litter=litterAt(p,crown);
 float tall=smoothstep(.26,.66,m.x+(q.x-.5)*.2);
 chance*=slab?1.:mix(.12,1.,tall)*(1.-.62*litter);
 float size;
 // Nitrogen-rich patches carry nettles, dry ground mugwort, shade fern.
 float patch1=vnoise(p*.15+63.),patch2=vnoise(p*.19+17.);
 if(patch1>.62&&q.w<.62&&!slab){cell=20.;size=.62+.55*q.y;}
 else if(patch2>.64&&q.w<.3){cell=21.;size=.6+.62*q.y;}
 else if(crown.x>.42&&q.w<.34&&!slab){cell=23.;size=.5+.4*q.y;chance=max(chance,.5);}
 else if(q.w<.07){cell=22.;size=.3+.24*q.y;}
 else{float dry=m.y+(q.z-.5)*.5;cell=dry<.36?16.:dry<.5?17.:dry<.66?18.:19.;size=.36+.62*tall*(.5+.7*q.y);}
 if(slab)size*=.62;
 float fadeOut=1.-smoothstep(reach.z,reach.w,d+r.z*(reach.w-reach.z)*.4),fadeIn=reach.x>0.?smoothstep(reach.x,reach.y,d):1.;
 size*=fadeOut*fadeIn;
 if(r.w>chance||g.y<.4||size<.05||era!=2){hide();return;}
 int f=gl_VertexID/6,k=gl_VertexID%6;
 vec2 o=vec2(k==1||k==2||k==4?1.:0.,k==2||k>3?1.:0.);uv=o;
 float a=r.z*6.2832+float(f)*1.5708;vec2 dir=vec2(cos(a),sin(a));
 float wide=cell<19.5?1.15:.95;
 vec4 air=breeze(p)*.1;vec3 at=vec3(p.x,g.x-.03,p.y);at.xz+=dir*(o.x-.5)*size*wide+(vec2(-dir.y,dir.x)*(q.x-.5)*.35+air.xy)*o.y*o.y*size;at.y+=o.y*size;
 P=at;vec3 e=normalize(eye-at),n=normalize(vec3(dir.x*(o.x-.5)*1.3,.9,dir.y*(o.x-.5)*1.3));
 tint=(cell==16.?vec3(1.36,1.04,1.2):cell<19.5?vec3(.92,.9,.86):cell==20.?vec3(1.3,1.03,1.15):cell==21.?vec3(1.2,1.12,1.02):vec3(1.02,.94,.95))*(.86+.28*q.z);
 float lit=openLight(vec3(p.x,g.x+.25,p.y),vec3(0.,1.,0.),false);
 light=leafShade(at,n,e,vec3(1.),mix(.5,1.,o.y),.4,.2,lit);
 gl_Position=vp*vec4(at,1.);wasAt=vp*vec4(at+vec3(air.z-air.x,0.,air.w-air.y)*o.y*o.y*size,1.);
}`
export const weedFragment=pack(head+common+dither+foliage+twigs+`
in vec3 light,P;in vec4 wasAt;in vec2 uv;flat in float cell;flat in vec3 tint;
`+surfaces+`
void main(){
 surface=vec4(0.,0.,.9,1.);motion=vec4(gl_FragCoord.xy/screen-(wasAt.xy/wasAt.w*.5+.5),.5,0.);
 vec3 st=twigUV(uv,cell);float a=coverage(uv,st);
 if(a<.02||ign(gl_FragCoord.xy+17.)>=a)discard;
 vec3 base=pow(texture(leaves,st).rgb*tint,vec3(2.2));base=mix(vec3(dot(base,vec3(.26,.66,.08))),base,.8);
 vec3 v=normalize(eye-P);
 result=vec4(min(haze(base*light,P,v),vec3(30.)),1.);
}`)

// Beaten paths and bare spots, as soft capsules in the third channel of the same map.
export const trailVertex=head+`
precision highp float;
layout(location=4) in vec4 a;layout(location=5) in vec2 b;uniform vec4 frame;out vec2 at;flat out vec4 ends;flat out vec2 kind;
void main(){
 vec2 d=a.zw-a.xy,k=length(d)>.01?normalize(d):vec2(1.,0.),o=vec2(-k.y,k.x);float e=gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,f=gl_VertexID==2||gl_VertexID>3?1.:-1.;
 at=(e>0.?a.zw:a.xy)+k*e*b.x+o*f*b.x;ends=a;kind=b;gl_Position=vec4((at-frame.xy)*frame.zw*2.-1.,0.,1.);
}`
export const trailFragment=head+`precision highp float;in vec2 at;flat in vec4 ends;flat in vec2 kind;out vec4 result;
void main(){vec2 d=ends.zw-ends.xy,q=at-ends.xy;float t=clamp(dot(q,d)/max(dot(d,d),.0001),0.,1.);result=vec4(0.,0.,max(0.,1.-length(q-d*t)/kind.x)*kind.y,0.);}`
// Soft discs from above, added up into a permanent map of crown density.
export const crownVertex=head+`
precision highp float;
layout(location=4) in vec4 a;layout(location=5) in vec4 b;layout(location=6) in vec4 c;
uniform vec4 frame;uniform float widths[24];out vec2 q;flat out vec2 kind;
void main(){
 int k=int(c.w+.5);q=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,gl_VertexID==2||gl_VertexID>3?1.:-1.);
 float r=max(1.1,widths[k]*a.w*1.3);kind=vec2(k==5||k==6?1.:0.,(k==11||k==12?.4:k==13?0.:.8)*b.z);
 vec2 u=(a.xz+q*r-frame.xy)*frame.zw;gl_Position=vec4(u*2.-1.,0.,1.);
}`
export const crownFragment=head+`precision highp float;in vec2 q;flat in vec2 kind;out vec4 result;void main(){float d=max(0.,1.-dot(q,q))*kind.y;result=vec4(d,d*kind.x,0.,1.);}`
