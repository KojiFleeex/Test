import subprocess,sys,os,glob,shutil
from PIL import Image,ImageDraw
# usage: strip.py name video t0 step_frames n cols [crop x y w h]
name,v,t0,step,n,cols=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),int(sys.argv[6])
crop=None
if len(sys.argv)>7: crop=tuple(map(int,sys.argv[7:11]))
tmp='/tmp/claude-0/s/737107970028/scratchpad/s_'+name; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
f=f'/home/user/Test/animation/src_links/v0{v}.mp4'
subprocess.run(['ffmpeg','-v','error','-ss',str(t0),'-i',f,'-frames:v',str(n*step),f'{tmp}/%04d.png'])
fr=sorted(glob.glob(tmp+'/*.png'))[::step]
im0=Image.open(fr[0]); W,H=im0.size
if crop: W,H=crop[2],crop[3]
sc=min(1.0,240/W); tw,th=int(W*sc),int(H*sc)
rows=(len(fr)+cols-1)//cols
M=Image.new('RGB',(cols*tw,rows*th))
for i,p in enumerate(fr):
    t=Image.open(p).convert('RGB')
    if crop: t=t.crop((crop[0],crop[1],crop[0]+crop[2],crop[1]+crop[3]))
    t=t.resize((tw,th)); d=ImageDraw.Draw(t); d.rectangle([0,0,50,11],fill=(0,0,0)); d.text((2,0),f'f{i*step}',fill=(255,255,0))
    M.paste(t,((i%cols)*tw,(i//cols)*th))
M.save(f'{name}.jpg',quality=85)
