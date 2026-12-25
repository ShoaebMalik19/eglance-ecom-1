import { gather } from './gather.js';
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
const beats=$$('.beat').map(e=>({e,a:+e.dataset.in,b:+e.dataset.out})),steps=$$('#steps li').map(e=>({e,a:+e.dataset.at})),btns=$$('button',menu),navs=$$('nav a');

const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// measured once and again only when the window changes. the stage keeps its height while a phone's address bar slides, so the camera never jumps with it
let span=1,narrow=false;const measure=()=>{span=Math.max(1,root.scrollHeight-Math.max(innerHeight,$('#stage').clientHeight));narrow=innerWidth<=820||innerWidth/innerHeight<.95;};measure();
const maxY=()=>span;
const want=()=>Math.min(LAST,Math.max(0,scrollY/maxY()*LAST));
const go=p=>scrollTo({top:p/LAST*maxY(),behavior:still||Math.abs(p-want())>3?'instant':'smooth'});
document.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(!a||root.classList.contains('flat'))return;e.preventDefault();go(+a.dataset.go);});
document.addEventListener('focusin',e=>{const b=beats.find(b=>b.e.contains(e.target));if(b&&!b.e.classList.contains('on'))go(b.b>90?LAST:(b.a+b.b)/2);});

// the words change a few times in the whole journey, so the page is only touched when something is different
// where the words sit, measured once per section and window size, for the soft shadow the scene paints behind them
let world=null,spots=new Map;const shadow=()=>{if(!world)return;const b=beats.find(b=>b.e.classList.contains('on'));if(!b){world.words(null);return;}
  if(!spots.has(b)){const e=b.e,W=innerWidth,H=$('#stage').clientHeight,m=e.classList.contains('mid')&&!narrow,w=e.offsetWidth,h=e.offsetHeight,x=e.offsetLeft+w/2,y=e.offsetTop+h/2;spots.set(b,[x/W-(m?0:.03),1-y/H,(w*(m?.62:.66)+70)/W,(h*.72+90)/H]);}world.words(spots.get(b));};
const bar=$('#route i');let seen='',barAt=-1;
function words(p){
  let on='';for(const b of beats)on+=p>=b.a&&p<b.b?1:p>=b.a-.4&&p<b.b+.4?2:0;
  let n=0;steps.forEach((s,i)=>{if(p>=s.a)n=i;});
  const k=Math.min(6,Math.max(0,Math.round(p-11.05))),mn=p>10.6&&p<17.55,s=p>10.4&&p<17.8?0:p>=17.8&&p<21.2?1:p>=21.2&&p<24.2?2:p>=24.2?3:-1,mv=p>.7&&p<24.4,key=on+n+k+mn+s+mv;
  if(key!==seen){seen=key;beats.forEach((b,i)=>{b.e.classList.toggle('on',on[i]==='1');b.e.classList.toggle('near',on[i]==='2');});
    steps.forEach((q,i)=>{q.e.classList.toggle('now',i===n);q.e.classList.toggle('done',i<n);});
    menu.classList.toggle('on',mn);btns.forEach((b,i)=>i===k?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
    navs.forEach((a,i)=>i===s?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));root.classList.toggle('moving',mv);shadow();}
  // the bar glides between a few marks by itself: moving it on every frame made the whole page wait
  const q=p>LAST-.05?LAST:Math.round(p*1.25)/1.25;if(q!==barAt){barAt=q;bar.style.transform=narrow?`scaleX(${q/LAST})`:`scaleY(${q/LAST})`;}
}
// whenever the live scene can't draw (still loading, or the device took the graphics away) a picture of the right section stands in
const HOLD=[0,2.2,4.3,5.6,7.2,9.2,11.3,12.3,13.3,14.3,15.3,16.3,17.3,18.9,20.3,22.5,25.6],holdEl=$('#hold');let holdK=0;
function backdrop(p){let k=0;HOLD.forEach((q,i)=>{if(Math.abs(q-p)<Math.abs(HOLD[k]-p))k=i;});root.classList.toggle('past',k>0);if(k===holdK&&k)return;holdK=k;if(!k){poster();holdEl.hidden=true;return;}
  const i=new Image();i.onload=()=>{if(holdK===k){holdEl.src=i.src;holdEl.hidden=false;}};i.src=`still-${innerWidth/innerHeight<.95?'t':'w'}-${k}.jpg`;}
