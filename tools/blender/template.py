# the Template: it wants everybody to look alike and starts with their faces. white shells over something dark, no face of its own, a rack of the ones it gives away
from kit import *
MORE={'hands/|hand-fingers-length-incr':2.3,'hands/|hand-fingers-diameter-decr':.7,'neck/neck-scale-vert-incr':1.2,'torso/torso-scale-horiz-decr':.2}
MK=A([-.345,-.390,.560]);CA=A([.350,-.400,.330])
def stand(b):
    b.turn('spine03',[1,0,0],-2);b.turn('neck01',[1,0,0],4);b.turn('head',[1,0,0],2);b.turn('head',[0,0,1],6);b.turn('head',[0,1,0],-9)
    b.reach('R',MK+[-.010,.120,-.105],[-.85,.45,-.6],hand=([.06,-.62,.78],[.25,-.78,-.50]));b.curl('R',[[22,30,18],[26,34,20],[28,36,22],[32,40,24]],thumb=(20,14,16),spread=7)
    b.reach('L',CA+[.030,.085,-.050],[.85,.45,-.6],hand=([-.30,-.93,.20],[-.75,.25,-.55]));b.curl('L',[[48,54,26],[58,68,38],[62,74,42],[66,78,46]],thumb=(22,20,14),spread=3)
P=Person(stand,age=.25,weight='average',muscle='average',more=MORE);nb=P.nb;v=P.v
CY=(.50,.86,1.);PC=(.56,.58,.63);Mp=porcelain('shell',PC,ro=.12,grime=.85,dirt=(.045,.050,.065));Mp2=porcelain('shell2',(.40,.42,.47),ro=.16,grime=.85,dirt=(.030,.034,.046));Mj=leather('joint',(.010,.011,.014),(.022,.024,.030),ro=(.35,.6),cells=160,bump=.0016,wear=0,coat=.3);Mst=metal('steel',(.24,.25,.28),rust=(.05,.05,.06),amt=.10,ro=(.14,.5),wear=.4,hi=(.7,.72,.76),d=.002,bump=.0012);Mk=metal('dark',(.030,.033,.040),rust=(.03,.03,.035),amt=.1,ro=(.28,.6),wear=.7,hi=(.35,.37,.42),d=.003,bump=.0015)
Mcy=fire('line',CY,5.5);Mey=fire('core',CY,8,eye=True)
ft=mh.weight('foot','toe','lowerleg','upperleg')>.5;arm=mh.weight('upperarm','lowerarm','clavicle')>.4;tor=REAL&~P.hd&~P.hR&~P.hL&~ft&(v[:,2]>-.15);P.shell(REAL&~ft&~P.hR&~P.hL&(mh.weight(*[q for q in HEAD if q!='neck'])<.25)&(v[:,2]<P.ey-.105),.002,Mj,'under',sub=1,smooth=2,thick=.003)
ut=tree_of('under')
def plate(name,X,Z,n,m,o,mat=Mp,thick=.010,back=0,rim=None,g='body',sub=1): # a shell that stands off the body, its edges rounded
    vf=lay(ut,X,Z,n,m,o,back=back,sm=2.5);ob=put(name,vf,mat,g,sub=sub,thick=thick,off=1);V=vf[0].reshape(n,m,3);E=np.concatenate([V[:,0],V[-1,1:],V[::-1,-1][1:],V[0,::-1][1:-1]]);return ob,E
L=[];pt=[]
wd=lambda z:np.interp(z,[-.12,.02,.12,.24,.36,.46,.54,.60],[.150,.142,.122,.128,.158,.170,.160,.118])
for sg in(1,-1): # breast shells left and right, a seam between them that glows
    _,E=plate('chest%d'%sg,lambda u,w:sg*(.0052+(wd(.315+.262*w)*.93-.0052)*u),lambda u,w:.315+.262*w-.034*u*(1-w)-.030*u**2.2*w,16,20,.016);pt.append(E)
