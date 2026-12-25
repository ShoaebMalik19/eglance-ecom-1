// Everything the world needs that doesn't need the page: fetched, unpacked and worked out side by side, from the first moment.
const file=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.blob();});
const pic=async u=>{const i=new Image();i.src=u;await i.decode();return i;};
// where every card goes is the slowest sum on the page, so a worker does it. if a browser can't, the page does it itself
const cards=N=>new Promise((ok,no)=>{const own=()=>import('./formations.js').then(m=>ok(m.layout(N)),no);
  try{const w=new Worker(new URL('./layout.js',import.meta.url),{type:'module'});w.onmessage=e=>{ok(e.data);w.terminate();};w.onerror=e=>{e.preventDefault();w.terminate();own();};w.postMessage(N);}catch{own();}});
export function gather(small){const s=small?'-s':'',o={cards:cards(small?8200:22000),names:Promise.all([file(`marketplaces${s}.webp`),file(`brands${s}.webp`)]),
  pics:Promise.all(['chair-raw.jpg','chair-set.jpg','chair.webp'].map(pic)).then(([raw,ground,cut])=>({raw,ground,cut}))};
  Object.values(o).forEach(p=>p.catch(()=>0));return o;}
