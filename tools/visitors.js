// How hard are the three visitors of a night, for a player who has finished 1 to 8 rooms? node tools/visitors.js [--days 10] [--n 1] [--from 20800] [--part 0/2] [--show]
// The first two take the player's own deck; from the second on a deck filled for the visitor's rule is tried as well. --show prints who comes.
const g=require('./engine.js')('15');const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1]};const DAYS=+arg('days',10),N=+arg('n',1),FROM=+arg('from',20800),[pt,of]=arg('part','0/1').split('/').map(Number);require('./player.js')(g);
if(process.argv.includes('--show')){console.log(g(`Array.from({length:${DAYS}},(_,d)=>visitors(${FROM}+d).map(v=>[v.full,'('+mashName(v.look)+', '+v.wear[0]+')',v.rule||v.tiles.map(t=>t||'-').join('/'),v.pot].join(' ')).join(' | ')).join('\\n')`));process.exit()}
const r=JSON.parse(g(`(()=>{const R=rng32(41);Math.random=R;const out=[];for(let st=1;st<=8;st++)out.push([0,1,2].map(()=>[0,0,0,0,0]));const by={};
 for(let u=0;u<4;u++){META=freshMeta();ROOMS.slice(0,TOWN0).forEach((Rm,st)=>{for(const id of Rm.r){META.beat[id]=1;META.shards+=60;grow(RIVALS[id],R)}if(u%${of}!==${pt})return;const own=deckCards(curDeck()),wo=deckW(curDeck());
   for(let d=0;d<${DAYS};d++)for(const v of visitors(${FROM}+u*${DAYS}+d))for(let fit=0;fit<(v.i?2:1);fit++)for(let n=0;n<${N};n++){let dk=own,wd=wo;if(fit){const q={n:'x',c:[]};autoFill(q,v.rule);dk=deckCards(q);wd=deckW(q)}
     const o=visitDuel(v,{st:st+1,deck:dk.map(c=>({...c})),w:wd});o.seed=u*7919+d*131+v.i*17+n+st*1009;const D=newDuel(o);
     while(D.over==null&&D.round<25){if(o.peek){aiTurn(D,0,{lv:2,sees:0,max:120});aiTurn(D,1,{lv:o.lv,sees:2,max:140})}else{aiTurn(D,1,{lv:o.lv,max:140});aiTurn(D,0,{lv:2,sees:1,max:120})}slam(D,null);if(D.over==null)startRound(D)}
     const q=out[st][v.i],w=D.over===0?1:0;if(fit){q[2]+=w;q[3]++}else{q[0]+=w;q[1]++}q[4]+=D.round;if(v.rule){const b=by[v.rule]=by[v.rule]||[0,0,0,0];b[fit*2]+=w;b[fit*2+1]++}}})}
 return JSON.stringify({out,by})})()`));
const pc=(a,b)=>b?(100*a/b).toFixed(0).padStart(4)+'%':'    -';
console.log('rooms   first     second: own, filled     third: own, filled');r.out.forEach((q,i)=>console.log(String(i+1).padEnd(6)+q.map((c,j)=>pc(c[0],c[1])+(j?' '+pc(c[2],c[3]):'')+'  '+(c[4]/Math.max(1,c[1]+c[3])).toFixed(1)+'r').join('     ')));
console.log('by rule: own deck, filled');console.log(Object.entries(r.by).sort((a,b)=>a[1][2]/a[1][3]-b[1][2]/b[1][3]).map(([k,b])=>k+' '+pc(b[0],b[1])+pc(b[2],b[3])).join(' | '));
