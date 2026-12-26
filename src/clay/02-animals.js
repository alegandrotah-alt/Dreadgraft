// The animals: the second half of a creature's name. Each builds a body and says where things can be stuck on.
// token() is the bit of itself an animal leaves on whatever it is mashed into.
const ANIMAL={
 hound:{view:{yaw:35,half:1.42,ty:.93,tz:-.1},build(S,o,M){const b=.02*o.br,lean=o.hit?-14:o.ow?12:0;let a={};
   S.in([0,0,0],[lean*-.6,0,0],1,()=>{
    const B=S.egg([0,.72+b,-.3],[.44,.42,.64],M.a);S.ell([0,.62+b,.12],[.40,.42,.36],M.b,{k:.18});
    both(s=>{leg(S,s*.25,.5,.14,.135,M.a,M.c,{toes:M.b});leg(S,s*.28,.5,-.66,.14,M.a,M.c)});
    a.tail=S.mark([0,.92,-.88],[-52,0,o.sw*22]);S.at(a.tail,()=>S.curve([[0,-.05,0],[0,.22,.02],[.02,.44,.12],[0,.58,.28]],5,.12,.05,M.a));
    S.in([0,1.18+b,.12],[lean*.5,o.sw*5,o.sw*-4],1,()=>{S.cone([0,-.35,-.1],[0,.0,.08],.3,.26,M.a,{k:.16});
     const H=a.h=S.egg([0,.22,.12],[.47,.42,.42],M.a,{k:.12});const N=snout(S,[0,.06,.52],[.25,.19,.26],M.b,o,M,{np:38});
     mouth(S,N,{p:-22,w:52,c:10,h:.11,teeth:2},o,M);eyes(S,H,{y:27,p:13,r:.125},o,M,a.eye=M.eye);
     both(s=>S.in([s*.38,.36,.02],[8,0,s*(-138+o.sw*4*s+(o.hit?-30:0))],1,()=>S.cone([0,0,0],[0,.46,0],.12,.2,M.c,{flat:.42,k:.05})));
     a.top=S.anchor(H,0,78);a.mouth=S.mark([0,.0,.72])});
    a.neck={T:S.mark([0,1.12+b,.12],[24,0,0]),r:.32};a.body=B;a.back=S.mark([0,1.1+b,-.36],[-6,0,0]);a.sh=[-1,1].map(s=>S.mark([s*.36,.98,-.2],[0,s*90,0]))});return a},
  token(S,a,o,M){S.at(a.h.T,()=>both(s=>S.in([s*a.h.r[0]*.82,a.h.r[1]*.72,0],[6,0,s*-140],1,()=>S.cone([0,0,0],[0,a.h.r[1]*1.0,0],.11,.18,M.a,{flat:.42,k:.04}))))}},
 pig:{view:{yaw:28,half:1.36,ty:.86},build(S,o,M){let a={};const b=.02*o.br;S.in([0,0,0],[o.hit?9:o.ow?-10:0,0,o.sw*1.5],1,()=>{
    const B=a.h=a.body=S.egg([0,.82+b,0],[.72,.68+b,.70],M.a);S.ell([0,.62,.22],[.52,.44,.52],M.b,{k:.12});
    both(s=>{leg(S,s*.36,.42,.3,.15,M.a,M.c);leg(S,s*.36,.42,-.36,.15,M.a,M.c)});
    const N=S.on(B,0,-3,()=>{S.cyl([0,0,.1],.25,.13,.06,M.b,{rot:[90,0,0],k:.05});both(s=>S.ell([s*.09,.0,.24],[.042,.07,.04],M.c));return 0});
    mouth(S,B,{p:-28,w:17,c:6,h:.09,teeth:0},o,M);eyes(S,B,{y:26,p:17,r:.135},o,M,M.eye);
    both(s=>S.on(B,s*36,48,()=>S.in([0,0,-.03],[70+(o.hit?-25:0),0,s*-20],1,()=>{S.cone([0,0,0],[0,.36,0],.17,.05,M.a,{flat:.45,k:.05});S.cone([0,.06,.045],[0,.27,.04],.1,.03,M.c,{flat:.4})})));
    a.tail=S.mark([0,.95,-.68],[-70,0,0]);S.at(a.tail,()=>{const P=[];for(let i=0;i<=12;i++){const t=i/12;P.push([Math.sin(t*9)*.1,t*.38,Math.cos(t*9)*.1-.1])}S.tube(P,.05,M.a,{k:.02})});
    a.top=S.anchor(B,0,84);a.back=S.anchor(B,180,52,0,1.1);a.neck={T:S.mark([0,.44,0],[0,0,0]),r:.62};a.sh=[-1,1].map(s=>S.mark([s*.66,1.0,-.05],[0,s*90,0]));a.mouth=S.anchor(B,0,-20,.16)});return a},
  token(S,a,o,M){S.on(a.h,0,-6,()=>{S.cyl([0,0,.05],.17,.1,.05,M.b,{rot:[90,0,0],k:.04});both(s=>S.ell([s*.062,0,.155],[.03,.05,.03],M.c))})}},
 bat:{view:{yaw:22,half:1.5,ty:1.02,pitch:8},build(S,o,M){let a={};const up=.12+.05*o.sw,b=.02*o.br,fl=o.hit?-26:o.ow?30:o.sw*10;S.in([0,up,0],[o.hit?12:o.ow?-12:0,0,0],1,()=>{
    const B=a.h=a.body=S.egg([0,.92,0],[.54,.56+b,.5],M.a);S.ell([0,.76,.16],[.38,.38,.40],M.b,{k:.08});
    both(s=>S.in([s*.42,1.0,-.12],[0,s*-14,s*fl],1,()=>batwing(S,s,1,M)));
    both(s=>S.on(B,s*32,52,()=>S.in([0,0,-.05],[82,0,s*-12],1,()=>{S.cone([0,0,0],[0,.52,0],.22,.04,M.a,{flat:.42,k:.05});S.cone([0,.08,.06],[0,.40,.05],.13,.025,M.c,{flat:.35})})));
    both(s=>{S.cone([s*.17,.42,.05],[s*.18,.26,.1],.07,.05,M.c);for(let i=-1;i<=1;i++)S.ell([s*.18+i*.06,.22,.16],[.035,.045,.06],M.c)});
    mouth(S,B,{p:-14,w:24,c:9,h:.12,teeth:2,fang:1.15},o,M);eyes(S,B,{y:25,p:12,r:.15},o,M,M.eye);S.on(B,0,3,()=>S.ell([0,0,.02],[.05,.04,.04],M.n));
    a.top=S.anchor(B,0,86);a.back=S.anchor(B,180,40);a.tail=S.anchor(B,180,-30);a.neck={T:S.mark([0,.60,0]),r:.45};a.sh=[-1,1].map(s=>S.mark([s*.46,1.0,-.1],[0,s*90,0]));a.mouth=S.anchor(B,0,-14,.05)});return a},
  token(S,a,o,M){a.sh.forEach((F,i)=>{const s=i?1:-1;S.at(F,()=>S.in([0,.12,-.05],[0,-s*90-s*18,s*(o.hit?-20:o.sw*8+6)],.72,()=>batwing(S,s,1,M)))})}},
 snail:{view:{yaw:40,half:1.42,ty:.88,tz:-.08},build(S,o,M){let a={};const b=.03*o.br,l=o.hit?.16:o.ow?-.1:0;
    S.curve([[0,.1,-1.05],[0,.15,-.6],[0,.17,0],[0,.18,.5],[0,.5+b,.78+l],[0,.92+b,.72+l]],12,t=>t<.3?lerp(.05,.2,t/.3):lerp(.22,.25,(t-.3)/.7),0,M.b,{k:.2});
    S.ell([0,.07,-.1],[.36,.08,.82],M.b,{k:.08});
    const H=a.h=S.egg([0,1.04+b,.78+l],[.34,.31,.32],M.b,{k:.12});
    both(s=>S.at(H.T,()=>{const p=[s*.24,.5+(o.ow?-.16:0),.04+o.sw*.03*s];S.cone([s*.13,.18,.02],p,.075,.06,M.b,{k:.05});const E=S.egg(p,.15,M.b,{k:.02});eyes(S,E,{y:0,p:0,r:.12,no1:1,up:.07},{...o},M,M.eye==='one'?'round':M.eye);if(s===1)S.in([p[0],p[1]+.12,p[2]-.02],[0,0,-10],.78,()=>{a.hat=S.T})}));
    mouth(S,H,{p:-14,w:30,c:9,h:.1,teeth:0},o,M);
    const B=a.body=S.egg([0,.84+b*.5,-.28],[.42,.66,.66],M.a,{k:.03,rot:[o.sw*2,0,0]});
    both(s=>S.in([s*.31,.86+b*.5,-.28],[0,s*90,0],1,()=>{const P=[];for(let i=0;i<=22;i++){const t=i/22,g=-t*2.15*2*Math.PI+1.2,r=.55*(1-t*.9);P.push([Math.cos(g)*r,Math.sin(g)*r,.0+.17*Math.sqrt(t)])}S.tube(P,P.map((_,i)=>lerp(.085,.05,i/22)),M.c,{k:.03})}));
    a.top=S.anchor(H,0,88,-.02,.8);a.back=S.anchor(B,0,84,0,1.1);a.tail=S.mark([0,.2,-.95],[-60,0,0]);a.neck={T:S.mark([0,.66,.76+l],[20,0,0]),r:.24};a.sh=[-1,1].map(s=>S.mark([s*.2,.7,.7],[0,s*90,0]));a.mouth=S.anchor(H,0,-14,.04);return a},
  token(S,a,o,M){S.at(a.back,()=>S.in([0,.2,0],[0,-90,0],.62*(a.back.s>1?1.1:1),()=>{S.ell([0,.2,0],[.5,.5,.32],M.a,{k:.05});both(s=>S.in([0,.2,s*.22],s<0?[0,180,0]:0,1,()=>{const P=[];for(let i=0;i<=16;i++){const t=i/16,g=-t*1.9*2*Math.PI,r=.42*(1-t*.88);P.push([Math.cos(g)*r,Math.sin(g)*r,.12*Math.sqrt(t)])}S.tube(P,.055,M.c,{k:.02})}))}))}},
};
function batwing(S,s,q,M){ // grows along +x*s; the skin hangs between three fingers
  const e=[s*.52,.42,0],P=[[s*.98,.30,.02],[s*.86,-.12,.02],[s*.46,-.30,.02]];
  S.cone([0,0,0],e,.07,.05,M.c,{k:.02});S.ell(e,.062,M.c);
  P.forEach(p=>S.cone(e,p,.045,.02,M.c,{k:.02}));
  S.ell([s*.46,.05,-.01],[.52,.42,.045],M.a,{k:.02,rot:[0,0,s*12]});
  [[s*.98,.02,.17],[s*.70,-.36,.20],[s*.20,-.42,.22]].forEach(c=>S.cyl([c[0],c[1],0],c[2],.3,.01,-1,{op:1,rot:[90,0,0],k:.02}));
}
