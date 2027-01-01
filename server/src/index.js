// Chess Kingdoms server. Routes requests to the league, the shared map and the live games.
import {League} from './league.js';import {Realm} from './realm.js';import {Game} from './game.js';import {rand} from './util.js';
import {RULERS} from '../../js/data.js';
export {League,Realm,Game};
const has=k=>Object.hasOwn(RULERS,String(k));
const H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization,Content-Type','Access-Control-Allow-Methods':'GET,POST,PUT,OPTIONS','Access-Control-Max-Age':'86400','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:{...H,'Content-Type':'application/json; charset=utf-8'}});
const out=r=>r.err?json({err:r.err},r.status):json(r.ok);
export default{async fetch(req,env){
  if(req.method==='OPTIONS')return new Response(null,{headers:H});
  try{
    const u=new URL(req.url),[,a,b]=u.pathname.split('/'),key=req.method+' '+[a,b].filter(Boolean).join('/'),ip=req.headers.get('CF-Connecting-IP')||'local';
    const L=env.LEAGUE.get(env.LEAGUE.idFromName('main')),R=env.REALM.get(env.REALM.idFromName('main')),ws=req.headers.get('Upgrade')==='websocket';
    // A browser cannot set headers on a socket, so the code travels as a sub-protocol, never in the address.
    const code=ws?(req.headers.get('Sec-WebSocket-Protocol')||'').split(',').map(s=>s.trim()).find(s=>s.startsWith('k-'))?.slice(2):(req.headers.get('Authorization')||'').replace(/^Bearer /,'');
    if(ws){if(a==='realm')return R.fetch(req);if(a==='game'&&/^[0-9A-Z]{8}$/.test(b||'')){const q=new URLSearchParams();if(code){const w=await L.run('who',code);if(w.ok){const ru=u.searchParams.get('ruler');q.set('p',JSON.stringify({id:w.ok.id,name:w.ok.name,rating:w.ok.rating,ruler:has(ru)?ru:'shivaji'}))}}if(u.searchParams.get('play')==='1')q.set('play','1');return env.GAME.get(env.GAME.idFromName(b)).fetch(new Request('https://game/?'+q,req))}return json({err:'none'},404)}
    let body={};if(req.method!=='GET'){const s=await req.text();if(s.length>100000)return json({err:'big'},413);try{body=JSON.parse(s||'{}')||{}}catch(e){return json({err:'json'},400)}}
    const me=async()=>{const w=await L.run('who',code);return w.ok||null};
    switch(key){
      case'GET ':return json({name:'Chess Kingdoms server'});
      case'POST join':return out(await L.run('join',body.name,ip));
      case'GET me':return out(await L.run('me',code,ip));
      case'POST me':return out(await L.run('rename',code,body.name));
      case'PUT progress':return out(await L.run('put',code,body.data));
      case'GET progress':return out(await L.run('get',code,ip));
      case'GET board':return out(await L.run('board',u.searchParams.get('season'),code));
      case'GET leaderboard.csv':return new Response(await L.csv(u.searchParams.get('season')),{headers:{...H,'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'inline; filename="chess-kingdoms-leaderboard.csv"'}});
      case'POST daily/start':return out(await L.run('dailyStart',code,body.day));
      case'POST daily/finish':return out(await L.run('dailyEnd',code,body.day,body.left));
      case'GET games':return json(await L.games());
      case'POST report':return out(await L.run('report',code,String(body.gid),body.hit));
      case'POST game':{const p=await me();if(!p)return json({err:'code'},401);const lim=await L.run('open',{by:p.id});if(lim.err)return out(lim);
        const mins=[3,5,10,15,30].includes(body.mins)?body.mins:10,inc=[0,2,5,10].includes(body.inc)?body.inc:0,side=['w','b'].includes(body.side)?body.side:Math.random()<.5?'w':'b',gid=rand(8);
        await env.GAME.get(env.GAME.idFromName(gid)).create({gid,mins,inc,open:body.open!==false,[side]:{id:p.id,name:p.name,rating:p.rating,ruler:has(body.ruler)?body.ruler:'shivaji'}});return json({gid})}
      case'GET realm':return json(await R.view(await me()));
      case'POST realm/join':case'POST realm/battle':case'POST realm/finish':{const p=await me();if(!p)return json({err:'code'},401);return out(await R.run(b,p,b==='join'?body.k:b==='battle'?body.to:body.moves))}
    }
    return json({err:'none'},404)
  }catch(e){console.error(e);return json({err:'server'},500)}}};
