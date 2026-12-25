// Where every card goes in every place. Each place is laid out once, as positions,
// directions and tints, then the shader flies the cards from one to the next.
// Runs inside a worker, so it never touches the page.
import * as THREE from './three.core.min.js';
import { MASKS } from './masks.js';
export const CENTERS=[[0,0,0],[0,5,-112],[0,0,-200],...[0,1,2,3,4,5,6].map(i=>[0,6.4,-290-i*26]),[0,0,-540],[0,6,-650],[0,9.6,-735]];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b];};
export const K={orange:lin('#f59a18'),teal:lin('#10b5a4'),lime:lin('#8fd014'),green:lin('#1fa552'),red:lin('#e5352a'),ink:lin('#0d2a31'),white:lin('#fbf8f2'),sand:lin('#f1dcc0')};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};

// patch: a surface given by at(u,v)->{p,n,up}, its size, tint, group and an optional mask(u,v)->bool|tint
const flat=(o,ux,uy,w,h,x={})=>{ux=ux.clone().normalize();uy=uy.clone().normalize();const n=V().crossVectors(ux,uy);return{w,h,at:(u,v)=>({p:o.clone().addScaledVector(ux,(u-.5)*w).addScaledVector(uy,(v-.5)*h),n,up:uy}),cu:x.mask?0:1,cv:1,...x};};
function box(cx,cy,cz,w,h,d,x={},faces='fblrt',ry=0){
  const m=new THREE.Matrix4().makeRotationY(ry),o=V(cx,cy,cz),r=(a,b,c)=>V(a,b,c).applyMatrix4(m),X=r(1,0,0),Y=V(0,1,0),Z=r(0,0,1),out=[];
  if(faces.includes('f'))out.push(flat(o.clone().addScaledVector(Z,d/2),X,Y,w,h,x));
  if(faces.includes('b'))out.push(flat(o.clone().addScaledVector(Z,-d/2),X.clone().negate(),Y,w,h,x));
  if(faces.includes('l'))out.push(flat(o.clone().addScaledVector(X,-w/2),Z,Y,d,h,x));
  if(faces.includes('r'))out.push(flat(o.clone().addScaledVector(X,w/2),Z.clone().negate(),Y,d,h,x));
  if(faces.includes('t'))out.push(flat(o.clone().addScaledVector(Y,h/2),X,Z.clone().negate(),w,d,x));
  return out;
}
const annulus=(c,r0,r1,x={})=>({cu:96,cv:1,wrap:1,w:Math.PI*(r0+r1),h:r1-r0,at:(u,v)=>{const a=u*Math.PI*2,r=r0+(r1-r0)*v;const e=V(Math.cos(a),Math.sin(a),0);return{p:c.clone().addScaledVector(e,r),n:V(0,0,1),up:e};},...x});
const tube=(a,b,r,x={})=>{const d=b.clone().sub(a),L=d.length(),e=d.clone().normalize(),s=Math.abs(e.z)>.9?V(1,0,0):V(0,0,1).cross(e).normalize(),t=V().crossVectors(e,s),T=L+Math.PI*r;
  return{wrap:1,closed:1,cu:28,cv:Math.min(60,Math.max(16,Math.round(T*5))),deep:Math.min(.05,r*.3),w:2*Math.PI*r,h:T,at:(u,v)=>{const q=u*Math.PI*2,l=v*T-Math.PI*r/2,rad=s.clone().multiplyScalar(Math.cos(q)).addScaledVector(t,Math.sin(q));
    if(l<0){const k=-l/r;return{p:a.clone().addScaledVector(rad,r*Math.cos(k)).addScaledVector(e,-r*Math.sin(k)),n:rad.clone().multiplyScalar(Math.cos(k)).addScaledVector(e,-Math.sin(k)),up:e};}
    if(l>L){const k=(l-L)/r;return{p:b.clone().addScaledVector(rad,r*Math.cos(k)).addScaledVector(e,r*Math.sin(k)),n:rad.clone().multiplyScalar(Math.cos(k)).addScaledVector(e,Math.sin(k)),up:e};}
    return{p:a.clone().addScaledVector(e,l).addScaledVector(rad,r),n:rad,up:e};},...x};};
