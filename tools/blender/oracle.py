# the Smoke Oracle: a hood with nobody in it. a black mirror where the face would be, and in it, faintly, how you die
from kit import *
MORE={'hands/|hand-fingers-length-incr':1.9,'hands/|hand-fingers-diameter-decr':.8,'neck/neck-scale-vert-incr':.4}
ST=A([-.375,-.330,0.]);CD=A([.330,-.380,.420])
def stand(b):
    b.turn('spine03',[1,0,0],8);b.turn('spine01',[1,0,0],10);b.turn('neck01',[1,0,0],10);b.turn('head',[1,0,0],-10);b.turn('head',[0,0,1],8)
    b.reach('R',ST+[-.032,.074,.455],[-.8,.45,-.7],hand=([.13,-.97,.12],[.97,.13,0]));b.curl('R',[[58,76,46],[64,80,48],[68,84,50],[72,84,52]],thumb=(16,22,26))
    b.reach('L',CD+[.0,.095,-.075],[.8,.45,-.75],hand=([-.10,-.90,.42],[-.20,.36,.91]));b.curl('L',[[2,16,16],[8,24,20],[18,34,26],[26,42,32]],thumb=(-8,2,8),spread=12)
P=Person(stand,age=.85,weight='min',more=MORE);nb=P.nb;Q=np.random.RandomState(14)
VO=(1.,.70,.22);PL=(.040,.0065,.030);tr=borders('arrows');Mr=cloth('plum',PL,(.085,.018,.062),ro=.60,sheen=.35,sheenc=(1.,.55,.85),fold=.0045,trim=('bd',.060,'bl',tr));Ml=cloth('lining',(.115,.055,.012),(.20,.10,.025),ro=.5,sheen=.5,sheenc=(1,.8,.4));Md=cloth('under',(.016,.007,.018),(.034,.016,.034),ro=.75,sheen=.2,wet=None);Mg=gilt(c=(.66,.40,.11),amt=.30,ro=.23);Mk=skin(c1=(.090,.075,.085),c2=(.038,.028,.038),deep=(.008,.005,.010),spot=(.020,.014,.022),sp=.6,gloss=(.4,.7),coat=.1,sss=.1,bump=.004)
Mb=bone(c1=(.60,.53,.40),c2=(.22,.17,.11),coat=.25);Mbl=K.Mat('glass').end((.002,.002,.004),.03,0,None,coat=1.,cr=.01);Mgo=fire('gold',VO,6);Msm=smoky('smoke',(.026,.016,.032),(.100,.072,.110),glow=(1.,.58,.14),e=2.8);Mom=metal('omengold',(.34,.19,.055),rust=(.014,.008,.012),amt=.50,ro=(.26,.55),wear=.5,hi=(.85,.60,.25),d=.003,bump=.0014,scale=1.6,grime=.95);Mw=wood('staff',(.022,.012,.016),(.070,.040,.040));Mcl=glassy('orb',VO,5.,base=(.008,.004,.006),scale=11);Mv=jelly('vial',VO,2.6,base=(.20,.14,.04))
def fall():
    F=Fall(P.p);robe(F,nb,length=.98,folds=.016);sleeve(F,P,'R',w1=.165);sleeve(F,P,'L',w1=.165);F.settle(50);mantle(F,nb,open_=1.0,length=.92,clasp=None,mass=.45,bend=2.0,wide=1.06,up=.055);F.settle(58);return F.done()
