// All GLSL for the world. Every world shader shares the same uniforms (see world.js).
export const COMMON = /* glsl */`
precision highp float;
uniform vec3 uZen,uMid,uHor,uSun,uSunDir,uSea;
uniform float uTime,uFog,uNight,uMirror,uExpo;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec3 skyBase(vec3 d){
  float h=max(d.y,0.);
  vec3 c=mix(uHor,uMid,1.-exp(-h*7.));
  c=mix(c,uZen,smoothstep(.06,.85,h));
  float s=max(dot(d,uSunDir),0.);
  c+=uSun*(pow(s,6.)*.10+pow(s,40.)*.22+pow(s,400.)*.7);
  return c;
}
vec3 fogColor(vec3 d){d.y=max(d.y,0.)*.35+.015;return skyBase(normalize(d));}
float fogAmt(float dist){float f=dist*uFog;return 1.-exp(-f*f);}
`;

export const SKY_V = /* glsl */`
varying vec3 vD;uniform mat4 uInvPV;uniform vec3 uCam;
void main(){vec4 w=uInvPV*vec4(position.xy,1.,1.);vD=w.xyz/w.w-uCam;gl_Position=vec4(position.xy,.99999,1.);}`;
// a table of the noise, so a fragment looks it up instead of working it out: slope x, slope y, value
export const NOISE_F = COMMON + /* glsl */`
varying vec2 vUv;
float hw(vec2 p){return hash(mod(p,64.));}
float nw(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hw(i),hw(i+vec2(1,0)),f.x),mix(hw(i+vec2(0,1)),hw(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=vUv*64.;float a=nw(p);gl_FragColor=vec4((nw(p+vec2(.12,0.))-a)/.12,(nw(p+vec2(0.,.12))-a)/.12,a,1.);}`;
// the clouds are soft, so they are worked out at half size: density, density toward the sun
export const CLOUD_F = COMMON + /* glsl */`
varying vec3 vD;uniform float uOct;uniform sampler2D uNoise;
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){if(float(i)>=uOct)break;s+=a*textureLod(uNoise,p/64.,0.).z;p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){vec3 d=normalize(vD);if(d.y<-.02){gl_FragColor=vec4(0.);return;}
  vec2 q=d.xz/(max(d.y,0.)+.16)*vec2(.55,1.25)+vec2(uTime*.006,0.);gl_FragColor=vec4(fbm(q),fbm(q+uSunDir.xz*.22),0.,1.);}`;
export const SKY_F = COMMON + /* glsl */`
varying vec3 vD;uniform float uCloud;uniform sampler2D uClouds;uniform vec2 uRes,uCS;
void main(){
  vec3 d=normalize(vD);vec3 c=skyBase(d);
  float s=max(dot(d,uSunDir),0.);
  if(d.y>.0){
    vec2 nn=texture2D(uClouds,gl_FragCoord.xy/uRes*uCS).rg;float n=nn.x,n2=nn.y;
    float m=smoothstep(.62-uCloud*.32,.92-uCloud*.2,n)*smoothstep(0.,.10,d.y);
    float lit=clamp((n-n2)*3.+.45,0.,1.);
    vec3 cc=mix(uZen*.75+uMid*.25,uHor*.75+uSun*(.10+.5*pow(s,5.)),lit);
    c=mix(c,cc,m*.82);
    c+=uSun*smoothstep(.99955,.9998,s)*(1.-m*.7)*6.;
    if(uNight>.01){vec2 sp=vec2(atan(d.x,-d.z)*95.,d.y*110.);vec2 g=floor(sp);float h1=hash(g);vec2 o=vec2(hash(g+7.),hash(g+13.))*.6+.2;float ds=length(fract(sp)-o);c+=step(.93,h1)*exp(-ds*ds*(900.-500.*hash(g+3.)))*uNight*(1.-m)*smoothstep(.03,.25,d.y)*(.5+1.5*hash(g+5.));}
  }
  gl_FragColor=vec4(c,1.);
}`;

