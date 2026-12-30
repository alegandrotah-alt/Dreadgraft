# Lady Tempest: she stands in her own storm. steel over navy cloth, lightning rods for a crown, coils at her back
from kit import *
MORE={'cheek/|cheek-bones-incr':.9,'cheek/|cheek-volume-decr':.5,'neck/neck-scale-vert-incr':1.0,'hands/|hand-fingers-length-incr':1.1,'chin/chin-width-decr':.3,'nose/nose-scale-horiz-decr':.4,'@browDownLeft':.75,'@browDownRight':.75,'@mouthFrownLeft':.35,'@mouthFrownRight':.35,'@eyeSquintLeft':.35,'@eyeSquintRight':.35}
ROD=A([.330,-.345,0.])
def stand(b):
    b.turn('spine03',[1,0,0],-3);b.turn('neck01',[1,0,0],2);b.turn('head',[1,0,0],7);b.turn('head',[0,0,1],-8);b.turn('clavicle.R',[0,1,0],20)
    b.reach('R',[-.355,-.130,.800],[-.9,.25,-.5],hand=([-.10,-.35,.93],[.62,-.78,.0]));b.curl('R',[[30,34,22],[24,30,20],[28,34,24],[36,42,30]],thumb=(10,18,16),spread=7)
    b.reach('L',ROD+[.028,.072,.235],[.85,.45,-.6],hand=([-.10,-.98,.10],[-.97,.10,0]));b.curl('L',[[62,80,48],[68,84,50],[72,86,52],[74,86,56]],thumb=(18,24,28))
P=Person(stand,sex='female',age=.42,muscle='average',weight='average',more=MORE);nb=P.nb;v=P.v
NAVY=(.0085,.013,.038);Mn=cloth('navy',NAVY,(.018,.028,.075),ro=.55,sheen=.12,sheenc=(.45,.55,1.),fold=.0045,trim=('bd',.052,'bl',borders('jag')),trimc=((.78,.50,.15),(.020,.016,.030)));Mli=cloth('storm',(.055,.060,.105),(.10,.11,.17),ro=.45,sheen=.25,sheenc=(.7,.8,1.),thru=.12);Mst=metal('steel',(.038,.042,.058),amt=.12,ro=(.22,.62),wear=.75,hi=(.55,.58,.66),d=.004);Mg=gilt(c=(.68,.42,.12),amt=.22,ro=.22);Mcu=metal('copper',(.42,.15,.055),rust=(.03,.10,.085),amt=.22,ro=(.22,.6),wear=.3,hi=(.8,.42,.22),d=.002);Mce=porcelain('insulator',(.30,.13,.075),ro=.12);Mk=skin(c1=(.25,.185,.225),c2=(.13,.085,.135),spot=(.16,.09,.16),sp=.3,vein=(.10,.09,.24),deep=(.045,.022,.05),coat=.45,paint=[('soot',(.012,.008,.022)),('lip',(.050,.008,.022))]);Mh=K.Mat('hair');q=Mh.noise(30,3);Mh=Mh.end(Mh.mix(q,(.74,.76,.84),(.46,.50,.66)),.34,0,None,sheen=.4,emit=(.75,.82,1.),es=.10,thru=.55)
Mb=fire('bolt',(1.,.86,.42),26);Marc=fire('arc',(1.,.80,.36),12);Mlit=fire('lichtenberg',(1.,.72,.25),6.5);Meye=fire('eye',(1.,.80,.30),10,eye=True);Mcore=fire('core',(1.,.74,.25),7)
def fall():
    F=Fall(P.p);robe(F,A([0,-.030,.046]),r0=(.112,.088),r1=(.205,.170),flare=(.10,.12),length=.45,top=0,y=.0,folds=.018);sleeve(F,P,'R',w0=.075,w1=.155,reach=.86,frm=.05);sleeve(F,P,'L',w0=.075,w1=.155,reach=.86,frm=.05);F.settle(46);mantle(F,nb,open_=1.18,length=.95,clasp=None,mass=.32,bend=1.6,wide=1.02,up=.050,r0=.092);F.settle(58,wind=A([150.,60.,40.]));return F.done()
