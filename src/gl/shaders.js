import { list, names, layerOf, id, LAYERS } from '../materials.js'
const f = v => { const s = String(+v.toFixed(5)); return s.includes('.') || s.includes('e') ? s : s + '.' }
const N = names.length
const table = `const vec4 MA[${N}]=vec4[${N}](${names.map((n, i) => `vec4(${f(layerOf[i])},${f(1 / list[n][1])},${f(list[n][2])},${f(list[n][3])})`)});
const float MR[${N}]=float[${N}](${names.map(n => f(list[n][4]))});`
const BASE = 'precision highp float;precision highp int;precision highp sampler2DShadow;precision highp sampler2DArray;\n'
let head = BASE + '#define SCHATTEN sampler2DShadow\n#define hell(s,p) texture(s,p)'
// Ersatz, falls der Grafiktreiber den Tiefenvergleich nicht beherrscht (iOS-Simulator): vier Nachbarn selbst vergleichen.
export const ownShadows = () => { head = BASE + `#define SCHATTEN highp sampler2D
float hell(highp sampler2D s,vec3 p){vec2 q=p.xy*vec2(textureSize(s,0))-.5,f=fract(q);ivec2 i=ivec2(floor(q)),m=textureSize(s,0)-1;vec4 d;for(int k=0;k<4;k++)d[k]=step(p.z,texelFetch(s,clamp(i+ivec2(k&1,k>>1),ivec2(0),m),0).r);return mix(mix(d.x,d.y,f.x),mix(d.z,d.w,f.x),f.y);}` }
// Gemeinsame Bilddaten, Aufbau in renderer.js (frame.set)
const FRAME = `layout(std140) uniform F{mat4 vp,sh0,sh1;vec4 eye,sunD,sunC,fogC,fogP,grade,tint,lift,box0,box1,size,clipP,grass,sky0,sky1;};`
const NOISE = `float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}`
const TONE = `vec3 film(vec3 c){c*=grade.x;c=max(c,0.);vec3 x=c*(2.51*c*.36+.03*.6)/(c*(2.43*c*.36+.59*.6)+.14);float l=dot(x,vec3(.3,.59,.11));x=mix(vec3(l),x,grade.y);x=(x-.4)*grade.z+.4;x=x*tint.rgb+lift.rgb;return sqrt(clamp(x,0.,1.));}`
const FOG = `vec3 haze(vec3 c,vec3 w){vec3 d=w-eye.xyz;float L=length(d);vec3 v=d/max(L,1e-3);float h=fogP.x;float a=exp(-max(eye.y,0.)/h),k=v.y*L/h;float od=fogC.w*L*a*(abs(k)>1e-3?(1.-exp(-k))/k:1.);float g=1.-exp(-od);vec3 f=mix(fogC.rgb,sunC.rgb*.7,pow(max(dot(v,sunD.xyz),0.),6.)*fogP.y);return mix(c,f,g);}`

const shadow = q => `uniform SCHATTEN uS0,uS1;
float sun(vec3 w,vec3 n){
 float nl=dot(n,sunD.xyz);if(nl<=0.)return 0.;
 vec3 o=w+n*mix(.12,.03,nl);
 ${q > 0 ? `vec3 a=(sh1*vec4(w+n*.03,1.)).xyz;if(sunD.w>.5&&all(lessThan(abs(a-.5),vec3(.48)))){
  float s=0.,r=1./float(textureSize(uS1,0).x);${q > 1 ? `float an=h12(gl_FragCoord.xy)*6.28;mat2 R=mat2(cos(an),sin(an),-sin(an),cos(an));for(int i=0;i<10;i++){float t=(float(i)+.5)/10.,b=float(i)*2.4;s+=hell(uS1,vec3(a.xy+R*vec2(cos(b),sin(b))*sqrt(t)*r*2.6,a.z-.0004));}return s*.1;`
  : `s=hell(uS1,vec3(a.xy+vec2(-.7,-.3)*r,a.z-.0005))+hell(uS1,vec3(a.xy+vec2(.7,.3)*r,a.z-.0005))+hell(uS1,vec3(a.xy+vec2(-.3,.7)*r,a.z-.0005))+hell(uS1,vec3(a.xy+vec2(.3,-.7)*r,a.z-.0005));return s*.25;`}}` : ''}
 vec3 b=(sh0*vec4(o,1.)).xyz;if(any(greaterThan(abs(b-.5),vec3(.499))))return 1.;
 ${q > 0 ? `float r=.8/float(textureSize(uS0,0).x);return .25*(hell(uS0,vec3(b.xy+vec2(-r,-r*.4),b.z-.0006))+hell(uS0,vec3(b.xy+vec2(r,r*.4),b.z-.0006))+hell(uS0,vec3(b.xy+vec2(-r*.4,r),b.z-.0006))+hell(uS0,vec3(b.xy+vec2(r*.4,-r),b.z-.0006)));` : `return hell(uS0,vec3(b.xy,b.z-.0008));`}
}`
const WIND = `vec3 sway(vec3 w,float k,float ph){float t=eye.w,g=grade.w;float a=sin(t*1.1+w.x*.07+w.z*.05+ph)*.6+sin(t*2.7+w.x*.31-w.z*.21+ph*3.)*.4;return w+vec3(a,-abs(a)*.15,a*.6)*k*g;}`

