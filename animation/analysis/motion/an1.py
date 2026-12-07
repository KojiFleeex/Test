import json,numpy as np
for v in ['v01','v02','v03','v04','v05','v06','v07']:
    R=json.load(open(f'{v}_raw.json'))
    d=np.array([r.get('diff',0) for r in R]);hc=np.array([r.get('hc',1) for r in R])
    luma=np.array([r['luma'] for r in R]);wh=np.array([r['white'] for r in R])
    print(v,len(R),'diff pcts',np.percentile(d,[50,90,97,99]).round(1),'luma',luma.min().round(0),luma.max().round(0))
    idx=np.where((d>np.percentile(d,50)*0+25)|(hc<0.6))[0]
    print(' cand cuts',[ (int(i),round(float(d[i]),0),round(float(hc[i]),2)) for i in idx][:60])
