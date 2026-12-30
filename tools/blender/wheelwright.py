# the Wheelwright: he hasn't slept since the king died. harnessed to the ring like an ox, and his own beard is the belt that drives it
from kit import *
MORE={'head/head-age-incr':.8,'cheek/|cheek-volume-decr':.8,'cheek/|cheek-bones-incr':.8,'eyes/|eye-bag-incr':1.,'eyes/|eye-bag-out':.8,'nose/nose-hump-incr':.8,'nose/nose-point-down':.6,'nose/nose-width3-incr':.6,'nose/nose-scale-vert-incr':.4,'neck/neck-scale-horiz-incr':.4,'head/head-scale-vert-incr':.5,'head/head-scale-horiz-incr':.6,'head/head-scale-depth-incr':.5,'torso/torso-scale-horiz-incr':.6,'arms/|lowerarm-muscle-incr':.9,'hands/|hand-scale-incr':.9,'hands/|hand-fingers-diameter-incr':.6}
WIDE={'@eyeWideLeft':.7,'@eyeWideRight':.7,'@browInnerUp':.5,'@browDownLeft':.35,'@browDownRight':.35}
SHUT={'@eyeBlinkLeft':1.,'@eyeBlinkRight':1.,'@browInnerUp':.3}
WR=A([-.405,-.310,0.]) # the wrench: where it stands
C=A([.270,.150,.915]);AX=unit(A([-.34,-1.,.16])) # the wheel: its middle, and its axle, which points at us
def stand(b):
    b.turn('spine03',[1,0,0],8);b.turn('spine01',[1,0,0],9);b.turn('neck01',[1,0,0],12);b.turn('head',[1,0,0],-25);b.turn('head',[0,0,1],7);b.turn('head',[0,1,0],-5)
    for q in 'LR':b.turn('clavicle.'+q,[0,1,0],-5 if q=='L' else 4)
    b.reach('R',WR+[-.036,.080,.430],[-.85,.45,-.5],hand=([.14,-.97,.12],[.97,.14,0]));b.curl('R',[[56,76,44],[62,80,48],[66,82,50],[70,82,54]],thumb=(16,24,28))
    b.reach('L',[.225,-.285,.455],[.85,.35,-.6],hand=([-.40,-.85,.34],[-.88,.30,-.36]));b.curl('L',[[58,76,42],[62,80,46],[66,82,48],[70,82,52]],thumb=(18,26,26))
