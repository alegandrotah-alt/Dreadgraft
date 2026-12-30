# the forge's stage, in Blender: same camera, same lamps, same film, so a figure from here can stand beside one from there
import bpy,numpy as np,math,os,OpenEXR
YAW,PITCH=20,7
def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.use_adaptive_sampling=True;c.adaptive_threshold=.02;c.max_bounces=6;c.diffuse_bounces=3;c.glossy_bounces=3;c.transmission_bounces=4;c.transparent_max_bounces=40;c.caustics_reflective=c.caustics_refractive=False;c.use_denoising=True;s.render.film_transparent=True;s.view_settings.view_transform='Raw' if 'Raw' in [v.identifier for v in s.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard';return s
def axes(yaw=YAW,pitch=PITCH):
    y,p=math.radians(yaw),math.radians(pitch);f=np.array([-math.sin(y)*math.cos(p),math.cos(y)*math.cos(p),-math.sin(p)]);r=np.array([math.cos(y),math.sin(y),0.]);u=np.cross(r,f);return r,u,f
def matrix(r,u,b,p):
    from mathutils import Matrix
    return Matrix([[r[0],u[0],b[0],p[0]],[r[1],u[1],b[1],p[1]],[r[2],u[2],b[2],p[2]],[0,0,0,1]])
def camera(s,at,half,yaw=YAW,pitch=PITCH):
    r,u,f=axes(yaw,pitch);D=half/.1875;c=bpy.data.cameras.new('cam');o=bpy.data.objects.new('cam',c);s.collection.objects.link(o);c.sensor_width=36;c.lens=36/(2*.1875);c.clip_start=.01;c.clip_end=100;o.matrix_world=matrix(r,u,-f,np.array(at)-f*D);s.camera=o;return D
def lamp(s,name,d,col,E,dist,sx,sy,at,yaw=YAW,shape='RECTANGLE'):
    # d as the forge writes it: right, up, towards the one who looks. E: what arrives there, in the forge's measure
    r,u,f=axes(yaw,0);w=np.array(d,float);w/=np.linalg.norm(w);w=w[0]*r+w[1]*np.array([0,0,1.])-w[2]*f;L=bpy.data.lights.new(name,'AREA');L.shape=shape;L.size=sx;L.size_y=sy;L.color=[c/max(col) for c in col];A=sx*sy*(math.pi/4 if shape=='ELLIPSE' else 1);L.energy=E*max(col)*math.pi*math.pi*dist*dist
    o=bpy.data.objects.new(name,L);s.collection.objects.link(o);z=w;x=np.cross([0,0,1.],z);x/=np.linalg.norm(x);y=np.cross(z,x);o.matrix_world=matrix(x,y,z,np.array(at)+w*dist);return o
def lights(s,at,k=1):
    lamp(s,'key',[-.62,.88,.42],[2.5,2.4,2.45],1.0*k,5,3.2,2.4,at);lamp(s,'red',[.92,.32,-.55],[2.3,.62,.36],1.15*k,5,.9,4,at);lamp(s,'blue',[-.86,.18,-.62],[.42,.95,2.4],1.15*k,5,.9,4,at);lamp(s,'sun',[0,.42,-1],[1.15,1.0,.92],1.5*k,6,2.6,2.6,at,shape='ELLIPSE')
    w=bpy.data.worlds.new('w');s.world=w
    if not w.node_tree:w.use_nodes=True
    n=w.node_tree;n.nodes.clear();N=n.nodes.new;L=n.links.new;g=N('ShaderNodeNewGeometry');x=N('ShaderNodeSeparateXYZ');L(g.outputs['Incoming'],x.inputs[0]);m=N('ShaderNodeMapRange');m.inputs['From Min'].default_value=1;m.inputs['From Max'].default_value=-1;L(x.outputs['Z'],m.inputs['Value']);c=N('ShaderNodeValToRGB');e=c.color_ramp.elements;e[0].position=0;e[0].color=(.05,.035,.05,1);e[1].position=1;e[1].color=(.10,.11,.16,1)
    for p,q in((.47,(.07,.06,.09,1)),(.53,(.24,.22,.32,1)),(.64,(.12,.12,.18,1))):z=e.new(p);z.color=q
    L(m.outputs[0],c.inputs[0]);b=N('ShaderNodeBackground');L(c.outputs[0],b.inputs[0]);o=N('ShaderNodeOutputWorld');L(b.outputs[0],o.inputs[0])
def shoot(s,path,n,spp=64,passes=False):
    r=s.render;r.resolution_x=r.resolution_y=n;r.resolution_percentage=100;s.cycles.samples=spp;v=s.view_layers[0]
    if passes:
        v.use_pass_normal=v.use_pass_z=v.use_pass_emit=True
        for a in('rough','thru'):
            if a not in [q.name for q in v.aovs]:q=v.aovs.add();q.name=a;q.type='VALUE'
    i=r.image_settings
    if hasattr(i,'media_type'):i.media_type='MULTI_LAYER_IMAGE'
    i.file_format='OPEN_EXR_MULTILAYER';i.color_depth='16';r.filepath=path;bpy.ops.render.render(write_still=True);return path if os.path.exists(path) else path+'.exr'
def layers(p):
    with OpenEXR.File(p,separate_channels=True) as f:return {k:np.array(c.pixels,np.float32) for q in f.parts for k,c in q.channels.items()}
def pick(L,name):
    k=[q for q in L if name in q];return {q.split('.')[-1]:L[q] for q in k}
def film(c,exp=.86,sat=1.16):
    ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));m=c.max(-1,keepdims=True);k=ss(1.2,7,m)*.55;lu=(c*[.3,.59,.11]).sum(-1,keepdims=True);v=np.maximum(lu+(c-lu)*sat,0)*(1-k)+m*k;v=v*exp;v=np.clip(v*(2.51*v+.03)/(v*(2.43*v+.59)+.14),0,1);a=np.sqrt(v);b=np.sqrt(a);d=np.sqrt(b);return np.clip(.585122381*a+.783140355*b-.368262736*d,0,1)
def look(p,out,bg=(26,28,36)):
    from PIL import Image
    L=layers(p);q=pick(L,'Combined');c=np.stack([q['R'],q['G'],q['B']],-1);a=np.clip(q['A'],0,1)[...,None];r=film(c/np.maximum(a,1e-4)*(a>0));r=r*a+np.array(bg)/255*(1-a);Image.fromarray((r*255+.5).astype('uint8')).save(out)
def mesh(s,name,v,f,mat=None,smooth=True,sub=0):
    m=bpy.data.meshes.new(name);m.from_pydata([tuple(x) for x in v],[],[tuple(x) for x in f]);m.update();o=bpy.data.objects.new(name,m);s.collection.objects.link(o)
    if smooth:m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    if mat:m.materials.append(mat)
    if sub:q=o.modifiers.new('sub','SUBSURF');q.levels=q.render_levels=sub
    return o
