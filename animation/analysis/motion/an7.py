import numpy as np,pickle
S=pickle.load(open('S.pkl','rb'));B=pickle.load(open('B.pkl','rb'))
print('== fast moves (peak>=45) with blur')
for b in sorted([b for b in B if b['h']>=45],key=lambda b:(b['v'],b['pk'])):
    d=S[b['v']];lap=d['A']['lap'];p=b['pk']
    base=np.median(lap[max(0,p-25):p+25]);m=lap[p-1:p+2].min()
    print(b['v'],p,round(b['h']),'att',b['att'],'rel',b['rel'],'dir',round(b['dir']),'z%',round(b['zsum'],1),'lapratio %.2f'%(m/base),'src',d['src'][p])
