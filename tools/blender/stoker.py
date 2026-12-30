# The Stoker: a furnace that got up one day. every third round he opens the door
from kit import *
SV=A([-.395,-.330,0.]);TG=A([.375,-.440,.330])
def stand(b):
    b.turn('spine03',[1,0,0],6);b.turn('spine01',[1,0,0],8)
    for q in 'LR':b.turn('clavicle.'+q,[0,1,0],-4 if q=='L' else 4)
    b.reach('R',SV+[.110,.085,.215],[-.85,.45,-.5],hand=([.12,-.97,.10],[.97,.12,0]));b.curl('R',[[60,78,46],[64,82,48],[68,84,50],[72,84,52]],thumb=(16,22,26))
    b.reach('L',TG+[-.085,.140,-.010],[.85,.45,-.6],hand=([-.06,-.98,.12],[-.95,.10,-.25]));b.curl('L',[[58,74,46],[62,78,48],[66,80,50],[70,82,52]],thumb=(16,22,26))
P=Person(stand,age=.4,weight='max',muscle='max',more={'hands/|hand-fingers-diameter-incr':1.});nb=P.nb;OF=dict(R=A([-.085,-.01,-.03]),L=A([.085,-.01,-.03]))
HOT=(1.,.36,.06);Mi=metal('iron',(.115,.095,.088),rust=(.16,.050,.018),amt=.52,ro=(.36,.76),wear=.85,hi=(.42,.38,.36),d=.004,bump=.0040,scale=.9,heat=5.);Mh=metal('hot',(.080,.062,.058),rust=(.12,.036,.014),amt=.5,ro=(.40,.8),wear=.5,hi=(.36,.32,.3),d=.006,bump=.004,heat=5.5);Mk=metal('dark',(.045,.040,.042),rust=(.10,.032,.012),amt=.45,ro=(.42,.8),wear=.7,hi=(.34,.31,.30),d=.005,bump=.0035);Mc=metal('copper',(.40,.15,.06),rust=(.035,.085,.070),amt=.45,ro=(.26,.66),wear=.45,hi=(.82,.45,.25),d=.004);Mg=gilt(c=(.46,.24,.08),amt=.55,ro=.34);Ml=leather('apron',(.030,.016,.010),(.085,.045,.026),ro=(.5,.8),coat=.05,bump=.0035,spots=(.008,.006,.005))
Mb=blaze('blaze',.06,.40,7.);Mco=coal();Mey=fire('eye',(1.,.40,.08),11,eye=True);Mgr=fire('grin',(1.,.24,.03),5.5);Msm=smoky('smoke',(.022,.018,.020),(.085,.070,.070),glow=(1.,.20,.03),e=3.4);Mdl=porcelain('dial',(.55,.50,.40),ro=.25,crackle=30)
def heatup(o,P0,r,k=1.):a=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',a);a=a.reshape(-1,3);fatt(o,'heat',np.clip(max([0])+np.max([np.exp(-(np.linalg.norm(a-A(c),axis=1)/r)**2) for c in P0],0)*k,0,1))
def rv(P_,s=.0085):return rivets(P_,s,10,4)
def hoop(z,R_,n,s=.0085,c=(0,0,0)):return [(A(c)+[R_[0]*cos(a),R_[1]*sin(a),z],unit([cos(a)/R_[0],sin(a)/R_[1],0])) for a in np.linspace(0,2*pi,n,endpoint=False)]
# ---- the boiler
cy=.03;B=[(-.18,.205,.165,2.4,cy),(-.10,.262,.218,2.4,cy),(.02,.300,.250,2.3,cy-.01),(.20,.318,.268,2.2,cy-.015),(.36,.306,.258,2.2,cy-.010),(.47,.262,.220,2.2,cy),(.545,.196,.166,2.1,cy),(.58,.120,.105,2.,cy)];S2=spline([[q[0],q[1],q[2],q[3],q[4]] for q in B],34);o=put('boiler',loft([tuple(q) for q in S2],84),Mh,bevel=.002);bt=tree_of('boiler');DC=A([-.018,onto(bt,-.018,.215,0)[0][1]-.030,.215]);heatup(o,[DC+[0,.03,0]],.180,.50);L=[];Rv=[]
for z in(-.075,.045,.395,.470):lp=bt.loop(z,120,(0,cy),out=.004);put('band%d'%int(z*1000+100),strap(lp,.036,.012),Mk,bevel=.0025);Rv+=[(p+unit((p-[0,cy,z])*[1,1,0])*.006,unit((p-[0,cy,z])*[1,1,0])) for p in lp[::4]]
for x in(-.225,.225): # seams that run down
    ln,n_=along(bt,[(x*.80,.470),(x*1.05,.30),(x*1.08,.15),(x*.95,-.05)],50,.004);put('seam%d'%(x>0),strap(ln,.030,.010,False,up=(1,0,0)),Mk,bevel=.002);Rv+=[(p+n*.006,n) for p,n in list(zip(ln,n_))[3::5]]
