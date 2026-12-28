// Image-based light. The HDR sky and the surroundings of the viewer are each kept
// as a cube of blurred copies: levels 0 to 3 hold reflections from smooth to rough
// (GGX), level 4 holds the light a matt surface receives from every direction.
import {view,perspective,product} from './math.js'
export const imageLight=`
precision highp samplerCube;
uniform samplerCube skyProbe,roomProbe;
uniform bool probing;
float lumi(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec2 octa(vec3 n){n/=abs(n.x)+abs(n.y)+abs(n.z);vec2 s=vec2(n.x<0.?-1.:1.,n.z<0.?-1.:1.);return n.y<0.?(1.-abs(n.zx))*s:n.xz;}
vec3 unocta(vec2 e){vec3 n=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y);float t=max(-n.y,0.);n.x+=n.x<0.?t:-t;n.z+=n.z<0.?t:-t;return normalize(n);}
vec3 skyLight(vec3 n){return textureLod(skyProbe,n,4.).rgb;}
// Scale and offset for f0: how much of the surroundings a rough surface reflects.
vec2 envBRDF(float rough,float nv){
 vec4 c=rough*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);
 float a=min(c.x*c.x,exp2(-9.28*nv))*c.x+c.y;
 return vec2(-1.04,1.04)*a+c.zw;
}
// Haze thins out with height. Blue light scatters first, and the air glows
// around the sun. The colour of the haze comes from the sky behind it.
vec3 aerial(vec3 c,vec3 p,vec3 v){
 float d=distance(eye,p),k=-v.y*d/85.;
 float air=d*exp(-max(eye.y,0.)/85.)*(abs(k)<.002?1.:(1.-exp(-k))/k);
 vec3 beta=(day?vec3(.00017,.00022,.0003):vec3(.0004))+rainfall*.0017;
 // Low mist clears above the rooftops. Integrate density along the ray.
 float h=max(eye.y,0.),endH=max(p.y,0.),delta=(endH-h)/22.;
 float layer=abs(delta)<.002?exp(-h/22.):(exp(-h/22.)-exp(-endH/22.))/delta;
 vec3 T=exp(-beta*air-vec3(.018*airState.y*d*layer));
 vec3 glow=min(textureLod(skyProbe,normalize(vec3(-v.x,max(-v.y,.17),-v.z)),1.7).rgb,vec3(mix(.045,1.3,airState.w)));
 if(airState.w>.001){float m=dot(-v,sunDir());glow+=vec3(1.,.72,.44)*clearSun()*airState.w*.038/pow(1.49-1.4*m,1.5);}
 return c*T+glow*(1.-T);
}
`
/**
 * Every opaque shader fills these: colour with wetness, then normal, roughness and
 * probe level, then object motion, share of indirect light and reflectance.
 * They leave the shader packed into one integer output. With several outputs the
 * graphics driver would compile each large shader twice.
 */