function maskOf({W,H,r}){const d=new Uint8Array(W*H);let i=0,on=0,n=0;for(const k of r.split(' ')){const q=parseInt(k,36);if(on){d.fill(1,i,i+q);n+=q;}i+=q;on^=1;}
  const f=(u,v)=>d[Math.min(H-1,Math.floor((1-v)*H))*W+Math.min(W-1,Math.floor(u*W))]===1;f.frac=n/(W*H);return f;}

// a clean patch: its cards stay inside the edge and a smooth skin covers them once they have landed
let tidy=false;const isClean=p=>p.clean??(tidy&&Array.isArray(p.tint)&&p.tint[0]>=0&&!p.mask&&!p.core&&!p.smooth);
let seen=[];
function fill(patches,N,delay){seen.push(...patches);patches=patches.filter(p=>!p.smooth); // tile the patches with about N cards, brick by brick
  // find the card size by counting alone, then lay the cards out once
  const area=patches.reduce((a,p)=>a+p.w*p.h*(p.mask?p.mask.frac:1)*(p.dense||1),0),out=[];let k=1,px;
  const grid=p=>{const q=px/Math.sqrt(p.dense||1);return[q,Math.max(1,Math.round(p.w/q)),Math.max(1,Math.round(p.h/(q*1.3333)))];};
  for(let t=0;t<7;t++){px=Math.sqrt(area/(N*1.3333))*k;let n=0;for(const p of patches){const [,c,r]=grid(p);if(!p.mask){n+=c*r;continue;}for(let j=0;j<r;j++)for(let i=0;i<c;i++)if(p.mask((i+.5)/c,(j+.5)/r))n++;}
    if(n<=N)break;k*=Math.sqrt(n/N)*1.004;}
  for(const p of patches){const [q,c,r]=grid(p),clean=isClean(p);
    for(let j=0;j<r;j++)for(let i=0;i<c;i++){let u=(i+.5)/c,v=(j+.5)/r;if(p.mask&&!p.mask(u,v))continue;let cap=9;if(clean){cap=.8*Math.min(p.wrap?9:p.w/.75,p.h);const m=Math.min(cap,q*1.34)*.5;if(!p.wrap)u=.5+(u-.5)*Math.max(0,1-2*m*.8/p.w);if(!p.closed)v=.5+(v-.5)*Math.max(0,1-2*m/p.h);}const a=p.at(u,v);
      out.push({p:a.p,n:a.n,up:a.up,s:Math.min(cap,Math.max(p.h/r,p.w/c*1.3333)*(p.fit||.93)),tint:typeof p.tint==='function'?p.tint(u,v):p.tint,g:p.g||0,delay:p.delay!==undefined?(typeof p.delay==='function'?p.delay(u,v):p.delay):undefined});}}
  return out;
}
// what is left over floats on the water as lanes, all moving the same way
function river(n,C,o={}){const out=[],{lanes=6,w=7,len=64,y=.16,x=0,s=.55}=o;for(let i=0;i<n;i++){const l=i%lanes,side=l<lanes/2?-1:1;const X=x+side*(o.gap||0)+(l-(lanes-1)/2)*w/lanes+(rnd()-.5)*.18;
  out.push({p:V(C.x+X,y,C.z+12-(Math.floor(i/lanes)+rnd()*.3)/(n/lanes)*len),n:V(0,1,.05).normalize(),up:V(0,0,-1),s:s*(.8+.4*rnd()),g:4});}return out;}

