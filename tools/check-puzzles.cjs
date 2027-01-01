// Recheck every puzzle with the engine: each of the player's moves must be clearly the best.
const {spawn}=require('child_process'),fs=require('fs'),{Chess}=require('chess.js');const [,,k=0,n=1,D='16']=process.argv;
const P=JSON.parse(fs.readFileSync('data/puzzles.json')).filter((_,i)=>i%n==k);
const sf=spawn('node',[require.resolve('stockfish/bin/stockfish-19-lite-single.js')]);let buf='',L={},res;
sf.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i);buf=buf.slice(i+1);const m=l.match(/^info depth (\d+) .*?multipv (\d+) score (cp|mate) (-?\d+) .*?pv (\S+)/);if(m&&!/bound/.test(l))L[m[2]]={v:m[3]=='cp'?+m[4]:(+m[4]>0?1e5-+m[4]:-1e5-+m[4]),u:m[5]};if(l.startsWith('bestmove')&&res){const r=res;res=null;r(L)}}});
const go=f=>new Promise(r=>{L={};res=r;sf.stdin.write(`setoption name MultiPV value 2\nposition fen ${f}\ngo depth ${D} movetime 600\n`)});
(async()=>{const bad=[];for(const p of P){const g=new Chess(p.fen);const mv=p.line.split(' ');for(let i=0;i<mv.length;i++){if(i%2==0){process.stdout.write('.');const a=await go(g.fen());const win=a[1].v,sec=a[2]?a[2].v:-1e6;let why='';if(a[1].u!==mv[i])why='best is '+a[1].u;else if(win<200)why='not winning '+win;else if(sec>=250&&!(win>9e4&&sec<9e4)&&win-sec<400)why=`second also wins ${win}/${sec}`;else if(win>9e4&&sec>9e4)why='two mates';else if(sec>=250)why=win>9e4?'':`second wins ${win}/${sec}`;if(why){bad.push({id:p.id,i,why})}}g.move({from:mv[i].slice(0,2),to:mv[i].slice(2,4),promotion:mv[i][4]})}
 if(p.t.includes('mate')&&!g.isCheckmate())bad.push({id:p.id,why:'no mate'})}
 console.log('\n'+bad.map(b=>JSON.stringify(b)).join('\n'));console.log(P.length,'checked',bad.length,'bad');process.exit()})();
