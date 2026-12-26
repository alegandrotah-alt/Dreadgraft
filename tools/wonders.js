// How much each wonder adds: the same decks against the same rivals, with it and without. node tools/wonders.js [--n 200] [--lv 2] [--only oak,wave] [--seed 1]
const g=require('./engine.js')('15');const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1]};
const N=+arg('n',200),lv=+arg('lv',2),only=arg('only',''),seed=+arg('seed',1),hp=+arg('hp',10500),fitOnly=process.argv.includes('--fit');
const r=JSON.parse(g(`(()=>{const R=rng32(${seed}*991);Math.random=R;META=freshMeta();Object.keys(RIVALS).forEach(k=>META.beat[k]=1);CK.concat(TK).forEach(k=>META.own[k]=2);
 const fill=w=>{const D={n:'x',c:[],w};autoFill(D);return D.c.map(card)};
 const duel=(a,b,w,sd)=>{const D=newDuel({seed:sd,a:{deck:a,pot:10000,w},b:{deck:b,pot:${hp}}});let on=0;while(D.over==null&&D.round<20){aiTurn(D,1,{lv:3,max:110});aiTurn(D,0,{lv:${lv},sees:1,max:110});slam(D,null);if(w&&D.side[0].wn.on&&!on)on=D.round;if(D.over==null)startRound(D)}return{win:D.over===0,on,r:D.round,n:w?D.side[0].wn.n/WONDERS[w].need:0}};
 const out={},L=${only?`'${only}'.split(',')`:'WK'};
 for(const w of L){const o=out[w]={fit:[0,0],any:[0,0],on:0,onR:0,anyOn:0,r:0,n:0};
  for(let i=0;i<${N};i++){const foe=fill(),a=fill(w),x=fill();const p=duel(a,foe,w,${seed}*7000+i),q=duel(a,foe,null,${seed}*7000+i);o.fit[0]+=p.win;o.fit[1]+=q.win;if(p.on){o.on++;o.onR+=p.on}o.r+=p.r;o.n+=p.n;
   ${fitOnly?'':`const u=duel(x,foe,w,${seed}*7000+i),v=duel(x,foe,null,${seed}*7000+i);o.any[0]+=u.win;o.any[1]+=v.win;if(u.on)o.anyOn++;`}}}
 return JSON.stringify(out)})()`));
const p=v=>(100*v/N).toFixed(0).padStart(4)+'%';console.log(`${N} duels each, level ${lv} against 3; noise about ±${(100*1.4/Math.sqrt(N)*.5*1.96).toFixed(0)} points\nwonder     deck made for it: with  without  finished (round)  progress | any deck: with  without  finished`);
for(const[k,o]of Object.entries(r))console.log(k.padEnd(10)+p(o.fit[0]).padStart(24)+p(o.fit[1]).padStart(9)+p(o.on).padStart(10)+(' ('+(o.onR/Math.max(1,o.on)).toFixed(1)+' of '+(o.r/N).toFixed(1)+')').padEnd(14)+(o.n/N).toFixed(2)+p(o.any[0]).padStart(18)+p(o.any[1]).padStart(9)+p(o.anyOn).padStart(9));
