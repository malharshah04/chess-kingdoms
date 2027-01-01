// Chess battles: puzzle battles and short fort games against a ruler.
import {Chess} from '../lib/chess.js';import {Board,pieceName} from './board.js';import {S,save} from './store.js';import {t,tr,L} from './i18n.js';
import {RULERS,LINES,LEVELS} from './data.js';import {portrait} from './art.js';import {play,say,hush} from './audio.js';
const $=(s,e=document)=>e.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms));
let ALL=[];export const loadPuzzles=async()=>{ALL=await(await fetch('data/puzzles.json')).json();return ALL.length};
export const puzzles=()=>ALL;
/* Nearest-rated puzzles with one of the themes, avoiding recent ones. rnd lets the daily challenge be the same for all. */
export function pick(themes,rate,rnd=Math.random,fresh=true){
  let c=ALL.filter(p=>!themes||themes.some(x=>p.t.includes(x)));if(!c.length)c=ALL;
  if(fresh){const n=c.filter(p=>!S.recent.includes(p.id));if(n.length>2)c=n}
  c=c.slice().sort((a,b)=>Math.abs(a.r-rate)-Math.abs(b.r-rate)||a.id-b.id).slice(0,Math.min(8,Math.max(3,Math.ceil(c.length/3))));
  const p=c[Math.floor(rnd()*c.length)];if(fresh){S.recent.push(p.id);if(S.recent.length>90)S.recent.shift();save()}return p}
const uci=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
const clock=()=>({normal:1,relax:2,off:0})[S.set.timer];

const WHY={
  mate:['The king has no free square, and nothing can block the check or take the attacker.','राजा के पास कोई खाली खाना नहीं है, और न शह रोकी जा सकती है, न हमलावर मारा जा सकता है।'],
  fork:['One move attacks two pieces. Only one can be saved.','एक चाल दो मोहरों पर हमला करती है। एक ही बच सकता है।'],
  pin:['The piece in front is stuck, because a bigger one stands behind it.','आगे वाला मोहरा फँसा है, क्योंकि उसके पीछे बड़ा मोहरा है।'],
  skewer:['The bigger piece must move, and the one behind it is lost.','बड़े मोहरे को हटना पड़ेगा और उसके पीछे वाला मारा जाएगा।'],
  discovered:['The moving piece opens a line, so two threats appear at once.','हटता हुआ मोहरा लाइन खोलता है, और एक साथ दो ख़तरे बनते हैं।'],
  sacrifice:['You give a piece first and win back more.','आप पहले एक मोहरा देते हैं और बदले में ज़्यादा जीतते हैं।'],
  backrank:['The king is trapped behind its own pawns on the last row.','राजा आख़िरी पंक्ति पर अपने ही प्यादों के पीछे फँसा है।'],
  promotion:['The pawn reaches the last row and becomes a stronger piece.','प्यादा आख़िरी पंक्ति तक पहुँचकर ताक़तवर मोहरा बन जाता है।'],
  hanging:['The captured piece was not protected well enough.','जो मोहरा मारा गया, उसकी रक्षा पूरी नहीं थी।'],
  endgame:['With few pieces left, this is the only move that keeps the win.','कम मोहरे बचे हैं, और केवल यही चाल जीत बनाए रखती है।'],
  any:['This is the only move that wins. Every other move lets the opponent escape.','केवल यही चाल जीतती है। बाकी हर चाल में विरोधी बच निकलता है।']};
const ORDER=['backrank','mate','sacrifice','fork','discovered','skewer','pin','promotion','hanging','endgame'];
export function explain(p){if(p.own)return p.hint?[p.hint]:[];const k=ORDER.filter(x=>p.t.includes(x)).slice(0,2),g=new Chess(p.fen),u=uci(p.line.split(' ')[0]),m=g.move(u);
  const first=L()?`${m.san}: ${pieceName(m.piece)} ${m.to} पर जाता है`+(m.captured?` और ${pieceName(m.captured)} को मारता है।`:'।'):`${m.san}: the ${pieceName(m.piece)} goes to ${m.to}`+(m.captured?` and takes the ${pieceName(m.captured)}.`:'.');
  return[first,...(k.length?k:['any']).map(x=>tr(WHY[x]))]}

function shell(title,foe,extra=''){hush();const o=$('#battle');o.hidden=false;document.body.classList.add('fighting');
  o.innerHTML=`<div class="arena"><div class="boardbox"><div id="bd"></div></div><aside><header>${foe?portrait(foe):''}<div><h2></h2><p class="who"></p></div></header><div class="clock" hidden><i></i><b></b></div><p class="task" aria-live="polite"></p><div class="acts"></div><div class="after"></div>${extra}</aside></div>`;
  $('h2',o).textContent=title;$('.who',o).textContent=foe?tr(RULERS[foe].n):'';return o}
