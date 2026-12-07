import numpy as np,pickle
S=pickle.load(open('S.pkl','rb'));K=1.5
print('--transitions: run of hc<0.85 around each cut')
for v,d in S.items():
    A=d['A'];hc=A['hc'];out=[]
    seen=-9
    for c in d['c']:
        if c<seen:continue
        a=c;b=c
        while a>1 and hc[a-1]<0.85:a-=1
        while b<len(hc)-1 and hc[b+1]<0.85:b+=1
        seen=b+1;out.append((c,b-a+1))
    hard=[o for o in out if o[1]<=2];xf=[o for o in out if o[1]>=4]
    print(v,'hard',len(hard),'dissolve(>=4f)',[(o[0],o[1]) for o in xf],'mid',[o for o in out if 2<o[1]<4])
print('--shakes: runs of >=4 consecutive sign flips with amp>=1px(720)')
for v,d in S.items():
    tx=d['tx']*K;ty=d['ty']*K;res=[]
    for nm,x in(('x',tx),('y',ty)):
        xx=np.nan_to_num(x);i=1
        while i<len(xx)-1:
            j=i
            while j<len(xx)-1 and xx[j]*xx[j+1]<0 and abs(xx[j])>=1.0:j+=1
            if j-i>=4:res.append((i,nm,j-i+1,np.abs(xx[i:j+1]).round(1).tolist()));i=j+1
            else:i+=1
    print(v,len(res))
    for r in res[:6]:print('   ',r)
    pickle.dump(res,open(f'shake_{v}.pkl','wb'))
print('--roll')
for v,d in S.items():
    ro=np.nan_to_num(d['ro']);valid=d['valid']
    r=np.where(valid,ro,0)
    cum=np.cumsum(r)
    # roll moves: |rot/f|>0.1 runs
    big=np.abs(r)>0.12;runs=[];s=None
    for i,m in enumerate(big):
        if m and s is None:s=i
        if not m and s is not None:
            if i-s>=6:runs.append((s,i-s,float(r[s:i].sum())))
            s=None
    ang=np.array([abs(x[2]) for x in runs])
    print(v,'roll runs',len(runs),'per10s %.1f'%(len(runs)/(valid.sum()/300)),'med deg %.1f p75 %.1f max %.1f'%(np.median(ang),np.percentile(ang,75),ang.max()),'med len',np.median([x[1] for x in runs]),'rot/f p99 %.2f'%np.percentile(np.abs(r[valid]),99),'frames |rot|<.03:',(np.abs(r[valid])<0.03).mean().round(2))
