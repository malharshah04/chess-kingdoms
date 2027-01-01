// Screens and flow.
import {S,save,wipe} from './store.js';import {t,tr,L} from './i18n.js';
import {RULERS,STYLES,REGIONS,IDS,HOME,TERRAIN,LEVELS,BUILD,PIECES,TITLES,MEDALS,CHAPTERS,INTRO} from './data.js';
import * as W from './war.js';import {portrait,fort,terrain,seaMarks,scene,storyScene,pc,shade} from './art.js';
import {loadPuzzles,puzzles,pick,puzzleBattle,fortBattle} from './battle.js';import {wake,vol,play,say,hush,hasHindi} from './audio.js';
import * as O from './online.js';import * as M from './maker.js';import {sync,ONLINE} from './net.js';
const app=document.getElementById('app'),$=(s,e=app)=>e.querySelector(s),$$=(s,e=app)=>[...e.querySelectorAll(s)],wait=ms=>new Promise(r=>setTimeout(r,ms));
const btn=(k,a,c='',x='')=>`<button class="btn ${c}" data-a="${a}" ${x}>${k}</button>`,rn=k=>tr(RULERS[k].n),gn=i=>tr(REGIONS[i].n),who=(w,k)=>k===w.me?t('you'):rn(k);
let replaying=false,sel=null,acts={},view='home',busy=false,args=[];
document.addEventListener('pointerdown',wake);document.addEventListener('keydown',wake);
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled||busy)return;const[a,...v]=b.dataset.a.split(':');play('tap');acts[a]?.(...v,b)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
function show(name,html,A={},c=''){if(!/^r(map|choose|w)$/.test(name))O.leaveRealm();view=name;acts={home,...A};app.className=name+' '+c;app.innerHTML=html;document.documentElement.lang=S.set.lang;document.body.classList.toggle('still',!S.set.motion);scrollTo(0,0);$('.page')?.scrollTo(0,0)}
const page=(title,body,A,c='',back='home')=>show(c||'pg',`<div class="page"><header class="top">${btn(t('back'),back,'quiet')}<h1>${title}</h1></header>${body}</div>`,A,c);
const tq=[];let tb=null;
// One message at a time, so they never cover the screen. Answers to a button press jump the queue.
function toast(msg,c=''){if(c)tq.push([msg,c]);else{tq.unshift([msg,c]);if(tb){clearTimeout(tb.id);tb.d.remove();tb=null}}if(!tb)nextToast()}
function nextToast(){tb=null;if(!tq.length)return;if(document.body.classList.contains('fighting')){tb={d:document.createElement('i'),id:setTimeout(nextToast,400)};return}const q=tq.shift();const d=document.createElement('div');d.className='toast '+q[1];d.textContent=q[0];document.getElementById('toasts').append(d);tb={d,id:setTimeout(()=>{d.remove();nextToast()},tq.length?1500:2800)}}

/* Rank and medals */
const title=x=>TITLES.filter(r=>x>=r[0]).pop(),tn=r=>r[1+L()];
function gain(n){const a=title(S.xp);S.xp+=Math.round(n);const b=title(S.xp);if(a!==b){toast(t('newrank',{t:tn(b)}),'gold');play('win')}save()}
function medal(k){if(!S.medals[k]){S.medals[k]=1;save();toast(t('medal',{t:tr(MEDALS[k][0])}),'gold');play('coin')}}
function score(r,p){if(r.win){S.won++;S.run++;medal('first');if(S.run>=5)medal('streak');if(p?.t.includes('fork')&&++S.forks>=10)medal('forks');gain(p?8+p.r/120:50);if(!p)medal('boss');if(r.mate)medal('mate')}else{S.lost++;S.run=0}save()}

/* Home */
function home(){hush();sel=null;const w=S.war&&!S.war.over?S.war:null,r=title(S.xp);
  show('home',`${scene()}<main><div class="brand"><h1>${t('title')}</h1><p>${t('tag')}</p></div><nav>${w?btn(`<span>${t('cont')}</span><small>${rn(w.me)} · ${t('turn',{n:w.turn})}</small>`,'cont','main'):''}
  ${btn(t('play'),'setup',w?'':'main')}${ONLINE?btn(t('live'),'live')+btn(t('realm'),'realm'):''}${btn(`<span>${t('story')}</span><small>${S.story}/10</small>`,'story')}${btn(t('daily'),'daily')}
  <div class="duo">${ONLINE?btn(t('board2'),'board','quiet'):''}${btn(t('maker'),'maker','quiet')}${btn(t('tutorial'),'help','quiet')}${btn(t('settings'),'settings','quiet')}${btn(t('watch'),'intro','quiet')}${btn(t('records'),'records','quiet')}${btn(t('about'),'about','quiet')}</div></nav>
  <div class="langs" role="group" aria-label="${t('lang')}"><button data-a="lang:en" aria-pressed="${!L()}">English</button><button data-a="lang:hi" aria-pressed="${!!L()}">हिन्दी</button></div></main>`,
  {cont:war,setup:()=>setup(),live:()=>O.live(),realm:()=>O.realm(),board:()=>O.board(),maker:()=>M.list(),story,daily,help,settings,intro,records,about,lang:l=>{S.set.lang=l;save();home()}})}

