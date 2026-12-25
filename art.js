// Everything drawn by hand on canvas: the card faces and the sample listing.
import * as THREE from 'three';
export const C = { orange:'#f39a1e', teal:'#14b8a6', lime:'#86cc16', green:'#23a455', red:'#e23b2e', ink:'#0c2329', paper:'#f3f1ec' };
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fill();};
export const tex=(c,aniso=4)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t;};

// 16 small product silhouettes, one per category of thing a platform lists
const P={
 vase:g=>{g.beginPath();g.moveTo(-15,-54);g.lineTo(15,-54);g.quadraticCurveTo(7,-36,14,-24);g.quadraticCurveTo(42,-4,34,24);g.quadraticCurveTo(28,50,14,54);g.lineTo(-14,54);g.quadraticCurveTo(-28,50,-34,24);g.quadraticCurveTo(-42,-4,-14,-24);g.quadraticCurveTo(-7,-36,-15,-54);g.fill();},
 shirt:g=>{g.beginPath();g.moveTo(-16,-48);g.quadraticCurveTo(0,-36,16,-48);g.lineTo(52,-26);g.lineTo(40,0);g.lineTo(28,-8);g.lineTo(28,52);g.lineTo(-28,52);g.lineTo(-28,-8);g.lineTo(-40,0);g.lineTo(-52,-26);g.fill();},
 chair:g=>{rr(g,-28,-54,56,52,14);rr(g,-34,2,68,16,8);g.lineWidth=7;g.beginPath();g.moveTo(-26,18);g.lineTo(-34,54);g.moveTo(26,18);g.lineTo(34,54);g.stroke();},
 watch:g=>{rr(g,-15,-58,30,116,8);g.beginPath();g.arc(0,0,30,0,7);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(0,0,22,0,7);g.fill();g.globalCompositeOperation='source-over';g.lineWidth=5;g.beginPath();g.moveTo(0,-14);g.lineTo(0,0);g.lineTo(10,6);g.stroke();},
 bottle:g=>{rr(g,-9,-56,18,22,4);g.beginPath();g.moveTo(-9,-34);g.lineTo(9,-34);g.quadraticCurveTo(28,-22,28,0);g.lineTo(28,50);g.lineTo(-28,50);g.lineTo(-28,0);g.quadraticCurveTo(-28,-22,-9,-34);g.fill();},
 phones:g=>{g.lineWidth=11;g.beginPath();g.arc(0,2,38,Math.PI,0);g.stroke();rr(g,-50,-2,24,46,11);rr(g,26,-2,24,46,11);},
 mug:g=>{rr(g,-34,-34,56,70,10);g.lineWidth=10;g.beginPath();g.arc(24,0,17,-1.5,1.5);g.stroke();},
 trousers:g=>{g.beginPath();g.moveTo(-30,-54);g.lineTo(30,-54);g.lineTo(36,54);g.lineTo(8,54);g.lineTo(0,-20);g.lineTo(-8,54);g.lineTo(-36,54);g.fill();},
 dress:g=>{g.beginPath();g.moveTo(-18,-54);g.lineTo(-8,-54);g.quadraticCurveTo(0,-42,8,-54);g.lineTo(18,-54);g.lineTo(16,-12);g.lineTo(44,54);g.lineTo(-44,54);g.lineTo(-16,-12);g.fill();},
 glasses:g=>{g.lineWidth=8;g.beginPath();g.ellipse(-28,0,22,19,0,0,7);g.stroke();g.beginPath();g.ellipse(28,0,22,19,0,0,7);g.fill();g.beginPath();g.moveTo(-7,-4);g.quadraticCurveTo(0,-11,7,-4);g.stroke();},
 plant:g=>{g.beginPath();g.moveTo(-24,14);g.lineTo(24,14);g.lineTo(17,54);g.lineTo(-17,54);g.fill();for(const a of [-.8,-.3,.25,.75]){g.save();g.rotate(a);g.beginPath();g.ellipse(0,-28,10,34,0,0,7);g.fill();g.restore();}},
 phone:g=>{rr(g,-26,-54,52,108,10);},
 cushion:g=>{g.beginPath();g.moveTo(-46,-42);g.quadraticCurveTo(0,-30,46,-42);g.quadraticCurveTo(34,0,46,42);g.quadraticCurveTo(0,30,-46,42);g.quadraticCurveTo(-34,0,-46,-42);g.fill();},
 pan:g=>{g.beginPath();g.arc(-14,6,38,0,7);g.fill();g.save();g.translate(14,-18);g.rotate(-.75);rr(g,0,-7,58,14,7);g.restore();},
 jar:g=>{rr(g,-30,-40,60,20,6);rr(g,-36,-16,72,62,14);},
 stool:g=>{rr(g,-42,-34,84,18,9);g.lineWidth=8;g.beginPath();g.moveTo(-26,-16);g.lineTo(-38,52);g.moveTo(26,-16);g.lineTo(38,52);g.moveTo(-32,20);g.lineTo(32,20);g.stroke();}
};
const PAIR=[['#f7d9b0','#c4562c'],['#bfe3dd','#0e6e66'],['#f6c6bd','#b3261e'],['#dfeab8','#4d7c0f'],['#f3efe6','#1d3b42'],['#fbd38a','#8a4b08'],['#cfe0ee','#1f4e79'],['#0f766e','#d6f5ee'],['#e9e2d6','#a16207'],['#d9412f','#ffe3da'],['#f4d5dc','#9d2449'],['#1d3b42','#f3c98b'],['#f2a93b','#4a2a05'],['#d8e8d2','#256b3a'],['#e7ddf0','#5b3a7a'],['#9ed8cf','#0b3f3c']];
const RAW=[['IMG_0412.jpg','colour: ??','size: --'],['untitled(3).png','title: ','desc: missing'],['SKU 88120-B','colour: blu','fabric: ?'],['DSC01177.jpg','size: 40/M/L?','price: --'],['copy of copy','title: CHIAR','colour: '],['row 20418','#REF!','#REF!'],['IMG_0413.jpg','colour: Navy/nvy','size: '],['final_v2.xlsx','desc: ','care: ??'],['scan0009','material: ','colour: tan?'],['IMG_7730.jpg','duplicate?','size: --'],['row 20977','title: N/A','brand: '],['photo 1 (1)','blurred','desc: '],['SKU 90331','colour: red red','size: XL?'],['new item','title: ','title: '],['IMG_2201.jpg','no image','code: --'],['supplier.csv','desc: see pdf','size: ']];

