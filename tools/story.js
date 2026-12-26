// Plays the whole story without a screen: a player who starts with the first deck, wins cards, buys bags and refills the deck.
// node tools/story.js [--runs 20] [--lv 2 | n] [--seed 1] [--tries 8] [--upto 31] [--from 31] [--nowonders]     n = a beginner who only fills empty plates; from = the ones before are taken as beaten
const g=require('./engine.js')('15');const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1]};
const runs=+arg('runs',20),lv=arg('lv','2'),seed=+arg('seed',1),tries=+arg('tries',8),upto=+arg('upto',99),from=+arg('from',0),nowon=process.argv.includes('--nowonders');
require('./player.js')(g);
const r=JSON.parse(g(`(()=>{const R=rng32(${seed}*7919);Math.random=R;
 // a beginner: biggest creature on an empty plate, the rest on the smallest one, tools anywhere
 const naive=D=>{const S=D.side[0];let n=0;while(S.hand.length&&n++<8){const cr=S.hand.map((c,i)=>[c,i]).filter(q=>!isTool(q[0]));if(cr.length){cr.sort((a,b)=>partsPow(b[0].m||[b[0].c])-partsPow(a[0].m||[a[0].c]));const fr=[0,1,2].filter(l=>!S.row[l]);const l=fr.length?fr[Math.floor(R()*fr.length)]:S.row.map((c,i)=>[c.pow,i]).sort((a,b)=>a[0]-b[0])[0][1];play(D,0,cr[0][1],l)}else{const fr=[0,1,2].filter(l=>!S.tool[l]);if(!fr.length)break;play(D,0,0,fr[Math.floor(R()*fr.length)])}}};
 const out={};for(const id of Object.keys(RIVALS))out[id]={n:0,first:0,win:0,rounds:0,left:0,own:0,mash:0};
 for(let u=0;u<${runs};u++){META=freshMeta();for(const Rm of ROOMS)for(const id of Rm.r){if(Object.values(RIVALS).findIndex(q=>q.id===id)>=${upto})continue;const r=RIVALS[id],o=out[id];o.own+=Object.keys(META.own).length;let won=false;if(Object.values(RIVALS).findIndex(q=>q.id===id)<${from}){META.beat[id]=1;META.shards+=95;grow(r,R);o.n=0;continue}
   for(let t=0;t<${tries}&&!won;t++){const D=newDuel({seed:Math.floor(R()*4e9),a:{deck:deckCards(curDeck()),pot:r.me,w:${nowon}?undefined:deckW(curDeck())},b:{deck:deckOf(r.deck),pot:r.hp,md:r.md,bonus:r.bonus,w:${nowon}?undefined:r.w},tiles:r.tiles,rules:r.rules});
     while(D.over==null&&D.round<25){aiTurn(D,1,{lv:r.lv,max:r.lv<1?80:140,tame:r.tame});${lv==='n'?'naive(D)':`aiTurn(D,0,{lv:${lv},sees:1,max:140})`};o.mash+=D.side[0].mashed;slam(D,null);if(D.over==null)startRound(D)}
     won=D.over===0;o.n++;if(won)o.win++;if(t===0&&won)o.first++;o.rounds+=D.round;if(won)o.left+=D.side[0].pot/D.side[0].max;META.shards+=won?(t===0?(r.boss?80:40):40):5}
   META.beat[id]=1;grow(r,R)}}
 return JSON.stringify(out)})()`));
console.log(`${runs} stories, player level ${lv}`);console.log('rival'.padEnd(12)+'first try  tries  rounds  pot left  cards known  mashes a round');
for(const[k,o]of Object.entries(r)){if(!o.n)continue;console.log(k.padEnd(12)+(100*o.first/runs).toFixed(0).padStart(7)+'%'+(o.n/runs).toFixed(2).padStart(8)+(o.rounds/o.n).toFixed(1).padStart(8)+(100*o.left/Math.max(1,o.win)).toFixed(0).padStart(8)+'%'+(o.own/runs).toFixed(0).padStart(10)+(o.mash/o.rounds).toFixed(2).padStart(12))}