/* Opening story */
async function intro(){let i=0,tok={};hush();const end=()=>{tok={};hush();S.seenIntro=true;save();home()};
  show('intro',`<div class="film"></div><div class="filmbar"><div class="dots">${INTRO.map(()=>'<i></i>').join('')}</div>${btn(t('next'),'next','main')}${btn(t('skip'),'skip','quiet')}</div>`,{skip:end,next:()=>go(i+1)});
  async function go(n){const me=tok={};i=n;if(n>=INTRO.length)return end();const f=$('.film');f.innerHTML=`<div class="shot">${storyScene(n)}</div>`;$$('.dots i').forEach((d,k)=>d.classList.toggle('on',k<=n));if(n===1||n===5)play('horn');
    const s=S.set.subs;S.set.subs=true;const line=say(tr(INTRO[n]),'',5200);S.set.subs=s;await line;if(tok===me&&view==='intro')go(n+1)}
  go(0)}

/* New war */
let cfg={me:'shivaji',level:1,rivals:2,fog:true};
function setup(){const R=RULERS[cfg.me];page(t('setup'),`<div class="setup"><section><h2>${t('chooseK')}</h2><div class="rulers">${Object.keys(RULERS).map(k=>`<button data-a="me:${k}" aria-pressed="${k===cfg.me}" aria-label="${rn(k)}">${portrait(k)}</button>`).join('')}</div></section>
  <section class="hero" style="--k:${R.c}">${portrait(cfg.me)}<div><h2>${tr(R.n)}</h2><p>${tr(R.from)}</p><p><b>${t('power')}:</b> ${tr(R.p)}</p></div></section>
  <section><h2>${t('chooseL')}</h2><div class="opts">${LEVELS.map((l,i)=>`<button data-a="lv:${i}" aria-pressed="${i===cfg.level}"><b>${tr(l.n)}</b><small>${tr(l.d)}</small></button>`).join('')}</div>
  <div class="pair"><div><h2>${t('rivals')}</h2><div class="seg">${[2,3].map(n=>`<button data-a="rv:${n}" aria-pressed="${n===cfg.rivals}">${n}</button>`).join('')}</div></div><div><h2>${t('fog')}</h2><div class="seg">${[1,0].map(n=>`<button data-a="fg:${n}" aria-pressed="${!!n===cfg.fog}">${t(n?'on':'off')}</button>`).join('')}</div><small>${t('fogd')}</small></div></div>
  ${btn(t('start'),'go','main big')}${S.war&&!S.war.over?`<p class="note">${t('overwrite')}</p>`:''}</section></div>`,
  {me:k=>{cfg.me=k;re()},lv:i=>{cfg.level=+i;re()},rv:n=>{cfg.rivals=+n;re()},fg:n=>{cfg.fog=!!+n;re()},go:()=>{S.war=W.newWar(cfg);save();play('horn');sel=null;war()}},'setupp');
  function re(){const y=$('.page').scrollTop;setup();$('.page').scrollTop=y}}

/* War map */
const mapSvg=(w,o={})=>{const own=i=>o.own?o.own[IDS.indexOf(i)]:w.L[i].o,hid=i=>!o.own&&!W.visible(w,i),col=i=>hid(i)?'#7f8f8d':own(i)?(own(i)===w.me?RULERS[w.me].c:RULERS[own(i)].c):'#e6d3a1';
  const tg=o.targets||[],sl='sel'in o?o.sel:sel;
  return`<svg class="map" viewBox="-8 -12 628 712" role="group"><defs><pattern id="fogp" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="9" height="9" fill="#70817f"/><rect width="4" height="9" fill="#7e8f8c"/></pattern><pattern id="minep" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="${RULERS[w.me].c}"/><rect width="3" height="10" fill="${shade(RULERS[w.me].c,.22)}"/></pattern></defs>${seaMarks()}
  <g transform="translate(5 7)" opacity=".32">${IDS.map(i=>`<path d="${REGIONS[i].d}" fill="#062e36"/>`).join('')}</g>
  ${IDS.map(i=>`<path id="r-${i}" class="reg ${tg.includes(i)?'tgt':''} ${sl===i&&!o.own?'sel':''}" data-a="r:${i}" ${o.own?'':`tabindex="0" role="button" aria-label="${gn(i)}"`} d="${REGIONS[i].d}" fill="${hid(i)?'url(#fogp)':own(i)===w.me&&!o.own?'url(#minep)':col(i)}"/>`).join('')}
  <g pointer-events="none">${terrain()}${IDS.map(i=>{const[x,y]=REGIONS[i].c,h=hid(i),c=h?'#9aa8a5':own(i)?shade(RULERS[own(i)].c,-.08):'#cfb77c',cap=!!HOME[i],l=w.L[i];if(o.own)return fort(x,y+4,c,cap);
    const n=h?'?':l.tr,bw=String(n).length>1?19:15;return`${fort(x,y,c,cap)}<g transform="translate(${x} ${y+9})"><rect x="${-bw/2}" y="-6.500" width="${bw}" height="13" rx="6.500" fill="${own(i)===w.me?'#fff':'#34102f'}"/><text y="3.800" text-anchor="middle" font-size="10.500" font-weight="700" fill="${own(i)===w.me?'#34102f':'#fff'}">${n}</text></g>${!h&&l.b.port?ship(x-22,y+2):''}`}).join('')}
  ${tg.map(i=>`<path class="glow" d="${REGIONS[i].d}"/>`).join('')}${sl&&!o.own?`<path class="ring" d="${REGIONS[sl].d}"/>`:''}</g></svg>`};
