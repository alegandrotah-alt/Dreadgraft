// ---------- inside Claude: the page may save pictures, and it keeps the game with the player's account, so another device can go on with it ----------
// Everywhere else (the app, the web version) none of this exists and the game lives on the device alone.
const CLOUD={doc:null,busy:0,dirty:0,dl:null};
async function openCloud(){const C=window.claude;if(!C||!C.use)return;C.use('downloads').then(d=>{CLOUD.dl=d}).catch(()=>{});
  try{const[db,user]=await Promise.all([C.use('db'),C.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;const doc=db.doc('data/users/'+id+'/game');let s=null;
    // only an answer from the store itself counts: an old copy or a timeout says nothing
    for(let i=0;i<4;i++){try{s=await doc.get();if(!(s.metadata&&s.metadata.fromCache))break;s=null}catch(e){s=null}await new Promise(r=>setTimeout(r,2500*(i+1)))}
    if(!s)return;let m=null;if(s.exists)try{m=JSON.parse(s.data().m)}catch(e){m=null}
    if(m&&m.own&&m.decks){const mine=progress(META),its=progress(m),same=m.born===META.born;
      if(outranks(m,META)){while(G||!$('sheet').hidden||SCR==='result')await new Promise(r=>setTimeout(r,400));if(outranks(m,META))takeCloud(m);else if(!same&&its>0)await askCloud(m)}else if(!same&&its>0&&mine>0&&m.t>(META.t||0)-864e5*400)await askCloud(m)}
    CLOUD.doc=doc;if(progress(META)>0||META.wiped)CLOUD.dirty=1;setInterval(pushCloud,12000)}catch(e){}}
function takeCloud(m){META=cleanMeta(m);takeSet(m);STAGE.key='';RES=null;comeBack();save(1);toast('Your game from before is back.')}
// two games that both have begun: nobody but the player can say which one goes on
const askCloud=(m,by='Kept with your account')=>new Promise(r=>{const line=gameLine;const show=()=>{if(G||!$('sheet').hidden){setTimeout(show,1500);return}sheet(`<h2>Two games found</h2><p><b>${by}:</b> ${line(m)}.</p><p><b>Begun here:</b> ${line(META)}.</p><p>Which one do you want to go on with? The other one will be gone.</p><div class="brow">${btn('The one here','cl0','bone')}${btn('The kept one','cl1','green')}</div>`,{keep:1});V.cl=v=>{closeSheet(1);if(v)takeCloud(m);r()}};show()});
ACT.cl0=()=>V.cl&&V.cl(0);ACT.cl1=()=>V.cl&&V.cl(1);
// one write at a time, and only when something changed
async function pushCloud(){if(!CLOUD.doc||CLOUD.busy||!CLOUD.dirty||!META||progress(META)===0&&!META.wiped)return;CLOUD.busy=1;CLOUD.dirty=0;try{const m=JSON.stringify(META);if(m.length<200000)await CLOUD.doc.set({v:1,t:META.t||0,m})}catch(e){if(e&&/invalid|not_granted|disabled|removed|revoked|quota/.test(e.code||''))CLOUD.doc=null;else CLOUD.dirty=1}CLOUD.busy=0}
async function savePicture(f){if(VAULT.p&&VAULT.p.picture)try{const r=await VAULT.p.picture({name:f.name,data:b64(new Uint8Array(await f.arrayBuffer()))});if(r&&r.ok){toast('It’s in your gallery.');return}}catch(e){}if(VAULT.p){giveFile(f.name,'',f);return}try{await CLOUD.dl.save({filename:f.name,data:f})}catch(e){if(e&&e.code!=='declined')toast('Hold the picture to keep it.')}}