P=Person(stand,age=.85,more={**MORE,**WIDE});nb=P.nb;v=P.v
AM=(1.,.52,.13);Mi=metal('iron',(.105,.110,.125),rust=(.13,.045,.018),amt=.42,ro=(.30,.74),wear=.9,hi=(.46,.47,.50),d=.007,bump=.0034);Mi2=metal('iron2',(.040,.042,.050),rust=(.10,.034,.014),amt=.34,ro=(.34,.76),wear=.8,hi=(.38,.39,.42),d=.006,bump=.003);Mg=gilt(c=(.56,.33,.10),amt=.40,ro=.26);Mwd=wood('yoke',(.030,.020,.014),(.115,.070,.042),coat=.25)
Msh=cloth('shirt',(.020,.024,.036),(.070,.080,.108),ro=.86,sheen=.35,sheenc=(.6,.7,1.),fold=.006,dust=(.12,.085,.065),dz=(.25,-.10),spots=(.010,.010,.013));Map=leather('apron',(.030,.016,.010),(.095,.050,.028),ro=(.36,.66),wear=.6,coat=.25,bump=.0032,spots=(.012,.008,.007));Mbk=leather('black',(.012,.009,.009),(.036,.024,.020),coat=.4)
Msk=skin('old',c1=(.50,.36,.28),c2=(.27,.165,.125),spot=(.17,.080,.055),sp=.55,vein=(.17,.09,.10),deep=(.065,.026,.022),gloss=(.36,.62),bump=.0036,paint=(('soot',(.030,.020,.020)),('lip',(.20,.075,.065))))
Mhot=fire('hot',(1.,.40,.07),7.);Mey=fire('eye',(1.,.62,.20),7.,eye=True);M=K.Mat('hair');k=M.noise(150,3,.6);Mha=M.end(M.mix(M.step(k,.35,.66),(.105,.094,.088),(.46,.43,.39)),.52,0,M.bump(k,.0012),sheen=.35,sheenc=(1,.95,.9),thru=.15,coat=.12)
# ---- shirt with its sleeves rolled up, apron, belt
ua=mh.weight('upperarm','clavicle')>.4;fa=mh.weight('lowerarm','wrist','finger')>.42;tor=REAL&~P.hd&~fa&~P.hR&~P.hL&(v[:,2]>-.14)&(mh.weight('upperleg','lowerleg','foot','toe')<.5)
P.shell(tor,.012,Msh,'shirt0',sub=2,smooth=2,thick=0);V,F,N_=refined('shirt0') # a shirt with its folds: rings where the sleeves are pushed up, long ones down the chest
n1,n2=noise3(V,6,3,2),noise3(V,3.6,9,2);rd=lambda t:np.abs(np.sin(t/2))**.8;am=np.zeros(len(V));w=np.zeros(len(V))
for q in 'RL':
    s0,e0,w0=P.arm(q);u=unit(e0-s0);l=np.linalg.norm(e0-s0);h=(V-s0)@u;d=np.linalg.norm(V-s0-h[:,None]*u,axis=1);a=ss(.135,.095,d)*ss(.03,.10,h);am=np.maximum(am,a);w=np.where(a>0,rd(h*2*pi/.040+7*n1)*(.45+.55*ss(.05,l,h))*(.6+.4*ss(-.3,.3,n2)),w)
tr_=rd((V[:,2]*.62+np.abs(V[:,0]+.02)*.95)*2*pi/.062+5*n1)*(.30+.70*ss(-.35,.25,n2));k_=.0170*w*am+.0190*tr_*(1-am)+.0025*noise3(V,24,4,2);put('shirt',(V+N_*k_[:,None],F),Msh,sub=1,thick=.004)
st=tree_of('shirt')
for q in 'RL':
    s0,e0,w0=P.arm(q);f=unit(w0-e0);R=frame(f);put('roll'+q,join([ring(e0+f*(.012+.017*i),.0665-.0035*i,.0125,f+A([.05*(i-1),.03,0]),44,10)[0] for i in range(3)]),Msh,q,sub=1);l=np.linalg.norm(w0-e0);put('bracer'+q,lathe([(.050,.46*l),(.0525,.48*l),(.046,.70*l),(.0425,.86*l),(.0400,.87*l)],40,e0,R),Mbk,q,sub=1);put('bracerg'+q,join([ring(e0+f*l*k_,r_,.0030,f,44,6)[0] for k_,r_ in((.475,.0535),(.855,.0438))]),Mg,q)