// Hauptmaterial. INST: Instanzen, LEAF: Pflanzenkarten, TRANS: Glas, Schild, Strahl
export const surface = (q, { INST, LEAF, TRANS } = {}) => [`#version 300 es
${head}
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in int m;layout(location=3) in vec4 c;layout(location=4) in vec2 t;layout(location=5) in vec3 l;
${INST ? 'layout(location=6) in vec4 i0;layout(location=7) in vec4 i1;layout(location=8) in vec4 i2;layout(location=9) in vec3 il;layout(location=10) in vec4 ic;' : ''}
${FRAME}
${table}
${LEAF ? WIND : ''}
out vec3 W,Nn;out vec4 C;out vec2 T;out vec3 L;flat out vec4 M;flat out ivec2 I;
void main(){
 vec4 q=vec4(p,1.);
 ${INST ? `W=vec3(dot(i0,q),dot(i1,q),dot(i2,q));Nn=normalize(vec3(dot(i0.xyz,n),dot(i1.xyz,n),dot(i2.xyz,n)));${LEAF ? 'L=il;' : 'L=l.r<0.?il*(1.+.35*Nn.y)*(.92+.08*Nn.x):l;'}C=c*ic;` : 'W=p;Nn=n;L=l;C=c;'}
 ${LEAF ? `float k=p.y*.1;W=sway(W,k*k*.12+c.a*.05,i0.w);` : ''}
 T=t;M=MA[m];I=ivec2(m,int(MR[m]*100.));
 gl_Position=vp*vec4(W,1.);
}`, `#version 300 es
${head}
in vec3 W,Nn;in vec4 C;in vec2 T;in vec3 L;flat in vec4 M;flat in ivec2 I;out vec4 o;
${FRAME}
uniform sampler2DArray uC,uN;uniform samplerCube uE;uniform sampler2D uA,uM;
${NOISE}${TONE}${FOG}${shadow(q)}
vec3 envAt(vec3 R,float r){
 if(box0.w>.5){vec3 a=(box1.xyz-W)/R,b=(box0.xyz-W)/R,m=max(a,b);float d=min(min(m.x,m.y),m.z);R=W+R*d-(box0.xyz+box1.xyz)*.5;}
 return textureLod(uE,R,r*box1.w).rgb;
}
void main(){
 if(clipP.w>.5&&W.y<clipP.x-.02)discard;
 vec3 V=normalize(eye.xyz-W),N=normalize(Nn);
 vec3 E=L*L*8.;int id=I.x;
 ${LEAF ? `
 vec4 a=texture(uA,T);float al=a.a;
 ${q > 0 ? 'al=(al-.42)/max(fwidth(al),.05)+.5;if(al<.05)discard;' : 'if(al<.42)discard;al=1.;'}
 vec3 alb=a.rgb*a.rgb*C.rgb*C.rgb*1.35;
 float nl=dot(N,sunD.xyz),s=sun(W,normalize(N+sunD.xyz*1.2));
 vec3 col=alb*(E*(.75+.35*N.y)+sunC.rgb*s*(max(nl*.7+.3,0.)+pow(max(-dot(V,sunD.xyz),0.),3.)*.9));
 o=vec4(haze(col,W),clamp(al,0.,1.));
 ` : TRANS ? `
 float al=1.;vec3 alb=C.rgb*C.rgb,col;
 if(id==${id.shaft}){float e=smoothstep(0.,.25,T.x)*smoothstep(1.,.75,T.x)*(1.-T.y)*smoothstep(0.,.06,T.y);
  float n=.75+.25*sin(T.x*9.+eye.w*.2)*sin(T.x*23.-eye.w*.13);col=alb*e*n*C.a*size.z*.9;o=vec4(size.w>.5?col/(1.+col):col,0.);return;}
 if(id==${id.sign}){vec4 a=texture(uA,T);if(a.a<.02)discard;alb*=a.rgb*a.rgb;al=a.a;
  col=alb*(E+sunC.rgb*sun(W,N)*max(dot(N,sunD.xyz),0.))+alb*C.a*8.;}
 else{if(dot(N,V)<0.)N=-N;float fr=.04+.96*pow(1.-max(dot(N,V),0.),5.);vec3 e=envAt(reflect(-V,N),.05);col=e*fr*1.5+alb*E*.04;al=clamp(fr+.12,0.,.9);
  vec3 H=normalize(V+sunD.xyz);col+=sunC.rgb*pow(max(dot(N,H),0.),600.)*8.*sun(W,N);col/=max(al,.05);}
 col=haze(col,W);o=vec4(size.w>.5?film(col):col,al);return;
 ` : `
 float r=M.z,me=M.w;vec3 alb=C.rgb*C.rgb;
 vec2 uv=T*M.y;vec3 Ng=N;float mac=.5;
 if(M.x>.5){
  vec3 x=texture(uC,vec3(uv,M.x)).rgb;
  mac=texture(uC,vec3(T.yx*M.y*.137+.31,M.x)).g;
  float far=clamp(length(eye.xyz-W)*.02,0.,1.);
  x*=mix(1.,.55+.9*mac,.55+.3*far);
  alb*=4.*x*x;
  ${q > 0 ? `vec4 nm=texture(uN,vec3(uv,M.x));r*=.25+1.5*nm.b;
  float rel=float(I.y)*.01*size.z;
  if(rel>0.){vec3 dp=dFdx(W),dq=dFdy(W);vec2 du=dFdx(uv),dv=dFdy(uv);vec3 a=cross(dq,N),b=cross(N,dp);vec3 tt=a*du.x+b*dv.x,bb=a*du.y+b*dv.y;float k=inversesqrt(max(max(dot(tt,tt),dot(bb,bb)),1e-20));
   vec2 xy=(nm.rg*2.-1.)*rel;N=normalize(N+(tt*xy.x+bb*xy.y)*k);}` : ''}
 }
 if(fogP.w>.01&&id!=${id.pane}&&id!=${id.water}){ // Alterung: Schlieren, Schmutz, Moos auf waagerechten Flächen
  float g=smoothstep(.42,.62,mac+(h12(floor(W.xz*7.))-.5)*.03);
  alb=mix(alb,alb*vec3(.62,.57,.5),g*fogP.w*.7*(1.-.5*step(.5,C.a*8.)));
  if(box0.w<.5&&Ng.y>.6&&M.x>.5)alb=mix(alb,vec3(.045,.055,.018),smoothstep(.55,.75,1.-mac)*fogP.w*.55);
  r=mix(r,.9,g*fogP.w*.4);
 }
 if(fogP.z>.01&&Ng.y>.9&&(id<${id.grass}||id>${id.birch})&&id!=${id.water}){ // Nässe und Pfützen
  vec2 q=W.xz*.22;float u=.5+.25*(sin(q.x+1.7*sin(q.y*.8))+sin(q.y*1.3+1.3*sin(q.x*.7)));
  float w=smoothstep(.75-fogP.z*.55,.95-fogP.z*.4,u+(.5-mac)*.5);
  alb*=1.-.45*min(1.,w+fogP.z*.6);r=mix(r,.07,w);N=normalize(mix(N,Ng,w));me*=1.-w;}
 if(id==${id.water}){vec2 q=W.xz;float t=eye.w;
  vec2 g=vec2(cos(q.x*.9+t*.9+sin(q.y*.5))+.6*cos(q.x*2.3-q.y*1.1+t*1.6),cos(q.y*.8-t*.7+sin(q.x*.6))+.6*cos(q.y*2.1+q.x*1.4-t*1.4));N=normalize(vec3(g.x*.02,1.,g.y*.02)*vec3(1.+grade.w,1.,1.+grade.w));Ng=N;}
 if(id==${id.pane}){vec2 q=floor(T*vec2(.7,.5)+W.xz*.02);float k=h12(q);N=normalize(N+(vec3(k,h12(q+7.),h12(q+3.))-.5)*.03);alb*=.6+k;}
 float nv=max(dot(N,V),.001);
 vec3 f0=mix(vec3(.04),alb,me);
 vec3 dif=alb*(1.-me);
 E*=1.+.45*(N.y-Ng.y)+.3*dot(N-Ng,V);
 vec3 col=dif*E;
 float nl=max(dot(N,sunD.xyz),0.),s=nl>0.?sun(W,Ng):0.;
 if(s>0.){vec3 H=normalize(V+sunD.xyz);float nh=max(dot(N,H),0.),a=max(r*r,.004),d=nh*nh*(a*a-1.)+1.,D=a*a/(d*d);
  float vh=max(dot(V,H),0.);vec3 F=f0+(1.-f0)*pow(1.-vh,5.);float G=.25/mix(nl*nv*2.+.05,1.,a);
  col+=sunC.rgb*s*nl*(dif+min(F*D*G,vec3(40.)));}
 vec4 ab=r*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(ab.x*ab.x,exp2(-9.28*nv))*ab.x+ab.y;vec2 AB=vec2(-1.04,1.04)*a4+ab.zw;
 vec3 R=reflect(-V,N);R.y=max(R.y,box0.w>.5?-1.:.0);
 vec3 e=envAt(R,r);float lum=dot(E,vec3(.33));
 float occ=clamp(lum/(dot(textureLod(uE,Ng,box1.w).rgb,vec3(.33))+.02)*1.1,.0,1.25);
 ${q > 1 ? `if(size.x>0.&&Ng.y>.9&&abs(W.y-clipP.x)<.06&&clipP.w<.5&&clipP.y>.5){vec2 su=gl_FragCoord.xy/size.xy;vec3 mi=textureLod(uM,su+(N.xz-Ng.xz)*.25,min(r*9.,6.)).rgb;e=mix(e,mi,smoothstep(.75,.45,r));occ=mix(occ,1.,smoothstep(.75,.45,r));}` : ''}
 col+=e*(f0*AB.x+AB.y)*occ;
 col+=C.rgb*C.rgb*C.a*8.;
 col=haze(col,W);
 o=vec4(size.w>.5?film(col)+(h12(gl_FragCoord.xy)-.5)/255.:col,1.);
 `}
 ${LEAF ? 'if(size.w>.5)o.rgb=film(o.rgb);' : ''}
}`]

