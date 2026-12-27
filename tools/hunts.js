// Win rates of the hunts and lairs with the cards a player has when they get there: node tools/hunts.js [--runs 12] [--each 2] [--x 1,1.3,1.7] [--kind swarm] [--lairs] [--lv 2] [--alpha]   (--lv 0 lays one card on every altar without looking)
// The bot sees the whole table, as the player does here (a beast hides nothing). x turns the strength of a hunt up (1 = as it is in HNUM); in a lair the core grows by half as much.
const g=require('./engine.js')('15');const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1]},has=n=>process.argv.includes('--'+n);
const runs=+arg('runs',12),each=+arg('each',2),X=arg('x','1'),kind=arg('kind',''),lv=arg('lv','2'),seed=+arg('seed',1);
require('./player.js')(g);
const r=JSON.parse(g(`(()=>{const R=rng32(${seed}*7919);Math.random=R;const XS=[${X}],out={},go=(o,s)=>{const D=newDuel({seed:s,...o});while(D.over==null&&D.round<25){if(${+lv})aiTurn(D,0,{lv:${lv},sees:2,max:120});else{const S=D.side[0];let l=Math.floor(R()*3);while(S.hand.length){if(!play(D,0,0,l%3))S.hand.shift();l++}}slam(D,null);if(D.over==null)startRound(D)}return D};
 const add=(id,name,kind,x,D)=>{const o=out[id]=out[id]||{name,kind,x:{}},q=o.x[x]=o.x[x]||{n:0,w:0,r:0,left:0,big:0};q.n++;q.r+=D.round;if(D.over===0){q.w++;q.left+=D.side[0].pot/D.side[0].max}};
 for(let u=0;u<${runs};u++){META=freshMeta();for(const Rm of ROOMS){for(const id of Rm.r){META.beat[id]=1;META.shards+=RIVALS[id].boss?80:45;grow(RIVALS[id],R)}
   const k=Rm.k;for(let i=0;i<3;i++){const q=huntOf(k,i,0);if(${JSON.stringify(kind)}&&q.kind!==${JSON.stringify(kind)}||${has('lairs')})continue;for(const x of XS)for(let e=0;e<${each};e++){q.h=H_(q.kind,q.m,wayT(k),${has('alpha')?1:0},WILD[k].h[i][6]);for(const v of['p','c','q','z'])if(q.h[v])q.h[v]=v==='p'||v==='c'?r50(q.h[v]*x):q.h[v]*x;add(q.id,q.n,q.kind,x,go(huntDuel(q,{deck:deckCards(curDeck()),w:deckW(curDeck())}),Math.floor(R()*4e9)))}}
   if(${has('lairs')})for(const x of XS){const q=lairOf(k);q.hp=r50(q.hp*(1+(x-1)*.5));for(const h of q.h.ph)for(const v of['p','c','q'])if(h[v])h[v]=v==='q'?h[v]*x:r50(h[v]*x);for(let e=0;e<${each};e++)add(q.id,q.n,q.h.ph.map(h=>h.k).join(' '),x,go(lairDuel(q,{deck:deckCards(curDeck()),w:deckW(curDeck())}),Math.floor(R()*4e9)))}
   // what a hunt brings
   for(let i=0;i<3;i++)gainCard(WILD[k].h[i][1])}}
 return JSON.stringify(out)})()`));
const xs=X.split(',');console.log('place'.padEnd(12)+'name'.padEnd(24)+'kind'.padEnd(18)+xs.map(x=>('x'+x+' win/rounds/left').padStart(22)).join(''));const tot={};
for(const[id,o]of Object.entries(r)){console.log(id.padEnd(12)+o.name.padEnd(24)+o.kind.padEnd(18)+xs.map(x=>{const q=o.x[x];const t=tot[o.kind]=tot[o.kind]||{};(t[x]=t[x]||[0,0]);t[x][0]+=q.w;t[x][1]+=q.n;return(`${Math.round(100*q.w/q.n)}%  ${(q.r/q.n).toFixed(1)}  ${Math.round(100*q.left/Math.max(1,q.w))}%`).padStart(22)}).join(''))}
if(!has('lairs')){console.log('');for(const k in tot)console.log(k.padEnd(12)+xs.map(x=>(Math.round(100*tot[k][x][0]/tot[k][x][1])+'%').padStart(8)).join(''))}