D=fallen(fall)
put('skirt',(D['robe'].reshape(-1,3),grid(*D['robe'].shape[:2],True)),Mn,sub=1,thick=.004)
for q in 'RL':n,m,_=D['sleeve'+q].shape;o=put('sleeve'+q,(D['sleeve'+q].reshape(-1,3),grid(n,m,True)),[Mn,Mli],q,sub=1,thick=.006,mo=1);t=np.broadcast_to((1-np.linspace(0,1,m))*.42,(n,m));fatt(o,'bd',t.ravel());fatt(o,'bl',np.broadcast_to(np.arange(n)[:,None]*.018,(n,m)).ravel())
n,m,_=D['cope'].shape;o=put('cape',(D['cope'].reshape(-1,3),grid(n,m,flip=True)),[Mn,Mli],sub=1,thick=.006,mo=1,off=1);hems(o,n,m,.95,open_=1.18,r0=.092)
# ---- what fits: a high bodice, steel over it, gold along the steel
arm=mh.weight('upperarm','lowerarm','wrist','finger')>.35;tor=REAL&~P.hd&~arm&(mh.weight('upperleg','lowerleg')<.5);o=P.shell(tor&(v[:,2]>-.06),.006,Mn,'bodice',smooth=2,thick=.004);fatt(o,'bd',9.);fatt(o,'bl',0.)
P.shell(REAL&(mh.weight('upperarm','lowerarm')>.35)&~P.hR&~P.hL,.007,Mn,'upper',smooth=1,thick=.004);[fatt(bpy.data.objects['upper'],k,9.) for k in('bd','bl')]
top=lambda x:.385-.55*np.abs(x)**1.35-.030*np.exp(-(x/.030)**2);pl=tor&(v[:,2]>.055-.05*np.abs(v[:,0]))&(v[:,2]<top(v[:,0]));P.shell(pl,.014,[Mst],'cuirass',sub=2,smooth=4,thick=.007);P.shell(tor&(v[:,2]>top(v[:,0])+.018)&(np.abs(v[:,0])<.118-.5*np.maximum(.44-v[:,2],0))&(v[:,1]<.0),.012,Mst,'gorget',sub=2,smooth=4,thick=.006);cu=tree_of('cuirass','bodice','gorget')
def edge_(XZ,n=60,o=.004):return along(cu,XZ,n,o,2)[0]
L=[tube(edge_([(sg*x,top(x)-.004) for x in np.linspace(.002,.150,12)],40,.004),.0040,8) for sg in(1,-1)]
for sg in(1,-1):
    L.append(tube(along(cu,[(sg*.004,.400),(sg*.030,.414),(sg*.066,.420),(sg*.098,.448)],30,.004,1)[0],.0036,8));L.append(tube(along(cu,[(sg*.004,.430),(sg*.024,.446),(sg*.040,.474)],24,.004,1)[0],.0026,8))
    for k in range(3):x0=.018+.034*k;L.append(tube(edge_([(sg*(x0*.55),.085),(sg*x0*.95,.170),(sg*(x0*1.25),.250),(sg*(x0+.020),top(x0)-.012)],40,.003),.0028 if k else .0036,8))
