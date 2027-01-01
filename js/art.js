// Drawings: ruler portraits, forts, terrain marks, the title scene and the opening story.
import {RULERS,REGIONS,IDS} from './data.js';
import {LAND} from './map-data.js';
const shade=(h,k)=>{const n=parseInt(h.slice(1),16);return'#'+[n>>16,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k))).toString(16).padStart(2,'0')).join('')};
export {shade};
export const pc=(p,c='')=>`<svg class="pc ${c}" viewBox="0 0 40 40" aria-hidden="true"><use href="#p-${p}"/></svg>`;

export function portrait(id){
  const R=RULERS[id],k=R.look,s=k.s,sd=shade(s,-.18),hc=k.hc,hd=shade(hc,-.25),r=k.r,gold='#f2b632',hair='#1d1216';
  const head={
    turban:`<path d="M27 42C22 20 40 9 54 11c20 1 27 16 20 32-14-9-32-10-47-1z" fill="${hc}"/><path d="M28 38c12-14 30-19 44-12M31 26c11-10 25-12 37-7" stroke="${hd}" stroke-width="3" fill="none"/><path d="M70 20c10-3 16 6 12 20-3-6-8-9-13-10z" fill="${hd}"/><circle cx="49" cy="25" r="4.5" fill="${gold}"/><path d="M49 21c-3-7 1-14 5-17 1 7 0 12-5 17z" fill="#fff3dc"/>`,
    helmet:`<path d="M27 42c-2-20 9-31 23-31s25 11 23 31c-14-7-32-7-46 0z" fill="${hc}"/><path d="M50 11c10 0 21 9 23 31-5-3-10-4-15-5 1-12-2-20-8-26z" fill="${hd}"/><path d="M48 2h4v11h-4z" fill="${gold}"/><path d="M27 42c14-7 32-7 46 0v5c-14-7-32-7-46 0z" fill="${gold}"/><path d="M27 44l-3 20 7-4zM73 44l3 20-7-4z" fill="${hd}"/>`,
    jiretop:`<path d="M25 41c0-19 12-29 27-28 16 1 24 12 23 26-16-7-34-7-50 2z" fill="${hc}"/><path d="M25 41c16-9 34-9 50-2l-1 6c-16-6-32-6-48 1z" fill="#fff3dc"/><path d="M36 17c-2-6 1-11 5-13 2 6 1 10-2 13z" fill="#fff3dc"/><path d="M30 31c14-9 30-11 43-5" stroke="${gold}" stroke-width="2.5" stroke-dasharray="3 3" fill="none"/><path d="M76 38c3 5 3 11 1 16" stroke="#fff" stroke-width="3" stroke-dasharray="1 4" stroke-linecap="round" fill="none"/>`,
    crown:`<path d="M28 42c0-9 4-15 8-20 3-5 5-12 14-20 9 8 11 15 14 20 4 5 8 11 8 20-14-7-30-7-44 0z" fill="${hc}"/><path d="M50 2c9 8 11 15 14 20 4 5 8 11 8 20-5-2-10-4-14-4 2-14-2-26-8-36z" fill="${hd}"/><path d="M33 30c11-5 23-5 34 0" stroke="#a3174b" stroke-width="3" fill="none"/><circle cx="50" cy="20" r="4" fill="#d8273d"/><circle cx="50" cy="33" r="2.6" fill="#1b9c7c"/>`,
    kullayi:`<path d="M31 41c-2-20 1-33 13-38 13-4 24 5 25 36-12-5-27-5-38 2z" fill="${hc}"/><path d="M52 3c11 3 16 15 17 36-5-2-9-3-13-3 2-13 0-24-4-33z" fill="${hd}"/><path d="M31 41c12-7 26-7 38-2v5c-12-4-26-4-38 2z" fill="${gold}"/><path d="M36 21c10-4 20-4 30 0" stroke="${gold}" stroke-width="2" fill="none"/>`,
    mukut:`<path d="M27 43l-1-18 10 8 4-18 10 13 10-13 4 18 10-8-1 18c-14-7-32-7-46 0z" fill="${hc}"/><path d="M27 43c14-7 32-7 46 0v4c-14-7-32-7-46 0z" fill="${hd}"/><circle cx="50" cy="32" r="3.4" fill="#d8273d"/><circle cx="40" cy="15" r="2.4" fill="#fff"/><circle cx="60" cy="15" r="2.4" fill="#fff"/><circle cx="26" cy="25" r="2.2" fill="#fff"/><circle cx="74" cy="25" r="2.2" fill="#fff"/><path d="M28 30c6-15 38-15 44 0" stroke="${hair}" stroke-width="0" fill="none"/>`,
    topknot:`<path d="M28 44c-2-18 8-28 22-28s24 10 22 28c-13-8-31-8-44 0z" fill="${hair}"/><ellipse cx="50" cy="11" rx="9" ry="8" fill="${hair}"/><path d="M42 16h16v4H42z" fill="${gold}"/><path d="M28 40c14-8 30-8 44 0v5c-14-8-30-8-44 0z" fill="${hc}"/><circle cx="50" cy="35" r="3" fill="#d8273d"/>`,
    veil:`<path d="M29 46c-4-22 8-34 21-34s25 12 21 34c-4-12-12-17-21-17s-17 5-21 17z" fill="${hair}"/><path d="M26 92c-8-30-8-84 24-84s32 54 24 84c2-28 2-62-24-62S24 64 26 92z" fill="${hc}"/><path d="M29 50c-1-16 8-24 21-24s22 8 21 24" stroke="${gold}" stroke-width="2.4" fill="none"/><path d="M50 26v11" stroke="${gold}" stroke-width="2"/><circle cx="50" cy="38" r="2.6" fill="${gold}"/>`,
  }[k.h];
  const long=k.f?`<path d="M27 44c-6 18-5 34-2 44h50c3-10 4-26-2-44z" fill="${hair}"/>`:`<path d="M29 44c-2 10-1 18 2 24h38c3-6 4-14 2-24z" fill="${hair}"/>`;
  const mou=k.m===1?'M40 67c4-3 7-3 10-1 3-2 6-2 10 1-4 2-7 2-10 1-3 1-6 1-10-1z':k.m===2?'M36 66c5-4 10-4 14-1 4-3 9-3 14 1 1-2 2-3 3-5 0 6-3 9-8 9-4 0-7-1-9-2-2 1-5 2-9 2-5 0-8-3-8-9 1 2 2 3 3 5z':'M34 66c6-5 12-5 16-1 4-4 10-4 16 1 2-2 4-5 4-9 3 8-2 15-10 15-4 0-8-2-10-4-2 2-6 4-10 4-8 0-13-7-10-15 0 4 2 7 4 9z';
  return `<svg class="portrait" viewBox="0 0 100 110" aria-hidden="true"><rect width="100" height="110" fill="${R.c}"/><circle cx="50" cy="46" r="40" fill="${shade(R.c,.28)}"/>${long}
  <path d="M6 110c2-20 16-27 32-29h24c16 2 30 9 32 29z" fill="${r}"/><path d="M62 81c16 2 30 9 32 29H66c2-10 1-20-4-29z" fill="${shade(r,-.2)}"/>
  <path d="M42 70h16v12c-3 7-13 7-16 0z" fill="${sd}"/><path d="M30 42c0-10 40-10 40 0 1 18-3 38-20 40-17-2-21-22-20-40z" fill="${s}"/><path d="M58 36c8 1 12 3 12 6 1 18-3 38-20 40 10-8 12-26 8-46z" fill="${sd}" opacity=".55"/>
  <path d="M36 52c3-3 8-3 11-1M53 51c3-2 8-2 11 1" stroke="${hair}" stroke-width="${k.f?1.8:2.8}" fill="none" stroke-linecap="round"/><ellipse cx="42" cy="56" rx="4" ry="2.5" fill="#fff"/><ellipse cx="58" cy="56" rx="4" ry="2.5" fill="#fff"/><circle cx="42.4" cy="56" r="2.1" fill="${hair}"/><circle cx="57.6" cy="56" r="2.1" fill="${hair}"/>
  <path d="M50 56c0 4-3 6-2 8h4" stroke="${shade(s,-.38)}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M43 73c4 3 10 3 14 0" stroke="${k.f?'#a3203a':shade(s,-.45)}" stroke-width="${k.f?3:2}" fill="none" stroke-linecap="round"/>
  ${k.b?`<path d="M31 62c2 20 10 28 19 31 9-3 17-11 19-31-4 6-8 8-12 7-4-2-10-2-14 0-4 1-8-1-12-7z" fill="${hair}"/><path d="M44 75c4 2 8 2 12 0" stroke="${shade(s,-.3)}" stroke-width="2" fill="none"/>`:''}${k.m?`<path d="${mou}" fill="${hair}"/>`:''}
  ${k.f?`<circle cx="50" cy="48" r="2" fill="#d8273d"/>`:`<path d="M50 42v7M47.5 43v5M52.5 43v5" stroke="#e2483a" stroke-width="1.3"/>`}
  <circle cx="29" cy="65" r="3" fill="${gold}"/><circle cx="71" cy="65" r="3" fill="${gold}"/>${head}
  <path d="M34 86c8 10 24 10 32 0" stroke="${gold}" stroke-width="3" fill="none"/><path d="M30 90c10 14 30 14 40 0" stroke="#fff3dc" stroke-width="2.6" stroke-dasharray=".1 4" stroke-linecap="round" fill="none"/><circle cx="50" cy="96" r="3.6" fill="#d8273d" stroke="${gold}" stroke-width="1.4"/></svg>`;
}

