// ---------- inside Claude: the page may save pictures, and it keeps the game with the player's account, so another device can go on with it ----------
// Everywhere else (the app, the web version) none of this exists and the game lives on the device alone.
const CLOUD={doc:null,busy:0,dirty:0,dl:null};
const progress=m=>Object.keys(m.beat||{}).length*20+(m.kiln||[]).length*3+(m.stats?m.stats.duels:0)+Object.keys(m.mixes||{}).length+Object.keys(m.puz||{}).length+(m.vn||0)*4+(m.dr?sum(Object.values(m.dr).map(q=>(q&1)+(q>>1&1)+(q>>2&1))):sum(Object.values(m.fl||{})))*4;
async function openCloud(){const C=window.claude;if(!C||!C.use)return;C.use('downloads').then(d=>{CLOUD.dl=d}).catch(()=>{});
  try{const[db,user]=await Promise.all([C.use('db'),C.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;const doc=db.doc('data/users/'+id+'/game');let s=null;
    // only an answer from the store itself counts: an old copy or a timeout says nothing
    for(let i=0;i<4;i++){try{s=await doc.get();if(!(s.metadata&&s.metadata.fromCache))break;s=null}catch(e){s=null}await new Promise(r=>setTimeout(r,2500*(i+1)))}
    if(!s)return;let m=null;if(s.exists)try{m=JSON.parse(s.data().m)}catch(e){m=null}
    if(m&&m.own&&m.decks){const mine=progress(META),its=progress(m),same=m.born===META.born;
      if(same?(m.t||0)>(META.t||0)+1500&&its>=mine:mine===0&&its>0)takeCloud(m);else if(!same&&its>0&&mine>0&&m.t>(META.t||0)-864e5*400)await askCloud(m)}
    CLOUD.doc=doc;if(progress(META)>0)CLOUD.dirty=1;setInterval(pushCloud,12000)}catch(e){}}
function takeCloud(m){if(G)return;META=cleanMeta(m);STAGE.key='';save(1);if(SCR!=='result')screen('home');toast('Your game from before is back.')}
const askCloud=m=>new Promise(r=>{const line=q=>`${Object.keys(q.beat||{}).length} rivals beaten, ${(q.kiln||[]).length} creatures fired`;const show=()=>{if(G||!$('sheet').hidden){setTimeout(show,1500);return}sheet(`<h2>Two games found</h2><p><b>On this device:</b> ${line(META)}.</p><p><b>With your account:</b> ${line(m)}.</p><p>Which one do you want to go on with? The other one will be gone.</p><div class="brow">${btn('This device','cl0','bone')}${btn('My account','cl1','green')}</div>`,{keep:1});V.cl=v=>{closeSheet(1);if(v)takeCloud(m);r()}};show()});
ACT.cl0=()=>V.cl&&V.cl(0);ACT.cl1=()=>V.cl&&V.cl(1);
// one write at a time, and only when something changed
async function pushCloud(){if(!CLOUD.doc||CLOUD.busy||!CLOUD.dirty||!META||progress(META)===0)return;CLOUD.busy=1;CLOUD.dirty=0;try{const m=JSON.stringify(META);if(m.length<200000)await CLOUD.doc.set({v:1,t:META.t||0,m})}catch(e){if(e&&/invalid|not_granted|disabled|removed|revoked|quota/.test(e.code||''))CLOUD.doc=null;else CLOUD.dirty=1}CLOUD.busy=0}
async function savePicture(f){try{await CLOUD.dl.save({filename:f.name,data:f})}catch(e){if(e&&e.code!=='declined')toast('Hold the picture to keep it.')}}
