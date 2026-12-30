# The Juggernaut: the war train of the Dead Line. an iron skull in front, a plough of blades for a jaw. it doesn't stop
from kit import *
HOT=(1.,.40,.08);Mi=metal('iron',(.120,.105,.100),rust=(.17,.052,.018),amt=.50,ro=(.34,.75),wear=.95,hi=(.50,.46,.44),d=.007,bump=.0045,scale=.8,heat=6.);Mb=metal('boiler',(.060,.052,.052),rust=(.13,.038,.014),amt=.52,ro=(.38,.78),wear=.7,hi=(.36,.33,.32),d=.006,bump=.004,scale=.8);Mk=metal('dark',(.040,.037,.040),rust=(.09,.028,.011),amt=.42,ro=(.42,.8),wear=.75,hi=(.36,.33,.32),d=.005,bump=.0035);Mst=metal('blade',(.17,.165,.170),rust=(.13,.040,.015),amt=.40,ro=(.24,.7),wear=1.,hi=(.62,.60,.58),d=.004,bump=.003);Mc=metal('copper',(.42,.17,.065),rust=(.035,.085,.070),amt=.42,ro=(.26,.66),wear=.45,hi=(.82,.46,.26),d=.004)
Mey=fire('lamp',(1.,.56,.18),13,eye=True);Mgl=blaze('maw',.215,.345,5.,scale=16);Msm=smoky('smoke',(.022,.018,.020),(.085,.072,.072),glow=(1.,.20,.03),e=3.2)
RZ=rot([0,0,1],3);C0=A([-.020,-.235,.460]);W=lambda p:np.asarray(p,float)@RZ.T+C0;G_='head'
def pt(name,vf,mat,**k):return put(name,(W(vf[0]),vf[1]),mat,G_,**k)
# ---- the skull
def skull(p):
    x=np.abs(p[...,0]);q=np.stack([x,p[...,1],p[...,2]],-1);d=ell(p,(0,.055,.075),(.222,.255,.205));d=smin(d,ell(q,(.090,-.160,.056),(.096,.060,.034),rot([0,1,0],-15)@rot([0,0,1],-20)),.040);d=smin(d,ell(q,(.128,-.128,-.082),(.070,.080,.034),rot([0,1,0],18)@rot([0,0,1],-30)),.035);d=smin(d,cap(q,(.172,-.075,.060),(.176,-.078,-.075),.030,.027),.035);d=smin(d,ell(p,(0,-.128,-.115),(.118,.095,.082)),.045);d=smin(d,cap(p,(0,-.215,.040),(0,-.232,-.045),.024,.017),.020)
    d=smax(d,-ell(q,(.086,-.205,-.010),(.060,.100,.044),rot([0,1,0],-15)),.012);d=smax(d,-ell(q,(.0175,-.238,-.088),(.0165,.050,.034),rot([0,1,0],14)),.008);d=smax(d,-ell(q,(.272,-.01,-.03),(.060,.10,.085)),.030)
    d=d-.0060*ss(.021,.014,x)*ss(-.02,.06,p[...,2]);ph=np.arctan2(p[...,1]-.055,p[...,2]-.05);d=d+.0050*np.exp(-((np.abs(p[...,1]-.02)-.0)/.0045)**2)*ss(.05,.10,p[...,2]);d=d+.0045*np.exp(-((x-.118-.03*(p[...,2]-.1))/.0042)**2)*ss(.085,.120,p[...,2]);return d+noise3(p,4.,3,3)*.0035
V,F=sculpt(skull,(-.27,-.29,-.27),(.27,.33,.30),.0062);o=pt('skull',(V,F),Mi);x=np.abs(V[:,0]);sock=np.exp(-(np.linalg.norm((np.stack([x,V[:,1],V[:,2]],1)-A([.088,-.140,-.010]))/A([.060,.075,.050]),axis=1))**2)+.12*np.exp(-(np.linalg.norm((np.stack([x,V[:,1],V[:,2]],1)-A([.018,-.190,-.088]))/A([.022,.040,.036]),axis=1))**2);fatt(o,'heat',np.clip(sock*1.05,0,1)*.80)
tr=Tree(V,F);Rv=[]
def on(x,z,o=.001,d=(0,1,0),fr=None):p,n=tr.ray(A([x,-.8,z]) if fr is None else fr,d);return (None,None) if p is None else (p+n*o,n)
for sg in(1,-1):
    for z in np.linspace(.09,.245,8):p,n=on(sg*(.140+.03*(z-.1)),z);Rv+= [(p,n)] if p is not None else []
    for t in np.linspace(0,1,8):p,n=on(sg*(.040+.150*t),.076+.030*sin(t*pi)-.030*t);Rv+=[(p,n)] if p is not None else []
    for t in np.linspace(0,1,5):p,n=on(sg*(.105+.095*t),-.078-.012*t);Rv+=[(p,n)] if p is not None else []
