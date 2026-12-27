// What a deck built around an apex is worth: against the same rivals, a deck the game fills without any apex, one it fills with whatever apex suits, and the one with a plan.
// node tools/apexes.js [--n 160] [--lv 2] [--only elder,bell] [--seed 1]
const g=require('./engine.js')('15');const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1]};
const N=+arg('n',160),lv=+arg('lv',2),only=arg('only',''),seed=+arg('seed',1),hp=+arg('hp',10500);
const r=JSON.parse(g(`(()=>{const R=rng32(${seed}*991);Math.random=R;META=freshMeta();Object.keys(RIVALS).forEach(k=>META.beat[k]=1);const all=()=>{CK.concat(TK).forEach(k=>META.own[k]=mostOf(k))},none=()=>CA.forEach(k=>delete META.own[k]);all();
 const fill=(c=[],pl)=>{const D={n:'x',c};autoFill(D,null,pl);return D.c.map(card)};
 const duel=(a,b,sd)=>{const D=newDuel({seed:sd,a:{deck:a,pot:10000},b:{deck:b,pot:${hp}}});let on=0;while(D.over==null&&D.round<20){aiTurn(D,1,{lv:3,max:110});aiTurn(D,0,{lv:${lv},sees:1,max:110});slam(D,null);if(D.over==null)startRound(D)}return{win:D.over===0,r:D.round}};
 const out={};for(const k of ${only?`'${only}'.split(',')`:'CA'}){const o=out[k]=[0,0,0,0];for(let i=0;i<${N};i++){none();const foe=fill(),p=fill();all();const L=CA.filter(q=>q!==k);L.forEach(q=>delete META.own[q]);const a=fill([k],planOf(k)),b=p.slice();b[b.findIndex(c=>!isTool(c))]=card(k);all();
  const s=${seed}*7000+i,x=duel(a,foe,s);o[0]+=x.win;o[1]+=duel(b,foe,s).win;o[2]+=duel(p,foe,s).win;o[3]+=x.r}}
 return JSON.stringify(out)})()`));
const p=v=>(100*v/N).toFixed(0).padStart(5)+'%';console.log(`${N} duels each, level ${lv} against 3; noise about ±${(100*1.4/Math.sqrt(N)*.5*1.96).toFixed(0)} points\napex       with a plan  just put in  without   rounds`);
let t=[0,0,0];for(const[k,o]of Object.entries(r)){console.log(k.padEnd(10)+p(o[0]).padStart(11)+p(o[1]).padStart(13)+p(o[2]).padStart(9)+(o[3]/N).toFixed(1).padStart(9));for(let i=0;i<3;i++)t[i]+=o[i]/N}const n=Object.keys(r).length;console.log('all'.padEnd(10)+t.map((v,i)=>((100*v/n).toFixed(0)+'%').padStart([12,13,9][i])).join(''));