put('rivets',rv(Rv,.0080),Mi)
# ---- the door: a ring as deep as a hand, fire behind bars, the leaf swung aside
Rf=frame([0,-1,0]);pr=[(.128,-.040),(.128,.018),(.136,.026),(.166,.026),(.174,.018),(.176,-.045)];o=put('mouth',lathe(pr,72,DC,Rf),Mh,bevel=.002);heatup(o,[DC],.155,.95);put('mouthriv',rv([(DC+[cos(a)*.152,-.026,sin(a)*.152],[0,-1,0]) for a in np.arange(16)*pi/8+.2],.0095),Mi);put('fire',lathe([(0,-.012),(.128,-.012)][::-1],48,DC,Rf),Mb);vf,h=coals(DC+[0,-.010,-.112],.098,90,.0170,flat=.55);k=(np.linalg.norm((vf[0]-DC)*[1,0,1],axis=1)<.124);o=put('coals',vf,Mco);fatt(o,'heat',h)
L=[];
for x in np.linspace(-.096,.096,6):z=np.sqrt(.128**2-x*x);L.append(tube(A([DC+[x,-.012+.004*sin(t*9+x*40),t*z] for t in np.linspace(-1,1,16)]),.0074,9))
L.append(tube(A([DC+[t*.121,-.010,.045] for t in np.linspace(-1,1,16)]),.0078,9));o=put('bars',join(L),Mh);heatup(o,[DC],.12,1.);lamp(DC+[0,-.13,.0],5.5,(1,.42,.12),r=.10)
hx=DC+[.186,-.010,0];Rl=rot([0,0,1],-62);LC=hx+Rl@A([.140,-.012,0]);RL=Rl@Rf;put('leaf',join([lathe([(0,.0),(.120,.0),(.140,-.004),(.146,-.012),(.146,-.028),(.120,-.030),(0,-.034)][::-1],64,LC,RL)]),Mi,bevel=.002);put('leafg',join([ring(LC+RL@A([0,0,.002]),.128,.0065,RL[:,2],64,8)[0],rv([(LC+RL@A([cos(a)*.108,sin(a)*.108,.001]),RL[:,2]) for a in np.arange(12)*pi/6],.0085),tube(A([hx+[0,0,z] for z in(-.080,-.030)]),.016,14),tube(A([hx+[0,0,z] for z in(.030,.080)]),.016,14),ring(LC+RL@A([0,0,.026]),.030,.0060,RL[:,0],28,8)[0]]),Mk)
# ---- the head: a stove with a grin, sunk between the shoulders
hc=A([0,-.150,.625]);H_=[(-.080,.098,.092,2.4),(-.066,.120,.112,2.4),(.020,.126,.118,2.4),(.070,.118,.112,2.4),(.112,.090,.086,2.3),(.128,.050,.048,2.2)];o=put('head',loft(H_,64,hc),Mh,'head',bevel=.003);ht=tree_of('head');heatup(o,[hc+[0,-.12,-.030]],.095,.72);
Fp=[];Sl=[]
# a plate over the front, a brow that overhangs, two slits, and long vents that let the glow out
O_=[(-.092,.050),(-.060,.058),(0,.052),(.060,.058),(.092,.050),(.096,.0),(.074,-.052),(.040,-.090),(.012,-.104),(-.012,-.104),(-.040,-.090),(-.074,-.052),(-.096,.0)]
V=[];n1=25;m1=22
for a in np.linspace(-1,1,n1):
    for b in np.linspace(0,1,m1):
        w=.096-.050*max(0,(b-.40)/.60)**1.6;x=a*w;z=.054-.158*b;q,_=onto(ht,x,hc[2]+max(z,-.070),.0);y=(q[1] if q is not None else hc[1]-.10)-.016-.030*np.exp(-(x/.020)**2)*ss(.02,-.08,z)-.012*(1-abs(a)**2);V.append([x,y,hc[2]+z])