export const surfaces=`
vec4 result=vec4(0.),surface=vec4(0.,0.,1.,1.),motion=vec4(0.,0.,2.,0.);
layout(location=0) out highp uvec4 packed_;
`
export const packing=`
uint packed8(float a){return uint(clamp(a,0.,1.)*255.+.5);}
void main(){
 lit_main();
 vec3 c=clamp(result.rgb,0.,65000.);float top=max(max(c.r,c.g),max(c.b,1e-5));
 float e=clamp(ceil(log2(top)),-15.,16.);uvec3 m=uvec3(min(c/exp2(e)*511.+.5,vec3(511.)));
 vec2 o=clamp(surface.xy*.5+.5,0.,1.);uint share=abs(motion.z)>1.5?127u:uint(clamp(abs(motion.z),0.,1.)*120.+.5);
 packed_=uvec4(m.r|m.g<<9|m.b<<18|uint(e+15.)<<27,
  uint(o.x*4095.+.5)|uint(o.y*4095.+.5)<<12|packed8(surface.z)<<24,
  packHalf2x16(motion.xy),
  packed8(result.a)|packed8(motion.w)<<8|(share|(motion.z<0.?128u:0u))<<16|(uint(clamp(abs(surface.w)/2.7,0.,1.)*127.+.5)|(surface.w<0.?128u:0u))<<24);
}`
/** Give an opaque scene shader the packed output. */
export const pack=source=>source.replace(/void main\(\)\s*\{/,'void lit_main(){')+packing
export const unpackScene=`#version 300 es
precision highp float;precision highp int;precision highp usampler2D;
uniform usampler2D raw;uniform sampler2D ztex;uniform vec4 empty;
layout(location=0) out vec4 result;layout(location=1) out vec4 surface;layout(location=2) out vec4 motion;
void main(){
 ivec2 at=ivec2(gl_FragCoord.xy);
 if(texelFetch(ztex,at,0).r>=1.){result=empty;surface=vec4(0.,0.,1.,1.);motion=vec4(0.,0.,2.,0.);return;}
 uvec4 p=texelFetch(raw,at,0);
 result=vec4(vec3(p.x&511u,p.x>>9&511u,p.x>>18&511u)/511.*exp2(float(p.x>>27)-15.),float(p.w&255u)/255.);
 float level=float(p.w>>24&127u)/127.*2.7,share=float(p.w>>16&127u)/120.;
 surface=vec4(vec2(p.y&4095u,p.y>>12&4095u)/4095.*2.-1.,float(p.y>>24)/255.,(p.w>>31)>0u?-level:level);
 if((p.w>>16&127u)==127u)share=2.;
 motion=vec4(unpackHalf2x16(p.z),(p.w>>23&1u)>0u?-share:share,float(p.w>>8&255u)/255.);
}`
export const probeSky=common=>`#version 300 es
`+common+`
in vec2 uv;out vec4 result;uniform bool ground;
void main(){
 vec3 D=ray(uv),c=min(sky(vec3(D.x,max(D.y,.001),D.z)),vec3(5.));
 if(ground){
   // Woods and roofs close the horizon. Below lies sunlit soil.
   float edge=.05+.05*hash(floor(vec2(atan(D.z,D.x)*24.,3.)));
   vec3 up=min(sky(vec3(0.,1.,0.)),vec3(2.));
   vec3 soil=(day?vec3(.13,.115,.07)*(1.-rainfall*.6):vec3(.1))*(up+(day?vec3(.88,.6,.36):vec3(.04,.06,.09)));
   c=mix(c,soil*.62,smoothstep(edge+.03,edge-.02,D.y));
   c=mix(c,soil,smoothstep(0.,-.12,D.y));
 }
 result=vec4(c,1.);
}`
export const probeFilter=common=>`#version 300 es
`+common+`
in vec2 uv;out vec4 result;uniform samplerCube source;uniform float rough,blend;
void main(){
 vec3 N=ray(uv),X=normalize(cross(abs(N.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),N)),Y=cross(N,X),sum=vec3(0.);float weight=0.;
 bool matt=rough>1.5;float a=rough*rough;int count=matt?64:32;
 if(rough<.01){result=vec4(textureLod(source,N,0.).rgb,blend);return;}
 for(int i=0;i<count;i++){
   vec2 e=fract(vec2(float(i)+.5,float(i)*float(count)*.618034)/float(count));float p=6.2831853*e.y;
   vec3 L;float pdf;
   if(matt){float s=sqrt(e.x);L=vec3(s*cos(p),s*sin(p),sqrt(1.-e.x));pdf=L.z/3.14159;}
   else{
     float c=sqrt((1.-e.x)/(1.+(a*a-1.)*e.x)),s=sqrt(1.-c*c);vec3 H=vec3(s*cos(p),s*sin(p),c);L=2.*c*H-vec3(0.,0.,1.);
     pdf=a*a/(3.14159*sq(c*c*(a*a-1.)+1.))*.25;
   }
   if(L.z<=0.)continue;
   // Read a level whose texels cover the solid angle of the sample.
   float lod=max(0.,.5*log2(1./(float(count)*pdf+.0001)*98304./12.566)+1.);
   float w=matt?1.:L.z;sum+=textureLod(source,X*L.x+Y*L.y+N*L.z,min(lod,6.)).rgb*w;weight+=w;
 }
 result=vec4(min(sum/weight,vec3(30.)),blend);
}`
export const FACES=[[[0,0,-1],[0,-1,0],[1,0,0]],[[0,0,1],[0,-1,0],[-1,0,0]],[[1,0,0],[0,0,1],[0,1,0]],[[1,0,0],[0,0,-1],[0,-1,0]],[[1,0,0],[0,-1,0],[0,0,1]],[[-1,0,0],[0,-1,0],[0,0,-1]]]
/** View through an open door: the ray continues in the area behind it and meets the
 * walls or the ground there, so the picture shifts correctly as the visitor moves. */
export const gateVertex=`#version 300 es
precision highp float;uniform mat4 vp;uniform vec4 doorway;uniform vec3 doorSize;uniform float reveal;out vec3 P;
void main(){
 vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);float c=cos(doorway.z),s=sin(doorway.z),u=(q.x-.5)*(doorway.w*2.+.1);
 P=vec3(doorway.x+u*c-reveal*s,doorSize.x+q.y*(doorSize.y+.05),doorway.y-u*s-reveal*c);gl_Position=vp*vec4(P,1.);
}`
export const gateView=pack(`#version 300 es
precision highp float;precision highp samplerCube;in vec3 P;`+surfaces+`
uniform samplerCube beyond;uniform mat3 turn;uniform vec3 offset,centre,eye;
void main(){
 // Follow the line of sight through the photographed distances, so near and far
 // things shift against each other as they would through a real doorway.
 vec3 d=turn*normalize(P-eye),p=turn*P+offset-centre;
 float a=.02,b=a;
 for(int i=0;i<40;i++){
  b=a*1.16+.09;vec3 q=p+d*b;float seen=textureLod(beyond,q,0.).a,far=length(q);
  if(far>seen&&far-seen<.6+b*.3)break;
  a=b;
 }
 for(int i=0;i<6;i++){float m=(a+b)*.5;vec3 q=p+d*m;if(length(q)>textureLod(beyond,q,0.).a)b=m;else a=m;}
 result=vec4(textureLod(beyond,p+d*b,0.).rgb,1.);surface=vec4(0.,0.,1.,1.);motion=vec4(0.,0.,2.,0.);
}`)
export const gateCopy=common=>`#version 300 es
`+common+`
in vec2 uv;out vec4 result;uniform sampler2D frame,ztex;
void main(){float z=depthAt(texture(ztex,uv).r);vec3 r=normalize(ray(uv));bool open=z>(site?4900.:1010.);
 result=vec4(open?min(sky(r),vec3(9.)):textureLod(frame,uv,0.).rgb,open?900.:min(900.,z/max(.1,dot(r,front))));}`
const SIZE=128,ROUGH=[0,1/3,2/3,1,2]
export function createProbes(gl){
 const {TEXTURE_CUBE_MAP:C,FRAMEBUFFER:FB,COLOR_ATTACHMENT0:RGB}=gl
 function cube(levels){
  const t=gl.createTexture();gl.bindTexture(C,t);gl.texStorage2D(C,levels,gl.RGBA16F,SIZE,SIZE)
  gl.texParameteri(C,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(C,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  return t
 }
 const source=cube(8),sky=cube(5),room=cube(5),fb=gl.createFramebuffer()
 const lens=perspective(Math.PI/2,1,.06,1080)
 let skyKey='',place=null,left=0,next=0
 function aim(tex,face,level){
  gl.bindFramebuffer(FB,fb);gl.framebufferTexture2D(FB,RGB,gl.TEXTURE_CUBE_MAP_POSITIVE_X+face,tex,level);gl.viewport(0,0,SIZE>>level,SIZE>>level)
 }
 function look(l,face){gl.uniformMatrix3fv(l.axes,false,FACES[face].flat());gl.uniform2f(l.fov,1,1)}
 function background(setup,face,ground){
  const {l}=setup('probeSky',undefined,true);look(l,face);gl.uniform1i(l.ground,+ground);gl.drawArrays(gl.TRIANGLES,0,3)
 }
 function blur(setup,to,faces,blend){
  gl.bindTexture(C,source);gl.generateMipmap(C)
  gl.disable(gl.DEPTH_TEST)
  if(blend<1){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}
  const {l,sampler}=setup('probeFilter',undefined,true);sampler('source',source,C);gl.uniform1f(l.blend,blend)
  for(const face of faces){look(l,face);for(let i=0;i<5;i++){aim(to,face,i);gl.uniform1f(l.rough,ROUGH[i]);gl.drawArrays(gl.TRIANGLES,0,3)}}
  gl.disable(gl.BLEND)
 }
 const all=[0,1,2,3,4,5]
 return {
  sky,room,
  /** Rebuild the sky probe when the daylight or weather has changed. */
  updateSky(key,setup){
   if(key===skyKey)return
   skyKey=key;gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST)
   for(const face of all){aim(source,face,0);background(setup,face,true)}
   blur(setup,sky,all,1)
  },
  /** Photograph the room, one side per frame, while the viewer moves. */
  updateRoom(eye,setup,draw,begin,finish){
   const start=!place,moved=place&&Math.hypot(...eye.map((v,i)=>v-place[i]))>.35
   if(start||moved){place=[...eye];left=start?18:Math.max(left,18)}
   if(!left)return
   const faces=start?all:[next=(next+1)%6]
   for(const face of faces){
    aim(source,face,0);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);background(setup,face,false)
    begin()
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK)
    draw(product(lens,view(place,FACES[face][2],FACES[face][1])))
    aim(source,face,0);finish()
   }
   blur(setup,room,faces,start?1:.4);left--
  },
  refresh(){left=Math.max(left,18)},
  forget(){place=null}
 }
}
