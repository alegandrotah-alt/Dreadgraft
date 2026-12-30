// ---------- the last slam, told lane by lane ----------
// A slam does many things in a few seconds. tale() reads its events once more and sorts them: what every creature gained and lost, and why, who won each lane, and what
// reached the cores. Nothing here changes a duel, and it needs no screen.
const crName=c=>c.name||(c.egg?'An egg':c.beast||c.head?mashName(c.parts):c.lamb?'Thrall':c.sprout&&!c.copy?(c.parts[0]==='mole'?'Husk':'Restless dead'):mashName(c.parts));
const LANEN=['Left lane','Middle lane','Right lane'];
function tale(ev,round){const L=LANEN.map(()=>({pair:null,gone:[null,null],out:[],rel:[null,null],mix:[[],[]]})),core=[{d:0,why:[],cr:0},{d:0,why:[],cr:0}],by={},at=[[null,null,null],[null,null,null]],say=[];let cause=null,over=null;
  const add=(A,t,n,g)=>{const q=A.find(q=>q.t===t&&(q.n<0)===(n<0));if(q){q.n+=n;q.x++}else A.push({t,n,x:1,g})},note=(r,t)=>{if(r&&!r.ch.some(q=>q.t===t))r.ch.push({t,n:0,x:1})};
  const rec=(c,s,l)=>{const r={id:c.id,s,l,parts:looks(c).slice(),wear:c.wear,n:crName(c),sprout:!!c.sprout,p0:c.pow,p:c.pow,pc:null,ch:[],aft:[],fate:''};by[c.id]=r;at[s][l]=r;return r};
  const why=e=>{const w=e.why;if(w==='dent')return'Wound';if(w==='heir')return HEARTS.gloom.n;if(w==='wood')return HEARTS.moss.n;if(BONUS[w]&&BONUS[w].n)return BONUS[w].n;if(w==='glaze')return'Brand';if(w==='free')return'Broke its chains';if(w==='spores')return'Spores';if(w==='amber')return MIXES['moss stone'].n;if(w==='tile')return'The altar';if(w==='egg')return'Struck';if(w==='wonder'&&!cause)return'Engine';if(TRICKS[w]&&w!=='none')return TRICKS[w].n;return cause||''};
  for(const e of ev){const T=e.t,r=e.id!=null?by[e.id]:null;
    if(T==='up'){if(e.rows)for(let s=0;s<2;s++)for(let l=0;l<3;l++)if(e.rows[s][l])rec(e.rows[s][l],s,l)}
    else if(T==='tool'){cause=TOOLS[e.k].n;L[e.l].rel[e.s]=e.k}else if(T==='mix'){cause=MIXES[e.k].n;L[e.l].mix[e.s].push(e.k)}else if(T==='trick')cause=TRICKS[e.k].n;else if(T==='bonus')cause=e.h?HEARTS[e.k].n:BONUS[e.k].n;else if(T==='rule')cause=RULES[e.k]?RULES[e.k].n:'';
    else if(T==='wonder'){cause=WONDERS[e.k].n;say.push(`${e.s?'Their':'Your'} engine woke: ${WONDERS[e.k].n}.`)}
    // what the regions and the beasts do on their own
    else if(T==='lamp')cause=RULES.lamps.n;else if(T==='tram')cause='The war train';else if(T==='fist')cause='Its blow';else if(T==='gulp')cause='Its maw';else if(T==='fort')cause=FORTUNES[e.k].n;else if(T==='find')cause='What lay there';
    else if(T==='hatch'){const q=at[1][e.l];if(q){add(q.pc==null?q.ch:q.aft,'Hatched',e.cr.pow-q.p);q.p=e.cr.pow;q.parts=e.cr.parts.slice();q.n=crName(e.cr)}}
    else if(T==='trade'){[e.a,e.b].forEach((id,s)=>{const q=id!=null?by[id]||null:null;at[s][e.l]=q;if(q){q.s=s;q.aft.push({t:'Changed sides',n:0,x:1})}})}
    else if(T==='pow'){if(r){r.p=e.v;add(r.pc==null?r.ch:r.aft,why(e),e.d)}}
    else if(T==='hushed')note(r,'Silenced');else if(T==='safe')note(r||at[e.s][e.l],'Untouchable');else if(T==='armour')note(r,'Heavy armour');else if(T==='spark')note(r,'Closed a contact');else if(T==='held')note(r,'Shackled');else if(T==='pin')note(r,'Pinned');else if(T==='copy')note(r,'Took over a skill');
    else if(T==='move'){const R=e.row.map(id=>id!=null?by[id]||null:null);at[e.s]=R;R.forEach((q,l)=>{if(q)q.l=l})}
    else if(T==='shift'){at[e.s][e.l]=null;at[e.s][e.j]=r;if(r)r.l=e.j}
    else if(T==='spawn'){const q=rec(e.cr,e.s,e.l);q.new=1}
    else if(T==='shape'){const q=by[e.cr.id];if(q)q.parts=looks(e.cr).slice()}
    else if(T==='bind'){if(e.n<e.of)say.push(`${e.s?'Their':'Your'} ${CR[e.k].a+CR[e.k].b}: ${numK(e.n)} of ${numK(e.of)}.`)}
    else if(T==='save'){const c=core[e.s];c.d+=e.d;add(c.why,'It bled for you',e.d)}
    else if(T==='free'){const q=e.cr&&by[e.cr.id];if(q)q.parts=looks(e.cr).slice();say.push(`${e.s?'Their':'Your'} ${CR[e.k].a+CR[e.k].b} broke its chains${e.l<0?` and came to ${e.s?'their':'your'} hand`:''}.`)}
    else if(T==='clash'||T==='hit'){const a=at[0][e.l],b=at[1][e.l],q=L[e.l];q.pair=[a,b];for(const c of[a,b])if(c&&c.pc==null)c.pc=c.p;q.out.push(T==='clash'?{k:'clash',w:e.win,bang:e.bang}:{k:'hit',s:e.s,g:e.ghost});cause=null}
    else if(T==='smash'){const q=L[e.l];q.pair=[at[0][e.l],at[1][e.l]];for(const c of q.pair)if(c&&c.pc==null)c.pc=c.p;q.out.push({k:'egg'})}
    else if(T==='splat'||T==='leave'){if(r){const l=r.l;r.dead=1;if(r.pc==null)r.fate=T==='leave'?'Back in the hand':e.why==='drown'?'Drowned':'Gone before the clash';if(at[r.s][l]===r)at[r.s][l]=null;if(!L[l].gone[r.s])L[l].gone[r.s]=r}}
    else if(T==='wall')L[e.l].out.push({k:'wall',s:e.s});else if(T==='smoke')L[e.l].out.push({k:'smoke'});
    else if(T==='guard')add(core[e.s].why,'Ward held back',e.d,1);else if(T==='crust'){if(e.d)add(core[e.s].why,'Bounced off',e.d,1)}
    else if(T==='pot'){const c=core[e.s],w=e.why==='gate'?'The gate gives way':e.why==='hit'&&e.from&&e.from.l!=null?LANEN[e.from.l]:e.why==='dark'?'The dying light':cause||(e.why==='mend'?'Mended':'Burned');c.d+=e.d;add(c.why,w,e.d)}
    else if(T==='crack')core[e.s].cr=e.n;else if(T==='over')over=e.win}
  return{round,over,say,core,at,lanes:L.map((q,l)=>({c:[0,1].map(s=>q.pair&&q.pair[s]||q.gone[s]||at[s][l]),out:q.out,rel:q.rel,mix:q.mix}))}}