// A small fort for the map. x,y is its base centre.
export const fort=(x,y,c,cap)=>{const k=cap?1.25:.85,d=shade(c,-.35);return`<g transform="translate(${x} ${y}) scale(${k})" class="fort"><ellipse cx="0" cy="1" rx="13" ry="2.6" fill="#1c0a1a" opacity=".3"/><path d="M-10 0v-9h-1v-4h2v1.6h1.6V-13h2v1.6h1.6V-13h1v5h6v-5h1v1.6h1.6V-13h2v1.6H9.500V-13h2v4h-1V0z" fill="${c}" stroke="#2a0c24" stroke-width=".9" stroke-linejoin="round"/><path d="M4 0v-8h-1v-5h1v1.600h1.600V-13h2v1.600H9.500V-13h2v4h-1V0z" fill="${d}"/><path d="M-2.400 0v-3.400a2.400 2.400 0 014.800 0V0z" fill="#2a0c24"/>${cap?`<path d="M-5-8c0-4 2-6 5-8 3 2 5 4 5 8z" fill="#ffd25e" stroke="#2a0c24" stroke-width=".9"/><path d="M0-16v-8" stroke="#2a0c24" stroke-width="1"/><path d="M0-24l9 2.600L0-18.600z" fill="${c}" stroke="#2a0c24" stroke-width=".7"/>`:''}</g>`};

