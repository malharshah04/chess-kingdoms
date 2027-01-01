// Progress and settings, kept in this browser.
const KEY='chess-kingdoms-1';
const base={set:{lang:'en',music:.35,sfx:.7,voice:true,subs:true,subsize:'small',timer:'normal',board:0,motion:true,coords:true,events:true},
  xp:0,won:0,lost:0,run:0,forks:0,medals:{},story:0,daily:{},recent:[],seenIntro:false,seenHelp:false,war:null,made:[],face:'',code:'',name:'',synced:0,dirty:false};
let d={};try{d=JSON.parse(localStorage.getItem(KEY)||'{}')||{};if(typeof d!=='object'||Array.isArray(d))d={}}catch(e){}
export const S={...base,...d,set:{...base.set,...(d.set||{})}};
// Drop a saved war that is damaged or from another version
if(!Array.isArray(S.made))S.made=[];
if(S.war&&!(S.war.v===1&&S.war.L&&S.war.K&&S.war.K[S.war.me]&&Array.isArray(S.war.hist)))S.war=null;
const subs=[];export const onSave=f=>subs.push(f);
export const save=quiet=>{if(!quiet)for(const f of subs)f();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
export const wipe=()=>{const{set,code,name,synced}=S;for(const k in S)delete S[k];Object.assign(S,structuredClone(base),{set,code,name,synced,seenIntro:true});save()};