for a in np.linspace(-1.1,1.1,15):p,n=tr.ray(A([sin(a)*.8,.045,.07+cos(a)*.8]),A([-sin(a),0,-cos(a)]));Rv+=[(p+n*.001,n)] if p is not None else []
pt('rivets',rivets(Rv,.0088,10,4),Mk)
# lamps, deep in there
L=[];G=[]
for sg in(1,-1):
    e=A([sg*.086,-.108,-.010]);R=frame(unit(A([-sg*.05,-1.,-.04])));pt('lens%d'%sg,lathe([(0,.012),(.014,.010),(.0255,.002)][::-1],32,e,R),Mey);G.append(lathe([(.0265,-.02),(.0265,.004),(.031,.012),(.037,.010),(.040,-.004),(.040,-.03)],36,e,R));p=W(e+A([0,-.10,0]));lamp(p,.75,(1,.52,.18),G_)
pt('lamps',join(G),Mc);T=[];Tg=[]
for i in range(9): # teeth: steel, worn to points
    a=(i-4)/4;x=.112*sin(a*1.12)/sin(1.12);y=-.128-.093*cos(a*1.15);z=-.172+.018*a*a;l=.052*(1-.28*abs(a))*(1.25 if abs(i-4)==2 else 1);w=.0128*(1-.12*abs(a));R=rot([0,0,1],math.degrees(a*1.05));T.append(turn((A([[-w,-.008,.022],[w,-.008,.022],[w,.010,.022],[-w,.010,.022],[-w,-.010,-.006],[w,-.010,-.006],[w,.008,-.006],[-w,.008,-.006],[-w*.30,-.002,-l],[w*.30,-.002,-l],[w*.30,.003,-l],[-w*.30,.003,-l]]),[(3,2,1,0),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,9,8),(5,6,10,9),(6,7,11,10),(7,4,8,11),(8,9,10,11)]),R,A([x,y,z])))
pt('teeth',join(T),Mst,bevel=.002,smooth=False);gl=A([[.100*sin(a*1.12)/sin(1.12),-.118-.080*cos(a*1.15),-.200+.018*a*a] for a in np.linspace(-1,1,24)]);pt('maw',tube(gl,.020,10),Mgl);lamp(W(A([0,-.26,-.235])),1.1,(1,.35,.08),G_)
# ---- horns of steel, bolted on
for sg in(1,-1):
    b=A([sg*.205,-.02,.110]);d=unit(A([sg*1.,-.22,.10]));X=spline([b-d*.03,b+d*.07,b+d*.155+[0,-.03,.045],b+A([sg*.215,-.105,.155]),b+A([sg*.225,-.170,.285])],30);t=np.linspace(0,1,30);pt('horn%d'%sg,tube(X,.044*(1-t**1.6)+.0015,18),Mst);pt('hornr%d'%sg,join([ring(X[int(k)],.0465*(1-(k/29)**1.6)+.003,.0068,X[int(k)+1]-X[int(k)],32,8)[0] for k in(3,6,12)]+[lathe([(.066,-.012),(.070,.0),(.064,.014),(.046,.018)],32,X[1],frame(d))]),Mk)
# ---- the boiler behind it, with its bands
Ry=rot([1,0,0],-90);BR=.262;bc=A([0,.20,.040]);pf=[(.20,-.10),(BR*.96,-.08),(BR,-.05)]+[(BR,z) for z in np.linspace(0,.95,10)];pt('boiler',lathe(pf,72,bc,Ry),Mb,bevel=.002);L=[];Rv=[]
for y in(-.045,.135,.330,.560,.800):
    c=bc+[0,y,0];L.append(lathe([(BR+.001,-.026),(BR+.012,-.024),(BR+.012,.024),(BR+.001,.026)],72,c,Ry));Rv+=[(c+A([cos(a),0,sin(a)])*(BR+.012),A([cos(a),0,sin(a)])) for a in np.arange(26)*2*pi/26]