export const TIERS=[0,1,2,3,4].map(i=>({r:27+i*.8,y:.25+i*2.42,h:2.42}));
// a sweep of listings along a path, wide face to the viewer
const ribbon=(pts,w)=>{const c=new THREE.CatmullRomCurve3(pts),L=c.getLength();return{w,h:L,fit:.92,dense:.16,nocore:1,delay:(u,v)=>v*.8,at:(u,v)=>{const t=Math.min(.999,Math.max(.001,v)),e=c.getTangentAt(t),p=c.getPointAt(t);let n=V(0,.35,1);n.addScaledVector(e,-n.dot(e)).normalize();const x=V().crossVectors(e,n).normalize(),q=(u-.5)*w*(.45+.55*Math.sin(Math.PI*Math.min(1,.12+v)));return{p:p.addScaledVector(x,q).addScaledVector(n,.35*Math.sin(u*5+v*22)),n,up:e};}};};
// a full, rounded heart
const heart=(c,w,tilt,turn,tint,delay)=>{const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0,turn,tilt)),o=t=>[Math.sin(t)**3*16/16.5,(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)+2.5)/16.5];
  const pt=(u,v)=>{const [x,y]=o(u*Math.PI*2),f=v*Math.PI,s=Math.pow(Math.sin(f),.8);return V(x*s,y*s,Math.cos(f)*.52).multiplyScalar(w);};
  return{w:1,h:1,wrap:1,closed:1,smooth:1,deep:0,cu:72,cv:36,g:1,tint,delay,at:(u,v)=>{const p=pt(u,v),q=Math.min(.97,Math.max(.03,v)),a=pt(u+.006,q).sub(pt(u-.006,q)),b=pt(u,q+.01).sub(pt(u,q-.01)),n=V().crossVectors(b,a);if(v<.04)n.set(0,0,1);else if(v>.96)n.set(0,0,-1);n.normalize();if(n.dot(p)<0&&Math.abs(n.dot(p))>.02*w)n.negate();return{p:p.applyMatrix4(m).add(c),n:n.applyMatrix4(m),up:V(0,1,0)};}};};
const LOGO=[[[-60,65.5],[-39,44.5],'orange'],[[60,-65.5],[39,-44.5],'green'],[[-60,65.5],[-60,-65.5],'orange'],[[60,-65.5],[60,65.5],'lime'],[[59.5,87.5],[-23.5,4.5],'teal'],[[-59.5,-87.5],[23.5,-4.5],'red']];

