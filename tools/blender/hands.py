# The Hands: two hands, and nobody they belong to. they rise from the black throne; each has an eye, and they close around a core, gently
from kit import *
VI=(.60,.24,1.)
MORE={'hands/|hand-fingers-length-incr':1.5,'hands/|hand-fingers-diameter-decr':.15}
v=mh.human(age=.75,muscle='max',weight='min',more=MORE);SC=3.70
Msk=skin('obsidian',c1=(.052,.040,.066),c2=(.016,.012,.024),deep=(.003,.002,.006),spot=(.10,.075,.125),sp=.35,gloss=(.20,.42),coat=.55,sss=.10,bump=.012,crack=5.5,glow=(VI,7.,4.6),thru=.10);Mg=gilt(amt=.40,ro=.24,scale=.7);Mir=metal('iron',(.045,.045,.055),amt=.35,ro=(.32,.75),wear=.7,scale=.7);Mst=stone('throne',(.030,.027,.040),(.010,.009,.015),ro=(.28,.6),wear=.5,hi=(.17,.15,.22),scale=.8);Mcl=porcelain('claw',(.014,.010,.022),ro=.10,grime=.3);Mey=fire('iris',(.50,.12,1.),1.9,eye=True);Mwh=fire('white',(.86,.70,1.),.60,eye=True);Mbl=K.Mat('slit').end((0,0,0),.04,0,coat=1.);Mco=glassy('core',VI,5.,base=(.006,.003,.014),scale=9);Mli=skin('lid',c1=(.060,.035,.070),c2=(.022,.012,.030),deep=(.004,.002,.008),gloss=(.15,.3),coat=.8,bump=.004)
# how far each finger closes: index, middle, ring, little; thumb
CURL=dict(i0=([[10,34,26],[4,30,24],[8,36,28],[16,44,32]],(2,12,18),7),i1=([[12,37,28],[7,33,26],[11,39,30],[19,47,34]],(4,14,20),6),hit=([[36,56,42],[32,54,42],[36,58,44],[42,62,46]],(24,28,30),2),ow=([[-16,4,4],[-20,0,2],[-16,4,4],[-10,10,8]],(-20,-6,0),13))
TILT=dict(i0=(6,8,0),i1=(7,9,0),hit=(14,15,0),ow=(-9,-6,0)) # leaning to the middle, forward
def hand(sg,w):
    q='R' if sg<0 else 'L';b=mh.Body(v);c=CURL[w];c=(c[0] if sg<0 else [[x+y for x,y in zip(f,o)] for f,o in zip(c[0],([15,12,8],[-5,2,4],[4,-6,0],[-6,4,4]))],c[1],c[2]);b.solve(); # not each other's mirror image
    b.curl(q,c[0],thumb=c[1],spread=c[2]);p=b.skin();W_=b.at('wrist.'+q);f0,n0=b.palm(q);k=mh.weight(*[x+q for x in('wrist.','metacarpal1.','metacarpal2.','metacarpal3.','metacarpal4.')],*[f'finger{i}-{j}.{q}' for i in range(1,6) for j in(1,2,3)],'lowerarm02.'+q)>.3;t=TILT[w]
    f1=rot([0,1,0],-sg*t[0])@rot([1,0,0],t[1])@A([0,0,1.]);n1=unit(rot([0,0,1],-sg*30)@A([0,-1.,.0]));n1=unit(n1-f1*(n1@f1));B0=np.stack([f0,n0,np.cross(f0,n0)],1);B1=np.stack([f1,n1,np.cross(f1,n1)],1);R=B1@B0.T;at=A([sg*.375,.030,.170]);T=lambda x:(np.asarray(x,float)-W_)@R.T*SC+at
    P,F,_=mh.part(p,k&REAL);o={};o['hand']=(T(P),F);bone=lambda i,j,e=0:T(b.at(f'finger{i}-{j}.{q}',e))
    # claws, bands of gold on the fingers, spikes on the knuckles
    L=[];G=[];Kn=[];Z=SC/3.05
    for i in range(1,6):
        a,e=bone(i,3),bone(i,3,1);d=unit(e-a);r=(.0275 if i>1 else .032)*Z;nb_=unit(n1-d*(n1@d));L.append(cone(e-d*.030+nb_*-.004,d,r*.80,.120*Z,bend=nb_*.55,n=12,m=12))
        for j,u in((1,.62),(2,.55)):a,e=bone(i,j),bone(i,j,1);d=unit(e-a);r=(.0365 if i>1 else .040)*(1-.13*(j-1))*(.90 if i==5 else 1)*Z*.95;c_=a+(e-a)*u;G+=[ring(c_+d*z,r+.004,.0062 if not z else .0032,d,30,8)[0] for z in(-.012,0,.012)]
        if i>1:a=bone(i,1);Kn.append(cone(a-n1*.030*Z,-n1+f1*.35,.019*Z,.062*Z,bend=f1*.2,n=9))
        a=bone(i,2);Kn.append(cone(a-unit(n1)*.024*Z,-n1+f1*.4,.013*Z,.040*Z,bend=f1*.2,n=8))
    o['claws']=join(L);o['bands']=join(G);o['spikes']=join(Kn)
    # the eye in the palm
    m_=(T(b.at('finger3-1.'+q))+T(b.at('wrist.'+q)))/2+f1*.022;tr=Tree(T(P),F);h,_=tr.ray(m_+n1*.5,-n1);E=(h if h is not None else m_+n1*.04)-n1*.022;X=unit(np.cross(n1,f1));o['white']=ball(E,.056,34,22);lk=unit(n1+A([-sg*.22,-.10,.05]));iris=lathe([(0,.0590),(.012,.0582),(.022,.0552),(.0285,.0510)][::-1],30,E,frame(lk));o['iris']=iris;y_=unit(f1-lk*(f1@lk));x_=np.cross(lk,y_);t_=np.linspace(0,2*pi,28,endpoint=False);V=A([E+lk*.0572+x_*.0058*cos(a)+y_*.0245*sin(a)-lk*.0060*abs(sin(a))**2 for a in t_]);V=np.concatenate([V,V+lk*.0035]);o['slit']=(V,[(i,(i+1)%28,28+(i+1)%28,28+i) for i in range(28)]+[tuple(range(28,56))])
    N1=60;a=np.linspace(0,2*pi,N1,endpoint=False);rr=np.linspace(0,1,8);V=[]
    for q_ in a:
        for u in rr:ex=(1+u*.75);op=.052*abs(cos(q_))**1.0*1.0;V.append(E+n1*(.0605*np.sqrt(max(0,1-min(.98,((.046*cos(q_)*.98)**2+(.028*sin(q_))**2)/.0605**2)))*(1-u)**.8+.012*sin(pi*u)+.010*(1-u)-.012*u)+X*cos(q_)*(.047+.036*u)+f1*sin(q_)*(.0265*(1-.25*cos(q_)**2)+.036*u))
    o['lid']=(A(V),grid(N1,8,True))
    # the cuff that once held it
    d=f1;c0=at-d*.075;o['cuff']=lathe([(.128,-.060),(.140,-.052),(.140,.040),(.126,.050),(.112,.044),(.112,-.055)],56,c0,frame(d));o['cuffgold']=join([ring(c0+d*z,.141,.0085,d,64,10)[0] for z in(-.050,.040)]+[rivets([(c0+frame(d)@A([cos(a_)*.140,sin(a_)*.140,-.006]),frame(d)@A([cos(a_),sin(a_),0])) for a_ in np.arange(14)*2*pi/14],.0125,12,4)]);sd=unit(n1*.8-X*sg*0);o['eyelet']=ring(c0+n1*.158,.030,.0095,X,30,10)[0]
    return o,(c0+n1*.180,E,n1)
