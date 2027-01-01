import * as W from '../js/war.js';import {RULERS,REGIONS,HOME,IDS} from '../js/data.js';
const ks=Object.keys(RULERS),R=Math.random;
for(const[lv,pz,bs,rv]of[[0,.85,.75,2],[1,.75,.6,2],[2,.7,.5,3],[3,.7,.45,3]]){let win=0,T=[],un=0,raids=0,tn=0,B=0;const N=150;
 for(let g=0;g<N;g++){const w=W.newWar({me:ks[g%13],level:lv,rivals:rv,fog:true});
  while(!w.over&&w.turn<80){const G=w.K[w.me];
   const own=()=>W.mine(w),border=()=>own().filter(i=>REGIONS[i].adj.some(a=>w.L[a].o!==w.me));
   while(G.gold>=20){const b=border().sort((a,b)=>w.L[b].tr-w.L[a].tr)[0];if(!b)break;w.L[G.gold%40<20?b:W.home(w.me)].tr+=5;G.gold-=20}
   let guard=0;while(w.marches>0&&!w.over&&guard++<5){const c=[];for(const to of IDS)if(w.L[to].o!==w.me){const r=W.routes(w,to)[0];if(r&&w.L[r.from].tr>=W.need(w,to)&&w.L[r.from].tr>=w.L[to].tr)c.push([r,to,(w.L[r.from].tr-w.L[to].tr)+(w.L[to].o&&HOME[to]===w.L[to].o?25:0)+(w.L[to].o?5:0)])}
    if(!c.length)break;c.sort((a,b)=>b[2]-a[2]);const[r,to]=c[0];B++;W.resolveAttack(w,r,to,R()<(W.isBoss(w,to)?bs:pz))}
   if(w.over)break;const m=W.rivalsMove(w);for(const a of m.raids){if(w.L[a.to].o!==w.me||w.L[a.from].o!==a.by||w.over)continue;raids++;B++;W.resolveDefence(w,a,R()<pz)}
   tn++;if(!w.over)W.nextTurn(w,true);for(const i of IDS)if(!(w.L[i].tr>=1)||!Number.isInteger(w.L[i].tr))throw Error('bad troops '+i+w.L[i].tr)}
  if(w.over==='win'){win++;T.push(w.turn)}if(!w.over)un++}
 T.sort((a,b)=>a-b);console.log('level',lv,'wins',win/N,'unfinished',un/N,'median turns',T[T.length>>1],'raids/turn',(raids/tn).toFixed(2),'battles/war',(B/N).toFixed(0))}
