// How a player's collection grows in the simulations: prizes, bags of clay, now and then something out of the kiln
module.exports=g=>g(`globalThis.grow=(r,R,first)=>{ // after beating rival r
  const n=clayCount(deckCards(curDeck())),w=k=>(TOOLS[k]?2:n[CR[k].f])+(META.own[k]?0:2)+R()*3;gainCard(prizes(r).sort((a,b)=>w(b)-w(a))[0]);
  const far=Math.max(1,r.room),top=FK.slice().sort((a,b)=>n[b]-n[a]).slice(0,2);
  // every other time the shards go into the fire: two creatures of the deck's own clays
  while(META.shards>=60){if(META.kiln.length<kilnMax()&&R()<.6){META.shards-=60;const L=CK.filter(k=>owned(k)&&top.includes(CR[k].f)&&!['late','burnout','swap','reflect','wash'].includes(CR[k].t)).sort((a,b)=>CR[b].p-CR[a].p+(R()-.5)*300);if(L.length>1){const f=fired([L[0],L[1]],partsPow([L[0],L[1]]));META.kiln.push({id:META.kid++,m:f.m,p:f.p})}}
    else if(META.shards>=100){META.shards-=100;const pool=inTown()&&R()<.4?CT:CB.filter(k=>ROOMS.findIndex(q=>q.f===CR[k].f)<=far);for(let i=0;i<3;i++)gainCard(pick(i===2&&R()<.6?TK:pool,R))}else break}
  // try a few decks the game suggests and keep the most settled one
  const D=curDeck();let best=null;for(let i=0;i<3;i++){const d={n:'x',c:[]};autoFill(d);const q=Object.values(clayCount(deckCards(d))).sort((a,b)=>b-a);const v=q[0]*1.2+q[1];if(!best||v>best[0])best=[v,d.c]}if(best[1].length===DECK)D.c=best[1];if(wonOn())D.w=bestW(D)}`);
