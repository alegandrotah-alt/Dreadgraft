// ---------- the game, kept in more than one place ----------
// The page keeps two copies in the browser's storage (05-save.js). In the app there are two more, outside the page: one with Android itself
// (on disk at once, and the phone's own backup takes it along) and a text file in Documents/Dreadgraft (build 7 and before: Documents/Claymash), which stays when the app is removed.
// Anybody can also save a copy by hand and load it on another device.
// (the repository was called claymash until build 7: GitHub forwards the old name, which is what older apps ask for)
const OWNER='alegandrotah-alt',REPO=OWNER+'/Dreadgraft';
const VAULT={p:null,t:0,due:0,doc:0,dp:-1,nw:null};
const keepPlugin=()=>{const C=DOM&&window.Capacitor;return C&&C.Plugins&&C.Plugins.Keep||null};
// how far a game has come: used only to choose between two copies
const progress=m=>Object.keys(m.beat||{}).length*20+(m.kiln||[]).length*3+(m.stats?m.stats.duels:0)+Object.keys(m.mixes||{}).length+Object.keys(m.puz||{}).length+(m.vn||0)*4+Object.keys(m.hearts||{}).length*12+sum(Object.values(m.lead||{}).map(q=>q.w||0))+sum(Object.values(m.way||{}).map(b=>(b&1)*4+(b>>1&1)*4))+Object.keys(m.feats||{}).length*2+(m.dr?sum(Object.values(m.dr).map(q=>(q&1)+(q>>1&1)+(q>>2&1))):sum(Object.values(m.fl||{})))*4;
// is copy m the one to go on with, rather than mine? The same game: the later one, unless it lost something. Another game: only when mine hasn't begun (and between two that haven't, the older)
const outranks=(m,mine)=>!!m&&!!m.own&&!!m.decks&&(m.born===mine.born?(m.t||0)>(mine.t||0)+1500&&progress(m)>=progress(mine):progress(mine)===0&&!mine.wiped&&(progress(m)>0||(m.born||0)<(mine.born||0)));
const gameLine=q=>{const n=Object.keys(q.beat||{}).length,k=(q.kiln||[]).length;return`${n} rival${n===1?'':'s'} beaten, ${k} creature${k===1?'':'s'} forged`};
const soon=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
const waitMs=ms=>new Promise(r=>setTimeout(r,ms));
// what Android holds under a key. {v} is an answer (v null: nothing there), null means that it never answered. A late answer is not an empty one:
// until 30 December 2026 no answer within 2.5 s counted as nothing there, and a game that had just begun was written over the kept one
async function kept(K,key){for(let i=0;i<5;i++){try{const r=await soon(Promise.resolve(K.get({key})).then(r=>({v:r&&r.value||null})),8000);if(r)return r}catch(e){}await waitMs(400*(i+1))}return null}
// the game opens after 2.5 s at the latest; an answer that comes later is looked at when nobody is in the middle of something
async function openVault(){const K=keepPlugin();if(!K)return;await soon(settleVault(K),2500);VAULT.open=1;try{K.addListener('shared',q=>{if(typeof handed==='function')handed(q&&q.text)})}catch(e){}}
// nothing is written to Android before it's settled which game goes on (toVault does nothing without VAULT.p)
async function settleVault(K){try{const r=await kept(K,'game');if(!r)return;let m=null;if(r.v)try{m=JSON.parse(r.v)}catch(e){}
    if(m&&m.own&&m.decks){const both=()=>m.born!==META.born&&progress(m)>0&&progress(META)>0&&!META.wiped;if(!VAULT.open&&outranks(m,META)){META=cleanMeta(m);takeSet(m);VAULT.back=1}
      else if(outranks(m,META)||both()){while(!VAULT.open||SCR===''||G||!$('sheet').hidden||SCR==='result')await waitMs(400);if(outranks(m,META))takeCloud(m);else if(both())await askCloud(m,'Kept by Android')}}
    VAULT.p=K;save(1);try{K.put({key:'build',value:String(BUILD_NO||0)})}catch(e){}}catch(e){oops(e)}}
