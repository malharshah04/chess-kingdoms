// Plays engine games and random endings, and keeps positions with exactly one winning move.
// Run: node tools/generate-puzzles.cjs <seed> <minutes>
const {spawn}=require('child_process'),fs=require('fs'),{Chess}=require('chess.js');
const seed=+process.argv[2],mins=+process.argv[3];const out=`out/p${seed}.ndjson`;
let s=seed*7919+Date.now()%1e6;const R=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296};
const sf=spawn('node',[require.resolve('stockfish/bin/stockfish-19-lite-single.js')]);
let buf='',lines={},res=null;
sf.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i).trim();buf=buf.slice(i+1);
 const m=l.match(/^info depth (\d+) .*?multipv (\d+) score (cp|mate) (-?\d+)(?! (?:lower|upper)bound).* pv (.+)$/);
 if(m){const v=m[3]=='cp'?+m[4]:(+m[4]>0?100000-+m[4]*100:-100000-+m[4]*100);lines[m[2]]={d:+m[1],v,pv:m[5].split(' ')};}
 if(l.startsWith('bestmove')&&res){const r=res;res=null;r(lines);}}});
const go=(fen,mpv,d)=>new Promise(r=>{lines={};res=r;sf.stdin.write(`setoption name MultiPV value ${mpv}\nposition fen ${fen}\ngo depth ${d}\n`)});
const mv=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
const V={p:1,n:3,b:3,r:5,q:9,k:0};
const mat=(g,c)=>g.board().flat().filter(p=>p&&p.color==c).reduce((a,p)=>a+V[p.type],0);
const opp=c=>c=='w'?'b':'w';
function tags(fen,line){ // line: uci list, solver moves at even idx
 const g=new Chess(fen),me=g.turn(),t=new Set();const pieces=g.board().flat().filter(Boolean);
 const nonp=pieces.filter(p=>!'kp'.includes(p.type));if(nonp.length<=4&&mat(g,'w')+mat(g,'b')<=26)t.add('endgame');
 const startDiff=mat(g,me)-mat(g,opp(me));
 for(let i=0;i<line.length;i++){const before=g.fen();const m=mv(g,line[i]);if(i%2)continue;
  if(m.promotion)t.add('promotion');
  if(g.isCheckmate()){t.add('mate');t.add('mate'+((i>>1)+1));const k=g.findPiece({type:'k',color:opp(me)})[0];
   if(('rq'.includes(m.piece)||m.promotion)&&k[1]==(me=='w'?'8':'1')&&m.to[1]==k[1])t.add('backrank');
   if(m.piece=='n'){t.add('knightmate')}}
  // fork: moved piece attacks >=2 valuable targets
  const a=[];for(const p of g.board().flat())if(p&&p.color!=me&&p.type!='p'){if(g.attackers(p.square,me).includes(m.to)){const worth=p.type=='k'||V[p.type]>V[m.piece]||!g.attackers(p.square,opp(me)).length;if(worth)a.push(p.type)}}
  if(a.length>=2)t.add('fork');
  if(g.isCheck()){const k=g.findPiece({type:'k',color:opp(me)})[0];const at=g.attackers(k,me);if(at.some(x=>x!=m.to))t.add('discovered')}
  // pin / skewer: sliding piece hitting a piece with king or bigger piece behind
  if('brq'.includes(m.piece)){const f=c=>[c.charCodeAt(0)-97,+c[1]-1],[x,y]=f(m.to);
   const ds=m.piece=='b'?[[1,1],[1,-1],[-1,1],[-1,-1]]:m.piece=='r'?[[1,0],[-1,0],[0,1],[0,-1]]:[[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]];
   for(const[dx,dy]of ds){let X=x+dx,Y=y+dy,h=[];while(X>=0&&X<8&&Y>=0&&Y<8&&h.length<2){const p=g.get(String.fromCharCode(97+X)+(Y+1));if(p){if(p.color==me)break;h.push(p.type)}X+=dx;Y+=dy}
    if(h.length==2&&h[0]!='p'){if(h[1]=='k')t.add('pin');else if((h[0]=='k'||V[h[0]]>V[h[1]])&&h[1]!='p')t.add('skewer')}}}
  if(i<line.length-1){const r=line[i+1];if(r.slice(2,4)==m.to&&V[m.piece]-(m.captured?V[m.captured]:0)>=2)t.add('sacrifice')}
 }
 if(!t.has('mate')){const d=mat(g,me)-mat(g,opp(me))-startDiff;if(d>=2&&line.length==1)t.add('hanging')}
 return[...t];}
