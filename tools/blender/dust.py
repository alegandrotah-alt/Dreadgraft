# the Dust Queen: what's left of somebody who was buried with everything. a cracked mask, a cage of ribs with a hole of light in it, veils that never settle
from kit import *
MORE={'cheek/|cheek-bones-incr':1,'cheek/|cheek-volume-decr':1,'neck/neck-scale-vert-incr':1.1,'neck/neck-scale-horiz-decr':.8,'hands/|hand-fingers-length-incr':2.4,'hands/|hand-fingers-diameter-decr':1,'arms/|lowerarm-fat-decr':1,'arms/|upperarm-fat-decr':1,'arms/|lowerarm-muscle-decr':1,'arms/|upperarm-muscle-decr':1,'torso/torso-scale-horiz-decr':.3}
ST=A([-.360,-.330,0.]);ORB=A([.330,-.360,.300])
def stand(b):
    b.turn('spine03',[1,0,0],3);b.turn('spine01',[1,0,0],8);b.turn('neck01',[1,0,0],8);b.turn('head',[1,0,0],-5);b.turn('head',[0,0,1],7);b.turn('head',[0,1,0],7)
    b.reach('R',ST+[-.030,.070,.345],[-.8,.45,-.6],hand=([.16,-.97,.14],[.97,.16,0]));b.curl('R',[[50,64,40],[58,70,44],[64,74,46],[70,78,50]],thumb=(12,18,22))
    b.reach('L',ORB+[.012,.105,-.050],[.85,.45,-.6],hand=([-.10,-.98,.02],[-.10,.05,1.]));b.curl('L',[[6,22,24],[8,24,26],[10,26,28],[14,30,30]],thumb=(-8,4,10),spread=12)
P=Person(stand,sex='female',age=.95,muscle='min',weight='min',more=MORE);nb=P.nb;v=P.v
VI=(.62,.26,1.);Mb=bone(c1=(.42,.37,.30),c2=(.13,.10,.085),coat=.15);Mk=skin(c1=(.135,.115,.115),c2=(.060,.046,.055),spot=(.030,.022,.032),sp=.7,deep=(.010,.007,.014),coat=.05,gloss=(.55,.8),sss=.15,bump=.0045,crack=26,thru=.12);Mm=porcelain('mask',(.50,.47,.45),line=(.012,.004,.022),crackle=26,ro=.30,dirt=(.055,.040,.055),grime=.9);Mg=gilt(c=(.46,.30,.13),amt=.62,ro=.36,pat=(.05,.045,.055));Mgo=fire('void',VI,7);Mey=fire('eye',(.72,.40,1.),11,eye=True);Mth=fire('crackle',VI,3.2)
SH=(.075,.066,.078);Ms=cloth('shroud',(.030,.026,.034),(.110,.098,.105),ro=.9,sheen=.5,sheenc=(.7,.6,.9),dust=(.17,.15,.155),dz=(.45,.0),spots=(.16,.14,.14),thru=.12,fold=.006);Mv=K.Mat('veil');q=Mv.noise(14,6,.6);w=Mv.n('ShaderNodeTexWave',i_Scale=150,i_Distortion=1.2);Mv=Mv.end(Mv.mix(Mv.step(q,.35,.7),(.15,.12,.17),(.36,.32,.36)),.8,0,Mv.bump(Mv.math('ADD',q,Mv.math('MULTIPLY',w,.15)),.004),sheen=.9,sheenc=(.8,.7,1.),thru=.6,alpha=Mv.math('MAXIMUM',.0,Mv.math('SUBTRACT',Mv.math('SUBTRACT',.86,Mv.math('MULTIPLY',Mv.step(Mv.noise(11,7,.7),.50,.60),.86)),Mv.step(Mv.math('ADD',Mv.attr('eat'),Mv.math('MULTIPLY',Mv.math('SUBTRACT',Mv.noise(26,6,.7),.5),.9)),.32,.55))))
def fall():
    F=Fall(P.p);robe(F,A([0,-.030,.118]),r0=(.112,.088),r1=(.175,.145),flare=(.10,.12),length=.50,top=0,y=.0,folds=.020);sleeve(F,P,'R',w0=.070,w1=.200,reach=.80,frm=.02,hang=1.);sleeve(F,P,'L',w0=.070,w1=.200,reach=.80,frm=.02,hang=1.);F.settle(46)
    mantle(F,nb,name='cope',open_=.95,length=.98,clasp=None,mass=.32,bend=1.2,wide=1.02,up=.050,r0=.086);F.settle(54)
    # the veil hangs from the crown, behind and beside the face
    n,m=(110,50) if not FAST else (84,36);a=np.linspace(-pi/2+.66,1.5*pi-.66,n);t=np.linspace(0,1,m);Q,T=np.meshgrid(a,t,indexing='ij');c=P.toH([0,P.hy+.045,P.ey+.070]);r=.090+T*.66;V=np.stack([c[0]+r*cos(Q)*(1+.05*T*sin(Q*15)),c[1]+(r+.016)*sin(Q)*(1+.05*T*sin(Q*15)),c[2]+.010-.05*r-.55*np.clip(r-.26,0,9)+.02*T*sin(Q*9)],-1);pin=np.zeros((n,m));pin[:,0]=1;pin[:,1]=.8;F.drape('veil',V,False,pin,.16,.5,damp=4);F.settle(58,wind=A([95.,55.,35.]));return F.done()
