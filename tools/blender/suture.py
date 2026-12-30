# Baron Suture: a surgeon whose coat was several people's. a needle like a sword, a second pair of arms
from kit import *
MORE={'cheek/|cheek-volume-decr':1,'cheek/|cheek-bones-incr':1,'head/head-scale-vert-incr':.7,'neck/neck-scale-vert-incr':.7,'chin/chin-jaw-drop-incr':.3,'nose/nose-hump-incr':.7,'nose/nose-scale-depth-incr':.5,'hands/|hand-fingers-length-incr':1.8,'hands/|hand-fingers-diameter-decr':.9,'torso/torso-scale-horiz-incr':.3,'@browDownLeft':.7,'@browDownRight':.7,'@noseSneerLeft':.5,'@mouthStretchLeft':.6,'@mouthStretchRight':.6}
NE=A([-.375,-.300,.0]) # the long needle: where it stands
def stand(b):
    b.turn('spine03',[1,0,0],5);b.turn('spine01',[1,0,0],7);b.turn('neck01',[1,0,0],10);b.turn('head',[1,0,0],-9);b.turn('head',[0,0,1],9);b.turn('head',[0,1,0],-5)
    for q in 'LR':b.turn('clavicle.'+q,[0,1,0],-5 if q=='L' else 5)
    b.reach('R',NE+[-.030,.072,.46],[-.8,.45,-.6],hand=([.14,-.97,.12],[.97,.14,0]));b.curl('R',[[60,80,46],[66,84,50],[70,86,52],[74,86,56]],thumb=(16,24,28))
    b.reach('L',[.215,-.375,.515],[.8,.35,-.7],hand=([-.45,-.80,.35],[-.60,.10,-.55]));b.curl('L',[[46,40,18],[62,58,30],[70,66,36],[74,70,40]],thumb=(22,24,16),spread=5)
def stand2(b): # whoever else is in there: only his arms come out
    b.turn('spine03',[1,0,0],5);b.turn('spine01',[1,0,0],7)
    for q in 'LR':b.turn('clavicle.'+q,[0,1,0],-16 if q=='L' else 16)
    b.reach('R',[-.415,.020,.905],[-.9,.35,-.35],hand=([-.10,-.45,.90],[.75,-.60,.0]));b.curl('R',[[30,40,24],[40,52,30],[48,58,36],[52,62,40]],thumb=(20,20,16),spread=4)
    b.reach('L',[.420,.020,.850],[.9,.30,-.45],hand=([.20,-.72,.66],[-.70,-.62,-.1]));b.curl('L',[[40,56,34],[48,62,38],[54,66,42],[58,68,44]],thumb=(20,24,20),spread=4)
P=Person(stand,age=.62,weight='min',more=MORE);B=Person(stand2,age=.75,weight='min',more={'hands/|hand-fingers-length-incr':1.9,'hands/|hand-fingers-diameter-decr':1})
nb=P.nb;OX,OX2,OX3,BK=(.045,.0045,.008),(.016,.0035,.007),(.080,.010,.012),(.010,.006,.008)
Mcoat=patchwork('coat',[OX,OX2,OX3,(.022,.009,.015),(.115,.055,.036)],11.5,ro=(.50,.74),thread=(.55,.20,.10),coat=.10,bump=.0045);Mhat=patchwork('hat',[(.020,.0035,.006),(.040,.006,.009),(.012,.0035,.006),(.080,.036,.026)],8,ro=(.52,.76),thread=(.50,.17,.09),coat=.08);Mblk=leather('black',BK,(.035,.018,.020),coat=.45);Mlin=cloth('lining',(.13,.008,.014),sheen=.8,sheenc=(1,.3,.3));Mg=gilt(amt=.45);Mst=metal('steel',(.20,.205,.215),amt=.12,ro=(.16,.6),wear=.4,d=.003);Mth=fire('thread',(1.,.045,.035),2.6);Msk=skin(c1=(.66,.52,.45),c2=(.42,.28,.25),spot=(.36,.10,.10),sp=.45,vein=(.20,.08,.14),deep=(.16,.045,.05));Msk2=skin('skin2',c1=(.36,.33,.24),c2=(.17,.15,.095),spot=(.10,.12,.06),sp=.4,deep=(.02,.022,.01));Msk3=skin('skin3',c1=(.22,.20,.25),c2=(.10,.085,.12),spot=(.06,.04,.08),deep=(.016,.012,.02))
def fall():
    F=Fall(P.p);mantle(F,nb,open_=1.30,length=.92,clasp=None,mass=.45,bend=2.4,wide=1.10,up=.055);F.settle(56);return F.done()