D=fallen(fall);n,m,_=D['robe'].shape;put('robe',(D['robe'].reshape(-1,3),grid(n,m,True)),Md,sub=1,thick=.004)
for q in 'RL':n,m,_=D['sleeve'+q].shape;o=put('sleeve'+q,(D['sleeve'+q].reshape(-1,3),grid(n,m,True)),[Mr,Ml],q,sub=1,thick=.006,mo=1);fatt(o,'bd',np.broadcast_to((1-np.linspace(0,1,m))*.46,(n,m)).ravel());fatt(o,'bl',np.broadcast_to(np.arange(n)[:,None]*.019,(n,m)).ravel())
n,m,_=D['cope'].shape;o=put('cope',(D['cope'].reshape(-1,3),grid(n,m,flip=True)),[Mr,Ml],sub=1,thick=.007,mo=1,off=1);hems(o,n,m,.92,open_=1.0)
# ---- the hood, and what stands in it instead of a face
Mh=cloth('hoodcloth',(.024,.004,.018),(.052,.011,.038),ro=.66,sheen=.10,sheenc=(1.,.55,.85),fold=.010,stretch=(2.2,2.2,.25));o,HV,E=hood(P,h=.335,w=.138,d=.152,open0=.86,mat=[Mh,Ml],rim=Mg,back=.12,droop=.12);put('dark',P.toH(ball((0,P.hy+.045,P.ey+.012),.112,30,18,(1.,.95,1.18))[0]) if False else (P.toH(ball((0,P.hy+.050,P.ey+.012),.108,30,18,(1.,.92,1.15))[0]),ball((0,0,0),1,30,18)[1]),K.Mat('void').end((.002,.001,.003),.95),'head')
def omen(x,y): # a skull in smoke
    from scipy.ndimage import gaussian_filter as gf
    r=np.sqrt(x*x+y*y);cr=np.sqrt((x/.40)**2+((y-.16)/.42)**2);jw=np.maximum(np.abs(x)/.235,np.abs(y+.34)/.24);sk=np.maximum(ss(1.04,.94,cr),ss(1.10,.92,jw));ey=ss(1.05,.75,np.sqrt(((np.abs(x)-.165)/.105)**2+((y-.06)/.115)**2));no=ss(1.1,.7,np.sqrt((x/.052)**2+((y+.145)/.075)**2));te=(np.abs(((x*13)%1)-.5)<.10)*(np.abs(y+.40)<.10)*(np.abs(x)<.2);k=sk*(1-ey)*(1-no)*(1-.8*te);h,w=x.shape;z=gf(Q.rand(h,w),14);z=(z-z.min())/(z.max()-z.min());z2=gf(Q.rand(h,w),5);z2=(z2-z2.min())/(z2.max()-z2.min());return gf(k,2.0)*(.35+.9*z)*(.6+.6*z2)+.10*ss(1.,.2,r)*z,z*ss(1.0,.55,r),k