export const SEA_V = /* glsl */`
varying vec3 vW;uniform vec3 uCam;
void main(){vec3 p=vec3(position.x*900.+uCam.x,0.,position.y*900.+uCam.z);vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const SEA_F = COMMON + /* glsl */`
varying vec3 vW;uniform vec3 uCam,uTouch;uniform float uSwell,uHasRefl;uniform sampler2D uRefl,uNoise;uniform vec2 uRes,uRS;
vec2 grad(vec2 p){return texture2D(uNoise,p/64.,-1.).xy;}
void main(){
  vec3 V=uCam-vW;float dist=length(V);V/=dist;
  float lod=1./(1.+dist*.035);
  float t=uTime;
  vec2 g=grad(vW.xz*.22+vec2(t*.12,t*.2))*.20*uSwell;
  g+=grad(vW.xz*vec2(.75,.5)+vec2(-t*.3,t*.36))*(.012+.15*uSwell)*lod;
  g+=grad(vW.xz*2.3+vec2(t*.6,-t*.4))*(.004+.06*uSwell)*lod*lod;
  float rd=length(vW.xz-uTouch.xy);g+=normalize(vW.xz-uTouch.xy+1e-4)*sin(rd*3.2-t*7.)*exp(-rd*.45)*.10*uTouch.z;
  vec3 N=normalize(vec3(-g.x,1.,-g.y));
  vec3 R=reflect(-V,N);R.y=abs(R.y);
  float F=.03+.97*pow(1.-max(dot(N,V),0.),5.);F=clamp(F+.10,0.,1.);
  vec3 sk=skyBase(R);
  if(uHasRefl>.5){vec2 uv=gl_FragCoord.xy/uRes;uv+=vec2(N.x,N.z*1.6)*(.05+.35/(1.+dist*.08));
    vec4 r=texture2D(uRefl,clamp(uv,.002,.998)*uRS);sk=mix(sk,r.rgb/max(r.a,.001),clamp(r.a,0.,1.)*.92);F=max(F,r.a*.55);}
  vec3 c=mix(uSea*(.75+.35*dot(N,uSunDir)),sk,F);
  float sp=pow(max(dot(R,uSunDir),0.),mix(420.,150.,min(uSwell,1.)));c+=uSun*sp*.9;
  c=mix(c,fogColor(-V),fogAmt(max(dist-25.,0.)*.62));
  gl_FragColor=vec4(c,1.);
}`;

// ---- the swarm: every card in the world, in one draw call ----
export const TILE_V = COMMON + /* glsl */`
attribute vec4 iSeed;
uniform highp sampler2D uData;uniform float uRows;
uniform int uA,uB;uniform float uT,uOrder,uSize,uBeat;
uniform vec3 uCenter[13];uniform vec2 uNear;uniform float uGrow;
uniform vec3 uCam,uRayO,uRayD;uniform float uPush,uShock;
uniform float uTrans,uAmb;
varying vec2 vUv;varying vec3 vLight,vFog,vSky,vHalf,vNo;varying vec4 vTint;varying float vOrd,vCell,vY,vFa;
vec3 qrot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec4 qmul(vec4 a,vec4 b){return vec4(a.w*b.xyz+b.w*a.xyz+cross(a.xyz,b.xyz),a.w*b.w-dot(a.xyz,b.xyz));}
vec4 qaxis(vec3 a,float t){return vec4(a*sin(t*.5),cos(t*.5));}
vec4 qlook(vec3 n,vec3 u){vec3 r=normalize(cross(u,n));u=cross(n,r);
  float t=r.x+u.y+n.z;vec4 q;
  if(t>0.){float s=sqrt(t+1.)*2.;q=vec4(u.z-n.y,n.x-r.z,r.y-u.x,.25*s*s)/s;}
  else if(r.x>u.y&&r.x>n.z){float s=sqrt(1.+r.x-u.y-n.z)*2.;q=vec4(.25*s*s,u.x+r.y,n.x+r.z,u.z-n.y)/s;}
  else if(u.y>n.z){float s=sqrt(1.+u.y-r.x-n.z)*2.;q=vec4(u.x+r.y,.25*s*s,n.y+u.z,n.x-r.z)/s;}
  else{float s=sqrt(1.+n.z-r.x-u.y)*2.;q=vec4(n.x+r.z,n.y+u.z,.25*s*s,r.y-u.x)/s;}
  return normalize(q);}
