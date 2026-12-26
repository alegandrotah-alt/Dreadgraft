# Turns words into distance pictures, so the sculptor can make letters out of clay.
# python3 tools/glyphs.py font.ttf out.bin "WORD"  ->  float32: width, height, then signed distances in pixels
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import distance_transform_edt as edt
font,out,text=sys.argv[1:4];H=200;pad=26
f=ImageFont.truetype(font,int(H*.80));b=f.getbbox(text);w=b[2]-b[0]+pad*2
im=Image.new('L',(w*3,H*3),0);F=ImageFont.truetype(font,int(H*.80)*3);bb=F.getbbox(text)
cap=F.getbbox('H');ImageDraw.Draw(im).text((pad*3-bb[0],H*1.5-(cap[1]+cap[3])/2),text,fill=255,font=F)
a=np.asarray(im)>127;d=(edt(~a)-edt(a))/3
d=d[1::3,1::3].astype('float32');np.concatenate([np.array([d.shape[1],d.shape[0]],'float32'),d.ravel()]).tofile(out)