// ---------- on the screen ----------
const sgn=n=>(n>0?'+':'−')+Math.abs(n);
function taleHTML(T){const foe=T.foe||'Their core',side=(c,s)=>{if(!c)return`<div class="tlc no"><p>${s?'Nobody opposite':'Nobody of yours'}</p></div>`;const p=c.pc==null?c.p:c.pc;return`<div class="tlc"><div class="tlh">${fg(c.parts,46,{wear:c.wear,still:1,f:c.fate?'ow':undefined})}<div><b>${nameHTML(c.n)}</b><em>${c.p0===p?p:`${c.p0} <i>${ic('back')}</i> ${p}`}</em></div></div>${c.ch.map(q=>`<p class="${q.n>0?'gain':q.n<0?'lost':''}">${q.n?`<b>${sgn(q.n)}</b> `:''}${esc(q.t)}${q.x>1&&q.n?` ×${q.x}`:''}</p>`).join('')}${c.fate?`<p class="lost">${c.fate}</p>`:''}${c.aft.map(q=>`<p class="aft">${q.n?`<b>${sgn(q.n)}</b> `:''}${esc(q.t)}</p>`).join('')}</div>`};
  const hitOf=(s,l)=>{const w=T.core[s].why.find(q=>q.t===LANEN[l]);return w?-w.n:0},res=(q,l)=>{const o=q.out,c=o.find(x=>x.k==='clash'),h=o.filter(x=>x.k==='hit'),w=o.find(x=>x.k==='wall'),n0=hitOf(0,l),n1=hitOf(1,l),thr=(n,c)=>n?`, and ${n} went on to ${c} core`:w?', but nothing got past':'';if(o.some(x=>x.k==='egg'))return['It struck at the egg',''];if(c)return c.w<0?['They crushed each other','']:c.w?[`Theirs crushed yours${thr(n0,'your')}`,'bad']:[`Yours crushed theirs${thr(n1,'their')}`,'good'];
    if(h.length>1||h[0]&&h[0].g)return['They went past each other','' ];if(h[0])return h[0].s?[w||!n0?'Theirs struck, but nothing got past':`Theirs hit your core for ${n0}`,n0?'bad':'']:[w||!n1?'Yours struck, but nothing got past':`Yours hit their core for ${n1}`,n1?'good':''];return[q.c[0]||q.c[1]?'Nobody struck here':'Empty','']};
  const coreHTML=(s,n)=>{const c=T.core[s],l=c.why.map(q=>`${esc(q.t)} ${Math.abs(q.n)}`).join(', ');return`<div class="tlk ${s?'th':'my'}"><b>${n}</b><strong class="${c.d<0?'lost':c.d>0?'gain':''}">${c.d?sgn(c.d):'0'}</strong><p>${l||'Not a scratch'}${c.cr?'. It cracked: one more card.':''}</p></div>`};
  return`<div class="tlks">${coreHTML(0,'Your core')}${coreHTML(1,esc(foe))}</div><div class="tll">${T.say.map(t=>`<p class="bkt">${esc(t)}</p>`).join('')}${T.lanes.map((q,l)=>{if(!q.c[0]&&!q.c[1])return'';const[r,c]=res(q,l),x=[0,1].flatMap(s=>(q.rel[s]?[`<span>${ksig('relic',15)} ${esc(TOOLS[q.rel[s]].n)}${s?' (theirs)':''}</span>`]:[]).concat(q.mix[s].map(k=>`<span>${badge(k.split(' ')[0])}${badge(k.split(' ')[1])} ${esc(MIXES[k].n)}${s?' (theirs)':''}</span>`)));return`<section class="tl3"><h3>${LANEN[l]}</h3><p class="tlr ${c}">${r}.</p>${x.length?`<div class="tlx">${x.join('')}</div>`:''}<div class="tl2">${side(q.c[0],0)}${side(q.c[1],1)}</div></section>`}).join('')}</div>`}
ACT.tale=x=>{const T=G?G.flip&&G.taleB||G.tale:V.tale;if(!T)return;const p=V.sheetK==='Pause';sheet(`<div class="bkh"><h2>What happened in round ${T.round}</h2></div><div class="bkb tlb">${taleHTML(T)}</div>`,{k:'tale',cls:'bk tl'});if(G&&V.phase!=='over')V.paused=p?1:0;
  // an execution or a lock that held: back to the page it was opened from
  if(x)V.onClose=()=>{if(x[0]==='v')lockHeld(x.slice(1));else stillStands(+x)}};
// after a defeat: why it went the way it did
const taleLink=(x='')=>V.tale&&(V.tale.over!=null||G)?`<p class="cen"><button class="lnk" data-a="tale" data-x="${x}">What happened in the last slam?</button></p>`:'';
