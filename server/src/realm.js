// The shared map: every player fights for one of the 13 kingdoms until the season ends.
import {DurableObject} from 'cloudflare:workers';import {Chess} from '../../lib/chess.js';
import {REGIONS,IDS,HOME,RULERS,TERRAIN} from '../../js/data.js';import PUZZLES from '../../data/puzzles.json';
import {Bad,season} from './util.js';
const MAX=6,STEP=10*6e4,TOP=10,uci=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
export class Realm extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.q=(s,...a)=>ctx.storage.sql.exec(s,...a).toArray();this.q('CREATE TABLE IF NOT EXISTS men(id TEXT PRIMARY KEY,name TEXT,k TEXT,n INT,t INT,won INT DEFAULT 0,fought INT DEFAULT 0,job TEXT)');ctx.blockConcurrencyWhile(async()=>{this.m=await ctx.storage.get('m')})}
  async run(fn,...a){try{return{ok:await this[fn](...a)}}catch(e){if(e instanceof Bad)return{err:e.message,status:e.status};throw e}}
  async map(){const s=season();if(this.m?.season===s)return this.m;const past=this.m?.past||[];
    if(this.m){const c={};for(const i of IDS){const o=this.m.L[i].o;if(o)c[o]=(c[o]||0)+1}const[k,n]=Object.entries(c).sort((a,b)=>b[1]-a[1])[0]||[];if(k)past.unshift({season:this.m.season,k,n});past.length=Math.min(past.length,12)}
    this.q('DELETE FROM men');this.m={season:s,L:Object.fromEntries(IDS.map(i=>[i,HOME[i]?{o:HOME[i],g:6}:{o:null,g:Math.max(2,REGIONS[i].tier)}])),news:[],past};await this.keep();return this.m}
  keep(){return this.ctx.storage.put('m',this.m)}
  // Marches come back one at a time.
  fresh(r){const n=Date.now(),g=Math.floor((n-r.t)/STEP);if(r.n>=MAX)r.t=n;else if(g>0){r.n=Math.min(MAX,r.n+g);r.t=r.n>=MAX?n:r.t+g*STEP}return r}
  man(id){const[r]=this.q('SELECT * FROM men WHERE id=?',id);return r&&this.fresh(r)}
  put(r){this.q('UPDATE men SET n=?,t=?,won=?,fought=?,job=?,name=? WHERE id=?',r.n,r.t,r.won,r.fought,r.job,r.name,r.id)}
  async view(p){const m=await this.map(),sides={};for(const r of this.q('SELECT k,COUNT(*) n FROM men GROUP BY k'))sides[r.k]=r.n;const o={t:'realm',season:m.season,L:m.L,news:m.news,past:m.past,sides,top:this.q('SELECT name,k,won FROM men WHERE won>0 ORDER BY won DESC LIMIT 10')};if(p){const r=this.man(p.id);if(r)o.me={k:r.k,n:r.n,max:MAX,next:r.n>=MAX?0:r.t+STEP-Date.now(),won:r.won,fought:r.fought}}return o}
  async cast(){const v=JSON.stringify(await this.view());for(const s of this.ctx.getWebSockets())try{s.send(v)}catch(e){}}
  async fetch(req){if(this.ctx.getWebSockets().length>=1000)return new Response('{"err":"full"}',{status:429});const[a,b]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(b);b.send(JSON.stringify(await this.view()));return new Response(null,{status:101,webSocket:a,headers:req.headers.get('Sec-WebSocket-Protocol')?{'Sec-WebSocket-Protocol':'ck'}:{}})}
  webSocketMessage(s,d){if(d==='ping')s.send('{"t":"pong"}')}
  webSocketClose(s){try{s.close(1000)}catch(e){}}
  async join(p,k){await this.map();if(!Object.hasOwn(RULERS,k))throw new Bad('ruler');const r=this.man(p.id);if(r&&r.fought)throw new Bad('sworn');if(r)this.q('UPDATE men SET k=? WHERE id=?',k,p.id);else this.q('INSERT INTO men(id,name,k,n,t) VALUES(?,?,?,?,?)',p.id,p.name,k,MAX,Date.now());await this.cast();return this.view(p)}
  // A kingdom with no land left can still rise again in its own capital.
  can(m,k,to){if(!IDS.includes(to))return null;const l=m.L[to];if(l.o===k)return'defend';const own=IDS.filter(i=>m.L[i].o===k);return(own.length?REGIONS[to].adj.some(a=>m.L[a].o===k):to===RULERS[k].home)?'attack':null}
  async battle(p,to){const m=await this.map(),r=this.man(p.id);if(!r)throw new Bad('nojoin');const mode=this.can(m,r.k,to);if(!mode)throw new Bad('reach');if(mode==='defend'&&m.L[to].g>=TOP)throw new Bad('strong');if(r.n<1)throw new Bad('rest');
    const th=TERRAIN[REGIONS[to].ter].th,rate=800+m.L[to].g*90+Math.min(300,r.won*10);let c=PUZZLES.filter(x=>x.t.some(y=>th.includes(y)));if(c.length<5)c=PUZZLES;c=c.slice().sort((a,b)=>Math.abs(a.r-rate)-Math.abs(b.r-rate)).slice(0,12);const z=c[Math.random()*c.length|0];
    if(r.n>=MAX)r.t=Date.now();r.n--;r.fought++;r.name=p.name;r.job=JSON.stringify({z:z.id,to,mode,at:Date.now(),time:80});this.put(r);return{z:z.id,mode,time:80}}
  async finish(p,moves){const m=await this.map(),r=this.man(p.id);if(!r||!r.job)throw new Bad('nojob');const j=JSON.parse(r.job),z=PUZZLES.find(x=>x.id===j.z),el=(Date.now()-j.at)/1e3;r.job=null;
    const line=z.line.split(' ');let win=Array.isArray(moves)&&moves.length>0&&moves.length<=line.length&&el<=j.time*2+20;
    if(win){const g=new Chess(z.fen);let i=0,ok=false;for(const u of moves){let x;try{x=g.move(uci(String(u)))}catch(e){break}if(g.isCheckmate()){ok=true;break}if(x.from+x.to+(x.promotion||'')!==line[i])break;if(++i>=line.length){ok=true;break}try{g.move(uci(line[i++]))}catch(e){break}}win=ok}
    const own=Math.ceil(line.length/2),quick=win&&el<own*.8;if(quick)win=false;const l=m.L[j.to],mode=this.can(m,r.k,j.to);let pts=0,took=false;
    if(win){r.won++;pts=j.mode==='defend'?6:8;if(mode!==j.mode)r.n=Math.min(MAX,r.n+1);else if(mode==='defend')l.g=Math.min(TOP,l.g+1);else{l.g-=el<20?2:1;if(l.g<=0){l.o=r.k;l.g=2;took=true;pts+=12}}
      if(mode===j.mode){m.news.unshift({n:p.name,k:r.k,to:j.to,e:took?'took':mode,at:Date.now()});m.news.length=Math.min(m.news.length,15)}}
    this.put(r);await this.keep();await this.env.LEAGUE.get(this.env.LEAGUE.idFromName('main')).points(p.id,{pts,wins:win?1:0,battles:1,strikes:quick?1:0});await this.cast();return{win,took,pts,quick,view:await this.view(p)}}
}
