// ---------- the room in a deck: counters, their rules, and swapping one card for another ----------
// the same coin in the page
const ksig=(k,z=18)=>`<i class="ks" style="--z:${z}px;--k:${KINDS[k].col}">${ic(k)}</i>`;
const NUMW=['no','one','two','three','four','five','six','seven','eight'],numw=n=>NUMW[n]||String(n);
const kindTags=c=>cardKinds(c).map(k=>`<span class="kt" style="--k:${KINDS[k].col}">${ic(k)}${KINDS[k].n}</span>`).join('');
// apexes only come up once somebody can meet one
const apexKnown=()=>huntsOn()||CA.some(owned);
const ROOMQ=()=>['cards','relic','forged'].concat(apexKnown()?['apex']:[]);
const roomMax=q=>q==='cards'?DECK:KROOM[q](),roomIn=(L,q)=>q==='cards'?L.length:ofKind(L,q);
const KWHAT={cards:'A deck has 15 cards, no more and no fewer. You can own two of every card and put both in.',
 relic:'A relic isn’t a creature. Lay it in a lane and it does one thing at the next slam. Then it goes to your grave, and later it comes back with the pile. One to a lane.',
 forged:'Several creatures made into one card, in the crucible or after a duel. It arrives already grafted, with all its skills.',
 apex:'The ruler of a lair. It fights in chains until it has done what it wants. There is only one of each, and it bears no other beside it. A forged creature with an apex in it counts here too.'};
// how much fits, in words
const roomSay=q=>{const n=roomMax(q);return q==='cards'?'A deck has 15 cards':q==='relic'?`${cap(numw(n))} relics fit into a deck`:q==='forged'?`${cap(numw(n))} forged ${n>1?'creatures fit':'creature fits'} into a deck`:n>1?'A deck bears two apexes':'A deck bears one apex'};
// what makes more room: what is done already, and how far the next step is
function roomSteps(q){const cl=clawsAll(),fl=flames(),R=[];if(q==='relic'){R.push({i:'ok',t:'Five from the start',on:1});R.push(huntsOn()?{i:'claw',t:'One more for 12 claws',n:cl,of:CMILES[0][0]}:{i:'lock',t:'One more later on the road'})}
  else if(q==='forged'){const b=Object.keys(META.beat).filter(id=>RIVALS[id]&&RIVALS[id].boss).length;R.push({i:'ok',t:'One from the start',on:1},{i:'core',t:'One more for every boss you beat, up to five',n:Math.min(5,b),of:5});if(flamesOn())R.push({i:'flame',t:'One more for 8 flames',n:fl,of:MILES[0][0]})}
  else if(q==='apex'){R.push({i:'ok',t:'One, as soon as you have beaten it in its lair',on:1},huntsOn()?{i:'claw',t:'One more for 30 claws',n:cl,of:CMILES[1][0]}:{i:'lock',t:'One more later on the road'})}
  return R}
const stepHTML=s=>{const on=s.on||s.n>=s.of;return`<div class="rms ${on?'on':''}"><i>${ic(on?'ok':s.i)}</i><span>${s.t}</span>${s.of?`<b>${Math.min(s.n,s.of)}/${s.of}</b><u><s style="width:${Math.min(100,100*s.n/s.of)}%"></s></u>`:''}</div>`};
// the counters of a deck. Gold: full. Red: more than fit
const gauges=D=>`<div class="gag" style="--n:${ROOMQ().length}">${ROOMQ().map(q=>{const n=roomIn(D.c,q),m=roomMax(q),t=q==='cards'?'Cards':q==='apex'?'Apex':KINDS[q].many;return`<button class="ga ${n>m?'over':n===m?'full':''}" data-a="room" data-x="${q}" aria-label="${t}: ${n} of ${m}"><b>${q==='cards'?`<i class="kc0">${ic('cards')}</i>`:ksig(q,17)}<span>${n}/${m}</span></b><em>${t}</em></button>`}).join('')}</div>`;
ACT.room=q=>{META.tips.room=1;const back=$('sheet').hidden?null:V.again,D=curDeck(),n=roomIn(D.c,q),m=roomMax(q),mine=q==='cards'?[]:[...new Set(D.c)].filter(k=>kindsOf(k).includes(q)),st=roomSteps(q);
  sheet(`<h2>${q==='cards'?'Cards':KINDS[q].many}</h2><p class="rmh">${q==='cards'?'':ksig(q,30)}<b>${n} of ${m}</b> in “${esc(D.n)}”</p><div class="rmw"><div><p>${KWHAT[q]}</p>${mine.length?`<div class="rmc">${mine.map(k=>`<span>${cd(k,58)}</span>`).join('')}</div>`:''}</div>${st.length?`<div><h3>${roomSay(q)}</h3>${st.map(stepHTML).join('')}</div>`:''}</div><div class="brow">${q==='cards'||G?btn('Got it','close','green'):btn(`Show ${q==='forged'?'forged ones':KINDS[q].many.toLowerCase()}`,'roomf','gold',q)}</div>`,{k:'room '+q,cls:'wide'});V.onClose=()=>{if(back)back();else if(SCR==='cards')refresh()}};
