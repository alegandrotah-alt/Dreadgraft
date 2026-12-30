# Mother Bramble: a forest has grown through somebody, and she let it. antlers of living wood, a coat of dead leaves, roots that stand up behind her
from kit import *
MORE={'cheek/|cheek-bones-incr':1,'cheek/|cheek-volume-decr':.8,'nose/nose-hump-incr':.5,'nose/nose-scale-depth-incr':.4,'chin/chin-jaw-drop-incr':.4,'neck/neck-scale-vert-incr':.7,'hands/|hand-fingers-length-incr':2.3,'hands/|hand-fingers-diameter-decr':.6,'torso/torso-scale-horiz-incr':.5,'@browDownLeft':.6,'@browDownRight':.6,'@mouthSmileLeft':.35,'@mouthSmileRight':.35}
SEED=A([.325,-.375,.300])
def stand(b):
    b.turn('spine03',[1,0,0],6);b.turn('spine01',[1,0,0],9);b.turn('neck01',[1,0,0],12);b.turn('head',[1,0,0],-13);b.turn('head',[0,0,1],8);b.turn('head',[0,1,0],-7)
    b.reach('R',[-.375,-.270,.430],[-.85,.45,-.5],hand=([-.10,-.85,.42],[.75,.05,-.55]));b.curl('R',[[56,66,34],[60,72,38],[64,76,42],[68,78,46]],thumb=(16,20,22),spread=4)
    b.reach('L',SEED+[.012,.100,-.055],[.85,.45,-.6],hand=([-.06,-.96,.18],[-.08,.16,.97]));b.curl('L',[[6,26,26],[10,28,28],[12,30,30],[16,34,32]],thumb=(-4,8,12),spread=12)
P=Person(stand,sex='female',age=.80,muscle='average',weight='average',more=MORE);nb=P.nb;v=P.v;Q=np.random.RandomState(21)
GR=(.42,1.,.16);Mw=wood('wood',(.020,.016,.012),(.090,.070,.045),ax=(1,1,.16),scale=46,bump=.006,coat=.05);Mk=skin(c1=(.150,.150,.088),c2=(.055,.050,.032),deep=(.012,.012,.007),spot=(.030,.026,.018),sp=.8,gloss=(.45,.75),coat=.05,sss=.12,bump=.0060,crack=15,glow=(GR,2.2,12),thru=.10)
Mle=leafy('leaf',[(.008,.020,.005),(.016,.030,.007),(.030,.026,.008),(.046,.018,.007),(.016,.010,.006),(.010,.024,.010)]);Mm=cloth('moss',(.010,.018,.006),(.034,.050,.014),ro=.95,sheen=.5,sheenc=(.5,.9,.3),fold=.009,weave=120,spots=(.060,.050,.020),thru=.08);Mt=bone('thorn',(.20,.13,.07),(.035,.020,.012),coat=.5);Mv=wood('vine',(.012,.018,.007),(.050,.062,.020),ax=(1,1,.3),scale=70,bump=.003,coat=.35);Mey=fire('eye',GR,10,eye=True);Mgo=fire('sap',GR,4.5);Mj=jelly('seed',(.40,1.,.14),4.5,base=(.10,.20,.04));Mfu=K.Mat('fungus');q=Mfu.noise(40,5);Mfu=Mfu.end(Mfu.mix(q,(.36,.30,.19),(.14,.095,.05)),.6,0,Mfu.bump(q,.002),sss=.4,sssr=(.5,.6,.2),scale=.012,emit=GR,es=.02,thru=.5)
def fall():
    F=Fall(P.p);robe(F,nb,r0=(.090,.080),r1=(.185,.140),flare=(.12,.12),length=.98,folds=.020);sleeve(F,P,'R',w0=.075,w1=.150,reach=.86,frm=.04);sleeve(F,P,'L',w0=.075,w1=.150,reach=.86,frm=.04);F.settle(46);mantle(F,nb,open_=1.05,length=.98,clasp=None,mass=.45,bend=2.0,wide=1.04,up=.050,r0=.088);F.settle(54);return F.done()