V=A(V).reshape(n1,m1,3);V[...,1]=g1(g1(V[...,1],1.4,axis=0,mode='nearest'),1.4,axis=1,mode='nearest');put('plate',(V.reshape(-1,3),grid(n1,m1,flip=True)),Mi,'head',thick=.007,off=-1,sub=1);pt=tree_of('plate');onp=lambda x,z,o=.0015:onto(pt,x,hc[2]+z,o)[0]
eg=np.concatenate([V[:,0],V[-1,1:],V[::-1,-1][1:],V[0,::-1][1:-1]]);put('platerim',join([tube(eg+[0,-.002,0],.0052,8,closed=True)]),Mk,'head');Rp=[]
for q in list(range(2,n1-1,3)):Rp.append((V[q,1]+[0,-.004,0],[0,-1,.1]))
for q in range(4,m1-3,3):Rp+=[(V[1,q]+[0,-.004,0],[-.2,-1,0]),(V[-2,q]+[0,-.004,0],[.2,-1,0])]
put('platerv',rv(Rp,.0050),Mk,'head')
def strip(P0,P1,w,o,k=10): # a narrow opening on the plate, pointed at both ends
    t=np.linspace(0,1,k);a=A([onp(P0[0]*(1-u)+P1[0]*u,P0[1]*(1-u)+P1[1]*u,o) for u in t]);d=unit(a[-1]-a[0]);n=unit(np.cross(d,[0,-1,0]));h=w*np.sin(pi*np.clip(t*.94+.03,0,1))**.5;return np.concatenate([a+n*h[:,None],a-n*h[:,None]]),[(i,i+1,k+i+1,k+i) for i in range(k-1)]
for sg in(1,-1):
    Fp.append(strip((sg*.018,.004),(sg*.070,.024),.0052,.0016));Sl.append(strip((sg*.013,.002),(sg*.076,.027),.0105,.0008))