D=fallen(fall)
# ---- the coat fits: body and arms, open in front over a laced waistcoat
v=P.v;arm=mh.weight('upperarm','lowerarm01','lowerarm02','clavicle')>.4;tor=REAL&~P.hd&~P.hR&~P.hL&(v[:,2]>-.12)&(mh.weight('upperleg','lowerleg','foot','toe')<.5);fr=(v[:,1]<-.02)&(np.abs(v[:,0])<.022+.070*ss(.05,.50,v[:,2])+.06*ss(.20,-.12,v[:,2]))&(v[:,2]<.60)
P.shell(tor&(mh.weight('upperarm','lowerarm')<.35),.007,Mblk,'waistcoat',sub=1,smooth=2,thick=.004)
wr=lambda r,q:.017+.0035*sin(r[:,2]*95+r[:,0]*40)*ss(.18,.30,np.abs(r[:,0]))+.004*ss(.35,.1,r[:,2])
P.shell(tor&~fr,wr,[Mcoat,Mlin],'coat',sub=2,smooth=3,thick=.006)
ct,wt=tree_of('coat','waistcoat')
# lapels, edge braid, buttons, laces
xe=lambda z:.022+.070*ss(.05,.50,z)+.06*ss(.20,-.12,z)
L=[];Bt=[]
for sg in(1,-1):
    X=lambda u,w:sg*(xe(.16+.40*w)+.004+u*(.012+.085*np.sin(pi*np.clip(w*.98,0,1))**.7*(.45+.75*w)));Z=lambda u,w:.16+.40*w+u*.035*w;put('lapel'+str(sg),lay(ct,X,Z,12,34,.012),[Mblk,Mlin],sub=1,thick=.006)
    e=lay(ct,lambda u,w:X(np.ones_like(u),w),lambda u,w:Z(np.ones_like(u),w),2,34,.016)[0].reshape(2,34,3)[0];L.append(tube(e,.0034,8))
    zz=np.linspace(-.10,.16,20);e=[ct.ray([sg*(xe(z)+.006),-1.2,z],[0,1,0])[0] for z in zz];e=A([q for q in e if q is not None]);L.append(tube(g1(e,1.5,axis=0,mode='nearest')+[0,-.004,0],.0034,8))
    for z in np.linspace(-.06,.36,6):
        h,n_=ct.ray([sg*(xe(z)+.034+.05*ss(.16,.36,z)),-1.2,z],[0,1,0])
        if h is not None:Bt.append((h+n_*.002,n_))
put('braid',join(L),Mg);put('buttons',rivets(Bt,.0115,16,5,.55),Mg)
L=[];zz=np.linspace(-.04,.40,12)
for i,z in enumerate(zz):
    for sg in(1,-1):
        x=(.016+.012*ss(.0,.4,z))*sg;h,n_=wt.ray([x,-1.2,z],[0,1,0])
        if h is None:continue
        L.append(ring(h+n_*.004,.0060,.0018,n_,16,6)[0])
        if i<11:
            z2=zz[i+1];q=[wt.ray([x*(1-2*t),-1.2,z*(1-t)+z2*t],[0,1,0])[0]+[0,-.006,0] for t in np.linspace(0,1,7)];L.append(tube(A(q),.0024,6))
put('laces',join(L),Mst)
# ---- cape, collar, a bandolier with spools
o=put('cape',(D['cope'].reshape(-1,3),grid(*D['cope'].shape[:2],flip=True)),[Mcoat,Mlin],sub=1,thick=.007,mo=1,off=1);C=collar(nb,.075,.185,(.088,.062),.74,lean=1.1);put('collar',(C.reshape(-1,3),grid(70,14)),[Mblk,Mlin],sub=1,thick=.007,mo=1,off=1);put('collarrim',tube(C[:,-1],.0042,8),Mg)
u=np.linspace(0,1,60);line,_=along([ct,wt],[(-.150,.475),(.150,.045)],60,.014);put('belt',strap(line,.040,.006,False,up=unit(A([.43,0,.30]))),Mblk,bevel=.0015);L=[];T=[];N_=unit(line[-1]-line[0])
for i,t in enumerate((.16,.32,.48,.64,.80)):
    c=line[int(t*59)]+[0,-.017,0];R=frame(unit(A([.43,0,.30])));pr=[(.0,-.026),(.0165,-.026),(.0165,-.021),(.0095,-.019),(.0095,.019),(.0165,.021),(.0165,.026),(0,.026)];L.append(lathe(pr,24,c,R));T.append(lathe([(.0095,-.018),(.0148,-.015),(.0155,0),(.0148,.015),(.0095,.018)],24,c,R))