export const depth = ({ INST, LEAF } = {}) => [`#version 300 es
${head}
layout(location=0) in vec3 p;layout(location=4) in vec2 t;
${INST ? 'layout(location=6) in vec4 i0;layout(location=7) in vec4 i1;layout(location=8) in vec4 i2;' : ''}
uniform mat4 uV;out vec2 T;
void main(){T=t;vec4 q=vec4(p,1.);${INST ? 'q=vec4(dot(i0,q),dot(i1,q),dot(i2,q),1.);' : ''}gl_Position=uV*q;}`, `#version 300 es
${head}
in vec2 T;uniform sampler2D uA;void main(){${LEAF ? 'if(texture(uA,T).a<.35)discard;' : ''}}`]

const tri = `#version 300 es
${head}
out vec2 u;void main(){u=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(u*2.-1.,1.,1.);}`
export const sky = () => [`#version 300 es
${head}
${FRAME}
uniform mat4 uI;out vec3 D;void main(){vec2 u=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(u,1.,1.);vec4 a=uI*vec4(u,1.,1.);D=a.xyz/a.w-eye.xyz;}`, `#version 300 es
${head}
in vec3 D;out vec4 o;uniform sampler2D uA;${FRAME}${NOISE}${TONE}
void main(){vec3 d=normalize(D);float h=max(d.y,0.);
 vec2 u=vec2(fract((atan(d.x,-d.z)-sky1.x)/6.2831853+sky1.y),clamp(1.-asin(h)/1.5708,.002,.998));
 vec3 s=textureGrad(uA,u,dFdx(d.xy)*.2,dFdy(d.xy)*.2).rgb;s*=s;s=s/(1.-min(s,.97));
 vec3 c;
 if(sky1.z>.5){float l=dot(s,vec3(.33));vec3 g=mix(vec3(.05,.065,.12),vec3(.012,.018,.045),pow(h,.45));
  vec2 sp=vec2(atan(d.x,-d.z)*60.,asin(d.y)*60.),q=floor(sp);vec2 sr=h22(q);float st=step(.93,h12(q+9.))*smoothstep(.11,.0,length((fract(sp)-.2-.6*sr)*vec2(max(cos(asin(d.y)),.1),1.)))*(.3+sr.x);float tw=.7+.3*sin(eye.w*2.+sr.y*90.);
  float cl=smoothstep(.35,1.1,l);c=g*(.55+cl*.9)+vec3(.9,.95,1.)*st*tw*(1.-cl)*smoothstep(.05,.3,h)*.7;c*=sky0.w*6.;
  float md=dot(d,sunD.xyz);c+=vec3(.75,.85,1.)*(smoothstep(.99985,.9999,md)*2.+pow(max(md,0.),400.)*.12);
 }else{c=s*sky0.rgb*sky0.w;float g=max(dot(d,sunD.xyz),0.);c+=sunC.rgb*(pow(g,900.)*3.+smoothstep(.99992,.99996,g)*30.+pow(g,24.)*.08);}
 float k=exp(-h*mix(30.,9.,clamp(fogC.w*150.,0.,1.)))*clamp(fogC.w*260.,0.,1.);
 c=mix(c,mix(fogC.rgb,sunC.rgb*.7,pow(max(dot(d,sunD.xyz),0.),6.)*fogP.y),k);
 o=vec4(size.w>.5?film(c)+(h12(gl_FragCoord.xy)-.5)/255.:c,1.);}`]

