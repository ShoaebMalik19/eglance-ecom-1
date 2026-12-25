const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],root=document.documentElement;
const LAST=25.6;
const SERVICES=[
 ['Content writing','We write product descriptions, brand content and marketing copy for each platform.'],
 ['Onboarding','We set up accounts on new marketplaces, upload the product data and check it against each platform’s policies.'],
 ['Account management','We look after daily operations, promotions and customer queries.'],
 ['Reporting and insights','We send regular reports on how accounts are performing, and what we see in them.'],
 ['Performance marketing','We run Meta, Google and marketplace ads, and review them every week.'],
 ['Shopify development','We build Shopify stores, load the catalogue, and look after them once they’re live.'],
 ['Social media','We plan, create and publish posts, and reply to the community.']];
$('#services').innerHTML=SERVICES.map(([n,t],i)=>`<section class="beat svc" data-in="${i?i+10.74:10.45}" data-out="${i<6?i+11.74:18.1}" data-ink="light">${`<p class="kick">Everything between the product and the sale</p>`}<h2>${n}</h2><p>${t}</p></section>`).join('');
const menu=document.createElement('div');menu.id='menu';menu.setAttribute('role','group');menu.setAttribute('aria-label','Services');
menu.innerHTML=SERVICES.map(([n],i)=>`<button type="button" aria-label="${n}" title="${n}" data-go="${11.15+i}"></button>`).join('');document.body.append(menu);
$$('h1,h2').forEach(h=>{let i=0;const wrap=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w.trim()){f.append(w);return;}const s=document.createElement('span'),b=document.createElement('i');s.className='w';b.style.setProperty('--i',i++);b.textContent=w;s.append(b);f.append(s);});c.replaceWith(f);}else wrap(c);});};wrap(h);});
const beats=$$('.beat').map(e=>({e,a:+e.dataset.in,b:+e.dataset.out})),steps=$$('#steps li').map(e=>({e,a:+e.dataset.at})),btns=$$('button',menu),navs=$$('nav a');

const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const maxY=()=>Math.max(1,root.scrollHeight-innerHeight);
const want=()=>Math.min(LAST,Math.max(0,scrollY/maxY()*LAST));
const go=p=>scrollTo({top:p/LAST*maxY(),behavior:still||Math.abs(p-want())>3?'instant':'smooth'});
document.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(!a||root.classList.contains('flat'))return;e.preventDefault();go(+a.dataset.go);});
document.addEventListener('focusin',e=>{const b=beats.find(b=>b.e.contains(e.target));if(b&&!b.e.classList.contains('on'))go(b.b>90?LAST:(b.a+b.b)/2);});