const mark={
  mountain:(x,y)=>`<path d="M${x-7} ${y}l6-10 3 4 2-3 6 9z" fill="#00000030"/><path d="M${x-7} ${y}l6-10 2 3-3 7z" fill="#ffffff59"/>`,
  forest:(x,y)=>`<path d="M${x} ${y}v-3M${x+7} ${y+2}v-3" stroke="#0005" stroke-width="1.4"/><circle cx="${x}" cy="${y-5.500}" r="3.600" fill="#0b5c2b70"/><circle cx="${x+7}" cy="${y-3}" r="3" fill="#0b5c2b70"/><circle cx="${x-1}" cy="${y-6.500}" r="1.600" fill="#ffffff45"/>`,
  desert:(x,y)=>`<path d="M${x-8} ${y}c4-6 7-6 10-1 2-3 5-3 7 1" stroke="#0004" stroke-width="1.500" fill="none"/>`,
  plain:(x,y)=>`<path d="M${x-4} ${y}v-4M${x-1} ${y}v-5M${x+2} ${y}v-4M${x+5} ${y}v-3" stroke="#0003" stroke-width="1.200"/>`,
  coast:(x,y)=>`<path d="M${x} ${y}c0-5 1-7 2-9M${x+2} ${y-9}c-4-2-6 0-7 2M${x+2} ${y-9}c4-2 6 0 7 2M${x+2} ${y-9}c-1-3-3-4-5-3M${x+2} ${y-9}c1-3 3-4 5-3" stroke="#0b5c2b90" stroke-width="1.500" fill="none" stroke-linecap="round"/>`,
};
const spots={kashmir:[[125,40],[205,62],[180,30],[222,88],[140,95]],himachal:[[178,120],[232,160],[215,182]],punjab:[[140,158]],delhi:[],mewar:[[112,300],[180,262]],marwar:[[70,258],[95,270],[150,215],[118,190]],awadh:[[278,240],[322,290]],braj:[[225,195],[245,265]],magadh:[[345,262],[400,272],[352,330]],bengal:[[418,362]],kamarupa:[[580,218],[505,262],[556,212]],manipur:[[478,279],[525,342]],gujarat:[[45,372],[110,372]],gondwana:[[225,330],[278,330]],malwa:[[142,358],[192,308]],kosala:[[310,345],[275,425],[285,385]],kalinga:[[325,412],[375,376],[310,425]],vidarbha:[[195,385],[255,408],[205,420]],sahyadri:[[112,412],[112,470],[145,402]],telangana:[[210,488],[255,452]],andhra:[[245,500],[206,545]],vijayanagara:[[132,535],[165,555],[180,480]],kerala:[],chola:[[205,636]],pallava:[]};
export const terrain=()=>IDS.map(i=>spots[i].map(([x,y])=>mark[REGIONS[i].ter](x,y)).join('')).join('');
export const seaMarks=()=>[[30,470],[70,540],[40,610],[330,560],[400,500],[350,640],[460,430],[95,640],[440,600],[290,670],[520,480],[25,180],[545,620]].map(([x,y],i)=>`<path class="wave" style="animation-delay:${-i*.7}s" d="M${x} ${y}q5-6 10 0t10 0t10 0" stroke="#5cc3c4" stroke-width="1.600" fill="none" opacity=".6"/>`).join('')+
 `<g transform="translate(520 560)"><circle r="31" fill="none" stroke="#ffcf5c" stroke-width="1.500"/><path d="M0-40L6-6 0 0-6-6zM0 40L-6 6 0 0 6 6zM40 0L6 6 0 0 6-6zM-40 0L-6-6 0 0-6 6z" fill="#ffcf5c"/><path d="M0-40L6-6 0 0zM0 40L-6 6 0 0zM40 0L6 6 0 0zM-40 0L-6-6 0 0z" fill="#c8452f"/></g>`+ship(62,505,1)+ship(405,455,.9);