Om=drawn('omen',256,320,omen);Mm=K.Mat('mirror');k,z_,_=Mm.image(Om,Mm.attr('pu'),Mm.attr('pv'));fz=Mm.n('ShaderNodeLayerWeight',out='Facing',i_Blend=.30);Mm=Mm.end((.0025,.002,.0035),.045,0,Mm.bump(Mm.noise(9,3),.003,.5),coat=1.,cr=.012,emit=(1.,.52,.16),es=Mm.math('ADD',Mm.math('MULTIPLY',z_,.05),Mm.math('MULTIPLY',Mm.math('POWER',fz,3.),.55)))
def mini(p):x=np.abs(p[...,0]);q=np.stack([x,p[...,1],p[...,2]],-1);d=ell(p,(0,.05,.14),(.46,.54,.46));d=smin(d,ell(q,(.20,-.40,.115),(.21,.10,.070),rot([0,1,0],-12)),.08);d=smin(d,ell(q,(.29,-.28,-.13),(.17,.15,.075),rot([0,1,0],20)),.08);d=smin(d,ell(p,(0,-.24,-.36),(.245,.24,.23)),.12);d=smax(d,-ell(q,(.185,-.50,.015),(.130,.24,.105),rot([0,1,0],-10)),.03);d=smax(d,-ell(q,(.036,-.54,-.175),(.040,.18,.085),rot([0,1,0],12)),.02);d=smax(d,-ell(q,(.52,-.12,-.05),(.12,.26,.20)),.05);return smax(d,-(np.abs(p[...,2]+.40)-.006-.0*x),.012)*1.
SKB=sculpt(mini,(-.55,-.62,-.65),(.55,.65,.66),.022);kS=.168;pS=A([0,P.hy-.062+.52*kS*.36,P.ey-.012-.004]);o=put('omen',(P.toH(SKB[0]*kS*[1,.92,1.05]+pS),SKB[1]),Mom,'head');uvs(o,np.full(len(SKB[0]),.02),np.full(len(SKB[0]),.02));Vs=SKB[0]
put('omeneyes',P.toH(np.concatenate([ball(pS+A([sg*.185*kS,-.36*kS*.92,.015*kS*1.05]),.0062,14,9)[0] for sg in(1,-1)])) and None if False else (P.toH(join([ball(pS+A([sg*.185*kS,-.345*kS*.92,.012*kS*1.05]),.0070,14,9) for sg in(1,-1)])[0]),join([ball((0,0,0),1,14,9),ball((0,0,0),1,14,9)])[1]),Mgo,'head')
u=np.linspace(0,2*pi,64,endpoint=False);rr=np.linspace(.001,1,16);U,R_=np.meshgrid(u,rr,indexing='ij');mx,mz,my=.076,.104,-.062;V=np.stack([mx*R_*cos(U),P.hy+my-.006*(1-R_**2),P.ey-.012+mz*R_*sin(U)],-1);o=put('mirror',(P.toH(V.reshape(-1,3)),grid(64,16,True)),Mm,'head');uvs(o,.5+.5*(R_*cos(U)).ravel(),.5+.5*(R_*sin(U)).ravel());fr=P.toH(np.stack([mx*1.03*cos(u),np.full(64,P.hy+my-.001),P.ey-.012+mz*1.03*sin(u)],-1));fd=unit(P.toH([0,-1,0])-P.toH([0,0,0]));put('frame',join([tube(fr,.0072,10,closed=True),tube(fr+fd*.004,.0028,6,closed=True)]+[cone(P.toH([mx*1.08*cos(a),P.hy+my+.0,P.ey-.012+mz*1.08*sin(a)]),P.toH([cos(a),-.25,sin(a)])-P.toH([0,0,0]),.0062,.020,n=8) for a in (pi/2-.35,pi/2,pi/2+.35,-pi/2-.3,-pi/2,-pi/2+.3)]),Mg,'head');lamp(P.toH([0,P.hy-.24,P.ey]),.32,VO,'head')
# ---- smoke that climbs out of the hood in threads, the way incense does: in lumps it looked like clay
M=K.Mat('wisp');f=M.n('ShaderNodeLayerWeight',out='Facing',i_Blend=.42);ht=M.attr('heat');nw=M.noise(30,5,.6,dist=.8);Mws=M.end(M.mix(M.step(nw,.3,.7),(.075,.052,.085),(.21,.16,.23)),.9,0,sss=.2,sssr=(.4,.35,.35),scale=.02,thru=.8,emit=M.mix(ht,(.80,.16,.05),(1.,.60,.16)),es=M.math('MULTIPLY',M.math('POWER',ht,2.0),1.25),alpha=M.math('MULTIPLY',M.attr('fade'),M.math('MULTIPLY',M.math('SUBTRACT',1.,M.math('POWER',f,1.6)),M.math('ADD',.26,M.math('MULTIPLY',nw,.72)))))
def threads(X,n,r0,R1,turns,seed):
    q=np.random.RandomState(seed);X=spline(X,90);T=np.gradient(X,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];e=unit(np.cross(T[0],[0,1.,0]));E1=[]
    for t_ in T:e=unit(e-t_*(e@t_));E1.append(e)
    E1=A(E1);E2=np.cross(T,E1);t=np.linspace(0,1,64);V=[];H=[]
    for k in range(n):
        ph=2*pi*k/n+q.uniform(-.5,.5);tw=turns*q.uniform(.6,1.35);en=q.uniform(.66,1.);g=lambda a:np.stack([np.interp(t*en,np.linspace(0,1,90),a[:,c]) for c in range(3)],-1);u=t*en;o_=q.uniform(.25,1.)*(r0*1.05*(1-u)*ss(0,.25,u)+R1*u**1.5);w=ph+tw*2*pi*u;C=g(X)+(g(E1)*cos(w)[:,None]+g(E2)*sin(w)[:,None])*o_[:,None]+q.normal(0,1,3)*(R1*.55*(u**2*sin(u*7+ph)))[:,None]
        V.append(tube(C,(r0*.185*(1-u)**.6*(.55+.45*ss(0,.3,u))+.0030)*q.uniform(.6,1.15)*(1-.85*ss(.72,1.,t)),12,flat=q.uniform(.30,.6),up=q.normal(0,1,3)));H.append(np.repeat((1-ss(.55,1.,t))*ss(.0,.16,t),12))
    return join(V),np.concatenate(H)