pt('bands',join(L),Mk,bevel=.002);pt('bandriv',rivets(Rv,.0085,10,4),Mb)
for i,(a,r) in enumerate(((.62,.018),(.45,.013),(2.52,.018),(2.70,.013))):d=A([cos(a),0,sin(a)]);pt('pipe%d'%i,tube(A([bc+d*(BR+.030)+[0,y,0] for y in np.linspace(-.10,.92,14)]),r,12),Mc)
# ---- the stack, a dome, a whistle
def stack(c,l,r,name,sm=0.,seed=3):
    pf=[(r*1.35,-.04),(r*1.35,.012),(r,.025),(r*.92,l*.60),(r*1.35,l*.80),(r*1.62,l*.92),(r*1.62,l),(r*1.40,l*1.015),(r*1.1,l*.93),(r*.8,l*.6)];o=pt(name,lathe(pf,52,c),Mi,bevel=.002);a=np.linspace(0,1,52*10);V=lathe(pf,52,c)[0];fatt(o,'heat',np.clip(np.exp(-((V[:,2]-c[2]-l)/(l*.20))**2),0,1)*.80);pt(name+'r',join([ring(c+[0,0,l*k],r*q,.0070,(0,0,1),52,8)[0] for k,q in((.12,1.03),(.60,.96))]+[rivets([(c+A([cos(a)*r*1.62,sin(a)*r*1.62,l*.96]),A([cos(a),sin(a),0])) for a in np.arange(16)*pi/8],.0068,8,3)]),Mk)
    if sm:
        t=c+[0,0,l];X=spline([t-[0,0,.03],t+[.010,.03,.07],t+[.045,.08,.145],t+[.110,.17,.205]],20);vf=plume(X,np.linspace(r*.60,r*2.4,20),seed=seed,h=.0095,puffs=26);o=pt(name+'smoke',vf,Msm);fatt(o,'heat',np.clip(1-np.linalg.norm(vf[0]-t,axis=1)/.17,0,1)**1.2);faded(o,1.12,1.275);lamp(W(t+[0,-.05,.05]),.9,(1,.38,.10),G_)
stack(bc+A([0,.045,BR-.010]),.235,.058,'stack',1,7);pt('dome',lathe([(.075,-.04),(.075,.02),(.068,.055),(.045,.085),(0,.095)],44,bc+[0,.36,BR]),Mc);pt('whistle',lathe([(.012,0),(.012,.06),(.020,.065),(.020,.12),(.010,.135),(0,.137)],20,bc+[.075,.20,BR-.02]),Mc)
# ---- spikes on armour, along both sides
L=[];S1=[]
for sg in(1,-1):
    for i in range(3):y=.02+.20*i;c=bc+A([sg*(BR+.050),y,-.050]);R=rot([0,1,0],sg*10);L.append(turn(slab([(-.088,-.150),(.088,-.135),(.088,.120),(.05,.150),(-.088,.135)],.022,(0,0,0),(0,1,0),(0,0,1)),R,c));S1.append(cone(c+[sg*.010,0,.02],A([sg*1.,-.35,.15]),.026,.120,n=12));S1.append(cone(c+[sg*.010,.03,-.09],A([sg*1.,-.35,-.05]),.018,.075,n=10))
pt('sides',join(L),Mi,bevel=.004,smooth=False);[fatt(bpy.data.objects[k],'heat',0.) for k in('sides',)];pt('spikes',join(S1),Mst)
# ---- wheels and the rod between them
L=[];Lr=[]
for sg in(1,-1):
    for i,y in enumerate((.06,.42)):
        c=bc+A([sg*(BR+.085),y,-.330]);Rw=frame([sg*1.,0,0]);L.append(lathe([(.128,-.024),(.170,-.026),(.182,-.020),(.182,-.012),(.168,-.006),(.168,.018),(.150,.022),(.132,.016)],52,c,Rw));L.append(lathe([(0,-.02),(.038,-.02),(.038,.030),(.022,.040),(0,.040)],28,c,Rw))
        for k in range(8):a=k*pi/4+.3*i;d=Rw@A([cos(a),sin(a),0]);L.append(tube(A([c+d*.030,c+d*.140]),A([.0150,.0115]),8))
        Lr.append(c+Rw@A([.075*cos(1.0),.075*sin(1.0),.045]))