export const BUILD=[
 null,
 (N,C)=>{const o=[];for(let i=0;i<N;i++){const t=(i+.5)/N,arm=i%5,r=12+46*Math.pow(t,.8),a=arm*Math.PI*.4+r*.13+(rnd()-.5)*.35;const y=.3+4.2*Math.exp(-(r-12)*.05)*rnd()*rnd();
    o.push({p:V(C.x+Math.cos(a)*r,y,C.z+Math.sin(a)*r),n:V(Math.cos(a)*.35+(rnd()-.5)*.4,1,Math.sin(a)*.35+(rnd()-.5)*.4).normalize(),up:V(-Math.sin(a),0,Math.cos(a)),s:.5+.45*rnd()});}return o;},
 (N,C)=>{const R=12.5,L=112;return fill([{w:Math.PI*R,h:L,fit:.9,at:(u,v)=>{const a=u*Math.PI;return{p:V(Math.cos(a)*R,Math.sin(a)*R+.1,C.z+L/2-v*L),n:V(-Math.cos(a),-Math.sin(a),.16).normalize(),up:V(0,0,-1)};},delay:(u,v)=>v*.8+.2*rnd()}],N);},
 // 1 content writing: a page on which the cards write a description
 (N,C)=>{const m=maskOf(MASKS.page);
   const bend=(u,v)=>{const x=(u-.5)*17,y=(v-.5)*8.2;const z=-.028*x*x+.5*Math.sin(x*.35+y*.3);return V(x,y,z);};
   const at=(d)=>(u,v)=>{const p=bend(u,v),a=bend(u+.01,v).sub(p),b=bend(u,v+.01).sub(p),n=V().crossVectors(a,b).normalize();return{p:p.addScaledVector(n,d).add(C),n,up:b.normalize()};};
   const lines=(u,v)=>(Math.floor((1-v)*3)+u)/3*.85;
   const cur=at(.35)(.823,.18);
   return[...fill([{w:18.6,h:9.6,at:(u,v)=>at(0)(.5+(u-.5)*1.094,.5+(v-.5)*1.17),tint:K.white,clean:1,cu:64,cv:32,delay:(u,v)=>.4*u,dense:.5,fit:.97},{w:17,h:8.2,mask:m,at:at(.22),tint:K.ink,delay:lines,smooth:1,res:520},...box(cur.p.x,cur.p.y,cur.p.z,.16,1.9,.2,{tint:K.red,delay:.95})],Math.floor(N*.7)),...river(Math.floor(N*.3),C,{w:9})];},
 // 2 onboarding: two doors open and the lanes go through
 (N,C)=>{const y=C.y,g=[];const W=9,H=11,by=.2;
   g.push(...box(C.x-W/2-.6,by+H/2,C.z,1.2,H,1.6,{tint:K.white,delay:.1}),...box(C.x+W/2+.6,by+H/2,C.z,1.2,H,1.6,{tint:K.white,delay:.1}),...box(C.x,by+H+.6,C.z,W+2.4,1.2,1.6,{tint:K.white,delay:.25},'fblrt'));
   for(const s of[-1,1]){const a=s*1.02,hx=C.x+s*W/2,w=W/2-.1;const cx=hx-s*Math.cos(a)*w/2,cz=C.z+.4+Math.abs(Math.sin(a))*w/2;
     g.push(...box(cx,by+H/2,cz,w,H-.1,.3,{delay:(u,v)=>.4+.4*v,fit:.92,tint:undefined,dense:.13},'fb',a),...box(cx-s*Math.cos(a)*w*.38,by+H*.46,cz+Math.abs(Math.sin(a))*w*.38+.42,.28,1.5,.28,{tint:K.orange,delay:.9,smooth:1},'fblrt',a));}
   return[...fill(g,Math.floor(N*.72)),...river(Math.floor(N*.28),C,{lanes:8,w:7.6,len:90,s:.7})];},
 // 3 account management: a day that keeps turning
 (N,C)=>{const g=[annulus(C,5.95,6.35,{tint:K.sand}),annulus(C.clone().setZ(C.z-.35),6.3,6.6,{tint:K.orange}),annulus(C.clone().setZ(C.z-.5),4.3,5.95,{tint:K.ink}),annulus(C.clone().setZ(C.z-.7),2.05,4.3,{fit:.9,dense:.16,g:2}),annulus(C.clone().setZ(C.z-.5),0,2.05,{tint:K.ink}),annulus(C.clone().setZ(C.z+.6),0,.36,{tint:K.orange})];
   for(let i=0;i<12;i++){const a=i*Math.PI/6,e=V(Math.sin(a),Math.cos(a),0),b=i%3===0;g.push({...tube(C.clone().addScaledVector(e,b?4.75:5.1).setZ(C.z),C.clone().addScaledVector(e,5.6).setZ(C.z),b?.17:.1),tint:b?K.orange:K.white});}
   g.push({...tube(C.clone().add(V(0,-.7,.3)),C.clone().add(V(0,4.6,.35)),.12),tint:K.white,g:1},{...tube(C.clone().add(V(-.35,-.2,.15)),C.clone().add(V(2.5,1.45,.2)),.2),tint:K.orange,g:3});
   return[...fill(g,Math.floor(N*.72)),...river(Math.floor(N*.28),C,{w:9})];},
 // 4 reporting: the figures become a range of hills with a lit ridge
 (N,C)=>{const g=[],W=15.4,SETS=[
     {z:-3.6,k:[[1.0,.74,.46],[.93,.42,.20]],h:[3.0,4.2,3.7,5.4,4.9,6.8,6.3,8.9],x:.5,beads:1},
     {z:-1.2,k:[[.86,.20,.13],[.42,.05,.07]],h:[1.9,2.5,3.6,3.1,4.6,4.2,5.4,6.7],x:.1},
     {z:1.4,k:[[.05,.60,.53],[.005,.12,.17]],h:[.9,1.7,1.35,2.5,2.1,3.3,2.9,4.1],x:0}];
   SETS.forEach((q,n)=>{const f=u=>{const t=Math.min(6.999,Math.max(0,u*7)),i=Math.floor(t),e=t-i,a=q.h[Math.max(0,i-1)],b=q.h[i],c=q.h[i+1],d=q.h[Math.min(7,i+2)];return b+.5*e*(c-a+e*(2*a-5*b+4*c-d+e*(3*(b-c)+d-a)));};
     const H=Math.max(...q.h)+.3,X=u=>C.x+q.x+(u-.5)*W,fold=u=>C.z+q.z+.32*Math.sin(u*31+n*2);
     const pt=(u,y)=>({p:V(X(u),y,fold(u)),n:V(-.5*Math.cos(u*31+n*2),.12,1).normalize(),up:V(0,1,0)});
     const col=(u,v)=>{const m=Math.pow(Math.min(1,v),1.4),[a,b]=q.k;return a.map((c,i)=>b[i]+(c-b[i])*m);};
     let fr=0;for(let i=0;i<200;i++)fr+=f((i+.5)/200)/H/200;const mask=(u,v)=>v*H<f(u)-.12;mask.frac=fr;
     g.push({w:W,h:H,mask,at:(u,v)=>pt(u,v*H),tint:(u,v)=>col(u,v*H/f(u)),delay:(u,v)=>u*.7+.2*v,fit:.99,core:{at:(u,v)=>pt(u,Math.max(.02,v*f(u))),cu:150,cv:16,tint:col}});
     const r=q.beads?.13:.075,lit=q.beads?[1.9,1.75,1.5]:[1.45,1.3,1.1];g.push({w:2*Math.PI*r,h:W*1.1,smooth:1,cu:10,cv:220,deep:0,tint:lit,delay:(u,v)=>.15+v*.75,at:(u,v)=>{const a=u*Math.PI*2,y=f(v);const p=pt(v,y);return{p:p.p.add(V(0,Math.sin(a)*r,Math.cos(a)*r)),n:V(0,Math.sin(a),Math.cos(a)),up:V(1,0,0)};}});
     if(q.beads)q.h.forEach((h,i)=>{const u=i/7,p=pt(u,f(u)).p,R=i===7?.52:.3;g.push({...tube(p,p.clone().add(V(0,.01,0)),R),tint:i===7?[2.0,1.25,.45]:[1.6,1.5,1.3],delay:.2+i*.1,smooth:1});});});
   return[...fill(g,Math.floor(N*.8)),...river(Math.floor(N*.2),C,{w:15,lanes:8})];},
 // 5 performance marketing: the finished product up on a great billboard, carried by a wave of listings
 (N,C)=>{const g=[],X=C.x,Z=C.z,b=(x,y,z,w,h,d,o,f)=>g.push(...box(X+x,y,Z+z,w,h,d,o,f)),frame=[.012,.075,.09];
   b(0,7.0,0,15.7,8.5,.6,{tint:frame,delay:.15,dense:.35},'fblrt');b(0,2.66,0,15.7,.10,.62,{tint:frame,delay:.15},'f');
   for(const q of[-1,1])for(const k of[-.35,.35])b(q*4.9+k,1.35,-.1,.26,2.7,.26,{tint:frame,delay:.05},'fblr');
   b(0,2.2,1.15,16.2,.16,1.5,{tint:K.white,delay:.3},'fblrt');
   for(let i=0;i<34;i++)g.push({...tube(V(X-7.9+i*.4788,11.42,Z+.36),V(X-7.9+i*.4788,11.43,Z+.36),.085),tint:[2.1,1.6,.85],delay:.3+i*.015,smooth:1,cu:10,cv:8});
   g.push(ribbon([V(X-16,.2,Z-15),V(X-10.5,2.2,Z-10),V(X-6.5,7.4,Z-6),V(X-2,11.9,Z-3.6),V(X+3.6,12.7,Z-2.6),V(X+8,11.8,Z-2.6),V(X+9.6,9.0,Z-3.2),V(X+8.6,5.0,Z-4),V(X+6,.3,Z-5)],3.4));
   return[...fill(g,Math.floor(N*.84)),...river(Math.floor(N*.16),C,{w:9})];},
 // 6 shopify development: a small lit store, built on the water
 (N,C)=>{const g=[],X=C.x,Z=C.z,b=(x,y,z,w,h,d,o,f)=>g.push(...box(X+x,y,Z+z,w,h,d,o,f)),stone=[.80,.76,.69],warm=[1.75,1.28,.72];
   b(0,.3,0,13.4,.6,8,{tint:stone,delay:0},'flrt');b(0,.75,.1,12.4,.3,7,{tint:K.white,delay:.05},'flrt');
   g.push({...flat(V(X,3.7,Z-2.3),V(1,0,0),V(0,1,0),10.4,5.7),fit:.84,dense:.10,tint:[-1,1.25,0],coreTint:warm,delay:(u,v)=>.55+.35*rnd()});   // the finished listings, on the back wall
   for(const q of[-1,1])g.push({...flat(V(X+q*5.2,3.7,Z),V(0,0,q),V(0,1,0),5.2,5.7),tint:[1.35,.98,.58],delay:.2});
   for(const q of[-1,1]){b(q*5.75,4.1,0,.9,6.5,5.4,{tint:K.white,delay:.12},'flr');}
   b(0,7.1,0,12.4,.5,5.4,{tint:K.white,delay:.25},'flrt');b(0,8.2,2.2,12.4,1.9,.7,{tint:[.012,.10,.12],delay:.3,fit:1.12},'fblrt');b(0,9.25,2.2,12.9,.24,1.0,{tint:[1.0,.52,.08],delay:.4},'flrt');
   const m=maskOf(MASKS.store);
   g.push({...flat(V(X,8.2,Z+2.72),V(1,0,0),V(0,1,0),7,1.72),mask:m,cu:0,tint:[2.0,1.8,1.45],delay:.5,smooth:1,res:420});
   const st=u=>Math.floor(u*13)%2?K.white:[.93,.25,.10];
   g.push({w:12.6,h:3.1,cu:52,cv:10,tint:st,delay:(u)=>.4+.3*u,at:(u,v)=>{const a=v*1.25;return{p:V(X+(u-.5)*12.6,7.15-1.35*(1-Math.cos(a)),Z+2.6+2.35*Math.sin(a)),n:V(0,Math.cos(a)*.95+.2,Math.sin(a)).normalize(),up:V(0,Math.sin(a),-Math.cos(a)).normalize()};}});
   const sc=(u,v)=>{const e=(u*13)%1*2-1;return v>.42||Math.hypot(e,(v-.42)/.42)<1;};sc.frac=.86;
   g.push({...flat(V(X,5.82,Z+4.83),V(1,0,0),V(0,1,0),12.6,.86),mask:sc,smooth:1,cu:390,cv:26,tint:st,delay:u=>.45+.3*u});
   // inside: three plinths, each with one finished thing on it
   [[-3.1,1.5,K.teal],[0,2.1,K.red],[3.1,1.3,K.orange]].forEach(([x,h,k],i)=>{b(x,.9+h/2,-.4,1.7,h,1.7,{tint:K.white,delay:.6+i*.05},'flrt');const y=.9+h;if(i!==1)g.push({...tube(V(X+x,y+.4,Z-.4),V(X+x,y+.9+.3*i,Z-.4),.4),tint:k,delay:.75});});
   return[...fill(g,Math.floor(N*.8)),...river(Math.floor(N*.2),C,{lanes:6,w:5.4,len:60})];},
 // 7 social media: the post itself is drawn in world.js; here are the hearts it earns
 (N,C)=>{const g=[],X=C.x-1.2,Y=C.y,Z=C.z;
   [[5.3,-4.4,1.7,1.0,-.2],[7.2,-1.7,.2,1.45,.16],[5.4,.5,1.8,.8,-.12],[7.5,2.8,-.8,1.1,.2],[5.5,4.4,.8,.62,-.18],[7.0,6.2,-.6,.46,.1]].forEach(([x,y,z,w,t],i)=>g.push(heart(V(X+x,Y+y,Z+z),w,t,-.35,[K.red,K.red,[.96,.36,.10],K.red,[.96,.36,.10],K.red][i],.55+i*.07)));
   g.push(ribbon([V(X-14,.2,Z-16),V(X-7,1.6,Z-9),V(X+1.5,7,Z-4.6),V(X+6,12.6,Z-4),V(X+9,11.4,Z-2.4),V(X+9,5,Z-.8),V(X+8.2,.4,Z+.6),V(X+7.4,-1.6,Z+1.6)],2.7));
   return[...fill(g,Math.floor(N*.13)),...river(Math.floor(N*.2),C,{w:9})];},
 // twelve marketplaces, lit
 (N,C)=>{const g=[];SIGNS().forEach((t,i)=>{const warm=()=>{const q=rnd();return q<.62?[-1,.18+1.25*q*q*2.2,0]:[.02,.045,.055];};
     g.push(...box(t.x,t.h/2,t.z,t.w,t.h,t.d,{tint:warm,coreTint:[.012,.03,.038],delay:i/12*.7+.1,fit:.88},t.x<0?'fr':'fl'));});
   return[...fill(g,Math.floor(N*.8)),...river(Math.floor(N*.2),V(0,0,-470),{lanes:4,w:4.4,len:130,s:.7})];},
 // the brands: a pale amphitheatre with every name inlaid
 (N,C)=>{const g=[],A=1.36;TIERS.forEach((t,i)=>{const cz=C.z+27,at=(r,y)=>(u,v)=>{const a=(u-.5)*2*A;return{p:V(Math.sin(a)*r,y(v),cz-Math.cos(a)*r),n:V(-Math.sin(a),0,Math.cos(a)),up:V(0,1,0)};};
     g.push({w:2*A*t.r,h:t.h,fit:1.0,cu:90,cv:1,at:at(t.r,v=>t.y+v*t.h),delay:u=>u*.75,tint:()=>{const q=.95+rnd()*.05;return[.82*q,.79*q,.74*q];},coreTint:[.74,.71,.66]});
     g.push({w:2*A*t.r,h:.8,cu:90,cv:1,at:(u,v)=>{const a=(u-.5)*2*A,r=t.r+v*.8;return{p:V(Math.sin(a)*r,t.y+t.h,cz-Math.cos(a)*r),n:V(0,1,0),up:V(Math.sin(a),0,-Math.cos(a))};},delay:u=>u*.75+.1,tint:[.84,.81,.76]});
     g.push({w:2*A*t.r,h:.075,smooth:1,cu:90,cv:1,deep:0,at:at(t.r-.05,v=>t.y+t.h-.13+v*.13),delay:u=>u*.75+.15,tint:[K.red,K.orange,K.lime,K.green,K.teal][i],fit:1.3});});
   return[...fill(g,Math.floor(N*.86)),...river(Math.floor(N*.14),V(C.x,0,C.z+34),{lanes:6,w:10,len:26,s:.6})];},
 // the mark
 (N,C)=>{const k=.098,g=LOGO.map(([a,b,c],i)=>({...tube(V(C.x+a[0]*k,C.y+a[1]*k,C.z),V(C.x+b[0]*k,C.y+b[1]*k,C.z),1.0),tint:K[c],delay:i*.14,fit:1.05}));
   return[...fill(g,Math.floor(N*.86)),...river(Math.floor(N*.14),C,{lanes:10,w:60,len:90,s:.8})];}
];
export function SIGNS(){return Array.from({length:12},(_,i)=>{const row=Math.floor(i/2),side=i%2?1:-1;return{i:side<0?row:row+6,x:side*(11.4+(row%2)*.8),z:-492-row*17-(side>0?7:0),w:5.6,d:5.6,h:[14,18,23,17,25,21][row]+(side>0?2:0),sy:[4.6,8.2,11.8][(row+(side>0?2:0))%3]};});}