_,E=plate('belly1',lambda u,w:(2*u-1)*wd(.23+.070*w)*.90,lambda u,w:.222+.078*w-.022*(2*u-1)**2*(1-w),24,9,.013,Mp2);pt.append(E)
_,E=plate('belly2',lambda u,w:(2*u-1)*wd(.15+.062*w)*.92,lambda u,w:.140+.070*w-.018*(2*u-1)**2,24,9,.013,Mp2);pt.append(E)
_,E=plate('belly3',lambda u,w:(2*u-1)*wd(.06+.07*w)*.95,lambda u,w:.046+.082*w-.018*(2*u-1)**2,26,10,.015);pt.append(E)
sm=A([onto(ut,0,z,.0095)[0] for z in np.linspace(.320,.568,30)]);put('seam',strap(g1(sm,1.5,axis=0,mode='nearest'),.0062,.004,False,up=(1,0,0)),Mcy);c,n_=onto(ut,0,.448,.020);R=frame(unit(n_*[0,1,1]));put('coreset',lathe([(.021,.002),(.034,.002),(.037,.006),(.034,.010),(.024,.011),(.021,.006)],44,c,R),Mst);put('core',ball(c+[0,-.006,0],.0205,30,18,(1,.42,1)),Mey);lamp(c+[0,-.09,0],1.1,CY)
# ---- a bell of white for a skirt, cut into strips
S2=[(-.34,.310,.265,2.2,-.01),(-.20,.275,.232,2.2,-.012),(-.08,.232,.196,2.2,-.012),(.0,.198,.168,2.2,-.012),(.072,.166,.142,2.2,-.012)];K_=14
for i in range(K_):
    a0,a1=2*pi*(i+.045)/K_,2*pi*(i+.955)/K_;zz=np.linspace(-.34,.066,16);a=np.linspace(a0,a1,7);V=[]
    for q in a:
        for z in zz:rx=np.interp(z,[s_[0] for s_ in S2],[s_[1] for s_ in S2]);ry=np.interp(z,[s_[0] for s_ in S2],[s_[2] for s_ in S2]);b=1+.030*(1-((q-a0)/(a1-a0)*2-1)**2);V.append([rx*cos(q)*b,-.012+ry*sin(q)*b,z])
    put('bell%d'%i,(A(V),grid(7,16)),Mp if i%2 else Mp2,thick=.010,off=1,sub=1)
put('bellin',loft([(s_[0],s_[1]*.965,s_[2]*.965,s_[3],s_[4]) for s_ in S2],56),Mj);W=ut.loop(.070,90,out=.030);put('belt',strap(W,.020,.009),Mst,bevel=.002);put('beltline',strap(ut.loop(.070,90,out=.0362),.0045,.002),Mcy)
# ---- shoulders, arms, hands: shells with black joints between them
for q,sg in(('R',-1),('L',1)):
    s0,e0,w0=P.arm(q);u=unit(e0-s0);f=unit(w0-e0);l1,l2=np.linalg.norm(e0-s0),np.linalg.norm(w0-e0);Rs=frame(unit(A([sg*.62,-.10,.76])),(0,-1,0));put('cap'+q,lathe([(0,.078),(.030,.074),(.056,.058),(.073,.030),(.078,.0),(.074,-.022),(.066,-.020)][::-1],52,s0+A([sg*.010,-.002,-.002]),Rs),Mp);put('capr'+q,join([ring(s0+A([sg*.010,-.002,-.002])+Rs@A([0,0,-.020]),.0745,.0042,Rs[:,2],52,8)[0]]),Mst)
    put('arm'+q,lathe([(.036,.30*l1),(.046,.34*l1),(.049,.52*l1),(.043,.80*l1),(.035,.84*l1)],40,s0,frame(u)),Mp,q);put('elbow'+q,join([ball(e0,.0385,24,16)]),Mk,q);put('elbowr'+q,join([ring(e0+unit(np.cross(u,f))*.030*k,.0250,.0052,unit(np.cross(u,f)),32,8)[0] for k in(1,-1)]),Mst,q)
    put('fore'+q,lathe([(.032,.16*l2),(.044,.21*l2),(.047,.36*l2),(.036,.84*l2),(.030,.88*l2)],40,e0,frame(f)),Mp,q);put('forel'+q,join([ring(e0+f*l2*k,r_,.0026,f,40,6)[0] for k,r_ in((.62,.0432),(.66,.0422))]),Mcy,q);put('wrist'+q,join([lathe([(.026,-.030),(.030,-.022),(.030,.012),(.026,.020)],32,w0,frame(f))]),Mst,q)
    P.hands(Mj,which=q);L=[]
    n0=P.b.G['wrist.'+q][:3,:3]@P.b.palm(q)[1]
    for i in range(1,6):
        for j in(1,2,3):
            a,b=P.at(f'finger{i}-{j}.{q}'),P.at(f'finger{i}-{j}.{q}',1);d=unit(b-a);l=np.linalg.norm(b-a);r_=(.0104 if i>1 else .0118)*(1.05-.10*j)*(.90 if i==5 else 1);pr=[(r_*.75,.10*l),(r_*1.12,.18*l),(r_*1.16,.5*l),(r_*1.0,.84*l),(r_*.72,.92*l)] if j<3 else [(r_*.75,.10*l),(r_*1.12,.18*l),(r_*1.06,.6*l),(r_*.72,1.0*l),(r_*.30,1.26*l),(0,1.42*l)];L.append(lathe(pr,16,a,frame(d)))
    bk=P.at('wrist.'+q)+(P.at('finger3-1.'+q)-P.at('wrist.'+q))*.52-n0*.0165;fx=unit(P.at('finger3-1.'+q)-P.at('wrist.'+q));y_=-n0;x_=unit(np.cross(fx,y_));hp=[(-.026,-.034),(.026,-.034),(.034,.018),(.026,.036),(-.026,.036),(-.034,.018)];put('back'+q,slab(hp,.010,bk,x_,fx),Mp,q+'h',bevel=.004);put('fing'+q,join(L),Mp,q+'h')