D=fallen(fall)
n,m,_=D['robe'].shape;put('robe',(D['robe'].reshape(-1,3),grid(n,m,True)),Mm,sub=1,thick=.004)
for q in 'RL':n,m,_=D['sleeve'+q].shape;put('sleeve'+q,(D['sleeve'+q].reshape(-1,3),grid(n,m,True)),Mm,q,sub=1,thick=.005)
n,m,_=D['cope'].shape;put('cope',(D['cope'].reshape(-1,3),grid(n,m,flip=True)),Mm,sub=1,thick=.007,off=1)
# ---- the coat of leaves: thick on the shoulders, thinner further down
def coat(name,src,cnt,keep,l,seed,g='body',w=.32,out=.30):
    p,n_=scatter(src,cnt,keep,seed);c=A([0,-.0,0]);f=(n_*(p-A([0,.0,1])*0-[0,0,0]))[:,0]*0;o=p-A([nb[0],nb[1]+.02,0])*[1,1,0];o[:,2]=0;s_=np.sign((n_*o).sum(1));n_=n_*np.where(s_==0,1,s_)[:,None];q=np.random.RandomState(seed);d=A([0,0,-1.])-n_*(n_@A([0,0,-1.]))[:,None]+n_*out+q.normal(0,.28,(len(p),3));vf,i=foliage(p+n_*.004,d,n_,l,w=w,seed=seed);ob=put(name,vf,Mle,g);fatt(ob,'id',i);return ob