bx=lambda u,w:(2*u-1)*(.152-.040*w);bzz=lambda u,w:.150+.250*w-.014*(2*u-1)**2*w;vf=lay(st,bx,bzz,28,24,.016,sm=2.5);put('apron',vf,Map,sub=1,thick=.007,off=1);ap=tree_of('apron');T2=[ap,st];V=vf[0].reshape(28,24,3)+[0,-.008,0];E_=np.concatenate([V[0],V[1:-1,-1],V[-1][::-1]]);put('bibrim',tube(E_,.0052,8),Mbk);put('bibr',rivets([(V[i_,-3]+[0,-.002,0],[0,-1,0]) for i_ in(2,9,18,25)],.0065,10,4),Mg)
HZ=.150;Wb=st.loop(HZ+.012,110,out=.016);rx,ry,cy=np.abs(Wb[:,0]).max()-.004,(Wb[:,1].max()-Wb[:,1].min())/2-.004,(Wb[:,1].max()+Wb[:,1].min())/2;sk=lambda o,z0,n_=110:np.stack([np.stack([(rx+o+.075*ss(HZ+.02,-.25,z)+.012*sin(a*13+1.)*ss(HZ,-.05,z))*cos(a),cy+(ry+o+.070*ss(HZ+.02,-.25,z)+.011*sin(a*13+1.)*ss(HZ,-.05,z))*sin(a),np.full(n_,z)],-1) for a in[np.linspace(0,2*pi,n_,endpoint=False)] for z in np.linspace(z0,-.22,16)],1)
put('skirt',(sk(0,HZ+.030).reshape(-1,3),grid(110,16,True,flip=True)),Msh,sub=1,thick=.006,off=1);a=np.linspace(-2.75,-.40,60);zz=np.linspace(HZ+.024,-.22,18);A_,Z_=np.meshgrid(a,zz,indexing='ij');r_=.018+.004*sin(A_*9)*ss(HZ,0,Z_);V=np.stack([(rx+r_+.080*ss(HZ+.02,-.25,Z_))*cos(A_),cy+(ry+r_+.075*ss(HZ+.02,-.25,Z_))*sin(A_),Z_],-1);put('apron2',(V.reshape(-1,3),grid(60,18,flip=True)),Map,sub=1,thick=.007,off=1)
zk=[.128,.150,.180,.210,.240,.265];Lk=[st.loop(z,110,out=.022+.004*(z<.14)) for z in zk];Vk=np.stack(Lk,1);put('belt',(Vk.reshape(-1,3),grid(110,len(zk),True)),Mbk,sub=1,thick=.008,off=1);put('beltg',join([tube(st.loop(z,110,out=.031),.0034,7,closed=True) for z in(.130,.262)]),Mg);bt=tree_of('belt');L=[];Lg=[]
for z in(.165,.228):
    ln,_=along([bt],[(-.150,z),(-.02,z-.004),(.140,z)],50,.007);L.append(strap(ln,.024,.005,False,up=(0,0,1)));h,n_=onto(bt,-.055,z,.012);Lg.append(ring(h,.0215,.0042,n_,4,8,sx=1.2)[0]);Lg+=[rivets([(ln[i_]+[0,-.003,0],[0,-1,0]) for i_ in(30,34,38,42)],.0036,8,3)]