D=fallen(fall)
for q in 'RL':n,m,_=D['sleeve'+q].shape;put('sleeve'+q,(D['sleeve'+q].reshape(-1,3),grid(n,m,True)),Ms,q,sub=1,thick=.004)
n,m,_=D['cope'].shape;put('cope',(D['cope'].reshape(-1,3),grid(n,m,flip=True)),Ms,sub=1,thick=.005,off=1)
n,m,_=D['veil'].shape;V=D['veil'];wt=np.broadcast_to(np.linspace(0,1,m),(n,m)).ravel();o=put('veil',(V.reshape(-1,3),grid(n,m)),Mv,'>head>body',sub=1);GW['veil']=ss(.05,.45,wt)
# ---- her body: dry skin on the arms and the neck, and where her heart was, a cage
arm=mh.weight('upperarm','lowerarm')>.3;P.shell(REAL&(mh.weight('upperarm')>.3),.001,Mk,'arms',sub=2,thick=.002)
_v,_f,_=mh.part(P.p,REAL&(mh.weight('upperarm','lowerarm','wrist','finger')<.25)&~P.hd);tr=Tree(_v,_f);cz=lambda z:A([0,np.mean([tr.ray([0,-1.2,z],[0,1,0])[0][1],tr.ray([0,1.2,z],[0,-1,0])[0][1]])])
L=[]
for i,z in enumerate(np.linspace(.405,.165,9)): # ribs: open in front, each a little torn
    gp=.16+.030*i;c=cz(z);a=np.linspace(pi/2,-pi/2+gp+(.05 if i<6 else .30*(i-5)),34)
    for sg in(1,-1):
        P_=[]
        for q in a:d=A([sg*cos(q),sin(q),0]);k=(1-sin(q))/2;zz=z+.050*(1-k)-.055*k**1.5;h,_=tr.ray(A([c[0],c[1],zz])+d*.6,-d);P_.append(h+d*.004 if h is not None else (P_[-1] if P_ else A([c[0],c[1],zz])+d*.1))
        P_=g1(A(P_),2.5,axis=0,mode='nearest');P_[:,2]+=.004*sin(np.arange(34)*.7+i);L.append(tube(P_,np.linspace(.0085,.0052,34)*(1+.14*sin(np.arange(34)*1.3+i)),10,flat=1.5))
