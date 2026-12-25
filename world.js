// One world, one camera, one swarm of cards. Scroll position p is measured in screens.
import * as THREE from 'three';
import * as S from './shaders.js';
import { faces, plates } from './art.js';
import { gather } from './gather.js';
import { CENTERS, SIGNS, TIERS, deal } from './formations.js';

const lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b];};
export const SV=i=>11+i; // screen at which service i has settled
// which place the cards are in. between two entries they fly
const PLACE=[[0,0],[3.15,0],[4.1,1],[7.35,1],[8.5,2],[10.1,2],[11,3],...[1,2,3,4,5,6].flatMap(i=>[[SV(i)-.45,2+i],[SV(i),3+i]]),[17.55,9],[18.7,10],[21.0,10],[22.1,11],[23.55,11],[24.6,12]];
// p, camera, look at, shift sideways (wide screens), shift up (tall screens), field of view
const CAM=[
 [0,   -3.6,2.7,17,   1.2,5.2,-20,  .30,.34,50],
 [1.0, -1.6,2.9,10,   2.2,5.4,-22,  .24,.26,54],
 [1.9,  2.2,4.6,-8,   4.2,6.2,-40,  .12,.12,64],
 [3.0,  4.0,4.6,-52,  1,5.4,-100,   .10,.12,60],
 [3.7,  0,4.8,-82,    0,5.4,-112,   .24,.20,48],
 [4.2, -4.5,6.6,-93,  0,5.5,-112,   .28,.20,40],
 [5.1, -2.2,5.4,-94.5,0,5.5,-112,   .28,.20,37],
 [6.1,  3.2,5.6,-94.5,0,5.5,-112,   .28,.20,37],
 [7.2,  .4,5.4,-94,   0,5.5,-112,   .28,.20,37],
 [7.9, -7.5,8,-112,   -1,6,-170,     .05,.06,52],
 [8.6,  0,5.2,-150,   0,6.2,-230,   0,.02,62],
 [10,   0,4.8,-222,   0,6,-300,     .06,.05,58],
 ...[0,1,2,3,4,5,6].flatMap(i=>{const z=CENTERS[3+i][2],a=[-1,1,-1,1,.7,-1,1][i];return[[SV(i)-.05,a*7,6.2+(i%2),z+24.5,0,6.0,z,.27,.20,42],[SV(i)+.5,a*3.4,5.8,z+22,0,6.0,z,.27,.20,42]];}),
 [18.6, 0,5.6,-463,   0,7.4,-520,   0,.0,52],
 [20.8, 0,4.9,-524,   0,7.6,-600,   0,.02,54],
 [21.9, -3,7,-612,    -9,6.4,-650,  0,.16,50],
 [22.6, -2,6.6,-622,  -8,6.2,-650,  0,.2,48],
 [23.5, 2,6.8,-622,   9,6.4,-650,   0,.2,48],
 [24.1, 1,18,-642,    0,10,-735,    .12,.14,50],
 [24.9, -5,5.2,-703,  0,8.4,-735,   .27,.2,46],
 [25.6, -3.4,4.6,-705,0,8.6,-735,   .27,.2,46]];
// p, zenith, middle, horizon, sun, sun strength, sun height, sun bearing, sea, fog, cloud, night, swell, exposure
const LIGHT=[
 [0,   '#05263a','#1f6b80','#ec9468','#ffd0a6',2.0, .10,-.02,'#032431',.0075,.8,0,1.5,.98],
 [2.9, '#083447','#2c7787','#f0a27a','#ffd4ae',2.1, .12,.0,  '#052c39',.0075,.7,0,1.0,.98],
 [4.2, '#0e4354','#3f8a93','#eeb08c','#ffd9b8',1.9, .5,1.9, '#06333f',.0090,.6,0,.3,.90],
 [7.3, '#10495b','#4a959c','#f0b793','#ffdcb8',1.9, .55,2.2, '#07394a',.0090,.55,0,.2,.90],
 [8.7, '#0b2c38','#4b5a55','#e08d4f','#ffb877',1.9, .10,6.283,'#0a2b33',.0070,.35,0,.05,.98],
 [10,  '#13566a','#4a94a0','#efb58a','#ffcf9f',2.0, .3,6.6,  '#083a48',.0070,.4,0,.1,.94],
 [11,  '#0b5f86','#3a9fbb','#cfe3dc','#fff0d8',2.0, .75,8.5, '#04475a',.0075,.6,0,.18,.84],
 [14,  '#0c638a','#46a5bb','#e8e0c8','#fff0d2',2.0, .8,8.7, '#054a5c',.0075,.55,0,.16,.84],
 [15.6,'#175a78','#6fa3a8','#f3c08d','#ffd7a2',2.0, .5,8.7,  '#07404f',.0075,.65,0,.16,.88],
 [17.2,'#17405c','#8d6f78','#f0895c','#ffa66e',2.2, .3,8.5, '#0a3344',.0075,.75,.05,.16,.92],
 [18.5,'#030f1a','#0b2c3c','#2c6374','#ff9f66',.25,-.08,8.3, '#02141d',.0060,.35,1,.06,1.15],
 [21.1,'#04121e','#0d3140','#3b6d7a','#ffb07c',.4, -.06,9.4,  '#03161f',.0060,.35,.9,.06,1.15],
 [22.1,'#0d4256','#3b8390','#eebb98','#ffdcb8',1.75, .55,10.0, '#05303e',.0060,.45,0,.08,.92],
 [23.5,'#0f4a5f','#4d929b','#f0b88f','#ffd9b0',1.8, .5,10.2, '#063442',.0060,.45,0,.08,.92],
 [24.8,'#0a3f55','#3f8794','#f2a673','#ffbd85',2.2, .115,12.80,'#05303e',.0046,.75,0,.07,.92]
].map(r=>r.flatMap(v=>typeof v==='string'?lin(v):[v]));