put('beltst',join(L),Map,bevel=.001);put('buckle',join(Lg),Mg)
# ---- the yoke: a beam behind his neck, straps down to the chest, and there a mainspring that glows
Y=spline([[-.335,.035,.600],[-.200,.100,.655],[-.020,.135,.690],[.150,.130,.690],[.330,.110,.660]],60);put('yoke',tube(Y,.036+.008*sin(np.linspace(0,pi,60)),18),Mwd,sub=1);put('yokeb',join([ring(Y[i],.0425+.007*sin(pi*i/59),.0072,Y[min(i+1,59)]-Y[max(i-1,0)],36,6)[0] for i in(2,9,24,38,52,57)]),Mi);put('yoken',rivets([(Y[i]+A([0,-.043-.007*sin(pi*i/59),.004]),[0,-1,.1]) for i in(9,24,38,52)],.0085,10,4),Mg)
HB,hn=onto(T2,-.062,.312,.010);L=[];Lr=[]
for a_,b_,c_ in(((-.155,.560),(-.118,.440),(-.085,.345)),((.130,.565),(.070,.440),(-.030,.335)),((-.075,.280),(-.110,.180),(-.125,.080))):ln,ns=along(T2,[a_,b_,c_],40,.014);L.append(strap(ln,.030,.007,False,up=unit(np.cross(ln[-1]-ln[0],[0,-1,0]))));Lr+=[(ln[i]+[0,-.005,0],[0,-1,0]) for i in(6,20,33)]
put('straps',join(L),Mbk,bevel=.0014);put('strapr',rivets(Lr,.0055,10,4),Mg);R=frame(hn);put('case',lathe([(.000,.004),(.050,.004),(.054,.010),(.054,.020),(.049,.026),(.0425,.0275),(.0405,.018)],48,HB,R),Mg,bevel=.001);put('glow',lathe([(0,.0225),(.020,.0218),(.037,.0192)][::-1],40,HB,R),Mhot);aw=np.linspace(0,2*pi,7*16,endpoint=False);rw=.0215+.0045*np.tanh(6*sin(aw*7));Pw=np.concatenate([np.stack([.0405*cos(aw),.0405*sin(aw)],-1),np.stack([rw*cos(aw),rw*sin(aw)],-1)]);m_=len(aw);V=np.concatenate([np.c_[Pw,np.full(2*m_,.0268)],np.c_[Pw,np.full(2*m_,.0236)]]);F=[(i,(i+1)%m_,m_+(i+1)%m_,m_+i) for i in range(m_)]+[(m_+i,m_+(i+1)%m_,3*m_+(i+1)%m_,3*m_+i) for i in range(m_)];put('window',turn((V,F),R,HB),Mi2,smooth=False);put('axis',rivets([(HB+hn*.0255,hn)],.0075,14,5),Mg)
lamp(HB+hn*.10,.55,AM)
# ---- his head: nearly bald, an iron band round it, and he looks as if he hadn't blinked for years
o=P.face(Msk);f=P.f0;ez=lambda x,z,a,b:np.exp(-(((np.abs(f[:,0])-x)/a)**2+((f[:,2]-z)/b)**2))*(f[:,1]<-.03);fatt(o,'soot',np.clip(1.25*ez(.031,-.004,.022,.018),0,1)*.85+.35*np.clip(noise3(f,14,5,3)+.1,0,1));fatt(o,'lip',np.clip(1.5*np.exp(-((f[:,0]/.024)**2+((f[:,2]+.066)/.0085)**2)),0,1)*(f[:,1]<-.05)*.8);P.eyes(Mey,r=.0118)
S_=Person(stand,age=.85,more={**MORE,**SHUT});ALT['face','ow']=mh.part(S_.p,(mh.weight(*HEAD)>.15)&REAL)[0] # beaten he falls asleep, at last
bz=.058;L=[]
for a in np.linspace(0,2*pi,72,endpoint=False):
    d=A([cos(a),sin(a),0]);h,_=P.htree.ray(P.toH(A([0,P.hy+.012,P.ey+bz+.010*sin(a)])+d*.3),P.toH(-d)-P.toH([0,0,0]));L.append(h if h is not None else L[-1])
Bd=np.stack([g1(A(L)[:,k_],1.4,mode='wrap') for k_ in range(3)],1);bc=Bd.mean(0);Bd=Bd+A([unit(q-bc) for q in Bd])*.0035;hu=unit(P.toH([0,0,1])-P.toH([0,0,0]));put('band',strap(Bd,.024,.006,up=hu),Mi,'head',bevel=.0012);put('bandr',rivets([(Bd[i]+unit(Bd[i]-bc)*.0036,unit(Bd[i]-bc)) for i in range(0,72,6)],.0046,10,4),Mg,'head')
rt,nr=scalp(P,340,lambda q:(q[2]>-.040)&(q[2]<.052)&(q[1]>-.010-.6*max(0,q[2]))&(abs(q[0])>.030 or q[1]>.06),7);put('fringe',strands(rt,nr*.8+A([.35,.30,-.10]),.105,.0011,13,4,.10,(0,0,-1.),.6,8),Mha,'head')
rt,nr=scalp(P,190,lambda q:(q[2]>.015)&(q[2]<.026)&(abs(q[0])>.014)&(abs(q[0])<.050)&(q[1]<-.055),5);put('brows',strands(rt,nr*.42+np.sign(rt[:,:1]-P.toH([0,0,0])[0])*A([[.95,0,0]])+A([0,0,.10]),.021,.00085,9,4,.10,(0,0,-1.),.35,3),Mha,'head')
# ---- the beard. it starts like anybody's, goes through a ring, and then it is a belt
chin=P.toH([0,P.hy-.085,P.ey-.125]);B0=chin+A([.020,-.045,-.105]);rt,nr=scalp(P,900,lambda q:(q[1]<.030)&(((q[2]<-.074)&(q[2]>-.150)&(q[1]<.010))|((q[2]<-.020)&(abs(q[0])>.046)&(q[2]>-.13))|((q[2]<-.044)&(q[2]>-.060)&(abs(q[0])<.034))),11);q_=np.random.RandomState(4);V=[];G_=[];t=np.linspace(0,1,15)
for p,n_ in zip(rt,nr):
    e=B0+q_.normal(0,1,3)*[.0085,.0085,.004]+[0,0,.006];b1=p+n_*q_.uniform(.012,.030)+A([0,-.004,-.012]);b2=p*.45+B0*.55+unit((p+B0)/2-(chin+[0,.045,-.02]))*q_.uniform(.012,.040);X=spline([p,b1,b2,e],15);V.append(tube(X,.00115*q_.uniform(.7,1.3)*(1-.35*t),4,caps=False));G_.append(np.repeat(ss(.10,.95,t),4))
