// A chess board you can click or drag on.
import {Chess} from '../lib/chess.js';import {S} from './store.js';import {t} from './i18n.js';import {pc} from './art.js';import {play} from './audio.js';
const N={p:['pawn','प्यादा'],n:['knight','घोड़ा'],b:['bishop','ऊँट'],r:['rook','हाथी'],q:['queen','वज़ीर'],k:['king','राजा']};
export const pieceName=p=>N[p][S.set.lang==='hi'?1:0];
export class Board{
  constructor(el,{fen,side='w',onMove}){this.el=el;this.g=new Chess(fen);this.side=side;this.onMove=onMove;this.on=false;this.sel=null;el.className='board b'+S.set.board;
    el.innerHTML='<div class="sq"></div><div class="men"></div><div class="promo" hidden></div>';this.sq=el.children[0];this.men=el.children[1];this.pr=el.children[2];
    const F='abcdefgh';for(let r=0;r<8;r++)for(let c=0;c<8;c++){const f=side==='w'?c:7-c,k=side==='w'?8-r:r+1,b=document.createElement('button');b.dataset.s=F[f]+k;b.className=(f+k)%2?'dk':'lt';
      if(S.set.coords){if(c===0)b.innerHTML+=`<i class="rk">${k}</i>`;if(r===7)b.innerHTML+=`<i class="fl">${F[f]}</i>`}this.sq.append(b)}
    this.sq.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!this.dragged)this.tap(b.dataset.s);this.dragged=false});
    this.sq.addEventListener('pointerdown',e=>this.down(e));this.draw()}
  xy(s){let c=s.charCodeAt(0)-97,r=8-+s[1];if(this.side==='b'){c=7-c;r=7-r}return[c,r]}
  at(s){return this.sq.querySelector(`[data-s=${s}]`)}
  draw(){const keep=new Map([...this.men.children].map(m=>[m.dataset.k,m])),used=new Set(),pos=this.g.board().flat().filter(Boolean);
    // reuse piece elements so moves slide
    const old=[...keep.values()];const need=[];
    for(const p of pos){const k=p.color+p.type,hit=old.find(m=>!used.has(m)&&m.dataset.p===k&&m.dataset.s===p.square);if(hit)used.add(hit);else need.push(p)}
    for(const p of need){const k=p.color+p.type;let m=old.find(m=>!used.has(m)&&m.dataset.p===k);if(!m){m=document.createElement('div');m.dataset.p=k;m.dataset.k=Math.random();m.innerHTML=pc(k);this.men.append(m)}used.add(m);m.dataset.s=p.square;const[c,r]=this.xy(p.square);m.style.transform=`translate(${c*100}%,${r*100}%)`}
    for(const m of old)if(!used.has(m))m.remove();
    for(const b of this.sq.children){const p=this.g.get(b.dataset.s);b.setAttribute('aria-label',b.dataset.s+(p?' '+(p.color==='w'?'white ':'black ')+N[p.type][0]:''));b.classList.remove('sel','to','cap','chk')}
    if(this.g.isCheck()){const k=this.g.findPiece({type:'k',color:this.g.turn()})[0];k&&this.at(k).classList.add('chk')}}
  mark(...s){for(const b of this.sq.children)b.classList.toggle('last',s.includes(b.dataset.s))}
  hint(s){this.sq.querySelectorAll('.hint').forEach(b=>b.classList.remove('hint'));if(s)this.at(s).classList.add('hint')}
  pick(s){this.sel=s;this.draw();if(!s)return;this.at(s).classList.add('sel');for(const m of this.g.moves({square:s,verbose:true}))this.at(m.to).classList.add(m.captured?'cap':'to')}
  tap(s){if(!this.on)return;const p=this.g.get(s);if(this.sel&&this.sel!==s&&this.g.moves({square:this.sel,verbose:true}).some(m=>m.to===s))return this.go(this.sel,s);this.pick(p&&p.color===this.g.turn()&&this.sel!==s?s:null)}
  down(e){if(!this.on)return;const b=e.target.closest('button');if(!b)return;const s=b.dataset.s,p=this.g.get(s);if(!p||p.color!==this.g.turn())return;
    const m=[...this.men.children].find(x=>x.dataset.s===s),box=this.el.getBoundingClientRect(),x0=e.clientX,y0=e.clientY;let moved=false;
    const mv=e=>{if(!moved&&Math.hypot(e.clientX-x0,e.clientY-y0)<6)return;if(!moved){moved=true;this.pick(s);m.classList.add('drag')}const q=box.width/8;m.style.transform=`translate(${e.clientX-box.left-q/2}px,${e.clientY-box.top-q/2}px)`};
    const up=e=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(!moved)return;m.classList.remove('drag');this.dragged=true;setTimeout(()=>this.dragged=false,50);const[c,r]=this.xy(s);m.style.transform=`translate(${c*100}%,${r*100}%)`;
      const q=box.width/8;let C=Math.floor((e.clientX-box.left)/q),R=Math.floor((e.clientY-box.top)/q);if(C<0||C>7||R<0||R>7)return this.pick(null);if(this.side==='b'){C=7-C;R=7-R}const to='abcdefgh'[C]+(8-R);
      if(this.g.moves({square:s,verbose:true}).some(m=>m.to===to))this.go(s,to);else this.pick(null)};
    addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)}
  async go(from,to){const pm=this.g.moves({square:from,verbose:true}).some(m=>m.to===to&&m.promotion);let pr;if(pm){this.on=false;pr=await this.ask();this.on=true}this.sel=null;this.onMove({from,to,promotion:pr})}
  ask(){return new Promise(r=>{this.pr.hidden=false;this.pr.innerHTML=`<p>${t('promo')}</p>`;for(const p of'qrbn'){const b=document.createElement('button');b.innerHTML=pc(this.g.turn()+p);b.setAttribute('aria-label',pieceName(p));b.onclick=()=>{this.pr.hidden=true;r(p)};this.pr.append(b)}})}
  move(m){let r;try{r=this.g.move(m)}catch(e){return null}this.sel=null;this.draw();this.mark(r.from,r.to);this.hint();play(this.g.isCheck()?'check':r.captured?'take':'move');return r}
  undo(){this.g.undo();this.draw();this.mark()}
  load(f){this.g.load(f);this.sel=null;this.draw();this.mark();this.hint()}
}
