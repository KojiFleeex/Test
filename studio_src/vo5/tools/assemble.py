# process raw clone lines -> fin, then assemble vo_full.wav + vo_lines.json + words.json
import json,subprocess,sys,numpy as np,soundfile as sf,os,re
V='/tmp/claude-0/s/782454053287/scratchpad/vo5'; os.chdir(V)
L=json.load(open('lines.json'))
def proc(src,dst,spk):
    d,sr=sf.read(src,dtype='float32');
    if d.ndim>1: d=d.mean(1)
    fr=int(sr*.02); n=len(d)//fr; e=np.array([np.sqrt((d[k*fr:(k+1)*fr]**2).mean()) for k in range(n)])
    thr=max(e.max()*0.04,1e-3); v=e>thr
    idx=np.where(v)[0]; a,b=idx[0],idx[-1]+1
    out=[]; k=a; maxp=int(.28/.02)
    while k<b:
        if v[k]: out.append(d[k*fr:(k+1)*fr]); k+=1
        else:
            j=k
            while j<b and not v[j]: j+=1
            L_=j-k; keep=L_ if L_*0.02<=0.4 else maxp
            out.append(d[k*fr:(k+keep)*fr]); k=j
    y=np.concatenate(out); pad=np.zeros(int(sr*.03),dtype='float32'); y=np.concatenate([pad,y,pad])
    sf.write('/tmp/claude-0/s/782454053287/scratchpad/vo5/tools/tmp.wav',y,sr)
    t='1.10' if spk=='NARRATOR' else '1.04'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','tools/tmp.wav','-af',PIT.get(CUR[0],'')+f'atempo={t},loudnorm=I=-18:TP=-2','-ar','48000','-ac','1',dst],check=True)
def _p(f): return f'asetrate=24000*{f},aresample=24000,atempo={round(1/f,3)},'
PIT0={i:_p(f) for f,ii in [(0.9,[23,24,27]),(0.86,[31,36]),(0.82,[41]),(0.79,[51,53]),(0.76,[57,64])] for i in ii}
PIT=dict(PIT0); PIT[48]='asetrate=24000*1.3,aresample=24000,atempo=0.77,lowpass=f=2500,'
CUR=[0]
GAPS={3:0.8,4:0.7,6:0.4,9:0.4,10:0.6,11:1.8,15:0.6,17:0.4,19:1.3,20:1.0,21:1.2,22:1.0,23:0.6,24:1.2,25:0.7,27:0.9,28:1.6,29:0.8,32:2.4,33:1.6,34:2.4,35:0.9,36:1.5,37:1.3,38:0.4,39:0.8,40:1.0,41:0.7,42:1.1,43:0.9,44:1.2,45:2.1,46:2.4,47:0.4,48:2.4,50:1.0,51:1.9,52:2.2,53:0.4,54:1.4,55:0.4,56:1.2,57:0.4,58:0.4,59:1.1,60:0.4,61:1.5,62:0.7,63:0.6,64:0.4}
for i in [int(a) for a in sys.argv[1:]]:
    CUR[0]=i; l=L[i-1]; proc(f'raw/{i:02d}.wav',f'fin/{i:02d}.wav',l['spk'])
# assemble
SR=48000; t=0.6; full=[np.zeros(int(SR*.6),dtype='float32')]; lines=[]; words=[]
for l in L:
    i=l['i']; d,sr=sf.read(f'fin/{i:02d}.wav',dtype='float32'); assert sr==SR
    if d.ndim>1: d=d.mean(1)
    s=t; dur=len(d)/SR; lines.append(dict(i=i,spk=l['spk'],text=l['text'],start=round(s,3),end=round(s+dur,3),placeholder=False))
    fr=int(SR*.02); n=len(d)//fr; e=np.array([np.sqrt((d[k*fr:(k+1)*fr]**2).mean()) for k in range(n)]); vf=np.where(e>e.max()*.06)[0]
    ws=l['text'].split(); cw=np.array([len(re.sub(r'\W','',w))+1 for w in ws],float); cum=np.concatenate([[0],np.cumsum(cw)])/cw.sum()
    if len(vf)==0: vf=np.arange(n)
    for k,w in enumerate(ws):
        a=vf[min(len(vf)-1,int(cum[k]*len(vf)))]; b=vf[min(len(vf)-1,max(0,int(cum[k+1]*len(vf))-1))]+1
        words.append(dict(w=w,s=round(s+a*.02,3),e=round(s+b*.02,3),line=i))
    full.append(d); t+=dur
    gap=GAPS.get(i,0.35); full.append(np.zeros(int(SR*gap),dtype='float32')); t+=gap
full.append(np.zeros(int(SR*0.8),dtype='float32'))
y=np.concatenate(full); sf.write('vo_full.wav',y,SR)
json.dump(dict(total=round(len(y)/SR,3),lines=lines),open('vo_lines.json','w'),indent=1); json.dump(words,open('words.json','w'))
print('total',round(len(y)/SR,2),'words',len(words))