# ---- the head: an egg with a seam. where the face would be, a lid that doesn't quite close
HC=A([0,P.hy-.006,P.ey-.004])
def egg(p,o=0.):q=p-HC.astype(np.float32);d=ell(q,(0,.022,.036),(.080+o,.102+o,.094+o));d=smin(d,ell(q,(0,-.018,-.052),(.060+o,.074+o,.074+o)),.05);return d
Ve,Fe=sculpt(lambda p:egg(p),HC-[.12,.14,.17],HC+[.12,.17,.17],.0036);fr=lambda V:(((V[:,0]-HC[0])/.0655)**2+((V[:,2]-HC[2]+.012)/.098)**2<1)&(V[:,1]<HC[1]+.0)
k=~fr(Ve);ids=np.nonzero(k)[0];mp=-np.ones(len(Ve),int);mp[ids]=np.arange(len(ids));put('skull',(P.toH(Ve[ids]),[tuple(mp[list(f)]) for f in Fe if k[list(f)].all()]),Mp,'head',thick=.004,off=-1);et=Tree(Ve,Fe);n_=64;U_,W_=np.meshgrid(np.linspace(-1,1,n_),np.linspace(-1,1,n_),indexing='ij');X_=.0605*U_*np.sqrt(1-W_*W_/2);Z_=-.012+.093*W_*np.sqrt(1-U_*U_/2);Y_=A([[et.ray(A([HC[0]+x,HC[1]-.6,HC[2]+z]),(0,1,0))[0][1] for x,z in zip(a_,b_)] for a_,b_ in zip(X_,Z_)]);Y_=g1(g1(Y_,1.6,axis=0,mode='nearest'),1.6,axis=1,mode='nearest') # a regular net: the one the formula gave had slivers in it that looked like dirt, and a ragged edge
Fl=np.stack([HC[0]+X_,Y_-.0060,HC[2]+Z_],-1).reshape(-1,3);lf=grid(n_,n_);q=Fl-HC
for sg in(1,-1):Fl[:,1]+=.0085*np.exp(-(((q[:,0]-sg*.027)/.0155)**2+((q[:,2]-.006)/.012)**2)) # only a hint of where eyes would go
o=put('lid',(P.toH(Fl),lf),Mp,'head',thick=.004,off=1);t=np.linspace(0,2*pi,90,endpoint=False);G=[]
for a in t:h,_=et.ray(A([HC[0]+.0630*cos(a),HC[1]-.6,HC[2]-.012+.0955*sin(a)]),(0,1,0));G.append(h+[0,.0030,0] if h is not None else (G[-1] if G else HC))
G=np.stack([g1(A(G)[:,k],3,mode='wrap') for k in range(3)],1);put('gap',tube(P.toH(G),.0050,9,closed=True),Mcy,'head');G2=[et.ray(A([HC[0]+.0672*cos(a),HC[1]-.6,HC[2]-.012+.1003*sin(a)]),(0,1,0))[0] for a in t];G2=np.stack([g1(A([h if h is not None else G[i] for i,h in enumerate(G2)])[:,k],3,mode='wrap') for k in range(3)],1);G2=G2+unit(G2-HC-[0,.03,0])*.0034;put('lip',tube(P.toH(G2),.0040,10,closed=True),Mp,'head');put('headdark',P.toH(ball(HC+[0,.022,-.004],.052,26,16,(1,1.0,1.40))[0]) is None or (P.toH(ball(HC+[0,.022,-.004],.052,26,16,(1,1.0,1.40))[0]),ball((0,0,0),1,26,16)[1]),Mj,'head')
for sg in(1,-1):e=P.toH(HC+[sg*.0795,.024,.006]);d=unit(P.toH(HC+[sg*1.,0.,0])-P.toH(HC));put('ear%d'%sg,join([lathe([(0,.012),(.013,.011),(.020,.005),(.022,-.004)][::-1],32,e,frame(d))]),Mst,'head');put('earl%d'%sg,ring(e+d*.0085,.0120,.0018,d,28,6)[0],Mcy,'head')
nk=P.at('neck01');hb=P.toH(HC+[0,.020,-.100]);put('neck',join([ring(nk*(1-t)+hb*t,.0415-.004*sin(t*pi),.0068,unit(hb-nk),40,8)[0] for t in np.linspace(-.35,.92,8)]),Mk,'>body>head');GW['neck']=np.repeat(np.linspace(0,1,8),320);C=collar(nb,.030,.075,(.074,.026),.70,lean=1.,y=.004);put('collar',(C.reshape(-1,3),grid(70,14)),Mp,sub=1,thick=.008,off=1)
# when it has lost, a piece of the lid breaks out and dark cracks run from there: porcelain, not writing
lt=Tree(Fl,lf);rg=np.random.default_rng(11);ic=A([.017,.030]);an=np.sort(np.linspace(0,2*pi,9,endpoint=False)+rg.uniform(-.24,.24,9));hole=ic+np.stack([cos(an)*.86,sin(an)*1.12],-1)*rg.uniform(.013,.027,9)[:,None]
on=lambda x,z,o=0.:(lambda h:h+[0,-o,0] if h is not None else None)(lt.ray(A([HC[0]+x,HC[1]-.6,HC[2]+z]),(0,1,0))[0]);ONLY['lid']=('i0','i1','hit')
V,F=slab(hole,.15,HC+[0,-.075,0],(1,0,0),(0,0,1));cut=put('cutter',(P.toH(V),F),Mp,'head',smooth=False);ONLY['cutter']=();lb=put('lidb',(P.toH(Fl),lf),Mp,'head',thick=.004,off=1);ONLY['lidb']=('ow',);q=lb.modifiers.new('cut','BOOLEAN');q.operation='DIFFERENCE';q.object=cut;q.solver='EXACT'
Lc=[]
def run(p,d,r,n,fork=1):
    L=[p]
    for i in range(n):
        d=d+rg.uniform(-.42,.42);p=p+A([cos(d),sin(d)])*rg.uniform(.010,.017)
        if on(*p) is None or (p[0]/.0585)**2+((p[1]+.012)/.0905)**2>1:break
        L.append(p)
        if fork and rg.random()<.42:run(p,d+rg.choice([-1,1])*rg.uniform(.6,1.0),r*.62,3,0)
    if len(L)<2:return
    a=A(L);t=np.linspace(0,len(a)-1,len(a)*4);a=np.stack([np.interp(t,range(len(a)),a[:,k]) for k in(0,1)],-1);a[1:-1]+=rg.uniform(-.0009,.0009,(len(a)-2,2));q=[on(*z,.0042) for z in a];q=A([z for z in q if z is not None]);Lc.append(tube(P.toH(q),np.linspace(r,r*.35,len(q)),6))
