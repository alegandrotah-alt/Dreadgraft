# The Bulwark: a fortress that learned to walk. the helmet is a keep, the shoulders are towers, the shield was the door of a vault
from kit import *
SHC=A([.275,-.430,.300]);HM=A([-.358,-.300,0.])
def stand(b):
    b.turn('spine03',[1,0,0],4);b.turn('spine01',[1,0,0],4);b.turn('neck01',[1,0,0],4)
    for q in 'LR':b.turn('clavicle.'+q,[0,1,0],-7 if q=='L' else 7)
    b.reach('R',HM+[.020,.080,.300],[-.85,.45,-.5],hand=([.12,-.97,.10],[.97,.12,0]));b.curl('R',[[62,82,48],[66,84,50],[70,86,52],[74,86,54]],thumb=(18,24,28))
    b.reach('L',SHC+[.03,.17,.0],[.8,.5,-.7],hand=([-.4,-.75,.1],[.0,.2,-1]));b.curl('L',[[62,82,48]]*4,thumb=(18,24,28))
P=Person(stand,age=.35,weight='max',muscle='max',more={'torso/torso-scale-horiz-incr':.8,'hands/|hand-scale-incr':1.0});nb=P.nb;v=P.v
LI=(1.,.80,.46);Mi=metal('iron',(.150,.158,.180),rust=(.11,.040,.018),amt=.34,ro=(.30,.72),wear=.95,hi=(.46,.48,.52),d=.007,bump=.0032,scale=.9);Mi2=metal('iron2',(.066,.070,.084),rust=(.08,.030,.014),amt=.40,ro=(.36,.76),wear=.8,hi=(.36,.38,.42),d=.006,bump=.003);Mg=gilt(c=(.52,.31,.10),amt=.42,ro=.28);Mc=leather('straps',(.018,.012,.010),(.050,.032,.022));Mli=fire('slit',LI,7);Mey=fire('eye',LI,11,eye=True);Mcl=cloth('tabard',(.020,.021,.028),(.045,.046,.056),sheen=.15,dust=(.07,.06,.05),dz=(.2,-.15));Mst=stone('stone',(.085,.085,.095),(.035,.035,.042),scale=1.1)
def bricks(name,c=0):return Mi
BV=dict(bevel=.0035)
def merlons(c,R,r,n,h,w,t,start=0): # teeth round the top of a tower
    o=[]
    for i in range(n):a=start+2*pi*i/n;d=A([cos(a),sin(a),0]);o.append(block(d*(r-t)+A([0,0,h/2]),(t,w,h/2),rot([0,0,1],math.degrees(a))))
    V,F=join(o);return V@A(R).T+A(c),F
def rivring(c,R,r,z,n,s=.0062,a0=0,a1=2*pi):return rivets([(A(c)+A(R)@A([cos(a)*r,sin(a)*r,z]),A(R)@A([cos(a),sin(a),0])) for a in np.linspace(a0,a1,n,endpoint=False)],s,10,4)
# ---- the body: a wall that leans back a little towards the top. its middle is a gate
cy=.012;body=[(-.16,.215,.165,3.2,cy),(.02,.200,.155,3.2,cy),(.10,.190,.150,3.2,cy),(.125,.206,.166,3.2,cy),(.30,.262,.196,3.0,cy-.004),(.44,.285,.205,2.9,cy-.004),(.53,.262,.190,2.8,cy),(.585,.180,.150,2.6,cy),(.60,.150,.130,2.5,cy)];put('wall',loft(body,72),Mi,**BV);wl=tree_of('wall')
L=[];Rv=[];w_=lambda z:np.interp(z,[q[0] for q in body],[q[1] for q in body]);d_=lambda z:np.interp(z,[q[0] for q in body],[q[2] for q in body])
for z in(.020,.112,.480):
    lp=wl.loop(z,110,(0,cy),out=.004);put('band%d'%int(z*1000),strap(lp,.030,.012),Mi2,bevel=.0025);k=lp[::5];Rv+=[(p+unit(p-[0,cy,z])*[1,1,0]*.006,unit((p-[0,cy,z])*[1,1,0])) for p in k]
put('rivets',rivets(Rv,.0062),Mg)
# courses of plate, each a little proud of the one below, like stone
for i,z in enumerate((.165,.225,.285,.345,.405)):
    lp=wl.loop(z,150,(0,cy),out=.0015);cuts=np.arange(0,150,15)+(7 if i%2 else 0)
    for c0 in cuts:
        ids=(np.arange(c0+1,c0+15))%150;seg_=lp[ids];mid=seg_.mean(0)
        if mid[1]>.05 or abs(mid[0])<.052:continue
        put(f'c{i}_{c0}',strap(seg_,.053,.009,False),Mi,bevel=.0028)
