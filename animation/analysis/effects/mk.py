import subprocess,sys,glob,os
from PIL import Image,ImageDraw
src='/home/user/Test/animation/src_links/'
sp='/tmp/claude-0/s/737107970028/scratchpad/f/'
for v in range(1,8):
    f=f'{src}v0{v}.mp4'
    d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
    os.makedirs(sp+f'v{v}',exist_ok=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-vf','fps=2,scale=180:320',sp+f'v{v}/%04d.png'])
    fr=sorted(glob.glob(sp+f'v{v}/*.png'))
    per=40
    for s in range(0,len(fr),per):
        ch=fr[s:s+per]
        im=Image.new('RGB',(8*180,5*320))
        for i,p in enumerate(ch):
            t=Image.open(p); dr=ImageDraw.Draw(t); n=s+i
            dr.rectangle([0,0,44,12],fill=(0,0,0)); dr.text((2,1),f'{n*0.5:.1f}',fill=(255,255,0))
            im.paste(t,((i%8)*180,(i//8)*320))
        im.save(f'sheets/v{v}_{s//per}.jpg',quality=80)
    print(v,d,len(fr))