pt('wheels',join(L),Mk,bevel=.0015);pt('rods',join([strap(np.linspace(Lr[k],Lr[k+1],6),.036,.018,False) for k in(0,2)]+[lathe([(0,0),(.028,0),(.028,.022),(0,.026)],20,p,frame([1 if i>1 else -1,0,0]) if False else frame([p[0],0,0])) for i,p in enumerate(Lr)]),Mst,bevel=.002)
# ---- the jaw: a plough of blades
L=[];E=[]
tip=A([0,-.300,-.420])
for i in range(-6,7):
    a=i/6;top=A([.300*np.sign(a)*abs(a)**.92,-.140+.135*abs(a)**1.4,-.262+.020*abs(a)]);bot=A([.470*np.sign(a)*abs(a)**.95,-.390+.330*abs(a)**1.25,-.545]);mid=(top+bot)/2+A([0,-.052*(1-abs(a)*.4),-.030]);X=spline([top,mid,bot],16);T_=np.gradient(X,axis=0);n=unit(A([a*1.1,-1.,.25]));sd=unit(np.cross(T_[8],n));w=np.linspace(.0235,.0300,16)*(1-.12*(abs(i)%2));V=[]
    for j in range(16):V+=[X[j]-sd*w[j]+n*.000,X[j]+n*.020,X[j]+sd*w[j],X[j]-n*.010]
    F=[(j*4+k,j*4+(k+1)%4,(j+1)*4+(k+1)%4,(j+1)*4+k) for j in range(15) for k in range(4)]+[(3,2,1,0),(60,61,62,63)];L.append((A(V),F));E.append(cone(X[-1]-[0,0,.004],unit(T_[-1]+A([0,-.03,0])*0),.024,.070,n=4))
pt('plough',join(L),Mst,bevel=.0018,smooth=False);pt('points',join(E),Mst,smooth=False)
bar=lambda k0,o:A([(lambda a:A([(.300+.17*k0)*np.sign(a)*abs(a)**.93,(-.140-.25*k0)+(.135+.195*k0)*abs(a)**1.32-.052*(1-abs(a)*.4)*4*k0*(1-k0)-o,-.262-.283*k0-.12*k0*(1-k0)]))(a) for a in np.linspace(-1.02,1.02,60)])
pt('ploughbars',join([strap(g1(bar(.10,.018),1.5,axis=0,mode='nearest'),.046,.020,False),strap(g1(bar(.70,.022),1.5,axis=0,mode='nearest'),.030,.018,False)]),Mk,bevel=.003);Q=bar(.10,.032);pt('ploughriv',rivets([(p,unit(A([p[0]*2.2,-1,0]))) for p in Q[2::5]],.0088,10,4),Mc)
# ---- chains with hooks between horn and plough, steam from the cylinders
L=[]
for sg in(1,-1):a,b=A([sg*.300,-.085,.115]),A([sg*.300,-.110,-.240]);t=np.linspace(0,1,40);X=A([a*(1-u)+b*u+A([sg*.075,-.030,0])*sin(pi*u) for u in t]);L.append(chain(X,.0135,.0042))
pt('chains',join(L),Mst)
q_=np.random.RandomState(5);L=[]
for i in range(60):
    c=[A([0,-.30,-.30]),A([.02,.28,.62])][i%2];p=c+q_.normal(0,1,3)*[.20,.05,.13];d=unit(q_.normal(0,.6,3)+[0,-.2,1.]);L.append(tube(A([p,p+d*q_.uniform(.005,.018)]),q_.uniform(.0010,.0024),5))
pt('sparks',join(L),fire('spark',(1.,.45,.10),9))
show(dict(neck=(0,.1,-.40),hip=(-.6,-.4)),at=(-.030,-.05,.560),half=.655,poses=dict(i1=dict(up=.006,puff=0,nod=.5),hit=dict(lean=0,twist=-1,nod=7,roll=0),ow=dict(lean=0,twist=2,nod=-6,roll=6,glow=.25)))