coat('leaves1','cope',1700,lambda c:(c[:,2]>.10)&(c[:,1]<.22),.060,1);coat('leaves1b','cope',900,lambda c:(c[:,2]>.10)&(c[:,1]<.22),.085,11,w=.17,out=.42);coat('leaves2','robe',900,lambda c:(c[:,2]>.02)&(c[:,1]<.02),.046,2,out=.20);coat('leaves2b','robe',700,lambda c:(c[:,2]>.02)&(c[:,1]<.02),.070,12,w=.16,out=.34);coat('leavesR','sleeveR',260,lambda c:c[:,2]>.2,.046,3,'R');coat('leavesL','sleeveL',260,lambda c:c[:,2]>.1,.046,4,'L')
# a collar of leaves and roots where neck and coat meet
an=np.linspace(0,2*pi,150,endpoint=False)+Q.normal(0,.03,150);lv=np.arange(150)%3;rn=.082+.012*lv;zc=nb[2]-.030+.010*(2-lv);C_=np.stack([nb[0]+rn*cos(an)*1.06,nb[1]-.012+rn*sin(an)*1.0,zc+.020*np.clip(sin(an),0,1)],1);d_=np.stack([cos(an),sin(an),.55-.75*(lv==0)-.10*lv+Q.normal(0,.18,150)],1);vf,i=foliage(C_,d_,np.stack([-cos(an)*.6,-sin(an)*.6,np.ones(150)],1),.070,w=.27,curl=.50,seed=31);ob=put('collar',vf,Mle);fatt(ob,'id',i);L=[]
for k in range(4):t=np.linspace(0,2*pi,70,endpoint=False);L.append(tube(np.stack([nb[0]+(.079+.006*sin(t*5+k*2)+.004*k)*cos(t)*1.06,nb[1]-.012+(.079+.006*sin(t*5+k*2)+.004*k)*sin(t),nb[2]-.034+.012*sin(t*4+k*1.6)+.007*k+.020*np.clip(sin(t),0,1)],1),.0062,8,closed=True))
put('collarroots',join(L),Mw)
# ---- head and hands of bark
P.face(Mk);P.hands(Mk);P.eyes(Mey,r=.0118);[put('claw'+q,join([cone(p-d_*.010,d_,.0062,.046,bend=(0,0,-.14),n=8) for p,d_ in P.tips(q)]),Mt,q+'h') for q in 'RL']
# ---- antlers: two trees that don't match
Hp=lambda x,y,z:P.toH([x,P.hy+y,P.ey+z]);up=unit(P.toH([0,0,1])-P.toH([0,0,0]));o=[];tp=[]
for sg,l,dep,sd in((-1,.170,3,17),(1,.150,3,8)):a_,t_=branch(Hp(sg*.050,-.010,.070),up+A([sg*.62,.05,.0]),l,.0165,dep,np.random.RandomState(sd),up=.30,kink=.42,shrink=.74);o+=a_;tp+=t_
for i in range(9):x=-.062+.0155*i;a_,_=branch(Hp(x,-.052+.35*abs(x)**1.2,.052+.012*(i%2)),up+A([x*6,-.35,.1])+Q.normal(0,.15,3),.040+.03*Q.rand(),.0062,1,Q,up=.2,n=7,shrink=.6);o+=a_
for i in range(16):a=i/15*pi;p0=Hp(.080*cos(a),.045+.020*sin(a),.062);q1=Hp(.086*cos(a+.35),.050+.055*sin(a),.085);o.append(tube(spline([p0,(p0+q1)/2+up*.018,q1],10),.0085,8))
put('antlers',join(o),Mw,'head',sub=1);pp=A([p for p,_ in tp]);k_=np.random.RandomState(3);pick=k_.choice(len(pp),min(80,len(pp)*2));vf,i=foliage(pp[pick%len(pp)]+k_.normal(0,.006,(len(pick),3)),k_.normal(0,.6,(len(pick),3))+[0,0,-.45],k_.normal(0,1,(len(pick),3)),.034,w=.34,seed=9);ob=put('buds',vf,Mle,'head');fatt(ob,'id',i)
L=[ball(p,.0052*k_.uniform(.6,1.3),10,7) for p in pp[::3]];put('berries',join(L),Mgo,'head')
# ---- hair of roots
rt,nr=scalp(P,150,lambda q:(q[2]>.050 and abs(q[0])>.036) or (q[1]>.0 and q[2]>-.05));L=[strands(rt,nr*.8+A([0,.25,.05]),(.22,.52),.0042,18,6,curl=.10,grav=(0,.04,-1.),pull=1.15,seed=6)];put('hair',join(L),Mv,'>head>body');GW['hair']=np.tile(np.repeat(np.linspace(0,1,18)**1.1*.8,6),150)
# ---- the roots that stand up behind her
L=[];T=[]
for sg,b0,top,out,r in((-1,.30,.97,.44,.026),(-1,.22,.77,.50,.022),(1,.32,.95,.43,.027),(1,.22,.72,.49,.022),(1,.36,1.03,.25,.020)):
    b=A([sg*.07,.12,b0]);X=spline([b,b+[sg*.10,.12,.10],[sg*(out*.62),.17,top-.10],[sg*(out*.90),.09,top],[sg*(out*1.06),-.03,top-.13],[sg*(out*1.02),-.09,top-.27]],56);X+=np.cumsum(Q.normal(0,.0016,X.shape),0);t=np.linspace(0,1,56);rr=r*(1-.88*t**1.5)*(1+.13*sin(t*31+b0*40));L.append(tube(X,rr,12));T.append(thorns(X,rr,20,.034,Q))
    for j in(14,26,36):a_,_=branch(X[j],A([sg*.4,-.2,.7])+Q.normal(0,.3,3),.075,rr[j]*.42,1,Q,up=.1,n=8);L+=a_
