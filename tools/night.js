// Plays the long night without a screen: node tools/night.js [--runs 60] [--lv 2] [--seed 1] [--safe] [--nowonders]   how far does a run get, and which glazes help?
const g=require('./engine.js')('15');const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1]};
const runs=+arg('runs',60),lv=+arg('lv',2),seed=+arg('seed',1),safe=process.argv.includes('--safe'),won=!process.argv.includes('--nowonders');
const r=JSON.parse(g(`(()=>{META=freshMeta();if(${won})META.beat.gulp=1;const out={won:[],by:{},gl:{},pots:[],rounds:0,duels:0,hist:Array(11).fill(0)};
 for(let u=0;u<${runs};u++){const R=newNight(${seed}*7001+u*131),q=rng32(${seed}*99+u);const st=nightStarts(nrnd(R));R.deck=pick(st,q).c.slice();
  while(R.won<NIGHT){const D0=nightDoors(R,nrnd(R)),low=R.pot<R.max*.45;const d=(${safe}||low?D0[0]:D0.length>1&&q()<.6?D0[1]:D0[0]).r,v=RIVALS[d.id],boss=v.boss&&(R.won===4||R.won===9);
   const D=newDuel({seed:Math.floor(q()*4e9),a:{deck:nightCards(R),pot:R.max,md:nightMd(R),w:R.w},b:{deck:deckOf(v.deck),pot:d.hp,md:boss?v.md:d.md,bonus:d.bonus,w:nightFoeW(R,d.id)},tiles:d.tiles,rules:boss?v.rules:[]});const S=D.side[0];S.pot=R.pot;S.cr=S.pot<=S.max/3?2:S.pot<=S.max*2/3?1:0;
   while(D.over==null&&D.round<25){aiTurn(D,1,{lv:d.lv,max:d.lv<1?80:140});aiTurn(D,0,{lv:${lv},sees:1,max:120});slam(D,null);if(D.over==null)startRound(D)}
   out.rounds+=D.round;out.duels++;R.met.push(d.id);if(D.over!==0){out.by[d.id]=(out.by[d.id]||0)+1;break}
   R.won++;(out.pots[R.won]=out.pots[R.won]||[]).push(D.side[0].pot/R.max);R.pot=Math.min(R.max,D.side[0].pot+NIGHT_MEND);if(R.won>=NIGHT)break;
   const n=clayCount(nightCards(R)),L=nightOffer(R).filter(k=>k),val=k=>TOOLS[k]?450:CR[k].p*.6+n[CR[k].f]*45;R.deck.push(L.sort((a,b)=>val(b)-val(a))[0]);
   if(R.won===1&&nightWon(R)){const o=nightWonders(R);R.w=o[0]}const af=[];if(d.hard||R.won===5||R.won%3===0)af.push('glaze');if(R.won%2===0)af.push('room');for(const s of af){if(s==='glaze'){const G=nightGlazes(R);if(G.length)R.glaze.push(pick(G,q))}
     else{const k=shuffle(Object.keys(ROOMSN),nrnd(R)).slice(0,2);if(k.includes('rest')&&R.pot<R.max*.7)R.pot=Math.min(R.max,R.pot+NIGHT_REST);else if(k.includes('kiln')){const c=R.deck.map((x,i)=>[x,i]).filter(([x])=>typeof x==='string'&&CR[x]).sort((a,b)=>CR[b[0]].p-CR[a[0]].p);const a=c[0],b=c[1+Math.floor(q()*2)];const f=fired([a[0],b[0]],CR[a[0]].p+CR[b[0]].p);R.deck=R.deck.filter((_,i)=>i!==a[1]&&i!==b[1]);R.deck.push({m:f.m,p:f.p})}
      else if(k.includes('sieve')){for(let z=0;z<2&&R.deck.length>8;z++){let wi=0,wv=1e9;R.deck.forEach((x,i)=>{const v=typeof x==='string'?(TOOLS[x]?420:CR[x].p*.6+n[CR[x].f]*45):900;if(v<wv){wv=v;wi=i}});R.deck.splice(wi,1)}}else if(k.includes('twin')){const c=R.deck.slice().sort((a,b)=>(typeof b==='string'?(CR[b]?CR[b].p:300):b.p)-(typeof a==='string'?(CR[a]?CR[a].p:300):a.p));R.deck.push(c[0])}else if(k.includes('rest'))R.pot=Math.min(R.max,R.pot+NIGHT_REST)}}}
  out.won.push(R.won);out.hist[R.won]++;R.glaze.forEach(k=>{const z=out.gl[k]=out.gl[k]||[0,0];z[0]+=R.won;z[1]++})}
 return JSON.stringify(out)})()`));
const av=r.won.reduce((a,b)=>a+b,0)/runs;console.log(`${runs} nights, player level ${lv}${safe?', always the easier door':''}: ${av.toFixed(1)} duels won on average, morning ${(100*r.hist[10]/runs).toFixed(0)}%, ${(r.rounds/r.duels).toFixed(1)} rounds a duel`);
console.log('nights by duels won  '+r.hist.map((n,i)=>i+':'+n).join('  '));console.log('pot left after duel  '+r.pots.map((a,i)=>a?i+':'+(100*a.reduce((x,y)=>x+y,0)/a.length).toFixed(0)+'%':'').filter(Boolean).join('  '));
console.log('stopped by  '+Object.entries(r.by).sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' '+n).join(', '));