vec3 wob(float a,float t){return vec3(sin(t+a*41.),cos(t*.83+a*67.),sin(t*.71+a*97.));}

// the breaking wave. axis runs down -z, the lip curls over to the left
void wave(vec4 s,out vec3 p,out vec4 q,out float sc){
  float z=5.-82.*s.y;float t=uTime;
  float R=8.4*(1.+.10*sin(z*.11+t*.35)+.05*sin(z*.31-t*.5))*(1.-.18*smoothstep(-20.,-80.,z));
  vec2 c=vec2(3.4+1.6*sin(z*.045),R*.86);
  vec3 n;sc=uSize*(.75+.65*s.w);
  if(s.x<.64){
    float u=fract(s.x/.64+t*.018+s.z*.02);
    float a=mix(-2.05,3.62,u);
    float r=R*(1.-.12*smoothstep(1.2,3.6,a));
    vec2 e=vec2(cos(a)*1.16,sin(a)*.88);
    p=vec3(c+e*r,z);n=vec3(-cos(a),-sin(a),0.);
    float rough=.05+.55*smoothstep(.8,1.,u)+.12*s.w;
    p+=wob(s.z,t*.8)*rough*1.3;p+=n*.5*(noise(vec2(a*2.2,z*.25+t*.5))-.5)*2.;
    sc*=smoothstep(0.,.03,u)*smoothstep(1.,.97,u);
  }else if(s.x<.83){
    float u=(s.x-.64)/.19;u=fract(u+t*.03);
    float x=c.x+R*(-.1+3.4*u);float top=c.y+R*.88;
    float y=top*pow(1.-u,1.7);
    p=vec3(x,y,z);n=normalize(vec3(.65,1.,0.));
    p+=wob(s.z,t*.7)*.4;p.y+=noise(vec2(x*.3,z*.2+t*.3))*.9;
    sc*=smoothstep(0.,.05,u)*smoothstep(1.,.9,u);
  }else{
    float life=fract(s.w*7.+t*(.035+.03*s.z));
    float a=mix(2.2,3.7,s.z);
    vec2 e=vec2(cos(a)*1.16,sin(a)*.88)*R*.9;
    float far=smoothstep(-6.,-26.,z);vec3 v=vec3(-(3.+5.*fract(s.z*17.))*(.45+far),4.+(3.+4.*far)*fract(s.z*31.),5.*(fract(s.z*53.)-.6));
    p=vec3(c+e,z)+v*life*1.25+vec3(0.,-13.,0.)*life*life;
    n=normalize(wob(s.z*3.,t*1.1));sc*=smoothstep(0.,.08,life)*smoothstep(1.,.8,life)*(.55+.8*fract(s.z*71.));
  }
  q=qlook(n,normalize(vec3(.05,.02,1.)+wob(s.z,0.)*.12));
  float j=.22+.5*s.w*s.w;
  q=qmul(q,qaxis(normalize(wob(s.z*5.,0.)),j*(sin(t*(.6+s.w)+s.z*50.)*.6+.5)));
  p.y=max(p.y,.05+.15*s.w);
}
void stage(int id,vec4 s,out vec3 p,out vec4 q,out float sc,out vec4 tint){
  tint=vec4(-1.,0.,0.,s.w);
  if(id==0){wave(s,p,q,sc);return;}
  int k=gl_InstanceID;int row=k/256+(id-1)*int(uRows);int col=(k%256)*3;
  vec4 a=texelFetch(uData,ivec2(col,row),0);q=texelFetch(uData,ivec2(col+1,row),0);tint=texelFetch(uData,ivec2(col+2,row),0);
  float g=floor(a.w/10.);sc=a.w-g*10.;p=a.xyz;float t=uTime;
  vec3 C=uCenter[id];vec3 l=p-C;
  if(id==1){float r=length(l.xz);float an=t*(1.1/(r*.25+1.));float cs=cos(an),sn=sin(an);l.xz=mat2(cs,sn,-sn,cs)*l.xz;p=C+l;p.y+=sin(r*.6-t)*.25;q=qmul(qaxis(vec3(0,1,0),-an),q);sc*=smoothstep(uNear.x*.75,uNear.y*.85,uCam.z-p.z);}
  else if(id==2){vec2 e=normalize(p.xy);p.xy+=e*(sin(p.z*.14+t*.9)*.28+sin(p.z*.05-t*.5+atan(e.y,e.x)*3.)*.35);}
  else if(id==5&&g>.5&&g<3.5){float an=g>2.5?-t*.12:(g>1.5?-t*.07:-t*.6);vec4 z=qaxis(vec3(0,0,1),an);p=C+qrot(z,l);q=qmul(z,q);}
  else if(id==7&&g>.5&&g<3.5){p.y+=.18*sin(t*1.3);p.z+=.25*sin(t*1.3+1.);}
  else if(id==9&&g>.5&&g<3.5){p.y+=.35*sin(t*.9+l.y*.9);p.x+=.18*sin(t*.7+l.y*.5);}
  if(g>3.5){p.z-=mod(t*1.6+s.w*2.,14.)-7.;p.y+=.10*sin(p.x*.6+p.z*.35+t);sc*=smoothstep(uNear.x,uNear.y,uCam.z-p.z);}
  p+=wob(s.z,t*.9)*.022*min(sc,1.)*step(.3,sc);
}
void main(){
  vec3 p,p2;vec4 q,q2,ti,ti2;float s,s2;
  stage(uA,iSeed,p,q,s,ti);
  vec4 T=ti;vOrd=step(iSeed.z,uOrder*1.02-.01);
  if(uT>0.&&uA!=uB){
    stage(uB,iSeed,p2,q2,s2,ti2);
    float dl=ti2.w;float k=clamp((uT*1.75-dl*.75),0.,1.);k=k*k*(3.-2.*k);
    float arc=sin(k*3.14159);
    vec3 dir=p2-p;float L=length(dir);
    p=mix(p,p2,k);
    vec3 w=wob(iSeed.z,uTime*.5+k*3.);
    p+=arc*(w*vec3(.16,.13,.10)*min(L,34.)+vec3(0.,min(L,30.)*.12,0.));
    p.y=max(p.y,.12);
    if(dot(q,q2)<0.)q2=-q2;q=normalize(mix(q,q2,k));
    q=qmul(q,qaxis(normalize(w+.001),arc*2.6));
    s=mix(s,s2,k)*(1.+arc*.25);
    float hasA=step(0.,ti.x),hasB=step(0.,ti2.x);
    if(hasA<.5&&hasB<.5)T=ti2;else{vec3 ca=hasA>.5?ti.rgb:vec3(.86,.85,.82),cb=hasB>.5?ti2.rgb:vec3(.86,.85,.82);
      T=vec4(mix(ca,cb,k),1.);if(k>.97&&hasB<.5)T.x=-1.;if(k<.03&&hasA<.5)T.x=-1.;}
  }
  // pointer: cards part around the cursor ray, a press sends a ring through them
  vec3 rel=p-uRayO;float al=max(dot(rel,uRayD),0.);vec3 off=rel-uRayD*al;float d=length(off)+1e-4;
  float rad=.7+al*.075;float f=exp(-d*d/(rad*rad));
  float ring=exp(-pow((d/(1.+al*.12)-uShock*9.)*1.3,2.))*step(.001,uShock)*(1.-uShock);
  float am=f*uPush+ring*1.2;
  p+=off/d*am*rad*.85;q=qmul(q,qaxis(normalize(vec3(iSeed.z-.5,iSeed.w-.5,.3)),am*1.5));
  vec3 v=vec3(position.x*.75,position.y,0.)*s*uGrow;
  vec3 wp=qrot(q,v)+p;wp.y*=uMirror;
  vec3 N=qrot(q,vec3(0,0,1));N.y*=uMirror;vY=wp.y;vUv=uv;vTint=T;vCell=floor(iSeed.w*255.99);
  vec3 V=uCam-wp;float dist=length(V);V/=dist;if(dot(N,V)<0.)N=-N;
  float nl=dot(N,uSunDir),up=smoothstep(-.10,.04,uSunDir.y);
  vLight=mix(uSea*.9+uHor*.12,uZen*.55+uMid*.55,N.y*.5+.5)*uAmb+uSun*max(nl,0.)*.78*up+uSun*max(-nl,0.)*uTrans*up*vec3(1.,.88,.78);
  float F=(.04+.5*pow(1.-max(dot(N,V),0.),5.))*.55;vec3 R=reflect(-V,N);vSky=skyBase(vec3(R.x,abs(R.y),R.z));
  vFa=fogAmt(dist);vFog=fogColor(-V);vHalf=V+uSunDir;vNo=N;vTint.w=F;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`;
export const TILE_F = COMMON + /* glsl */`
uniform sampler2D uFace;
varying vec2 vUv;varying vec3 vLight,vFog,vSky,vHalf,vNo;varying vec4 vTint;varying float vOrd,vCell,vY,vFa;
void main(){
  if(uMirror<0.&&vY>.02)discard;
  bool front=gl_FrontFacing;
  float ce=floor(vCell+.5);vec2 cell=vec2(mod(ce,4.),floor(mod(ce,16.)/4.));
  vec2 fu=vUv;if(!front)fu.x=1.-fu.x;vec2 u=(cell+fu*.96+.02)/vec2(8.,4.);u.x+=vOrd*.5;
  vec3 face=texture2D(uFace,u).rgb;
  vec3 em=vec3(0.);
  vec3 alb=face;
  if(vTint.x>-.5){alb=min(vTint.rgb,vec3(1.))*(.86+.14*dot(face,vec3(.33)));em=max(vTint.rgb-1.,vec3(0.));}
  else if(vTint.y>.01){em=face*vTint.y;alb=vec3(.03);}else if(!front)alb*=.94;
  vec3 c=alb*vLight+em;
  float sp=pow(max(dot(normalize(vNo),normalize(vHalf)),0.),70.);
  c+=uSun*sp*.9*smoothstep(-.10,.04,uSunDir.y);c=mix(c,vSky,vTint.w);
  c=mix(c,vFog,vFa);
  gl_FragColor=vec4(c,1.);
}`;

// the solid body under the cards, so a shape never has holes however few cards a device can draw
export const CORE_V = COMMON + /* glsl */`
attribute vec3 aTint;attribute vec2 aInfo;uniform int uId;uniform vec3 uCenter[13];
varying vec3 vW,vN,vT,vP;varying float vD;
vec4 ax(vec3 a,float t){return vec4(a*sin(t*.5),cos(t*.5));}
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){vec3 p=position,n=normal;float g=aInfo.y,t=uTime;vec3 C=uCenter[uId],l=p-C;
  if(uId==5&&g>.5){float an=g>2.5?-t*.12:(g>1.5?-t*.07:-t*.6);vec4 z=ax(vec3(0,0,1),an);p=C+rot(z,l);n=rot(z,n);}
  else if(uId==7&&g>.5){p.y+=.18*sin(t*1.3);p.z+=.25*sin(t*1.3+1.);}
  else if(uId==9&&g>.5){p.y+=.35*sin(t*.9+l.y*.9);p.x+=.18*sin(t*.7+l.y*.5);}
  vP=position;vT=aTint;vD=aInfo.x;p.y*=uMirror;n.y*=uMirror;vW=p;vN=n;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const CORE_F = COMMON + /* glsl */`
uniform float uIn,uOut,uTrans,uAmb;uniform vec3 uCam;varying vec3 vW,vN,vT,vP;varying float vD;
void main(){
  if(uMirror<0.&&vW.y>.02)discard;
  vec3 g=floor(vP*2.6);float h=hash(g.xy+g.z*7.31);
  if(uIn*1.75-vD*.75<.86+.12*h||h<uOut)discard;
  vec3 V=uCam-vW;float dist=length(V);V/=dist;vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;
  vec3 alb=min(vT,vec3(1.))*.95,em=max(vT-1.,vec3(0.));float nl=dot(N,uSunDir),up=smoothstep(-.10,.04,uSunDir.y);
  vec3 L=mix(uSea*.9+uHor*.12,uZen*.55+uMid*.55,N.y*.5+.5)*uAmb+uSun*max(nl,0.)*.78*up+uSun*max(-nl,0.)*uTrans*up*vec3(1.,.88,.78);
  vec3 c=alb*L+em;float F=.04+.5*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);R.y=abs(R.y);c=mix(c,skyBase(R),F*.55);
  gl_FragColor=vec4(mix(c,fogColor(-V),fogAmt(dist)),1.);
}`;

// flat panels: the listing, marketplace signs, brand plaques
export const PANEL_V = COMMON + /* glsl */`
varying vec2 vUv;varying vec3 vW,vN;
void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);w.y*=uMirror;vW=w.xyz;vN=mat3(modelMatrix)*normal;vN.y*=uMirror;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const PANEL_F = COMMON + /* glsl */`
uniform sampler2D uMap,uMap2;uniform float uFlip,uAlpha,uGlow,uHasMap,uAspect,uRad;uniform vec3 uCam,uColor;
varying vec2 vUv;varying vec3 vW,vN;
void main(){
  if(uMirror<0.&&vW.y>.02)discard;
  float a=uAlpha;vec3 alb=uColor;
  if(uHasMap>.5){
    vec2 q=abs(vUv-.5)*vec2(uAspect,1.);vec2 b=vec2(uAspect,1.)*.5-uRad;float d=length(max(q-b,0.))-uRad;
    a*=1.-smoothstep(-fwidth(d),0.,d);
    // turned over, a part shows how it arrived
    bool front=gl_FrontFacing==(uMirror>0.);
    vec4 m=(uFlip>.5&&!front)?texture2D(uMap2,vec2(vUv.x,1.-vUv.y),-.6):texture2D(uMap,vUv,-.6);alb=m.rgb;a*=m.a;
  }
  if(a<.01)discard;
  vec3 V=uCam-vW;float dist=length(V);V/=dist;vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;
  vec3 L=(uZen*.3+uMid*.35+uHor*.2)*.5+uSun*max(dot(N,uSunDir),0.)*.14+uGlow;
  vec3 c=alb*L;
  float F=.03+.35*pow(1.-max(dot(N,V),0.),4.);c=mix(c,skyBase(reflect(-V,N)),F*.6);
  c=mix(c,fogColor(-V),fogAmt(dist));
  gl_FragColor=vec4(c*a,a);
}`;
export const SIGN_V = COMMON + /* glsl */`
attribute vec2 local;attribute float kind;varying vec2 vUv,vL;varying vec3 vW,vN;varying float vK;
void main(){vUv=uv;vL=local;vK=kind;vec3 w=position;w.y*=uMirror;vW=w;vN=normal;vN.y*=uMirror;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
export const SIGN_F = COMMON + /* glsl */`
uniform sampler2D uAtlas;uniform vec3 uCam;uniform float uLit,uShow,uKind;
varying vec2 vUv,vL;varying vec3 vW,vN;varying float vK;
void main(){
  if(uMirror<0.&&vW.y>.02)discard;
  float sh=smoothstep(vK,vK+.25,uShow*1.25);if(sh<.01)discard;
  float asp=uKind>.5?1.6:2.;vec2 q=abs(vL)*vec2(asp,1.);vec2 b=vec2(asp,1.)*.5-.09;float d=length(max(q-b,0.))-.09;
  float a=(1.-smoothstep(-fwidth(d),0.,d))*sh;
  float m=texture2D(uAtlas,vUv).r;
  vec3 V=uCam-vW;float dist=length(V);V/=dist;vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;
  vec3 c;
  if(uKind>.5){float w=clamp(fwidth(m)*.75,.02,.45);a=smoothstep(.46-w,.46+w,m)*sh;if(a<.01)discard;c=vec3(.012,.045,.058);} // inlaid straight into the wall
  else{c=vec3(.012,.035,.045)+vec3(.02,.06,.07)*(vL.y+.5);c=mix(c,vec3(1.35,1.28,1.15)*uLit,m);
    float ed=smoothstep(-.035,-.012,d);c+=ed*vec3(1.,.62,.32)*.9*uLit;}
  c=mix(c,fogColor(-V),fogAmt(dist)*(uKind>.5?1.:.75));
  gl_FragColor=vec4(c*a,a);
}`;

export const QUAD_V = `varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
export const DOWN_F = `precision highp float;varying vec2 vUv;uniform sampler2D uTex;uniform vec2 uPx,uS;uniform float uThr;
void main(){vec2 vU=min(vUv*uS,uS-uPx*1.5);
#define vUv vU
vec3 c=texture2D(uTex,vUv).rgb*4.;c+=texture2D(uTex,vUv+uPx*vec2(1,1)).rgb;c+=texture2D(uTex,vUv+uPx*vec2(-1,1)).rgb;c+=texture2D(uTex,vUv+uPx*vec2(1,-1)).rgb;c+=texture2D(uTex,vUv+uPx*vec2(-1,-1)).rgb;c/=8.;
if(uThr>0.){c=min(c,vec3(9.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(uThr,uThr+.7,l);}gl_FragColor=vec4(c,1.);}`;
export const UP_F = `precision highp float;varying vec2 vUv;uniform sampler2D uTex;uniform vec2 uPx;uniform float uGain;
void main(){vec3 c=vec3(0.);c+=texture2D(uTex,vUv+uPx*vec2(-1,0)*2.).rgb+texture2D(uTex,vUv+uPx*vec2(1,0)*2.).rgb+texture2D(uTex,vUv+uPx*vec2(0,1)*2.).rgb+texture2D(uTex,vUv+uPx*vec2(0,-1)*2.).rgb;
c+=2.*(texture2D(uTex,vUv+uPx*vec2(-1,1)).rgb+texture2D(uTex,vUv+uPx*vec2(1,1)).rgb+texture2D(uTex,vUv+uPx*vec2(1,-1)).rgb+texture2D(uTex,vUv+uPx*vec2(-1,-1)).rgb);gl_FragColor=vec4(c/12.*uGain,1.);}`;
export const FINAL_F = `precision highp float;varying vec2 vUv;uniform sampler2D uTex,uBloom;uniform vec2 uS,uPx;uniform float uExpo,uTime,uBloomAmt;uniform vec3 uShade;uniform float uEdge,uWordsA;uniform vec4 uWords;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texture2D(uTex,min(vUv*uS,uS-uPx*.5)).rgb+texture2D(uBloom,vUv).rgb*uBloomAmt;
vec2 q=vUv-.5;c*=1.-dot(q,q)*.42;
float sh=max(uShade.x*smoothstep(.66,.18,vUv.x)*smoothstep(1.,.35,vUv.y),uShade.y*smoothstep(uEdge,uEdge-.42,vUv.y));sh=max(sh,uShade.z*smoothstep(.84,1.,vUv.y));{vec2 q=(vUv-uWords.xy)/uWords.zw;float g=clamp(1.-dot(q,q),0.,1.);sh=max(sh,min(1.,sh+uWordsA*g*g*(3.-2.*g)));}
c*=mix(vec3(1.),vec3(.16,.25,.29),sh);c=aces(c*uExpo);
c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));
c+=(h(vUv*731.+fract(uTime))-.5)*.012;gl_FragColor=vec4(c,1.);}`;