put('filigree',join(L),Mg);put('studs',rivets([(p+n_*.002,n_) for sg in(1,-1) for t in np.linspace(.02,.14,7) for p,n_ in [onto(cu,sg*t,top(t)-.018,.002)] if p is not None],.0052,12,4),Mg)
c,n_=onto(cu,0,.300,.006);pr=[(.0,.0),(.030,.0),(.034,.004),(.031,.010),(.022,.011),(.020,.006)];put('seat',lathe(pr,40,c,frame(n_)),Mg);put('core',ball(c+n_*.010,.0195,24,14,(1,.6,1)),Mcore);lamp(c+n_*.06,.5,(1,.75,.35))
bz=.060;W=cu[1].loop(bz,90,out=.026);put('girdle',strap(W,.046,.007),Mst,bevel=.001);put('girdlerim',join([tube(W+[0,0,z],.0040,8,closed=True) for z in(-.024,.024)]+[lathe([(0,0),(.026,.0),(.028,.005),(.018,.010),(0,.012)],28,onto(cu,0,bz,.020)[0],frame([0,-1,0]))]),Mg)
sk=tree_of('skirt','cuirass');put('tassets',join([tasset('tas%d'%i,sk,x0,x1,.040,z1,Mst,Mg) for i,(x0,x1,z1) in enumerate(((-.052,.052,-.115),(.062,.150,-.075),(-.150,-.062,-.075),(.158,.205,-.050),(-.205,-.158,-.050)))]),Mg)
# ---- shoulders of plates, gauntlets, a collar that stands high
for q,sg in(('R',-1),('L',1)):
    s0,e0,w0=P.arm(q);d=unit(A([sg*.55,-.12,.85]) if q=='L' else A([-.42,-.10,.90]));lames('pauldron'+q,s0+A([sg*.006,-.004,-.004]),frame(d,(0,-1,0)),(.082,.088,.078),Mst,Mg,ts=(.05,.62,1.08,1.50),span=(-pi,pi),flare=.06)
    f=unit(w0-e0);R=frame(f);l=np.linalg.norm(w0-e0);g=q+'h';put('gaunt'+q,lathe([(.052,.36*l),(.047,.40*l),(.038,.62*l),(.0335,.84*l),(.036,.97*l),(.043,1.03*l)],36,e0,R),Mst,q,sub=1,thick=.004,off=1);put('gauntrim'+q,join([ring(e0+f*l*k,r_,.0040,f,40,8)[0] for k,r_ in((.36,.054),(.40,.050),(.84,.0365),(1.03,.045))]),Mg,q)
    P.hands(Mg,which=q);put('claw'+q,join([cone(p-d_*.012,d_,.0072,.034,bend=(0,0,-.10),n=10) for p,d_ in P.tips(q)]),Mg,g)
C=collar(nb,.045,.150,(.074,.050),.86,lean=1.2,y=.004);put('collar',(C.reshape(-1,3),grid(70,14)),[Mst,Mli],sub=1,thick=.006,mo=1,off=1);put('collarrim',join([tube(C[:,-1],.0044,8),tube(C[0],.0036,8),tube(C[-1],.0036,8)]),Mg)
# ---- the face, and what lightning left on it
o=P.face(Mk);f=P.f0;ez=lambda x,z,a,b:np.exp(-(((np.abs(f[:,0])-x)/a)**2+((f[:,2]-z)/b)**2))*(f[:,1]<-.03);fatt(o,'soot',np.clip(1.5*ez(.031,.002,.024,.015),0,1)*.95);fatt(o,'lip',np.clip(1.5*np.exp(-((f[:,0]/.024)**2+((f[:,2]+.066)/.0085)**2)),0,1)*(f[:,1]<-.05)*.9);P.eyes(Meye,r=.0122)
L=[];rg=np.random.default_rng(8)
def vein(p,a,l,r,k=0): # fine lines that branch and branch again, the way lightning marks skin: thick ones with round ends looked drawn on
    Q=[p];b=a;m=max(2,int(l/.0052))
    for i in range(m):
        b=a+(b-a)*.4+rg.uniform(-.72,.72);q=Q[-1]+A([cos(b),sin(b)])*rg.uniform(.0038,.0066)
        if q[0]<.012 or q[0]>.068 or q[1]<-.074 or q[1]>.062:break
        Q.append(q);f_=1-i/m
        if k<3 and i<m-1 and rg.random()<.58:vein(q,b+rg.choice([-1,1])*rg.uniform(.45,.95),l*f_*rg.uniform(.35,.6),r*(.35+.65*f_)*.62,k+1)
    if len(Q)>1:
        T_=P.trace(A(Q),len(Q)*4,.0004,.35)[0]
        if len(T_)>3:L.append(tube(T_,np.linspace(r,r*.16,len(T_)),5))
