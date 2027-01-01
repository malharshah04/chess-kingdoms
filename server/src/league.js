// Players, seasons, leaderboard, daily scores, fair play and saved progress.
import {DurableObject} from 'cloudflare:workers';
import {Bad,today,season,rand,sha,cleanName,cleanCode,elo} from './util.js';
const LIMIT=3; // strikes that take a player off this season's leaderboard
export class League extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.q=(s,...a)=>ctx.storage.sql.exec(s,...a).toArray();this.hits=new Map();
    for(const s of[
      'CREATE TABLE IF NOT EXISTS players(id TEXT PRIMARY KEY,name TEXT,key TEXT UNIQUE,created INT,rating INT DEFAULT 1200,games INT DEFAULT 0,progress TEXT,saved INT DEFAULT 0)',
      'CREATE TABLE IF NOT EXISTS scores(season TEXT,id TEXT,pts INT DEFAULT 0,wins INT DEFAULT 0,battles INT DEFAULT 0,daily INT DEFAULT 0,strikes INT DEFAULT 0,PRIMARY KEY(season,id)) WITHOUT ROWID',
      'CREATE TABLE IF NOT EXISTS daily(day TEXT,id TEXT,score INT,start INT,PRIMARY KEY(day,id)) WITHOUT ROWID',
      'CREATE TABLE IF NOT EXISTS live(gid TEXT PRIMARY KEY,w TEXT,b TEXT,wr TEXT,br TEXT,t INT)',
      'CREATE TABLE IF NOT EXISTS pairs(day TEXT,pair TEXT,n INT,PRIMARY KEY(day,pair)) WITHOUT ROWID',
      'CREATE TABLE IF NOT EXISTS checks(gid TEXT,id TEXT,season TEXT,odd INT,hit INT DEFAULT 0,done INT DEFAULT 0,PRIMARY KEY(gid,id)) WITHOUT ROWID'])this.q(s)}
  limit(key,max,ms){const n=Date.now(),a=(this.hits.get(key)||[]).filter(t=>n-t<ms);if(a.length>=max)throw new Bad('slow',429);a.push(n);this.hits.set(key,a);if(this.hits.size>5000)this.hits.clear()}
  // Errors cross to the worker as plain values.
  async run(fn,...a){try{return{ok:await this[fn](...a)}}catch(e){if(e instanceof Bad)return{err:e.message,status:e.status};throw e}}
  async who(code){code=cleanCode(code);if(code.length!==16)throw new Bad('code',401);const id=(await sha(code)).slice(0,32),[p]=this.q('SELECT id,name,rating,games,saved FROM players WHERE id=?',id);if(!p)throw new Bad('code',401);return p}
  async join(name,ip){name=cleanName(name);this.limit('join'+ip,40,36e5);const key=name.toLowerCase();if(this.q('SELECT 1 FROM players WHERE key=?',key).length)throw new Bad('taken');
    const code=rand(16),id=(await sha(code)).slice(0,32);this.q('INSERT INTO players(id,name,key,created) VALUES(?,?,?,?)',id,name,key,Date.now());return{code,name}}
  async me(code,ip){this.limit('me'+ip,60,6e4);const p=await this.who(code),s=season(),[r]=this.q('SELECT pts,wins,battles,daily,strikes FROM scores WHERE season=? AND id=?',s,p.id);return{name:p.name,rating:p.rating,games:p.games,saved:p.saved,season:s,...(r||{pts:0,wins:0,battles:0,daily:0,strikes:0})}}
  async rename(code,name){const p=await this.who(code);name=cleanName(name);this.limit('ren'+p.id,5,864e5);const key=name.toLowerCase();if(this.q('SELECT 1 FROM players WHERE key=? AND id<>?',key,p.id).length)throw new Bad('taken');this.q('UPDATE players SET name=?,key=? WHERE id=?',name,key,p.id);return{name}}
  async put(code,data){const p=await this.who(code);this.limit('put'+p.id,20,6e5);if(typeof data!=='string'||data.length>90000)throw new Bad('big');const t=Date.now();this.q('UPDATE players SET progress=?,saved=? WHERE id=?',data,t,p.id);return{saved:t}}
  async get(code,ip){this.limit('get'+ip,20,6e5);const p=await this.who(code),[r]=this.q('SELECT progress FROM players WHERE id=?',p.id);return{name:p.name,data:r.progress,saved:p.saved}}
  add(id,o,s=season()){this.q('INSERT OR IGNORE INTO scores(season,id) VALUES(?,?)',s,id);this.q('UPDATE scores SET pts=pts+?,wins=wins+?,battles=battles+?,daily=daily+?,strikes=strikes+? WHERE season=? AND id=?',o.pts||0,o.wins||0,o.battles||0,o.daily||0,o.strikes||0,s,id)}
  async board(s,code){if(!/^\d{4}-\d\d$/.test(s||''))s=season();let me=null;if(code)try{me=(await this.who(code)).id}catch(e){}
    const all=this.q('SELECT s.id,p.name,s.pts,p.rating,s.wins,s.battles,s.daily,s.strikes FROM scores s JOIN players p ON p.id=s.id WHERE season=? AND pts>0 ORDER BY pts DESC,wins DESC,p.created LIMIT 1000',s),ok=all.filter(r=>r.strikes<LIMIT);
    const rows=ok.map(({id,strikes,...r},i)=>({place:i+1,...r,me:id===me||undefined})),seasons=[...new Set([season(),...this.q('SELECT DISTINCT season FROM scores ORDER BY season DESC LIMIT 24').map(r=>r.season)])];
    const champs=seasons.filter(x=>x<season()).slice(0,12).map(x=>({season:x,...(this.q('SELECT p.name,s.pts FROM scores s JOIN players p ON p.id=s.id WHERE season=? AND strikes<? AND pts>0 ORDER BY pts DESC,wins DESC,p.created LIMIT 1',x,LIMIT)[0]||{})})).filter(x=>x.name);
    return{season:s,now:season(),rows,seasons,champs,out:!!me&&all.some(r=>r.id===me&&r.strikes>=LIMIT)}}
  async csv(s){const b=await this.board(s);return'﻿'+['Place,Name,Season points,Live rating,Wins,Battles,Daily points',...b.rows.map(r=>[r.place,r.name,r.pts,r.rating,r.wins,r.battles,r.daily].join(','))].join('\r\n')+'\r\n'}
  /* Daily challenge: one scored march a day, with the time measured here. */
  dayOk(d){const n=Date.now();if(![today(n-864e5),today(n),today(n+864e5)].includes(d))throw new Bad('day')}
  async dailyStart(code,d){const p=await this.who(code);this.dayOk(d);if(this.q('SELECT 1 FROM daily WHERE day=? AND id=?',d,p.id).length)throw new Bad('played');this.q('INSERT INTO daily VALUES(?,?,NULL,?)',d,p.id,Date.now());return{}}
  async dailyEnd(code,d,left){const p=await this.who(code);const[r]=this.q('SELECT score,start FROM daily WHERE day=? AND id=?',d,p.id);if(!r||r.score!==null)throw new Bad('played');
    if(!Array.isArray(left)||left.length>5)throw new Bad('score');left=left.map(x=>Math.max(0,Math.min(90,+x||0)));const el=(Date.now()-r.start)/1e3,used=left.reduce((a,x)=>a+(x?90-x:0),0);
    let score=left.reduce((a,x,i)=>a+(i+1)*100+Math.round(x*2),0),strikes=0;if(left.length&&(el<left.length*1.5||used>el+8)){score=0;strikes=1}
    this.q('UPDATE daily SET score=? WHERE day=? AND id=?',score,d,p.id);const pts=Math.round(score/20);this.add(p.id,{pts,daily:score,strikes});const place=1+this.q('SELECT COUNT(*) n FROM daily WHERE day=? AND score>?',d,score)[0].n,of=this.q('SELECT COUNT(*) n FROM daily WHERE day=? AND score IS NOT NULL',d)[0].n;return{score,pts,place,of}}
  async points(id,o){this.add(id,o);return{}}
  /* Live games */
  async open(g){this.limit('new'+g.by,30,36e5);return{}}
  live(g){this.q('INSERT OR REPLACE INTO live VALUES(?,?,?,?,?,?)',g.gid,g.w,g.b,g.wr,g.br,Date.now())}
  games(){this.q('DELETE FROM live WHERE t<?',Date.now()-4*36e5);return this.q('SELECT * FROM live ORDER BY t DESC LIMIT 30')}
  // g: {gid,w,b,res:'w'|'b'|'d',plies,odd:{w,b}}. The same two players score at most three times a day.
  ended(g){this.q('DELETE FROM live WHERE gid=?',g.gid);const d=today(),pair=[g.w,g.b].sort().join('-');if(g.w===g.b||g.plies<10)return{rated:false};
    this.q('INSERT OR IGNORE INTO pairs VALUES(?,?,0)',d,pair);if(this.q('UPDATE pairs SET n=n+1 WHERE day=? AND pair=? RETURNING n',d,pair)[0].n>3)return{rated:false,many:true};this.q('DELETE FROM pairs WHERE day<?',d);
    const r=id=>this.q('SELECT rating FROM players WHERE id=?',id)[0]?.rating??1200,a=r(g.w),b=r(g.b),s=g.res==='w'?1:g.res==='b'?0:.5,e=elo(a,b,s),out={rated:true,w:{d:e},b:{d:-e}};
    for(const[c,id,won]of[['w',g.w,s],['b',g.b,1-s]]){const pts=won===1?30:won===.5?12:4;this.q('UPDATE players SET rating=rating+?,games=games+1 WHERE id=?',out[c].d,id);this.add(id,{pts,battles:1,wins:won===1?1:0});out[c].pts=pts;this.q('INSERT OR REPLACE INTO checks(gid,id,season,odd) VALUES(?,?,?,?)',g.gid,id,season(),g.odd[c]?1:0)}return out}
  /* Engine check sent by the players' own browsers. One report alone never counts:
     it needs odd timing seen by the server, or the same result from both players. */
  async report(code,gid,hit){const p=await this.who(code),rows=this.q('SELECT * FROM checks WHERE gid=?',gid);if(!rows.some(r=>r.id===p.id))throw new Bad('game');this.limit('rep'+p.id+gid,1,864e5);
    for(const r of rows){if(!hit?.[r.id===p.id?'me':'foe'])continue;const n=this.q('UPDATE checks SET hit=hit+1 WHERE gid=? AND id=? RETURNING hit,odd,done',gid,r.id)[0];if(!n.done&&(n.odd||n.hit>1)){this.q('UPDATE checks SET done=1 WHERE gid=? AND id=?',gid,r.id);this.add(r.id,{strikes:1},r.season)}}return{}}
}