c=cz(.28);L+=[ell_ for ell_ in []];zs=np.linspace(.47,.02,20);sp=[A([0,tr.ray([0,1.2,z],[0,-1,0])[0][1]-.028,z]) for z in zs];L+=[ball(p,.0165,14,9,(1.15,1.,.72)) for p in sp]+[cone(p+[0,.010,0],[0,1,-.35],.0075,.034,n=8) for p in sp];put('ribs',join(L),Mb,sub=1)
st=A([tr.ray([0,-1.2,z],[0,1,0])[0]+[0,-.003,0] for z in np.linspace(.424,.262,34)]);st=g1(st,3,axis=0,mode='nearest');put('sternum',tube(st,np.interp(np.linspace(0,1,34),[0,.05,.16,.30,.40,.62,.80,.92,1],[.0040,.0074,.0092,.0070,.0050,.0066,.0062,.0034,.0008]),14,flat=1.85),Mb,sub=1) # a breastbone: broad above, a point below
HC=A([0,c[1]-.004,.275]);put('heart',ball(HC,.036,30,18,(1,.9,1.15)),Mgo);lamp(HC,3.2,VI,r=.03);L=[];R_=np.random.RandomState(5)
for i in range(16):d=unit(R_.normal(0,1,3)*[1,.8,1.1]);L.append(bolt(HC+d*.030,HC+d*R_.uniform(.075,.120),.0016,.20,6,1,seed=40+i))
put('threads',join(L),Mth)
# rags across the hips, a girdle of bones
n,m,_=D['robe'].shape;put('skirt',(D['robe'].reshape(-1,3),grid(n,m,True)),Ms,sub=1,thick=.004);W=tr.loop(.112,90,out=.016);put('girdle',join([tube(W+[0,0,z],.0045,8,closed=True) for z in(-.013,.013)]+[ball(W[i],.0105,12,8,(1,1,1.35)) for i in range(0,90,5)]),Mg)
# collar bones, and a yoke of gold on her shoulders
L=[]
for sg,q in((-1,'R'),(1,'L')):a_=st[0]+[sg*.012,.0,.030];b_=P.at('upperarm01.'+q)+[0,-.02,.030];L.append(tube(spline([a_,(a_+b_)/2+[0,-.018,.012],b_],18),A([.0095]*18)*(1+.25*np.abs(np.linspace(-1,1,18))),10))
put('clavicles',join(L),Mb,sub=1);C=collar(nb,.020,.090,(.078,.060),.55,lean=1.0,y=.008);L=[]
for i in range(0,70,3):L.append(cone(C[i,3],C[i,-1]-C[i,3],.0062,np.linalg.norm(C[i,-1]-C[i,3])*(1.1+.25*(i%2)),n=8))
put('collar',join(L),Mb);put('collarring',join([tube(C[:,3],.0060,8),tube(C[:,7],.0032,8)]),Mg)
for q,sg in(('R',-1),('L',1)):s0=P.at('upperarm01.'+q);d=unit(A([sg*.55,-.15,.82]));lames('yoke'+q,s0+A([sg*.004,-.004,-.004]),frame(d,(0,-1,0)),(.074,.080,.070),Mg,Mg,ts=(.10,.75,1.20),span=(-pi,pi),flare=.10,rr=.0030)
# ---- the head: black dry skin, and over the face a mask that has cracked
P.face(Mk);[put('hand'+q,P.bones(q),Mb,q+'h',sub=1) for q in 'RL'];put('clawR',join([cone(p-d_*.010,d_,.0055,.040,bend=(0,0,-.16),n=8) for p,d_ in P.tips('R')]),Mb,'Rh');put('clawL',join([cone(p-d_*.010,d_,.0055,.040,bend=(0,0,-.16),n=8) for p,d_ in P.tips('L')]),Mb,'Lh')
Fm=mh.human(sex='female',age=.25,weight='average',more={'cheek/|cheek-bones-incr':.8,'cheek/|cheek-volume-decr':.5,'mouth/mouth-angles-down':.5,'@eyeBlinkLeft':.0});ez=Fm[mh.rng('helper-l-eye')][:,2].mean();hy=mh.joint(Fm,mh.RG['head']['head'])[1];q0=Fm-A([0,hy,ez]);X_,Z_=q0[:,0]/.066,(q0[:,2]+.018)/.104;gone=(q0[:,0]>.004+.030*(q0[:,2]+.075)/.05)&(q0[:,2]<-.030);eyh=((np.abs(q0[:,0])-.0305)/.0165)**2+((q0[:,2]-.0010-.10*(np.abs(q0[:,0])-.03))/.0085)**2<1
k=(mh.weight(*HEAD)>.5)&REAL&(X_*X_+Z_*Z_<1)&(q0[:,1]<-.035)&~gone&~eyh;Vm,Ff,_=mh.part(q0,k);Vm=Vm*[1.03,1.0,1.03]+A([0,P.hy-.0125,P.ey]);put('mask',(P.toH(Vm),Ff),Mm,'head',sub=2,thick=.0045,off=1)
P.eyes(Mey,r=.0105);L=[];mt=tree_of('mask')
for Q in([(.020,.074),(.012,.056),(.019,.040),(.010,.026)],[(.012,.056),(-.004,.050),(-.014,.034)],[(-.030,.060),(-.036,.042),(-.028,.026)],[(-.030,-.020),(-.037,-.040),(-.026,-.056),(-.032,-.074)],[(-.037,-.040),(-.048,-.046)]):
    a,n_=P.on(mt,Q,30,.0004,.6);L.append(tube(a,A(np.linspace(.0010,.0005,len(a))),6))
