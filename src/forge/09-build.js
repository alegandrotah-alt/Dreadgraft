// joins monsters into one figure
function figure(parts,poseName,opt={}){const S=new Forge(),o=pose(poseName),p0=parts[0],A=MON[p0.k];const lastP=parts[parts.length-1];const graft=parts.length>1?{f:MON[lastP.k].fam,n:.42,seed:(hash(parts.map(p=>p.k).join())%97)/9}:null;
  const M=hides(S,A.fam,A.ov,graft),a=A.build(S,o,M);return{S,view:A.view||{},a}}