const ship=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-6 0H6c-1 3-3 4-5 4h-3c-2 0-3-1-4-4z" fill="#6b2a1c"/><path d="M0-1v-9l6 8z" fill="#fff3dc"/></g>`;
const targetsOf=(w,f)=>IDS.filter(i=>w.L[i].o!==w.me&&W.routes(w,i).some(r=>!f||r.from===f));

function war(){const w=S.war;if(!w)return home();if(w.over)return ending();const me=w.K[w.me],own=sel&&w.L[sel].o===w.me,tg=w.marches>0?targetsOf(w,own?sel:null):[];
  const y=$('.panel')?.scrollTop||0;
  show('war',`<div class="sea">${mapSvg(w,{targets:tg})}</div><div class="hud"><div class="res"><b class="coin">${me.gold}</b><small>${t('gold')} +${W.income(w,w.me)}</small></div><div class="res"><b>${w.marches}</b><small>${t('marches')}</small></div><div class="res"><b>${W.mine(w).length}<i>/25</i></b><small>${t('regions')}</small></div><div class="res"><b>${w.hints}</b><small>${t('hints')}</small></div><button class="btn quiet" data-a="home">${t('menu')}</button></div>
  <aside class="panel">${sel&&!own&&w.marches>0?'':`<p class="tip">${t(w.marches<1?'tip2':own&&tg.length?'tip1':'tip0')}</p>`}${sel?regionCard(w,sel):''}${kingdoms(w)}${army(w)}<section><h3>${t('log')}</h3><ul class="log">${w.log.slice(0,6).map(l=>`<li>${news(w,l)}</li>`).join('')||`<li>${t('turn',{n:1})}</li>`}</ul></section></aside>
  <div class="foot"><span>${t('turn',{n:w.turn})} · ${tr(LEVELS[w.level].n)}</span>${btn(t('endturn'),'end','main')}</div><div class="modal" hidden></div>`,
  {r:i=>{sel=sel===i?null:i;war();if(sel&&innerWidth<860)$('.panel').scrollTop=0},
   rec:()=>{me.gold-=20;w.L[sel].tr+=5;play('coin');upd()},
   mv:f=>{const n=w.L[f].tr-1;w.L[f].tr=1;w.L[sel].tr+=n;upd()},
   bld:b=>{me.gold-=W.price(w,'b',b);w.L[sel].b[b]=1;if(b==='school')w.hints++;play('build');upd()},
   buy:p=>{me.gold-=W.price(w,'p',p);w.army[p]++;play('coin');upd()},
   spy:()=>{if(w.me!=='chakradhwaj')me.gold-=15;w.seen[sel]=w.turn+3;for(const a of REGIONS[sel].adj)w.seen[a]=w.turn+3;upd()},
   ally:k=>{const r=W.offer(w,k);toast(t(r,{n:rn(k)}),r==='allyYes'?'gold':'');upd()},
   atk:(n)=>attack(sel,W.routes(w,sel)[+n]),end:endTurn});
  $('.panel').scrollTop=sel?0:y}
const upd=()=>{save();war()};
app.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList?.contains('reg')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
const news=(w,[k,v={}])=>{const x={};for(const q in v)x[q]=q==='r'?gn(v[q]):q==='a'||q==='n'?who(w,v[q]):v[q];return t(k,x)};
const log=(w,...e)=>{for(const x of e)w.log.unshift(x);w.log.length=Math.min(w.log.length,14)};

