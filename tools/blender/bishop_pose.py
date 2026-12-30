# the Deep Bishop: his numbers and how he stands
import body,numpy as np
# ---- numbers first (metres; the hips are at 0, he looks towards -y)
STAFF=np.array([-.365,-.34,0.]);RING=.985;ORB=np.array([.345,-.40,.53])
# ---- the body: old, gaunt, long in the neck, bent
v=body.human(age=.9,weight='min',muscle='average',more={'cheek/|cheek-volume-decr':1,'cheek/|cheek-bones-incr':.8,'head/head-scale-vert-incr':.6,'neck/neck-scale-vert-incr':.8,'chin/chin-jaw-drop-incr':.4,'torso/torso-scale-horiz-incr':.6,'hands/|hand-fingers-length-incr':1.6,'hands/|hand-fingers-diameter-decr':.8,'@jawOpen':.18})
b=body.Body(v);b.turn('spine03',[1,0,0],9);b.turn('spine01',[1,0,0],9);b.turn('neck01',[1,0,0],9);b.turn('head',[1,0,0],-6);b.turn('head',[0,0,1],5)
for q in 'LR':b.turn('clavicle.'+q,[0,1,0],-6 if q=='L' else 6)
b.reach('R',STAFF+[-.036,.076,.50],[-.8,.45,-.7],hand=([.12,-.98,.10],[.97,.12,.0]));b.curl('R',[[66,84,50],[70,86,52],[72,86,54],[74,86,56]],thumb=(18,26,30))
b.reach('L',ORB+[.0,.10,-.085],[.8,.5,-.8],hand=([.10,-.95,.30],[-.12,.25,.95]));b.curl('L',[[14,22,16],[18,26,18],[22,30,20],[26,32,22]],thumb=(0,8,10),spread=9)
p=b.skin()
