// Progress and settings, kept in this browser.
const KEY='chess-kingdoms-1';
const base={set:{lang:'en',music:.35,sfx:.7,voice:true,subs:true,subsize:'small',timer:'normal',board:0,motion:true,coords:true,events:true},
  xp:0,won:0,lost:0,run:0,forks:0,medals:{},story:0,daily:{},recent:[],seenIntro:false,seenHelp:false,war:null};
let d={};try{d=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
export const S={...base,...d,set:{...base.set,...(d.set||{})}};
export const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
export const wipe=()=>{const s=S.set;for(const k in S)delete S[k];Object.assign(S,structuredClone(base),{set:s,seenIntro:true});save()};
