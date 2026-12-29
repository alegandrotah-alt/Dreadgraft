// ---------- chains: what an apex has to do before it fights at full strength ----------
// You are a binder: whatever you bring home from a lair fights in chains. Each chain asks for something of its own. At the end of the round in which that is done it bursts, once a duel,
// and the apex stays free until the duel is over: FREEP more power, a stronger skill, another body. If it isn't in the arena at that moment, it comes to your hand.
// by: what counts. it: only what it does itself (without: everything of yours counts, wherever its card lies). need: how much. links: how many links the chain shows. t, n: its skill once it's free
const bare=k=>k.split(':')[0]; // name:u is the body without chains
const NWORD=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'],FREEP=300,numK=n=>String(n).replace(/\B(?=(\d{3})+$)/g,',');
const BIND={
 elder:{by:'gain',need:2500,links:5,ask:n=>`Your creatures have to gain ${n} power.`,t:'symb2',n:150},
 bell:{by:'toll',it:1,need:1,links:1,ask:()=>'It has to toll once.',t:'toll2',n:300},
 hydra:{by:'slain',it:1,need:1,links:1,ask:()=>'It has to be slain once.',t:'heads2',n:500},
 slag:{by:'burn',need:1000,links:4,ask:n=>`The rival’s core has to lose ${n} to fire.`,t:'melt2',n:1},
 orb:{by:'laid',need:10,links:5,ask:(n,w)=>`You have to lay ${w.toLowerCase()} cards.`,t:'surge2',n:200},
 axe:{by:'felled',need:2,links:2,ask:(n,w)=>`${w} rival creatures have to be slain.`,t:'cleave2',n:1},
 mono:{by:'stood',it:1,need:2,links:2,ask:(n,w)=>`It has to stand through ${w.toLowerCase()} slams.`,t:'nil2',n:1},
 tyrant:{by:'reach',it:1,need:1400,links:5,ask:n=>`It has to reach ${n} power.`,t:'tyranny2',n:150},
 strider:{by:'hits',it:1,need:1,links:1,ask:()=>'It has to hit the rival’s core once.',t:'stride2',n:1},
 lamp:{by:'shrink',need:2000,links:4,ask:n=>`You have to take ${n} power off rival creatures.`,t:'glass2',n:200},
 pede:{by:'splat',need:4,links:4,ask:(n,w)=>`${w} creatures have to be slain, yours or theirs.`,t:'trophy2',n:1},
 proto:{by:'copies',it:1,need:2,links:2,ask:(n,w)=>`${w} copies of it have to rise.`,t:'clone2',n:1},
};
// what it takes on this side: an apex that leads the night can wear looser chains (apNeed)
const needOf=(k,md)=>{const n=BIND[k].need;return md&&md.apNeed?n>12?Math.round(n*2/3/50)*50:Math.ceil(n*2/3):n},needs=(k,q)=>q&&q.need||BIND[k].need,chainAsk=(k,q)=>{const n=needs(k,q);return BIND[k].ask(numK(n),NWORD[n]||numK(n))};
// which apexes a list of cards brings along, and how far each of them is
const chainsOf=(L,md)=>{let a=null;for(const c of L)for(const p of c.m||[c.c])if(BIND[p])(a=a||{})[p]={n:0,on:0,need:needOf(p,md)};return a},bears=c=>!!c&&!c.sprout&&!c.copy&&c.parts.some(p=>BIND[p]);
const freeUp=md=>FREEP+(md&&md.apFree||0);
// a creature with this apex in it, once the chains are gone
function setFree(c,k,md){if((c.free||[]).includes(k))return c;const B=BIND[k],old=CR[k].t;let hit=0;c.free=(c.free||[]).concat(k);c.tr=c.tr.map(t=>t[0]===old?(hit++,[B.t,B.n]):t);if(!hit)c.tr=c.tr.slice(0,3).concat([[B.t,B.n]]);c.pow+=freeUp(md);return c}
const freeIn=(S,c)=>{if(S.ap&&!c.sprout)for(const k of c.parts)if(S.ap[k]&&S.ap[k].on)setFree(c,k,S.md);return c};
// a list of skills the way it is once these apexes are free
const trNow=(tr,u)=>u&&u.length?u.reduce((L,k)=>L.map(t=>t[0]===CR[k].t?[BIND[k].t,BIND[k].n]:t),tr):tr;
// the parts a figure is made of: one that is free has another body
const looks=c=>c.free?c.parts.map(p=>c.free.includes(p)?p+':u':p):c.parts;