gt=lambda x:.150+.235*np.sqrt(np.clip(1-(x/.058)**2,0,1))**.8;h=[onto(wl,x,z,.0)[0] for x,z in((0,.16),(0,.38))];gy=min(q[1] for q in h)-.012;O_=[(-.062,.150),(-.062,.330)]+[(-.062*cos(a),.330+.070*sin(a)) for a in np.linspace(.15,pi-.15,14)]+[(.062,.330),(.062,.150)];put('gateframe',slab([(x*1.32,.272+(z-.272)*1.13) for x,z in O_],.030,(0,gy,0)),Mi2,bevel=.004,smooth=False);put('gatefire',slab(O_,.004,(0,gy-.016,0)),fire('gate',(1.,.62,.24),2.1),smooth=False);lamp(A([0,gy-.09,.28]),1.6,(1,.7,.35))
L=[tube(A([[x,gy-.024,.150],[x,gy-.024,.330+.066*np.sqrt(max(0,1-(x/.062)**2))]]),.0056,8) for x in(-.040,-.0135,.0135,.040)]+[tube(A([[-.060,gy-.024,z],[.060,gy-.024,z]]),.0056,8) for z in(.190,.235,.280,.325)];put('portcullis',join(L),Mi2);put('gateg',rivets([(A([x*1.18,gy-.016,.272+(z-.272)*1.07]),[0,-1,0]) for x,z in O_[::1]],.0052),Mg)
# hanging plates and the cloth between them
sk=tree_of('wall','band20');T_=[]
for i,(x0,x1,z1) in enumerate(((-.052,.052,-.15),(.062,.150,-.13),(-.150,-.062,-.13),(.158,.212,-.11),(-.212,-.158,-.11))):T_.append(tasset('tas%d'%i,sk,x0,x1,.012,z1,Mi,Mg,o=.020,point=.18,thick=.009))
put('tasrim',join(T_),Mg)
# ---- the shoulders: a tower on each, with a lamp in its window
for q,sg in(('R',-1),('L',1)):
    s0=P.at('upperarm01.'+q)+[sg*.050,.0,.020];R=frame([sg*.26,-.05,1.],(0,-1,0));C=s0+A([sg*.012,0,.0]);tw_=[(.098,-.125),(.122,-.105),(.126,-.085),(.112,.055),(.130,.068),(.134,.098),(.118,.102),(.110,.060),(.0,.055)];put('tower'+q,lathe(tw_,56,C,R),Mi,**BV);put('teeth'+q,merlons(C+R@A([0,0,.098]),R,.134,11,.044,.0215,.0085),Mi,**BV);put('towerg'+q,join([ring(C+R@A([0,0,z]),r_,.0056,R[:,2],64,8)[0] for z,r_ in((-.085,.128),(.068,.133))]+[rivring(C,R,.1215,-.068,22,.0056),rivring(C,R,.1135,.040,22,.0050)]),Mg)
    Lw=[];Ls=[]
    for a in(pi/2-.75,pi/2,pi/2+.75):
        d=A([cos(a),sin(a),0]);c=C+R@(d*.1235+A([0,0,-.018]));fr=R@np.stack([np.cross([0,0,1.],d),[0,0,1.],d],1);Ls.append(slab([(-.0065,-.028),(-.0065,.018),(0,.030),(.0065,.018),(.0065,-.028)],.006,c+fr[:,2]*.0005,fr[:,0],fr[:,1]));Lw.append(slab([(-.0125,-.034),(-.0125,.021),(0,.040),(.0125,.021),(.0125,-.034)],.008,c-fr[:,2]*.0015,fr[:,0],fr[:,1]))
    put('window'+q,join(Lw),Mi2,bevel=.0015,smooth=False);put('light'+q,join(Ls),Mli,smooth=False)
    # the arm: pipes of plate
    a_,e_,w_2=P.arm(q);u=unit(e_-a_);l=np.linalg.norm(e_-a_);f=unit(w_2-e_);l2=np.linalg.norm(w_2-e_);put('upper'+q,lathe([(.074,.30*l),(.080,.33*l),(.077,.60*l),(.083,.63*l),(.079,.92*l),(.060,.96*l)],40,a_,frame(u)),Mi2,q,**BV);put('elbow'+q,ball(e_,.083,28,18),Mi,q);put('elbowg'+q,join([ring(e_,.0845,.0062,unit(u+f),48,8)[0],cone(e_-unit(f-u)*-.02+unit(u-f)*.066,unit(u-f),.026,.070,n=14)]),Mg,q)
    if q=='R':put('fore'+q,lathe([(.066,.16*l2),(.074,.19*l2),(.063,.58*l2),(.058,.80*l2),(.064,.84*l2),(.084,1.02*l2),(.080,1.04*l2),(.052,.90*l2)],44,e_,frame(f)),Mi,q,**BV);put('foreg'+q,join([ring(e_+f*l2*k,r_,.0055,f,48,8)[0] for k,r_ in((.19,.0755),(.84,.066),(1.03,.084))]),Mg,q);P.hands(Mi2,which=q)
    else:put('fore'+q,lathe([(.066,.16*l2),(.074,.19*l2),(.063,.58*l2),(.058,1.0*l2)],44,e_,frame(f)),Mi,q,**BV)