o=put('beard',join(V),Mha,'>head>body');GW[o.name]=np.concatenate(G_)
RW=frame(AX);e1=unit(A([1.,0,0])-AX*AX[0]);e2=unit(A([0,0,1.])-AX*AX[2]);CP=C+AX*.086;rp=.071;hd_=(P.at('finger3-1.L')+P.at('finger3-3.L'))/2;arc=[CP+(e1*cos(a)+e2*sin(a))*rp for a in np.radians([196,160,120,80,40,0,-30])]
path=spline([B0,B0+[.020,-.012,-.060],B0*.45+hd_*.55+A([-.006,-.040,-.030]),hd_,hd_*.5+arc[0]*.5+A([-.004,-.020,.0])]+arc+[C+A([.075,.030,-.12]),C+A([.085,.060,-.30])],420);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))];path=np.stack([np.interp(np.linspace(0,s[-1],420),s,path[:,k_]) for k_ in range(3)],1);T=np.gradient(path,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];e=unit(np.cross(T[0],[0,1.,0]));E1=[]
for t_ in T:e=unit(e-t_*(e@t_));E1.append(e)
E1=A(E1);E2=np.cross(T,E1);u=np.linspace(0,s[-1],420)
def plait(sh=0.): # three strands that cross; sh: how far the belt has run on
    V=[]
    for k_ in range(3):
        w=2*pi*(u-sh)/.082+2*pi*k_/3;c=path+E1*(.0150*sin(w))[:,None]+E2*(.0090*sin(2*w))[:,None]
        for j in range(8):a=2*pi*j/8+w*.8;r_=.0062 if j else 0;V.append(tube(c+(E1*cos(a)[:,None]+E2*sin(a)[:,None])*r_,.0042,5,caps=False))
    return join(V)
put('belt2',plait(),Mha);ALT['belt2','i1']=plait(.012)[0];ALT['belt2','hit']=plait(.050)[0];ALT['belt2','ow']=plait(.062)[0]
def cuff(i,r=.0275,h=.022):return lathe([(r-.004,-h/2),(r+.001,-h/2),(r+.0035,0),(r+.001,h/2),(r-.004,h/2)],30,path[i],frame(T[i]))
put('beardr',join([cuff(3),cuff(56,.0265,.016)]),Mg);put('beardr2',join([cuff(30,.0262,.012)]),Mi)
# ---- the ring he turns: cast iron, bent spokes, cogs, a bearing that never cooled
def loop4(r0,r1,h0,h1,n=96): # a hoop with a square section
    a=np.linspace(0,2*pi,n,endpoint=False);V=np.stack([np.stack([r*cos(a),r*sin(a),np.full(n,z)],-1) for r,z in((r0,h0),(r1,h0),(r1,h1),(r0,h1))],1).reshape(-1,3);return V,[(i*4+j,i*4+(j+1)%4,((i+1)%n)*4+(j+1)%4,((i+1)%n)*4+j) for i in range(n) for j in range(4)]