// Gras ohne Instanzpuffer: Raster folgt der Kamera, Maske bestimmt Dichte und Höhe
export const grass = q => [`#version 300 es
${head}
${FRAME}
uniform sampler2D uG;uniform vec4 uB,uR;uniform vec2 uH;uniform sampler2D uL;
${NOISE}${WIND}
out vec3 W;out vec2 T;out vec4 C;out float E,G;
void main(){
 int n=int(uR.x),v=gl_VertexID;vec2 c=vec2(gl_InstanceID%n,gl_InstanceID/n)-uR.x*.5+floor(eye.xz/uR.y);
 vec2 r=h22(c),r2=h22(c+71.);vec2 g=(c+r)*uR.y;vec2 mu=(g-uB.xy)/uB.zw;vec4 m=textureLod(uG,mu,0.);
 float dist=length(g-eye.xz),fade=smoothstep(uR.z,uR.z*.7,dist)*smoothstep(uR.w-1.,uR.w+1.5,dist+1.);
 float h=m.g*3.*(.6+.7*r2.x)*fade;
 gl_Position=vec4(0.,0.,2.,1.);W=vec3(0.);T=vec2(0.);C=vec4(0.);E=0.;G=1.;
 vec3 q0=vec3(g.x,.0,g.y);vec4 cp=vp*vec4(q0+vec3(0.,h*.5,0.),1.);
 if(any(lessThan(mu,vec2(0.)))||any(greaterThan(mu,vec2(1.)))||r2.y>m.r||h<.04||cp.w<-1.||abs(cp.x)>cp.w+2.5)return;
 int kd=int(m.b*4.25+.5);float a=r.x*6.28+float(v>>2)*1.5708;vec2 e=vec2(v&1,(v>>1)&1);
 float aut=uH.y;vec2 tile;
 if(kd==0)tile=vec2(r.y<.8+aut*-.5?0.:1.,0.);
 else if(kd==1)tile=vec2(aut>.5?(r.y<.25?1.:r.y<.6?2.:3.):(r.y<.7?0.:1.),0.);
 else if(kd==2)tile=vec2(floor(r.y*3.99),1.);
 else tile=vec2(floor(r.y*3.99),2.);
 float w=h*(kd==3?.45:1.05)*(kd==0?1.7:1.);
 vec3 P=q0+vec3(cos(a)*(e.x-.5)*w,e.y*h,sin(a)*(e.x-.5)*w);
 P=sway(P,e.y*e.y*h*.12,r.x*6.);P.xz+=e.y*e.y*normalize(g-eye.xz+.001)*max(0.,.7-dist)*.6;
 vec2 sz=vec2(.125,kd==3?.5:.25);float ty=kd==3?.5:tile.y*.25;
 T=vec2(.5+(tile.x+.03+e.x*.94)*.125,ty+sz.y*(1.-e.y*.97)-.004);
 C=vec4(mix(vec3(.82,.9,.7),vec3(1.12,1.05,.85),r2.x),e.y);W=P;E=.45+.55*e.y;G=m.a*m.a*4.;gl_Position=vp*vec4(P,1.);
}`, `#version 300 es
${head}
in vec3 W;in vec2 T;in vec4 C;in float E,G;out vec4 o;uniform sampler2D uA;
${FRAME}${NOISE}${TONE}${FOG}${shadow(Math.min(q, 1))}
void main(){if(clipP.w>.5)discard;vec4 a=texture(uA,T);float al=a.a;${q > 0 ? 'al=(al-.4)/max(fwidth(al),.05)+.5;if(al<.05)discard;' : 'if(al<.4)discard;al=1.;'}
 vec3 b=a.rgb*a.rgb*C.rgb*1.3;float s=sun(W,vec3(0.,1.,0.));vec3 V=normalize(eye.xyz-W);
 vec3 c=b*(grass.rgb*E*G+sunC.rgb*s*(.35+.35*E+pow(max(-dot(V,sunD.xyz),0.),3.)*1.1*E));c=haze(c,W);o=vec4(size.w>.5?film(c):c,clamp(al,0.,1.));}`]