export const ship=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><g class="ship"><path d="M-17 0h34c-2 8-7 11-12 11H-5C-11 11-15 8-17 0z" fill="#6b2a1c"/><path d="M0 0v-24" stroke="#3b140f" stroke-width="2"/><path d="M2-23c11 3 14 12 13 20H2z" fill="#fff3dc"/><path d="M-2-20c-9 3-11 10-10 17h10z" fill="#e2483a"/></g></g>`;

const chhatri=(x,y,k,f)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="${f}"><path d="M-14 0v-16h3V0zM11 0v-16h3V0zM-2 0v-16h4V0zM-18-16h36v-4h-36zM-14-20c0-12 8-16 14-22 6 6 14 10 14 22z"/><path d="M-1-42h2v-8h-2z"/></g>`;
const wall=(x,y,w,h,f)=>{let d=`M${x} ${y+h}V${y}`,n=Math.round(w/16),s=w/n/2;for(let i=0;i<n;i++)d+=`v-9h${s}v9h${s}`;return`<path d="${d}V${y+h}z" fill="${f}"/>`};
const tower=(x,y,w,h,f,g)=>`<path d="M${x} ${y+h}l4-${h}h${w-8}l4 ${h}z" fill="${f}"/>${wall(x-5,y-8,w+10,20,f)}<path d="M${x+w*.6} ${y+12}h${w*.4-4}l4 ${h-12}H${x+w*.6}z" fill="${g}"/><path d="M${x+w/2-6} ${y+46}v-10a6 6 0 0112 0v10z" fill="#ffc44d"/>`;
export const scene=()=>`<svg class="scene" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c22f4a"/><stop offset=".55" stop-color="#f2703a"/><stop offset="1" stop-color="#ffc24a"/></linearGradient><linearGradient id="far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8455a"/><stop offset="1" stop-color="#e8703f"/></linearGradient></defs>
<rect width="1200" height="800" fill="url(#sky)"/><circle class="sun" cx="800" cy="390" r="150" fill="#ffe08a"/><circle cx="800" cy="390" r="205" fill="#ffe08a" opacity=".22"/>
<g class="birds" stroke="#5a1236" stroke-width="3" fill="none" stroke-linecap="round"><path d="M600 200q10-10 18 0q9-10 18 0M660 232q8-8 14 0q7-8 14 0M560 246q7-7 12 0q6-7 12 0"/></g>
<path d="M0 560c120-90 200-70 310-20 130-150 240-130 370 10 110-90 230-110 330-10 70-50 140-50 190-20v280H0z" fill="url(#far)"/>
<path d="M0 640c160-70 280-50 420-10 160-80 300-60 420 0 130-60 250-50 360-10v180H0z" fill="#9c2748"/>
<g>${wall(560,470,500,150,'#7a1c42')}${tower(540,410,74,220,'#7a1c42','#651437')}${tower(1020,410,74,220,'#7a1c42','#651437')}${tower(760,330,110,300,'#8a2249','#701a3d')}${chhatri(815,322,1.5,'#8a2249')}${chhatri(577,402,.9,'#7a1c42')}${chhatri(1057,402,.9,'#7a1c42')}${chhatri(680,461,.8,'#7a1c42')}${chhatri(950,461,.8,'#7a1c42')}<path d="M785 630v-70a30 34 0 0160 0v70z" fill="#3a0c2a"/></g>
<path d="M0 700c200-60 420-60 640-30s420 10 560-20v150H0z" fill="#571034"/>
<g transform="translate(925 560) scale(5.400)" style="--w:#fff3dc"><svg width="40" height="40" viewBox="0 0 40 40"><use href="#p-wk"/></svg></g><g transform="translate(1055 615) scale(4.300)"><svg width="40" height="40" viewBox="0 0 40 40"><use href="#p-wn"/></svg></g><g transform="translate(800 610) scale(4.200)"><svg width="40" height="40" viewBox="0 0 40 40"><use href="#p-wr"/></svg></g>
<path d="M0 768c300-30 700-26 1200-6v38H0z" fill="#34102f"/></svg>`;