def cog(cn,rad,n,h,hole,ph,spk,gone=()): # returns rim, teeth, spokes: turned by ph (degrees) round the axle
    R=RW@rot([0,0,1],ph);rim=join([loop4(rad-.036,rad,-h,h),loop4(rad-.044,rad-.030,-h*1.25,h*1.25)]);te=[]
    for i in range(n):
        if i in gone:continue
        a=2*pi*i/n;te.append(block(A([(rad+.013)*cos(a),(rad+.013)*sin(a),0]),(.018,rad*pi/n*.50,h*.92),rot([0,0,1],math.degrees(a))))
    sp=[]
    for i in range(spk):
        a0=2*pi*i/spk;t=np.linspace(0,1,18);r_=hole+(rad-.036-hole)*t;a=a0+.62*np.sin(t*pi*.55)*(1-t*.25);sp.append(tube(np.stack([r_*cos(a),r_*sin(a),0*t],-1),.0165-.0045*np.sin(pi*t),12,flat=.8))
    return [turn(q,R,cn) for q in(rim,join(te),join(sp))]
def hub(ph):
    R=RW@rot([0,0,1],ph);b=lathe([(.0,.062),(.050,.062),(.058,.056),(.060,.030),(.092,.028),(.096,.020),(.096,-.030),(.060,-.040),(0,-.040)][::-1],56);pl=lathe([(.052,.044),(.086,.046),(.088,.053),(.062,.062),(.058,.086),(.062,.110),(.088,.119),(.086,.126),(.030,.128),(.0,.128)][::-1],56);nt=lathe([(.0,.164),(.020,.163),(.030,.156),(.031,.128)][::-1],6);bo=rivets([(A([.078*cos(a),.078*sin(a),.028]),[0,0,1]) for a in np.arange(5)*2*pi/5],.0095,6,4,.8);sl=join([ring((0,0,.1275),.0715,.0052,(0,0,1),14,8,arc=(2*pi*i/5+.16,2*pi*(i+1)/5-.16))[0] for i in range(5)]);return [turn(q,R,C) for q in(join([b,pl]),nt,bo,sl)]
RD=.252;d2=unit(e1*.47-e2*.88);C2=C+d2*(RD+.112+.024);mat=dict(rim=Mi2,teeth=Mi2,spokes=Mi)
for w,ph in(('i0',4.),('i1',7.),('hit',19.),('ow',24.)):
    G=dict(zip(('rim','teeth','spokes'),cog(C,RD,22,.024,.088,ph,5,(7,))));G.update({k_+'2':q for k_,q in zip(('rim','teeth','spokes'),cog(C2,.112,9,.022,.030,-ph*22/9+14,4))});G.update(zip(('hub','nut','hubb','slits'),hub(ph)))
    for k_,vf in G.items():
        if w=='i0':put('w_'+k_,vf,Mhot if k_=='slits' else mat.get(k_.rstrip('2'),Mi2) if k_[:3] not in('hub','nut') else (Mi if k_=='hub' else Mg),bevel=.0022 if k_[:3] in('rim','tee') else .0012,smooth=True)
        else:ALT['w_'+k_,w]=np.asarray(vf[0],float)