Gv=[strip((sg*(.010+.0135*k),-.022-.004*k),(sg*(.0065+.0095*k),-.086+.010*k),.0030,.0016) for sg in(1,-1) for k in range(5)]
put('sockets',join(Sl),K.Mat('soot').end((.004,.003,.003),.95),'head',smooth=False);put('eyes',join(Fp),Mey,'head',smooth=False);put('grin',join(Gv),Mgr,'head',smooth=False)
Bw=[]
for sg in(1,-1):a,b=onp(sg*.004,.022,.004),onp(sg*.088,.046,.004);Bw.append(a);Bw.append(b)
put('brow',join([strap(spline([onp(sg*.002,.016,.007),onp(sg*.030,.024,.012),onp(sg*.062,.037,.011),onp(sg*.090,.050,.004)],16),.022,.016,False,up=(0,-.35,1)) for sg in(1,-1)]),Mk,'head',bevel=.003);o=bpy.data.objects['plate'];heatup(o,[hc+[0,-.13,-.055]],.040,.5)
z0=hc[2]+.118;pf=[(.042,0),(.046,.010),(.040,.020),(.037,.150),(.050,.162),(.052,.176),(.044,.184),(.036,.176),(.034,.10)];o=put('pipe',lathe(pf,44,(hc[0],hc[1]+.012,z0)),Mh,'head',bevel=.0015);heatup(o,[(hc[0],hc[1]+.012,z0+.18)],.060,.9);put('headg',join([ring(hc+[0,0,-.066],.121,.0072,(0,0,1),64,9)[0],ring((hc[0],hc[1]+.012,z0+.060),.0415,.0050,(0,0,1),40,8)[0]]),Mc,'head');put('headriv',rv([(hc+[.119*cos(a),.111*sin(a),.083],[cos(a),sin(a),.35]) for a in np.arange(18)*pi/9],.0062),Mi,'head')
# ---- chimneys along his back, and what comes out of them
def stack(name,c,d,l,r,g='body',sm=.30,seed=3):
    R=frame(d,(0,-1,0));pf=[(r*1.12,-.03),(r*1.12,.02),(r,.03),(r*.93,l*.80),(r*1.30,l*.84),(r*1.34,l*.93),(r*1.14,l),(r*.92,l*.95),(r*.88,l*.6)];o=put(name,lathe(pf,44,c,R),Mh,g,bevel=.002);tip=c+R[:,2]*l;heatup(o,[tip],r*1.15,.92);put(name+'g',join([ring(c+R[:,2]*l*k,r*q,.0062,R[:,2],44,8)[0] for k,q in((.30,1.02),(.55,.99))]+[rv([(c+R@A([r*.985*cos(a),r*.985*sin(a),l*.42]),R@A([cos(a),sin(a),0])) for a in np.arange(12)*pi/6],.0062)]),Mk,g)
    if sm:
        q=np.random.RandomState(seed);X=spline([tip-R[:,2]*r*.6,tip+R[:,2]*sm*.30+[.012,0,0],tip+R[:,2]*sm*.62+[.035,.01,.0],tip+R[:,2]*sm*.92+[.070 if c[0]<.1 else .035,.02,-.01]],20);vf=plume(X,np.linspace(r*.62,r*1.75,20),seed=seed,h=.0085,puffs=22);o=put(name+'smoke',vf,Msm,g);V=vf[0];fatt(o,'heat',np.clip(1-np.linalg.norm(V-tip,axis=1)/(sm*.62),0,1)**1.3);faded(o,1.13,1.27)
    return tip