function regionCard(w,i){const l=w.L[i],r=REGIONS[i],vis=W.visible(w,i),mine=l.o===w.me,g=w.K[w.me].gold,ter=TERRAIN[r.ter],boss=W.isBoss(w,i);
  let h=`<section class="card"><header>${vis&&boss?portrait(HOME[i]):`<svg class="fi" viewBox="-20 -30 40 34">${fort(0,0,l.o&&vis?RULERS[l.o].c:'#cfb77c',!!HOME[i])}</svg>`}<div><h2>${gn(i)}</h2><p>${!vis?t('hidden'):mine?t('yours')+(W.home(w.me)===i?' · '+t('cap'):''):l.o?t('owner',{n:rn(l.o)}):boss?t('owner',{n:rn(HOME[i])}):t('free')}</p></div></header>
  <dl><div><dt>${t('troops')}</dt><dd>${vis?l.tr:'?'}</dd></div><div><dt>${t('strength')}</dt><dd class="pips">${'<i class="on"></i>'.repeat(r.tier)+'<i></i>'.repeat(5-r.tier)}</dd></div><div><dt>${tr(ter.n)}</dt><dd>${ter.w[L()]}</dd></div></dl>`;
  if(mine){h+=`<div class="acts">${btn(`${t('recruit')} <em>20</em>`,'rec','',g<20?'disabled':'')}${r.adj.filter(a=>w.L[a].o===w.me&&w.L[a].tr>1).map(a=>btn(`${t('moveT',{n:gn(a)})} <em class="tr">${w.L[a].tr-1}</em>`,'mv:'+a,'quiet')).join('')}</div><h3>${t('build')}</h3><div class="shop">${Object.entries(BUILD).filter(([k,b])=>!b.sea||r.sea).map(([k,b])=>l.b[k]?`<div class="built"><b>${tr(b.n)}</b><small>${t('built')}</small></div>`:`<button data-a="bld:${k}" ${g<W.price(w,'b',k)?'disabled':''}><b>${tr(b.n)} <em>${W.price(w,'b',k)}</em></b><small>${tr(b.d)}</small></button>`).join('')}</div>`}
  else{const rs=W.routes(w,i),nd=W.need(w,i),best=rs.slice(0,3);if(boss&&vis)h+=`<p>${t('bossHere',{n:rn(HOME[i])})} ${tr(STYLES[RULERS[HOME[i]].style])}${L()?'।':'.'}</p>`;
    if(W.allied(w,l.o))h+=`<p class="warn">${t('betray')}</p>`;
    if(!rs.length)h+=`<p>${t('cantreach')}</p>`;else if(vis&&best.every(r=>w.L[r.from].tr<nd))h+=`<p class="warn">${t('few',{n:nd})}</p>`;
    h+=`<div class="acts">${best.map((r,n)=>btn(`${t(r.via==='sea'?'attackSea':r.via==='jump'?'attackJump':'attack',{n:gn(r.from)})} <em class="tr">${w.L[r.from].tr}</em>`,'atk:'+n,n?'':'main',w.marches<1||w.L[r.from].tr<nd?'disabled':'')).join('')}${!vis?btn(`${t('spy')} ${w.me==='chakradhwaj'?'':'<em>15</em>'}`,'spy','',w.me!=='chakradhwaj'&&g<15?'disabled':''):''}</div>`}
  return h+'</section>'}
const kingdoms=w=>`<section><h3>${t('kingdoms')}</h3><ul class="kings">${[w.me,...w.rivals].map(k=>{const K=w.K[k];return`<li class="${K.dead?'dead':''}" style="--k:${RULERS[k].c}">${portrait(k)}<div><b>${rn(k)}</b><small>${K.dead?t('fallen'):t('regions')+': '+W.lands(w,k).length+(W.allied(w,k)?' · '+t('allied',{n:K.ally-w.turn+1}):'')}</small></div>${k!==w.me&&!K.dead&&!W.allied(w,k)?btn(t('ally'),'ally:'+k,'quiet sm',K.asked===w.turn||w.turn<2?'disabled':''):''}</li>`}).join('')}</ul></section>`;
const army=w=>`<section><h3>${t('army')}</h3><p class="dim">${t('armyd')}</p><div class="shop four">${Object.entries(PIECES).map(([k,p])=>{const c=W.price(w,'p',k),full=w.army[k]>=p.max;return`<button data-a="buy:${k}" ${full||w.K[w.me].gold<c?'disabled':''}>${pc('w'+k)}<b>${tr(p.n)} ${full?'':`<em>${c}</em>`}</b><small>${tr(p.d)}</small><small class="rdy">${w.army[k]?t('ready',{n:W.ready(w,k)+'/'+w.army[k]}):''}</small></button>`}).join('')}</div></section>`;

const kit=w=>({hints:w.hints+W.ready(w,'b')+(w.me==='bhoj'?1:0),rooks:W.ready(w,'r'),shield:W.ready(w,'q')});
function spend(w,r){let h=r.hintsUsed||0;if(w.me==='bhoj'&&h)h--;const s=Math.min(h,w.hints);w.hints-=s;w.used.b+=h-s;w.used.r+=r.rookUsed||0;w.used.q+=r.shieldUsed||0}
async function attack(to,r){const w=S.war,boss=W.isBoss(w,to),foe=w.L[to].o||(boss?HOME[to]:null);busy=true;play('horn');
  const x=W.terms(w,to,r.from),ally=W.allied(w,w.L[to].o);let res,p;
  if(boss)res=await fortBattle({ruler:HOME[to],level:w.level,army:{n:W.ready(w,'n')-(r.via==='jump'&&w.jump<1?1:0),b:W.ready(w,'b'),q:W.ready(w,'q')},title:t('bossT',{r:gn(to)})});
  else{p=pick(TERRAIN[REGIONS[to].ter].th,x.rate);res=await puzzleBattle({p,title:t('attackT',{r:gn(to)}),foe,time:x.time,...kit(w)})}
  busy=false;spend(w,res);score(res,p);if(ally)medal('betray');if(res.win&&r.via==='sea')medal('sea');const ev=W.resolveAttack(w,r,to,res.win);log(w,...ev);sel=res.win?to:null;save();
  if(w.over)return ending(true);war();say(ev.map(e=>news(w,e)).join(' '));flash(to,res.win)}
const flash=(i,ok)=>{const e=document.getElementById('r-'+i);e&&e.classList.add(ok?'took':'hitt')};