// Ferne Bäume als Karten aus einem beim Laden gerenderten Atlas
export const impostor = q => [`#version 300 es
${head}
layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec3 l;
${FRAME}
uniform vec2 uK;uniform vec4 uD;out vec3 W;out vec2 T;out vec3 L;out vec2 S;out float G;
void main(){vec2 e=vec2(gl_VertexID&1,gl_VertexID>>1);vec3 d=eye.xyz-a.xyz;float D=length(d.xz);
 vec2 s=normalize(vec2(d.z,-d.x));float h=a.w,w=h*b.y;
 gl_Position=vec4(0.,0.,2.,1.);W=vec3(0.);T=vec2(0.);L=l;S=vec2(0.);G=b.w;
 if(D<uD.x||D>uD.y)return;
 float flip=b.z>.5?-1.:1.;
 W=a.xyz+vec3(s.x,0.,s.y)*(e.x-.5)*w*flip+vec3(0.,e.y*h*1.04-.02*h,0.);
 S=e*2.-1.;T=(vec2(b.x,0.)+vec2(.01+e.x*.98,e.y))*uK;gl_Position=vp*vec4(W,1.);}`, `#version 300 es
${head}
in vec3 W;in vec2 T;in vec3 L;in vec2 S;in float G;out vec4 o;uniform sampler2D uA;
${FRAME}${NOISE}${TONE}${FOG}${shadow(0)}
void main(){if(clipP.w>.5&&W.y<clipP.x)discard;vec4 a=texture(uA,T);float al=a.a;${q > 0 ? 'al=(al-.4)/max(fwidth(al),.05)+.5;if(al<.05)discard;' : 'if(al<.4)discard;al=1.;'}
 vec3 V=normalize(eye.xyz-W),r=normalize(vec3(V.z,0.,-V.x));vec3 n=normalize(r*S.x*.8+vec3(0.,1.,0.)*(S.y*.6+.2)+V*.6);
 vec3 b=a.rgb*a.rgb*(.8+.4*G);vec3 E=L*L*8.;float nl=max(dot(n,sunD.xyz)*.75+.25,0.),s=sun(W+V*1.5,sunD.xyz);
 vec3 c=b*(E*(.7+.3*n.y)+sunC.rgb*(s*.75+.12)*(nl+pow(max(-dot(V,sunD.xyz),0.),4.)*.7));c=haze(c,W);o=vec4(size.w>.5?film(c):c,clamp(al,0.,1.));}`]