t1=stack('stack1',A([-.165,.205,.40]),A([-.16,.06,1.]),.48,.058,sm=.26,seed=5);t2=stack('stack2',A([.180,.200,.38]),A([.20,.06,1.]),.56,.066,sm=.24,seed=8);t3=stack('stack3',A([.015,.235,.45]),A([.02,.05,1.]),.36,.046,sm=0);o=hc+[0,.012,.30]
X=spline([o,o+[.010,.0,.07],o+[.045,.01,.14],o+[.100,.02,.19]],16);vf=plume(X,np.linspace(.026,.062,16),seed=12,h=.0075,puffs=18);q=put('headsmoke',vf,Msm,'head');fatt(q,'heat',np.clip(1-np.linalg.norm(vf[0]-o,axis=1)/.14,0,1)**1.3);faded(q,1.13,1.27)
for t in(t1,t2):lamp(t+[0,-.02,.03],.7,(1,.40,.10))
# ---- shoulders, arms like pistons
for q,sg in(('R',-1),('L',1)):
    a_,e_,w_=[x+OF[q] for x in P.arm(q)];u=unit(e_-a_);f=unit(w_-e_);l=np.linalg.norm(e_-a_);l2=np.linalg.norm(w_-e_);R=frame(unit(A([sg*.80,-.16,.60])),(0,-1,0));sc=a_+A([sg*.010,0,.012]);put('dome'+q,lathe([(.0,.112),(.050,.104),(.092,.078),(.122,.036),(.134,-.010),(.140,-.016),(.140,-.036),(.128,-.042),(.110,-.036)][::-1],60,sc,R),Mi,bevel=.002);put('domeg'+q,join([rv([(sc+R@A([cos(a)*.1405,sin(a)*.1405,-.026]),R@A([cos(a),sin(a),0])) for a in np.arange(20)*pi/10],.0078),ring(sc+R@A([0,0,.076]),.096,.0060,R[:,2],48,8)[0]]),Mk)
    put('upper'+q,lathe([(.070,.14*l),(.072,.60*l),(.060,.64*l),(.060,.92*l)],36,a_,frame(u)),Mk,q,bevel=.002);put('joint'+q,join([tube(A([e_-unit(np.cross(u,f))*.074,e_+unit(np.cross(u,f))*.074]),.058,28)]),Mi,q,bevel=.004);put('jointg'+q,join([lathe([(0,.0),(.040,.0),(.042,.008),(.026,.014),(0,.016)],28,e_+unit(np.cross(u,f))*.074*s_,frame(unit(np.cross(u,f))*s_)) for s_ in(1,-1)]),Mc,q)
    put('fore'+q,lathe([(.060,.10*l2),(.086,.18*l2),(.096,.30*l2),(.094,.66*l2),(.082,.80*l2),(.092,.84*l2),(.092,.97*l2),(.070,1.0*l2)],44,e_,frame(f)),Mi,q,bevel=.002);put('foreg'+q,join([ring(e_+f*l2*k,r_,.0066,f,44,8)[0] for k,r_ in((.30,.097),(.66,.095))]+[rv([(e_+frame(f)@A([cos(a)*.0925,sin(a)*.0925,.905*l2]),frame(f)@A([cos(a),sin(a),0])) for a in np.arange(14)*2*pi/14],.0070)]),Mk,q)
    P.hands(Mk,which=q);moved('hand'+q,P.at('wrist.'+q),1.30,OF[q]);pp=[a_+A([0,.09,.02]),a_+A([-sg*.08,.17,.10]),A([sg*.10,.22,.42])];put('hose'+q,join([tube(spline(pp+[A([sg*.05,.20,.30])],24),.019,12)]),Mc);[None for _ in ()]
    n_=P.b.G['wrist.'+q][:3,:3]@P.b.palm(q)[1];K_=[]
    for i in range(2,6):
        for j in(1,2):
            a,e=[(P.at(f'finger{i}-{j}.{q}',t)-P.at('wrist.'+q))*1.30+P.at('wrist.'+q)+OF[q] for t in(0,1)];d=unit(e-a);out=unit(-n_-d*(-n_@d)) if j==1 else unit((P.b.G[f'finger{i}-{j}.{q}'][:3,:3]@P.b.palm(q)[1])*-1);K_.append(block((a+e)/2+out*.0155,(.0128,.0075,np.linalg.norm(e-a)*.42),np.stack([unit(np.cross(out,d)),out,d],1)))
    put('knuckles'+q,join(K_),Mi,q+'h',bevel=.0025)
