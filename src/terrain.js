// Shared terrain functions and the ground, bank and water parts of the material shader.
export const terrain=`
uniform vec4 canopyFrame,shoreFrame;
uniform sampler2D canopy,shore;
float vhash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vnoise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(vhash(i),vhash(i+vec2(1.,0.)),f.x),mix(vhash(i+vec2(0.,1.)),vhash(i+1.),f.x),f.y);
}
// Crown density above a point, and the share of pines.
vec2 crownAt(vec2 p){
 if(canopyFrame.z==0.)return vec2(0.);
 vec2 u=(p-canopyFrame.xy)*canopyFrame.zw,e=abs(u-.5);
 return mix(texture(canopy,u).rg,vec2(era==2?.45:.25,.4),smoothstep(.47,.5,max(e.x,e.y)));
}
// Metres from the bank, positive over water.
float shoreAt(vec2 p){
 if(shoreFrame.z==0.)return -99.;
 vec2 u=(p-shoreFrame.xy)*shoreFrame.zw;
 if(any(greaterThan(abs(u-.5),vec2(.499))))return -99.;
 return texture(shore,u).r;
}
// Height and dryness of the sward, 0 to 1.
vec2 meadow(vec2 p){return vec2(vnoise(p*.057)*.62+vnoise(p*.21+7.)*.38,vnoise(p*.13+31.)*.6+vnoise(p*.55+3.)*.4);}
// Earth trodden bare by people, 0 to 1, with a frayed edge. The paths have grown over by 2019.
float wornAt(vec2 p){
 if(canopyFrame.z==0.||era==2)return 0.;
 vec2 u=(p-canopyFrame.xy)*canopyFrame.zw;if(any(greaterThan(abs(u-.5),vec2(.499))))return 0.;
 float w=textureLod(canopy,u,0.).b;return w<.02?0.:smoothstep(.4,.74,w+(vnoise(p*1.7)-.5)*.34+(vnoise(p*6.3)-.5)*.2);
}
// Fallen leaves and needles. Under pines the floor is brown in every season.
float litterAt(vec2 p,vec2 cover){float crown=cover.x;return era==2?smoothstep(.22,.74,crown*.92+(vnoise(p*.37+11.)-.5)*.42+(vnoise(p*1.7)-.5)*.2):max(smoothstep(.6,1.,crown)*.35,smoothstep(.16,.74,cover.y*.9+(vnoise(p*.61+5.)-.5)*.34+(vnoise(p*2.9)-.5)*.16)*.86);}
`
export const groundMaterial=`
uniform sampler2DArray soil,soilNormals;
uniform bool mirrored;
// Broad to fine noise at this point, shared by every outdoor material. Each separate
// copy of the noise code would lengthen the shader build at the first start.
vec4 speckle=vec4(0.);
void survey(vec2 p){speckle=vec4(vnoise(p*.23+41.),vnoise(p*1.3),vnoise(p*4.7),vnoise(p*8.3));}
vec3 bump(vec3 a,vec3 b){return normalize(vec3(a.xy+b.xy,a.z*b.z));}
// Two scales at different angles hide the repeat of the scans.
vec3 soilColour(vec2 p,float layer,float far){
 vec3 a=texture(soil,vec3(p*.41,layer)).rgb;
 vec2 q=mat2(.801,.599,-.599,.801)*p;
 vec3 b=texture(soil,vec3(q*.137,layer)).rgb;
 return a*mix(.55+.9*dot(b,vec3(.33))/.4,1.,.35)*mix(1.,.94,far);
}
void ground(vec2 p,float shade,inout vec3 base,inout vec3 n,inout float rough){
 float d=distance(eye,P),far=smoothstep(25.,90.,d);
 vec2 crown=crownAt(p),m=meadow(p);
 float litter=litterAt(p,crown),bare=wornAt(p);
 vec3 turf=soilColour(p,1.,far),leaves=soilColour(p*1.18,0.,far);
 float lum=dot(turf,vec3(.3,.6,.1));
 if(era==2){
   turf=mix(turf,vec3(lum),.22)*mix(vec3(.6,.64,.4),vec3(.86,.77,.52),smoothstep(.3,.75,m.y));
   // Seen from afar the sward hides the soil.
   turf=mix(turf,mix(vec3(.265,.285,.125),vec3(.44,.39,.225),smoothstep(.3,.72,m.y))*(.72+.6*lum),far*.72*smoothstep(.2,.6,m.x+.15));
   // Tussocks and shaded gaps between them stay readable from a roof.
   float tuft=speckle.y*.6+speckle.z*.4;turf*=mix(1.,.77+.46*smoothstep(.22,.74,tuft),far*(.35+.65*smoothstep(.2,.6,m.x)));
   leaves=mix(vec3(dot(leaves,vec3(.3,.6,.1))),leaves,.24+.4*smoothstep(.6,.8,speckle.w))*mix(vec3(.84,.8,.7),vec3(.68,.6,.5),crown.y);
 }else{
   turf=mix(turf,vec3(lum),.15)*mix(vec3(.43,.57,.29),vec3(.6,.6,.38),smoothstep(.35,.85,m.y*.6+speckle.y*.4))*(.74+.32*m.x);
   leaves*=mix(vec3(.66,.6,.5),vec3(.62,.53,.43),crown.y);
 }
 // Bare sandy soil along the edges of trodden ground.
 float sandy=smoothstep(.7,.86,(1.-speckle.x)*.7+speckle.y*.3)*(1.-litter)*.6;sandy=max(sandy,bare*.93);
 base=mix(turf,texture(albedo,vec3(p*.37,10.)).rgb*vec3(.72,.68,.56),sandy);
 base=mix(base,leaves,litter)*shade;
 // Hardly any colour is left in the light before dawn.
 if(!day)base=mix(vec3(dot(base,vec3(.3,.6,.1))),base,.45);
 vec3 g=mix(texture(soilNormals,vec3(p*.41,1.)).xyz,texture(soilNormals,vec3(p*1.18*.41,0.)).xyz,litter)*2.-1.;
 n=normalize(n+vec3(g.x,0.,-g.y)*.8*(1.-far*.6));
 rough=.95;
}
// Leaves, moss and soil that have collected on paving since 1986.
void overgrown(vec2 p,inout vec3 base,inout vec3 n,inout float rough){
 float crown=crownAt(p).x,drifts=speckle.x*.55+speckle.y*.3+speckle.z*.15;
 // Leaves and earth wash up against the kerbs first.
 vec2 rim=edgeDistance.zw-abs(edgeDistance.xy);float kerb=exp(-max(min(rim.x,rim.y),0.)/.9)*step(2.6,min(edgeDistance.z,edgeDistance.w));
 float soilCover=smoothstep(.61,.8,drifts+crown*.34+kerb*.3);
 float leaf=smoothstep(.6,.86,crown*.62+(1.-speckle.y)*.34+speckle.z*.22+kerb*.24);
 vec3 moss=soilColour(p,1.,0.)*vec3(.55,.6,.36),leaves=soilColour(p*1.18,0.,0.);
 leaves=mix(vec3(dot(leaves,vec3(.3,.6,.1))),leaves,.5)*vec3(.8,.76,.68);
 base=mix(base,moss,soilCover*.86);base=mix(base,leaves,leaf*.93);
 vec3 g=texture(soilNormals,vec3(p*.41,leaf>.5?0.:1.)).xyz*2.-1.;
 float k=max(soilCover,leaf);n=normalize(n+vec3(g.x,0.,-g.y)*.7*k);rough=mix(rough,.95,k);
}
// Earth bank between meadow and water. Dark and smooth where it is wet.
void bank(vec2 p,inout vec3 base,inout vec3 n,inout float rough){
 float h=P.y-mirrorY+.12*(vnoise(p*.8)-.5);
 vec3 mud=texture(albedo,vec3(p*.33,10.)).rgb*mix(vec3(.5,.47,.4),vec3(.68,.62,.52),speckle.y);
 mud*=.72+.56*speckle.w;
 // Turf overhangs in tongues and dead reed lies along the drift line.
 float edge=h+(speckle.y-.5)*.42+(speckle.z-.5)*.2;
 base=mix(mud,base,smoothstep(.2,.42,edge));
 float straw=smoothstep(.62,.74,vnoise(vec2(p.x*9.+p.y*2.,p.y*2.6)))*smoothstep(.02,.12,h)*smoothstep(.5,.25,h);
 base=mix(base,vec3(.46,.4,.28),straw*.6);
 float wet=1.-smoothstep(.05,.34,h);base*=1.-.56*wet;rough=mix(rough,.34,wet);
}
// Slope of smooth noise. Its bumps are short in every direction, as wind chop is.
vec2 noiseSlope(vec2 p){
 vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);
 float a=vhash(i),b=vhash(i+vec2(1.,0.)),c=vhash(i+vec2(0.,1.)),d=vhash(i+1.),k=a-b-c+d;
 return du*(vec2(b-a,c-a)+k*u.yx);
}
vec2 waves(vec2 p,float d){
 // Eight layers of chop from two metres down to a hand's width. Each one drifts at the
 // speed of water waves of its length. Regular trains would converge like rails.
 vec2 g=vec2(0.);float f=.75;
 for(int i=0;i<8;i++){
  float turn=.4+.62*sin(float(i)*2.4),fade=1.-smoothstep(.12,.6,d*f*.0055);
  vec2 w=vec2(cos(turn),sin(turn)),c=vec2(-w.y,w.x);
  if(fade>0.){
   vec2 q=vec2(dot(p,w)*f-time*1.05*sqrt(f),dot(p,c)*f*.52+float(i)*17.3),n=noiseSlope(q);
   g+=(w*n.x+c*n.y*.52)*fade*(.036+.0035*float(i));
  }
  f*=1.73;
 }
 return g;
}
vec3 water(vec3 toEye){
 vec2 p=P.xz;float d=distance(eye,P),edge=shoreAt(p),depth=max(.03,edge*.36-1.05);
 float gusts=vnoise(p*.017+time*vec2(.021,.013)),calm=smoothstep(9.,2.,edge)*.7;
 vec2 g=waves(p,d)*(.35+1.35*gusts+airState.x*1.7)*(1.-calm);
 vec3 w=normalize(vec3(-g.x,1.,-g.y));
 float nv=max(.015,dot(w,toEye)),F=.02+.98*pow(1.-nv,5.);
 // Distant waves show their near slopes, which lowers the glancing reflection.
 F*=mix(1.,.86,smoothstep(60.,600.,d));
 float lit=d<226.?mix(shadow(2,P,true),1.,smoothstep(165.,226.,d)):1.;
 vec3 sun=mix(vec3(.127,.18,.28),veil(vec3(2.62,1.8,1.08))*solarTint(),airState.w*airState.w)*clearSun()*lit,amb=mix(vec3(.04,.065,.1),vec3(.125,.17,.215),airState.w);
 // Peaty water. Light is absorbed along the refracted path.
 float path=depth*(1.+1./max(.35,sqrt(1.-(1.-nv*nv)*.565)));
 vec3 bed=pow(texture(albedo,vec3((p+g*depth*2.)*.33,10.)).rgb*vec3(.6,.52,.38),vec3(2.2));
 vec3 trans=exp(-vec3(1.05,.92,1.5)*path);
 vec3 body=vec3(.021,.026,.0145)*(amb*3.4+sun*.36)+bed*(amb+sun*.3)*trans;
 vec3 r=reflect(-toEye,w);r.y=abs(r.y);
 // Small ripples blur the sky, so clouds leave no contour lines.
 vec3 refl=min(vec3(4.),textureLod(skyProbe,vec3(r.x,max(r.y,.1),r.z),.8).rgb);refl=mix(refl,vec3(dot(refl,vec3(.3,.55,.15))),.3);
 if(mirrored){
   vec2 u=gl_FragCoord.xy/screen+vec2(dot(g,normalize(axes[0].xz+vec2(1e-4))),length(g)*.55+dot(g,-normalize(front.xz+vec2(1e-4)))*.8)*mix(.42,.16,smoothstep(8.,120.,d));
   vec4 seen=textureLod(mirror,clamp(u,vec2(.002),vec2(.998)),1.+smoothstep(6.,160.,d)*.8+gusts*.7);
   refl=seen.rgb+refl*(1.-seen.a);
 }else{
   // A wooded bank stands between the horizon and the sky.
   float trees=smoothstep(.12,.05,r.y+.04*(vnoise(vec2(atan(r.z,r.x)*46.,2.))-.5));
   refl=mix(refl,(day?vec3(.075,.085,.045):vec3(.012,.017,.02)),trees*.85);
 }
 vec3 c=mix(body,refl,F);
 vec3 h=normalize(sunDir()+toEye);float a2=mix(.00035,.006,smoothstep(20.,300.,d)),nh=sat(dot(w,h));
 float D=a2/(3.14159*sq(nh*nh*(a2-1.)+1.));
 c+=sun*min(D*F*.25/max(.12,nv),26.)*(day?1.:.25);
 // Duckweed and fallen leaves gather in sheltered margins.
 if(zone==2){
   float weed=smoothstep(.57,.7,vnoise(p*.19+3.)*.6+vnoise(p*.9)*.4+.2*smoothstep(7.,2.6,edge)-.5*smoothstep(6.,13.,edge))*step(edge,13.)*(era==2?.85:.25);
   float cells=smoothstep(.3,.62,vnoise(p*23.)*(1.-smoothstep(6.,30.,d))+.6*smoothstep(6.,30.,d));
   vec3 green=pow(era==2?vec3(.35,.36,.17):vec3(.3,.36,.17),vec3(2.2))*(.7+.5*vnoise(p*61.));
   c=mix(c,green*(amb*1.6+sun*.4),weed*cells*.9);
 }
 return c;
}
`
