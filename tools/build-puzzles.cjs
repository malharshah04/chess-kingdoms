// Merge, clean and check every generated puzzle move by move.
// Run: node tools/build-puzzles.cjs
const fs=require('fs'),{Chess}=require('chess.js');const seen=new Set(),out=[];
for(const f of fs.readdirSync('out').filter(f=>/^p.*ndjson$/.test(f)))for(const l of fs.readFileSync('out/'+f,'utf8').trim().split('\n')){let p;try{p=JSON.parse(l)}catch(e){continue}const k=p.fen.split(' ').slice(0,2).join(' ');if(seen.has(k))continue;seen.add(k);
 const g=new Chess(p.fen);let ok=true;const mv=p.line.split(' ');for(const u of mv){try{g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}catch(e){ok=false;break}}if(!ok||mv.length%2===0)continue;if(p.t.includes('mate')&&!g.isCheckmate())continue;
 let t=p.t.slice();if(t.includes('mate'))t=t.filter(x=>!['hanging'].includes(x));if(mv.length===1&&t.includes('mate'))t=t.filter(x=>!['fork','pin','skewer','sacrifice'].includes(x));
 if(p.src==='endgame'&&mv.length===1&&!t.includes('mate')&&!mv[0][4]&&(t.includes('hanging')||p.r<950))continue;
 if(mv.length===1&&mv[0][4]&&!t.includes('mate')&&Math.random()<.5)continue;
 out.push({fen:p.fen,line:p.line,r:Math.max(600,Math.min(2200,p.r)),t})}
out.sort((a,b)=>a.r-b.r);out.forEach((p,i)=>p.id=i+1);fs.writeFileSync('data/puzzles.json','[\n'+out.map(p=>JSON.stringify(p)).join(',\n')+'\n]\n');
const c={};out.forEach(p=>p.t.forEach(t=>(c[t]=c[t]||[]).push(p.r)));console.log(out.length);for(const k in c)console.log(k,c[k].length,c[k][0],c[k][c[k].length>>1],c[k].at(-1));