const ROOMF={relic:'tools',forged:'fired',apex:'apex'};
ACT.roomf=q=>{V.onClose=null;closeSheet();CF.f=ROOMF[q];CF.tab='';screen('cards');const e=$('screens').querySelector('.col .chips');if(e&&Q.port)e.scrollIntoView({block:'start'})};
// one line of advice under the counters: what is wrong, or what still fits
function deckSay(D){const bad=deckOk(D),n=D.c.length;if(bad){if(n<DECK)return{t:n?`${cap(numw(DECK-n)==='no'?'':DECK-n<9?numw(DECK-n):String(DECK-n))} more ${DECK-n>1?'cards':'card'}, and it can fight.`:'Empty. Tap the plus on a card.',c:'bad'};const q=['relic','forged','apex'].find(q=>ofKind(D.c,q)>roomMax(q));return{t:n>DECK?`${bad}.`:`${cap(bad)}. Take one out.`,c:'bad',a:q}}
  for(const q of['apex','forged']){const L=(q==='apex'?CA.filter(owned):[]).concat(META.kiln.map(k=>'#'+k.id)).filter(k=>kindsOf(k).includes(q)&&!D.c.includes(k)&&kindsOf(k).every(p=>ofKind(D.c,p)<roomMax(p)));if(L.length)return{t:q==='apex'?'There’s room for an apex.':'There’s room for a forged creature.',a:q}}
  return null}
const sayHTML=D=>{const s=deckSay(D);if(!s)return META.tips.room?'':`<p class="dks">Tap a number to read its rule.</p>`;return s.a?`<button class="dks ${s.c||''}" data-a="roomf" data-x="${s.a}">${esc(s.t)} <u>Show</u></button>`:`<p class="dks ${s.c||''}">${esc(s.t)}</p>`};
// ---------- a card that doesn't fit: something else goes out for it ----------
// V.trade.L is the deck as it would be. Nothing changes until the card fits, so closing the sheet leaves the deck as it was
const TRW={full:'The deck is full: 15 cards.',relic:'',forged:'',apex:''};
function trade(k,L){const D=curDeck();L=L||D.c.slice();const why=noRoom(L,k);if(why==='copies'){toast('You don’t have another one.');return}
  if(!why){const out=D.c.slice();L.forEach(x=>out.splice(out.indexOf(x),1));D.c=L.concat(k);if(D.dare)META.back=null;V.trade=null;V.onClose=null;closeSheet();sfx('drop');if(SCR==='duel')save();else refresh();if(out.length&&SCR!=='result')toast(`${out.map(x=>cardName(cardFrom(x))).join(' and ')} out, ${cardName(cardFrom(k))} in.`);return}
  V.trade={k,L};const size=x=>{const c=cardFrom(x);return isTool(c)?1e5:c.m?c.p:CR[c.c].p},C=[...new Set(L)].filter(x=>why==='full'||kindsOf(x).includes(why)).sort((a,b)=>size(a)-size(b)),w=Q.port?Math.min(84,(W-100)/3.7):84,more=roomSteps(why).find(s=>s.of&&s.n<s.of);
  if(C.length===1){sheet(`<h2>Swap them?</h2><div class="tr1"><div>${cd(C[0],Math.min(104,W*.27,H*.27))}<em>Goes out</em></div><i>${ic('swap')}</i><div>${cd(k,Math.min(104,W*.27,H*.27))}<em>Comes in</em></div></div><p>${why==='full'?'The deck is full: 15 cards.':roomSay(why)+'.'}${more?` ${more.t}: ${more.n} of ${more.of}.`:''}</p><div class="brow">${btn('Leave it','close','bone')}${btn('Swap them','tradeo','green',esc(C[0]))}</div>`,{k:'trade '+k+why});return}
  sheet(`<h2>Which one makes room?</h2><div class="trw"><div class="trd">${cd(k,Math.min(92,W*.24))}<div><p><b>${esc(cardName(cardFrom(k)))}</b> wants in. ${why==='full'?'The deck is full: 15 cards.':roomSay(why)+'.'}</p>${more?`<p class="sml">${ic(more.i)} ${more.t}: ${more.n} of ${more.of}.</p>`:''}</div></div><div><p class="trh">Tap the one that goes out:</p><div class="cg" style="--w:${w|0}px">${C.map(x=>`<div class="cc"><button data-a="tradeo" data-x="${esc(x)}">${cd(x,w|0)}</button>${L.filter(y=>y===x).length>1?'<i class="x2">×2</i>':''}</div>`).join('')}</div></div></div><div class="brow">${btn('Leave it as it is','close','bone')}</div>`,{cls:'wide',k:'trade '+k+why})}
