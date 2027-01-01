// Rules of the conquest map. No drawing here.
import {REGIONS,IDS,HOME,RULERS,COAST,LEVELS,BUILD,PIECES} from './data.js';
const R=Math.random,rint=(a,b)=>a+Math.floor(R()*(b-a+1));
export const home=k=>RULERS[k].home;
export function newWar({me,level,rivals,fog}){
  const others=Object.keys(RULERS).filter(k=>k!==me);
  // rivals start at least two regions away when possible
  const dist=from=>{const d={[from]:0},q=[from];while(q.length){const x=q.shift();for(const y of REGIONS[x].adj)if(!(y in d)){d[y]=d[x]+1;q.push(y)}}return d},chosen=[];
  const D={[me]:dist(home(me))};while(chosen.length<rivals){let c=others.filter(k=>!chosen.includes(k)&&[me,...chosen].every(z=>D[z][home(k)]>=3));if(!c.length)c=others.filter(k=>!chosen.includes(k)&&[me,...chosen].every(z=>D[z][home(k)]>=2));if(!c.length)c=others.filter(k=>!chosen.includes(k));const k=c[R()*c.length|0];chosen.push(k);D[k]=dist(home(k))}
  const w={v:1,me,level,rivals:chosen,fog,turn:1,L:{},K:{},army:{n:0,b:0,r:0,q:0},used:{n:0,b:0,r:0,q:0},marches:0,hints:0,jump:0,won:0,lost:0,oath:false,log:[],hist:[],seen:{},over:null,easyOn:0};
  for(const i of IDS){const k=HOME[i];w.L[i]={o:null,tr:k?8+level*2:2+REGIONS[i].tier+level,b:{}}}
  for(const k of[me,...chosen]){w.L[home(k)].o=k;w.L[home(k)].tr=k===me?12:12+level*4;w.K[k]={gold:k===me?80:60,ally:0,dead:false}}
  w.L[home(me)].b.wall=1;begin(w);snap(w);return w}
export const mine=w=>IDS.filter(i=>w.L[i].o===w.me);
export const lands=(w,k)=>IDS.filter(i=>w.L[i].o===k);
export const income=(w,k)=>{let g=lands(w,k).reduce((a,i)=>a+6+REGIONS[i].tier+(w.L[i].b.market?8:0)+(k==='siddharaja'&&REGIONS[i].sea?8:0),8);if(k==='krishnadevaraya')g*=1.2;if(k!==w.me)g*=LEVELS[w.level].inc;return Math.round(g)};
export const begin=w=>{w.marches=2+(w.me==='shivaji'?1:0);w.used={n:0,b:0,r:0,q:0};w.jump=w.me==='lalitaditya'?1:0;w.hints=mine(w).filter(i=>w.L[i].b.school).length};
export const snap=w=>w.hist.push(IDS.map(i=>w.L[i].o||''));
export const ready=(w,p)=>w.army[p]-w.used[p];
export const visible=(w,i)=>!w.fog||w.L[i].o===w.me||(w.seen[i]||0)>=w.turn||REGIONS[i].adj.some(a=>w.L[a].o===w.me||allied(w,w.L[a].o))||allied(w,w.L[i].o);
export const allied=(w,k)=>!!(k&&w.K[k]&&k!==w.me&&w.K[k].ally>=w.turn);
/* Best way for the player to attack a region: {from, via:'land'|'sea'|'jump'} */
export function routes(w,to){const o=[];for(const f of mine(w)){if(w.L[f].tr<2)continue;
    if(REGIONS[f].adj.includes(to))o.push({from:f,via:'land'});
    else if(REGIONS[f].sea&&REGIONS[to].sea&&(w.L[f].b.port||w.me==='rajaraja')&&Math.abs(COAST.indexOf(f)-COAST.indexOf(to))<=4)o.push({from:f,via:'sea'});
    else if((ready(w,'n')>0||w.jump>0)&&REGIONS[f].adj.some(a=>REGIONS[a].adj.includes(to)))o.push({from:f,via:'jump'})}
  const rank={land:0,sea:1,jump:2};return o.sort((a,b)=>rank[a.via]-rank[b.via]||w.L[b.from].tr-w.L[a.from].tr)}
