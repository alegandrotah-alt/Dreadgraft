// ---------- wonders: every deck works on one ----------
// A piece on a stand beside the pot. It takes shape while its owner plays the way it asks for; at the end of the round in which it's finished, it comes to life. Once a duel.
// by: what counts (slam() adds it up), need: how much, go: what happens then, v: what that is about worth to the opponent's thinking
const WONDERS={
 oak:{n:'The Old Oak',f:'moss',by:'stand',need:4,ask:n=>`It takes ${n} creatures of yours still standing at the end of a round.`,d:'From then on your creatures gain 400 at every slam.',v:1700,go:(X,s)=>{X.md(s,'oak',400)}},
 volcano:{n:'The Volcano',f:'ember',by:'burn',need:2600,ask:n=>`It takes ${n} burned off the rival’s pot.`,d:'It erupts: the rival’s pot loses 2,200.',v:2100,go:(X,s)=>X.pot(1-s,2200,'burn',{s})},
 wave:{n:'The Great Wave',f:'tide',by:'shrink',need:2800,ask:n=>`It takes ${n} power taken off rival creatures.`,d:'It sweeps every rival creature off the table, and they draw one card less next round.',th:'It sweeps every creature of yours off the table, and you draw one card less next round.',v:1500,go:(X,s)=>{X.A[1-s].extra--;for(let l=0;l<3;l++)X.splat(1-s,l,s,'wave')}},
 tower:{n:'The Power Station',f:'volt',by:'gain',need:2200,ask:n=>`It takes ${n} power gained by your creatures.`,d:'For two rounds everything you do to the rival’s pot counts double.',v:2000,go:(X,s)=>{X.next(s,'dbl');X.A[s].next.dbl2=1}},
 gate:{n:'The Old Graveyard',f:'gloom',by:'splat',need:4,ask:n=>`It takes ${n} splatted creatures, yours or theirs.`,d:'The biggest creatures you’ve lost climb back onto your empty plates, at full power and without tricks.',v:1600,go:(X,s)=>{const L=X.A[s].lost.filter(c=>!c.sprout).sort((a,b)=>partsPow(b.parts)-partsPow(a.parts));for(const j of X.LN){if(X.A[s].row[j]||!L.length)continue;const c=L.shift();X.A[s].lost.splice(X.A[s].lost.indexOf(c),1);X.spawn(s,j,c.parts,partsPow(c.parts),c.fam)}}},
 cake:{n:'The Wedding Cake',f:'sugar',by:'mash',need:4,ask:n=>`It takes ${n} mashes of yours.`,d:'All your creatures double their power.',v:1500,go:(X,s)=>{for(let l=0;l<3;l++){const c=X.A[s].row[l];if(c)X.gain(s,l,c.pow,'wonder')}}},
 castle:{n:'The Castle',f:'stone',by:'held',need:6,ask:n=>`It takes ${n} lanes in which nothing gets through to your pot.`,d:'Your pot gets 2,500 back, and from then on loses 250 less from every hit.',v:1700,go:(X,s)=>{X.heal(s,2500);X.md(s,'guard',250)}},
 paints:{n:'The Paint Box',by:'clays',need:6,ask:n=>`It takes ${n} kinds of clay, laid down by you.`,d:'From then on you draw one more card every round.',v:1500,go:(X,s)=>X.md(s,'hand',1)},
 statue:{n:'The Statue',by:'size',need:2400,ask:n=>`It takes one creature of yours with ${n} power.`,d:'Your biggest creature can’t be dented any more, and what’s left over hits the pot twice as hard.',v:1300,go:(X,s)=>{const l=X.most(s);if(l>=0)X.A[s].row[l].big=1}},
 chest:{n:'The Tool Chest',by:'tools',need:3,ask:n=>`It takes ${n} tools, used by you.`,d:'Three of the tools you’ve used come back to your hand, and from then on your tools work twice.',v:1300,go:(X,s)=>{const S=X.A[s];X.md(s,'tools',1);for(let i=0;i<3;i++){const j=S.scrap.findIndex(isTool);if(j<0)break;const k=S.scrap.splice(j,1)[0];S.hand.push(k);S.extra++;X.say('tohand',{s,l:-1,c:k})}}},
 book:{n:'The Cookbook',by:'mixes',need:4,ask:n=>`It takes ${n} different mixes of yours.`,d:'From then on your mixes go off twice.',v:1200,go:(X,s)=>X.md(s,'mix',1)},
 arch:{n:'The Arch',by:'pair',need:2,ask:n=>`You have to win two lanes in one slam, and again in the very next one.`,d:'The rival’s pot loses 4,000.',v:3200,go:(X,s)=>X.pot(1-s,4000,'burn',{s})},
 candle:{n:'The Last Candle',by:'low',need:1,ask:n=>`Your pot has to fall below 3,000.`,d:'Next round nothing touches your pot, and you draw three more cards.',v:1400,go:(X,s)=>{X.next(s,'safe');X.A[s].extra+=3}},
 crown:{n:'The Crown',by:'lanes',need:7,ask:n=>`It takes ${n} lanes won by you.`,d:'You win the duel, whatever is left of the pots.',v:9000,go:(X,s)=>{X.D.over=s;X.say('over',{win:s})}},
};
const WK=Object.keys(WONDERS);
// from the third boss on, a deck can work on a wonder
const wonOn=()=>!!(META&&META.beat&&META.beat.gulp);
