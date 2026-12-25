// the slowest sum on the page, done beside it instead of in its way
import { layout } from './formations.js';
onmessage=e=>{const o=layout(e.data);postMessage(o,[o.data.buffer,...o.cores.filter(Boolean).flatMap(c=>Object.values(c).map(a=>a.buffer))]);};