// called with every save; written at most every five seconds, and at once when the game goes to the background
function toVault(s,now){const K=VAULT.p;if(!K)return;VAULT.s=s;const go=()=>{clearTimeout(VAULT.due);VAULT.due=0;VAULT.t=Date.now();try{Promise.resolve(K.put({key:'game',value:VAULT.s})).catch(()=>{})}catch(e){}toDocs(now)};if(now||Date.now()-VAULT.t>5000)go();else if(!VAULT.due)VAULT.due=setTimeout(go,5000)}
async function toDocs(now){const n=progress(META);if(n<20||n===VAULT.dp||!now&&Date.now()-VAULT.doc<3e5)return;const was=VAULT.dp;VAULT.dp=n;VAULT.doc=Date.now();try{const r=await VAULT.p.copy({name:`Dreadgraft progress ${META.born.toString(36).slice(-4)}.txt`,text:await saveText()});VAULT.file=!!(r&&r.ok)}catch(e){VAULT.dp=was;VAULT.file=false}}
// ---------- a game as text ----------
const b64u=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},ub64=s=>{const b=atob(s.replace(/-/g,'+').replace(/_/g,'/')),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const flow=async(u,S)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
async function pack(t){const u=new TextEncoder().encode(t);if(typeof CompressionStream!=='undefined')try{return'z'+b64u(await flow(u,new CompressionStream('deflate')))}catch(e){}return'j'+b64u(u)}
async function unpack(s){const u=ub64(s.slice(1));return new TextDecoder().decode(s[0]==='z'?await flow(u,new DecompressionStream('deflate')):u)}
const SAVE_HEAD='This is your progress in Dreadgraft. To go on with it: open Dreadgraft, go to Settings, then Keep my progress, then Load a copy, and choose this file.';
async function saveText(){const p=await pack(JSON.stringify(META));return`${SAVE_HEAD}\n\n${gameLine(META)}, ${new Date().toISOString().slice(0,10)}\n\nCMSAVE1.${p}.${hash(p).toString(36)}\n`}
// gives back the game in a text, or says what is wrong with it
async function readSave(t){t=String(t||'');const q=t.replace(/\s+/g,'').match(/CMSAVE1\.([zj][\w-]+)(?:\.([0-9a-z]+))?/);if(q){if(!q[2]||hash(q[1]).toString(36)!==q[2])return{bad:'That copy isn’t complete. A piece of it is missing.'};try{const m=JSON.parse(await unpack(q[1]));if(m.own&&m.decks)return{m}}catch(e){}return{bad:'That copy can’t be read.'}}
  try{const m=JSON.parse(t);if(m&&m.own&&m.decks)return{m}}catch(e){}return{bad:'There’s no Dreadgraft game in that.'}}
function takeSave(m){store.set('claymash-old',JSON.stringify(META));const t=Date.now();META=cleanMeta(m);META.t=t;takeSet(m);STAGE.key='';RES=null;if(G)quitDuel();closeSheet(1);comeBack();save(1);toast('There it is. Your game goes on.')}
// ---------- a newer app ----------
const REL=`https://github.com/${REPO}/`;
// what a release has to offer: its number, the file (only one of ours, whatever the repository is called by then; otherwise the page it's on) and what is new
const offerOf=j=>{const a=(j.assets||[]).find(a=>/\.apk$/.test(a.name)),url=a&&a.browser_download_url||'';return{no:+String(j.tag_name||'').replace(/\D/g,''),url:url.toLowerCase().startsWith(`https://github.com/${OWNER}/`)?url:REL+'releases/latest',news:String(j.body||'').split('\n').filter(l=>/^[-*] /.test(l)).map(l=>l.slice(2).trim()).slice(0,6)}};
async function newerApp(asked){if(!VAULT.p||!+BUILD_NO)return null;if(!asked&&Date.now()-(+store.get('claymash-upd')||0)<4*36e5)return null;try{const r=await soon(fetch(`https://api.github.com/repos/${REPO}/releases/latest`,{cache:'no-store'}),8000);if(!r||!r.ok)return null;const n=offerOf(await r.json());store.set('claymash-upd',String(Date.now()));VAULT.nw=n.no>+BUILD_NO?n:null;return VAULT.nw||0}catch(e){return null}}
// a file for the player, whatever the game runs in: the phone's share sheet, Claude's downloads, or a plain download
async function giveFile(name,text,blob){try{if(VAULT.p){await VAULT.p.share(blob?{name,data:b64(new Uint8Array(await blob.arrayBuffer()))}:{name,text});return true}
    const f=blob?new File([blob],name,{type:blob.type}):new File([text],name,{type:'text/plain'});if(CLOUD.dl){await CLOUD.dl.save({filename:name,data:f});return true}
    const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2e4);toast('Saved to your downloads.');return true}catch(e){if(!e||e.code!=='declined')toast('That didn’t work here.');return false}}
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
