// Finds the pot size that gives a rival the win rate it should have against a decent player on the first try.
// node tools/tune.js [--part 0/2] [--n 60] [--only pip,twig]
const g=require('./engine.js')('15');const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1]};
const [pt,of]=arg('part','0/1').split('/').map(Number),N=+arg('n',60),only=arg('only','');
const WANT={pip:.99,mossbeard:.93,twig:.88,bramble:.78,plunk:.86,dribble:.82,clamille:.80,gulp:.70,crumbs:.80,nibbles:.78,auntie:.76,batter:.65,sparky:.78,ash:.75,cinders:.73,stoker:.62,dot:.75,coil:.72,quick:.70,lady:.60,pebbles:.72,flint:.68,slab:.67,key:.57,nettie:.68,nine:.65,librarian:.64,dust:.55,twins:.62,wright:.52,hands:.42};
require('./player.js')(g);
g(`(()=>{const R=rng32(4242);Math.random=R;globalThis.DK={};for(let u=0;u<24;u++){META=freshMeta();for(const Rm of ROOMS)for(const id of Rm.r){const r=RIVALS[id];(DK[id]=DK[id]||[]).push(deckCards(curDeck()));META.beat[id]=1;META.shards+=(r.boss?80:40)+4;grow(r,R)}}
 globalThis.RATE=(id,hp,me,n,lv,sd)=>{const r=RIVALS[id];let w=0,rd=0;for(let i=0;i<n;i++){const D=newDuel({seed:(sd||1)*100003+i*977,a:{deck:DK[id][i%24],pot:me},b:{deck:deckOf(r.deck),pot:hp,md:r.md,bonus:r.bonus},tiles:r.tiles,rules:r.rules});while(D.over==null&&D.round<25){aiTurn(D,1,{lv:r.lv,max:r.lv<1?80:140,tame:r.tame});aiTurn(D,0,{lv,sees:1,max:120});slam(D,null);if(D.over==null)startRound(D)}if(D.over===0)w++;rd+=D.round}return[w/n,rd/n]}})()`);
const ids=JSON.parse(g('JSON.stringify(Object.keys(RIVALS))')).filter((k,i)=>only?only.split(',').includes(k):i%of===pt);
for(const id of ids){const r=JSON.parse(g(`JSON.stringify({hp:RIVALS['${id}'].hp,me:RIVALS['${id}'].me})`));const pts=[];for(const k of[.55,.75,1,1.3])pts.push([Math.log(r.hp*k),g(`RATE('${id}',${r.hp*k},${r.me},${N},2,1)[0]`)]);
  // logistic through the points: p = 1/(1+exp(-(a+b*x)))
  let a=0,b=-3,x0=Math.log(r.hp);for(let it=0;it<4000;it++){let ga=0,gb=0;for(const[x,p]of pts){const q=1/(1+Math.exp(-(a+b*(x-x0))));ga+=p-q;gb+=(p-q)*(x-x0)}a+=ga*.15;b+=gb*.6}
  if(b>-.4)b=-.4;const w=WANT[id],x=x0+(Math.log(w/(1-w))-a)/b,hp=Math.max(1500,Math.min(18000,Math.round(Math.exp(x)/500)*500));const v=g(`RATE('${id}',${hp},${r.me},${N},2,2)`);
  console.log(id.padEnd(11),'now',r.hp,'me',r.me,' rates',pts.map(p=>(p[1]*100).toFixed(0)).join('/'),' want',(w*100).toFixed(0)+'%','-> hp',hp,'gives',(v[0]*100).toFixed(0)+'%',v[1].toFixed(1)+' rounds')}