async function endTurn(){const w=S.war;busy=true;sel=null;const{raids,ev}=W.rivalsMove(w);log(w,...ev);save();
  for(const a of raids){if(w.over||w.L[a.to].o!==w.me||w.L[a.from].o!==a.by)continue;const msg=t('underAttack',{a:rn(a.by),r:gn(a.to)});log(w,['underAttack',{a:a.by,r:a.to}]);sel=a.to;war();busy=true;flash(a.to,false);play('horn');
    const m=$('.modal');m.hidden=false;m.innerHTML=`<div class="alarm">${portrait(a.by)}<h2>${msg}</h2><button class="btn main">${t('defendT',{r:gn(a.to)})}</button></div>`;say(msg);await new Promise(r=>{const b=$('.modal .btn');b.focus();b.onclick=r});m.hidden=true;hush();
    const x=W.terms(w,a.to,a.from,true),p=pick(TERRAIN[REGIONS[a.to].ter].th,x.rate),res=await puzzleBattle({p,title:t('defendT',{r:gn(a.to)}),foe:a.by,time:x.time,...kit(w)});spend(w,res);score(res,p);const e=W.resolveDefence(w,a,res.win);log(w,...e);save();if(w.over)break;war();say(news(w,e[0]));await wait(900)}
  busy=false;sel=null;if(w.over)return ending(true);const e=W.nextTurn(w,S.set.events);if(e)log(w,['ev.'+e]);save();war();if(e){toast(t('ev.'+e),'gold');say(t('ev.'+e))}else if(ev.length)toast(news(w,ev[ev.length-1]))}

function ending(fresh){const w=S.war,win=w.over==='win';if(fresh){W.snap(w);save();play(win?'win':'lose');if(win){medal('war');if(w.level>1)medal('hard');gain(150+w.level*75)}say(t(win?'victory':'defeat'))}
  page(t(win?'victory':'defeat'),`<div class="ending">${portrait(w.me)}<p>${t('warstats',{t:w.turn,w:w.won,l:w.lost})}</p><div class="sea">${mapSvg(w,{own:w.hist[w.hist.length-1]})}</div><p class="tl"></p><div class="acts">${btn(t('replay'),'replay','main')}${btn(t('again'),'setup')}${btn(t('home'),'home','quiet')}</div></div>`,
  {setup,replay:async()=>{if(replaying)return;replaying=true;try{const me=view;for(let n=0;n<w.hist.length;n++){const s=$('.ending .sea');if(!s||view!==me)return;s.innerHTML=mapSvg(w,{own:w.hist[n]});$('.tl').textContent=t('turn',{n:n+1});play('move');await wait(650)}}finally{replaying=false}}},'endp')}