vein(A([.045,-.006]),-1.42,.088,.00175);vein(A([.043,.013]),1.30,.056,.0015);vein(A([.054,.001]),-.30,.030,.0011)
put('marks',join(L),Mlit,'head')
# ---- hair that rises with the charge
rt,nr=scalp(P,620,lambda q:(q[1]>.012 and q[2]>-.06));dr=nr*.55+A([.12,.75,.55]);lk=np.random.RandomState(4).randint(0,46,620);ctr=A([rt[lk==i].mean(0) if (lk==i).any() else rt[0] for i in range(46)]);dr=dr+(ctr[lk]-rt)*9;L=[strands(rt,dr,(.16,.36),.0018,14,5,curl=.10,grav=(.50,.20,.95),pull=1.)];put('hair',join(L),Mh,'head');hl=lambda y,z:z-(.067-1.35*np.clip(y+.004,0,1)) # the hairline: level under the crown, then down behind the ear
cp=P.shell(P.hd&(hl(v[:,1]-P.hy,v[:,2]-P.ey)>0)&(v[:,2]-P.ey>-.075),.0035,Mh,'cap','head',smooth=1,thick=.002);r2,n2=scalp(P,460,lambda q:(-.004<hl(q[1],q[2])<.030) and q[2]>-.075 and q[1]>-.040,seed=8);put('hair2',strands(r2,n2*.16+A([0,.90,.42]),(.10,.20),.0016,12,5,curl=.05,grav=(.30,.40,.85),pull=.8,seed=9),Mh,'head')
# ---- the crown: rods of different heights, upright, that pull the lightning down
rz=.064;ce=A([0,P.hy+.040,P.ey+rz]);el=lambda a,o=0:A([(.081+o)*cos(a),P.hy+.040+(.101+o)*sin(a),P.ey+rz-.018*sin(a)]);a=np.linspace(0,2*pi,90,endpoint=False);CR=P.toH(A([el(q,.004) for q in a]));up=unit(P.toH([0,0,1])-P.toH([0,0,0]));put('circlet',strap(CR,.022,.006,up=up),Mst,'head',bevel=.001);L=[tube(CR+up*z,.0032,8,closed=True) for z in(-.012,.012)];Bp=[];Ls=[]
for i,(ang,h) in enumerate(((-90,.300),(-116,.190),(-64,.205),(-142,.245),(-38,.225),(-172,.160),(-8,.165),(155,.165),(25,.150),(118,.110),(62,.115))):
    p=P.toH(el(math.radians(ang),.006));t=unit(up+A([.0,0,0])+(p-CR.mean(0))*.55*(1 if h<.2 else .4));Ls.append(tube(A([p-t*.012,p+t*h*.5,p+t*h]),A([.0058,.0046,.0030]),10));L+=[lathe([(.0,-.004),(.0085,-.003),(.0085,.004),(.0060,.008),(.0,.009)],16,p,frame(t))];tip=p+t*h;Bp.append(tip);L.append(ball(tip,.0098 if i else .014,14,9))
    for z in(.30,.42):Ls.append(ring(p+t*h*z,.0062,.0018,t,18,6)[0])