up=unit(P.toH([0,0,1])-P.toH([0,0,0]))
for i,(sg,l,dx,r0,sd,n_) in enumerate(((-1,.30,.150,.034,4,30),(1,.34,.165,.037,9,32),(1,.22,.03,.026,13,16))):
    b=P.toH([sg*.010*(i<2),P.hy-.045,P.ey+.082]);X=[b,b+up*.045+[sg*.012,-.030,0],b+up*(.075+l*.30)+[sg*dx*.50,-.030,0],b+up*(.075+l*.64)+[sg*dx*1.02,-.005,0],b+up*(.075+l*.94)+[sg*dx*.94,.01,0],b+up*(.075+l*1.14)+[sg*dx*.46,.0,0]];vf,h_=threads(X,n_,r0,.030,1.1,sd);o=put('smoke%d'%i,vf,Mws,'head');fatt(o,'heat',np.clip(1-np.linalg.norm(vf[0]-b,axis=1)/(l*.95+.05),0,1)**1.1);z_=vf[0][:,2];fatt(o,'fade',h_*(1-ss(1.20,1.31,z_)))
lamp(P.toH([0,P.hy-.05,P.ey+.23]),.9,VO,'head')
# smoke round his hem and out of the sleeve
wR=D['sleeveL'][:, -1].mean(0);X=spline([wR+[0,0,.02],wR+[.04,-.05,-.07],wR+[.0,-.08,-.17],wR+[-.09,-.08,-.24]],22);vf=plume(X,np.linspace(.040,.075,22),seed=21,h=.0085,amp=.5,puffs=24);o=put('smokeL',vf,Msm,'Lh');fatt(o,'heat',np.clip(1-np.linalg.norm(vf[0]-(CD+[0,0,-.05]),axis=1)/.18,0,1)*.7);fatt(o,'fade',np.full(len(vf[0]),.85))
# ---- the staff: rings within rings round a black bead
z=np.linspace(-.45,.860,60);put('shaft',tube(np.stack([ST[0]+.005*sin(z*8),ST[1]+.004*cos(z*6),z],-1),.0125+.0016*sin(z*31),14),Mw,'Rh');C=ST+[0,0,.990];L=[ring(C,.104,.0092,(.25,-1,.10),80,12)[0],ring(C,.086,.0052,(.9,-.35,.30),72,9)[0],ring(C,.070,.0048,(-.25,-.45,.90),64,9)[0],ring(C,.054,.0040,(.55,-.75,-.45),56,8)[0]]
for i in range(16):a=i*pi/8;_,x_,y_=ring(C,.1,.001,(.25,-1,.10),4,3);d=x_*cos(a)+y_*sin(a);L.append(ball(C+d*.106,.0088 if i%4 else .0125,12,8))
L+=[ring(ST+[0,0,q],.0165+.004*(q>.85),.0050,(0,0,1),28,8)[0] for q in(.64,.76,.862,.878)];L.append(lathe([(.012,-.03),(.024,-.010),(.016,.008),(.008,.014)],24,ST+[0,0,.878]))
for sg in(1,-1):L.append(tube(spline([ST+[0,0,.875],ST+[sg*.030,0,.880],ST+[sg*.024,0,.890]],10),.0045,7))
put('rings',join(L),Mg,'Rh');put('bead',ball(C,.034,34,22),Mcl,'Rh');lamp(C+[0,-.10,0],1.3,VO,'Rh')
# ---- cards of bone, in a curve through the air
W_,H_=.047,.074
def face(kind):
    from PIL import Image,ImageDraw
    from scipy.ndimage import gaussian_filter as gf
    S4=4;w,h=160*S4,252*S4;im=Image.new('L',(w,h),0);d=ImageDraw.Draw(im);X=lambda x:w/2+x*w/2;Y=lambda y:h/2-y*h/2;ln=lambda P_,t:d.line([(X(x),Y(y)) for x,y in P_],fill=255,width=int(t*w),joint='curve')
    ln([(-.82,.88),(.82,.88),(.82,-.88),(-.82,-.88),(-.82,.88),(.8,.88)],.028);ln([(-.72,.82),(.72,.82),(.72,-.82),(-.72,-.82),(-.72,.82),(.7,.82)],.012);t=np.linspace(0,2*pi,80)
    if kind==0:ln([(.42*cos(a),.27*sin(a)) for a in t],.075);ln([(.17*cos(a),.11*sin(a)) for a in t],.05)
    if kind==1:
        for o_ in(.20,-.08):ln([(-.42,o_-.13),(0,o_+.13),(.42,o_-.13)],.075)
    if kind==2:
        for x in(-.32,0,.32):ln([(x+.16,.38),(x+.02,.08),(x-.12,-.40)],.055)
    if kind==3:
        for y_ in(.24,0,-.24):ln([(x,y_+.07*sin(x*9)) for x in np.linspace(-.48,.48,40)],.055)
    if kind==4:ln([(.40*sin(a)*(1-.35*cos(a)),-.06+.36*-cos(a)*1.0) for a in t],.06);ln([(0,.02),(0,-.24)],.05)
    if kind==5:
        for r_ in(.12,.25,.38):ln([(r_*1.1*cos(a),r_*.72*sin(a)) for a in np.linspace(.5+r_*6,.5+r_*6+4.9,60)],.05)
    m_=np.asarray(im.resize((160,252),Image.LANCZOS),float)/255;return K.picture('card%d'%kind,np.stack([m_,gf(m_,1.2),m_*0],-1).astype(np.float32))