// Partikel und Lichthöfe
export const fx = () => [`#version 300 es
${head}
layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;
${FRAME}
uniform mat4 uV;out vec2 u;out vec4 C;flat out vec2 K;out vec3 W;
void main(){vec2 e=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;u=e;vec3 p=a.xyz;float z=a.w,t=eye.w,s=b.y,k=b.z;int d=int(b.x+.5);C=c;float f=1.;vec2 w=vec2(grade.w,grade.w*.5);
 float ro=0.;
 if(d==1){f=fract(t*(.5+s*.5)+s*7.);p+=vec3(sin(s*40.+t*2.)*z*.18,f*z*1.1,cos(s*61.+t*1.7)*z*.18);C.a*=smoothstep(0.,.15,f)*(1.-f);z*=(.5-.3*f);ro=s*6.;}
 else if(d==2||d==3){f=fract(t*(d==2?.028:.12)+s);float H=d==2?z*9.:z*2.5;p+=vec3(w.x*f*f*H*.7+sin(s*33.+f*5.)*z*.25,f*H,w.y*f*f*H*.6+cos(s*47.+f*4.)*z*.25);C.a*=smoothstep(0.,.12,f)*pow(1.-f,1.4);z*=.45+f*(d==2?2.6:1.2);ro=s*6.+t*.05*(s-.5);}
 else if(d==4){vec3 r=vec3(fract(s*13.7),fract(s*71.3),fract(s*37.9));p+=(fract(r+vec3(sin(t*.05+s*9.)*.1+t*.006,-t*.008*(1.+r.x),cos(t*.04+s*5.)*.1))-.5)*z*2.;z=.006+.008*r.y;C.a*=.6+.4*sin(t+s*50.);}
 else if(d==5){f=fract(t*(.12+s*.1)+s*5.);p+=vec3(sin(s*90.+t*1.3+f*6.)*z*.3+w.x*f*z,f*z*2.2,cos(s*70.+t+f*5.)*z*.3+w.y*f*z);C.a*=(1.-f)*(.5+.5*sin(t*9.+s*60.));z=.02+.03*fract(s*17.);}
 else if(d==6){vec3 r=vec3(fract(s*13.7),fract(s*71.3),fract(s*37.9));vec3 o=vec3(p.x,0.,p.z);vec3 q=r*vec3(z*2.,9.,z*2.)+vec3(t*.5*w.x+sin(t+s*30.)*.4,-t*(.5+.3*r.x),t*.3*w.x+cos(t*.8+s*20.)*.4);q=mod(q-vec3(eye.x,0.,eye.z),vec3(z*2.,9.,z*2.));p=vec3(eye.x-z+q.x,q.y,eye.z-z+q.z);z=.055*smoothstep(.5,1.8,length(p-eye.xyz));ro=t*2.+s*40.;}
 K=vec2(b.x,s);
 float cr=cos(ro),sr=sin(ro);e=mat2(cr,sr,-sr,cr)*e;if(d==6)e.y*=.4+.6*abs(sin(t*2.+s*50.));
 vec3 X=vec3(uV[0][0],uV[1][0],uV[2][0]),Y=vec3(uV[0][1],uV[1][1],uV[2][1]);
 if(d==0){vec3 v=normalize(eye.xyz-p);p+=v*.25;float D=length(eye.xyz-p);C.a*=smoothstep(.5,2.5,D);}
 W=p+(X*e.x+Y*e.y)*z;gl_Position=vp*vec4(W,1.);}`, `#version 300 es
${head}
in vec2 u;in vec4 C;flat in vec2 K;in vec3 W;out vec4 o;uniform sampler2D uA;${FRAME}${NOISE}${TONE}${FOG}
void main(){float r=length(u);int d=int(K.x+.5);vec3 c=C.rgb*C.rgb;float a=C.a;
 if(d==0){float g=exp(-r*r*5.)-.0067;if(g<=0.)discard;o=vec4(c*g*a*.9,0.);if(size.w>.5)o.rgb=o.rgb/(1.+o.rgb)*.9;return;}
 if(d==1){float n=texture(uA,u*.35+vec2(K.y*7.,-eye.w*.35+K.y)).r;float g=smoothstep(1.,.1,r+(n-.5)*1.1);c=mix(vec3(1.,.16,.02),vec3(1.,.62,.2),g)*g*a*7.;o=vec4(size.w>.5?film(c)*g:c,0.);return;}
 if(d==2||d==3){float n=texture(uA,u*.28+K.y*9.+eye.w*.008).r*.6+texture(uA,u*.6-K.y*5.-eye.w*.013).r*.4;float g=smoothstep(1.,.15,r)*smoothstep(.22,.72,n+.35*(1.-r));vec3 l=grass.rgb+sunC.rgb*.25;l=vec3(dot(l,vec3(.33)));vec3 q=haze(c*l,W);o=vec4((size.w>.5?film(q):q),1.)*(g*a);return;}
 if(r>1.)discard;if(d==6){if(abs(u.x)>.55*(1.-u.y*u.y))discard;c*=(.8+.4*step(0.,u.x))*grass.rgb+sunC.rgb*.4;o=vec4(size.w>.5?film(c):c,1.);return;}
 c*=(1.-r)*a*(d==5?9.:1.6);o=vec4(size.w>.5?film(c):c,0.);}`]