/* Story campaign */
function story(){page(t('story'),`<ol class="chapters">${CHAPTERS.map((c,i)=>`<li><button data-a="ch:${i}" ${i>S.story?'disabled':''} style="--k:${RULERS[c.r].c}">${portrait(c.r)}<span><small>${t('chapter',{n:i+1})}${i<S.story?' · '+t('done'):i>S.story?' · '+t('locked'):''}</small><b>${tr(c.n)}</b><small>${tr(c.idea)}</small></span></button></li>`).join('')}</ol>`,{ch:i=>chapter(+i)},'story')}
function chapter(i){const c=CHAPTERS[i],R=RULERS[c.r];say(tr(c.s));
  page(t('chapter',{n:i+1}),`<div class="chapter" style="--k:${R.c}">${portrait(c.r)}<div><h2>${tr(c.n)}</h2><p class="lead">${tr(c.s)}</p><h3>${t('lesson')}: ${tr(c.idea)}</h3><p>${tr(c.l)}</p>${btn(t('begin'),'go','main big')}</div></div>`,{story,go:async()=>{busy=true;const used=new Set();
    for(let n=0;n<4;n++){const ttl=tr(c.n)+' · '+t('step',{n:n+1,m:4});for(;;){let r,p;if(n<3){p=pick(c.th,c.rate+n*120);r=await puzzleBattle({p,title:ttl,foe:c.r,time:110,hints:1})}else r=await fortBattle({ruler:c.r,level:Math.min(3,Math.floor(i/3)),army:{n:1,b:+(i>2),q:+(i>5)},title:ttl});score(r,p);if(r.win)break;
      const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="alarm">${portrait(c.r)}<h2>${t('chFail')}</h2><button class="btn main">${t('retry')}</button><button class="btn quiet">${t('back')}</button></div>`;app.append(m);const again=await new Promise(k=>{const[a,b]=m.querySelectorAll('.btn');a.onclick=()=>k(1);b.onclick=()=>k(0)});m.remove();if(!again){busy=false;return story()}}}
    busy=false;if(i>=S.story){S.story=i+1;gain(60);if(S.story>=5)medal('story');if(S.story>=10)medal('legend')}save();toast(t('chDone'),'gold');story()}},'chapterp','story')}

/* Daily challenge */
const day=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const rng=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return(h>>>0)/4294967296}};
function route(d){const r=rng(d);let p;do{p=[IDS[r()*25|0]];while(p.length<5){const n=REGIONS[p[p.length-1]].adj.filter(a=>!p.includes(a));if(!n.length)break;p.push(n[r()*n.length|0])}}while(p.length<5);const me=Object.keys(RULERS)[r()*13|0];return{p,me,pz:p.map((i,n)=>pick(TERRAIN[REGIONS[i].ter].th,850+n*200,r,false))}}
function daily(){const d=day(),q=route(d),got=S.daily[d],keys=Object.keys(S.daily).sort(),w={me:q.me,L:Object.fromEntries(IDS.map(i=>[i,{o:null,tr:0,b:{}}]))},own=IDS.map(i=>q.p.slice(0,got?got.n:0).includes(i)?q.me:'');
  let st=0;for(let k=new Date();S.daily[day(k)]||(k.toDateString()===new Date().toDateString()&&!got);k.setDate(k.getDate()-1))if(S.daily[day(k)])st++;
  const pts=q.p.map(i=>REGIONS[i].c);page(t('daily'),`<div class="daily"><div class="sea">${mapSvg(w,{own}).replace('</svg>',`<path class="way" d="M${pts.map(p=>p.join(' ')).join('L')}"/>${pts.map((p,n)=>`<g transform="translate(${p[0]} ${p[1]+16})"><circle r="11" fill="#34102f" stroke="#ffb41f" stroke-width="2"/><text y="4.500" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">${n+1}</text></g>`).join('')}</svg>`)}</div>
  <div><p class="lead">${t('dailyd')}</p><ol class="stops">${q.p.map((i,n)=>`<li class="${got&&n<got.n?'on':''}"><b>${gn(i)}</b><span>${TERRAIN[REGIONS[i].ter].w[L()]}</span></li>`).join('')}</ol>
  ${got?`<h2>${t('score',{n:got.s})}</h2><p>${t('dailyDone')}</p><div class="acts">${btn(t('copy'),'copy')}${ONLINE?btn(t('board2'),'lb'):''}</div>`:btn(t('march'),'go','main big')}<p>${t('streak',{n:st})} · ${t('best',{n:Math.max(0,...keys.map(k=>S.daily[k].s))})}</p>${keys.length?`<h3>${t('last7')}</h3><ul class="bars">${keys.slice(-7).map(k=>`<li><span>${k.slice(5)}</span><i style="width:${Math.max(3,S.daily[k].s/22)}%"></i><b>${S.daily[k].s}</b></li>`).join('')}</ul>`:''}</div></div>`,
  {lb:()=>O.board(),copy:async()=>{try{await navigator.clipboard.writeText(`${t('title')} ${d}: ${t('score',{n:got.s})} (${got.n}/5)`);toast(t('copied'))}catch(e){toast(`${d}: ${got.s} (${got.n}/5)`)}},
   go:async()=>{busy=true;let s=0,n=0;const left=[],on=await O.dailyStart(d);S.daily[d]={s:0,n:0};save();for(const p of q.pz){const r=await puzzleBattle({p,title:gn(q.p[n])+' · '+t('step',{n:n+1,m:5}),foe:HOME[q.p[n]]||null,time:90});score(r,p);if(!r.win)break;n++;left.push(S.set.timer==='normal'?Math.round(r.left*10)/10:0);s+=n*100+Math.round(r.left*2);S.daily[d]={s,n};save()}busy=false;if(st+1>=3)medal('daily');gain(s/25);daily();O.dailyEnd(on,left)}},'dailyp')}

/* How to play */
const HELP=[
 {n:['Conquer the map','मानचित्र जीतें'],d:['Tap one of your regions. Neighbours you can attack start to glow. Tap one and press Attack. You win the war when every rival’s capital falls.','अपना प्रदेश चुनें। जिन पड़ोसियों पर हमला हो सकता है वे चमकेंगे। एक चुनें और हमला दबाएँ। सभी विरोधियों की राजधानी गिरने पर आप जीतते हैं।'],a:()=>{const w=W.newWar({me:'shivaji',level:0,rivals:2,fog:false});return`<div class="sea">${mapSvg(w,{targets:REGIONS.sahyadri.adj}).replace(/id="[^"]*"/g,m=>m.includes('minep')||m.includes('fogp')?m:'')}</div>`}},
 {n:['Every battle is chess','हर युद्ध शतरंज है'],d:['An attack is a chess puzzle against the clock. There is only one winning move. More troops than the enemy gives you more time.','हमला घड़ी के साथ एक शतरंज पहेली है। जीत की चाल एक ही होती है। दुश्मन से ज़्यादा सैनिक हों तो ज़्यादा समय मिलता है।'],a:()=>`<div class="big4">${pc('wk')}${pc('bq')}${pc('wn')}${pc('br')}</div>`},
 {n:['The land picks the puzzle','ज़मीन तय करती है पहेली'],d:['Forests bring forks, mountains bring endgames, deserts bring pins, plains bring checkmates and coasts bring loose pieces.','जंगल में फ़ोर्क, पहाड़ों में अंत का खेल, रेगिस्तान में पिन, मैदानों में मात और तटों पर असुरक्षित मोहरे।'],a:()=>`<ul class="lands">${Object.values(TERRAIN).map(x=>`<li><b>${tr(x.n)}</b><span>${x.w[L()]}</span></li>`).join('')}</ul>`},
 {n:['Rulers defend their forts','शासक अपने दुर्ग बचाते हैं'],d:['In a ruler’s own fort you play a short game. Checkmate them, or be 2 points ahead after 30 moves. Knights, bishops and a queen you recruited join your side.','शासक के दुर्ग में छोटी बाज़ी खेलनी होती है। मात दें, या 30 चालों के बाद 2 अंक आगे रहें। भर्ती किए घोड़े, ऊँट और वज़ीर आपके साथ लड़ते हैं।'],a:()=>`<div class="row3">${portrait('rajaraja')}${portrait('rudrama')}${portrait('pratap')}</div>`},
 {n:['Spend your gold well','सोना समझदारी से ख़र्च करें'],d:['Regions pay gold every turn. Recruit troops, build walls, markets, schools and ports, or buy army pieces. Each piece helps once a turn.','प्रदेश हर बारी सोना देते हैं। सैनिक भर्ती करें, दीवार, बाज़ार, गुरुकुल और बंदरगाह बनाएँ, या सेना के मोहरे लें। हर मोहरा एक बारी में एक बार मदद करता है।'],a:()=>`<ul class="lands">${[...Object.values(BUILD),...Object.values(PIECES)].map(x=>`<li><b>${tr(x.n)}</b><span>${tr(x.d)}</span></li>`).join('')}</ul>`},
 {n:['Friends and spies','मित्र और जासूस'],d:['Offer an alliance to a rival for 5 turns of peace. Attacking an ally breaks your word for good. Send spies to see through the fog.','विरोधी को 5 बारी की संधि का प्रस्ताव दें। मित्र पर हमला करने से आपका वचन हमेशा के लिए टूटता है। कोहरे के पार देखने के लिए जासूस भेजें।'],a:()=>`<div class="row3">${portrait('lakshmana')}${portrait('chakradhwaj')}</div>`}];
let hp=0;function help(){S.seenHelp=true;save();const h=HELP[hp];page(t('tutorial'),`<div class="help"><div class="art">${h.a()}</div><div><h2>${tr(h.n)}</h2><p class="lead">${tr(h.d)}</p><div class="dots">${HELP.map((_,i)=>`<i class="${i<=hp?'on':''}"></i>`).join('')}</div><div class="acts">${hp?btn(t('back'),'pv'):''}${hp<HELP.length-1?btn(t('next'),'nx','main'):btn(t('play'),'setup','main')}${btn(t('practice'),'try','quiet')}</div></div></div>`,
  {home:()=>{hp=0;home()},pv:()=>{hp--;help()},nx:()=>{hp++;help()},setup:()=>{hp=0;setup()},r(){},try:async()=>{busy=true;await puzzleBattle({p:pick(['mate1','hanging'],750),title:t('practice'),hints:3,train:true});busy=false;help()}},'helpp')}

/* Settings */
function settings(){const s=S.set,w=S.war&&!S.war.over?S.war:null,seg=(k,o)=>`<div class="seg">${o.map(([v,l])=>`<button data-a="set:${k}:${v}" aria-pressed="${String(s[k])===String(v)}">${l}</button>`).join('')}</div>`,row=(k,c)=>`<div class="row"><span>${t(k)}</span>${c}</div>`,oo=[['true',t('on')],['false',t('off')]],rng=k=>`<input type="range" id="${k}" min="0" max="1" step="0.05" value="${s[k]}" aria-label="${t(k)}">`;
  page(t('settings'),`<div class="sets"><section><h2>${t('anytime')}</h2>${row('lang',seg('lang',[['en','English'],['hi','हिन्दी']]))}${row('music',rng('music'))}${row('sfx',rng('sfx'))}${row('voice',seg('voice',oo))}${L()&&!hasHindi()?`<p class="dim">${t('nodata')}</p>`:''}${row('subs',seg('subs',oo))}${row('subsize',seg('subsize',[['small',t('small')],['large',t('large')]]))}${row('timer',seg('timer',[['normal',t('tNormal')],['relax',t('tRelax')],['off',t('tOff')]]))}${row('board',seg('board',[[0,t('b0')],[1,t('b1')],[2,t('b2')]]))}${row('coords',seg('coords',oo))}${row('events',seg('events',oo))}${row('motion',seg('motion',oo))}</section>
  <section><h2>${t('fixed')}</h2>${w?`<p>${t('fixedNow')}</p>${row('chooseK',`<b>${rn(w.me)}</b>`)}${row('chooseL',`<b>${tr(LEVELS[w.level].n)}</b>`)}${row('rivals',`<b>${w.rivals.length}</b>`)}${row('fog',`<b>${t(w.fog?'on':'off')}</b>`)}`:`<p>${t('fixedNo')}</p>`}<div class="acts">${btn(t('again'),'setup')}${ONLINE?btn(t('account'),'account'):''}${btn(t('reset'),'reset','quiet')}</div></section></div>`,
  {setup,account:()=>O.account(),set:(k,v)=>{s[k]=v==='true'?true:v==='false'?false:k==='board'?+v:v;save();if(!s.voice)hush();const y=$('.page').scrollTop;settings();$('.page').scrollTop=y;if(k==='subs'||k==='subsize'||k==='voice'||k==='lang')say(t('tag'))},reset:b=>{if(b.dataset.sure){wipe();home()}else{b.dataset.sure=1;b.textContent=t('resetSure')}}},'settings');
  for(const k of['music','sfx'])$('#'+k).oninput=e=>{s[k]=+e.target.value;vol();save();if(k==='sfx')play('move')}}

function records(){const r=title(S.xp),n=TITLES[TITLES.indexOf(r)+1];page(t('records'),`<div class="recs"><section class="rank"><h2>${tn(r)}</h2><p>${t('xp',{n:S.xp})}</p><div class="prog"><i style="width:${n?(S.xp-r[0])/(n[0]-r[0])*100:100}%"></i></div><p>${n?t('toNext',{n:n[0]-S.xp,t:tn(n)}):''}</p><p>${t('stats',{w:S.won,l:S.lost})}</p></section><section><h2>${t('medals')}</h2><ul class="medals">${Object.entries(MEDALS).map(([k,m])=>`<li class="${S.medals[k]?'on':''}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M12 2h16l-4 14h-8z" fill="#e2483a"/><circle cx="20" cy="25" r="12" fill="#ffb41f"/><path d="M20 17l2.400 5 5.400.700-4 3.800 1 5.500-4.800-2.700-4.800 2.700 1-5.500-4-3.800 5.400-.700z" fill="#7a3a06"/></svg><div><b>${tr(m[0])}</b><small>${tr(m[1])}</small></div></li>`).join('')}</ul></section></div>`,{},'recp')}

function about(){const a=[['War on the map of India against 2 or 3 AI kingdoms','भारत के मानचित्र पर 2 या 3 AI राज्यों से युद्ध'],['Four difficulty levels, 13 rulers with their own powers and chess styles','चार स्तर, 13 शासक, सबकी अपनी विशेषता और शैली'],['Puzzle battles, fort games, army pieces, buildings, sea routes, spies, alliances and events','पहेली युद्ध, किले की बाज़ी, सेना के मोहरे, निर्माण, समुद्री रास्ते, जासूस, संधि और घटनाएँ'],['10-chapter story, daily challenge, ranks, medals and map replay','10 अध्यायों की कहानी, दैनिक चुनौती, पदवी, पदक और मानचित्र रीप्ले'],...(ONLINE?[['Live battles with a friend by link, and live games to watch','लिंक से मित्र के साथ लाइव युद्ध, और देखने के लिए लाइव बाज़ियाँ'],['One shared map where all players fight for 13 kingdoms','एक साझा मानचित्र, जहाँ सब खिलाड़ी 13 राज्यों के लिए लड़ते हैं'],['A leaderboard with monthly seasons and a CSV file, and fair play checks','मासिक सीज़न और CSV फ़ाइल वाला लीडरबोर्ड, और निष्पक्ष खेल की जाँच'],['A secret code to get your progress back on any device','किसी भी डिवाइस पर प्रगति वापस पाने के लिए गुप्त कोड']]:[]),['A puzzle maker that shares puzzles as links','पहेली बनाने का साधन, जो पहेली को लिंक से भेजता है']];
  const ul=x=>`<ul>${x.map(q=>`<li>${tr(q)}</li>`).join('')}</ul>`;
  page(t('about'),`<div class="sets"><section><h2>${t('aboutT')}</h2>${ul(a)}</section><section><h2>${t('credits')}</h2><p>Malhar Shah</p><p class="dim">Map outlines: Victor Cazanave, svg-maps, CC BY 4.0. Chess pieces: Cburnett and Rfc1394, CC BY-SA 3.0. chess.js (BSD 2-Clause), js-chess-engine (MIT), Stockfish (GPL v3). ${puzzles().length} puzzles, checked with Stockfish.</p></section></div>`,{},'aboutp')}

window.__g={S,war,home,W};
fetch('lib/pieces.svg').then(r=>r.text()).then(x=>document.getElementById('sprite').innerHTML=x);
const splash=()=>{show('intro splash',`${scene()}<main class="splash"><h1>${t('title')}</h1><p>${t('tag')}</p><div class="langs" role="group"><button data-a="lang:en" aria-pressed="${!L()}">English</button><button data-a="lang:hi" aria-pressed="${!!L()}">हिन्दी</button></div>${btn(t('watch'),'intro','main big')}${btn(t('skip'),'skip','quiet')}</main>`,{intro,skip:()=>{S.seenIntro=true;save();home()},lang:l=>{S.set.lang=l;save();splash()}})};
const U={app,$,btn,show,page,toast,home,mapSvg,medal,gain,setBusy:v=>{busy=v},isView:n=>view===n};O.init(U);M.init(U);
// Links open a live battle or a shared puzzle straight away.
function openLink(){const[k,v]=location.hash.slice(1).split('=');if(ONLINE&&k==='game'&&v){home();O.openGame(v);return true}if(k==='puzzle'&&v){M.shared(v);return true}return false}
addEventListener('hashchange',()=>{if(location.hash.length>1&&!busy){O.leaveGame();openLink()}});
loadPuzzles().then(async()=>{if(openLink()){sync();return}S.seenIntro?home():splash();if(await sync()&&view==='home')home()}).catch(()=>{app.textContent='The puzzles could not be loaded. Please reload the page.'});