arc=lambda t:A([CD[0]+.040-.440*t,-.480-.050*sin(pi*t),CD[2]+.105+.055*sin(pi*t*1.02)-.215*t]);
for i in range(6):
    t=i/5;c=arc(t);d=unit(arc(min(1,t+.02))-arc(max(0,t-.02)));tilt=(-22+46*t)*-1+Q.uniform(-6,6);R=rot([0,0,1],(.5-t)*-46+Q.uniform(-6,6))@rot([1,0,0],-8+Q.uniform(-5,5))@rot([0,1,0],tilt*.55);M=K.Mat('cardm%d'%i);a,b,_=M.image(face(i),M.attr('pu'),M.attr('pv'));nz=M.noise(26,6,.6);f_=M.attr('ff');a=M.math('MULTIPLY',a,f_);col=M.mix(M.step(nz,.38,.72),(.60,.53,.39),(.30,.23,.15));M=M.end(M.mix(a,col,(.020,.008,.010)),M.lerp(nz,.34,.6),0,M.bump(M.math('SUBTRACT',nz,M.math('MULTIPLY',M.math('MULTIPLY',b,f_),1.6)),.0016,.9),coat=.3,sss=.2,sssr=(.5,.4,.25),scale=.006,emit=VO,es=M.math('MULTIPLY',a,1.5 if i in(1,4) else .35),thru=.25)
    k=9;X=np.linspace(-W_,W_,k);Z=np.linspace(-H_,H_,k);XX,ZZ=np.meshgrid(X,Z,indexing='ij');YY=-.006*(1-(XX/W_)**2);V=np.concatenate([np.stack([XX,YY,ZZ],-1).reshape(-1,3),np.stack([XX,YY+.0042,ZZ],-1).reshape(-1,3)]);F=[(p_*k+j,(p_+1)*k+j,(p_+1)*k+j+1,p_*k+j+1) for p_ in range(k-1) for j in range(k-1)];F=F+[tuple(k*k+q for q in f)[::-1] for f in F];rim=[p_*k for p_ in range(k)]+[(k-1)*k+j for j in range(1,k)]+[p_*k+k-1 for p_ in range(k-2,-1,-1)]+[j for j in range(k-2,0,-1)];F+=[(rim[q],k*k+rim[q],k*k+rim[(q+1)%len(rim)],rim[(q+1)%len(rim)]) for q in range(len(rim))];o=put('card%d'%i,(V@R.T+c,F),M,'Lh' if t<.5 else 'body');uvs(o,np.tile(((XX/W_+1)/2).ravel(),2),np.tile(((ZZ/H_+1)/2).ravel(),2));fatt(o,'ff',np.r_[np.ones(k*k),np.zeros(k*k)])
