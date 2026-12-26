// Plays duels without a screen. node tools/sim.js [--duels 400] [--a 2] [--b 2] [--pot 4000] [--mode cards|family|levels|story|run] [--seed 1]
const g=require('./engine.js')();const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1]};
const N=+arg('duels',400),A=+arg('a',2),B=+arg('b',2),pot=+arg('pot',0),mode=arg('mode','cards'),seed=+arg('seed',1);
g(`globalThis.__one=(da,db,seed,la,lb,o={})=>{const D=newDuel({seed,a:{deck:da,pot:o.pa,md:o.ma},b:{deck:db,pot:o.pb,md:o.mb},tiles:o.tiles,rules:o.rules});let st={r:0,lead:0,chg:0};let sg=0;
 while(D.over==null&&D.round<25){aiTurn(D,1,{lv:lb,max:o.max||140});aiTurn(D,0,{lv:la,sees:1,max:o.max||140});if(o.count)o.count(D);slam(D,null);const d=Math.sign(D.side[0].pot-D.side[1].pot);if(d&&sg&&d!==sg)st.chg++;if(d)sg=d;if(D.over==null)startRound(D)}
 st.r=D.round;st.win=D.over==null?(D.side[0].pot>=D.side[1].pot?0:1):D.over;st.p=D.side.map(s=>s.pot);return st}`);
const pc=(a,b)=>(100*a/b).toFixed(1)+'%';
if(mode==='cards'){ // random decks against each other: which cards win more than they should?
  const r=g(`(()=>{const R=rng32(${seed}),W={},all=CK.concat(TK);all.forEach(k=>W[k]=[0,0]);let rounds=0,win0=0,chg=0,hist={};const deck=()=>{const c=shuffle(CK.slice(),R).slice(0,11),t=shuffle(TK.slice(),R).slice(0,4);return c.concat(t)};
   for(let i=0;i<${N};i++){const a=deck(),b=deck(),s=__one(a.map(card),b.map(card),${seed}*1000+i,${A},${B},{pa:${pot}||undefined,pb:${pot}||undefined,max:90});rounds+=s.r;hist[s.r]=(hist[s.r]||0)+1;chg+=s.chg;if(s.win===0)win0++;const w=s.win===0?a:b,l=s.win===0?b:a;w.forEach(k=>{W[k][0]++;W[k][1]++});l.forEach(k=>W[k][1]++)}
   return JSON.stringify({W,rounds:rounds/${N},win0:win0/${N},chg:chg/${N},hist})})()`);const q=JSON.parse(r);
  console.log(`${N} duels: ${q.rounds.toFixed(2)} rounds on average, side that sees the cloths wins ${(q.win0*100).toFixed(1)}%, the lead changes ${q.chg.toFixed(2)} times; rounds ${JSON.stringify(q.hist)}`);
  const L=Object.entries(q.W).map(([k,[w,n]])=>[k,w/n,n]).sort((a,b)=>b[1]-a[1]);const se=50/Math.sqrt(L[0][2]);console.log('one card more or less: ±'+(1.96*se).toFixed(1)+' points is noise');
  for(let i=0;i<L.length;i+=6)console.log(L.slice(i,i+6).map(([k,w])=>(k+' '+(w*100).toFixed(1)).padEnd(17)).join(''));}
if(mode==='levels'){for(const[a,b]of[[0,3],[1,3],[2,3],[3,3],[3,0]]){const w=JSON.parse(g(`(()=>{const R=rng32(${seed});let w=0;for(let i=0;i<${N};i++){const d=()=>shuffle(CK.slice(),R).slice(0,11).concat(shuffle(TK.slice(),R).slice(0,4)).map(card);if(__one(d(),d(),${seed}*77+i,${a},${b},{max:90}).win===0)w++}return JSON.stringify(w)})()`));console.log('seeing side level',a,'against',b,pc(w,N))}}
if(mode==='family'){ // decks of one kind of clay (6 creatures twice, 3 tools) against each other
  const r=JSON.parse(g(`(()=>{const R=rng32(${seed}),out={};const deck=f=>{const c=CK.filter(k=>CR[k].f===f);return c.concat(c).concat(shuffle(TK.slice(),R).slice(0,3)).map(card)};for(const f of FK)for(const h of FK){let w=0,rd=0;for(let i=0;i<${N};i++){const s=__one(deck(f),deck(h),${seed}*31+i,${A},${B},{max:90});if(s.win===0)w++;rd+=s.r}out[f+' '+h]=[w/${N},rd/${N}]}return JSON.stringify(out)})()`));
  const F=['moss','ember','tide','volt','gloom','sugar','stone'];console.log(''.padEnd(8)+F.map(f=>f.padStart(7)).join('')+'    all');for(const f of F){const row=F.map(h=>(r[f+' '+h][0]+1-r[h+' '+f][0])/2);console.log(f.padEnd(8)+row.map(v=>(v*100).toFixed(0).padStart(7)).join('')+(row.reduce((a,b)=>a+b)/7*100).toFixed(0).padStart(7))}}