put('w_axle2',turn(lathe([(0,.040),(.022,.038),(.030,.030),(.034,-.03),(0,-.034)][::-1],28),RW,C2),Mg);put('hot',join([ring(C+AX*.0295,.0745,.0052,AX,72,8)[0],ring(C+AX*.0440,.0600,.0040,AX,60,8)[0]]),Mhot);lamp(C+AX*.13,1.0,AM);put('w_ring',ring(C+AX*.031,RD-.037,.0036,AX,110,6)[0],Mg)
put('post',join([tube(A([[.215,.135,.655],[.245,.200,.780],C-AX*.075]),.0185,14),tube(A([[.350,.110,.640],[.345,.195,.780],C-AX*.075]),.0185,14),lathe([(.0,-.10),(.042,-.10),(.042,-.052),(.030,-.044),(0,-.044)][::-1],32,C,RW)]),Mi)
# ---- a pipe wrench as long as he is wide
L=[block(WR+[0,0,.420],(.0150,.0105,.430)),block(WR+[-.004,0,.880],(.034,.023,.056)),block(WR+[-.074,0,.905],(.046,.021,.019)),block(WR+[.012,0,1.030],(.0155,.0145,.135))];put('wrench',join(L),Mi,'Rh',bevel=.0045,ang=.4)
jaw=[(.034,1.168),(-.020,1.176),(-.086,1.150),(-.126,1.098),(-.124,1.066),(-.108,1.062),(-.094,1.082),(-.040,1.092),(-.006,1.080),(.034,1.080)];put('jaw',slab(jaw,.040,WR,(1,0,0),(0,0,1)),Mi,'Rh',bevel=.0045,ang=.4);L=[]
for i in range(5):L.append(cone(WR+[-.040-.018*i,0,.921],[0,0,1],.0105,.017,n=4,m=4,tip=.1));L.append(cone(WR+[-.030-.0165*i,0,1.089-.0005*i],[0,0,-1],.0105,.017,n=4,m=4,tip=.1))
put('jawt',join(L),Mi,'Rh',smooth=False);put('knurl',join([lathe([(.020,-.026),(.0335,-.026),(.0355,-.020),(.0355,.020),(.0335,.026),(.020,.026)],32,WR+[.012,0,.985])]+[block(WR+A([.012+.0350*cos(a),.0350*sin(a),.985]),(.0032,.0036,.019),rot([0,0,1],math.degrees(a))) for a in np.arange(18)*2*pi/18]),Mg,'Rh',bevel=.0008);put('grip',coil(WR+[0,0,.300],WR+[0,0,.560],.0185,.0052,17,14,6),Mbk,'Rh');put('pommel',join([ring(WR+[0,0,-.022],.020,.0062,(0,-1,0),26,8)[0]]),Mi,'Rh')
P.hands(Msk)
def at_(x,z,o=.030):
    for k_ in(1,.85,.7,.5):
        h,_=onto(T2,x*k_,z,o)
        if h is not None:return h
# chains from the ends of the yoke, small cogs at his belt, sparks where the belt runs
L=[chain(spline([Y[3]+[0,-.040,-.012],[-.285,-.100,.480],[-.205,-.205,.330],at_(-.105,.105)],40),.0125,.0034),chain(spline([Y[56]+[0,-.044,-.010],[.330,-.020,.470],[.262,-.080,.300],at_(.105,.095)],40),.0125,.0034)];put('chains',join(L),Mi2);L=[]
for x,r_ in((-.090,.030),(-.040,.022),(.060,.026)):
    h,n_=(A([x,cy-(ry+.046)*np.sqrt(max(0,1-(x/(rx+.040))**2)),HZ-.040]),unit(A([x*1.2,-1.,0])))
    if h is None:continue
    R=frame(n_);L+=[turn(q,R,h+[0,0,-r_]) for q in(loop4(r_*.45,r_,-.004,.004,36),join([block(A([(r_+.004)*cos(a),(r_+.004)*sin(a),0]),(.0055,r_*.20,.0036),rot([0,0,1],math.degrees(a))) for a in np.arange(9)*2*pi/9]))]+[ring(h+[0,-.002,.004],.0075,.0018,(0,-1,0),16,6)[0]]
if L:put('trinkets',join(L),Mg,bevel=.0006)
q_=np.random.RandomState(12);L=[]
for i in range(30):a=q_.uniform(-.5,2.6);p=CP+(e1*cos(a)+e2*sin(a))*(.10+.30*q_.rand()**1.3)+AX*q_.uniform(.02,.12);d=unit(e1*(-sin(a))+e2*cos(a)+A([0,0,-.35]));L.append(tube(A([p,p+d*q_.uniform(.006,.016)]),.0012,4))
put('sparks',join(L),fire('spark',(1.,.55,.15),6.))
sR,eR,wR=P.arm('R');sL,eL,wL=P.arm('L')
show(dict(neck=P.at('neck01'),R=(sR,eR,wR,.10),L=(sL,eL,wL,.5)),at=(-.008,-.05,.690),half=.64,poses=dict(i1=dict(liftL=0),hit=dict(lift=20,liftL=0,lean=7,nod=5),ow=dict(lean=5,twist=0,nod=7,roll=10,lift=3,liftL=0,glow=.22)))
