// Joins creatures into one figure. The first gives the body; every other one leaves its mark on it: a second pair of wings, a head on the
// shoulder, a scythe. GR[key]={at, g(S,o,M)}: where it likes to grow, and what grows (origin on the skin, +y out of it, +z to the front).
const GR={};
const PLACES={back:['back','shL','head','chest','shR'],head:['head','shR','back','shL','chest'],shL:['shL','shR','back','head','chest'],shR:['shR','shL','back','head','chest'],chest:['chest','back','shL','shR','head'],pair:['pair','back','shL','shR','head']};
const famK=k=>MON[k]?MON[k].fam:'stone';
function figure(parts,poseName,opt={}){const S=new Forge(),o=pose(poseName),K0=parts.map(p=>typeof p==='string'?p:p.k),K=K0.map(k=>k.split(':')[0]),A=MON[K[0]]||MON.golem,rest=K.slice(1).filter((k,i,a)=>k!==K[0]||i<1);
  const other=rest.find(k=>famK(k)!==A.fam)||rest[0],graft=other&&famK(other)!==A.fam?{f:famK(other),n:.40,seed:(hash(K.join())%97)/9}:null;
  const M=hides(S,A.fam,{...(A.ov||{}),...(opt.ov||{})},graft),a=A.build(S,o,M,{...opt,paint:K0[0].split(':')[1]})||{},m=a.m||{},used={};
  for(const k of rest){const G=GR[k];if(!G)continue;const at=(PLACES[G.at]||PLACES.back).find(q=>!used[q]&&(q==='pair'?m.shL&&m.shR&&!used.shL&&!used.shR:m[q]));if(!at)continue;used[at]=1;const M2=hides(S,famK(k),(MON[k]&&MON[k].ov)||{});
    if(at==='pair'){used.shL=used.shR=1;both(s=>S.at(s<0?m.shL:m.shR,()=>G.g(S,o,M2,s)))}else{const F=m[at],lean=at==='back'&&F.R[7]<-.45; // on somebody who stands upright it grows higher, so it shows over the shoulders
    S.at(F,()=>lean?S.in([0,.04,.03],[24,0,0],1.24,()=>G.g(S,o,M2,1,at)):G.g(S,o,M2,at==='shL'?-1:1,at))}}
  if(opt.wear)for(const w of opt.wear)if(typeof WEAR!=='undefined'&&WEAR[w])WEAR[w](S,o,M,a);
  return{S,view:A.view||{},a}}
GRAFTS_();