export const need=(w,to)=>Math.max(2,Math.ceil(w.L[to].tr/2));
export const isBoss=(w,to)=>!!HOME[to]&&(!w.L[to].o||w.L[to].o===HOME[to]);
export const price=(w,what,id)=>{let c=(what==='b'?BUILD:PIECES)[id].cost;if(what==='b'&&w.me==='rudrama')c/=2;if(what==='p'&&w.me==='narasimhadeva')c*=.75;return Math.round(c)};
/* Puzzle strength and time for an attack or defence */
export function terms(w,to,from,defend){const l=LEVELS[w.level],a=w.L[from]?.tr??8,d=w.L[to].tr,edge=defend?d-a:a-d;
  let time=l.time+Math.max(-15,Math.min(30,edge*3)),rate=l.rate+(REGIONS[to].tier-2)*110+(edge<0?80:0);
  if(defend){if(w.L[to].b.wall)time+=20;if(w.me==='pratap')time+=25;rate-=60}else{if(w.L[to].b.wall)time-=10;if(w.me==='prithviraj')time+=15}
  return{time:Math.round(Math.max(20,time)),rate}}
const fall=(w,loser,to)=>{w.K[loser].dead=true;for(const i of lands(w,loser)){w.L[i].o=to;w.L[i].tr=Math.max(2,w.L[i].tr>>1)}};
/* Outcome of the player's attack. Returns events for the news. */
export function resolveAttack(w,r,to,win){const f=w.L[r.from],d=w.L[to],old=d.o,ev=[];
  if(allied(w,old)){w.K[old].ally=0;w.oath=true}
  w.marches--;if(r.via==='jump'){if(w.jump>0)w.jump--;else w.used.n++}
  if(win){const loss=Math.min(f.tr-2,Math.round(d.tr*.3)),go=Math.max(1,f.tr-1-Math.max(0,loss));f.tr=1;const keep=Math.floor(go/3);f.tr+=keep;d.tr=Math.max(1,go-keep);d.o=w.me;delete d.b.wall;w.won++;ev.push(['won',{r:to}]);
    if(old&&home(old)===to){fall(w,old,w.me);ev.push(['dead',{n:old,a:w.me}])}}
  else{f.tr=Math.max(1,f.tr-Math.ceil(f.tr*(w.me==='durgavati'?.17:.34)));d.tr=Math.max(1,Math.round(d.tr*.85));w.lost++;ev.push(['repelled',{r:to}])}
  check(w);return ev}
export function resolveDefence(w,a,win){const d=w.L[a.to],f=w.L[a.from],cap=a.to===home(w.me);
  if(win){f.tr=Math.max(1,Math.round(f.tr*.6));w.won++;return[['held',{r:a.to}]]}
  w.lost++;if(cap&&d.tr>[3,6,9,12][w.level]){d.tr>>=1;f.tr=Math.max(1,Math.round(f.tr*.7));return[['breach',{r:a.to}]]}
  const go=Math.max(1,f.tr-2);f.tr=Math.max(1,f.tr-go);d.o=a.by;d.tr=go;delete d.b.wall;if(cap)fall(w,w.me,a.by);check(w);return[['lost',{r:a.to}]]}