put('rods',join(Ls),Mst,'head');put('crowngold',join(L),Mg,'head');gm=P.toH(el(-pi/2,.012));put('crowngem',ball(gm,.0105,18,12,(1,.6,1.2)),Mcore,'head')
put('crownarcs',join([bolt(Bp[a_],Bp[b_],.0018,.16,7,1,seed=s_) for a_,b_,s_ in((0,1,3),(0,2,4),(1,3,5),(2,4,8),(3,5,9),(4,6,2))]),Marc,'head');lamp(Bp[0]+[0,-.05,0],1.1,(1,.8,.42),'head')
# ---- the bolt she holds
hR=(P.at('finger3-2.R')+P.at('finger1-2.R'))/2;b0=hR+[-.005,-.020,.0];put('bolt',join([bolt(b0+[.012,0,-.055],b0+[-.095,.01,.435],.0098,.085,8,4,seed=21),bolt(b0,b0+[.150,.03,.260],.0036,.12,6,2,seed=5)]),Mb,'Rh');put('palm',ball(b0,.017,18,12),Mb,'Rh');lamp(b0+[-.03,-.05,.16],5.0,(1,.84,.45),'Rh');lamp(b0+[.02,-.05,-.02],1.4,(1,.82,.42),'Rh')
# ---- the rod in her other hand
z0,z1=-.35,.640;L=[tube(A([ROD+[0,0,z0],ROD+[0,0,z1]]),.0088,14)];Lg=[];Lc=[]
for z in(.300,.335,.370,.405):Lc.append(lathe([(.009,-.016),(.028,-.010),(.030,-.004),(.014,.002),(.009,.014)],28,ROD+[0,0,z+.07]))
Lg+=[ring(ROD+[0,0,z],.0125,.0048,(0,0,1),24,8)[0] for z in(.150,.325,.505,.525)];top_=ROD+[0,0,.640]
for i in range(4):q=pi/4+i*pi/2;d=A([cos(q),sin(q),0]);Lg.append(tube(spline([ROD+[0,0,.535],ROD+d*.038+[0,0,.575],ROD+d*.046+[0,0,.635],ROD+d*.022+[0,0,.700]],20),np.linspace(.0062,.0016,20),8))
put('rod',join(L),Mst,'Lh');put('rodgold',join(Lg),Mg,'Lh');put('rodcer',join(Lc),Mce,'Lh');put('rodcoil',coil(ROD+[0,0,.235],ROD+[0,0,.325],.0125,.0026,9),Mcu,'Lh');put('rodball',ball(top_,.0285,28,18),Mcore,'Lh');lamp(top_+[0,-.06,0],1.1,(1,.78,.38),'Lh')
# ---- coils at her back
for q,sg in(('R',-1),('L',1)):
    b=A([sg*.215,.135,.30]);t=unit(A([sg*.34,.12,1.]));R=frame(t,(0,-1,0));H_=.52 if sg>0 else .40;put('coil'+q,coil(b+t*.10,b+t*(H_-.03),.0335,.0040,26,20,8),Mcu);put('coilbody'+q,lathe([(.050,-.05),(.054,.02),(.047,.06),(.030,.085),(.0285,H_-.02),(.037,H_-.005),(.037,H_+.015),(.012,H_+.03)],36,b,R),Mst,bevel=.001);T_=b+t*(H_+.050);put('torus'+q,join([ring(T_,.052,.0225,t,56,18)[0],lathe([(0,-.018),(.040,-.016),(.040,.016),(0,.018)],30,T_,R)]+[ring(b+t*z,r_,.0050,t,36,8)[0] for z,r_ in((.02,.055),(.06,.048),(H_,.038))]),Mg)
    if sg>0:put('coilarc'+q,join([bolt(T_+t*.02,Bp[4]+[.0,.0,.0],.0024,.13,8,2,seed=12),bolt(T_+[.04,-.01,.02],T_+[.085,-.03,.20],.0022,.14,6,2,seed=31)]),Marc)
    else:put('coilarc'+q,join([bolt(T_+t*.02,b0+[.02,.02,-.05],.0022,.12,7,2,seed=14)]),Marc)
    lamp(T_+[0,-.07,.05],.8,(1,.8,.4))
sR,eR,wR=P.arm('R');sL,eL,wL=P.arm('L')
show(dict(neck=P.at('neck01'),hip=(-.12,.20),R=(sR,eR,wR,.5),L=(sL,eL,wL,.5)),at=(-.035,-.05,.572),half=.62,poses=dict(hit=dict(lift=-7,lean=9)))
