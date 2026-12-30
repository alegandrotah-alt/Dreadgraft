(()=>{'use strict';if(typeof window!=='undefined')window.__dg=1; // whoever gets here can read the page (app-head.html)
// Dreadgraft (Claymash until build 7). All files in src/game are joined in name order into this one function: they share its scope.
const DOM=typeof document!=='undefined'&&!!document.getElementById,$=id=>DOM?document.getElementById(id):null;
const BUILD_NO='';/*@@BUILD@@*/
const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sum=a=>a.reduce((p,c)=>p+c,0),last=a=>a[a.length-1];
function rng32(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const pick=(a,r)=>a[Math.floor(r()*a.length)];
function shuffle(a,r){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let UID=1;const uid=()=>UID++;