for vf,m in gauge(A([.185,-.150,.440])+[.0,-.045,.0],unit(A([.45,-.85,.30])),.040,Mdl,Mc,Mk):put('gauge%d'%len(GRP),vf,m,bevel=0)
# pipes across his chest
for i,(Q_,r) in enumerate((([(-.215,.445),(-.235,.36),(-.222,.25),(-.236,.12),(-.20,.0)],.0155),([(-.180,.455),(-.196,.38),(-.190,.30)],.0105))):ln,_=along(bt,Q_,40,r+.006);put('pipe%d'%i,tube(ln,r,12),Mc);put('pipec%d'%i,join([tube(ln[j:j+4],r*1.35,12) for j in(2,16,34)]),Mk)
# ---- a leather apron below the door, burnt along its edge, on chains
def fall():
    F=Fall(solid=[loft([tuple(q) for q in S2],40)]);n,m=(60,34) if not FAST else (44,26);u=np.linspace(-1,1,n);t=np.linspace(0,1,m);U,T=np.meshgrid(u,t,indexing='ij');a=-pi/2+U*1.05;V=np.stack([.325*cos(a)*(1+.02*sin(U*14)*T),cy-.02+.285*sin(a)*(1+.10*T+.03*sin(U*14)*T),.010-.42*T*(1-.10*U*U)],-1);pin=np.zeros((n,m));pin[:,0]=1;F.drape('apron',V,False,pin,.7,4.);F.settle(36);return F.done()
D=fallen(fall);n,m,_=D['apron'].shape;put('apron',(D['apron'].reshape(-1,3),grid(n,m)),Ml,sub=1,thick=.008,off=0);put('apronriv',rv([(D['apron'][i,1]+[0,-.006,0],[0,-1,.0]) for i in range(2,n,5)],.0085),Mc)
# ---- the slice bar, where his fist really closes
w0=P.at('wrist.R');gp=(P.at('finger3-1.R')*.45+P.at('finger3-2.R')*.20+P.at('finger1-2.R')*.35-w0)*1.30+w0+OF['R'];SV=A([gp[0],gp[1],0.])
z=np.linspace(-.45,.70,36);put('pole',tube(np.stack([np.full(36,SV[0]),np.full(36,SV[1]),z],-1),.0195,14),wood('ash',(.040,.026,.018),(.115,.075,.045)),'Rh');Rs=rot([0,0,1],12);O2=[(-.018,.0),(-.030,.030),(-.085,.050),(-.108,.095),(-.100,.215),(-.082,.262),(-.060,.250),(-.040,.330),(0,.415),(.026,.345),(.052,.300),(.066,.318),(.096,.250),(.104,.110),(.085,.050),(.030,.030),(.018,.0)];Oe=np.concatenate([np.linspace(O2[i],O2[(i+1)%len(O2)],5,endpoint=False) for i in range(len(O2))]);B0=SV+[0,0,.660];n1=len(Oe);cn=A([0,.17]);In=(Oe-cn)*.80+cn;mk=lambda Q,y:B0+(np.stack([Q[:,0],np.full(len(Q),y),Q[:,1]],1))@Rs.T;Vb=np.concatenate([mk(Oe,0),mk(In,-.012),mk(In,.012)]);Fb=[(i,(i+1)%n1,n1+(i+1)%n1,n1+i) for i in range(n1)]+[(i,2*n1+i,2*n1+(i+1)%n1,(i+1)%n1) for i in range(n1)]+[tuple(range(n1,2*n1)),tuple(range(3*n1-1,2*n1-1,-1))];o=put('blade',(Vb,Fb),Mh,'Rh',smooth=False);fatt(o,'heat',np.concatenate([.80*ss(.10,.40,Oe[:,1]),.34*ss(.16,.42,In[:,1]),.34*ss(.16,.42,In[:,1])]))
rb=[(0,-.02),(0,.10),(0,.22),(0,.33)];put('rib',tube(A([B0+Rs@A([x,-.014,z]) for x,z in rb]),A([.012,.010,.007,.002]),10),Mk,'Rh');put('socket',join([lathe([(.0215,-.10),(.027,-.085),(.027,.010),(.034,.022),(.030,.040),(.012,.060)],24,B0),ring(B0-[0,0,.075],.0290,.0066,(0,0,1),28,8)[0],ring(B0-[0,0,.006],.0300,.0066,(0,0,1),28,8)[0]]),Mk,'Rh');put('hook',tube(spline([B0+Rs@A([.026,0,-.02]),B0+Rs@A([.075,0,-.015]),B0+Rs@A([.120,0,-.055]),B0+Rs@A([.118,0,-.120])],24),np.linspace(.0135,.0012,24),10),Mk,'Rh');lamp(SV+[0,-.13,1.0],.5,(1,.38,.10),'Rh')
# ---- the tongs, and what they hold
def hotsteel(): # steel that has just left the fire: bright inside, flakes of black scale on it
    M=K.Mat('hotsteel');n=M.noise(34,7,.62);f=M.step(M.noise(15,6,.65),.40,.56);h=M.math('MULTIPLY',M.attr('heat'),M.math('ADD',.45,M.math('MULTIPLY',n,.9)));t=M.math('MULTIPLY',h,M.lerp(f,.22,1.));return M.end((.025,.016,.013),.75,0,M.bump(M.math('ADD',n,f),.004),emit=M.mix(M.step(t,.25,.85),(1.,.055,.004),(1.,.50,.11)),es=M.math('MULTIPLY',M.math('POWER',t,1.7),7.5))
