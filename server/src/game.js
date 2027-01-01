// One live battle: the server keeps the board and the clocks.
import {DurableObject} from 'cloudflare:workers';import {Chess} from '../../lib/chess.js';import {rand} from './util.js';
const MONTH=30*864e5,uci=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}),other=c=>c==='w'?'b':'w';
export class Game extends DurableObject{
  constructor(ctx,env){super(ctx,env);ctx.blockConcurrencyWhile(async()=>{this.g=await ctx.storage.get('g');this.load()})}
  load(){if(!this.g)return;this.c=new Chess();for(const m of this.g.moves)this.c.move(uci(m))}
  lg(){return this.env.LEAGUE.get(this.env.LEAGUE.idFromName('main'))}
  async save(){await this.ctx.storage.put('g',this.g)}
  async create(o){if(this.g)return false;this.g={gid:o.gid,mins:o.mins,inc:o.inc,open:o.open,w:o.w||null,b:o.b||null,moves:[],times:[],clock:{w:o.mins*6e4,b:o.mins*6e4},last:0,st:'wait',res:null,why:null,draw:null,away:{w:0,b:0},again:{},next:null,score:null};this.load();if(this.g.w&&this.g.b)await this.begin();else await this.ctx.storage.setAlarm(Date.now()+864e5);await this.save();return true}
  async begin(){const g=this.g;g.st='play';g.last=Date.now();await this.tick();if(g.open)await this.lg().live({gid:g.gid,w:g.w.name,b:g.b.name,wr:g.w.ruler,br:g.b.ruler})}
  left(c){const g=this.g;return g.clock[c]-(g.st==='play'&&this.c.turn()===c?Date.now()-g.last:0)}
  tick(){return this.ctx.storage.setAlarm(Date.now()+Math.max(0,this.left(this.c.turn()))+150)}
  view(role,gone){const g=this.g,on=c=>this.ctx.getWebSockets(c).filter(s=>s!==gone&&s.readyState===1).length,p=x=>x&&{name:x.name,ruler:x.ruler,rating:x.rating};return JSON.stringify({t:'state',gid:g.gid,mins:g.mins,inc:g.inc,open:g.open,w:p(g.w),b:p(g.b),moves:g.moves,clock:{w:Math.max(0,this.left('w')),b:Math.max(0,this.left('b'))},st:g.st,res:g.res,why:g.why,draw:g.draw,again:g.again,next:g.next,score:g.score,role,watch:on('v'),here:{w:on('w')>0,b:on('b')>0}})}
  cast(gone){for(const s of this.ctx.getWebSockets())if(s!==gone)try{s.send(this.view((s.deserializeAttachment()||{}).role||'v',gone))}catch(e){}}
  async fetch(req){if(!this.g)return new Response('{"err":"nogame"}',{status:404});const u=new URL(req.url),p=u.searchParams.get('p')?JSON.parse(u.searchParams.get('p')):null,g=this.g;let role='v';
    if(p){if(g.w?.id===p.id)role='w';else if(g.b?.id===p.id)role='b';else if(g.st==='wait'&&u.searchParams.get('play')==='1'){role=g.w?'b':'w';g[role]=p;await this.begin();await this.save()}}
    const[a,b]=Object.values(new WebSocketPair());if(role==='v'&&this.ctx.getWebSockets('v').length>=200)return new Response('{"err":"full"}',{status:429});
    this.ctx.acceptWebSocket(b,[role]);b.serializeAttachment({role});this.cast();return new Response(null,{status:101,webSocket:a,headers:{'Sec-WebSocket-Protocol':'ck'}})}
  async webSocketMessage(s,d){if(typeof d!=='string'||d.length>300)return;if(d==='ping')return s.send('{"t":"pong"}');let m;try{m=JSON.parse(d)}catch(e){return}const c=(s.deserializeAttachment()||{}).role,g=this.g;if(!g||c==='v'||!c||!m)return;
    if(g.st==='play'){
      if(m.t==='move'){if(this.c.turn()!==c)return s.send(this.view(c));const n=Date.now(),spent=n-g.last;if(g.clock[c]-spent<=0)return this.flag();let r;try{r=this.c.move(uci(String(m.m)))}catch(e){return s.send(this.view(c))}
        g.clock[c]-=spent;g.clock[c]+=g.inc*1e3;g.last=n;g.moves.push(r.from+r.to+(r.promotion||''));g.times.push(spent);if(g.draw!==c)g.draw=null;
        if(this.c.isCheckmate())return this.end(c,'mate');if(this.c.isDraw()||g.moves.length>=600)return this.end('d',this.c.isStalemate()?'stale':'draw');await this.tick()}
      else if(m.t==='resign')return this.end(other(c),'resign');
      else if(m.t==='draw'){if(g.draw===other(c))return this.end('d','agreed');if(g.moves.length<2)return;g.draw=c}
      else if(m.t==='nodraw'){if(g.draw===other(c))g.draw=null}
      else if(m.t==='away'){if(g.away[c]++>200)return;return this.save()}else return}
    else if(g.st==='wait'&&m.t==='cancel')return this.end('x','cancel');
    else if(g.st==='over'&&m.t==='again'&&!g.next&&g.res!=='x'){g.again[c]=1;if(g.again.w&&g.again.b){const gid=rand(8);await this.env.GAME.get(this.env.GAME.idFromName(gid)).create({gid,mins:g.mins,inc:g.inc,open:g.open,w:g.b,b:g.w});g.next=gid}}
    else return;
    await this.save();this.cast()}
  flag(){const c=this.c.turn(),o=other(c),men=this.c.board().flat().filter(p=>p&&p.color===o);return this.end(men.length===1?'d':o,men.length===1?'timedraw':'time')}
  // Moves that all take the same time, or many trips to another window, are odd for a person.
  odd(c){const g=this.g,t=g.times.filter((_,i)=>i>=8&&(i%2===0)===(c==='w'));if(g.away[c]>=6)return true;if(t.length<12)return false;const a=t.reduce((x,y)=>x+y,0)/t.length,sd=Math.sqrt(t.reduce((x,y)=>x+(y-a)**2,0)/t.length);return a>2500&&sd/a<.25}
  async end(res,why){const g=this.g;if(g.st==='over')return;const c=this.c.turn();if(g.st==='play')g.clock[c]=why==='time'||why==='timedraw'?0:g.moves.length&&why==='mate'?g.clock[c]:Math.max(0,this.left(c));g.st='over';g.res=res;g.why=why;g.draw=null;await this.save();
    if(res!=='x'&&g.w&&g.b)g.score=await this.lg().ended({gid:g.gid,w:g.w.id,b:g.b.id,res,plies:g.moves.length,odd:{w:this.odd('w'),b:this.odd('b')}});
    await this.ctx.storage.setAlarm(Date.now()+MONTH);await this.save();this.cast()}
  async alarm(){const g=this.g;if(!g)return;if(g.st==='play'){if(this.left(this.c.turn())<=0)return this.flag();return this.tick()}if(g.st==='wait')return this.end('x','cancel');for(const s of this.ctx.getWebSockets())s.close(1000);await this.ctx.storage.deleteAll();this.g=null}
  webSocketClose(s,code){try{s.close(1000)}catch(e){}if(this.g)this.cast(s)}
  webSocketError(s){if(this.g)this.cast(s)}
}
