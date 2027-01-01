// Music and sounds are made in the browser, no audio files. Also narration and subtitles.
import {S} from './store.js';import {L} from './i18n.js';
let C,M,F,timer,beat=0;
export function wake(){if(C){if(C.state==='suspended')C.resume();return}
  try{C=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  M=C.createGain();F=C.createGain();M.connect(C.destination);F.connect(C.destination);vol();loop()}
export const vol=()=>{if(C){M.gain.value=S.set.music*.5;F.gain.value=S.set.sfx}};
function tone(f,t,d,g,type='sine',to=F,slide){const o=C.createOscillator(),a=C.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.012);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(to);o.start(t);o.stop(t+d+.05)}
function noise(t,d,g,f,to=F){const n=C.createBufferSource(),b=C.createBuffer(1,C.sampleRate*d,C.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length)**2;const q=C.createBiquadFilter(),a=C.createGain();q.type='bandpass';q.frequency.value=f;a.gain.value=g;n.buffer=b;n.connect(q).connect(a).connect(to);n.start(t)}
// Raga-like tune over a drone with a hand-drum pattern
const sa=146.83,sc=[1,16/15,5/4,4/3,3/2,8/5,15/8,2].map(r=>r*sa*2),tune=[0,-1,2,3,4,-1,3,2,1,-1,2,1,0,-1,-1,-1,4,-1,5,4,3,-1,4,5,7,-1,6,5,4,-1,-1,-1],drum='D.tkD.k.DDtkt.k.';
function loop(){let nx=C.currentTime+.1;timer=setInterval(()=>{if(C.state!=='running'||document.hidden){nx=C.currentTime+.1;return}while(nx<C.currentTime+.4){if(S.set.music>0){const i=beat%32,d=drum[beat%16],bar=Math.floor(beat/32)%3;
  if(beat%8===0){tone(sa/2,nx,3.4,.16,'sawtooth',lp());tone(sa*.75,nx+.25,3,.07,'triangle',M)}
  if(d==='D'){tone(95,nx,.35,.5,'sine',M,62)}else if(d==='t')noise(nx,.06,.5,1900,M);else if(d==='k')tone(310,nx,.09,.16,'triangle',M);
  if(bar<2&&tune[i]>=0){const f=sc[tune[i]];tone(f,nx,.9,.11,'triangle',M);tone(f*2,nx,.4,.03,'sine',M)}}
  beat++;nx+=.24}},120)}
let L1;const lp=()=>{if(!L1){L1=C.createBiquadFilter();L1.type='lowpass';L1.frequency.value=420;L1.connect(M)}return L1};
const fx={move(t){noise(t,.05,.9,900);tone(190,t,.08,.25,'triangle')},take(t){noise(t,.09,1.2,600);tone(120,t,.14,.4,'triangle')},tap(t){tone(520,t,.05,.08,'triangle')},check(t){tone(660,t,.14,.16,'square');tone(880,t+.09,.18,.12,'square')},bad(t){tone(196,t,.3,.25,'sawtooth',F,98)},
 coin(t){tone(1320,t,.12,.12);tone(1760,t+.07,.2,.12)},win(t){[1,1.25,1.5,2].forEach((r,i)=>{tone(294*r,t+i*.12,.5,.2,'triangle')});noise(t+.48,.5,.35,5200)},lose(t){[1,.84,.75,.5].forEach((r,i)=>tone(262*r,t+i*.2,.5,.2,'triangle'))},
 horn(t){tone(147,t,.7,.22,'sawtooth',F,220);tone(220,t+.55,1,.22,'sawtooth')},tick(t){tone(980,t,.04,.1,'square')},build(t){noise(t,.05,1,1400);noise(t+.16,.05,1,1400);noise(t+.32,.06,1,1100)}};
export const play=n=>{if(C&&S.set.sfx>0&&C.state==='running')try{fx[n](C.currentTime+.01)}catch(e){}};

const syn=window.speechSynthesis;let bar,hide,now=0;
export const hasHindi=()=>!!syn&&syn.getVoices().some(v=>v.lang.startsWith('hi'));
export const hush=()=>{now++;try{syn&&syn.cancel()}catch(e){}clearTimeout(hide);if(bar)bar.hidden=true};
/* Say a line: narration if switched on, and a subtitle. Resolves when the line is over. */
export function say(text,who='',hold=0){return new Promise(done=>{
  bar=bar||document.getElementById('subs');hush();
  if(S.set.subs){bar.className=S.set.subsize;bar.replaceChildren();if(who){const b=document.createElement('b');b.textContent=who;bar.append(b,' ')}bar.append(text);bar.hidden=false}
  const me=now;let over=false;const ms=hold||Math.max(2600,1100+text.length*62),end=()=>{if(over)return;over=true;if(me===now)hide=setTimeout(()=>{bar.hidden=true},500);done()};
  const v=syn&&S.set.voice?syn.getVoices().filter(v=>v.lang.startsWith(L()?'hi':'en')).sort((a,b)=>/IN/.test(b.lang)-/IN/.test(a.lang))[0]:null;
  if(v){try{const u=new SpeechSynthesisUtterance(text);u.voice=v;u.lang=v.lang;u.rate=.95;u.onend=()=>setTimeout(end,350);syn.speak(u);setTimeout(end,ms+6000);return}catch(e){}}
  setTimeout(end,ms)})}
