# from the four big renders to the game's own pictures: python tools/blender/sheets.py <rival>... | all      (reads $OUT/F_<figure>_<pose>.exr, writes www/gfx/r_*.webp, g_r_*.webp, big_*.webp for the arrival, and art/frames/rivals.json)
import sys,os,json;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);import cell
REPO=os.environ.get('REPO',os.path.join(HERE,'../..'));O=os.environ.get('OUT','/tmp/blender')
# rival: figure, half the picture's height in metres, where its middle is (share of the width), and how large it stands
WHO=dict(bramble=('bramble',.64,.469,.449),gulp=('bishop',.62,.470,.463),batter=('suture',.62,.47,.463),stoker=('stoker',.645,.47,.445),lady=('tempest',.62,.489,.463,dict(soft=.36)),key=('bulwark',.635,.455,.462),dust=('dust',.62,.46,.463,dict(soft=.32)),wright=('wheelwright',.64,.438,.478),hands=('hands',.62,.50,.463),cock=('watchspire',.725,.480,.422,dict(hot=.34)),line9=('juggernaut',.655,.432,.438),fumo=('oracle',.635,.428,.452,dict(soft=.42)),mould=('template',.635,.483,.452,dict(soft=.32)))
def do(r):
    f,h,gx,u,*m=WHO[r];m=m[0] if m else {}
    if not all(os.path.exists(f'{O}/F_{f}_{w}.exr') for w in('i0','i1','hit','ow')):print(r,'not rendered yet');return
    out=REPO+'/www/gfx';cell.large([cell.cell(f'{O}/F_{f}_{w}.exr',half=h,only=True,**m) for w in('i0','hit')],out,r);cell.sheets([cell.cell(f'{O}/F_{f}_{w}.exr',half=h,**m) for w in('i0','i1','hit','ow')],out,r);J=REPO+'/art/frames/rivals.json';D=json.load(open(J));D[r]=dict(gx=gx,gy=1,u=u,w=u,bl=1,t=min(cell.crown(f'{O}/F_{f}_{w}.exr') for w in('i0','i1')));json.dump(D,open(J,'w'),separators=(',',':'));print(r,[os.path.getsize(f'{out}/{k}{r}.webp')//1024 for k in('r_','g_r_','big_')],'KB')
if __name__=='__main__':[do(r) for r in(WHO if sys.argv[1:]==['all'] else sys.argv[1:])]