put('roots',join(L),Mw,sub=1);put('rootthorns',join(T),Mt)
# ---- the whip: a vine with teeth, in loops from her fist
hR=(P.at('finger3-2.R')+P.at('finger1-2.R'))/2;X=spline([hR+[.015,.03,.060],hR+[0,0,0],hR+[-.020,-.055,-.085],hR+[-.060,-.090,-.245],hR+[-.010,-.110,-.345],hR+[.075,-.110,-.290],hR+[.060,-.110,-.130],hR+[-.050,-.105,-.060],hR+[-.095,-.090,-.120],hR+[-.115,-.080,-.235],hR+[-.060,-.090,-.300]],150);t=np.linspace(0,1,150);rr=.0125*(1-.72*t);put('whip',tube(X,rr,10),Mv,'Rh');put('whipteeth',thorns(X[14:],rr[14:],54,.026,Q),Mt,'Rh')
X=spline([hR+[0,-.005,.02],hR+[-.02,.0,.12],hR+[-.075,-.02,.215],hR+[-.050,-.05,.300],hR+[.010,-.05,.275],hR+[.005,-.04,.225]],70);t=np.linspace(0,1,70);put('whipend',tube(X,.0105*(1-.80*t),9),Mv,'Rh');put('whipend2',thorns(X,.0105*(1-.80*t),26,.022,Q),Mt,'Rh')
# ---- the seed in her other hand
O=SEED+[-.006,-.014,.062];put('seed',ball(O,.046,34,22,(1,1,1.22)),Mj,'Lh');lamp(O+[0,-.10,.03],1.9,GR,'Lh');k=9;an=np.linspace(0,2*pi,k,endpoint=False);vf,i=foliage(O+np.stack([.018*cos(an),.018*sin(an),np.full(k,-.052)],1),np.stack([cos(an)*.95,sin(an)*.95,np.full(k,.55)],1),np.stack([-cos(an)*.3,-sin(an)*.3,np.full(k,1.)],1),.085,w=.30,curl=.55,seed=2);ob=put('sepals',vf,Mle,'Lh');fatt(ob,'id',i);L=[]
for i in range(11):
    a=Q.uniform(0,2*pi);d=A([cos(a),sin(a),0]);s0=O+d*.018+[0,0,.050 if i<5 else -.045];L.append(tube(spline([s0,s0+d*.030+[0,0,.045 if i<5 else -.05],s0+d*.052+[0,0,.090 if i<5 else -.115],s0+d*.028+[.0,0,.125 if i<5 else -.16-.05*Q.rand()]],18),.0030*(1-.8*np.linspace(0,1,18)),6))
put('sprouts',join(L),Mv,'Lh')
# ---- shelves of fungus, moss that hangs
def shelves(at,r,cnt,size,src,seed):
    at=tree_of(src).near(at)[0];p,n_=scatter(src,4000,lambda c:np.linalg.norm(c-at,axis=1)<r,seed);k_=np.random.RandomState(seed);L=[]
    for i in range(cnt):
        n0=n_[i]*np.sign(n_[i]@(p[i]-A([0,.05,p[i][2]-.05])));s_=size*k_.uniform(.45,1.2);out=unit(n0*[1,1,.15]);R=frame(A([0,0,1.])+k_.normal(0,.12,3));vf=lathe([(0,.10),(.35,.16),(.75,.10),(1.,-.02),(.80,-.10),(.3,-.10),(0,-.08)],20);L.append(turn(vf,R,p[i]+out*s_*.35,s_))
    return L
sR,sL=P.at('upperarm01.R'),P.at('upperarm01.L');put('fungi',join(shelves(sR+[-.03,-.05,.05],.075,12,.030,'cope',5)+shelves(sL+[.03,-.05,.03],.08,12,.032,'cope',6)),Mfu)
[put(nm,strands(rt2,np.tile(A([0,0,-1.]),(len(rt2),1)),(.03,.13),.0011,9,4,curl=.12,seed=8),Mm,g_) for nm,g_,rt2 in(('hang1','head',pp[k_.choice(len(pp),60)]),('hang2','body',scatter('roots',110,lambda c:c[:,2]>.55,8)[0]))]
lamp(P.toH([0,P.hy-.20,P.ey-.02]),.35,GR,'head')
sR,eR,wR=P.arm('R');sL,eL,wL=P.arm('L')
show(dict(neck=P.at('neck01'),hip=(-.12,.20),R=(sR,eR,wR,.5),L=(sL,eL,wL,.5)),at=(-.025,-.05,.580),half=.64,poses=dict(hit=dict(lift=27)))