const ease=t=>t*t*(3-2*t);
function track(keys,p,out){ // smooth curve through uneven keys
  const n=keys.length;if(p<=keys[0][0])return copy(keys[0],out);if(p>=keys[n-1][0])return copy(keys[n-1],out);
  let i=0;while(p>keys[i+1][0])i++;const a=keys[i],b=keys[i+1],h=b[0]-a[0],t=(p-a[0])/h,z=keys[i-1]||a,c=keys[i+2]||b,t2=t*t,t3=t2*t;
  for(let k=1;k<a.length;k++){const d0=(a[k]-z[k])/(a[0]-z[0]||1),d1=(b[k]-a[k])/h,d2=(c[k]-b[k])/(c[0]-b[0]||1);
    const m=(x,y)=>x*y<=0?0:2*x*y/(x+y);const m0=i?m(d0,d1):0,m1=i+2<n?m(d1,d2):0;
    out[k-1]=(2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*h*m0+(-2*t3+3*t2)*b[k]+(t3-t2)*h*m1;}
  return out;}
const copy=(k,o)=>{for(let i=1;i<k.length;i++)o[i-1]=k[i];return o;};
// how much of the scene a narrow screen must fit, in degrees
const HF=[[0,40],[2.8,40],[4.2,25.5],[7.3,25.5],[8.6,46],[10,46],[11,46],[17.5,46],[18.6,42],[21.2,42],[22.2,32],[23.6,32],[24.6,36]];const hfov=p=>{const o=[];track(HF,p,o);return o[0];};
const step=(p,a,b)=>Math.min(1,Math.max(0,(p-a)/(b-a)));

// the two sets of names are plain grey, so they are kept in a quarter of the space. unpacked away from the page where the browser can
const grey=async b=>{let t;try{t=new THREE.Texture(await createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'}));t.flipY=false;}catch{const i=new Image();i.src=URL.createObjectURL(b);await i.decode();t=new THREE.Texture(i);}
  t.format=THREE.RedFormat;t.unpackAlignment=1;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.needsUpdate=true;return t;};

export async function createWorld(canvas,{small,still,tick,got=gather(small)}){
  const r=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',stencil:false,depth:false});
  r.autoClear=false;r.toneMapping=THREE.NoToneMapping;r.outputColorSpace=THREE.LinearSRGBColorSpace;
  const float=r.extensions.has('EXT_color_buffer_float');const N=small?8200:22000,rows=Math.ceil(N/256);
  const rest=()=>globalThis.scheduler?.yield?scheduler.yield():new Promise(f=>setTimeout(f,0));
  // shared by every material, so the whole world changes light together
  const U={uZen:{value:new THREE.Vector3()},uMid:{value:new THREE.Vector3()},uHor:{value:new THREE.Vector3()},uSun:{value:new THREE.Vector3()},uSunDir:{value:new THREE.Vector3(0,0,-1)},uSea:{value:new THREE.Vector3()},uTime:{value:14},uFog:{value:.01},uNight:{value:0},uMirror:{value:1},uExpo:{value:1},uCam:{value:new THREE.Vector3()}};
  const mat=(v,f,u={},o={})=>new THREE.ShaderMaterial({vertexShader:v,fragmentShader:f,uniforms:{...U,...u},...o});
  const scene=new THREE.Scene(),bg=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.12,900);
  const quad=new THREE.PlaneGeometry(2,2);const mk=(g,m)=>{const x=new THREE.Mesh(g,m);x.frustumCulled=false;return x;};
  const noiseT=new THREE.WebGLRenderTarget(512,512,{type:THREE.HalfFloatType,depthBuffer:false,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,anisotropy:small?2:4});
  const uRes={value:new THREE.Vector2()},cloudT=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,format:THREE.RGFormat,depthBuffer:false}),invPV={value:new THREE.Matrix4()};
  const cloudM=mat(S.SKY_V,S.CLOUD_F,{uInvPV:invPV,uOct:{value:small?4:6},uNoise:{value:noiseT.texture}},{depthWrite:false,depthTest:false});bg.add(mk(quad,cloudM));
  // drawn after everything solid, so only the sky you can see costs anything
  const skyM=mat(S.SKY_V,S.SKY_F,{uInvPV:invPV,uCloud:{value:.5},uClouds:{value:cloudT.texture},uRes,uCS:{value:new THREE.Vector2(1,1)}},{depthWrite:false}),sky=mk(quad,skyM);sky.renderOrder=6;scene.add(sky);
  const refl=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:true});
  const seaM=mat(S.SEA_V,S.SEA_F,{uSwell:{value:1},uRefl:{value:refl.texture},uRes,uRS:{value:new THREE.Vector2(1,1)},uNoise:{value:noiseT.texture},uHasRefl:{value:1},uTouch:{value:new THREE.Vector3()}});
  const sea=mk(quad,seaM);sea.material.side=THREE.DoubleSide;sea.renderOrder=5;scene.add(sea);

  // the swarm
  const rad=.09,geo=new THREE.InstancedBufferGeometry(),pos=[],uv=[],ix=[];pos.push(0,0,0);uv.push(.5,.5);
  [[1,1],[-1,1],[-1,-1],[1,-1]].forEach(([x,y],q)=>{for(let i=0;i<3;i++){const a=(q+i/2)*Math.PI/2,X=x*(.5-rad)+Math.cos(a)*rad,Y=y*(.5-rad*.75)+Math.sin(a)*rad*.75;pos.push(X,Y,0);uv.push(X+.5,Y+.5);}});
  // three outlines of a card share the same corners: rounded, cut corners (for slower devices), and square (for the reflection, where nobody can tell)
  for(let i=2;i<12;i++)ix.push(1,i,i+1);[3,4,6,7,9,10].forEach((v,i,l)=>ix.push(1,v,l[i+1]||12));ix.push(2,5,8,2,8,11);const ROUND=[0,30],CUT=[30,18],SQUARE=[48,6];let plain=false;
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);
  const {sd}=deal(N);geo.setAttribute('iSeed',new THREE.InstancedBufferAttribute(sd,4));geo.instanceCount=N;
  const tileM=mat(S.TILE_V,S.TILE_F,{uData:{value:null},uRows:{value:rows},uA:{value:0},uB:{value:0},uT:{value:0},uOrder:{value:0},uSize:{value:small?1.25:.86},uBeat:{value:0},uCenter:{value:CENTERS.map(c=>new THREE.Vector3(...c))},uRayO:{value:new THREE.Vector3()},uRayD:{value:new THREE.Vector3(0,0,-1)},uPush:{value:0},uShock:{value:0},uFace:{value:faces(small?1024:2048)},uTrans:{value:.62},uAmb:{value:1},uNear:{value:new THREE.Vector2()},uGrow:{value:1}},{side:THREE.DoubleSide});
  const tiles=mk(geo,tileM);scene.add(tiles);
  await rest();

  // the one listing we follow
  const listing=new THREE.Group();listing.position.set(0,5.25,-112);listing.scale.setScalar(1.0);scene.add(listing);
  let T=null,chair=null;const bright=[];const pl=[];
  const panel=(w,h,map,o={})=>{const m=mk(new THREE.PlaneGeometry(w,h),mat(S.PANEL_V,S.PANEL_F,{uMap:{value:map},uMap2:{value:o.map2||null},uFlip:{value:o.map2?1:0},uAlpha:{value:1},uGlow:{value:o.glow??.5},uHasMap:{value:1},uAspect:{value:w/h},uRad:{value:o.rad??.05},uColor:{value:new THREE.Vector3(1,1,1)}},{transparent:true,premultipliedAlpha:true,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor}));return m;};
  const block=(w,h,q,depth)=>{const sh=new THREE.Shape();sh.moveTo(-w/2+q,-h/2);sh.lineTo(w/2-q,-h/2);sh.absarc(w/2-q,-h/2+q,q,-Math.PI/2,0);sh.lineTo(w/2,h/2-q);sh.absarc(w/2-q,h/2-q,q,0,Math.PI/2);sh.lineTo(-w/2+q,h/2);sh.absarc(-w/2+q,h/2-q,q,Math.PI/2,Math.PI);sh.lineTo(-w/2,-h/2+q);sh.absarc(-w/2+q,-h/2+q,q,Math.PI,1.5*Math.PI);
    return mk(new THREE.ExtrudeGeometry(sh,{depth,bevelSize:.06,bevelThickness:.06,bevelSegments:4,curveSegments:14}),mat(S.PANEL_V,S.PANEL_F,{uMap:{value:null},uMap2:{value:null},uFlip:{value:0},uAlpha:{value:1},uGlow:{value:.62},uHasMap:{value:0},uAspect:{value:1},uRad:{value:0},uColor:{value:new THREE.Vector3(.93,.92,.90)}},{side:THREE.DoubleSide}));};
  async function buildListing(){
    T=await plates(await got.pics,rest,small?.5:1,t=>r.initTexture(t));
    const slab=block(6.6,8.8,.42,.3);slab.position.z=-.42;listing.add(slab);
    const add=(w,h,y,map,o,from)=>{const m=panel(w,h,map,o);m.userData={y,from};listing.add(m);pl.push(m);return m;};
    const slots=panel(6.6,8.8,T.slots,{rad:0,glow:.6});slots.position.z=.0;listing.add(slots);
    // how each scrap lies before it is dealt with: x, y, z, turn
    add(6.04,4.6,1.82,T.photo,{map2:T.photoRaw,rad:.05,glow:.66},[-.30,.10,1.0,-.10]);
    add(6.04,1.55,-1.415,T.words,{map2:T.wordsRaw,rad:.05,glow:.66},[.42,.05,1.9,.12]);
    add(6.04,.95,-2.785,T.attrs,{map2:T.attrsRaw,rad:.05,glow:.66},[-.38,-.30,2.5,-.15]);
    add(6.04,.8,-3.8,T.ready,{map2:T.readyRaw,rad:.4,glow:.6},[.30,-.42,1.5,.19]);
    bright.push(...[slab,slots,pl[0],pl[1],pl[2]].map(m=>[m.material.uniforms.uGlow,m.material.uniforms.uGlow.value+.16]));
    chair=panel(6.04*1.25,4.6*1.25,T.cut,{rad:0,glow:.78});listing.add(chair);
  }
  await buildListing();
  // the same chair goes on: into an advert, a store and a post
  const life=[];{const at=(k,i,y,x,z)=>{const g=new THREE.Group();g.position.set(CENTERS[k][0]+x,y,CENTERS[k][2]+z);scene.add(g);life.push({g,i,pop:[]});return life[life.length-1];};
    const put=(l,m,x,y,z,pop)=>{m.position.set(x,y,z);l.g.add(m);m.renderOrder=pop?9:8;if(pop)l.pop.push([m,y,z]);return m;};const cut=w=>panel(w,w*1218/1600,T.cut,{rad:0,glow:.72});
    const ad=at(7,4,7.0,0,.44);put(ad,panel(15.1,7.93,T.ad,{rad:.012,glow:.72}),0,0,0);put(ad,cut(10.6),3.95,.42,1.1,1);
    const shop=at(8,5,3,0,.55);put(shop,cut(3.9),0,1.18,0,1);
    const post=at(9,6,6.75,-1.2,0);const b=block(8.7,11.3,.5,.34);b.material.uniforms.uGlow.value=.7;put(post,b,0,0,-.46);put(post,panel(8.3,8.3*1700/1300,T.post,{rad:.05,glow:.72}),0,0,0);put(post,cut(7.7),0,.62,.85,1);}
  await rest();

  // marketplace signs and brand plaques: two meshes, all the names
  function signs(list,cols,rowsN,kind,atlas){const P=[],Nn=[],Uv=[],L=[],Kd=[],I=[];list.forEach((q,n)=>{const X=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),q.n).normalize(),b=P.length/3,c=q.i%cols,ro=Math.floor(q.i/cols);
      [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].forEach(([x,y])=>{const v=q.p.clone().addScaledVector(X,x*q.w).add(new THREE.Vector3(0,y*q.h,0));P.push(v.x,v.y,v.z);Nn.push(q.n.x,q.n.y,q.n.z);Uv.push((c+x+.5)/cols,1-(ro+.5-y)/rowsN);L.push(x,y);Kd.push(q.k);});I.push(b,b+1,b+2,b,b+2,b+3);});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Uv,2));g.setAttribute('local',new THREE.Float32BufferAttribute(L,2));g.setAttribute('kind',new THREE.Float32BufferAttribute(Kd,1));g.setIndex(I);
    const m=mk(g,mat(S.SIGN_V,S.SIGN_F,{uAtlas:{value:atlas},uLit:{value:1},uShow:{value:0},uKind:{value:kind}},{side:THREE.DoubleSide,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor}));scene.add(m);return m;}
  const [am,ab]=await Promise.all((await got.names).map(grey));r.initTexture(am);await rest();r.initTexture(ab);await rest();
  const mk1=signs(SIGNS().map((t,n)=>{const s=Math.sign(t.x);return{i:t.i,p:new THREE.Vector3(t.x-s*4.6,t.sy,t.z+3.1),n:new THREE.Vector3(-s*.14,0,1).normalize(),w:5.4,h:2.7,k:n/12};}),4,3,0,am);
  const wall=[];{const per=[10,9,9,9,10];let n=0;per.forEach((c,row)=>{for(let k=0;k<c;k++){const a=((k+.5)/c-.5)*2.36+0,R=TIERS[4-row].r-.09;wall.push({i:n++,p:new THREE.Vector3(Math.sin(a)*R,TIERS[4-row].y+1.18,-650+27-Math.cos(a)*R),n:new THREE.Vector3(-Math.sin(a),0,Math.cos(a)),w:4.5,h:2.8125,k:(a+1.2)/2.4});}});}
  const mk2=signs(wall,8,6,1,ab);
  await rest();
  const cores=[],laid=await got.cards;tick?.('cards');{const t=new THREE.DataTexture(laid.data,768,rows*12,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;tileM.uniforms.uData.value=t;r.initTexture(t);await rest();}
  for(let k=3;k<=12;k++){const c=laid.cores[k],g=new THREE.BufferGeometry(),f=(n,a,z)=>g.setAttribute(n,new THREE.BufferAttribute(a,z));f('position',c.p,3);f('normal',c.n,3);f('aTint',c.t,3);f('aInfo',c.i,2);g.setIndex(new THREE.BufferAttribute(c.ix,1));
    const m=mk(g,mat(S.CORE_V,S.CORE_F,{uId:{value:k},uCenter:tileM.uniforms.uCenter,uIn:{value:0},uOut:{value:0},uTrans:tileM.uniforms.uTrans,uAmb:tileM.uniforms.uAmb},{side:THREE.DoubleSide}));m.visible=false;scene.add(m);cores[k]=m;}
  await rest();


  // light that spills: bright parts are blurred down and added back
  const fs=new THREE.Scene(),fc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),fq=mk(quad,null);fs.add(fq);
  const down=mat(S.QUAD_V,S.DOWN_F,{uTex:{value:null},uPx:{value:new THREE.Vector2()},uThr:{value:0},uS:{value:new THREE.Vector2(1,1)}},{depthTest:false,depthWrite:false});
  const up=mat(S.QUAD_V,S.UP_F,{uTex:{value:null},uPx:{value:new THREE.Vector2()},uGain:{value:1}},{depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor});
  const fin=mat(S.QUAD_V,S.FINAL_F,{uTex:{value:null},uBloom:{value:null},uBloomAmt:{value:.5},uShade:{value:new THREE.Vector3()},uEdge:{value:.6},uWords:{value:new THREE.Vector4(.3,.3,.5,.5)},uWordsA:{value:0},uS:{value:new THREE.Vector2(1,1)},uPx:{value:new THREE.Vector2()}},{depthTest:false,depthWrite:false});
  let main=null,mips=[],W=1,H=1,top=1,scale=1,cssW=1,cssH=1,w0=0,h0=0;const cap=2,one=new THREE.Vector2(1,1);const noiseM=mat(S.QUAD_V,S.NOISE_F,{},{depthTest:false,depthWrite:false});const table=()=>{fq.material=noiseM;r.setRenderTarget(noiseT);r.render(fs,fc);r.setRenderTarget(null);};table();
  const pass=(m,t)=>{fq.material=m;r.setRenderTarget(t);r.render(fs,fc);};
  // resizing blanks the canvas, so it only ever happens inside render(), right before the new picture is drawn
  let dirty=true;
  // top: the largest picture this device gets. scale: how much of it is in use right now. changing scale costs nothing, so it never causes a hitch
  function size(){dirty=false;const d=Math.min(devicePixelRatio||1,cap)*top;W=Math.max(2,Math.round(cssW*d));H=Math.max(2,Math.round(cssH*d));cam.aspect=cssW/cssH;if(W===w0&&H===h0){view();return;}w0=W;h0=H;
    r.setPixelRatio(1);r.setSize(W,H,false);main?.dispose();mips.forEach(m=>m.dispose());
    const lean=float?{type:THREE.UnsignedInt101111Type,format:THREE.RGBFormat}:{type:THREE.HalfFloatType};
    main=new THREE.WebGLRenderTarget(W,H,{...lean,samples:d>=1.45||small||plain?2:4,resolveDepthBuffer:false});mips=[];
    let w=W,h=H;for(let i=0;i<(small?5:6);i++){w=Math.max(2,w>>1);h=Math.max(2,h>>1);mips.push(new THREE.WebGLRenderTarget(w,h,{...lean,depthBuffer:false}));}
    refl.setSize(Math.max(2,W>>1),Math.max(2,H>>1));cloudT.setSize(Math.max(2,W>>1),Math.max(2,H>>1));view();}
  function view(){const w=Math.max(2,Math.round(W*scale)),h=Math.max(2,Math.round(H*scale));uRes.value.set(w,h);
    for(const t of[main,refl,cloudT]){const a=t===main?w:Math.max(2,w>>1),b=t===main?h:Math.max(2,h>>1);t.viewport.set(0,0,a,b);t.scissor.set(0,0,a,b);t.scissorTest=true;}
    fin.uniforms.uS.value.set(w/W,h/H);fin.uniforms.uPx.value.set(1/W,1/H);seaM.uniforms.uRS.value.set(refl.viewport.z/refl.width,refl.viewport.w/refl.height);skyM.uniforms.uCS.value.copy(seaM.uniforms.uRS.value);}
  // lets the graphics card catch up without holding up the page
  const caught=async()=>{const gl=r.getContext(),f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();const end=performance.now()+4e3;do await new Promise(ok=>setTimeout(ok,0));while(f&&!gl.isContextLost()&&gl.clientWaitSync(f,0,0)===gl.TIMEOUT_EXPIRED&&performance.now()<end);gl.deleteSync(f);};
  // every program starts compiling together, instead of one by one as each is first needed
  const all=new THREE.Scene();[cloudM,down,up,fin].forEach(m=>all.add(mk(quad,m)));const ready=Promise.all([r.compileAsync(scene,cam),r.compileAsync(all,fc)]);
  const cv=[],lv=[],look=new THREE.Vector3(),ndc=new THREE.Vector2(9,9),ptr={x:0,y:0,tx:0,ty:0,on:0,ton:0,shock:0};
  const hit=new THREE.Vector3();let spot=null;
  function pose(p){
    // place
    let i=0;while(i<PLACE.length-1&&p>PLACE[i+1][0])i++;const a=PLACE[i],b=PLACE[Math.min(i+1,PLACE.length-1)];const t=a===b?0:step(p,a[0],b[0]);
    const u=tileM.uniforms;u.uA.value=a[1];u.uB.value=b[1];u.uT.value=t;u.uOrder.value=step(p,3.6,8.2)**1.6;const raw=1-step(p,2.8,3.8);u.uTrans.value=.22+.34*raw;u.uAmb.value=1.3+1.25*raw;
    cores.forEach((m,k)=>{const A=k===a[1],B=k===b[1];m.visible=A||B&&t>.3;m.material.uniforms.uIn.value=A?2:t;m.material.uniforms.uOut.value=A&&!B?t*2.3:0;if(m.visible&&!B&&t>.45)m.visible=false;});
    track(CAM,p,cv);track(LIGHT,p,lv);
    const tall=cam.aspect<.95;
    cam.position.set(cv[0]+(ptr.x*.55)*(still?0:1),Math.max(.9,cv[1]-(ptr.y*.35)*(still?0:1)),cv[2]);look.set(cv[3],cv[4],cv[5]);if(tall){const h=1-ease(step(p,.3,1.7));cam.position.x-=3.4*h;cam.position.z+=7*h;look.x-=1.5*h;}u.uNear.value.set(tall?16:6,tall?21:13);cam.lookAt(look);
    const card=step(p,3,3.7)*(1-step(p,7.4,8)),low1=card*(tall?Math.min(1,Math.max(0,(740-cssH)/90)):cssH<480?1:0);if(tall)cv[7]+=.10*low1;else cv[8]*=1+.14*low1;
    const minH=hfov(p)*(1+(tall?.27*low1:0))*Math.PI/180;
    const D=180/Math.PI,squat=tall?1+Math.max(0,cam.aspect-.47)*1.3:1;const keep=tall?cv[8]:2*Math.atan(Math.tan(cv[8]/D/2)*Math.max(1,1.6/cam.aspect))*D;cam.fov=Math.min(84,Math.max(keep,2*Math.atan(Math.tan(minH*squat/2)/cam.aspect)*D));cam.updateProjectionMatrix();
    cam.projectionMatrix.elements[8]=-cv[6]*(tall?0:1);const low=step(p,21.2,21.8)*(1-step(p,23.7,24.2));cam.projectionMatrix.elements[9]=-(tall?cv[7]:cv[7]*low);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld();
  }
  return {U,CAM,LIGHT,r,N,small,cam,scene,ptr,
    resize(w,h){cssW=w;cssH=h;dirty=true;},
    // a soft shadow in the picture itself, behind the words of this section. rect is in screens, null when there are none
    words(q){spot=q;},
    again(){table();dirty=true;},limit(k){top=k;scale=1;dirty=true;},quality(k){scale=k;dirty=true;},get scale(){return scale;},get top(){return top;},get plain(){return plain;},
    // for slower devices: lighter edge smoothing and simpler card corners. saves about a third of a frame
    lighten(){if(plain)return;plain=true;w0=0;dirty=true;},
    // everything a section needs is compiled and sent to the graphics card before the page goes live, so no first visit ever stalls
    async warm(list){if(dirty)size();await ready;const k=scale;this.quality(.12);let n=0;for(const q of list){this.render(q,0);if(++n===(list.length>>1))tick?.('half');if(n%2)await caught();else await rest();}await caught();this.quality(k);},
    // draws and waits for the graphics card, to learn how fast this device is
    time(p,n=3){const gl=r.getContext(),b=new Uint8Array(4),go=()=>{this.render(p,0);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);};go();const t=performance.now();for(let i=0;i<n;i++)go();return(performance.now()-t)/n;},
    fewer(){geo.instanceCount=Math.max(4500,Math.round(geo.instanceCount*.8));tileM.uniforms.uGrow.value=Math.sqrt(N/geo.instanceCount);},
    render(p,dt){
      if(dirty)size();
      pose(p);if(!still)U.uTime.value+=dt;
      const c=lv;U.uZen.value.set(c[0],c[1],c[2]);U.uMid.value.set(c[3],c[4],c[5]);U.uHor.value.set(c[6],c[7],c[8]);U.uSun.value.set(c[9],c[10],c[11]).multiplyScalar(c[12]);
      const el=c[13],az=c[14];U.uSunDir.value.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)).normalize();
      U.uSea.value.set(c[15],c[16],c[17]);U.uFog.value=c[18];skyM.uniforms.uCloud.value=c[19];U.uNight.value=c[20];seaM.uniforms.uSwell.value=c[21];U.uExpo.value=c[22];
      U.uCam.value.copy(cam.position);invPV.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse);
      // pointer
      const k=1-Math.exp(-dt*9);ptr.x+=(ptr.tx-ptr.x)*k;ptr.y+=(ptr.ty-ptr.y)*k;ptr.on+=(ptr.ton-ptr.on)*(1-Math.exp(-dt*4));if(ptr.shock>0){ptr.shock+=dt*.75;if(ptr.shock>=1)ptr.shock=0;}
      const u=tileM.uniforms;const d=u.uRayD.value.set(ptr.x,-ptr.y,.5).unproject(cam).sub(cam.position).normalize();u.uRayO.value.copy(cam.position);u.uPush.value=ptr.on*.9;u.uShock.value=ptr.shock;
      if(d.y<-.02){const q=-cam.position.y/d.y;hit.copy(cam.position).addScaledVector(d,q);seaM.uniforms.uTouch.value.set(hit.x,hit.z,ptr.on*Math.exp(-q*.03));}else seaM.uniforms.uTouch.value.z*=.9;
      // the listing puts itself together
      const on=p>3.2&&p<8.4;listing.visible=on;if(on){const e=(a,b)=>ease(step(p,a,b));const rise=e(3.3,4.2);listing.position.y=5.6-14*(1-rise);listing.rotation.set(0,(1-rise)*1.4+Math.sin(U.uTime.value*.5)*.03,0);
        const wide=cam.aspect>=.95?1.7:1,t=[e(4.4,5.0),e(5.1,5.7),e(5.9,6.45),e(6.6,7.05)],T0=U.uTime.value;
        pl.forEach((m,i)=>{const f=m.userData.from,k=t[i],q=1-k,arc=Math.sin(k*Math.PI);m.position.set(f[0]*wide*q,m.userData.y+f[1]*q+q*.07*Math.sin(T0*.9+i*2),.05+f[2]*q+arc*2.4);m.rotation.set(Math.PI*q,0,(f[3]+.02*Math.sin(T0*.7+i))*q);m.renderOrder=10+f[2]*(q>.02?1:0);});
        const lit=e(6.6,7.1);bright.forEach(q=>{q[0].value=q[1]+.16*lit;});
        const c=e(4.85,5.35);chair.visible=c>.001;chair.renderOrder=9;chair.position.set(0,1.82-.35*(1-c),.06+.95*c);chair.scale.setScalar(.86+.14*c);chair.material.uniforms.uAlpha.value=Math.min(1,c*2.5);}
      // the advert, the store and the post
      for(const l of life){const a=ease(step(p,SV(l.i)-.22,SV(l.i)+.02)),o=ease(step(p,SV(l.i+1)-.45,SV(l.i+1)-.2)),k=a*(1-o);l.g.visible=k>.002;if(!l.g.visible)continue;l.g.scale.setScalar(.7+.3*k);l.g.children.forEach(m=>{m.material.uniforms.uAlpha.value=k;m.material.transparent=true;});
        const j=ease(step(p,SV(l.i)-.08,SV(l.i)+.14))*(1-o);l.pop.forEach(([m,y,z])=>{m.visible=j>.002;m.position.set(m.position.x,y+.04*Math.sin(U.uTime.value*.9),z*j);m.scale.setScalar(.82+.18*j);m.material.uniforms.uAlpha.value=Math.min(1,j*1.6);});}
      mk1.visible=p>17.6&&p<22;mk1.material.uniforms.uShow.value=step(p,18,18.8);mk1.material.uniforms.uLit.value=1;
      mk2.visible=p>21.3&&p<24.6;mk2.material.uniforms.uShow.value=step(p,21.6,22.4)*(1-step(p,24.1,24.5));
      // 1 the reflection: the same world drawn upside down under the water
      const m2=mk2.visible;mk2.visible=false;sea.visible=sky.visible=false;const parts=cam.aspect<.95?listing.children.map(m=>[m,m.visible]):[];parts.forEach(q=>q[0].visible=false);U.uMirror.value=-1;geo.setDrawRange(...SQUARE);r.setRenderTarget(refl);r.setClearColor(0,0);r.clear();r.render(scene,cam);
      parts.forEach(q=>q[0].visible=q[1]);
      // 2 the world
      mk2.visible=m2;sea.visible=sky.visible=true;U.uMirror.value=1;geo.setDrawRange(...(plain?CUT:ROUND));r.setRenderTarget(cloudT);r.render(bg,cam);r.setRenderTarget(main);r.clear();r.render(scene,cam);
      // 3 the glow
      let src=main;mips.forEach((m,i)=>{down.uniforms.uTex.value=src.texture;down.uniforms.uPx.value.set(1/src.width,1/src.height);down.uniforms.uThr.value=i?0:1.05;down.uniforms.uS.value.copy(i?one:fin.uniforms.uS.value);pass(down,m);src=m;});
      for(let i=mips.length-1;i>0;i--){up.uniforms.uTex.value=mips[i].texture;up.uniforms.uPx.value.set(1/mips[i].width,1/mips[i].height);up.uniforms.uGain.value=.85;pass(up,mips[i-1]);}
      {const tall=cam.aspect<.95,mid=p>7.8&&p<10.3||p>17.9&&p<24.1;fin.uniforms.uShade.value.set(tall||mid?0:.86,tall?.95:p>17.9&&p<21?.95:mid?.82:.25,.42);fin.uniforms.uEdge.value=tall?.7+.12*(1-step(p,.6,1.6))+(cssH<720?.1:0):p>17.9&&p<21?.74:.62;}{const a=fin.uniforms.uWordsA,v=fin.uniforms.uWords.value;if(spot&&(a.value<.02||still||!dt))v.set(...spot);else if(spot){const k=1-Math.exp(-dt*7);v.set(v.x+(spot[0]-v.x)*k,v.y+(spot[1]-v.y)*k,v.z+(spot[2]-v.z)*k,v.w+(spot[3]-v.w)*k);}a.value+=((spot?.5:0)-a.value)*(dt&&!still?1-Math.exp(-dt*6):1);}fin.uniforms.uTex.value=main.texture;fin.uniforms.uBloom.value=mips[0].texture;fin.uniforms.uBloomAmt.value=.15+.12*U.uNight.value;pass(fin,null);
    }};
}