put('spools',join(L),Mg);put('spun',join(T),cloth('spun',(.30,.012,.012),weave=900,ro=.5,sheen=.6,sheenc=(1,.4,.3),stretch=(3,3,60)))
# ---- the head: seams, a brass lens where the left eye was, lips sewn shut
P.face(Msk,cut=lambda q:q[:,2]>.046-.10*np.maximum(q[:,1],0));P.hands(Mblk);Meye=fire('eye',(1.,.10,.06),9,eye=True);P.eyes(Meye,which='r');L=[]
for path,cnt,l,s_ in(([(-.060,.052),(-.046,.030),(-.050,.004),(-.040,-.026),(-.052,-.052),(-.048,-.080)],13,.014,1),([(.014,.090),(.022,.062),(.030,.036),(.034,.022)],7,.013,2),([(.040,-.030),(.046,-.050),(.034,-.082),(.010,-.104)],9,.013,3)):
    a,n_=P.trace(path,44);L+=[sew(a,n_,cnt,l,seed=s_)];put('seam'+str(s_),tube(a,.0016,6),skin('scar',c1=(.20,.030,.035),c2=(.10,.012,.016),spot=(.1,.02,.02),deep=(.03,.004,.006)),'head')
m_,n_=P.trace([(-.036,-.0665),(-.018,-.0690),(0,-.0700),(.018,-.0690),(.036,-.0665)],40,.0015);put('lips',tube(m_,.0018,6),Mblk,'head');L.append(sew(m_,n_,9,.024,.0014,.18,5));put('stitches',join(L),leather('gut',(.030,.012,.010),(.07,.03,.02),wear=0),'head')
e=P.p[mh.rng('helper-l-eye')].mean(0);d=unit(P.toH([.05,-1,0])-P.toH([0,0,0]));R=frame(d);pr=[(.0235,-.012),(.0262,.0),(.0262,.010),(.0225,.013),(.0225,.021),(.0245,.023),(.0245,.034),(.0195,.036),(.0185,.028),(.0185,-.010)];put('loupe',lathe(pr,40,e+d*.006,R),Mg,'head',bevel=.0008);put('lens',lathe([(.0,.0275),(.010,.0262),(.0185,.0225)][::-1],32,e+d*.006,R),glassy('lens',(1.,.05,.03),2.4,base=(.030,.002,.003),scale=60),'head');put('rivl',rivets([(e+d*.012+R@A([cos(a)*.0262,sin(a)*.0262,0]),R@A([cos(a),sin(a),0])) for a in np.arange(6)*pi/3],.0028,8,3),Mst,'head')
S1=[P.toH([x,y,P.ey+z]) for x,y,z in((.050,P.hy-.075,.012),(.074,P.hy-.045,.022),(.086,P.hy-.005,.030))];put('loupestrap',strap(spline([e+d*.004+R@A([.022,0,0])]+S1,16),.016,.003,False),Mblk,'head')
# ---- the hat
bz=.050;H0=.335
def hat(a,w,o=0):r=1.-.10*sin(pi*np.clip(w,0,1))+.13*w**2;return np.stack([(.0905+o)*r*cos(a)+.018*np.abs(w)**1.6,P.hy+.045+(.108+o)*r*sin(a)+.030*w+.004*sin(a*3)*w,P.ey+bz+w*H0+.010*sin(a+.6)*w],-1)
a=np.linspace(0,2*pi,80,endpoint=False);w=np.linspace(-.03,1,34);Q,Wd=np.meshgrid(a,w,indexing='ij');V=P.toH((hat(Q,Wd)+np.stack([cos(Q),sin(Q),0*Q],-1)*(noise3(np.stack([cos(Q),sin(Q),Wd*3],-1),1.1,3,2)*.0045)[...,None]).reshape(-1,3));top=[];put('hat',(V,grid(80,34,True)+top),Mhat,'head',bevel=0,sub=1)
sk=P.toH(np.concatenate([hat(a,np.full(80,1.),-.002),hat(a,np.full(80,.94),-.012)]));put('crown',(sk,[(i,(i+1)%80,80+(i+1)%80,80+i) for i in range(80)]+[tuple(80+i for i in range(80))]),Mblk,'head');rb=lambda u:np.stack([(.088+u*.078)*cos(Q2),P.hy+.045+(.106+u*.082)*sin(Q2),P.ey+bz-.004+.030*u**1.5*np.abs(cos(Q2))**2-.014*u*np.abs(sin(Q2))],-1)
Q2,U2=np.meshgrid(a,np.linspace(0,1,9),indexing='ij');put('brim',(P.toH(rb(U2).reshape(-1,3)),grid(80,9,True,flip=True)),Mblk,'head',sub=1,thick=.009,off=0);Q2=a;put('brimrim',tube(P.toH(rb(np.ones(80))),.0052,8,closed=True),Mblk,'head')
bd=lambda z:P.toH(hat(a,np.full(80,z),.004));L=[strap(bd(.10),.052,.005,up=P.toH([0,0,1])-P.toH([0,0,0]))];put('band',join(L),Mblk,'head',bevel=.001);put('bandrim',join([tube(bd(.022),.0036,8,closed=True),tube(bd(.180),.0036,8,closed=True),tube(P.toH(hat(a,np.full(80,1.),.002)),.0050,8,closed=True)]),Mg,'head')
L=[];
for i,x in enumerate((-1.95,-1.80,-1.66,-1.48,-1.36)): # needles stuck in the band
    c=P.toH(hat(A([x]),A([.10]),.011))[0];t=unit(P.toH(hat(A([x]),A([.6]),.011))[0]-c+A([.05*(i-2),0,0]));l=.115+.03*(i%2);L.append(tube(A([c-t*l*.55,c+t*l*.35,c+t*l*.62]),A([.0026,.0024,.0003]),8));L.append(ring(c-t*l*.60,.0055,.0016,np.cross(t,[1,.2,0]),14,6,sx=.6)[0])
