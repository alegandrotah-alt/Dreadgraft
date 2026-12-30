// ---------- after a loss: how near it was; during a duel: your best try as a mark on their core ----------
const ORD=['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'],cap1=t=>t.charAt(0).toUpperCase()+t.slice(1);
const pcOf=b=>Math.min(99,Math.floor(b*100+.001));
// one bar: the dark part is broken, the red part still burned, the mark is your best try before this one
function nearHTML(r){const q=r&&r.near;if(!q)return'';if(q.win)return`<p class="cen nrw">At your ${ORD[q.n]||q.n+'th'} try.</p>`;
  const its=r.mode==='hunt'||r.mode==='lair'?'its':'their',far=q.b>=.9,better=q.was!=null&&q.b>q.was+.004,cnt=Math.ceil(q.left/q.u-.02),tot=Math.round(q.max/q.u);
  const a=q.u>1?`${far||cnt<=2?`${cap1(numw(cnt))} more and it was done.`:`${cap1(numw(cnt))} of ${numw(tot)} were left.`}`:far?`<b>${th_(q.left)}</b> more and ${its} core was gone.`:`${cap1(its)} core still held <b>${th_(q.left)}</b> of ${th_(q.max)}.`;
  const b=q.was==null?'':better?'Your best try so far.':q.b<q.was-.004?q.u>1?`Your best try left ${numw(Math.ceil(q.wl/q.u-.02))}.`:`Your best try left ${th_(q.wl)}.`:'As near as your best try.';
  return`<div class="nearb${far?' far':''}"><p>${a}</p><div class="nrb" style="--b:${q.b.toFixed(4)}"><i></i>${q.was!=null?`<s style="left:${(q.was*100).toFixed(1)}%"></s>`:''}</div>${b?`<small>${better?ic('up'):`<u></u>`}${b}</small>`:''}</div>`}
// two losses against the same one: the offer from their page stands here as well, so nobody has to look for it
const thickR=r=>{if(!r||r.win||!r.near)return'';const id=r.mode==='story'?r.fl?null:r.id:r.wid;return id&&((META.lost||{})[id]||0)>=2?`<div class="chips cen"><button class="chip ${META.thick===id?'on':''}" data-a="rthick" data-x="${id}">${ic(META.thick===id?'ok':'plus')} A thicker core for you: +${THICK}</button></div>`:''};
ACT.rthick=id=>{META.thick=META.thick===id?null:id;save();refresh()};
// on the page of somebody you haven't beaten
const bestRow=k=>{const q=tryAt(k);return q?`<div class="tr"><em>Your best try:</em> ${pcOf(q.b)}% of their core, in ${q.n===1?'one try':q.n+' tries'}</div>`:''};
// after a slam: how far ahead of that best try you are, in numbers. It speaks only when it knows something, and once it has gone past what the best try ever broke, that's the news
function raceSay(g){if(g.D.over!=null)return;const q=tryOf(g);if(!q||g.o.unit>1)return;const n=g.D.round,P=g.D.side[1],now=P.pot/P.max,a=ghostAt(g,n),x=Q.pot[1].x,y=Q.pot[1].y-Q.pot[1].h*.55;
  if(1-now>q.b+.004){if(!g.past){g.past=1;tag('Further than ever',x,y,{l:2.1,px:15,col:MINE});sfx('mend',{v:.5})}return}
  if(a==null)return;const d=Math.round((a-now)*P.max/50)*50;if(Math.abs(d)<50)return;tag(d>0?`${th_(d)} ahead of your best try`:`${th_(-d)} behind your best try`,x,y,{l:1.9,px:13,col:d>0?MINE:'#ffb0a0'})}
// under the number of their core: what is left of it, and as a pale mark, where your best try had it by now
function raceBar(c,P,x,y,w){const g=G;if(!g||g.o.unit>1)return;const n=V.phase==='slam'||V.phase==='over'?g.D.round:g.D.round-1,a=ghostAt(g,n);if(a==null)return;const h=4,L=x-w/2,v=clamp(P.sv/P.max,0,1);c.save();c.fillStyle='rgba(6,4,9,.86)';c.fillRect(L-1.5,y-1.5,w+3,h+3);c.fillStyle='#3a1510';c.fillRect(L,y,w,h);c.fillStyle='#ff4a32';c.fillRect(L,y,w*v,h);const m=L+w*a;c.fillStyle='rgba(6,4,9,.9)';c.fillRect(m-2.5,y-4,5,h+8);c.fillStyle='#dff0ff';c.fillRect(m-1.25,y-3,2.5,h+6);c.restore()}
