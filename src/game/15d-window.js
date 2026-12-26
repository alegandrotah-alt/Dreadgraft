// ---------- the window: tonight's three visitors ----------
const tonight=()=>{const d=dayNo();if(!META.vis||META.vis.d!==d)META.vis={d,w:0,st:0};return META.vis};
const visWon=i=>!!(tonight().w>>i&1),visN=()=>[0,1,2].filter(visWon).length;
// who looks in through the window at home: the first one you haven't beaten, or all done and somebody wants to stay
const atWindow=()=>{if(!visOn())return null;const q=tonight();if(q.st)return null;const i=[0,1,2].find(i=>!visWon(i));return visitors(q.d)[i==null?q.d%3:i]};
const anA=n=>(/^[aeiou]/i.test(n)?'an ':'a ')+n;
// the first room of the studio is the window
function windowRoom(){if(!visOn())return'';const q=tonight(),n=visN();return`<section class="pap room win" id="roomw"><div class="rh"><h2>At the gate</h2><span class="cnt">${n}/3</span></div><p>${q.st?'The gate is quiet. Three others come tomorrow.':n===3?'You broke all three cores. One of them will serve you.':'Three hunters a night. Each leaves you a creature you can’t find anywhere else. Beat all three and one of them serves you for good.'}</p><div class="rvs r3">${visitors(q.d).map(v=>`<button class="rvb vis ${visWon(v.i)?'done':''}" data-a="visit" data-x="${v.i}">${fg(v.look,84,{wear:v.wear,live:1})}<span>${esc(v.full)}</span><em>${VTIME[v.i]}</em>${visWon(v.i)?`<i class="tick">${ic('ok')}</i>`:''}</button>`).join('')}</div>${n===3&&!q.st?`<div class="brow">${btn('Who will serve?','vstay','gold')}</div>`:''}</section>`}
ACT.knock=()=>{V.toWin=1;screen('map')};
ACT.visit=i=>{deckBack();visitSheet(+i)};
ACT.vfill=i=>{const v=visitors(tonight().d)[+i];dareDeck(v.rule);visitSheet(+i)};
function visitSheet(i){const v=visitors(tonight().d)[i],D=curDeck(),bad=deckOk(D),o=visitDuel(v,{deck:deckCards(D),w:deckW(D)}),k=v.rule,won=visWon(i),bo=o.b.bonus||bonusOf(o.b.deck),have=owned(v.g),n=cardName(card(v.g));
  sheet(`<div class="rs"><div class="cen rvh">${fg(v.look,figS(),{wear:v.wear,live:1,now:1})}</div><div class="rt"><h2 class="cen">${esc(v.full)}</h2><p class="cen">${esc(won?v.lose:v.hi)}</p>
   <div class="gift"><button data-a="card" data-x="${v.g}" aria-label="${esc(n)}">${cd(v.g,56)}</button><div><b>${won?'Left you':have>=COPIES?'Has':'Brings'} ${esc(anA(n))}</b>${won?'':shardIc('+'+(VPAY[i]+(have>=COPIES?20:0)))}<p>${esc(TRICKS[CR[v.g].t].d(CR[v.g].n))}${!won&&have>=COPIES?' You have two of these.':''}</p></div></div>
   ${k?`<div class="mx gold"><b>${esc(RULES[k].n)}.</b> ${esc(RULES[k].d)}${k==='dip'||k==='swap'?'':`<div class="drp"><button class="lnk" data-a="vfill" data-x="${i}">Fill a deck for it</button></div>`}</div>`:''}${k==='upside'||k==='echo'?'':o.tiles.map((t,l)=>t?`<div class="mx" style="background:${TILECOL[t]}55"><b>${['Left','Middle','Right'][l]}: ${esc(TILES[t].n)}.</b> ${esc(TILES[t].d)}</div>`:'').join('')}
   <div class="tr2">${Object.entries(bo).map(([f,l])=>bonusLine(f,l,1)).join('')}${o.b.w?wonRow(o.b.w,1):''}<div class="tr"><em>Cores:</em> theirs ${o.b.pot}, yours ${o.a.pot}</div></div><div class="brow">${k==='dip'?'':btn(`<span>${esc(D.n)}<small>${bad||'change deck'}</small></span>`,'go','bone','cards')}${btn(won?'Once more':'Duel','vduel','red',i,bad&&k!=='dip'?'disabled':'')}</div></div></div>`,{cls:'wide'})}
ACT.vduel=i=>{i=+i;closeSheet();const k=deckOk(curDeck()),v=visitors(tonight().d)[i];if(k&&v.rule!=='dip'){toast('This deck has '+k+'.');screen('cards');return}const o=visitDuel(v,{deck:deckCards(curDeck()),w:deckW(curDeck())});o.vis.again=visWon(i)?1:0;startDuel({...o,onEnd:visitEnd})};
function visitEnd(win,g){const q=g.o.vis,t=tonight(),same=t.d===q.day,first=win&&!q.again&&!(same&&visWon(q.i)),got=[];let gift=null,sh=win?15:5;META.duel=null;META.stats.duels++;if(win){META.stats.wins++;sfx('win')}else sfx('lose');
  if(first){sh=VPAY[q.i];META.vn=(META.vn||0)+1;if(same)t.w|=1<<q.i;if(owned(q.g)<COPIES){gainCard(q.g);gift=q.g}else{sh+=20;got.push(`You have two ${cardName(card(q.g))}s already, so there are 20 shards more.`)}}
  const stay=same&&t.w===7&&!t.st;if(first&&stay)got.push('You broke all three cores. One of them will serve you.');
  META.shards+=sh;RES={win,id:null,who:{parts:q.look,wear:q.wear},sh,line:win?q.lose:q.win,got,gift,mash:win||g.best.length?topMash(g):null,tip:win?'':lossTip(g),mode:'visit',vi:same?q.i:null,stay};endFeats(win,g);save();screen('result')}
