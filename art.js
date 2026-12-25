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
// k: drawn at this share of full size (phones use half). sent: hands each picture to the graphics card as soon as it is drawn
export async function plates(ph,rest,k,sent){
  const T={},W=1600,big=(w,h)=>{const c=cv(Math.round(w*k),Math.round(h*k)),g=c.getContext('2d');g.scale(k,k);return[c,g];},done=c=>{const t=tex(c,k<1?8:16);sent(t);return t;},make=(h,draw)=>{const [c,g]=big(W,h);draw(g,h);return done(c);};
  const paper=(g,h,k)=>{g.fillStyle=k;g.fillRect(0,0,W,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${i%2?'255,255,255':'60,45,20'},.05)`;g.fillRect((i*733)%W,(i*397)%h,60+(i*31)%160,2);}};
  T.photoRaw=make(1218,(g,h)=>{g.fillStyle='#f4f1ea';g.fillRect(0,0,W,h);g.drawImage(ph.raw,44,44,W-88,h-210);g.fillStyle='#23343a';g.font=`600 74px ${M}`;g.fillText('IMG_0412 (1).jpg',56,h-62);g.fillStyle='#c22d20';g.textAlign='right';g.fillText('blurry??',W-56,h-62);});
  await rest();
  T.photo=make(1218,(g,h)=>g.drawImage(ph.ground,0,0,W,h));
  if(k<1){const [c,g]=big(ph.cut.width,ph.cut.height);g.drawImage(ph.cut,0,0);T.cut=done(c);}else T.cut=done(ph.cut);
  await rest();
  T.wordsRaw=make(410,(g,h)=>{paper(g,h,'#f1dfae');g.strokeStyle='rgba(60,110,140,.35)';g.lineWidth=3;for(let y=96;y<h;y+=100){g.beginPath();g.moveTo(0,y+18);g.lineTo(W,y+18);g.stroke();}
    g.fillStyle='#22323a';g.font=`600 92px ${M}`;g.fillText('title: CHIAR yelow',50,120);g.fillText('desc:  see pdf',50,226);g.fillStyle='#c22d20';g.fillText('which pdf???',50,340);g.strokeStyle='#c22d20';g.lineWidth=9;g.beginPath();g.ellipse(560,88,165,62,-.05,0,7);g.stroke();});
  await rest();
  T.words=make(410,g=>{g.fillStyle='#fff';g.fillRect(0,0,W,410);g.fillStyle='#0c2329';g.font=`600 146px ${F}`;g.fillText('Velvet tub chair',34,142);g.fillStyle='#29424b';g.font=`500 84px ${F}`;g.fillText('Deep, curved seat with a hand-stitched',36,262);g.fillText('back, on a solid oak base.',36,362);});
  await rest();
  T.attrsRaw=make(252,(g,h)=>{g.fillStyle='#eef1ee';g.fillRect(0,0,W,h);g.fillStyle='#d5dcd8';g.fillRect(0,0,W,70);g.fillStyle='#f4c4bc';g.fillRect(560,70,480,h);g.strokeStyle='#8c9c99';g.lineWidth=4;for(const x of[560,1040]){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}g.strokeRect(2,2,W-4,h-4);
    g.fillStyle='#4a5f64';g.font=`600 50px ${M}`;['colour','material','size'].forEach((t,i)=>g.fillText(t,[36,596,1076][i],52));g.font=`600 92px ${M}`;g.fillStyle='#22323a';g.fillText('ylw / or?',36,192);g.fillStyle='#c22d20';g.fillText('#REF!',596,192);g.fillText('-- cm',1076,192);});
  T.attrs=make(252,(g,h)=>{g.fillStyle='#fff';g.fillRect(0,0,W,h);[['Saffron','#e79213'],['Velvet',null],['82 cm wide',null]].forEach(([t,k],i)=>{const x=[34,560,980][i],w=[494,388,586][i];g.fillStyle='#e8eeed';rr(g,x,26,w,200,100);let tx=x+w/2;g.textAlign='center';if(k){g.fillStyle=k;g.beginPath();g.arc(x+100,126,56,0,7);g.fill();g.textAlign='left';tx=x+182;}g.fillStyle='#0c2329';g.font=`600 90px ${F}`;g.fillText(t,tx,157);});});
  await rest();
  T.readyRaw=make(212,(g,h)=>{paper(g,h,'#d9d4c8');g.strokeStyle='#c22d20';g.lineWidth=12;g.strokeRect(30,26,W-60,h-52);g.fillStyle='#c22d20';g.font=`700 98px ${M}`;g.textAlign='center';g.fillText('NOT READY: 4 errors',W/2,142);});
  T.ready=make(212,(g,h)=>{g.fillStyle='#0e8a44';g.fillRect(0,0,W,h);g.strokeStyle='#fff';g.lineWidth=20;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(330,108);g.lineTo(372,150);g.lineTo(452,64);g.stroke();g.fillStyle='#fff';g.font=`600 112px ${F}`;g.fillText('Ready to go live',510,144);});
  await rest();
  // the advert, and the post
  const chairAt=(g,x,y,w)=>g.drawImage(ph.cut,x-w/2,y,w,w*ph.cut.height/ph.cut.width);T.chairAt=chairAt;
  {const [c,g]=big(2000,1050);let q=g.createLinearGradient(0,0,2000,1050);q.addColorStop(0,'#0a5a60');q.addColorStop(1,'#06343f');g.fillStyle=q;g.fillRect(0,0,2000,1050);
    g.fillStyle='#e4502f';g.beginPath();g.arc(1500,540,430,0,7);g.fill();g.fillStyle='#042a33';g.beginPath();g.moveTo(0,1050);g.lineTo(0,905);g.lineTo(2000,905);g.lineTo(2000,1050);g.fill();g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(1510,900,370,42,0,0,7);g.fill();
    g.fillStyle='#fff';g.font=`600 250px ${F}`;g.fillText('Sit back.',96,430);g.font=`500 92px ${F}`;g.fillText('The velvet tub chair',108,566);rr(g,108,660,460,140,70);g.fillStyle='#06343f';g.font=`600 76px ${F}`;g.textAlign='center';g.fillText('Shop now',338,756);g.textAlign='left';g.fillStyle='rgba(255,255,255,.85)';g.font=`600 52px ${F}`;g.fillText('Sponsored',108,136);T.ad=done(c);}
  await rest();
  {const [c,g]=big(1300,1700);g.fillStyle='#fff';g.fillRect(0,0,1300,1700);g.fillStyle='#0a5a60';g.beginPath();g.arc(118,112,62,0,7);g.fill();g.fillStyle='#f39a1e';g.beginPath();g.arc(118,112,30,0,7);g.fill();g.fillStyle='#0c2329';g.font=`600 74px ${F}`;g.fillText('Your brand',212,137);for(let i=0;i<3;i++){g.beginPath();g.arc(1130+i*38,112,10,0,7);g.fill();}
    g.save();g.beginPath();g.rect(0,216,1300,984);g.clip();let q=g.createLinearGradient(0,216,0,1200);q.addColorStop(0,'#f6b08c');q.addColorStop(1,'#ef8c6d');g.fillStyle=q;g.fillRect(0,216,1300,984);
    g.fillStyle='#fbd9b4';g.beginPath();g.moveTo(330,1040);g.lineTo(330,640);g.arc(650,640,320,Math.PI,0);g.lineTo(970,1040);g.fill();g.fillStyle='#8fc7c6';g.beginPath();g.moveTo(385,1040);g.lineTo(385,645);g.arc(650,645,265,Math.PI,0);g.lineTo(915,1040);g.fill();g.fillStyle='#fff3da';g.beginPath();g.arc(770,560,62,0,7);g.fill();g.fillStyle='#3f949b';g.fillRect(385,830,530,210);g.fillStyle='#d9694e';g.fillRect(0,1030,1300,170);g.fillStyle='rgba(70,15,10,.32)';g.beginPath();g.ellipse(660,1118,390,40,0,0,7);g.fill();g.restore();
    g.fillStyle='#e5352a';g.beginPath();g.moveTo(112,1356);g.bezierCurveTo(20,1290,40,1226,84,1230);g.bezierCurveTo(100,1231,110,1244,112,1256);g.bezierCurveTo(114,1244,124,1231,140,1230);g.bezierCurveTo(184,1226,204,1290,112,1356);g.fill();
    g.strokeStyle='#0c2329';g.lineWidth=11;g.lineJoin='round';g.beginPath();g.roundRect(248,1238,122,92,40);g.moveTo(284,1328);g.lineTo(272,1364);g.lineTo(322,1330);g.stroke();g.beginPath();g.moveTo(436,1282);g.lineTo(560,1232);g.lineTo(512,1356);g.lineTo(488,1302);g.closePath();g.stroke();
    g.fillStyle='#e9efee';rr(g,48,1406,760,116,58);g.fillStyle='#0c2329';g.font=`500 62px ${F}`;g.fillText('Does it come in green?',92,1486);g.fillStyle='#0a5a60';rr(g,500,1546,752,116,58);g.fillStyle='#fff';g.fillText('Yes, from next month.',566,1626);T.post=done(c);}
  await rest();
  // what the slab shows before anything is in place
  const [c,g]=big(1320,1760);g.strokeStyle='rgba(12,60,74,.34)';g.lineWidth=5;g.setLineDash([26,20]);[[56,56,1208,920,40],[56,1008,1208,310,30],[56,1342,1208,190,95],[56,1560,1208,160,80]].forEach(q=>{g.beginPath();g.roundRect(...q);g.stroke();});T.slots=done(c);
  return T;
}