const leave=()=>{$('#battle').hidden=true;$('#battle').innerHTML='';document.body.classList.remove('fighting');hush()};
const btn=(txt,fn,c='')=>{const b=document.createElement('button');b.className='btn '+c;b.textContent=txt;b.onclick=()=>{play('tap');fn(b)};return b};

function timer(o,total,onEnd){const box=$('.clock',o);if(!total||!clock()){box.hidden=false;$('b',box).textContent=t('untimed');$('i',box).style.width='100%';return{left:()=>total||60,add(){},stop(){},pause(){}}}
  let max=total*clock(),left=max,last=performance.now(),dead=false,held=false;box.hidden=false;let lastS=-1;
  const id=setInterval(()=>{const n=performance.now();if(!document.hidden&&!held)left-=Math.min(1,(n-last)/1000);last=n;draw();if(left<=0){stop();onEnd()}},200);
  const draw=()=>{const s=Math.max(0,Math.ceil(left));$('b',box).textContent=s>99?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):t('seconds',{n:s});$('i',box).style.width=Math.max(0,left/max*100)+'%';box.classList.toggle('low',s<=10);if(s!==lastS&&s<=10&&s>0)play('tick');lastS=s},stop=()=>{if(!dead){dead=true;clearInterval(id)}};draw();
  return{left:()=>Math.max(0,left/clock()),add(s){left+=s*clock();max=Math.max(max,left);draw()},stop,pause(v){held=v}}}

/* opts: p puzzle, title, foe, time, hints, rooks, shield. Resolves {win,left,hintsUsed,rookUsed,shieldUsed} */
export function puzzleBattle({p,title,foe,time=80,hints=0,rooks=0,shield=0,train=false}){return new Promise(done=>{
  const side=p.fen.split(' ')[1],line=p.line.split(' '),o=shell(title,foe),task=$('.task',o),acts=$('.acts',o),after=$('.after',o);const mv=[];let i=0,over=false,hu=0,ru=0,su=0,helped=false;
  task.textContent=t(side==='w'?'yourmoveW':'yourmoveB');
  const B=new Board($('#bd'),{fen:p.fen,side,onMove});
  const T=train?{left:()=>60,add(){},stop(){},pause(){}}:timer(o,time,()=>finish(false,t('timeout',{b:best()})));
  const best=()=>{const g=new Chess(p.fen);for(let k=0;k<i;k++)g.move(uci(line[k]));return g.move(uci(line[i])).san};
  const bar=()=>{acts.replaceChildren();if(hints-hu>0)acts.append(btn(t('hintB',{n:hints-hu}),()=>{hu++;helped=true;B.hint(line[i].slice(0,2));bar()}));if(rooks-ru>0&&clock()&&!train)acts.append(btn(t('rookB'),()=>{ru++;T.add(20);bar()}));acts.append(btn(t('giveup'),()=>finish(false,t('gaveup',{b:best()})),'quiet'))};bar();B.on=true;
  async function onMove(m){if(over)return;const san=(()=>{const g=new Chess(B.g.fen());return g.move({...m,promotion:m.promotion||'q'})})(),u=m.from+m.to+(m.promotion||''),mate=san.san.includes('#');
    if(u===line[i]||mate){mv.push(u);B.move(m);B.on=false;if(mate||i+1>=line.length)return finish(true);i++;task.textContent=t('keep');await wait(450);if(over)return;B.move(uci(line[i]));i++;B.on=true;return}
    if(shield-su>0){su++;play('bad');task.textContent=t('forgiven');B.pick(null);return}
    const b=best();B.on=false;B.move(m);finish(false,t('wrong',{m:san.san,b}))}
  function finish(win,msg=''){if(over)return;over=true;B.on=false;T.stop();acts.replaceChildren();play(win?'win':'lose');o.firstChild.classList.add(win?'good':'bad');task.textContent=msg;
    const res={win,left:T.left(),hintsUsed:hu,rookUsed:ru,shieldUsed:su,helped,moves:mv};
    after.innerHTML=`<h3></h3><div class="why"><b></b></div>`;$('h3',after).textContent=t(win?'solved':'failed');$('.why b',after).textContent=t('why');const ex=explain(p);$('.why',after).hidden=!ex.length;for(const s of ex){const q=document.createElement('p');q.textContent=s;$('.why',after).append(q)}
    const row=document.createElement('div');row.className='acts';let busy=false;row.append(btn(t('go'),()=>{leave();done(res)},'main'),btn(t('showsol'),async()=>{if(busy)return;busy=true;B.load(p.fen);for(const u of line){await wait(900);if(!B.el.isConnected)return;B.move(uci(u))}busy=false}));after.append(row);row.firstChild.focus({preventScroll:true});
    if(!win){busy=true;setTimeout(async()=>{if(!B.el.isConnected)return;B.load(p.fen);for(const u of line){await wait(900);if(!B.el.isConnected)return;B.move(uci(u))}busy=false},1100)}}
  window.__battle={B,line,idx:()=>i};
})}