// from winning a card to playing it in one tap; what a kind is gets told with the first of it
const deckBtn=k=>{if(META.back!=null)return'';const D=curDeck(),no=noRoom(D.c,k);return no==='copies'?`<p class="sml good">It’s in “${esc(D.n)}”.</p>`:`<div class="brow l">${btn(no?'Swap it into my deck':'Put it in my deck','resin','gold sm',esc(k))}</div>`};
const newKind=k=>isApex(k)&&k[0]!=='#'&&CA.filter(owned).length===1?`<p class="kdl">${ksig('apex')}<span><b>Your first apex.</b> ${KWHAT.apex}</span></p>`:'';
ACT.resin=k=>{if(addTo(k)){sfx('drop');refresh()}};
ACT.trade=k=>trade(k);ACT.tradeo=x=>{const t=V.trade;if(!t)return;const i=t.L.indexOf(x);if(i>=0){t.L.splice(i,1);trade(t.k,t.L)}};
// what a card is, for its own page: its kind, and how much room there is for it
function kindLine(c){const kd=cardKinds(c),D=curDeck(),v=c.c&&CR[c.c]?CR[c.c].v:0;if(!kd.length)return`<p class="kdl">${ksig('beast')}<span><b>Creature.</b>${v===1?' Only hunters bring it.':v===2?' It lives in the last city.':''} A deck can be full of them.</span></p>`;
  return kd.map((q,i)=>`<p class="kdl">${ksig(q)}<span><b>${q==='forged'?'Forged creature':KINDS[q].n}.</b> ${roomSay(q)}: ${ofKind(D.c,q)||'none'} in this one.</span></p>`).join('')}
const haveSay=(o,i)=>o<2?i?'It’s in this deck.':'You have one. It’s not in this deck.':i>=o?'Both of yours are in this deck.':i?'You have two, one of them in this deck.':'You have two, neither in this deck.';
// ---------- a deck around one card ----------
const aroundFams=k=>{const P=planOf(k),L=P.f.slice(0,2);if(L.length<2){const f=FK.filter(f=>f!==L[0]).map(f=>[f,CK.filter(q=>CR[q].f===f&&!isApex(q)).reduce((n,q)=>n+Math.min(2,owned(q)),0)]).sort((a,b)=>b[1]-a[1])[0];L.push(f[0])}return L};
ACT.around=k=>{V.onClose=null;const c=cardFrom(k),[a,b]=aroundFams(k),n=META.decks.length<6;sheet(`<h2>A deck around ${esc(cardName(c))}</h2><div class="trd">${cd(k,Math.min(92,W*.24))}<div><p>The game adds the best you own of ${badge(a)} ${FAMS[a].n} and ${badge(b)} ${FAMS[b].n}${planOf(k).t?': of all bloodlines that one carries it best':''}.</p>${n?'':'<p class="sml">You have six decks, so it takes the place of the one you’re using.</p>'}</div></div><div class="brow">${btn('Leave it','close','bone')}${btn(n?'New deck':'Fill this one','aroundgo','green',esc(k))}</div>`,{k:'around '+k})};
ACT.aroundgo=k=>{const c=cardFrom(k),f=aroundFams(k),P=planOf(k),own=owned(k);let D=curDeck(),was=null;if(META.decks.length<6){META.decks.push({n:cardName(c).slice(0,20),c:[]});pickDeck(META.decks.length-1);D=curDeck()}else{was={D,c:D.c.slice(),w:D.w};delete D.w}D.c=Array(Math.min(own,isApex(k)||k[0]==='#'?1:2)).fill(k);autoFill(D,null,{...P,f});if(was)V.was={...was,now:D.c.join()};if(D.dare)META.back=null;CF.tab='';closeSheet();sfx('mixs');screen('cards')};
// ---------- what a rival fights with ----------
// The bloodlines of a deck, the biggest first, with what each of them is after
function bloodRow(deck){const n=clayCount(deck),L=FK.filter(f=>n[f]).sort((a,b)=>n[b]-n[a]),A=L.filter(f=>n[f]>=4).slice(0,2);if(!L.length)return'';const top=A.length?A:[L[0]];return`<div class="blr"><em>Their blood</em>${L.slice(0,4).map(f=>`<span>${badge(f)}<b>${n[f]}</b></span>`).join('')}</div>${top.map(f=>`<p class="sml blg"><b>${FAMS[f].n}.</b> ${esc(FAMS[f].goal)}</p>`).join('')}`}
