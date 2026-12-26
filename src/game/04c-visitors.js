// ---------- hunters: every night three of them come for your core ----------
// Who they are, what they play and what they want from the duel all comes out of the date, so everybody meets the same three on the same day.
// What grows with the player is only how big their core is and how well they play. Each brings a creature nobody else has.
const VNAMES='Azrak Bael Corvus Dagna Eska Fenrik Gorm Hexa Isolde Jorek Kael Lyra Mordra Nyx Oberon Pyrrha Quill Ragna Sable Thorne Ulric Vex Wrena Xeno Yrsa Zoltan Ashka Brannoc Cinder Draven Elspeth Garron Hollow Ivar Jarl Karn Lucan Marrow Nero Orla Rusk Sorrow'.split(' ');
const VSAY={
 hi:['There’s a price on your core. I’m here to collect.','You’re smaller than they said.','I followed your light across the wastes.','Nothing personal. The pay is good.','I’ve hunted better things than you. Bigger, too.','They say you can’t be killed. They always say that.','One duel. Then I sleep in your bed.','I don’t need your name. I only need your core.','You should have put the light out.','Three of us tonight. I wanted to be first.','I’ve been watching you since dusk.','Don’t get up. It’s quicker that way.'],
 rule:['Where I come from, we duel like this.','I brought my own rule. You’ll hate it.','Let’s see how you do without your tricks.','Everybody I’ve killed learned this rule first.','You’ve never fought like this before.','My blade, my rules.'],
 win:['Easy money.','I’ll let myself out.','They’ll be disappointed. I told them you’d fight.','Stay down. It suits you.','Another light goes out.','You nearly had me. Nearly.'],
 lose:['Take it. I won’t need it where I’m going.','The price… just went up.','You fight like something with nothing to lose.','Not… how this was supposed to go.','Keep the light on. Others will come.','They were right about you.']};
const VWEAR='scarf bow tash cape phones specs patch monocle goggles'.split(' ');
// three times of night: the later, the stranger. The first has a special plate, the other two each a rule of their own; the last is made of three
const VTIME=['At dusk','At midnight','Before dawn'],VPAY=[25,40,60];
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