export const bright = () => [tri, `#version 300 es
${head}
in vec2 u;out vec4 o;uniform sampler2D uA;uniform vec4 uP;void main(){vec2 p=uP.xy;vec3 c=texture(uA,u*uP.zw+p*vec2(-1.)).rgb+texture(uA,u*uP.zw+p*vec2(1.,-1.)).rgb+texture(uA,u*uP.zw+p*vec2(-1.,1.)).rgb+texture(uA,u*uP.zw+p).rgb;c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(min(c*smoothstep(.9,3.2,l),vec3(24.)),1.);}`]
export const down = () => [tri, `#version 300 es
${head}
in vec2 u;out vec4 o;uniform sampler2D uA;uniform vec4 uP;void main(){vec2 p=uP.xy;o=vec4((texture(uA,u).rgb*4.+texture(uA,u-p).rgb+texture(uA,u+p).rgb+texture(uA,u+vec2(p.x,-p.y)).rgb+texture(uA,u+vec2(-p.x,p.y)).rgb)/8.,1.);}`]
export const up = () => [tri, `#version 300 es
${head}
in vec2 u;out vec4 o;uniform sampler2D uA;uniform vec4 uP;void main(){vec2 p=uP.xy;vec3 c=texture(uA,u+vec2(-p.x*2.,0.)).rgb+texture(uA,u+vec2(p.x*2.,0.)).rgb+texture(uA,u+vec2(0.,p.y*2.)).rgb+texture(uA,u+vec2(0.,-p.y*2.)).rgb;c+=2.*(texture(uA,u+p).rgb+texture(uA,u-p).rgb+texture(uA,u+vec2(p.x,-p.y)).rgb+texture(uA,u+vec2(-p.x,p.y)).rgb);o=vec4(c/12.*uP.z,1.);}`]

const LN = `float ln(float z){return .12*1600./(1600.-z*(1600.-.12));}
`
// Umgebungsverdeckung (r) und Volumenlicht (gba) in Drittelauflösung
export const half = q => [tri, `#version 300 es
${head}
in vec2 u;out vec4 o;uniform highp sampler2D uD;uniform mat4 uI,uPr;uniform vec4 uP;${FRAME}${NOISE}
uniform SCHATTEN uS0;
vec3 at(vec2 q){vec2 ds=vec2(textureSize(uD,0));q=(floor(q*uP.xy*ds+.25)+.5)/ds/uP.xy;float z=textureLod(uD,q*uP.xy,0.).r;vec4 a=uI*vec4(vec3(q,z)*2.-1.,1.);return a.xyz/a.w;}
void main(){float z=textureLod(uD,u*uP.xy,0.).r;vec3 w=at(u);float ao=1.;vec3 d=w-eye.xyz;float L=length(d);vec3 v=d/L;
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 if(z<1.&&L<90.){vec2 px=uP.zw;vec3 ax=at(u+vec2(px.x,0.))-w,bx=w-at(u-vec2(px.x,0.)),ay=at(u+vec2(0.,px.y))-w,by=w-at(u-vec2(0.,px.y));
  vec3 n=normalize(cross(dot(ax,ax)<dot(bx,bx)?ax:bx,dot(ay,ay)<dot(by,by)?ay:by));float R=${q > 2 ? '.9' : '.7'},s=0.,sr=R*uP.w*0.+min(R/L*uPr[1][1]*.5,.18);
  const int K=${q > 2 ? 12 : 8};for(int i=0;i<K;i++){float t=(float(i)+j)/float(K),a=(float(i)*2.4)+j*6.2831853;vec2 k=u+vec2(cos(a)*uPr[0][0]/uPr[1][1],sin(a))*t*sr;if(k.x<0.||k.y<0.||k.x>1.||k.y>1.)continue;vec3 e=at(k)-w;float l=dot(e,e);s+=max(dot(e,n)-.012*L*.2-.01,0.)/(l+.02)*smoothstep(R*R*2.,0.,l);}
  ao=clamp(1.-s*R*2.2/float(K),0.,1.);ao=mix(ao,1.,smoothstep(50.,90.,L));}
 vec3 g=vec3(0.);
 if(uP.w>0.&&lift.w>0.){float F=min(L,box0.w>.5?70.:110.);const int K=${q > 2 ? 26 : 16};float st=F/float(K),c=0.;for(int i=0;i<K;i++){vec3 p=eye.xyz+v*(float(i)+j)*st;vec3 b=(sh0*vec4(p,1.)).xyz;if(any(greaterThan(abs(b-.5),vec3(.5))))continue;float dn=.7+.3*sin(p.x*.35+eye.w*.07)*sin(p.y*.5-eye.w*.05)*sin(p.z*.3);c+=hell(uS0,vec3(b.xy,b.z-.0008))*dn;}
  float m=max(dot(v,sunD.xyz),0.);g=sunC.rgb*c*st*lift.w*(.35+1.6*pow(m,5.));}
 o=vec4(ao,g/(1.+g));}`]