const unhold=()=>{holdK=0;holdEl.hidden=true;};
words(want());

// how long the screen shows one picture, counted from the first moment while there is little else to do
const ticks=[];{let l=0;const f=t=>{if(l)ticks.push(t-l);l=t;if(ticks.length<40)requestAnimationFrame(f);};requestAnimationFrame(f);}
const screenTime=()=>{const s=[...ticks].sort((a,b)=>a-b);return s.length>7?Math.min(17,Math.max(4,s[s.length>>2])):16.7;};

// ---- the start. a loader made of the page's own sea and mark covers the work, and leaves only once the scene runs evenly ----
clearTimeout(window.__late);
const small=Math.min(innerWidth,innerHeight)<760||(navigator.hardwareConcurrency||8)<=4&&matchMedia('(pointer:coarse)').matches;
const code=import('./world.js'),got=gather(small);code.catch(()=>0);
const load=$('#load'),placed=new Set;
// each stroke of the mark is one real piece of the work, and the sun comes up with them
const done=k=>{if(!load||placed.has(k))return;placed.add(k);performance.mark('eg-'+k);load.dataset.n=placed.size;};
const block=e=>{if(e.type==='keydown'&&!/^(Arrow|Page|Home|End| )/.test(e.key)||e.target.closest?.('#load a,#load button'))return;e.preventDefault();};
if(load)for(const e of['wheel','touchmove','keydown'])addEventListener(e,block,{passive:false});
const open=()=>{performance.mark('eg-open');root.classList.remove('loading');for(const e of['wheel','touchmove','keydown'])removeEventListener(e,block,{passive:false});if(load){load.classList.add('go');setTimeout(()=>load.remove(),1500);}};
const poster=()=>{const i=$('#poster');if(!i.src)i.src=`hero-${innerWidth/innerHeight<.95?'tall':'wide'}.jpg`;};
const flat=()=>{poster();root.classList.remove('live','solid');unhold();root.classList.remove('past');root.classList.add('flat');open();};
$('#load button')?.addEventListener('click',()=>{quit=true;flat();});let quit=false;
code.then(()=>done('code'),()=>0);got.cards.then(()=>done('cards'),()=>0);
async function start(){
  const cv=$('#world');
  try{if(!document.createElement('canvas').getContext('webgl2'))throw Error('no webgl2');
    const [{createWorld}]=await Promise.all([code,document.fonts?.load('600 40px Urbanist').catch(()=>0)]);
    world=await createWorld(cv,{small,still,got,tick:done});if(quit)return;done('pictures');
  }catch(err){console.warn('3D is off:',err);flat();return;}
  let bw=1,bh=1;const fit=()=>{const b=$('#stage').getBoundingClientRect();bw=b.width;bh=b.height;measure();world.resize(bw,bh);spots.clear();shadow();};fit();
  let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(fit,120);});
  // once the scene covers the screen nothing is left behind it; if the graphics are taken away the right picture comes back
  let lost=false,cover;const show=()=>{root.classList.add('live');clearTimeout(cover);cover=setTimeout(()=>{unhold();root.classList.add('solid');},load&&!load.isConnected?1100:0);};
  cv.addEventListener('webglcontextlost',()=>{lost=true;clearTimeout(cover);backdrop(want());root.classList.remove('live','solid');});
  cv.addEventListener('webglcontextrestored',()=>{lost=false;fit();world.again();back();});
  let back=()=>{};
  const P=world.ptr;
  const mv=e=>{P.tx=e.clientX/bw*2-1;P.ty=e.clientY/bh*2-1;P.ton=1;};
  addEventListener('pointermove',mv,{passive:true});addEventListener('pointerdown',e=>{mv(e);if(!e.target.closest('a,button'))P.shock=.01;},{passive:true});
  addEventListener('touchmove',e=>mv(e.touches[0]),{passive:true});addEventListener('touchend',()=>P.ton=0,{passive:true});document.addEventListener('pointerleave',()=>P.ton=0);

  // the flights between places finish on their own: stop scrolling half way and the camera still lands on a finished view
  const FLY=[[.7,1.45,.5,1.55],[2.6,4.15,2.45,4.3],[7.3,8.6,7.2,8.75],[9.8,11,9.6,11.1],...[0,1,2,3,4,5].map(i=>[i+11.45,i+12,i+11.4,i+12.08]),[17.45,18.65,17.4,18.8],[20.5,22.2,20.4,22.35],[23.3,24.85,23.2,25]];
  // any wheel, touch, key or press takes over at once: the camera stays where it is and only ever moves the way they scroll
  let vel=0,raw=want(),dir=1,hold=null,quiet=0,off=0,down=false,touch=false,om=12;
  const take=()=>{quiet=0;if(hold!==null){off=p-raw;hold=null;vel=0;}};
  for(const e of['wheel','touchstart','touchmove','keydown','pointerdown'])addEventListener(e,take,{passive:true,capture:true});
  addEventListener('touchstart',()=>down=touch=true,{passive:true});addEventListener('wheel',()=>touch=false,{passive:true});for(const e of['touchend','touchcancel'])addEventListener(e,()=>{down=false;quiet=0;},{passive:true});
  addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')down=true;},{passive:true});addEventListener('pointerup',()=>{down=false;quiet=0;},{passive:true});
  const aim=dt=>{const w=want(),d=w-raw;raw=w;
    if(Math.abs(d)>1e-4){if(hold!==null){off=p-raw+d;hold=null;}dir=Math.sign(d);quiet=0;off-=Math.sign(off)*Math.min(Math.abs(off),Math.abs(d)*.5);}else quiet+=dt;
    if(w<=0||w>=LAST)off*=Math.exp(-dt*6);
    const g=Math.min(LAST,Math.max(0,w+off));
    if(hold===null&&!down&&quiet>.45){const z=FLY.find(z=>g>z[0]&&g<z[1]);if(z)hold=dir>0?z[3]:z[2];}
    return hold??g;};
  let p=want(),last=performance.now(),held=false;
  const stops=[0,2,4.4,5.6,6.4,7.2,9.2,...[0,1,2,3,4,5,6].map(i=>11.3+i),19,20.4,22.6,LAST];
  await world.warm([...stops,3.4,17.9,24]);if(quit)return;done('sections');
  // find out how fast this device is before anyone sees a frame, and start at a size it can keep up with
  const scr=screenTime(),beat=()=>scr*Math.max(1,Math.floor(16.7/scr+.35));let gap=scr;
  let cost=0;{let ms=world.time(2);if(ms>12){world.lighten();ms=world.time(2);}if(ms>26){world.limit(Math.max(.6,Math.sqrt(20/ms)));ms=world.time(2);}
    // a fast screen this device can't fill is served by an even 60 instead: a steady beat looks smoother than a hurried, uneven one
    if(scr<12&&ms>scr*.62)gap=beat();world.quality(Math.max(.62,Math.min(1,Math.sqrt(Math.min(13.5,gap*.8)/ms))));cost=ms*world.scale;performance.mark('eg-timed');}
  if(quit)return;
  // reduced motion: no flying. The view cuts softly between finished pictures
  if(still){let cur=-1;const pick=()=>{const w=want();let s=stops[0];for(const q of stops)if(Math.abs(q-w)<Math.abs(s-w))s=q;if(s===cur)return;cur=s;words(s);if(lost)backdrop(s);else world.render(s,0);};
    pick();addEventListener('scroll',pick,{passive:true});addEventListener('resize',()=>setTimeout(()=>world.render(cur,0),200));back=()=>{world.render(cur,0);show();};show();open();return;}
  window.__at=(q,t)=>{if(!held)world.limit(1);held=true;if(t!==undefined)world.U.uTime.value=t;words(q);world.render(q,0);};
  // steady frames matter more than the last bit of sharpness. count late frames, ease the size down when there are several, and creep back up only while all is calm
  let per=gap,n=0,late=0,calm=0,bad=9,again=0,wait=8e3,iv=[],stuck=0;
  const pace=(ms,now)=>{iv.push(ms);if(ms>per*1.45)late++;if(++n<40)return;
    iv.sort((a,b)=>a-b);const usual=iv[8];per=Math.max(6.9,usual<per?usual:per+(usual-per)*.1);
    if(gap<12&&world.scale<.8&&late>5&&beat()>gap){per=gap=beat();n=late=0;iv=[];return;}
    // a phone saving battery only shows 30 frames a second. if drawing is quick, that is the screen's choice, so keep the picture sharp
    if(late>4&&usual>31&&usual<35&&iv[32]-iv[6]<4&&cost<13){per=33.3;n=late=0;iv=[];return;}
    if(late>4){calm=0;bad=world.scale;again=now+wait;wait=Math.min(12e4,wait*2);if(!world.plain)world.lighten();else if(world.scale>.63)world.quality(Math.max(.62,world.scale*(late>16?.84:.92)));else{world.fewer();
        // nothing left to give, so this screen simply runs slower (a phone saving battery): settle there and look good
        if(++stuck===3){per=usual;world.quality(.8);}}}
    else if(late<2&&++calm>3&&world.scale<1&&(world.scale*1.05<bad||now>again)){calm=0;world.quality(Math.min(1,world.scale*1.05));}
    n=late=0;iv=[];};
  // behind the loader the scene already runs for real. it is shown after ten even frames in a row, or after a second of trying
  let opened=false,even=0,since=0;const settle=(ms,now)=>{since||=now;even=ms<per*1.6?even+1:0;if(even<10&&now-since<1000)return;opened=true;last=now;requestAnimationFrame(open);};
  const frame=now=>{if(quit)return;requestAnimationFrame(frame);if(held)return;const raw=now-last;if(raw<gap-scr*.5)return;last=now;const dt=Math.min(.05,raw/1000);
    // a spring with no overshoot, solved exactly, so it feels the same at any frame rate. a finger is followed closely, a mouse wheel is smoothed a little more
    const g=aim(dt),w=hold!==null?5.5:touch?30:14;om+=(w-om)*(w<om?1:1-Math.exp(-dt*10));const e=p-g,t=(vel+om*e)*dt,x=Math.exp(-om*dt);p=g+(e+t)*x;vel=(vel-om*t)*x;if(Math.abs(p-g)<.0002&&Math.abs(vel)<.001){p=g;vel=0;}
    words(p);if(lost){backdrop(p);return;}
    world.render(p,dt);if(opened)pace(raw<250?raw:per,now);else settle(raw,now);
  };
  // open the page with #fps to see the live frame rate
  if(location.hash==='#fps'){const b=document.createElement('output');b.style.cssText='position:fixed;z-index:9;right:20px;bottom:20px;padding:8px 14px;background:#000;color:#fff;font:600 16px system-ui';document.body.append(b);
    let n=0,w=0,t0=performance.now(),lp=t0;const tick=t=>{n++;w=Math.max(w,t-lp);lp=t;if(t-t0>1000){b.textContent=`${Math.round(n*1000/(t-t0))} frames a second, slowest ${Math.round(w)} ms, sharpness ${world.scale.toFixed(2)}, aiming for ${Math.round(1000/gap)}, at ${p.toFixed(1)}`;n=w=0;t0=t;}requestAnimationFrame(tick);};requestAnimationFrame(tick);}
  world.render(p,0);back=()=>{world.render(p,0);show();};show();requestAnimationFrame(t=>{last=t;frame(t);});
}
start();
