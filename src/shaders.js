import {terrain,groundMaterial} from './terrain.js'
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
uniform mat4 vp;
uniform float time,rainfall;
invariant gl_Position;
out vec3 P,N,T;
out vec4 edgeDistance;
out vec2 uv;
flat out vec4 mat,col;
void main(){
 mat3 m=mat3(a.xyz,b.xyz,c.xyz);
 P=d.xyz+m*point;
 if((a.w==38.||(a.w<=-29.&&a.w>=-32.)||(a.w<=-97.&&a.w>=-100.))&&length(b.xyz)>.36){
   float phase=dot(P.xz,vec2(.46,.31))+time*1.63;
   float sway=(sin(phase)+.39*sin(phase*2.4+P.y))*(.012+rainfall*.056);
   P.xz+=vec2(1.,.27)*sway*min(2.7,length(b.xyz))*texco.y;
 }
 N=normalize(m*normal);
 T=normalize(m*tangent);
 vec3 bitan=cross(normal,tangent);
 uv=a.w<0.||a.w==30.||a.w==33.||a.w==38.?texco:(texco-.5)*vec2(length(m*tangent),length(m*bitan))*d.w+vec2(dot(d.xyz,vec3(.49,.12,.54)),dot(d.xyz,vec3(.36,-.52,.77)));
 vec2 size=vec2(length(m*tangent),length(m*bitan));
 edgeDistance=vec4((texco-.5)*size,.5*size);
 mat=vec4(a.w,b.w,c.w,d.w);
 col=paint;
 gl_Position=vp*vec4(P,1.);
}`
export const depth=`#version 300 es
precision highp float;
in vec2 uv;
flat in vec4 mat;
uniform sampler2D signs,shore;
in vec3 P;
uniform bool daylight;
uniform vec4 shoreFrame;
void main(){
 if((mat.x==25.||mat.x==10.)&&P.y<.03&&shoreFrame.z>0.){vec2 u=(P.xz-shoreFrame.xy)*shoreFrame.zw;if(all(lessThan(abs(u-.5),vec2(.499)))&&texture(shore,u).r>0.)discard;}
 if(mat.x==15.)discard;
 // The light travels through the glazed bays only in the directional pass.
 if(mat.x==32.||mat.x==33.)discard;
 if(daylight&&P.x< -11.55&&P.y>13.55&&P.y<24.41)discard;
 if(mat.x==38.){
   vec2 leaf=vec2(uv.x-uv.y+.5,1.5-uv.x-uv.y);
   if(texture(signs,(vec2(4.,3.)+.12+.76*leaf)/vec2(8.,17.)).a<.47)discard;
 }
 if(mat.x<0.){
   float id=-1.-mat.x;
   vec2 u=(vec2(mod(id,8.),floor(id/8.))+mix(vec2(.003),vec2(.997),vec2(uv.x,1.-uv.y)))/vec2(8.,17.);
   if(texture(signs,u).a<.34)discard;
   if(id>=28.&&id<=31.&&max(abs(uv.x-.5),abs(uv.y-.5))>.466)discard;
 }
}`
export const common=`
precision highp float;
precision highp int;
precision highp sampler2DArrayShadow;
precision highp sampler2DArray;
uniform int era,zone;
uniform sampler2D horizon;
uniform float time,rainfall;
uniform vec3 eye,front,roomSun;
uniform vec4 stage,tvSet,dayWindow,basin;
uniform mat4 lightVP[5];
uniform sampler2DArrayShadow maps;
uniform bool torch,bodycam,site,day;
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
vec3 sky(vec3 D){
 float v=sat(D.y*1.08);
 if((site||zone==3)&&day){
   float a=atan(D.z,D.x);
   float altitude=asin(clamp(D.y,-1.,1.));
   vec2 uv=vec2(.596-(a+2.715)/6.283185,.5-max(-.22,altitude*(.54+.46*smoothstep(.4,1.571,altitude)))/3.141592);
   vec3 env=textureLod(horizon,uv,skyLod).rgb;
   vec3 bright=min(vec3(18.),env*vec3(.627,.51,.435));
   vec3 overcast=vec3(.45,.58,.71)*(.69+.35*sqrt(min(1.8,env.g)));
   return mix(bright,overcast,rainfall);
 }
 if(!site&&zone!=3&&era==2)return mix(vec3(2.13,2.23,2.3),vec3(.48,.76,1.),v);
 return mix(era==1?vec3(.095,.056,.043):vec3(.023,.048,.08),vec3(.003,.009,.02),v);
}
float fire(){return 1.+.095*sin(time*9.)+.076*sin(time*19.3)+.04*sin(time*27.3);}
vec3 fogColor(){
 return era==2?vec3(.175,.221,.252):era==1?vec3(.06,.029,.019):vec3(.046,.067,.095);
}
float shadow(int i,vec3 p,bool soft){
 vec4 q=lightVP[i]*vec4(p,1.);
 vec3 u=q.xyz/q.w*.5+.5;
 if(q.w<0.||u.z>1.||any(greaterThan(abs(u.xy-.5),vec2(.499))))return 0.;
 vec4 co=vec4(u.xy,float(i),u.z-(i==2?.00038:.000054));
 if(!soft)return texture(maps,co);
 vec4 e=vec4(.00034,.00013,0.,0.);
 return .25*(texture(maps,co+e)+texture(maps,co-e)+texture(maps,co+vec4(-e.y,e.x,0.,0.))+texture(maps,co+vec4(e.y,-e.x,0.,0.)));
}
float spot(vec3 L,vec3 direction,float start,float end){
 return smoothstep(start,end,dot(normalize(L),normalize(direction)));
}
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
`
export const material=`#version 300 es
`+common+`
in vec3 P,N,T;
in vec4 edgeDistance;
in vec2 uv;
flat in vec4 mat,col;
uniform sampler2DArray albedo,details,roughness;
uniform sampler2D signs,mirror;
uniform bool reflected,mapsReady;
vec4 microNormal(vec3 q){return mapsReady?texture(details,q):vec4(.5,.5,1.,1.);}
vec4 microRough(vec3 q){return mapsReady?texture(roughness,q):vec4(.56);}
uniform float mirrorY;
uniform vec3 localLamp;
`+terrain+groundMaterial+`
out vec4 result;
vec3 n,v,base,f0,r;
float metal,rough,nv;
vec3 direct(vec3 l,vec3 power){
 float nl=sat(dot(n,l));
 vec3 h=normalize(v+l);
 float nh=sat(dot(n,h));
 float a2=sq(sq(rough));
 float D=a2/(3.14159*sq(nh*nh*(a2-1.)+1.));
 float k=sq(rough+1.)*.125;
 float G=.25/(mix(nv,1.,k)*mix(nl,1.,k));
 vec3 F=f0+(1.-f0)*pow(1.-sat(dot(v,h)),5.);
 return (base*(1.-metal*.68)+min(F*(D*G),vec3(4.)))*power*nl;
}
vec3 local(vec3 at,vec3 rgb,float radius){
 vec3 l=at-P;float d=dot(l,l);
 return direct(normalize(l),rgb*sq(sat(1.-d/(radius*radius)))/(1.+d*.17));
}
float grid(float x,float spacing,float start){return start+spacing*round((x-start)/spacing);}
void main(){
 float kind=mat.x;
 if(reflected&&P.y<(site?(kind==46.?mirrorY:.13):mirrorY+.23))discard;
 if((kind==25.||kind==10.)&&P.y<.03&&site&&shoreAt(P.xz)>0.)discard;
 vec3 ng=normalize(N);
 v=normalize(eye-P);
 n=ng;
 metal=col.w;rough=mat.y;
 base=col.rgb;
 bool natural=site&&ng.y>.6&&(kind==25.||kind==46.||(kind==10.&&zone==0));
 if(kind==15.&&site){vec3 w=water(v);if(day)w*=vec3(1.01,.955,.9);result=vec4(mix(w,min(vec3(1.26),sky(-v)),1.-exp(-distance(eye,P)*((day?.0008:.00169)+rainfall*.0034)*.5)),1.);return;}
 if(site)survey(P.xz);
 if(natural){
   ground(P.xz,kind==46.?1.:mix(1.,col.g/(kind==25.?.576:.44),.08),base,n,rough);if(kind==46.)bank(P.xz,base,n,rough);
   metal=0.;
 }else if(kind<0.){
   float id=-1.-kind;
   vec2 u=(vec2(mod(id,8.),floor(id/8.))+mix(vec2(.003),vec2(.997),vec2(uv.x,1.-uv.y)))/vec2(8.,17.);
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
     float runoff=1.-smoothstep(.0,1.25,edge.y);
     float wash=texture(albedo,vec3(face*vec2(.594,.139),7.)).r;
     float erosion=era==2?smoothstep(.392,.537,.39*seep+.29*chips+.22*wash+.105*runoff+.019*panel):0.;
     float joint=max(seam.x,seam.y);
     base*=.582+grain*.422+.084*panel-.377*joint;
     if(kind==40.)base*=.72+.41*texture(albedo,vec3(face*.54+panel*.028,14.)).rgb;
     base=mix(base,vec3(.49,.437,.335)*(.36+chips),erosion*.876);
     if(era==2){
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
     float h=hash(floor(vec2(dot(P,normalize(T))*.636,P.y*.539)));
     vec3 bent=normalize(ng+.016*normalize(T)*edgeDistance.x+vec3(0.,.022*edgeDistance.y+.006*h,0.));
     vec3 ray=reflect(-v,bent);
     float grazing=pow(1.-sat(dot(ng,v)),4.);
     vec3 reflection=min(vec3(2.2),sky(ray));
     float trees=.058+.13*texture(albedo,vec3(vec2(dot(ray,normalize(T))*3.3,ray.y*2.3),10.)).g;
     vec3 horizon=mix(vec3(.097,.129,.069),reflection,smoothstep(trees-.12,trees+.044,ray.y));
     vec3 inside=mix(vec3(.014,.04,.057),vec3(.078,.125,.126),h);
     if(!day&&era!=2)inside+=vec3(.46,.265,.124)*(.21+h);
     vec3 front=inside*(.78+.48*dirt)+horizon*(.072+.28*grazing+.041*h);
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
     vec3 scale=texture(albedo,vec3(st*.621,4.)).rgb;
     float deposit=texture(albedo,vec3(st*.117,5.)).g;
     float age=era==2?1.:0.;
     float wet=age*smoothstep(.486,.538,deposit*.56+dirt*.44);
     vec2 panel=st*vec2(.928,.465);
     vec2 edge=abs(fract(panel)-.5)/max(fwidth(panel),vec2(.0014));
     float seam=deck?1.-smoothstep(.15,1.3,min(edge.x,edge.y)):0.;
     base*=deck&&era!=2?vec3(.734)+.392*surfaceColour:.233+surfaceColour*1.147+.335*dirt;
     base*=1.-.36*seam;
     if(era==2){
       float oxide=smoothstep(.367,.628,deposit+.23*scale.r-.223*dirt);
       if(deck)base=mix(base,vec3(.384,.284,.184)*(.459+scale.r+.39*dirt),oxide*.87);
       float mulch=1.-smoothstep(.576,.662,dirt*.9+deposit*.34+scale.r*.27);
       base=mix(base,vec3(.48,.53,.22)*texture(albedo,vec3(st*.564,16.)).rgb,mulch);
       wet*=1.-mulch;
     }
     vec2 g=microNormal(at).rg-.5;
     n=normalize(ng+vec3(g.x,0.,g.y)*(.45+age*.583)*(1.-.96*wet));
     float fine=texture(albedo,vec3(st*1.327,5.)).g;
     base*=.739+.66*fine-wet*.393;
     rough=mix(rough+.214*age,.116,wet);
   }else if(kind==42.){
     float thread=.51+.49*sin(dot(P,normalize(T))*566.)*sin(P.y*541.);
     base*=.65+.493*dirt+.13*thread/(1.+319.*fwidth(P.y));
     base+=vec3(.077,.049,.03)*pow(1.-sat(dot(v,ng)),3.);
   }else if(kind==38.){
     vec2 leaf=vec2(uv.x-uv.y+.5,1.5-uv.x-uv.y);
     vec4 twig=texture(signs,(vec2(4.,3.)+.12+.76*leaf)/vec2(8.,17.));
     if(twig.a<.47)discard;
     float vein=1.-smoothstep(.0,.07,abs(uv.x-.5));
     float hue=hash(floor(P.xz*6.));
     base*=(.6+.17*hue+.19*uv.y+.052*vein)*(.68+1.07*twig.g);
     n=normalize(ng+vec3(.03,.54,.09));
   }else if(kind==37.){
     vec2 slab=P.xz*.51;
     vec2 gap=abs(fract(slab)-.5);
     float seam=smoothstep(.489,.499,max(gap.x,gap.y));
     vec3 at=vec3(P.xz*.34,14.);
     // The dithering hash alternates on whole numbers and drew a chessboard.
     float tone=fract(sin(dot(floor(slab),vec2(12.9898,78.233)))*43758.5453);
     vec3 finish=texture(albedo,at).rgb;
     vec2 grain=microNormal(at).rg*2.-1.;
     base=mix(vec3(.59,.49,.42),vec3(.628,.594,.526),tone*(era==2?.3:.5));
     base*=.23+.96*finish+.23*dirt;
     base*=1.-.43*seam/(1.+fwidth(slab.x)*42.);
     n=normalize(ng+vec3(grain.x,0.,grain.y)*.57);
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
     float loss=smoothstep(.42,.76,streak*.78+dirt*.33+waterline*.16);
     float rib=cos(q.x*38.88)*smoothstep(18.14,18.32,P.y)/(1.+33.*fwidth(q.x));
     base*=.436+.66*alb+.116*dirt-.26*joint+.118*rib;
     base*=.83+.17*smoothstep(-.01,.48,fract(P.y/3.05));
     if(era==2){
       float peak=texture(albedo,vec3(q*vec2(.53,.084),5.)).g;
       float runoff=smoothstep(.32,.68,peak*.46+dirt*.34+waterline*.32);
       base=mix(base,base*vec3(.282,.263,.229),min(1.,loss*.64+runoff*.56));
     }
     vec2 grain=microNormal(vec3(q*.304,15.)).rg-.5;
     n=normalize(ng+(T*grain.x+cross(ng,T)*grain.y)*.68);
   }else if(kind==36.){
     float var=hash(floor(vec2(dot(P,T)*.858,P.y/3.05)));
     vec3 incident=reflect(-v,ng);
     incident.y+=.013*(dirt-.42);
     vec3 tint=min(vec3(1.64),sky(incident));
     float grazing=pow(1.-sat(dot(v,ng)),4.);
     float shade=(.026+var*.049+.26*grazing)*(.24+dirt);
     vec3 rgb=vec3(.017,.026,.031)+tint*shade;
     if(era==2)rgb*=.18+.78*var;
     else rgb*=.79+.38*smoothstep(.0,.6,fract(P.y/3.05));
     if(!day&&era!=2&&var>.48)rgb+=vec3(.39,.235,.107);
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
       vec3 bars[8]=vec3[8](vec3(.92),vec3(.92,.77,.094),vec3(.055,.78,.83),vec3(.04,.71,.18),vec3(.73,.069,.65),vec3(.91,.12,.07),vec3(.041,.17,.81),vec3(.085));
       int band=int(clamp(floor((warp.x+1.)*4.),0.,7.));
       vec3 rgb=bars[band];
       if(warp.y<-.49)rgb=vec3(.094+float(band)*.114);
       if(length(warp*vec2(1.32,1.))<.39)rgb=vec3((abs(warp.y)<.016||abs(warp.x)<.012)?.058:.79);
       rgb=mix(rgb,vec3(interference),.156)*(.91+.42*line+.084*sin(time*21.+warp.y*4.));
       result=vec4(rgb*fade*1.67,1.);return;
     }
     base*=.67+.33*fade;
     n=normalize(ng+vec3(.12*pos.x,.128*pos.y,.07*pos.x));
   }else if(kind==26.){
     vec3 wood=texture(albedo,vec3(q*mat.w,17.)).rgb;
     base*=wood*1.62;
     n=normalize(ng+vec3(.028,0.,.014)*(wood.g-.46));
     rough=clamp(rough+.38*(wood.g-.44),.22,.73);
   }else if(kind==27.){
     float band=sin(67.*q.y+7.1*texture(albedo,vec3(q*vec2(.12,.71),3.)).r);
     float grain=texture(albedo,vec3(q*vec2(.146,1.24),4.)).r;
     base*=.76+.072*band+.77*grain;
   }else if(kind==28.){
     vec2 f=sin(926.*q);
     base*=.8+(.094*f.x+.116*f.y)/(1.+190.*fwidth(q.y))+.34*dirt;
     rough=.82;
   }else if(kind==29.){
     vec2 f=q*vec2(4.2,2.87);
     float leaf=abs(cos(f.x*6.28)+sin(f.y*6.28));
     base*=.692+.42*dirt+.057*smoothstep(.94,1.14,leaf);
   }
   if(era==2&&kind<31.){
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
   if(kind>18.5){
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
       if(!day&&era!=2&&shade>.67)windowColor=vec3(1.26,.903,.472);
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
     base*=.74+.34*patina+.074*fold/(1.+22.*fwidth(u));
     base*=.87+.13*smoothstep(.006,.026,abs(fract(surf.y*.261)-.5));
     n=normalize(ng+.052*T*fold);
   }else if(kind<14.5){
     vec2 g=surf/vec2(1.83,1.55),id=floor(g),edge=abs(fract(g)-.5);
     float pane=1.-smoothstep(.447,.496,max(edge.x,edge.y));
     float light=hash(floor(id*vec2(.32,.5)));
     base=mix(vec3(.235),mix(base,vec3(.45,.56,.61),.32*hash(id)),pane)*(.83+.42*patina);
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
   float grain=dot(tex,vec3(.32,.55,.13))/lum[int(kind)];
   float strength=(kind==2.||kind==9.)?.31:kind==4.?.57:.77;
   base*=mix(1.,clamp(grain,.16,1.75),strength);
   vec3 map=microNormal(coord).xyz*2.-1.;
   vec3 t=normalize(T),bi=cross(ng,t);
   n=normalize(ng+(t*map.x-bi*map.y)*((kind==1.||kind==9.)?.32:kind==2.?.21:.73));
   rough+=.45*(microRough(coord).r-.56);
   vec2 puv=abs(ng.y)>.6?P.xz:vec2(P.x+P.z,P.y);
   float dirt=texture(albedo,vec3(puv*.133,7.)).r;
   base*=mix(.59,1.24,dirt);
   if((!site&&era>0&&(zone!=3||era==2))||(site&&era==2&&kind!=10.)){
    float grime=texture(albedo,vec3(puv*.22,4.)).g;
    float mask=1.-smoothstep(.095,.33,grime);
    base=mix(base,vec3(.245,.171,.112)*(.45+dirt),mask*(era==2?.69:.36));
    rough+=mask*.25;
   }
 }
 if(site&&kind==13.){
    float u=abs(ng.x)>.64?P.z:P.x;
    float seam=abs(fract(u*.254)-.5);
    float ripple=sin(u*21.);
    base*=.88+.12*smoothstep(.001,.011,seam)+.058*ripple/(1.+fwidth(u)*18.);
    base*=.85+.14*hash(floor(vec2(u*.254-.5,P.y*.121)));
  }
 if(site&&zone==0&&kind==12.&&P.y<-.07){
   // Canal lining: slab joints, run-off streaks, then algae and wet concrete above the water.
   float along=abs(ng.x)>abs(ng.z)?P.z:P.x,j=abs(fract(along/3.)-.5),grime=vnoise(vec2(along*1.7,P.y*.5))*.6+vnoise(vec2(along*6.,P.y*.8))*.4;
   base*=(.5+.36*grime)*(1.-.5*smoothstep(.485,.495,j)/(1.+fwidth(along)*9.));
   float tide=smoothstep(-.95,-1.35,P.y+.22*(grime-.5));
   base=mix(base,base*vec3(.3,.36,.24),tide);rough=mix(rough,.35,smoothstep(-1.35,-1.55,P.y));
 }
 if(site&&zone==2&&era==2&&!natural&&kind>=0.&&ng.y>.9&&P.y<.32&&kind!=38.)overgrown(P.xz,base,n,rough);
 // Round highlights at small architectural edges in the near field.
 if((zone==3||site)&&kind>=0.&&kind!=38.&&distance(P,eye)<18.&&abs(ng.y)<.99){
   vec2 reach=edgeDistance.zw-abs(edgeDistance.xy);
   vec2 aa=fwidth(edgeDistance.xy);
   vec2 lip=1.-smoothstep(vec2(0.),.008+min(aa,vec2(.002)),reach);
   vec2 bevel=sign(edgeDistance.xy)*lip/(1.+aa*107.);
   n=normalize(n+.55*(T*bevel.x+cross(ng,T)*bevel.y));
   rough+=.046*length(bevel);
 }
 rough=clamp(rough,.18,.97);
 base=pow(max(base,vec3(.001)),vec3(2.2));
 nv=sat(dot(n,v));r=reflect(-v,n);
 f0=mix(vec3(.045),base,metal);
 vec3 F=f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-nv,5.);
 bool wing=!site&&P.z>=29.18&&P.z<46.27&&P.x> -21.07&&P.x<21.28&&P.y>=-25.79&&P.y< -14.35;
 bool pump=wing&&P.x< -3.2;
 bool hall=zone==0&&!site&&P.z<22.17&&P.y>=-.39;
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
   if(dist<226.)outsideShadow=mix(shadow(2,P+ng*.117,true),1.,smoothstep(165.,226.,dist));
   if(dist<54.)outsideShadow=mix(shadow(1,P+ng*.044,true),outsideShadow,smoothstep(41.,54.,dist));
   float night=day?0.:1.;
   env=sky(r);
   ambient=(day?vec3(.103,.156,.216):vec3(.066,.108,.163))*(.74+.38*n.y);
   incoming+=direct(sunDir(),(day?vec3(2.62,1.68,.95):vec3(.127,.18,.28))*outsideShadow*(1.-rainfall*.94));
   if(kind==38.){
     env*=.034;
     ambient+=vec3(day?.19:.015);
     incoming+=base*(day?.22:.021)*(.69+.31*outsideShadow);
   }
   if(zone==0&&P.z>53.25&&P.z<103.71&&P.x> -124.&&P.x<626.&&y<32.32){
      ambient=day?vec3(.268,.32,.363):vec3(.112,.144,.153);
      env=ambient*1.82;
      if(era!=2)incoming+=local(vec3(grid(P.x,12.,-118.),29.13,P.z<78.5?66.5:90.5),cold*23.,29.);
      if(day)incoming+=direct(normalize(vec3(-.6,1.1,2.4)),vec3(1.3,1.38,1.41)*smoothstep(78.,104.,P.z));
   }else if(zone==2){
      if(day){
        incoming+=direct(normalize(vec3(.3,.26,1.)),vec3(.147,.105,.064));
      }else{
        ambient+=vec3(.036,.042,.065);
      }
   }else if(!day){
      float z=abs(P.z+99.)<abs(P.z-131.)?-99.:P.z>391.?479.:P.z>218.?298.:131.;
      if(P.x<894.&&P.x> -205.)incoming+=local(vec3(grid(P.x,36.,0.),11.,z),warm*27.,28.);
      if(abs(P.z+36.)<35.)incoming+=local(vec3(grid(P.x,24.,3.),8.,-41.),warm*11.,22.);
      if(era==1){
       vec3 l=vec3(0.,63.,0.)-P;
       incoming+=direct(normalize(l),vec3(5400.,800.,135.)*fire()/(dot(l,l)+180.));
      }
   }
   if(kind<=-29.&&kind>=-32.){
     float through=pow(sat(dot(-v,sunDir())),3.);
     ambient*=.7+.51*uv.y;
     if(day)incoming+=base*vec3(1.13,.93,.61)*(.07+outsideShadow*(.22+.76*through));
     env*=.076;
   }
   if(natural){env*=.25;ambient*=mix(1.12,.74,crownAt(P.xz).x);}
   if(kind>18.5&&kind<20.5){
      env*=.36;
      if(day&&rough<.32)env=mix(env,sky(normalize(r+vec3(0.,.12,0.))),.53);
   }
   if(kind>14.5&&kind<18.5)env=sky(normalize(r+vec3(0.,.14,0.)))*1.81;
   if(kind==14.&&day)env*=.46+.15*outsideShadow;
   if(kind==44.||kind==45.)env*=mix(.448,.069,smoothstep(.22,.75,rough))*(.51+.49*outsideShadow);
   if(kind==43.)env*=.22+.38*outsideShadow;
   if(kind==27.&&zone==2&&P.z< -144.&&P.z> -310.&&P.x> -90.&&P.x<35.){
     env*=.3;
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
   ambient=(day?vec3(.175,.228,.284):vec3(.026,.044,.075))*(.81+.38*n.y);
   ambient+=glow*(.058+.059*fall)*alive;
   ambient*=contact*(.75+lightMix.x*.36);
   env=ambient*1.35;
   if(day){
    incoming+=direct(sunDir(),vec3(4.17,2.86,1.56)*beam*optics.z*(1.-rainfall*.95));
    incoming+=direct(normalize(vec3(-.13,.89,.56)),vec3(.075,.106,.136));
    ambient+=glow*.096*beam;
   }
   if(l.y>0.&&alive>.5){
     float vis=mix(.16,shadow(4,P+ng*.026,true),smoothstep(.24,.51,normalize(l).y));
     incoming+=local(localLamp,glow*(day?2.38:4.2)*(.129+.871*vis),10.);
   }
   if(tvSet.w>.5)incoming+=local(tvSet.xyz+vec3(0.,.05,0.),vec3(.24,.41,.58),2.42);
   if(stage.w<0.&&P.x< -1.05&&P.z>1.86&&P.z<29.46){
     vec3 q=P-stage.xyz;
     float spill=1.-smoothstep(1.,22.,abs(q.x));
     ambient+=vec3(.134,.071,.044)*spill*(.55-.35*n.y)*alive;
     if(alive>.5){
       vec3 source=stage.xyz+vec3(4.33,9.78,clamp(grid(q.z,4.52,0.),-7.,7.));
       float light=smoothstep(.73,.974,dot(normalize(P-source),normalize(vec3(-.83,-1.,0.))));
       incoming+=local(source,vec3(36.,16.,6.)*light,18.);
       incoming+=local(stage.xyz+vec3(.18,1.03,clamp(grid(q.z,1.67,0.),-8.,8.)),vec3(2.62,1.29,.66),5.42);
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
   if(day&&distance(P,eye)<35.){
     // Indirect skylight through the nearest window in the current room.
     vec3 toWindow=dayWindow.xyz-P;
     float falloff=sat(1.-length(toWindow)/max(dayWindow.w,.02));
     if(falloff>0.&&dayWindow.w>.5){
       float facing=.42+.58*sat(dot(n,normalize(toWindow)));
       ambient+=vec3(.295,.37,.465)*facing*falloff*falloff*lightMix.x;
       // A broad upward bounce from the patch of floor beside the window.
       ambient+=vec3(.174,.125,.079)*falloff*(.54-.46*n.y)*lightMix.x;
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
   float lit=era==1?.44:era==2?.32:1.;
   ambient=vec3(.16,.22,.26)*(.78+.28*n.y)*(.5+.5*smoothstep(.01,.88,y))*lit;
   ambient+=tint*.079*lit*lightMix.x;
   env=ambient*1.93;
   if(lamp.y>.04){
     float vis=shadow(4,P+ng*.034,true);
     incoming+=local(localLamp,tint*4.8*lit*(.14+.86*vis),11.);
   }
   vec3 overhead=vec3(grid(P.x,5.,.5),localLamp.y,grid(P.z,5.,.5));
   incoming+=local(overhead,tint*2.2*lit,10.);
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
     incoming+=direct(normalize(westRay),dusk*(8.71*optics.z*beam));
     float bounce=sat(1.-abs(P.x-2.68)*.099)*sat(1.-abs(y)*.063);
     ambient+=vec3(.081,.042,.017)*bounce*lightMix.x*optics.z;
     env+=dusk*pow(sat(dot(r,normalize(westRay))),15.)*beam*1.47*optics.z;
   }else if(era==1){
     ambient*=.33;env*=.17;
     incoming+=local(vec3(1.8,3.06,3.4),vec3(38.,5.3,.54)*fire(),21.);
     incoming+=local(vec3(-5.,1.68,-3.7),vec3(17.,2.4,.4)*fire(),11.);
     incoming+=local(vec3(10.61*sign(P.x),5.28,grid(P.z,11.5,-1.)),vec3(9.,.48,.11),8.);
     incoming+=local(vec3(0.,4.,21.1),vec3(8.,.4,.056),9.);
     incoming+=local(vec3(0.,14.,-2.),vec3(.87,1.47,2.98),26.);
     env+=vec3(2.,.33,.06)*sat(1.-pit*.061);
   }else{
     ambient*=.45+1.26*sat(1.-pit*.061);
     incoming+=direct(sunDir(),vec3(4.83,4.02,2.92)*shadow(2,P+ng*.038,true));
     incoming+=direct(normalize(vec3(1.,24.,2.)-P),cold*.69*sat(1.-pit*.058));
     env*=1.74;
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
 if(!site&&!reflected&&ng.y>.95&&abs(y-mirrorY)<.32&&rough<.79){
    vec2 u=gl_FragCoord.xy/screen+clamp(n.xz*.053,vec2(-.014),vec2(.014));
    vec3 reflectedLight=textureLod(mirror,u,clamp(rough*5.+.32,1.,4.6)).rgb;
    float amt=(1.-smoothstep(.51,.78,rough))*(1.-smoothstep(.23,.31,abs(y-mirrorY)));
    env=mix(env,reflectedLight,amt);
 }
 if(site||zone==3)ambient*=mix(vec3(1.),vec3(.83,.94,1.04),rainfall);
 vec3 c=base*ambient*(1.-.51*metal)+incoming+F*env*(1.-rough*.58);
 float dry=1.;
 if(site&&rainfall>.01&&ng.y>.86&&P.y<.41&&kind>=0.&&!natural&&kind!=25.&&kind!=10.
    &&!(zone==0&&P.z>53.25&&P.z<103.71&&P.x> -124.&&P.x<626.)){
    float pools=texture(albedo,vec3(P.xz*.168,5.)).r;
    float fleck=texture(albedo,vec3(P.xz*.72,7.)).g;
    float wetness=smoothstep(.404,.628,pools+.17*fleck);
    float rings=texture(albedo,vec3(P.xz*1.93+time*.043,3.)).g;
    wetness*=.63+.36*rings;
    dry=1.-rainfall*wetness;
    float grazing=pow(1.-sat(dot(v,ng)),4.);
    vec3 sheen=sky(normalize(reflect(-v,mix(n,ng,.67))));
    c=mix(c,c*.53+min(sheen,vec3(1.36))*(.06+.68*grazing)*wetness,rainfall);
 }
 if(abs(ng.y)<.3&&abs(P.y-mirrorY)<.84)c*=.57+.43*smoothstep(.0,.84,abs(P.y-mirrorY));
 if(site){
    if(kind==10.&&!natural){
     float wear=texture(albedo,vec3(P.xz*.0097,5.)).g;
     c*=.57+.62*wear;
     c=mix(c,vec3(.135,.094,.067)*(day?1.:.066),.5*smoothstep(.57,.85,wear));
    }
    if((kind==0.||kind==3.||kind==13.)&&abs(n.y)<.65){
      float streak=texture(albedo,vec3(vec2(P.x+P.z,P.y*.32)*.075,7.)).r;
      c*=.50+.63*streak;
      c*=.71+.29*smoothstep(.1,2.8,P.y);
    }
 }
 c+=base*mat.z*(site&&day?.057:hall&&era==0?.39:1.);
 if(!site&&!hall)c*=vec3(.78,.78,.84);
 if(site&&day)c*=vec3(1.01,.955,.9);
 float dist=distance(eye,P);
 float density=era==1?.016:era==0?.0044:.008;
 if(!hall&&!outside)density*=.36;
 if(site||zone==3)density=(day?.0008:.00169)+rainfall*(site?.0034:.0015);

 c=mix(c,outside?min(vec3(1.26),sky(-v)):fogColor(),1.-exp(-dist*density*(outside?.5:1.)));
 result=vec4(min(c,vec3(30.)),reflected?1.:dry);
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
   float t0=max(0.,dot(vec3(0.,81.,0.)-eye,d));
   vec3 smoke=vec3(0.);
   float remain=1.;
   for(int j=0;j<43;j++){
     float t=max(.05,t0-122.)+(float(j)+fract(hash(gl_FragCoord.xy)+time*4.))*6.;
     if(t>dist)break;
     vec3 p=eye+t*d;
     if(p.y<44.)continue;
     vec3 q=p-vec3(0.,47.,0.);
     q.x-=.36*q.y;
     float f=noise(q*.053-vec3(.12,.51,0.)*time)+.52*noise(q*.153-time*.36);
     float a=sat(1.-length(q.xz)/(27.+max(0.,q.y)*.3))*smoothstep(.22,1.2,f)*.67*(1.-smoothstep(82.,172.,q.y));
     float burn=pow(sat(1.-q.y*.031),3.)*f;
     smoke+=remain*a*(vec3(.022,.022,.021)+vec3(10.,1.23,.093)*burn*fire());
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
   result=vec4(vec3(1.,.681,.38)*light*(zone==3?.00207+.0067*forwardScatter:.000403+.00221*forwardScatter)*optics.w*(1.-rainfall*.94),1.);return;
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
    haze+=vec3(1.,.594,.257)*shaft*phase*optics.z*optics.w*.023*stepLength;
    if(a>0.)haze+=vec3(.60,.79,1.)*stepLength*(a*.32*shadow(0,p,false)/(39.+dot(l,l)));
    l=vec3(10.3,18.8,-11.7)-p;
    a=spot(l,vec3(.79,1.,-.62),.93,.997);
    if(a>0.)haze+=vec3(1.,.695,.35)*stepLength*(a*.29*shadow(1,p,false)/(39.+dot(l,l)));
  }else if(era==2){
    haze+=vec3(.012,.011,.009)*optics.w*stepLength*shadow(2,p,false);
  }else{
    vec3 q=p-vec3(2.,0.,3.);
    q.x+=.17*q.y;
    float f=noise(q*vec3(.49,.32,.49)-vec3(0.,time*.72,0.))+.45*noise(q*1.45-vec3(0.,time*1.4,0.));
    float density=sat(1.14-length(q.xz)*.145)*smoothstep(.22,1.18,f);
    float flame=pow(sat(1.-p.y*.115),4.)*smoothstep(.48,1.2,f+.14);
    haze+=trans*stepLength*density*(vec3(.021,.015,.013)+vec3(2.84,.293,.014)*flame+vec3(2.,1.2,.28)*flame*flame);
    trans*=exp(-density*stepLength*.27);
  }
 }
 result=vec4(haze,trans);
}`
export const bloom=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 result;
uniform sampler2D frame;
uniform float level;
uniform vec2 axis;
void main(){
 vec3 c=vec3(0.);
 float w=0.;
 for(int i=-6;i<=6;i++){
  float a=exp(-float(i*i)*.089);
  vec3 s=textureLod(frame,uv+axis*float(i),level).rgb;
  if(level>0.)s=max(s-vec3(.72),vec3(0.));
  c+=s*a;w+=a;
 }
 result=vec4(c/w,1.);
}`
export const adapt=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 result;
uniform sampler2D frame,previous;
uniform float dt;
void main(){
 float l=0.;
 for(int i=0;i<16;i++){
  vec2 p=(vec2(i%4,i/4)+.5)*.25;
  l+=log(.024+dot(textureLod(frame,p,6.).rgb,vec3(.2126,.7152,.0722)));
 }
 float goal=clamp(.169/exp(l/16.),.45,1.7);
 float old=texture(previous,uv).r;
 result=vec4(mix(old,goal,1.-exp(-dt*(goal>old?1.35:3.))),0.,0.,1.);
}`
export const final=`#version 300 es
`+common+`
in vec2 uv;
out vec4 result;
uniform sampler2D frame,ztex,atmos,soft,exposure,history;
uniform float blend;
vec3 viewPos(vec2 u){
 u=(floor(u*screen)+.5)/screen;
 return vec3((u*2.-1.)*fov,-1.)*depthAt(texture(ztex,u).r);
}
float ao(vec2 u,vec3 p,out vec3 bounce){
 bounce=vec3(0.);
 vec2 ex=vec2(1./screen.x,0.),ey=vec2(0.,1./screen.y);
 vec3 l=p-viewPos(u-ex),r=viewPos(u+ex)-p;
 vec3 a=p-viewPos(u-ey),b=viewPos(u+ey)-p;
 vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(a.z)<abs(b.z)?a:b));
 if(p.z< -65.)return 1.;
 float occ=0.,contact=0.;
 float angle=hash(floor(gl_FragCoord.xy)+fract(time)*123.) *6.283;
 vec2 v=vec2(cos(angle),sin(angle));
 for(int i=0;i<15;i++){
   float t=(float(i)+.5)/15.;
   vec2 offset=v*(.018+t*t*.92)/(-p.z*2.*fov);
   vec3 dir=viewPos(u+offset)-p;
   float dist=length(dir);
   float form=max(0.,(dot(n,dir)-.0025)/max(.001,dist)-.095)*(1.-smoothstep(.2,1.5,dist));
   occ+=form;
     contact+=form*(1.-smoothstep(.04,.38,dist));
   if(i%3==2&&form>0.)bounce+=min(vec3(1.25),textureLod(frame,u+offset,2.).rgb)*form;
   v=mat2(-.73737,-.67549,.67549,-.73737)*v;
 }
 return clamp(1.-occ*.121-contact*.056,.175,1.);
}
// Trace the reflected ray only on wet patches of pavement. A miss leaves
// the sky probe untouched. This does not submit the city geometry twice.
vec3 puddle(vec3 c,vec3 p,float weight){
 vec3 pos=vec3(p.xy,-p.z);
 vec3 dir=normalize(axes*pos);
 if(dir.y>-.016||dir.y<-.68||pos.z>68.)return c;
 vec3 delta=transpose(axes)*reflect(dir,vec3(0.,1.,0.));
 float dist=.35,stepSize=.31;
 for(int j=0;j<17;j++){
   stepSize*=1.34;dist+=stepSize;
   vec3 hit=pos+delta*dist;
   vec2 u=.5+.5*hit.xy/(hit.z*fov);
   if(max(abs(u.x-.5),abs(u.y-.5))>.496||hit.z<.1)break;
   float z=depthAt(textureLod(ztex,u,0.).r);
   if(z<hit.z){
     if(z>hit.z-stepSize-1.2&&z>pos.z+.24){
       vec3 corrected=pos+delta*max(.1,dist-(hit.z-z)/max(.3,delta.z));
       u=.5+.5*corrected.xy/(corrected.z*fov);
       vec2 ripple=sin(vec2(pos.x*23.+pos.z*4.,pos.z*8.4)+time*1.74);
       u+=ripple*vec2(.00059,.00129);
       vec3 reflected=textureLod(frame,u,1.47+1.91*(1.-weight)).rgb;
       float edge=1.-smoothstep(.41,.49,max(abs(u.x-.5),abs(u.y-.5)));
       return mix(c,reflected,weight*edge*(.18+.76*pow(1.+dir.y,3.)));
     }
     break;
   }
 }
 return c;
}
vec3 film(vec3 x){
 x=max(vec3(0.),x-.006);
 return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
}
void main(){
 vec2 q=uv*2.-1.;
 float rr=dot(q,q);
 // Barrel distortion on the overscanned body camera. Corners remain inside the render target.
 vec2 u=.5+q*mix(.499,.422+.031*rr+.003*rr*rr,optics.x);
 vec3 p=viewPos(u);
 vec3 bounce;
 float occlusion=ao(u,p,bounce);
 vec2 ab=q*rr*(.00005+.00048*optics.x);
 vec3 c=texture(frame,u).rgb;
 c.r=texture(frame,u+ab).r;
 c.b=texture(frame,u-ab).b;
 if(site&&rainfall>.035){
   float water=1.-texture(frame,u).a;
   if(water>.08)c=puddle(c,p,water);
 }
 // Close the hairline between the last ground pixel and the painted sky.
 float back=p.z;if(site&&p.z<-2500.)for(int i=0;i<4;i++)back=min(back,viewPos(u+vec2(0.,float(i-2)+.5)/screen).z);
 if(back<(site?-4900.:-1010.)){
   vec3 d=ray(u);
   c=sky(d);
   if((site||zone==3)&&day){c+=vec3(9.,6.,3.)*(1.-rainfall)*pow(sat(dot(d,sunDir())),450.);}else{
   vec2 co=(d.xz+vec2(.001*time,0.))/max(.04,d.y+.09);
   float clouds=0.;
   float size=.51;
   for(int i=0;i<6;i++){
     vec2 h=floor(co),t=smoothstep(vec2(0.),vec2(1.),fract(co));
     clouds+=size*mix(mix(hash(h),hash(h+vec2(1.,0.)),t.x),mix(hash(h+vec2(0.,1.)),hash(h+1.),t.x),t.y);
     co=mat2(1.72,1.25,-1.25,1.72)*co;size*=.49;
   }
   c=mix(c,(site||zone==3?day:era==2)?vec3(1.07,1.17,1.3):vec3(.063,.079,.098),smoothstep(.34,.85,clouds));
   if(site||zone==3?day:era==2)c+=vec3(2.32,2.28,2.21)*(1.-rainfall)*pow(sat(dot(d,sunDir())),56.);
   }
 }
 vec3 bloomLight=texture(soft,u).rgb;
 vec2 delta=1.6/screen;
 vec4 fog=texture(atmos,u)*.4;
 for(int i=0;i<4;i++){
   vec2 duv=(vec2(i%2,i/2)*2.-1.)*delta;
   fog+=texture(atmos,u+duv)*.15;
 }
 c=(c*occlusion+.125*lightMix.x*sqrt(max(c,vec3(0.)))*bounce)*fog.a+fog.rgb;
 c+=(bloomLight*.22+textureLod(soft,u,2.8).rgb*.117)*lightMix.y;
 float gain=texture(exposure,vec2(.5)).r;
 if(site&&day)gain*=.874;
 c*=gain*exp2(optics.y)*(1.027-(.087+.105*optics.x)*rr-.025*rr*rr);
 c=film(c*vec3(.958,1.,1.035));
 c=mix(vec3(dot(c,vec3(.23,.69,.08))),c,.94);
 c=pow(c,vec3(.466));
 c*=vec3(1.018,1.003,.974);
 result=vec4(mix(c,texture(history,uv).rgb,blend),1.);
}`

export const present=`#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D source;
uniform float time;
uniform vec2 pixel;
uniform bool bodycam;
uniform float noiseLevel;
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
 c+=.26*(c-d);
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
uniform float time,rainfall;
uniform int zone;
out float opacity;
float rand(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){
 float i=float(gl_VertexID/2);
 float tip=float(gl_VertexID&1);
 vec3 cell=vec3(28.,18.,28.);
 vec3 pos=vec3(rand(i+.103),rand(i+51.9),rand(i+827.9))*cell;
 vec3 vel=vec3(1.48+sin(time*.31),-8.8-3.1*rand(i+317.),.54);
 vec3 d=mod(pos+time*vel-eye+.5*cell,cell)-.5*cell;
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