// Opening story pictures, one per line of narration.
export const storyScene=i=>{
 const bg=(a,b)=>`<defs><linearGradient id="s${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="500" fill="url(#s${i})"/>`;
 const map=(f,x='')=>`<g transform="translate(232 42) scale(.55)">${IDS.map((r,n)=>`<path class="${x}" style="animation-delay:${n*.09}s" d="${REGIONS[r].d}" fill="${f(r,n)}" stroke="#34102f" stroke-width="1.500"/>`).join('')}</g>`;
 const cols=Object.values(RULERS).map(r=>r.c),board=(x,y,s)=>{let o='';for(let r=0;r<8;r++)for(let c=0;c<8;c++)o+=`<rect x="${x+c*s}" y="${y+r*s}" width="${s}" height="${s}" fill="${(r+c)%2?'#a3343f':'#ffe3b0'}" class="tile" style="animation-delay:${(r+c)*.07}s"/>`;return o};
 const P=(p,x,y,s,d=0)=>`<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 40 40" class="rise" style="animation-delay:${d}s"><use href="#p-${p}"/></svg>`;
 const por=(id,x,y,w,d=0)=>`<g class="rise" style="animation-delay:${d}s"><svg x="${x}" y="${y}" width="${w}" height="${w*1.1}" viewBox="0 0 100 110">${portrait(id).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg></g>`;
 const k=Object.keys(RULERS);
 const s=[
  ()=>bg('#0c5c6b','#118090')+map((r,n)=>cols[n%13],'pop'),
  ()=>bg('#3a0c2a','#d8432b')+`<circle cx="400" cy="330" r="130" fill="#ff8a3c" opacity=".7"/>`+`<g transform="translate(-130 -130) scale(.9)">${wall(300,470,560,150,'#1f0819')}${tower(280,400,80,240,'#1f0819','#16040f')}${tower(800,400,80,240,'#1f0819','#16040f')}${tower(520,350,110,300,'#1f0819','#16040f')}${chhatri(575,342,1.5,'#1f0819')}</g>`+Array.from({length:17},(_,n)=>`<g class="march" style="animation-delay:${-n*.23}s"><path d="M${20+n*48} 500v-${64+n%3*12}" stroke="#12030c" stroke-width="5"/><path d="M${20+n*48} ${436-n%3*12}l22 8-22 8z" fill="${cols[n%13]}"/><circle cx="${20+n*48}" cy="478" r="13" fill="#12030c"/><path d="M${2+n*48} 510c2-22 34-22 36 0z" fill="#12030c"/></g>`).join(''),
  ()=>bg('#571034','#9c2748')+`<g transform="translate(400 250) rotate(0)">${board(-168,-168,42)}</g>`+[['wr',232,376],['wn',274,376],['wk',400,376],['bk',400,82],['bn',484,82],['wp',316,292],['bp',358,208]].map(([p,x,y],n)=>P(p,x,y,42,.9+n*.18)).join(''),
  ()=>bg('#0c5c6b','#0f8f86')+`<path d="M0 420h800v80H0z" fill="#34102f"/>${board(272,170,32)}`+P('wn',300,250,90,.5)+P('bq',410,190,90,.9)+por('pratap',36,110,210,.1)+por('durgavati',554,110,210,.3),
  ()=>bg('#c8452f','#f29a32')+k.map((id,n)=>por(id,n<7?22+n*109:76+(n-7)*109,n<7?96:236,102,n*.12)).join(''),
  ()=>`<svg width="800" height="500" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice">${scene().replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>`];
 return `<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice">${s[i]()}</svg>`;
};