put('cracks',join(L),Mth,'head')
# ---- the crown: long bones, broken, none like the next
rz=.066;el=lambda a,o=0:A([(.080+o)*cos(a),P.hy+.042+(.100+o)*sin(a),P.ey+rz-.014*sin(a)]);a=np.linspace(0,2*pi,90,endpoint=False);up=unit(P.toH([0,0,1])-P.toH([0,0,0]));CR=P.toH(A([el(q,.006) for q in a]));put('circlet',strap(CR,.026,.007,up=up),Mg,'head',bevel=.0015);R_=np.random.RandomState(9);L=[];K_=[]
for i,(ang,h) in enumerate(((-90,.250),(-111,.150),(-69,.185),(-131,.235),(-50,.130),(-152,.160),(-30,.205),(-174,.125),(-8,.150),(160,.12),(20,.12),(130,.10),(50,.10))):
    p=P.toH(el(math.radians(ang),.004));o_=unit(p-CR.mean(0));t=unit(up+o_*.30+R_.normal(0,.06,3));q=np.linspace(0,1,12);bd=A([p+t*h*u+o_*.030*sin(u*pi)*(1 if i%2 else -.5) for u in q]);L.append(tube(bd,.0098*(1-.55*q)*(1+.35*np.exp(-(q/.10)**2)+.55*np.exp(-((q-.92)/.09)**2)*(i%3==0)),9));K_.append(bd[-1])
    if i%3!=0:L.append(cone(bd[-2],t,.0046,.040,n=7))
put('crown',join(L),Mb,'head',sub=1);put('crowngem',ball(P.toH(el(-pi/2,.016)),.0125,18,12,(1,.6,1.35)),Mgo,'head');put('crowngold',join([ring(P.toH(el(-pi/2,.014)),.0165,.0034,P.toH([0,-1,0])-P.toH([0,0,0]),24,8,sx=.8)[0]]),Mg,'head')
# hair like cobweb
rt,nr=scalp(P,300,lambda q:(q[1]>.0 and q[2]>-.05));put('hair',strands(rt,nr*.5+A([.3,.5,-.1]),(.20,.42),.0011,14,4,curl=.10,grav=(.55,.25,-.75),pull=1.),Mv,'>head>body');GW['hair']=np.tile(np.repeat(np.linspace(0,1,14)**1.2*.6,4),300)
# ---- her sceptre: a long bone, and a claw of gold that holds a splinter of the hole
z=np.linspace(-.40,.760,60);put('shaft',tube(np.stack([ST[0]+.005*sin(z*8),ST[1]+.004*cos(z*6),z],-1),.0098*(1+.10*sin(z*30))*(1+.35*np.exp(-((z-.76)/.05)**2)),12),Mb,'Rh',sub=1);T_=ST+[0,0,.850];L=[ring(ST+[0,0,z_],.0150,.0046,(0,0,1),24,8)[0] for z_ in(.44,.735,.755)]
for i in range(5):q=.3+i*2*pi/5;d=A([cos(q),sin(q),0]);L.append(tube(spline([ST+[0,0,.750],ST+d*.045+[0,0,.785],ST+d*.056+[0,0,.850],ST+d*.026+[0,0,.925]],20),np.linspace(.0066,.0012,20),8))
put('claws',join(L),Mg,'Rh');sh=lathe([(0,-.058),(.016,-.022),(.0215,.0),(.013,.034),(0,.070)],6,T_,rot([.3,1,0],9));put('splinter',sh,Mgo,'Rh',smooth=False);lamp(T_+[0,-.05,0],1.5,VI,'Rh')
# ---- in her other hand: a small dark sun that swallows
O=ORB+[-.012,-.030,.082];vo=bpy.data.objects['veil'];fatt(vo,'eat',1-ss(.095,.185,np.linalg.norm(D['veil'].reshape(-1,3)-O,axis=1)));put('hole',ball(O,.040,36,22),K.Mat('blk').end((0,0,0),.08,0,coat=1.),'Lh');put('disc',(lambda vf:(vf[0],vf[1]))(ring(O,.070,.0065,(.35,-.42,.85),90,8,sx=1.)[0]),Mgo,'Lh');put('disc2',ring(O,.090,.0026,(.35,-.42,.85),90,8)[0],Mth,'Lh');put('disc3',ring(O,.0435,.0022,(.0,-1,.12),60,8)[0],Mgo,'Lh');lamp(O+[0,-.08,.06],1.6,VI,'Lh')
# ---- dust that rises off her
R_=np.random.RandomState(12);L=[]
for i in range(420):
    a_=R_.uniform(0,1);q=A([R_.normal(.10,.24)+.22*a_,R_.normal(.10,.14),.15+.95*a_]);L.append(ball(q,R_.uniform(.0008,.0030)*(1.2-.6*a_),6,4))
put('dust',join(L),K.Mat('mote').end((.55,.50,.58),.9,0,emit=(.7,.5,1.),es=.5),'body')
sR,eR,wR=P.arm('R');sL,eL,wL=P.arm('L')
show(dict(neck=P.at('neck01'),hip=(-.12,.20),R=(sR,eR,wR,.6),L=(sL,eL,wL,.5)),at=(-.01,-.05,.560),half=.62)