export function check(w){if(w.K[w.me].dead||!mine(w).length)w.over='lose';else if(w.rivals.every(k=>w.K[k].dead))w.over='win'}
/* Rivals move. Battles between rivals are settled at once, attacks on the player are returned to be played. */
export function rivalsMove(w){const raids=[],ev=[],lv=w.level;
  for(const k of w.rivals){const K=w.K[k];if(K.dead)continue;K.gold+=income(w,k);const own=lands(w,k),cap=home(k),border=own.filter(i=>REGIONS[i].adj.some(a=>w.L[a].o!==k&&!(w.L[a].o===w.me&&allied(w,k))));
    // spend: markets first on higher levels, then troops where the danger is
    if(lv>=2&&K.gold>90&&own.length>2){const m=own.find(i=>!w.L[i].b.market);if(m){w.L[m].b.market=1;K.gold-=35}}
    if(lv>=1&&K.gold>70&&!w.L[cap].b.wall){w.L[cap].b.wall=1;K.gold-=30}
    const threat=i=>REGIONS[i].adj.reduce((a,x)=>w.L[x].o&&w.L[x].o!==k?Math.max(a,w.L[x].tr):a,0)-w.L[i].tr+(i===cap?3:0);
    let buys=0;while(K.gold>=20&&buys<2+lv){const spot=(lv===0?own[R()*own.length|0]:(border.length?border:own).slice().sort((a,b)=>threat(b)-threat(a)+(R()-.5)*(8-lv*2))[0]);w.L[spot].tr+=5;K.gold-=20;buys++}
    // bring inner troops to the front
    if(lv>=1)for(const i of own)if(!border.includes(i)&&w.L[i].tr>3){const to=REGIONS[i].adj.filter(a=>w.L[a].o===k)[0];if(to){const n=w.L[i].tr-2;w.L[i].tr-=n;w.L[to].tr+=n}}
    let acts=1+(lv>=1)+(lv>=2);if(lv===0&&R()<.35)acts=0;
    while(acts--){const c=[];for(const f of lands(w,k))for(const to of REGIONS[f].adj){const T=w.L[to];if(T.o===k||w.L[f].tr<4)continue;if(T.o===w.me&&(allied(w,k)||w.turn<3-(lv>2)||raids.length>=LEVELS[lv].atk))continue;
        const edge=w.L[f].tr-T.tr;if(edge<(lv===0?-1:1))continue;if(HOME[to]&&!T.o&&edge<6)continue;c.push({from:f,to,s:edge+REGIONS[to].tier+(T.o===w.me?(lv>=2?4:0):0)+(T.o&&home(T.o)===to?6:0)+R()*(14-lv*4)})}
      if(!c.length)break;c.sort((a,b)=>b.s-a.s);const a=c[0],T=w.L[a.to],F=w.L[a.from];
      if(T.o===w.me){if(!raids.some(r=>r.to===a.to))raids.push({by:k,from:a.from,to:a.to});continue}
      const pr=Math.max(.15,Math.min(.92,.55+(F.tr-T.tr)*.05));if(R()<pr){const old=T.o,go=Math.max(1,F.tr-1-Math.round(T.tr*.3)),keep=Math.floor(go/3);F.tr=1+keep;T.tr=Math.max(1,go-keep);T.o=k;delete T.b.wall;ev.push(['took',{a:k,r:a.to}]);if(old&&home(old)===a.to){fall(w,old,k);ev.push(['dead',{n:old,a:k}])}}
      else{F.tr=Math.max(1,Math.round(F.tr*.65));T.tr=Math.max(1,Math.round(T.tr*.85))}}}
  check(w);return{raids,ev}}
/* Free forts slowly grow. Starts the next turn. Returns a random event or null. */
export function nextTurn(w,events){snap(w);w.turn++;w.K[w.me].gold+=income(w,w.me);for(const i of IDS)if(!w.L[i].o&&w.turn%4===0)w.L[i].tr++;for(const k of w.rivals)if(allied(w,k))w.K[w.me].gold+=6;
  const caps=w.L[home(w.me)];if(caps.o===w.me)caps.tr+=2;begin(w);
  if(events&&w.turn>2&&R()<.34){const e=['monsoon','diwali','elephants','caravan','drought'][rint(0,4)],g=w.K[w.me];if(e==='monsoon')w.marches=Math.max(1,w.marches-1);if(e==='diwali')g.gold+=30;if(e==='elephants')caps.tr+=4;if(e==='caravan')g.gold+=20;if(e==='drought')g.gold=Math.max(0,g.gold-10);return e}return null}
export function offer(w,k){if(w.oath)return'distrust';const s=w.K[k];s.asked=w.turn;const weak=lands(w,k).length<=mine(w).length+1;if(w.me==='lakshmana'||R()<(weak?.6:.3)){s.ally=w.turn+5;return'allyYes'}return'allyNo'}