P.hands(Mk);put('clawR',join([cone(p-d_*.014,d_,.0070,.040,bend=(0,0,-.14),n=10) for p,d_ in P.tips('R')]+[ring(p-d_*.012,.0074,.0022,d_,18,6)[0] for p,d_ in P.tips('R')]),Mg,'Rh');put('clawL',join([cone(p-d_*.014,d_,.0070,.040,bend=(0,0,-.14),n=10) for p,d_ in P.tips('L')]+[ring(p-d_*.012,.0074,.0022,d_,18,6)[0] for p,d_ in P.tips('L')]),Mg,'Lh')
# ---- what he sells: strings of bones, coins and small lights across his chest
SK=sculpt(mini,(-.55,-.60,-.65),(.55,.65,.66),.055);ct=tree_of('cope','robe');Bn,Go,Vi=[],[],[]
for k,(x0,x1,z0,dp) in enumerate(((-.115,.120,nb[2]-.085,.120),(-.150,.155,nb[2]-.105,.215))):
    t=np.linspace(-1,1,21);ln,_=along(ct,[(x0+(x1-x0)*(q+1)/2,z0-dp*(1-q*q)) for q in t],90,.012,2);put('string%d'%k,tube(ln,.0022,6),Mg)
    for i in range(3,88,6):
        p=ln[i]+[0,-.006,-.004];q=Q.rand();d=A([Q.normal(0,.2),-1.,Q.normal(0,.15)])
        if (i//6)%4==1:Bn.append(turn(SK,rot([0,0,1],Q.uniform(-25,25))@rot([1,0,0],Q.uniform(-8,12)),p+[0,-.006,-.016],.0245 if k else .021))
        elif (i//6)%4==3:Go.append(lathe([(0,-.0015),(.0125,-.0015),(.0135,0),(.0125,.0015),(.0052,.0015),(.0050,-.0005),(0,-.0005)],24,p+[0,-.004,-.014],frame(d)))
        else:Bn.append(cone(p,A([Q.normal(0,.12),-.1,-1.]),.0052,Q.uniform(.022,.044),bend=(Q.normal(0,.15),0,0),n=8))
    for i in(24,60):p=ln[i]+[0,-.012,-.020];Vi.append(lathe([(0,-.026),(.0085,-.024),(.0105,-.010),(.0085,.004),(.0045,.010),(.0045,.016),(0,.016)],18,p));Go.append(ring(p+[0,0,.012],.0060,.0020,(0,0,1),16,6)[0])
put('bones',join(Bn),Mb,sub=1);put('coins',join(Go),Mg);put('vials',join(Vi),Mv)
C2=collar(nb,.012,.040,(.098,.034),.90,lean=1.2);put('collar',(C2.reshape(-1,3),grid(70,14)),[Mh,Ml],sub=1,thick=.007,mo=1,off=1);put('collarrim',tube(C2[:,-1],.0046,8),Mg);cl=onto(tree_of('robe'),0,nb[2]-.075,.016)[0];put('clasp',join([ring(cl,.032,.0070,(0,-1,.1),44,10)[0],ring(cl,.020,.0034,(0,-1,.1),36,8)[0],lathe([(0,.004),(.030,.002),(.030,-.004),(0,-.006)],32,cl+[0,.006,0],frame([0,-1,.1]))]),Mg);put('claspgem',ball(cl+[0,-.004,0],.0145,22,14,(1,.6,1)),Mgo)
sR,eR,wR_=P.arm('R');sL,eL,wL=P.arm('L')
show(dict(neck=P.at('neck01'),R=(sR,eR,wR_,.55),L=(sL,eL,wL,.5)),at=(-.01,-.05,.700),half=.635)
