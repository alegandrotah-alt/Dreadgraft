// ---------- visitors: every night three strangers knock on the window ----------
// Who they are, what they play and what they want from the duel all comes out of the date, so everybody meets the same three on the same day.
// What grows with the player is only how big their pot is and how well they play. Each brings a creature the studio doesn't have.
const VNAMES='Otto Mina Bo Greta Fritz Ada Gus Ines Olaf Juno Kees Lola Milo Nell Oona Piet Rosa Sven Tilly Ugo Vera Wim Yara Zeno Bea Dina Emil Fay Hugo Ivy Jules Koos Lou Mabel Nico Olga Rudi Saar Theo Una Viggo Wanda'.split(' ');
const VSAY={
 hi:['I saw your light from the tram stop. Are you open?','Nobody told me the door was round the back.','I only came in to warm my feet. But go on, deal.','They talk about you at the brickworks. Well, somebody did.','I walked here in the rain. I’m a little soft.','One game, and then I have to catch my tram.','I’m from the pottery across the street. We don’t talk about it.','Is it true that pots break here?','Don’t mind me. I’m just looking. And winning.','My aunt was a teapot. I know a thing or two.','You’re smaller than they said.','What a lovely window. I’ll take the pot next to it.'],
 rule:['At my place we play it like this.','I brought my own rule. I hope that’s all right.','You do know the other way to play this, don’t you?','Everybody plays it like this where I’m from.','I bet you’ve never tried it like this.','My window, my rules. Oh, it’s your window? Still.'],
 win:['I’ll tell them at the tram stop.','Lovely evening. I’ll let myself out.','That went better than with the teapots.','Don’t get up. I know where the window is.','I knew this was a good window.','You nearly had me. Nearly.'],
 lose:['Fine, take it. It was heavy anyway.','Well. The view was nice.','You didn’t have to break it that hard.','I’m not crying, it’s the rain.','Keep the light on. I’ll be back.','They were right about you.']};
const VWEAR='scarf bow tash cape phones specs patch monocle goggles'.split(' ');
// three times of night: the later, the stranger. The first has a special plate, the other two each a rule of their own; the last is made of three
const VTIME=['After supper','Around midnight','Before dawn'],VPAY=[25,40,60];
const VRULES=[[],'small upside echo swap two open heavy wipe dip'.split(' '),'giant gap yeast kettle extra lumps leak dry thin apart bare'.split(' ')],VPLATES='puddle patch hot ice sugar dark upside echo'.split(' ');
// how strong they are: by the number of rooms finished (1-8) and the time of night
const VPOT=[5500,6500,7500,8500,9000,9500,10000,10500],VME=[9000,9500,10000,10000,10000,10000,10000,10000];
const VLV=[[0,1,1],[1,1,2],[1,1,2],[1,2,2],[1,2,3],[1,2,3],[2,3,3],[2,3,3]];
// some rules weigh more than others: their pot makes up for it, and under .85 they also play less sharply
const VTUNE={giant:.75,thin:.8,extra:.85,kettle:.85,two:.9,wipe:1.2,apart:1.25};
const visOn=()=>!!(META&&META.beat.plunk),stageNo=()=>clamp(ROOMS.filter(R=>META.beat[last(R.r)]).length,1,8);
const VMEMO={};
function visitors(day){if(VMEMO[day])return VMEMO[day];const wk=Math.floor(day/7),d=(day%7+7)%7,W=rng32(hash('week'+wk));
  // over a week each of the seven comes three times, and never twice in one night
  const seven=shuffle(CV.slice(),W),step=1+Math.floor(W()*6),names=shuffle(VNAMES.slice(),W),rl=VRULES.map(L=>shuffle(L.slice(),W)),pl=shuffle(VPLATES.slice(),W),pots=shuffle(Object.keys(RIVALS).filter(id=>id!=='hands'&&!(RIVALS[id].room>=8)),W),say={};for(const k in VSAY)say[k]=shuffle(VSAY[k].slice(),W);
  return VMEMO[day]=[0,1,2].map(i=>{const n=d*3+i,R=rng32(hash('visit'+day+'|'+i)),g=seven[n*step%7],f=CR[g].f;
    const others=shuffle(CB.filter(k=>CR[k].f!==f&&CR[k].t!=='none'),R),a=others[0],b=others.find(k=>CR[k].f!==CR[a].f),look=i===2?[g,a,b]:[g,a];
    const wears=VWEAR.filter(w=>g!=='fox'||!/specs|patch|monocle|goggles/.test(w)),rule=i?rl[i][d]:null,plate=i?null:pl[d];
    return{i,day,g,look,n:names[n],full:names[n]+' '+join2(CR[a].b[0].toUpperCase()+CR[a].b.slice(1),CR[g].b),wear:[pick(wears,R)],rule,tiles:plate?[null,null,null].map((_,l)=>l===day%3?plate:null):[null,null,null],pot:pots[n],place:ROOMS.find(q=>q.f===f).k,deck:visitDeck(look,R),hi:rule&&R()<.5?say.rule[(d*2+i)%say.rule.length]:say.hi[n%say.hi.length],win:say.win[n%say.win.length],lose:say.lose[n%say.lose.length]}})}
// fifteen cards of two clays: two of what they bring, one mash of themselves, and three tools
function visitDeck(look,R){const[g,a]=look,of=f=>shuffle(CB.filter(k=>CR[k].f===f&&k!==a),R),A=of(CR[g].f),B=of(CR[a].f);
  return[fired(look,partsPow(look)),card(g),card(g),card(A[0]),card(A[0]),card(A[1]),card(A[1]),card(A[2]),card(a),card(B[0]),card(B[0]),card(B[1])].concat(shuffle(TK.slice(),R).slice(0,3).map(card))}
// the duel with one of them, for a player who has finished `st` rooms
function visitDuel(v,o){const st=o.st??stageNo(),s=st-1,k=v.rule,bo=st<2?{}:st<4?{[CR[v.g].f]:1}:undefined;
  return bend({rival:null,who:{parts:v.look,wear:v.wear},potOf:v.pot,name:v.full,mode:'visit',vis:{i:v.i,day:v.day,g:v.g,look:v.look,wear:v.wear,n:v.n,win:v.win,lose:v.lose},dare:k,a:{deck:o.deck,pot:VME[s],md:{},w:o.w},b:{deck:v.deck.slice(),pot:Math.round(VPOT[s]*[.9,1,1.1][v.i]*(VTUNE[k]||1)/500)*500,md:{},bonus:bo,w:v.i===2&&wonOn()?WK.find(q=>WONDERS[q].f===CR[v.g].f):undefined},tiles:v.tiles.slice(),rules:k?[k]:[],lv:clamp(VLV[s][v.i]+(k&&RULES[k].lv||0)-(VTUNE[k]<.85?1:0),0,3),look:v.place,hi:v.hi},{look:v.look})}
