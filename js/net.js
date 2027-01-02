// Talks to the online server. The secret code stays in this browser and is the only key to the account.
import {S,save,onSave} from './store.js';
export const API=['localhost','127.0.0.1'].includes(location.hostname)?'http://localhost:8787':'https://chess-kingdoms.shahmalhar3.workers.dev';
// Without an address the online parts stay hidden.
export const ONLINE=!!API;
const OWN=['code','name','synced','dirty','set'];
export async function api(method,path,body,opt={}){let r,code=opt.code||S.code;const ctl=new AbortController(),id=setTimeout(()=>ctl.abort(),12000);
  try{r=await fetch(API+path,{method,signal:ctl.signal,keepalive:!!opt.keep,headers:{...(code?{Authorization:'Bearer '+code}:{}),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined})}catch(e){throw new Error('offline')}finally{clearTimeout(id)}
  let j;try{j=await r.json()}catch(e){throw new Error('offline')}if(!r.ok)throw new Error(j.err||'server');return j}
const pack=()=>{const o={};for(const k in S)if(!OWN.includes(k))o[k]=S[k];return JSON.stringify(o)};
const unpack=s=>{const o=JSON.parse(s);for(const k in o)if(!OWN.includes(k)&&k in S)S[k]=o[k]};
let tm=0,busy=false;
export async function push(keep){if(!S.code||busy||!S.dirty)return;busy=true;S.dirty=false;const data=pack();try{const r=await api('PUT','/progress',{data},{keep:keep&&data.length<6e4});S.synced=r.saved}catch(e){S.dirty=true}busy=false;save(true)}
onSave(()=>{if(!S.code)return;S.dirty=true;if(!tm)tm=setTimeout(()=>{tm=0;push()},45000)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)push(true)});
/* On start: take the newer copy from another device, unless this one has more points. */
export async function sync(){if(!S.code)return false;try{const m=await api('GET','/me');S.name=m.name;if(m.saved>S.synced){const r=await api('GET','/progress');if(r.data){const d=JSON.parse(r.data);if(!S.dirty||d.xp>S.xp){unpack(r.data);S.dirty=false}S.synced=r.saved;save(true);return true}}push()}catch(e){if(e.message==='code'){S.code='';save(true)}}return false}
export async function join(name){const r=await api('POST','/join',{name});S.code=r.code;S.name=r.name;S.synced=0;S.dirty=true;save(true);push();return r}
export async function restore(code){code=code.toUpperCase().replace(/[^0-9A-Z]/g,'');const r=await api('GET','/progress',null,{code});S.code=code;S.name=r.name;S.synced=r.saved;S.dirty=false;if(r.data)unpack(r.data);save(true)}
export const pretty=c=>c.match(/.{4}/g).join('-');
/* A socket that comes back by itself. close() ends it for good. */
export function socket(path,onmsg,onstate){let w,n=0,end=false,beat;const go=()=>{if(end)return;w=new WebSocket(API.replace(/^http/,'ws')+path,S.code?['ck','k-'+S.code]:['ck']);let opened=false;
    w.onopen=()=>{opened=true;n=0;onstate?.(true);clearInterval(beat);beat=setInterval(()=>{if(w.readyState===1)w.send('ping')},45000)};w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}if(m.t!=='pong')onmsg(m)};
    w.onclose=()=>{clearInterval(beat);if(end)return;onstate?.(false,!opened&&n>1);setTimeout(go,Math.min(15000,600*2**n++))}};go();
  const wake=()=>{if(!document.hidden&&!end&&w.readyState>1&&n>2){n=0;go()}};document.addEventListener('visibilitychange',wake);
  return{send:o=>{if(w.readyState===1){w.send(JSON.stringify(o));return true}return false},close(){end=true;clearInterval(beat);document.removeEventListener('visibilitychange',wake);w.close()}}}