put('pins',join(L),Mst,'head')
# ---- the needle like a sword, with its thread
z=np.linspace(.36,1.235,60);nx=NE[0]-.010*sin((z-.36)*2.2);nd=np.stack([nx,np.full(60,NE[1])+.0,z],-1);r=.0105*np.clip((1.235-z)/.42,0,1)**.75+.0006;put('needle',tube(nd,r,16),Mst,'Rh');pr=[(0,-.085),(.010,-.083),(.0165,-.070),(.0135,-.055),(.0135,.055),(.0190,.070),(.0135,.080),(.0105,.088)];put('grip',lathe(pr,24,NE+[0,0,.445]),Mblk,'Rh');put('guard',join([lathe([(.0,.0),(.040,.002),(.044,.008),(.036,.013),(.010,.016)],36,NE+[0,0,.530]),lathe([(0,-.012),(.016,-.010),(.020,0),(.013,.010),(0,.012)],24,NE+[0,0,.352]),ring(NE+[0,0,.318],.022,.0048,(.25,-1,0),30,10,sx=.62)[0]]),Mg,'Rh')
# ---- the arms of the others: sleeves cut off at the elbow, hands with other skins
two=mh.weight('upperarm','lowerarm01','lowerarm02')>.45;B.shell(two&~B.hR&~B.hL,lambda r,q:.013+.004*sin(r[:,2]*110+r[:,0]*70),[Mcoat,Mlin],'sleeves2',g='still2',sub=2,smooth=2,thick=.006);GRP['sleeves2']='body';B.hands(Msk2,which='R');B.hands(Msk3,which='L');[GRP.__setitem__(k,'body') for k in list(GRP) if k.startswith('hand') and k.endswith('.001')]
for q in 'RL':
    a_,e_,w_=B.arm(q);d=unit(w_-e_);c=w_-d*.030;put('cuff'+q,join([lathe([(.031,-.006),(.036,-.004),(.036,.022),(.031,.025)],30,c,frame(d))]),Mg);put('band2'+q,sew(*(lambda P_:(P_,A([unit(x-c-d*((x-c)@d)) for x in P_])))(ring(c-d*.022,.0345,.001,d,44,6)[0][0].reshape(44,6,3).mean(1)),16,.014,.0013,.2,9),leather('gut2',(.030,.012,.010),(.07,.03,.02),wear=0))
# shears above, a hook with its thread below
cR=(B.at('finger2-2.R')+B.at('finger1-2.R'))/2+[.012,-.018,.022];ax=unit(A([.16,-.20,1.]));sd=unit(np.cross(ax,[0,1,0]));L=[]
for sg in(1,-1):
    t=unit(ax+sd*sg*.17);L.append(slab([(-.007,0),(.008,0),(.0065,.10),(0,.225)][::1 if sg>0 else -1],.0045,cR+sd*sg*-.004+A([0,-.003*sg,0]),sd,t));L.append(tube(spline([cR,cR-t*.05-sd*sg*.004,cR-t*.085-sd*sg*.012],10),.0050,8));L.append(ring(cR-t*.115-sd*sg*.020,.027,.0058,(0,-1,.2),30,10,sx=.8)[0])