ACT.vagain=i=>{RES=null;ACT.vduel(i)};
// all three beaten: one of them becomes a card of yours, name, hat and all
ACT.vstay=()=>{const q=tonight();if(q.w!==7||q.st){refresh();return}V.vk=null;const w=pkW();sheet(`<h2 class="cen">Who will serve?</h2><p class="cen">One of them becomes a forged creature of yours, name, trophies and all. The others may leave.</p><div class="pk3">${visitors(q.d).map(v=>`<button class="pk" data-a="vpick" data-x="${v.i}">${cd(stayer(v),w)}</button>`).join('')}</div><div id="pkd"></div>`)};
const stayer=v=>{const c=fired(v.look,partsPow(v.look));return{m:c.m,p:c.p,name:v.n,wear:v.wear.slice()}};
ACT.vpick=i=>{const v=visitors(tonight().d)[+i];if(V.vk===i){ACT.vkeep(i);return}V.vk=i;$('sheet').querySelectorAll('.pk').forEach(e=>e.classList.toggle('on',e.dataset.x===i));$('pkd').innerHTML=cardText(stayer(v))+`<div class="brow">${btn(`${esc(v.n)} will serve`,'vkeep','green',i)}</div>`;$('pkd').scrollIntoView({block:'nearest'})};
ACT.vkeep=i=>{const q=tonight(),v=visitors(q.d)[+i];if(q.w!==7||q.st)return;if(META.kiln.length>=40){toast('There’s no room for more forged creatures. Break one up first.');return}const id=META.kid++,c={id,...stayer(v)};META.kiln.push(c);q.st=1;STAGE.key='';if(RES)RES.stay=false;save();sfx('fire');buzz(40);
  sheet(`<div class="cen">${cd(c,bigW(),{full:1})}</div><h2 class="cen">${esc(v.n)} kneels</h2><p class="cen">You’ll find ${esc(v.n)} with your forged creatures. The other two are gone by dawn.</p><div class="brow">${btn('Good','close','green')}</div>`);V.onClose=()=>{V.toWin=1;screen('map')}};
// ---------- at home: somebody looks in ----------
const winBox=()=>{const ty=V.stageY,p=Q.port;return{x:W*(p?.5:.29),y:ty*.52,w:p?Math.min(W*.86,H*.62):W*.50,h:ty*(p?.80:.86)}};
const peekAt=()=>{const b=winBox(),S=stageS()*(Q.port?1.22:1.06);return{x:b.x+b.w*(Q.port?-.235:.205),y:b.y+b.h/2-7,S,b}};
function drawPeek(c){const v=V.peek;if(!v)return;const f=fig(v.look,{wear:v.wear}),p=peekAt(),b=p.b,t=NOW/1000;if(!figReady(f)){V.peekT=null;return}if(V.peekT==null){V.peekT=NOW;if(NOW-(V.knT??-1e9)>45000){V.knT=NOW;setTimeout(()=>{if(SCR==='home'&&V.peek)sfx('knock')},900)}}const up=RM()?1:EASE.back(clamp((NOW-V.peekT-250)/520,0,1)),q=(NOW-V.peekT)/1000-.92,u=q<0?9:q%6,kn=RM()||u>.62?0:Math.abs(Math.sin(u/.31*Math.PI)),fr=['i0','i0','i1','i1','i0','shut','i3','i0'][(NOW/190|0)%8];
  c.save();c.beginPath();c.rect(b.x-b.w/2+7,b.y-b.h/2+7,b.w-14,b.h-14);c.clip();drawFig(c,f,RM()?'i0':fr,p.x,p.y+p.S*(.66+1.7*(1-up))-kn*p.S*.10,p.S);
  // breath on the glass
  if(!RM()){const a=.5+.5*Math.sin(t*1.7);c.fillStyle=`rgba(235,245,255,${(.05+.13*a)*up})`;c.beginPath();c.ellipse(p.x+p.S*.10,p.y-p.S*.50,p.S*(.42+.16*a),p.S*(.26+.12*a),0,0,7);c.fill()}
  c.restore()}
// a note on the glass beside them; it is the button
const peekTag=()=>{const v=atWindow();if(!v)return'';const n=3-visN();return`<button class="pap knk" data-a="knock"><b>${n?'Knock, knock!':'Spare me.'}</b><span>${n?`${n===3?'Three':n===2?'Two':'One'} at the gate`:'Pick one of the three'}</span><i></i></button>`};
function placePeek(el){const e=el.querySelector('.knk');V.peek=e?atWindow():null;V.peekT=null;if(!e)return;const p=peekAt(),lg=el.querySelector('.logo').getBoundingClientRect().bottom+3;let h=e.offsetHeight,y=p.y-p.S*.74-h/2;
  if(y<lg&&p.y-h<lg){e.classList.add('sm');h=e.offsetHeight;y=p.y-h-2} // little room under the name of the game: one line
  const w=e.offsetWidth,x=Q.port?p.x+p.S*.98:p.x-p.S*.86-w;e.style.left=clamp(x,8,W-w-8)+'px';e.style.top=Math.max(y,lg)+'px'}