Kn=[]
for i in range(2,6):
    for j in(1,2):a,e=P.at(f'finger{i}-{j}.R'),P.at(f'finger{i}-{j}.R',1);d=unit(e-a);n_=P.b.G['wrist.R'][:3,:3]@P.b.palm('R')[1];o_=unit(-n_-d*(-n_@d)) if j==1 else unit(np.cross(np.cross(d,-n_),d));Kn.append(block((a+e)/2+unit(((a+e)/2-(HM+[0,0,((a+e)/2)[2]]))*[1,1,0])*.012,(.0105,.0065,np.linalg.norm(e-a)*.44),np.stack([unit(np.cross(unit(((a+e)/2-(HM+[0,0,((a+e)/2)[2]]))*[1,1,0]),d)),unit(((a+e)/2-(HM+[0,0,((a+e)/2)[2]]))*[1,1,0]),d],1)))
put('knuckles',join(Kn),Mi,'Rh',bevel=.002)
# ---- the head: a keep with a slit for a window
hc=A([0,-.030,.640]);HB=[(-.075,.112,.108,2.6),(-.060,.120,.118,2.6),(-.030,.121,.121,2.6),(.105,.112,.114,2.6),(.120,.126,.128,2.6),(.150,.129,.131,2.6),(.152,.112,.114,2.6)];put('keep',loft(HB,64,hc),Mi,'head',**BV);tt=[]
for i in range(13):
    a=2*pi*i/13+.12;C_,S1=cos(a),sin(a);p=A([.129*np.sign(C_)*abs(C_)**(2/2.6),.131*np.sign(S1)*abs(S1)**(2/2.6),0]);tt.append(block(p*.945+A([0,0,.150+.021]),(.0080,.0215,.022),rot([0,0,1],math.degrees(math.atan2(S1/.131,C_/.129)))))
put('keepteeth',(lambda vf:(vf[0]+hc,vf[1]))(join(tt)),Mi,'head',**BV);kt=tree_of('keep');put('roof',lathe([(.104,.125),(.074,.185),(.030,.262),(.006,.300),(0,.305)],8,hc),Mi2,'head',bevel=.003,smooth=False);put('roofg',join([ball(hc+[0,0,.312],.014,16,10),ring(hc+[0,0,.262],.031,.0045,(0,0,1),8,8)[0]]),Mg,'head')
def onk(x,z,o):h,_=onto(kt,x,hc[2]+z,o);return h
lo=lambda x:.017+.27*(x-.012);hi=lambda x:lo(x)+.0105+.085*(x-.012);L=[];D=[];G=[];ex=np.linspace(.012,.090,22)
for sg in(1,-1): # two slits that run down to the middle under a heavy brow. one long slit with bars across it grinned
    a=A([onk(sg*x,lo(x),.0035) for x in ex]);b=A([onk(sg*x,hi(x),.0035) for x in ex]);n_=len(ex);f=[(i,i+1,n_+i+1,n_+i) for i in range(n_-1)];L.append((np.concatenate([a,b]),f if sg>0 else [q[::-1] for q in f]))
    a=A([onk(sg*x,lo(x)-.008,.0018) for x in np.linspace(.004,.097,22)]);b=A([onk(sg*x,hi(x)+.008,.0018) for x in np.linspace(.004,.097,22)]);D.append((np.concatenate([a,b]),f if sg>0 else [q[::-1] for q in f]))
    E_=[(x,lo(x)-.0035) for x in ex]+[(.0935,(lo(.090)+hi(.090))/2)]+[(x,hi(x)+.0035) for x in ex[::-1]]+[(.0085,(lo(.012)+hi(.012))/2)];G.append(tube(A([onk(sg*x,z,.0050) for x,z in E_]),.0036,8,closed=True))