L.append(rivets([(cR+[0,-.005,0],[0,-1,0])],.009,12,4));put('shears',join(L),Mst,bevel=.0008)
cL=(B.at('finger2-2.L')+B.at('finger1-2.L'))/2+[0,-.012,.012];a=np.linspace(-.35,1.12*pi,46);hk=cL+A([[.0,.0,.090]])+np.stack([.082*cos(a)*.95,.02*sin(a),.090*sin(a)],-1)-A([.082*.95*cos(a[0]),0,.090*sin(a[0])])-A([0,0,.090]);put('hook',tube(hk,.0046*np.clip((1.02-np.linspace(0,1,46))/.35,0,1)**.7+.0004,10),Mst)
fl=(P.at('finger2-3.L',1)+P.at('finger1-3.L',1))/2;eyeN=NE+[0,-.004,.318]
cord('threadA',spline([eyeN,eyeN+[.05,-.05,-.060],[-.13,-.43,.235],[.06,-.47,.330],fl+[-.03,-.02,-.02],fl],60),.0021,Mth,'Rh','Lh',n=6);cord('threadB',spline([fl,fl+[.05,-.03,.03],[.33,-.20,.62],[.400,-.06,.74],hk[0]],50),.0021,Mth,'Lh','body',n=6)
# ---- two faces on his shoulders, sewn on: masks, their eyes shut
Fm=mh.human(age=.5,weight='average',more={'@eyeBlinkLeft':1,'@eyeBlinkRight':1,'mouth/mouth-angles-down':.6});ez=Fm[mh.rng('helper-l-eye')][:,2].mean();fh=mh.weight(*HEAD)>.5;X_,Z_=Fm[:,0]/.068,(Fm[:,2]-ez+.020)/.104;msk=fh&REAL&(X_*X_+Z_*Z_<1)&(Fm[:,1]<-.050);Vm,Ff,ids=mh.part(Fm,msk);Vm=Vm-[0,-.110,ez-.015]
for q,sg,mt in(('R',-1,Msk2),('L',1,Msk3)):
    s0=P.at('upperarm01.'+q);d=unit(A([sg*.55,-.80,.28]));R=rot([0,0,1],sg*32)@rot([1,0,0],-14)@rot([0,1,0],sg*14);c=s0+[sg*.022,-.076,.052];W_=Vm*.80@R.T+c;put('mask'+q,(W_,Ff),leather('mask'+q,(.46,.31,.22) if q=='R' else (.27,.31,.25),(.62,.47,.36) if q=='R' else (.44,.49,.40),ro=(.46,.68),wear=.05,bump=.0012,coat=.15),sub=2,thick=.006,off=-1)
    from collections import Counter
    ed=Counter(tuple(sorted((f[i],f[(i+1)%len(f)]))) for f in Ff for i in range(len(f)));bdr=[k for k,n_ in ed.items() if n_==1];nx_={}
    for a_,b2 in bdr:nx_.setdefault(a_,[]).append(b2);nx_.setdefault(b2,[]).append(a_)
    st=bdr[0][0];lp=[st];pv=None;cu=st
    while True:
        k=[z_ for z_ in nx_[cu] if z_!=pv]
        if not k or k[0]==st:break
        pv,cu=cu,k[0];lp.append(cu)
        if len(lp)>400:break
    E_=spline(np.r_[W_[lp],W_[lp[:1]]],120);cn=E_.mean(0);nrm=R@A([0,-1.,0]);put('sewn'+q,sew(E_,np.broadcast_to(nrm,E_.shape),26,.026,.0016,.15,11),Mblk)
sR,eR,wR=P.arm('R');sL,eL,wL=P.arm('L')
put('pupil',ball(e+d*.030,.0068,16,10,(1,1,1)),Meye,'head');lamp(e+d*.09,.35,(1,.25,.12),'head',.02);lamp(eyeN+[0,-.05,0],.5,(1,.2,.12),'Rh')
show(dict(neck=P.at('neck01'),R=(sR,eR,wR,.0),L=(sL,eL,wL,.5)),at=(.01,-.05,.70),half=.62,poses=dict(hit=dict(lift=21)))
