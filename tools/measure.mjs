// Times this page in its own temporary Chrome window: how long the loader stays, then real frames while real wheel events scroll it.
// node tools/measure.mjs [URL or folder] [runs] [phone]     needs Node 22+, nothing to install. keep the screen unlocked and the window uncovered
import {spawn} from 'node:child_process';import {mkdtempSync,rmSync,existsSync} from 'node:fs';import {tmpdir} from 'node:os';import {join,extname} from 'node:path';
let [,,where='https://eglance-ecom-1.vercel.app/',runs='1',phone='']=process.argv;
if(!/^https?:/.test(where)){const {createServer}=await import('node:http'),{readFile}=await import('node:fs/promises'),root=where,T={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
  const sv=createServer(async(q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';try{const b=await readFile(join(root,u.replaceAll('..','')));r.writeHead(200,{'content-type':T[extname(u)]||'application/octet-stream'});r.end(b);}catch{r.writeHead(404);r.end();}});await new Promise(r=>sv.listen(0,'127.0.0.1',r));where=`http://127.0.0.1:${sv.address().port}/`;}
const exe=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',join(process.env.LOCALAPPDATA||'','Google/Chrome/Application/chrome.exe')].find(p=>p&&existsSync(p));if(!exe)throw Error('Chrome not found');
const wait=ms=>new Promise(r=>setTimeout(r,ms)),dir=mkdtempSync(join(tmpdir(),'eg-time-')),port=9900+Math.floor(Math.random()*400);
const ch=spawn(exe,[`--remote-debugging-port=${port}`,`--user-data-dir=${dir}`,'--no-first-run','--no-default-browser-check','--window-position=0,0','--window-size=1536,824',...(process.env.EXTRA||'').split(' ').filter(Boolean),'about:blank'],{stdio:'ignore'});
try{
  let tab;for(let i=0;i<60&&!tab;i++){try{tab=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page');}catch{}await wait(250);}
  const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0,ev=[],traced;const pend=new Map;
  ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){pend.get(d.id)?.(d.result||d);pend.delete(d.id);}else if(d.method==='Tracing.dataCollected')ev.push(...d.params.value);else if(d.method==='Tracing.tracingComplete')traced?.();};
  const cmd=(method,params={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}));});
  const js=async e=>{const r=await cmd('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});return r.exceptionDetails?'ERR '+r.exceptionDetails.exception?.description:r.result?.value;};
  await cmd('Page.enable');await cmd('Runtime.enable');await cmd('Page.bringToFront');
  if(phone)await cmd('Emulation.setDeviceMetricsOverride',{width:390,height:780,deviceScaleFactor:2.6,mobile:true});
  await cmd('Page.addScriptToEvaluateOnNewDocument',{source:`self.__F=[];{const f=t=>{__F.push([t,scrollY]);requestAnimationFrame(f)};requestAnimationFrame(f)}self.__LT=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__LT.push([Math.round(e.startTime),Math.round(e.duration)]))).observe({type:'longtask',buffered:true});`});
  const sum=F=>{const d=F.slice(1).map((x,i)=>x[0]-F[i][0]),s=[...d].sort((a,b)=>a-b),q=f=>+(s[Math.floor(s.length*f)]||0).toFixed(1);return{fps:+(1000*d.length/(F.at(-1)[0]-F[0][0])).toFixed(1),median:q(.5),p95:q(.95),worst:q(.9999),over25:d.filter(x=>x>25).length,over50:d.filter(x=>x>50).length,of:d.length};};
  for(let k=0;k<+runs;k++){
    await cmd('Page.navigate',{url:'about:blank'});await wait(300);await cmd('Page.navigate',{url:where+'#fps'});let ok=false;
    for(let i=0;i<900&&!ok;i++){await wait(100);ok=await js("performance.getEntriesByName('eg-open').length>0||document.documentElement.classList.contains('flat')");}
    if(await js('document.hidden')){console.log('STOPPED: the window is hidden, so nothing is drawn. Unlock the screen and leave the window uncovered.');break;}
    console.log(`\nrun ${k+1} ${k?'(files already cached)':'(first visit)'}`);
    console.log('start',await js(`(async()=>{const c=document.querySelector('#world'),g=c.getContext('webgl2'),x=g.getExtension('WEBGL_debug_renderer_info'),b=await navigator.getBattery();return JSON.stringify({ms:Object.fromEntries([...performance.getEntriesByType('paint'),...performance.getEntriesByType('mark')].filter(m=>/^eg-|first-c/.test(m.name)).map(m=>[m.name,Math.round(m.startTime)])),stallsMain:__LT.filter(x=>x[1]>90),frameGaps:__F.slice(1).map((x,i)=>[Math.round(x[0]),Math.round(x[0]-__F[i][0])]).filter(x=>x[1]>90),view:[innerWidth,innerHeight,devicePixelRatio],canvas:[c.width,c.height],gpu:g.getParameter(x.UNMASKED_RENDERER_WEBGL),charging:b.charging,cls:document.documentElement.className})})()`));
    await wait(2500);console.log('first 2.5 s after opening',JSON.stringify(sum(await js("(o=>__F.filter(x=>x[0]>=o))(performance.getEntriesByName('eg-open')[0]?.startTime||0)"))));
    await js('__F.length=0;__LT.length=0;self.__R=[];self.__ri=setInterval(()=>__R.push(document.querySelector("output")?.textContent),1000)');
    ev=[];if(process.env.TRACE)await cmd('Tracing.start',{transferMode:'ReportEvents',traceConfig:{includedCategories:['viz','cc','benchmark','disabled-by-default-devtools.timeline.frame']}});
    const H=await js('document.documentElement.scrollHeight-innerHeight'),N=+process.env.STEPS||300;
    for(let i=0;i<N;i++){cmd('Input.dispatchMouseEvent',{type:'mouseWheel',x:300,y:300,deltaX:0,deltaY:H/N});await wait(60);}await wait(1200);
    const F=await js('__F');console.log('scrolling whole page',JSON.stringify(sum(F)),'long tasks',await js('JSON.stringify(__LT)'));
    console.log('fps by stop',Array.from({length:26},(_,s)=>{const a=F.filter(x=>Math.floor(x[1]/H*25.6)===s);return a.length>8?`${s}:${Math.round(sum(a).fps)}/${Math.round(sum(a).worst)}`:`${s}:-`;}).join(' '),'(frames a second/worst ms)');
    console.log('readout',await js('clearInterval(__ri);JSON.stringify(__R.map(x=>x?.replace(/ frames a second, slowest |ms, sharpness |, at /g," ")))'));
    if(process.env.TRACE){const done=new Promise(r=>traced=r);await cmd('Tracing.end');await Promise.race([done,wait(20000)]);const c={};for(const e of ev)c[e.name]=(c[e.name]||0)+1;console.log('trace',JSON.stringify(Object.fromEntries(Object.entries(c).filter(([k])=>/DroppedFrame|DrawFrame|SwapBuffers|DrawAndSwap/.test(k)))));}
  }
  ws.close();
}finally{ch.kill();await wait(800);try{rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:400});}catch{}}
process.exit(0);