for i in(0,2,3,4,6,7,8):run(hole[i],np.arctan2(*(hole[i]-ic)[::-1]),.0023,9)
put('cracks',join(Lc),K.Mat('crackd').end((.003,.004,.006),1.,0),'head');ONLY['cracks']=('ow',)
L=[]
for (a_,b_),o_,ax_,dg,k_ in(((0,4),(.030,-.062,-.070),(1,.4,.2),48,.95),((3,7),(-.026,-.055,-.118),(.3,1,.4),-62,.85),((6,10),(.050,-.050,-.150),(1,-.3,.6),80,.8)): # and three splinters on their way down
    Q_=A([hole[z%9] for z in range(a_,b_)]+[ic]);c=Q_.mean(0);V,F=slab((Q_-c)*k_,.0050,(0,0,0),(1,0,0),(0,0,1));L.append((V@rot(ax_,dg).T+HC+A([c[0]+o_[0],o_[1]-.055,c[1]+o_[2]]),F))
put('splinters',join(L),Mp,'head',bevel=.0008,smooth=False);ONLY['splinters']=('ow',)
# ---- the faces it gives away: one face, over and over
Fm=mh.human(age=.3,weight='average',more={'@eyeBlinkLeft':1,'@eyeBlinkRight':1})*.5+mh.human(age=.3,weight='average',sex='female',more={'@eyeBlinkLeft':1,'@eyeBlinkRight':1})*.5
ez=Fm[mh.rng('helper-l-eye')][:,2].mean();hy=mh.joint(Fm,mh.RG['head']['head'])[1];q0=Fm-A([0,hy,ez]);k=(mh.weight(*HEAD)>.5)&REAL&((q0[:,0]/.066)**2+((q0[:,2]+.018)/.102)**2<1)&(q0[:,1]<-.030);Vm,Ff,_=mh.part(q0,k);Vm=Vm-A([0,-.068,-.018])
from collections import Counter
ed=Counter(tuple(sorted((f[i],f[(i+1)%len(f)]))) for f in Ff for i in range(len(f)));bd=sorted({i for e,c_ in ed.items() if c_==1 for i in e});rr_=np.sqrt((Vm[bd,0]/.066)**2+(Vm[bd,2]/.102)**2);Vm[bd,0]/=rr_;Vm[bd,2]/=rr_ # a clean rim
def mask(name,c,R,k_=1.,g='body',mat=Mp):put(name,(Vm*k_@A(R).T+A(c),Ff),mat,g,sub=2,thick=.005,off=-1)
face=lambda yaw,pitch=0,roll=0:rot([0,0,1],yaw)@rot([1,0,0],pitch)@rot([0,1,0],roll)
L=[];Ld=[];n=0
for sg,h0,cnt in((-1,1.02,3),(1,.88,3)): # two jointed arms from its back, faces on hooks
    A0=A([sg*.075,.105,.440]);A1=A([sg*.215,.190,h0-.10]);A2=A([sg*.250,.090,h0+.010]);A3=A([sg*.560,.030,h0+.055]);L+=[tube(A([A0,A1]),.0150,14),tube(A([A1,A2]),.0130,14),tube(spline([A2,(A2+A3)/2+[0,0,.022],A3],20),np.linspace(.0115,.0080,20),12)];Ld+=[ball(A1,.0245,20,12),ball(A2,.0205,20,12),ball(A0,.030,20,12)]
    for i in range(cnt):
        t=(i+.35)/cnt;p=A2*(1-t)+A3*t+[0,0,.022*4*t*(1-t)-.012];c=p+[0,-.020,-.105];L.append(tube(A([p,p+[0,-.012,-.030]]),.0032,8));mask('mask%d'%n,c,face(sg*6+(i-1)*4,4,0),.80);n+=1