ANC={}
MATS=dict(hand=(Msk,2),claws=(Mcl,1),bands=(Mg,0),spikes=(Mcl,0),white=(Mwh,0),iris=(Mey,0),slit=(Mbl,0),lid=(Mli,1),cuff=(Mir,0),cuffgold=(Mg,0),eyelet=(Mir,0))
for w in POSES:
    for sg,q in((-1,'R'),(1,'L')):
        o,an=hand(sg,w);ANC[w,q]=an
        for k,vf in o.items():
            if w=='i0':put(k+q,vf,MATS[k][0],'still',sub=MATS[k][1])
            else:ALT[k+q,w]=np.asarray(vf[0],float)
for q in 'RL':lamp(ANC['i0',q][1]+ANC['i0',q][2]*.16,1.6,VI,'still')
# ---- the core they hold, and the chains
HC={'i0':A([0,-.150,.500]),'i1':A([0,-.150,.508]),'hit':A([0,-.170,.520]),'ow':A([0,-.150,.420])}
for w,c in HC.items():
    L=dict(core=ball(c,.092,44,28),cage=join([ring(c,.108,.0055,rot([0,0,1],25*i)@A([sin(1.2*i),cos(1.2*i),.35*(i-1)]),72,8)[0] for i in range(3)]))
    for q,sg in(('R',-1),('L',1)):a=ANC[w,q][0];b=c+A([sg*.105,.0,-.02]);mid=(a+b)/2+A([0,-.03,-.13 if w!='hit' else -.05]);t=np.linspace(0,1,40);X=A([a*(1-u)**2+mid*2*u*(1-u)+b*u*u for u in t]);s_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1))];X=A([np.interp(np.linspace(0,s_[-1],15),s_,X[:,k]) for k in range(3)]).T;J_=[]
    for q,sg in(('R',-1),('L',1)):
        a=ANC[w,q][0];b=c+A([sg*.105,.0,-.02]);mid=(a+b)/2+A([0,-.03,-.13 if w!='hit' else -.05]);t=np.linspace(0,1,60);X=A([a*(1-u)**2+mid*2*u*(1-u)+b*u*u for u in t]);s_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1))];X=A([np.interp(np.linspace(0,s_[-1],13),s_,X[:,k]) for k in range(3)]).T
        for i in range(12):d=X[i+1]-X[i];l=np.linalg.norm(d);d=d/l;u=unit(np.cross(d,[.13,.9,.31]));v_=np.cross(d,u);x=u if i%2 else v_;an=np.linspace(0,2*pi,18,endpoint=False);J_.append(tube(A([(X[i]+X[i+1])/2+d*cos(k)*(l*.5+.0095)+x*sin(k)*.0135 for k in an]),.0052,7,closed=True))
    L['chains']=join(J_)
    for k,vf in L.items():
        if w=='i0':put(k,vf,dict(core=Mco,cage=Mg,chains=Mir)[k],'still')
        else:ALT[k,w]=np.asarray(vf[0],float)