function words(p){
  for(const b of beats)b.e.classList.toggle('on',p>=b.a&&p<b.b);
  let n=-1;steps.forEach((s,i)=>{if(p>=s.a)n=i;});steps.forEach((s,i)=>{s.e.classList.toggle('now',i===Math.max(0,n));s.e.classList.toggle('done',i<n);});
  const k=Math.round(p-11.05);menu.classList.toggle('on',p>10.6&&p<17.55);btns.forEach((b,i)=>i===Math.min(6,Math.max(0,k))?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
  const s=p>10.4&&p<17.8?0:p>=17.8&&p<21.2?1:p>=21.2&&p<24.2?2:p>=24.2?3:-1;navs.forEach((a,i)=>i===s?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  root.classList.toggle('moving',p>.7&&p<24.4);
  $('#route i').style.transform=innerWidth<=820||innerWidth/innerHeight<.95?`scaleX(${p/LAST})`:`scaleY(${p/LAST})`;
}
// whenever the live scene can't draw (still loading, or the device took the graphics away) a picture of the right section stands in
const HOLD=[0,2.2,4.3,5.6,7.2,9.2,11.3,12.3,13.3,14.3,15.3,16.3,17.3,18.9,20.3,22.5,25.6],holdEl=$('#hold');let holdK=0;
function backdrop(p){let k=0;HOLD.forEach((q,i)=>{if(Math.abs(q-p)<Math.abs(HOLD[k]-p))k=i;});root.classList.toggle('past',k>0);if(k===holdK)return;holdK=k;if(!k){holdEl.hidden=true;return;}
  const i=new Image();i.onload=()=>{if(holdK===k){holdEl.src=i.src;holdEl.hidden=false;}};i.src=`still-${innerWidth/innerHeight<.95?'t':'w'}-${k}.jpg`;}
const unhold=()=>{holdK=0;holdEl.hidden=true;};
removeEventListener('scroll',window.__early);words(want());backdrop(want());addEventListener('scroll',()=>{if(!world){words(want());backdrop(want());}},{passive:true});

let world=null;
async function start(){
  const cv=$('#world');
  try{if(!document.createElement('canvas').getContext('webgl2'))throw Error('no webgl2');
    const [{createWorld}]=await Promise.all([import('./world.js'),document.fonts?.load('600 40px Urbanist').catch(()=>0)]);
    const small=Math.min(innerWidth,innerHeight)<760||(navigator.hardwareConcurrency||8)<=4&&matchMedia('(pointer:coarse)').matches;
    world=await createWorld(cv,{small,still});
  }catch(err){console.warn('3D is off:',err);if(!world){unhold();root.classList.remove('past');root.classList.add('flat');return;}}
  const fit=()=>{const b=$('#stage').getBoundingClientRect();world.resize(b.width,b.height);};fit();
  let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(fit,120);});
  // once the scene covers the screen nothing is left behind it; if the graphics are taken away the right picture comes back
  let lost=false,cover;const show=()=>{root.classList.add('live');clearTimeout(cover);cover=setTimeout(()=>{unhold();root.classList.add('solid');},1100);};
  cv.addEventListener('webglcontextlost',()=>{lost=true;clearTimeout(cover);backdrop(want());root.classList.remove('live','solid');});
  cv.addEventListener('webglcontextrestored',()=>{lost=false;fit();back();});
  let back=()=>{};
  const P=world.ptr;
  const mv=e=>{const b=cv.getBoundingClientRect();P.tx=(e.clientX-b.left)/b.width*2-1;P.ty=(e.clientY-b.top)/b.height*2-1;P.ton=1;};
  addEventListener('pointermove',mv,{passive:true});addEventListener('pointerdown',e=>{mv(e);if(!e.target.closest('a,button'))P.shock=.01;},{passive:true});
  addEventListener('touchmove',e=>mv(e.touches[0]),{passive:true});addEventListener('touchend',()=>P.ton=0,{passive:true});document.addEventListener('pointerleave',()=>P.ton=0);

  // the flights between places finish on their own: stop scrolling half way and the camera still lands on a finished view
  const FLY=[[.7,1.45,.5,1.55],[2.6,4.15,2.45,4.3],[7.3,8.6,7.2,8.75],[9.8,11,9.6,11.1],...[0,1,2,3,4,5].map(i=>[i+11.45,i+12,i+11.4,i+12.08]),[17.45,18.65,17.4,18.8],[20.5,22.2,20.4,22.35],[23.3,24.85,23.2,25]];
  // any wheel, touch, key or press takes over at once: the camera stays where it is and only ever moves the way they scroll
  let vel=0,raw=want(),dir=1,hold=null,quiet=0,off=0,down=false;
  const take=()=>{quiet=0;if(hold!==null){off=p-raw;hold=null;vel=0;}};
  for(const e of['wheel','touchstart','touchmove','keydown','pointerdown'])addEventListener(e,take,{passive:true,capture:true});
  addEventListener('touchstart',()=>down=true,{passive:true});for(const e of['touchend','touchcancel'])addEventListener(e,()=>{down=false;quiet=0;},{passive:true});
  addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')down=true;},{passive:true});addEventListener('pointerup',()=>{down=false;quiet=0;},{passive:true});
  const aim=dt=>{const w=want(),d=w-raw;raw=w;
    if(Math.abs(d)>1e-4){if(hold!==null){off=p-raw+d;hold=null;}dir=Math.sign(d);quiet=0;off-=Math.sign(off)*Math.min(Math.abs(off),Math.abs(d)*.5);}else quiet+=dt;
    if(w<=0||w>=LAST)off*=Math.exp(-dt*6);
    const g=Math.min(LAST,Math.max(0,w+off));
    if(hold===null&&!down&&quiet>.45){const z=FLY.find(z=>g>z[0]&&g<z[1]);if(z)hold=dir>0?z[3]:z[2];}
    return hold??g;};
  let p=want(),last=performance.now(),slow=0,fast=0,held=false;
  const stops=[0,2,4.4,5.6,6.4,7.2,9.2,...[0,1,2,3,4,5,6].map(i=>11.3+i),19,20.4,22.6,LAST];
  // reduced motion: no flying. The view cuts softly between finished pictures
  if(still){let cur=-1;const pick=()=>{const w=want();let s=stops[0];for(const q of stops)if(Math.abs(q-w)<Math.abs(s-w))s=q;if(s===cur)return;cur=s;words(s);if(lost)backdrop(s);else world.render(s,0);};
    pick();addEventListener('scroll',pick,{passive:true});addEventListener('resize',()=>setTimeout(()=>world.render(cur,0),200));back=()=>{world.render(cur,0);show();};show();return;}
  window.__at=(q,t)=>{held=true;if(t!==undefined)world.U.uTime.value=t;world.render(q,0);words(q);};
  const frame=now=>{requestAnimationFrame(frame);if(held)return;const ms=Math.min(100,now-last);last=now;const dt=ms/1000;
    const g=aim(dt);for(let i=0;i<4;i++){const h=dt/4;vel+=((g-p)*36-vel*12)*h;p+=vel*h;}if(Math.abs(g-p)<.0004&&Math.abs(vel)<.002){p=g;vel=0;}
    words(p);if(!root.classList.contains('solid'))backdrop(p);if(lost)return;
    world.render(p,Math.min(dt,.05));
    // hold the frame rate: trade sharpness first, then the number of cards
    if(ms>21){slow++;fast=0;}else{slow=Math.max(0,slow-.5);fast++;}
    if(slow>24){slow=0;if(world.scale>.56)world.quality(world.scale*.84);else world.fewer?.();}
  };
  // open the page with #fps to see the live frame rate
  if(location.hash==='#fps'){const b=document.createElement('output');b.style.cssText='position:fixed;z-index:9;right:20px;bottom:20px;padding:8px 14px;background:#000;color:#fff;font:600 16px system-ui';document.body.append(b);
    let n=0,w=0,t0=performance.now(),lp=t0;const tick=t=>{n++;w=Math.max(w,t-lp);lp=t;if(t-t0>1000){b.textContent=`${Math.round(n*1000/(t-t0))} frames a second, slowest ${Math.round(w)} ms, sharpness ${world.scale.toFixed(2)}, at ${p.toFixed(1)}`;n=w=0;t0=t;}requestAnimationFrame(tick);};requestAnimationFrame(tick);}
  world.render(p,0);back=()=>{world.render(p,0);show();};requestAnimationFrame(t=>{last=t;show();frame(t);});
}
if(document.readyState==='complete')setTimeout(start,60);else addEventListener('load',()=>setTimeout(start,60));