put('sight',join(L),Mey,'head');put('visor',join(D),K.Mat('deep').end((.004,.004,.005),.9),'head');put('visorg',join(G),Mg,'head')
bx=np.linspace(-.106,.106,41);put('brow',tube(g1(A([onk(x,hi(max(abs(x),.004))+.0165,.0085) for x in bx]),1.0,axis=0,mode='nearest'),.0125+.0045*np.cos(bx/.106*pi/2),4),Mi,'head',bevel=.0022,ang=.5);nz=np.linspace(.030,-.058,16);put('nasal',tube(A([onk(0,z,.0050) for z in nz]),np.linspace(.0092,.0050,16),10),Mi,'head');Lb=[]
for sg in(1,-1):
    for k in range(4):
        for j in range(3-(k%2)):p=onk(sg*(.022+.020*j+.010*(k%2)),-.026-.012*k,.0025);Lb.append(ball(p,.0040,8,6,(1,.5,1)))
put('breath',join(Lb),K.Mat('hole').end((.002,.002,.002),.9),'head');lamp(hc+[0,-.20,.02],.55,LI,'head')
put('gorget',lathe([(.185,-.13),(.176,-.10),(.142,-.060),(.128,-.045),(.120,-.060)],56,hc+[0,.02,-.0]),Mi,**BV);put('gorgetg',ring(hc+[0,.02,-.128],.187,.0062,(0,0,1),72,8)[0],Mg)
# ---- the shield: the door of a vault
W_,H1=.215,.385;Rs=rot([0,0,1],16)@rot([1,0,0],-7);cz=lambda x:.075*(x/W_)**2
def outl(k=1.,m=72):
    P_=[]
    for t in np.linspace(0,1,m,endpoint=False):
        P_.append(t)
    top=[(x,H1*.80+.030*cos(x/W_*pi/2)) for x in np.linspace(-W_,W_,17)];sd=[(W_,z) for z in np.linspace(H1*.74,-H1*.30,10)];bt=[(W_*cos(a)**.8,-H1*.30-H1*.70*sin(a)**1.25) for a in np.linspace(.08,pi/2-.02,14)];q=top+sd+bt+[(0,-H1)]+[(-x,z) for x,z in bt[::-1]]+[(-x,z) for x,z in sd[::-1]];return A(q)*k
def face_(k0,k1,o,m=3):
    a,b=outl(k0),outl(k1);n=len(a);V=[]
    for t in np.linspace(0,1,m):q=a*(1-t)+b*t;V.append(np.stack([q[:,0],cz(q[:,0])-o,q[:,1]],1))
    V=A(V).transpose(1,0,2).reshape(-1,3);return V,grid(n,m,True)
def sh(vf):return A(vf[0])@Rs.T+SHC,vf[1]
q=outl(.0001);put('door',sh(face_(1.,.002,.0,9)),Mi,'Lh',thick=.022,bevel=.002,off=0);put('doorrim',sh(face_(1.01,.885,.016,3)),Mi2,'Lh',thick=.016,off=0,bevel=.0025);e=outl(1.012);e2=outl(.880);E1=np.stack([e[:,0],cz(e[:,0])-.022,e[:,1]],1);E2=np.stack([e2[:,0],cz(e2[:,0])-.023,e2[:,1]],1);put('doorg',sh(join([tube(E1,.0068,8,closed=True),tube(E2,.0045,8,closed=True)])),Mg,'Lh');e3=outl(.945);E3=np.stack([e3[:,0],cz(e3[:,0])-.026,e3[:,1]],1);sp=np.r_[0,np.cumsum(np.linalg.norm(np.diff(E3,axis=0),axis=1))];E4=A([np.interp(np.linspace(0,sp[-1],34),sp,E3[:,k]) for k in range(3)]).T;put('doorriv',sh(rivets([(p,[0,-1,0]) for p in E4],.0092,12,4)),Mg,'Lh')
c=A([0,-.018,.045]);pr=[(.0,.030),(.060,.030),(.066,.022),(.070,.0),(.098,.0),(.102,.010),(.118,.010),(.122,.0),(.122,-.02)][::-1];Rf=frame([0,-1,0]);put('hub',sh(lathe(pr,64,c,Rf)),Mi,'Lh',bevel=.002);put('hubg',sh(join([ring(c+[0,-.012,0],.110,.0060,(0,-1,0),72,8)[0],ring(c+[0,-.030,0],.054,.0066,(0,-1,0),56,8)[0]]+[rivets([(c+[cos(a)*.084,-.002,sin(a)*.084],[0,-1,0]) for a in np.arange(12)*pi/6],.0078,12,4)])),Mg,'Lh');put('hubfire',sh(lathe([(0,.036),(.030,.034),(.040,.028)][::-1],40,c,Rf)),fire('hub',LI,3.4),'Lh');lamp(sh((A([c+[0,-.10,0]]),[]))[0][0],1.2,LI,'Lh')
# bolts that hold it shut run sideways, three and three: round about they'd make a cross
L=[]
for sg in(1,-1):
    for dz in(-.050,0.,.050):
        r0=np.sqrt(.124**2-dz*dz);P0=A([[sg*x,cz(x)-.019,c[2]+dz] for x in(r0,.176)]);L.append(tube(P0,.0118,14));L.append(tube(A([P0[0]*.55+P0[1]*.45,P0[0]*.25+P0[1]*.75]),.0165,14))