lamp(HC['i0']+[0,-.13,.02],2.6,VI,'still')
# ---- the throne behind them
bk=.20;O_=[(-.25,.0),(-.235,.60),(-.180,.76),(-.125,.72),(-.090,.88),(-.034,.85),(0,1.10),(.034,.85),(.090,.88),(.125,.72),(.180,.76),(.235,.60),(.25,.0)];put('back',slab(O_,.075,(0,bk,.02)),Mst,'still',bevel=.012,smooth=False);I_=[(-.180,.0),(-.172,.56),(-.115,.655),(-.075,.585),(-.034,.70),(.034,.70),(.075,.585),(.115,.655),(.172,.56),(.180,.0)];put('inner',slab(I_,.012,(0,bk-.043,.02)),stone('inner',(.018,.012,.030),(.006,.004,.012),ro=(.14,.35),wear=.2),'still',bevel=.004,smooth=False)
rim=A([[x,bk-.050,z+.02] for x,z in I_]);put('innerrim',tube(np.concatenate([np.linspace(rim[i],rim[i+1],8,endpoint=False) for i in range(len(rim)-1)]+[rim[-1:]]),.0068,8),Mg,'still');
for sg in(1,-1):
    put('arm%d'%sg,loft([(-.30,.075,.052,5),(.10,.080,.055,5),(.13,.090,.062,5)],28,(sg*.375,.02,.062),rot([1,0,0],90)),Mst,'still',bevel=.006,smooth=False)
put('seat',block((0,.0,.02),(.52,.24,.055)),Mst,'still',bevel=.012,smooth=False);L=[]
q_=np.random.RandomState(4)
for i in range(26):x=q_.uniform(-.50,.50);L.append(block((x,-.20+.10*q_.rand(),.075+.012*q_.rand()),q_.uniform(.010,.030,3),rot(q_.normal(0,1,3),q_.uniform(0,60))))
put('rubble',join(L),Mst,'still',bevel=.003,smooth=False)
show({},at=(0,-.05,.600),half=.62,yaw=0,pitch=6)
