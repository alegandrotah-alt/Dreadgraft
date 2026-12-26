// ---------- into town: what goes on at a table outside the studio ----------
// Rules (RULES) with something you can see coming. D.tb remembers it; start(D) sets the table for a round, up(X) works when the cloths come off, end(X) after the clashes.
// what can lie on a lane: whoever wins the lane gets it
const FINDS={
 clay:{n:'A lump of clay',d:'Whoever wins this lane: their creature there gains 500.',go:(X,s,l)=>X.gain(s,l,500,'find')},
 glue:{n:'A pot of gold glue',d:'Whoever wins this lane: their pot gets 700 back.',go:(X,s)=>X.heal(s,700)},
 match:{n:'A box of matches',d:'Whoever wins this lane: the other pot loses 600.',go:(X,s,l)=>X.pot(1-s,600,'burn',{s,l})},
 bag:{n:'A bag of clay',d:'Whoever wins this lane draws one more card next round.',go:(X,s)=>{X.A[s].extra++}},
 trap:{n:'A mousetrap',d:'Whoever wins this lane: their creature there loses half its power.',go:(X,s,l)=>{const c=X.A[s].row[l];if(c)X.lose(s,l,down50(c.pow/2),s,'rule')}},
};
const FINDK=Object.keys(FINDS);
// what the wheel of fortune can bring, at the end of the round
const FORTUNES={
 both:{n:'Hailstorm',d:'Both pots lose 700.',go:X=>{X.pot(0,700,'leak');X.pot(1,700,'leak')}},
 grow:{n:'Lucky day',d:'Every creature still standing gains 400.',go:X=>{for(let l=0;l<3;l++)for(const s of[0,1])X.gain(s,l,400,'rule')}},
 trade:{n:'Swap meet',d:'What stands in the middle changes sides.',go:X=>{const a=X.A[0].row[1],b=X.A[1].row[1];if(!a&&!b)return;X.A[0].row[1]=b;X.A[1].row[1]=a;X.say('trade',{l:1,a:b&&b.id,b:a&&a.id})}},
 sweep:{n:'Closing time',d:'Everything still standing is swept off the table.',go:X=>{for(let l=0;l<3;l++)for(const s of[0,1])X.splat(s,l,s,'rule')}},
 cards:{n:'Free samples',d:'Both sides draw two more cards.',go:X=>{X.A[0].extra+=2;X.A[1].extra+=2}},
 half:{n:'Half price',d:'The biggest creature on each side loses half its power.',go:X=>{for(const s of[0,1]){const l=X.most(s);if(l>=0)X.lose(s,l,down50(X.A[s].row[l].pow/2),s,'rule')}}},
};
const FORTK=Object.keys(FORTUNES);
// the mould is bigger with every crack in its owner's pot
const MOULDS=[800,1200,1600],mouldOf=D=>MOULDS[Math.min(2,D.side[1].cr||0)];
const lanesOf=D=>D.rules.includes('gap')?[0,2]:[0,1,2],laneR=D=>pick(lanesOf(D),()=>rnd(D));
// the clays whose lantern will burn: the two sides' own, in turn
const lampRow=D=>{const own=S=>{const n=clayCount(S.deck.concat(S.hand));return FK.slice().sort((a,b)=>n[b]-n[a]).slice(0,2)},a=own(D.side[0]),b=own(D.side[1]);return[a[0],b[0],a[1],b[1]]};
const cracksOf=X=>X.A[1].cr||0;
Object.assign(RULES,{
 // --- the four rooms
 finds:{n:'Finders keepers',d:'From round two on, something lies on one of the lanes. Whoever wins that lane gets it.',town:1,start:D=>{if(D.round>1&&!D.tb.find)D.tb.find={l:laneR(D),k:pick(FINDK,()=>rnd(D))}},
  end:X=>{const f=X.T.find;if(!f)return;const s=X.took[f.l];if(s==null)return;X.T.find=null;X.say('find',{s,l:f.l,k:f.k});FINDS[f.k].go(X,s,f.l)}},
 tram:{n:'Mind the tram',d:'Every other round a tram comes through one of the lanes and takes everything in it. It rings a round before.',town:1,start:D=>{const t=D.tb.tram;if(t)t.t--;else D.tb.tram={l:laneR(D),t:1}},
  end:X=>{const t=X.T.tram;if(!t||t.t>0)return;X.T.tram=null;X.say('tram',{l:t.l});for(const s of[1,0])X.splat(s,t.l,s,'rule')}},
 lamps:{n:'Lantern light',d:'A lantern hangs over the table. Creatures with its clay in them gain 250 at every slam, yours and theirs. Every second round another one is lit.',town:1,start:D=>{if(!D.tb.lamps)D.tb.lamps=lampRow(D);const i=Math.floor((D.round-1)/2);D.tb.lamp=D.tb.lamps[i%4];D.tb.lampN=(D.round-1)%2?D.tb.lamps[(i+1)%4]:null},
  up:X=>{const f=X.T.lamp;if(!f)return;const at=[];for(let l=0;l<3;l++)for(const s of[0,1]){const c=X.A[s].row[l];if(c&&famsOf(c.parts).includes(f))at.push([s,l])}if(!at.length)return;X.say('lamp',{f});for(const[s,l]of at)X.gain(s,l,250,'lamp')}},
 belt:{n:'The belt',d:'After every round all creatures, yours and theirs, move one plate to the right. What stood on the last plate falls off.',town:1,
  end:X=>{const L=X.LN,z=L[L.length-1];if(![0,1].some(s=>X.A[s].row.some(Boolean)))return;X.say('rule',{k:'belt'});for(const s of[0,1])X.splat(s,z,s,'rule');for(const s of[0,1]){const R=X.A[s].row;for(let i=L.length-1;i>0;i--)R[L[i]]=R[L[i-1]];R[L[0]]=null;X.say('move',{s,row:R.map(c=>c&&c.id)})}}},
 // --- their bosses change when their pot cracks
 vane:{n:'Weathercock',d:'In the lane it points at, whatever gets past hits the pot twice as hard, yours and theirs. When its pot cracks it points at two lanes, then at all three.',town:1,start:D=>{const n=1+(D.side[1].cr||0),L=lanesOf(D);D.tb.vane=n>=L.length?L.slice():shuffle(L.slice(),()=>rnd(D)).slice(0,n)}},
 line9:{n:'Line nine',d:'After every round the tram takes everything in the lane it stands in. When its pot cracks, it comes with a second carriage.',town:1,start:D=>{const n=1+Math.min(1,D.side[1].cr||0);D.tb.line=shuffle(lanesOf(D),()=>rnd(D)).slice(0,n)},
  end:X=>{for(const l of X.T.line||[]){X.say('tram',{l});for(const s of[1,0])X.splat(s,l,s,'rule')}}},
 fortune:{n:'Wheel of fortune',d:'The wheel says what happens at the end of the round. When its pot cracks, two things happen.',town:1,start:D=>{const n=1+Math.min(1,D.side[1].cr||0);const L=FORTK.filter(k=>!(D.tb.fort||[]).includes(k)&&!(k==='trade'&&D.rules.includes('gap')));D.tb.fort=shuffle(L,()=>rnd(D)).slice(0,n)},
  end:X=>{for(const k of X.T.fort||[]){if(X.D.over!=null)return;X.say('fort',{k});FORTUNES[k].go(X)}}},
 mould:{n:'The Mould',d:'Everything that arrives is pressed to 800, big or small, yours and theirs. When its pot cracks it takes a bigger mould: 1,200, then 1,600. And from then on a copy half that size rolls out every round.',town:1,
  up:X=>{let told=0;const m=mouldOf(X.D);for(let l=0;l<3;l++)for(const s of[0,1]){const c=X.A[s].row[l];if(!c||!c.fresh||c.sprout||c.pow===m)continue;if(!told++)X.say('rule',{k:'mould'});const d=m-c.pow;c.pow=m;X.say('pow',{s,l,id:c.id,d,v:m,why:'flat'})}},
  end:X=>{if(!cracksOf(X))return;const j=X.LN.find(j=>!X.A[1].row[j]),m=X.most(1);if(j==null)return;const c=m>=0?X.A[1].row[m]:null;X.say('rule',{k:'mould'});X.spawn(1,j,c?c.parts:['golem'],mouldOf(X.D)/2,c?c.fam:'stone')}},
});
// vane: a lane it points at doubles what gets past
const vaned=(D,l,s)=>!!(D.tb&&(D.tb.vane&&D.tb.vane.includes(l)||s===0&&D.tb.weak===l));
