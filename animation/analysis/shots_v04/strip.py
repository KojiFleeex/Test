import sys,subprocess,numpy as np,cv2
from PIL import Image,ImageDraw
a,b,s,out=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
c=cv2.VideoCapture('/home/user/Test/animation/src_links/v04.mp4')
ims=[]
for n in range(a,b+1,s):
    c.set(cv2.CAP_PROP_POS_FRAMES,n);r,f=c.read()
    f=cv2.resize(f,(150,267));im=Image.fromarray(f[:,:,::-1]);ImageDraw.Draw(im).text((3,3),str(n),fill=(255,255,0));ims.append(im)
cols=min(len(ims),10);rows=(len(ims)+cols-1)//cols
M=Image.new('RGB',(150*cols,267*rows))
for i,im in enumerate(ims):M.paste(im,((i%cols)*150,(i//cols)*267))
M.save(out)