for z,x in((-.150,.0),(-.205,.0),(-.258,.0)):
    for sg in(1,-1):L.append(tube(A([[sg*.012,cz(.012)-.020,z-.030],[sg*.060*(1+.6*(z+.15)),cz(.06)-.020,z+.012]]),.0072,10))
put('bolts',sh(join(L)),Mi2,'Lh',bevel=.0015)
L=[]
for a0,a1,zz in((-.16,.10,.24),(.02,.17,-.05),(-.15,-.09,-.16)):t=np.linspace(0,1,7);x=a0+(a1-a0)*t;z=zz-.05*t+RN.normal(0,.004,7);L.append(tube(np.stack([x,cz(x)-.0128,z],1),.0030*np.sin(pi*np.clip(t,.04,.96))+.0006,6))
put('scars',sh(join(L)),K.Mat('scar').end((.42,.44,.47),.32,1.),'Lh')
# ---- the hammer: a block of the wall on a pole
z=np.linspace(-.5,.86,40);put('pole',tube(np.stack([np.full(40,HM[0]),np.full(40,HM[1]),z],-1),.0165,16),Mi2,'Rh');put('wrap',tube(A([HM+[cos(a)*.0178,sin(a)*.0178,.16+.0052*a] for a in np.linspace(0,2*pi*9,260)]),.0040,6),Mc,'Rh');Rh=rot([0,0,1],14);hz=.885;HC=HM+[0,0,hz];BL=lambda c,h:block(HC+Rh@A(c),h,Rh)
put('head_',BL((0,0,0),(.088,.062,.062)),Mi,'Rh',bevel=.010,smooth=False);put('cheeks',join([BL((sg*.108,0,0),(.024,.074,.074)) for sg in(1,-1)]),Mi2,'Rh',bevel=.009,smooth=False);put('faces',join([BL((sg*.138,0,0),(.008,.060,.060)) for sg in(1,-1)]),Mi,'Rh',bevel=.006,smooth=False);put('hamg',join([BL((sg*.080,0,0),(.0052,.0655,.0655)) for sg in(1,-1)]+[lathe([(0,.060),(.030,.062),(.034,.075),(.020,.090),(.007,.150),(0,.165)],20,HC,Rh)]+[ring(HM+[0,0,q],.020,.0062,(0,0,1),28,8)[0] for q in(.80,.66,.40,.13)]),Mg,'Rh',bevel=.001);put('hamfire',join([slab([(-.010,-.030),(-.010,.020),(0,.034),(.010,.020),(.010,-.030)],.006,HC+Rh@A([x,-.0625,0]),Rh[:,0],(0,0,1)) for x in(-.030,.030)]),Mli,'Rh',smooth=False)
# a cloak of mail behind him
def fall():F=Fall(solid=[loft([(z,rx*.98,ry*.98,p,f) for z,rx,ry,p,f in body],40)]);mantle(F,nb,open_=1.45,length=.98,clasp=None,mass=.6,bend=3.,wide=1.18,up=.030,r0=.125);F.settle(46);return F.done()
D=fallen(fall);n,m,_=D['cope'].shape;put('cloak',(D['cope'].reshape(-1,3),grid(n,m,flip=True)),Mcl,sub=1,thick=.008,off=1)
sR,eR,wR=P.arm('R');sL,eL,wL=P.arm('L')
show(dict(neck=hc-[0,-.02,.09],hip=(-.12,.10),R=(sR,eR,wR,.55),L=(sL,eL,wL,.6)),at=(-.062,-.05,.560),half=.635,poses=dict(hit=dict(lean=6,nod=5,lift=24),ow=dict(lean=-7,nod=-7,roll=6)))
