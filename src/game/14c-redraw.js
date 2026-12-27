// ---------- drawing again without blinking ----------
// A screen or a sheet that is drawn again keeps everything that stayed the same: no entrance, no lost place, no picture that goes and comes back,
// and what somebody is typing stays theirs. b is what should stand there, a what does; only the difference is changed. P collects the canvases that need painting.
const pageOf=h=>{const t=document.createElement('template');t.innerHTML=h;return t.content};
// cards and figures are the same when what they show is (CDS holds it, k says it in one line)
const sameArt=(a,b)=>{if(a.className!==b.className)return false;const i=a.dataset.i,j=b.dataset.i;if(i!=null||j!=null)return i!=null&&j!=null&&!!CDS[i]&&!!CDS[j]&&CDS[i].k===CDS[j].k;const L=[...b.attributes].filter(q=>q.name!=='data-f'&&q.name!=='style');return L.every(q=>a.getAttribute(q.name)===q.value)};
const isLike=(a,b)=>a.nodeType===b.nodeType&&a.nodeName===b.nodeName&&(a.nodeType!==1||a.id===b.id&&a.getAttribute('data-a')===b.getAttribute('data-a')&&a.getAttribute('type')===b.getAttribute('type'));
function sameAttrs(a,b,not){for(const q of[...b.attributes])if(!(not&&not(q.name))&&a.getAttribute(q.name)!==q.value)a.setAttribute(q.name,q.value);for(const q of[...a.attributes])if(!(not&&not(q.name))&&!b.hasAttribute(q.name))a.removeAttribute(q.name)}
function morph(a,b,P){if(a.nodeType!==1){if(a.data!==b.data)a.data=b.data;return}
  if(a.nodeName==='CANVAS'){const s=sameArt(a,b);if(s){if(a.getAttribute('style')!==b.getAttribute('style')&&b.hasAttribute('style'))a.setAttribute('style',b.getAttribute('style'));return}sameAttrs(a,b,n=>n==='width'||n==='height');P.push(a);return}
  if(a.nodeName.includes('-'))return; // a part that draws itself
  if(a.nodeName==='INPUT'||a.nodeName==='TEXTAREA'){const was=a.defaultValue;sameAttrs(a,b);if(a.type!=='file'&&document.activeElement!==a&&(a.readOnly||b.defaultValue!==was))a.value=b.defaultValue;return}
  sameAttrs(a,b);let x=a.firstChild;for(const y of[...b.childNodes]){if(!x){a.appendChild(y);newArt(y,P);continue}const n=x.nextSibling;if(isLike(x,y))morph(x,y,P);else{a.replaceChild(y,x);newArt(y,P)}x=n}while(x){const n=x.nextSibling;x.remove();x=n}}
const newArt=(e,P)=>{if(e.nodeType!==1)return;if(e.nodeName==='CANVAS')P.push(e);P.push(...e.querySelectorAll('canvas'))};
// e: the element whose content becomes h. Gives back what paint() needs to paint just the canvases that changed
function redraw(e,h){const P=[],b=document.createElement(e.nodeName);b.appendChild(pageOf(h));let x=e.firstChild;for(const y of[...b.childNodes]){if(!x){e.appendChild(y);newArt(y,P);continue}const n=x.nextSibling;if(isLike(x,y))morph(x,y,P);else{e.replaceChild(y,x);newArt(y,P)}x=n}while(x){const n=x.nextSibling;x.remove();x=n}
  if(CDS.length>1200){const L=[];document.querySelectorAll('canvas[data-i]').forEach(q=>{const c=CDS[q.dataset.i];if(c)q.dataset.i=L.push(c)-1});CDS=L}
  return{querySelectorAll:s=>P.filter(q=>q.isConnected&&q.matches(s)),contains:()=>true}}