let W;const ask=msg=>new Promise(async ok=>{const local=async()=>{const m=await import('./bot.js');setTimeout(()=>ok(m.think(msg)),30)};
  try{if(!W)W=new Worker(new URL('./bot.js',import.meta.url),{type:'module'});W.onmessage=e=>ok(e.data);W.onerror=()=>{W=null;local()};W.postMessage(msg)}catch(e){W=null;local()}});
const VAL={p:1,n:3,b:3,r:5,q:9,k:0};
export const diff=g=>g.board().flat().filter(Boolean).reduce((a,p)=>a+(p.color==='w'?1:-1)*VAL[p.type],0);
// Both sides miss some pieces; recruits and the difficulty fill the gaps.
export function fortFen(level,army){const rows={w:{n:army.n,b:army.b,q:army.q},b:[{n:0,b:0,q:0},{n:0,b:0,q:0},{n:1,b:0,q:0},{n:1,b:1,q:0}][level]};
  const r=(x,up)=>{const s=['r',x.n>0?'n':'1','b',x.q>0?'q':'1','k',x.b>0?'b':'1','n','r'].join('').replace(/1+/g,m=>m.length);return up?s.toUpperCase():s};
  return`${r(rows.b)}/pppppppp/8/8/8/8/PPPPPPPP/${r(rows.w,1)} w KQkq - 0 1`}
const MAXM=30;
export function fortBattle({ruler,level,army={n:0,b:0,q:0},title}){return new Promise(async done=>{
  const o=shell(title,ruler),task=$('.task',o),acts=$('.acts',o),after=$('.after',o),R=RULERS[ruler],name=tr(R.n);let over=false,lastUndo=null;
  const info=document.createElement('p');info.className='info';task.after(info);const rule=document.createElement('p');rule.className='rule';rule.textContent=t('bossRule',{n:MAXM});info.after(rule);
  const B=new Board($('#bd'),{fen:fortFen(level,army),side:'w',onMove});const T=timer(o,[600,480,360,300][level],()=>finish(false,'bTime'));
  const stat=()=>{const d=diff(B.g);info.textContent=t('moveno',{n:Math.min(MAXM,B.g.moveNumber()),m:MAXM})+' · '+t('material',{n:(d>0?'+':'')+d})};
  acts.append(btn(t('giveup'),()=>finish(false,'bGive'),'quiet'));task.textContent=t('yourturn');stat();B.on=true;say(tr(LINES.hi[Object.keys(RULERS).indexOf(ruler)%3],{n:name}),name);
  function check(){const g=B.g;if(g.isCheckmate()){finish(g.turn()==='b',g.turn()==='b'?'bMate':'bLost',g.turn()==='b');return true}if(g.isDraw()){finish(false,'bStale');return true}
    if(g.turn()==='w'&&g.moveNumber()>MAXM){const w=diff(g)>=2;finish(w,w?'bMat':'bDraw');return true}}
  async function onMove(m){if(over||!B.move(m))return;B.on=false;T.pause(true);stat();if(check())return;task.textContent=t('thinking',{n:name});const t0=Date.now(),r=await ask({fen:B.g.fen(),level:LEVELS[level].bot,style:R.style});await wait(Math.max(0,550-(Date.now()-t0)));if(over)return;B.move(r);stat();if(check())return;task.textContent=t('yourturn');T.pause(false);B.on=true}
  function finish(win,k,mate=false){if(over)return;over=true;B.on=false;T.stop();acts.replaceChildren();play(win?'win':'lose');o.firstChild.classList.add(win?'good':'bad');task.textContent=t(k);rule.remove();
    after.innerHTML='<h3></h3>';$('h3',after).textContent=t(win?'solved':'failed');after.append(btn(t('go'),()=>{leave();done({win,mate,left:T.left()})},'main'));const q=LINES[win?'win':'lose'];say(tr(q[Math.random()*q.length|0]),name)}
  window.__battle={B,finish};
})}