export const soften = () => [tri, `#version 300 es
${head}
in vec2 u;out vec4 o;uniform sampler2D uA;uniform highp sampler2D uD;uniform vec4 uP;
${LN}void main(){float z=ln(textureLod(uD,u*uP.zw,0.).r);vec4 s=vec4(0.);float w=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec2 q=u+vec2(x,y)*uP.xy;float k=1./(.04+abs(ln(textureLod(uD,q*uP.zw,0.).r)-z)/z*6.);s+=texture(uA,q)*k;w+=k;}o=s/w;}`]

// Endbild: HDR-Weg mit Bloom, AO und Volumenlicht; LDR-Weg nur Vergrößern und Schärfen
export const final = hdr => [tri, `#version 300 es
${head}
in vec2 u;out vec4 o;uniform sampler2D uA,uB,uH,uX;uniform highp sampler2D uD;uniform vec4 uP,uQ;${LN}${FRAME}${NOISE}${TONE}
vec3 get(vec2 q){${hdr ? 'vec3 c=texture(uA,q*uP.xy).rgb;return c;' : 'return texture(uA,q*uP.xy).rgb;'}}
void main(){vec2 p=uP.zw;vec2 q=u;float t=uQ.x;
 vec3 c=get(q),a=get(q+vec2(p.x,0.)),b=get(q-vec2(p.x,0.)),d=get(q+vec2(0.,p.y)),e=get(q-vec2(0.,p.y));
 ${hdr ? `vec3 mn=min(c,min(min(a,b),min(d,e))),mx=max(c,max(max(a,b),max(d,e)));c=clamp(c+(c*4.-a-b-d-e)*uQ.y*.5,mn,mx);
 // Kantentreu vergrößern: nur Nachbarn gleicher Tiefe zählen
 vec2 hs=vec2(textureSize(uH,0)),hp=q*hs-.5,hf=fract(hp),hb=floor(hp);float z0=ln(textureLod(uD,q*uP.xy,0.).r),hw=0.;vec4 h=vec4(0.);
 for(int i=0;i<4;i++){vec2 n=vec2(i&1,i>>1),b=mix(1.-hf,hf,n);float k=(b.x*b.y+.001)/(.02+abs(ln(textureLod(uD,(hb+n+.5)/hs*uP.xy,0.).r)-z0)/z0*6.);h+=texelFetch(uH,ivec2(clamp(hb+n,vec2(0.),hs-1.)),0)*k;hw+=k;}h/=hw;vec3 g=h.gba/(1.-min(h.gba,vec3(.98)));c=c*mix(1.,h.r,.8)+g;c+=texture(uB,q).rgb*uQ.w;c=film(c);`
    : `vec3 mn=min(c,min(min(a,b),min(d,e))),mx=max(c,max(max(a,b),max(d,e)));c=clamp(c+(c*4.-a-b-d-e)*uQ.y*.35,mn,mx);`}
 vec2 v=u-.5;c*=1.-dot(v,v)*.42;
 if(t>0.){ // Zeitsprung: das alte Bild brennt von der Mitte her weg
  float n=h12(floor(u*vec2(90.,50.)))*.12+texture(uX,u).g*.25+length(v*vec2(uP.w/uP.z,1.))*.75;float k=t*1.55-.18;float m=smoothstep(k-.02,k+.05,n);
  vec3 old=texture(uX,u+v*t*.05).rgb;float l=dot(old,vec3(.33));old=mix(old,vec3(l)*vec3(1.05,1.,.9),min(1.,t*3.));c=mix(c,old,m);c+=vec3(1.,.72,.38)*exp(-abs(n-k)*38.)*.55*smoothstep(0.,.08,t)*(1.-t);}
 c=mix(c,vec3(0.),uQ.z);
 c+=(h12(gl_FragCoord.xy+fract(eye.w)*91.)-.5)*${hdr ? '.022' : '.012'};
 o=vec4(c,1.);}`]
export const copy = () => [tri, `#version 300 es
${head}
in vec2 u;out vec4 o;uniform sampler2D uA;void main(){o=texture(uA,u);}`]

// Kleinster Probelauf für den Tiefenvergleich: schreibt Tiefe .5 und fragt .3 (hell) und .7 (dunkel) ab.
const big = `#version 300 es
precision highp float;uniform float z;void main(){vec2 u=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(u,z*2.-1.,1.);}`
export const probe = [[big, `#version 300 es
void main(){}`], [big, `#version 300 es
precision highp float;precision highp sampler2DShadow;uniform sampler2DShadow s;out vec4 o;void main(){o=vec4(texture(s,vec3(.5,.5,.3)),texture(s,vec3(.5,.5,.7)),0.,1.);}`]]