hL=(P.at('finger3-1.L')-P.at('wrist.L'))*1.30*.72+P.at('wrist.L')+OF['L']+[-.030,-.012,.0];ax=unit(A([-.20,-.55,.80]));sd=unit(np.cross(ax,[0,1,.3]));up=np.cross(sd,ax);L=[];pv=hL+ax*.135
for s_ in(1,-1):L.append(tube(spline([hL-ax*.135+sd*s_*.042,hL-ax*.02+sd*s_*.022,hL+ax*.09+sd*s_*.012,pv,pv+ax*.06-sd*s_*.036,pv+ax*.150-sd*s_*.050,pv+ax*.205-sd*s_*.030],40),np.linspace(.0125,.0085,40),10))
L.append(lathe([(0,-.018),(.019,-.016),(.019,.016),(0,.018)],20,pv,frame(up)));put('tongs',join(L),Mk,'Lh');IC=pv+ax*.205;RI=np.stack([sd,up,ax],1);Ib=join([block(IC+RI@A([0,0,z]),(.034,.028,.0104),RI) for z in np.linspace(-.052,.052,6)]);o=put('ingot',loft([(z,.030 if abs(z)<.058 else .024,.025 if abs(z)<.058 else .019,5) for z in np.linspace(-.064,.064,15)],28,IC,RI),hotsteel(),'Lh');fatt(o,'heat',np.tile(np.linspace(.62,.98,15),28));lamp(IC+[0,-.10,.02],2.4,(1,.42,.12),'Lh')
# ---- sparks
R_=np.random.RandomState(4);L=[]
for c0,cnt,sp in((DC+[0,-.05,.05],46,(.20,.10,.30)),(IC,22,(.07,.05,.12)),(t1,18,(.06,.05,.12)),(t2,18,(.06,.05,.12))):
    for i in range(cnt):p=A(c0)+R_.normal(0,1,3)*sp*[1,.7,.6]+[0,-.03,abs(R_.normal(0,.10))];d=unit(R_.normal(0,.5,3)+[0,0,1.]);l=R_.uniform(.004,.016);L.append(tube(A([p,p+d*l]),R_.uniform(.0009,.0022),5))
put('sparks',join(L),fire('spark',(1.,.45,.10),9),'body')
arm=lambda q:tuple(x+OF[q] for x in P.arm(q))
show(dict(neck=hc+[0,.04,-.10],hip=(-.14,.06),R=arm('R')+(.55,),L=arm('L')+(.5,)),at=(-.025,-.05,.590),half=.645,poses=dict(hit=dict(lean=7,nod=5,lift=20),ow=dict(lean=-7,nod=-9,roll=7,glow=.28)))