function pack(k,N,rows,data,perm){ // write place k into the shared texture
  const C=V(...CENTERS[k]),list=(seen=[],tidy=k>2&&k<10&&k!==6,BUILD[k](N,C)),m=new THREE.Matrix4(),q=new THREE.Quaternion(),X=V(),Y=V();const off=(k-1)*rows*768*4;
  for(let i=0;i<N;i++){const e=list[i%list.length],dup=i>=list.length,j=perm[i],o=off+(Math.floor(j/256)*768+(j%256)*3)*4;
    X.crossVectors(e.up,e.n).normalize();Y.crossVectors(e.n,X);m.makeBasis(X,Y,e.n);q.setFromRotationMatrix(m);
    data[o]=e.p.x;data[o+1]=e.p.y;data[o+2]=e.p.z;data[o+3]=(dup?0:Math.min(e.s,9))+(e.g||0)*10;data[o+4]=q.x;data[o+5]=q.y;data[o+6]=q.z;data[o+7]=q.w;const c=e.tint;data[o+8]=c?c[0]:-1;data[o+9]=c?c[1]:0;data[o+10]=c?c[2]:0;data[o+11]=e.delay===undefined?rnd():Math.min(1,e.delay+.06*rnd());}
  return k>2?core(seen):null;
}
// the same patches again as one smooth surface, just under the cards
function core(patches){const list=patches.filter(q=>!q.nocore).map(q0=>{const q=q0.core?{...q0,mask:null,...q0.core}:q0,cu=q.cu||(q.mask?q.res||Math.min(330,Math.round(q.w*(q.w<3?46:19))):56);return[q,cu,q.cu&&q.cv?q.cv:(q.mask?Math.round(cu*q.h/q.w):28)];});
  const nv=list.reduce((a,[,c,r])=>a+(c+1)*(r+1),0),P=new Float32Array(nv*3),Nn=new Float32Array(nv*3),T=new Float32Array(nv*3),I=new Float32Array(nv*2),Ix=new Uint32Array(list.reduce((a,[,c,r])=>a+c*r*6,0));let b=0,x=0;
  const on=new Uint8Array(4e5);
  for(const [q,cu,cv] of list){const cl=isClean(q),deep=cl?-.06:q.deep??.05,gu=cl&&!q.wrap?1+.12/q.w:1,gv=cl&&!q.closed?1+.12/q.h:1,w=cu+1,m=q.mask;if(m)on.fill(0);
    for(let j=0;j<cv;j++)for(let i=0;i<cu;i++){const o=j*w+i;if(m){if(!m((i+.5)/cu,(j+.5)/cv))continue;on[o]=on[o+1]=on[o+w]=on[o+w+1]=1;}const k=b+o;Ix[x]=k;Ix[x+1]=k+1;Ix[x+2]=k+w+1;Ix[x+3]=k;Ix[x+4]=k+w+1;Ix[x+5]=k+w;x+=6;}
    // corners nothing is hung on are left out
    for(let j=0;j<=cv;j++)for(let i=0;i<=cu;i++){const o=j*w+i;if(m&&!on[o])continue;const u=i/cu,v=j/cv,a=q.at(.5+(u-.5)*gu,.5+(v-.5)*gv),k=q.coreTint||(typeof q.tint==='function'?q.tint(Math.min(.9999,u),v):q.tint)||[.80,.78,.73],e=(b+o)*3,d=(b+o)*2;
      P[e]=a.p.x-a.n.x*deep;P[e+1]=a.p.y-a.n.y*deep;P[e+2]=a.p.z-a.n.z*deep;Nn[e]=a.n.x;Nn[e+1]=a.n.y;Nn[e+2]=a.n.z;T[e]=k[0];T[e+1]=k[1];T[e+2]=k[2];I[d]=Math.min(1,typeof q.delay==='function'?q.delay(u,v):q.delay??.5);I[d+1]=q.g||0;}
    b+=(cu+1)*(cv+1);}
  return{p:P,n:Nn,t:T,i:I,ix:Ix.slice(0,x)};}
// a number of its own for every card, and the order they are dealt in
export function deal(N){const sd=new Float32Array(N*4);let s=99;const r=()=>{s=(s*48271)%2147483647;return s/2147483647;};for(let i=0;i<N*4;i++)sd[i]=r();
  const perm=Uint32Array.from({length:N},(_,i)=>i);for(let i=N-1;i>0;i--){const j=Math.floor(r()*(i+1));[perm[i],perm[j]]=[perm[j],perm[i]];}return{sd,perm};}
export function layout(N){const rows=Math.ceil(N/256),{perm}=deal(N),data=new Float32Array(768*rows*12*4),cores=[];for(let k=1;k<=12;k++)cores[k]=pack(k,N,rows,data,perm);return{data,cores};}
