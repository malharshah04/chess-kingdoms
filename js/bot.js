// The ruler's chess brain. Runs as a worker.
import {ai} from '../lib/chess-engine.js';import {Chess} from '../lib/chess.js';
const V={p:1,n:3,b:3,r:5,q:9,k:0};
export function think({fen,level,style}){
  const g=new Chess(fen),me=g.turn(),all=g.moves({verbose:true});
  for(const m of all){if(m.san.includes('#')&&(level>1||Math.random()<.6))return{from:m.from,to:m.to,promotion:m.promotion}}
  let an=[];try{an=ai(fen,{level,play:false,analysis:true}).analysis||[]}catch(e){}
  const c=an.map(a=>{const[f,t]=Object.entries(a.move)[0].map(x=>x.toLowerCase());return{m:all.find(m=>m.from===f&&m.to===t&&(!m.promotion||m.promotion==='q')),v:a.score}}).filter(x=>x.m);
  if(!c.length){const m=all[Math.random()*all.length|0];return{from:m.from,to:m.to,promotion:m.promotion}}
  const k=g.findPiece({type:'k',color:me==='w'?'b':'w'})[0],dist=s=>Math.max(Math.abs(s.charCodeAt(0)-k.charCodeAt(0)),Math.abs(s[1]-k[1]));
  const w=[0,90,35,22,10,8][level];
  for(const x of c){const m=x.m;let b=0;
    if(style==='attack')b=(m.san.includes('+')?18:0)+(dist(m.from)-dist(m.to))*4;
    else if(style==='trade')b=m.captured&&V[m.captured]>=V[m.piece]?22:0;
    else if(style==='trick')b=Math.random()*26+('nb'.includes(m.piece)?6:0);
    else b=m.captured?-4:(m.piece==='p'?5:0)+(m.san.startsWith('O')?20:0);
    x.v+=b+Math.random()*w}
  c.sort((a,b)=>b.v-a.v);
  // Easy rulers sometimes just play the third or fourth best move
  const i=level===1&&Math.random()<.35?Math.min(c.length-1,1+(Math.random()*4|0)):0,m=c[i].m;return{from:m.from,to:m.to,promotion:m.promotion}}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope)self.onmessage=e=>self.postMessage(think(e.data));