const seen=new Set();let n=0;
async function tryPos(fen,src){
 const key=fen.split(' ').slice(0,2).join(' ');if(seen.has(key))return;seen.add(key);
 let L=await go(fen,2,11);if(!L[1]||!L[2])return;const win=v=>v>=250;
 const uniq=(a,b)=>win(a.v)&&(a.v>90000?b.v<90000:(b.v<=90&&a.v-b.v>=220));
 if(!uniq(L[1],L[2]))return;
 {const q=new Chess(fen),u=L[1].pv[0],c=q.get(u.slice(2,4));if(c&&!q.attackers(u.slice(2,4),c.color).length&&R()<.96)return;if(src=='endgame'&&u[4]&&R()<.8)return}
 L=await go(fen,2,16);if(!L[2]||!uniq(L[1],L[2]))return;
 const line=[],g=new Chess(fen);const startMat=mat(g,g.turn())-mat(g,opp(g.turn())),me=g.turn();
 let cur=L,gap=L[1].v-L[2].v;
 for(let k=0;k<5;k++){const a=cur[1];mv(g,a.pv[0]);line.push(a.pv[0]);if(g.isGameOver())break;
  const o=await go(g.fen(),1,14);const r=o[1].pv[0];const h=new Chess(g.fen());mv(h,r);if(h.isGameOver())break;
  const nx=await go(h.fen(),2,14);if(!nx[1])break;
  if(!nx[2]){ if(nx[1].v<90000)break; } else if(!uniq(nx[1],nx[2]))break;
  mv(g,r);line.push(r);cur=nx;}
 if(line.length%2==0)line.pop();
 // must be resolved: mate, or material gained / promotion
 const e=new Chess(fen);for(const u of line)mv(e,u);
 if(L[1].v>90000&&!e.isCheckmate())return;
 const gain=mat(e,me)-mat(e,opp(me))-startMat;
 if(!e.isCheckmate()&&gain<1&&!/endgame/.test(src))return;
 const tg=tags(fen,line);
 // difficulty: shallowest stable depth, length, quietness, choice
 let dd=16;for(const d of[1,2,3,4,6,8,10,12]){const q=await go(fen,1,d);if(q[1]&&q[1].pv[0]==line[0]){dd=d;break}}
 const f=new Chess(fen);const legal=f.moves().length;const m=mv(f,line[0]);const quiet=!m.captured&&!f.isCheck();
 const len=(line.length+1)/2;
 if(len==1&&tg.length==1&&tg[0]=='hanging'&&R()<.6)return;if(!tg.length&&R()<.5)return;
 let rt=700+(len-1)*260+dd*45+(quiet?260:0)+(tg.includes('sacrifice')?220:0)+legal*4-(tg.includes('mate1')?200:0);
 fs.appendFileSync(out,JSON.stringify({fen,line:line.join(' '),r:Math.round(rt),t:tg,cp:L[1].v,src})+'\n');n++;
}
function randEnd(){for(;;){const g=new Chess();g.clear();const sq=()=>String.fromCharCode(97+R()*8|0)+(1+(R()*8|0));const sets=[['p','p','p'],['r','p'],['r','p','p'],['b','p','p'],['n','p','p'],['q','p'],['r','b'],['p','p'],['r','n','p']];
 g.put({type:'k',color:'w'},sq());let q=sq();while(g.get(q))q=sq();g.put({type:'k',color:'b'},q);
 for(const c of'wb')for(const t of sets[R()*sets.length|0]){let q,k=0;do q=sq();while((g.get(q)||(t=='p'&&'18'.includes(q[1])))&&k++<50);if(!g.get(q))g.put({type:t,color:c},q)}
 const f=g.fen().split(' ');f[1]=R()<.5?'w':'b';f[2]='-';f[3]='-';try{const h=new Chess(f.join(' '));const o=new Chess([f[0],f[1]=='w'?'b':'w','-','-','0','1'].join(' '));if(o.isCheck()||h.isGameOver())continue;if(h.isCheck())continue;return h.fen()}catch(e){}}}
(async()=>{const end=Date.now()+mins*6e4;sf.stdin.write('uci\nsetoption name Hash value 64\nisready\n');
 while(Date.now()<end){
  if(R()<.12){for(let i=0;i<10;i++)await tryPos(randEnd(),'endgame');continue}
  const g=new Chess();let prev=0;
  for(let ply=0;ply<90&&!g.isGameOver()&&Date.now()<end;ply++){
   const L=await go(g.fen(),ply<8?6:5,ply<8?6:7);const c=Object.values(L).filter(x=>x&&x.pv);if(!c.length)break;
   if(ply>10&&c[0].v>=250&&(c[1]?c[0].v-c[1].v>150:0))await tryPos(g.fen(),'game');
   if(Math.abs(c[0].v)>2500&&c[0].v<90000&&R()<.3)break;
   const T=ply<8?50:110;const w=c.map(x=>Math.exp(-(c[0].v-Math.max(x.v,-3000))/T));let z=R()*w.reduce((a,b)=>a+b),i=0;while((z-=w[i])>0&&i<w.length-1)i++;
   // human-like slip
   let u=c[i].pv[0];if(ply>10&&R()<.14){const ms=g.moves({verbose:true});const m=ms[R()*ms.length|0];u=m.from+m.to+(m.promotion||'')}
   prev=c[0].v;mv(g,u);}
 }
 sf.kill();process.exit()})();