put('rack',join(L),Mst);put('rackj',join(Ld),Mk)
mask('offered',MK+[.0,-.030,.045],face(-14,-10,7),.98,'Rh');put('offerl',join([tube((lambda V:V)(A([(MK+[.0,-.030,.045])+face(-14,-10,7)@A([.0665*cos(a),.036,-.0+.1035*sin(a)]) for a in np.linspace(0,2*pi,60,endpoint=False)])),.0022,6,closed=True)]),Mcy,'Rh')
# ---- callipers that measure you
h=(P.at('finger2-3.L')+P.at('finger1-3.L'))/2;ax=unit(A([.42,-.30,.86]));sd=unit(np.cross(ax,[0,1,.25]));L=[]
for s_ in(1,-1):X=spline([h-ax*.030,h+ax*.060+sd*s_*.054,h+ax*.150+sd*s_*.078,h+ax*.235+sd*s_*.040,h+ax*.275+sd*s_*.010],34);L.append(tube(X,np.linspace(.0100,.0012,34),10,flat=.7))
L+=[lathe([(0,-.010),(.016,-.009),(.018,0),(.016,.009),(0,.010)],28,h-ax*.030,frame(np.cross(sd,ax))),tube(spline([h+ax*.080+sd*.058,h+ax*.105,h+ax*.080-sd*.058],20),.0030,8)];put('callipers',join(L),Mp,'Lh');put('calll',join([ball(h+ax*.275+sd*s_*.008,.0036,10,7) for s_ in(1,-1)]),Mcy,'Lh')
sR,eR,wR=P.arm('R');sL,eL,wL=P.arm('L')
show(dict(neck=nk,hip=(-.16,.16),R=(sR,eR,wR,.5),L=(sL,eL,wL,.5)),at=(-.022,-.05,.600),half=.635,k=.80,poses=dict(hit=dict(lift=8,liftL=9,lean=9)))
