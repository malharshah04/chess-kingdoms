// Stockfish in a worker. Loaded only for checking a puzzle or a finished live battle.
import {Chess} from '../lib/chess.js';
const uci=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
let W,L={},res=null,line=Promise.resolve();
const boot=()=>{if(W)return;const u=n=>new URL('../lib/'+n,import.meta.url).href;W=new Worker(u('stockfish.js')+'#'+encodeURIComponent(u('stockfish.wasm')));
  W.onmessage=e=>{const s=String(e.data),m=s.match(/^info depth \d+ .*?multipv (\d+) score (cp|mate) (-?\d+) .*?pv (\S+)/);if(m&&!/bound/.test(s))L[m[1]]={v:m[2]==='cp'?+m[3]:(+m[3]>0?1e5-+m[3]:-1e5-+m[3]),u:m[4]};if(s.startsWith('bestmove')&&res){const r=res;res=null;r(L)}};
  W.onerror=()=>{W=null;if(res){const r=res;res=null;r(null)}};W.postMessage('uci')};
/* The two best moves, as {1:{v,u},2:{v,u}}. Null when the engine cannot run here. */
export const best=(fen,depth=12,ms=1200)=>line=line.then(()=>new Promise(r=>{try{boot()}catch(e){return r(null)}L={};const id=setTimeout(()=>{if(res===f)stop()},25000),f=x=>{clearTimeout(id);r(x)};res=f;W.postMessage('setoption name MultiPV value 2');W.postMessage('position fen '+fen);W.postMessage(`go depth ${depth} movetime ${ms}`)}));
export const stop=()=>{W?.terminate();W=null;if(res){const r=res;res=null;r(null)}};
/* Is every solving move clearly the only winning one? Returns {ok} or {n,why,san}. */
export async function checkPuzzle(fen,moves){const g=new Chess(fen),sn=u=>{const h=new Chess(g.fen());return h.move(uci(u)).san};
  for(let i=0;i<moves.length;i++){if(i%2===0){const a=await best(g.fen(),16,1800);if(!a?.[1])return{off:true};const n=i/2+1;
      const mine=new Chess(g.fen());mine.move(uci(moves[i]));if(!mine.isCheckmate()){if(a[1].u!==moves[i])return{n,why:'chkBest',san:sn(a[1].u)};if(a[1].v<150)return{n,why:'chkWeak'}}
      const rest=[a[1],a[2]].filter(x=>x&&x.u!==moves[i]);for(const x of rest){if(mine.isCheckmate()?x.v>=1e5-1:x.v>=250&&!(a[1].v>9e4&&x.v<9e4))return{n,why:'chkTwo',san:sn(x.u)}}}
    g.move(uci(moves[i]))}
  return{ok:true}}
/* Share of a player's moves that are the engine's first choice, leaving out openings, forced moves and decided positions. */
export async function matchRate(moves,alive=()=>true){const g=new Chess(),o={w:{m:0,n:0},b:{m:0,n:0}};
  for(let i=0;i<moves.length;i++){if(!alive())return null;const c=g.turn();if(i>=10&&g.moves().length>1){const a=await best(g.fen(),11,500);if(!a?.[1])return null;if(Math.abs(a[1].v)<600&&!(a[2]&&a[1].v-a[2].v>300)){o[c].n++;if(a[1].u===moves[i])o[c].m++}}g.move(uci(moves[i]))}
  return o}
export const tooGood=x=>x.n>=12&&x.m/x.n>=.9;