export function faces(size=2048){ // left half: raw files. right half: finished listings
  const W=size,H=size/2,c=cv(W,H),g=c.getContext('2d'),w=W/8,h=H/4;const names=Object.keys(P);
  for(let i=0;i<16;i++){
    const x=(i%4)*w,y=(3-Math.floor(i/4))*h;
    // canvas textures are flipped, so row 0 of the shader is the bottom row here
    g.save();g.translate(x,y);g.scale(w/256,h/256);g.beginPath();g.rect(0,0,256,256);g.clip();
    g.fillStyle=['#e9e6df','#dcdad3','#cfd6d8','#e4d9c6'][i%4];g.fillRect(0,0,256,256);
    g.fillStyle='rgba(20,40,46,.13)';g.fillRect(16,14,224,122);
    g.strokeStyle='rgba(20,40,46,.38)';g.lineWidth=3;g.beginPath();g.moveTo(16,14);g.lineTo(240,136);g.moveTo(240,14);g.lineTo(16,136);g.stroke();g.strokeRect(16,14,224,122);
    g.fillStyle='#17323a';g.font='600 27px ui-monospace,Menlo,Consolas,monospace';RAW[i].forEach((t,j)=>{if(j)g.fillStyle=i%3===j%3?'#b3372a':'#3c545b';g.fillText(t,16,170+j*32);});
    g.restore();
    const X=x+W/2,[bg,fg]=PAIR[i];g.save();g.translate(X,y);g.scale(w/256,h/256);g.beginPath();g.rect(0,0,256,256);g.clip();
    g.fillStyle='#fbfaf7';g.fillRect(0,0,256,256);g.fillStyle=bg;g.fillRect(0,0,256,170);
    g.save();g.translate(128,86);g.scale(1.33,1);// the card is 3:4, so widen what is drawn
    const o=cv(200,170),q=o.getContext('2d');q.translate(100,85);q.fillStyle=q.strokeStyle=fg;q.lineCap='round';P[names[i]](q);g.fillStyle='rgba(0,0,0,.10)';g.beginPath();g.ellipse(0,58,44,8,0,0,7);g.fill();g.drawImage(o,-100,-85);g.restore();
    g.fillStyle='#17323a';rr(g,18,190,150,13,6);g.fillStyle='#9aa9ac';rr(g,18,213,190,9,4);rr(g,18,231,120,9,4);
    g.fillStyle='#17a34a';g.beginPath();g.ellipse(222,197,17,13,0,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(214,197);g.lineTo(220,202);g.lineTo(231,191);g.stroke();
    g.restore();
  }
  return tex(c);
}

// ---- the sample listing, large. every part has a messy back and a finished front ----
const F='Urbanist, system-ui, sans-serif',M='ui-monospace,Menlo,Consolas,"DejaVu Sans Mono",monospace';
export function plates(ph){
  const T={},W=1600,make=(h,draw)=>{const c=cv(W,h),g=c.getContext('2d');draw(g,h);return tex(c,16);};
  const paper=(g,h,k)=>{g.fillStyle=k;g.fillRect(0,0,W,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${i%2?'255,255,255':'60,45,20'},.05)`;g.fillRect((i*733)%W,(i*397)%h,60+(i*31)%160,2);}};
  T.photoRaw=make(1218,(g,h)=>{g.fillStyle='#f4f1ea';g.fillRect(0,0,W,h);g.drawImage(ph.raw,44,44,W-88,h-210);g.fillStyle='#23343a';g.font=`600 74px ${M}`;g.fillText('IMG_0412 (1).jpg',56,h-62);g.fillStyle='#c22d20';g.textAlign='right';g.fillText('blurry??',W-56,h-62);});
  T.photo=make(1218,(g,h)=>g.drawImage(ph.ground,0,0,W,h));
  T.cut=tex(ph.cut,16);
  T.wordsRaw=make(410,(g,h)=>{paper(g,h,'#f1dfae');g.strokeStyle='rgba(60,110,140,.35)';g.lineWidth=3;for(let y=96;y<h;y+=100){g.beginPath();g.moveTo(0,y+18);g.lineTo(W,y+18);g.stroke();}
    g.fillStyle='#22323a';g.font=`600 92px ${M}`;g.fillText('title: CHIAR yelow',50,120);g.fillText('desc:  see pdf',50,226);g.fillStyle='#c22d20';g.fillText('which pdf???',50,340);g.strokeStyle='#c22d20';g.lineWidth=9;g.beginPath();g.ellipse(560,88,165,62,-.05,0,7);g.stroke();});
  T.words=make(410,g=>{g.fillStyle='#fff';g.fillRect(0,0,W,410);g.fillStyle='#0c2329';g.font=`600 146px ${F}`;g.fillText('Velvet tub chair',34,142);g.fillStyle='#29424b';g.font=`500 84px ${F}`;g.fillText('Deep, curved seat with a hand-stitched',36,262);g.fillText('back, on a solid oak base.',36,362);});
  T.attrsRaw=make(252,(g,h)=>{g.fillStyle='#eef1ee';g.fillRect(0,0,W,h);g.fillStyle='#d5dcd8';g.fillRect(0,0,W,70);g.fillStyle='#f4c4bc';g.fillRect(560,70,480,h);g.strokeStyle='#8c9c99';g.lineWidth=4;for(const x of[560,1040]){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}g.strokeRect(2,2,W-4,h-4);
    g.fillStyle='#4a5f64';g.font=`600 50px ${M}`;['colour','material','size'].forEach((t,i)=>g.fillText(t,[36,596,1076][i],52));g.font=`600 92px ${M}`;g.fillStyle='#22323a';g.fillText('ylw / or?',36,192);g.fillStyle='#c22d20';g.fillText('#REF!',596,192);g.fillText('-- cm',1076,192);});
  T.attrs=make(252,(g,h)=>{g.fillStyle='#fff';g.fillRect(0,0,W,h);[['Saffron','#e79213'],['Velvet',null],['82 cm wide',null]].forEach(([t,k],i)=>{const x=[34,560,980][i],w=[494,388,586][i];g.fillStyle='#e8eeed';rr(g,x,26,w,200,100);let tx=x+w/2;g.textAlign='center';if(k){g.fillStyle=k;g.beginPath();g.arc(x+100,126,56,0,7);g.fill();g.textAlign='left';tx=x+182;}g.fillStyle='#0c2329';g.font=`600 90px ${F}`;g.fillText(t,tx,157);});});
  T.readyRaw=make(212,(g,h)=>{paper(g,h,'#d9d4c8');g.strokeStyle='#c22d20';g.lineWidth=12;g.strokeRect(30,26,W-60,h-52);g.fillStyle='#c22d20';g.font=`700 98px ${M}`;g.textAlign='center';g.fillText('NOT READY: 4 errors',W/2,142);});
  T.ready=make(212,(g,h)=>{g.fillStyle='#0e8a44';g.fillRect(0,0,W,h);g.strokeStyle='#fff';g.lineWidth=20;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(330,108);g.lineTo(372,150);g.lineTo(452,64);g.stroke();g.fillStyle='#fff';g.font=`600 112px ${F}`;g.fillText('Ready to go live',510,144);});
  // the advert, and the post
  const chairAt=(g,x,y,w)=>g.drawImage(ph.cut,x-w/2,y,w,w*ph.cut.height/ph.cut.width);T.chairAt=chairAt;
  {const c=cv(2000,1050),g=c.getContext('2d');let q=g.createLinearGradient(0,0,2000,1050);q.addColorStop(0,'#0a5a60');q.addColorStop(1,'#06343f');g.fillStyle=q;g.fillRect(0,0,2000,1050);
    g.fillStyle='#e4502f';g.beginPath();g.arc(1500,540,430,0,7);g.fill();g.fillStyle='#042a33';g.beginPath();g.moveTo(0,1050);g.lineTo(0,905);g.lineTo(2000,905);g.lineTo(2000,1050);g.fill();g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(1510,900,370,42,0,0,7);g.fill();
    g.fillStyle='#fff';g.font=`600 250px ${F}`;g.fillText('Sit back.',96,430);g.font=`500 92px ${F}`;g.fillText('The velvet tub chair',108,566);rr(g,108,660,460,140,70);g.fillStyle='#06343f';g.font=`600 76px ${F}`;g.textAlign='center';g.fillText('Shop now',338,756);g.textAlign='left';g.fillStyle='rgba(255,255,255,.85)';g.font=`600 52px ${F}`;g.fillText('Sponsored',108,136);T.ad=tex(c,16);}
  {const c=cv(1300,1700),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,1300,1700);g.fillStyle='#0a5a60';g.beginPath();g.arc(118,112,62,0,7);g.fill();g.fillStyle='#f39a1e';g.beginPath();g.arc(118,112,30,0,7);g.fill();g.fillStyle='#0c2329';g.font=`600 74px ${F}`;g.fillText('Your brand',212,137);for(let i=0;i<3;i++){g.beginPath();g.arc(1130+i*38,112,10,0,7);g.fill();}
    g.save();g.beginPath();g.rect(0,216,1300,984);g.clip();let q=g.createLinearGradient(0,216,0,1200);q.addColorStop(0,'#f6b08c');q.addColorStop(1,'#ef8c6d');g.fillStyle=q;g.fillRect(0,216,1300,984);
    g.fillStyle='#fbd9b4';g.beginPath();g.moveTo(330,1040);g.lineTo(330,640);g.arc(650,640,320,Math.PI,0);g.lineTo(970,1040);g.fill();g.fillStyle='#8fc7c6';g.beginPath();g.moveTo(385,1040);g.lineTo(385,645);g.arc(650,645,265,Math.PI,0);g.lineTo(915,1040);g.fill();g.fillStyle='#fff3da';g.beginPath();g.arc(770,560,62,0,7);g.fill();g.fillStyle='#3f949b';g.fillRect(385,830,530,210);g.fillStyle='#d9694e';g.fillRect(0,1030,1300,170);g.fillStyle='rgba(70,15,10,.32)';g.beginPath();g.ellipse(660,1118,390,40,0,0,7);g.fill();g.restore();
    g.fillStyle='#e5352a';g.beginPath();g.moveTo(112,1356);g.bezierCurveTo(20,1290,40,1226,84,1230);g.bezierCurveTo(100,1231,110,1244,112,1256);g.bezierCurveTo(114,1244,124,1231,140,1230);g.bezierCurveTo(184,1226,204,1290,112,1356);g.fill();
    g.strokeStyle='#0c2329';g.lineWidth=11;g.lineJoin='round';g.beginPath();g.roundRect(248,1238,122,92,40);g.moveTo(284,1328);g.lineTo(272,1364);g.lineTo(322,1330);g.stroke();g.beginPath();g.moveTo(436,1282);g.lineTo(560,1232);g.lineTo(512,1356);g.lineTo(488,1302);g.closePath();g.stroke();
    g.fillStyle='#e9efee';rr(g,48,1406,760,116,58);g.fillStyle='#0c2329';g.font=`500 62px ${F}`;g.fillText('Does it come in green?',92,1486);g.fillStyle='#0a5a60';rr(g,500,1546,752,116,58);g.fillStyle='#fff';g.fillText('Yes, from next month.',566,1626);T.post=tex(c,16);}
  // what the slab shows before anything is in place
  const c=cv(1320,1760),g=c.getContext('2d');g.strokeStyle='rgba(12,60,74,.34)';g.lineWidth=5;g.setLineDash([26,20]);[[56,56,1208,920,40],[56,1008,1208,310,30],[56,1342,1208,190,95],[56,1560,1208,160,80]].forEach(q=>{g.beginPath();g.roundRect(...q);g.stroke();});T.slots=tex(c,8);
  return T;
}
// one velvet chair, photographed as it arrives and as it goes live
export function photos(renderer,k=1){
  const W=Math.round(1600*k),H=Math.round(1218*k),s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,W/H,.1,60),rt=new THREE.WebGLRenderTarget(W,H,{samples:4,type:THREE.HalfFloatType});
  const surf=(nu,nv,f)=>{const g=new THREE.PlaneGeometry(1,1,nu,nv),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const q=f(uv.getX(i),uv.getY(i));p.setXYZ(i,...q);}g.computeVertexNormals();return g;};
  const velvet=new THREE.MeshPhysicalMaterial({color:'#d97a06',roughness:.72,sheen:1,sheenColor:new THREE.Color('#ffcf7a'),sheenRoughness:.38,side:2});
  const oak=new THREE.MeshStandardMaterial({color:'#8a5a32',roughness:.55});
  const chair=new THREE.Group(),add=(g,m)=>{const x=new THREE.Mesh(g,m);x.castShadow=x.receiveShadow=true;chair.add(x);return x;};
  const puck=(r,y0,y1,q)=>{const pts=[[0,y0]];for(let i=0;i<=10;i++){const a=-Math.PI/2+i/10*Math.PI/2;pts.push([r-q+Math.cos(a)*q,y0+q+Math.sin(a)*q]);}for(let i=0;i<=10;i++){const a=i/10*Math.PI/2;pts.push([r-q+Math.cos(a)*q,y1-q+Math.sin(a)*q]);}pts.push([r*.5,y1+.06],[0,y1+.08]);return new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),96);};
  add(new THREE.CylinderGeometry(1.12,1.02,.3,80),oak).position.y=.15;
  add(puck(1.42,.3,1.12,.2),velvet);add(puck(1.24,1.06,1.56,.23),velvet).position.z=.12;
  // the back: a wrapped shell, stitched into soft channels
  const A=2.25;add(surf(420,72,(u,v)=>{const t=u*2-1,a=t*A,end=Math.pow(Math.max(0,1-Math.pow(Math.abs(t),14)),.5),top=1.72+1.12*Math.pow(Math.cos(Math.min(1,Math.abs(t)*1.02)*Math.PI/2),1.15),y0=.34,th=.23*end+.002,n=11.5,ch=.055*Math.pow(Math.abs(Math.cos(t*n*Math.PI/2)),.55);
    const q=v*Math.PI*2,c=Math.cos(q),z=Math.sin(q),se=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x),e);const rr=se(c,.62)*th+(c>0?ch:-ch)*end,mid=(y0+top)/2,hh=(top-y0)/2;const y=mid+se(z,.34)*hh*(.985+.015*end);const R=1.5+rr+.10*(y-1);return[Math.sin(a)*R,y,-Math.cos(a)*R];}),velvet);
  chair.rotation.y=-.52;s.add(chair);
  const ground=new THREE.Color('#a9ccc9'),floorM=new THREE.MeshStandardMaterial({color:'#9fc7c4',roughness:1}),floor=new THREE.Mesh(new THREE.PlaneGeometry(90,90),floorM);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;s.add(floor);
  const key=new THREE.DirectionalLight('#fff1dd',3.3);key.position.set(-5,7,5.5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=10;key.shadow.blurSamples=16;key.shadow.bias=-.0006;Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6});
  const rim=new THREE.DirectionalLight('#ffd9a0',1.6);rim.position.set(6,4,-5);const fill=new THREE.HemisphereLight('#ffffff','#bcd6d2',1.35);s.add(key,rim,fill);
  const old=[renderer.shadowMap.enabled,renderer.shadowMap.type,renderer.toneMapping,renderer.outputColorSpace];renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.VSMShadowMap;
  const enc=v=>v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055,lut=new Uint8Array(65536);for(let i=0;i<65536;i++){const v=THREE.DataUtils.fromHalfFloat(i);lut[i]=255*enc(Math.min(1,Math.max(0,v||0)));}
  const shot=alpha=>{renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(s,cam);const b=new Uint16Array(W*H*4);renderer.readRenderTargetPixels(rt,0,0,W,H,b);renderer.setRenderTarget(null);
    const c=cv(W,H),g=c.getContext('2d'),d=g.createImageData(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=((H-1-y)*W+x)*4,o=(y*W+x)*4;let a=1;if(alpha){a=Math.min(1,THREE.DataUtils.fromHalfFloat(b[i+3]));if(a<=0)continue;}
      for(let j=0;j<3;j++)d.data[o+j]=a<1?255*enc(Math.min(1,THREE.DataUtils.fromHalfFloat(b[i+j])/a)):lut[b[i+j]];d.data[o+3]=255*a;}
    g.putImageData(d,0,0);return c;};
  const aim=f=>{cam.fov=f;cam.position.set(0,3.5,10.4);cam.lookAt(0,1.62,0);cam.updateProjectionMatrix();};
  // the finished picture: an empty set with the chair's shadow, and the chair on its own, so it can step out of the frame
  s.background=ground;s.fog=new THREE.Fog('#a9ccc9',11,24);aim(22);velvet.colorWrite=oak.colorWrite=false;velvet.depthWrite=oak.depthWrite=false;const groundShot=shot();
  velvet.colorWrite=oak.colorWrite=velvet.depthWrite=oak.depthWrite=true;s.background=null;s.fog=null;floor.visible=false;aim(2*Math.atan(1.25*Math.tan(11*Math.PI/180))*180/Math.PI);const cut=shot(true);
  // the supplier's photo: tilted, dim, clutter behind it
  floor.visible=true;s.background=new THREE.Color('#5d625c');floorM.color.set('#6f6a5e');key.color.set('#d6e6c8');key.intensity=1.0;key.position.set(6,4,2);rim.intensity=0;fill.intensity=.7;fill.color.set('#cbd8c0');
  const junk=new THREE.Group();[[-3.2,1.1,-2.4,2,2.2,1.6,'#7d5a3c'],[2.9,.8,-2,2.4,1.6,1.4,'#41566a'],[3.4,2.1,-2.4,1.3,1,1.2,'#8a8570'],[-2.1,.35,1.3,1.1,.7,.8,'#a08c5c']].forEach(([x,y,z,w,h,d,q])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:q,roughness:.9}));m.position.set(x,y,z);m.rotation.y=x*.2;m.castShadow=m.receiveShadow=true;junk.add(m);});
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(40,16),new THREE.MeshStandardMaterial({color:'#7c8074'}));wall.position.set(0,5,-4.5);s.add(junk,wall);
  cam.fov=26;cam.position.set(1.4,4.4,11.4);cam.lookAt(.75,1.9,0);cam.rotation.z=.19;cam.updateProjectionMatrix();const raw=shot();
  [renderer.shadowMap.enabled,renderer.shadowMap.type,renderer.toneMapping,renderer.outputColorSpace]=old;rt.dispose();
  return{raw,ground:groundShot,cut};
}
