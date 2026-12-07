import numpy as np,pickle
S=pickle.load(open('S.pkl','rb'))
for v,d in S.items():
    A=d['A'];L=A['luma'];hc=A['hc'];n=len(L)
    print(v,'first12 luma',L[:12].round(0).astype(int).tolist(),'last12',L[-12:].round(0).astype(int).tolist())
    for c in d['c']:
        sp=d['sp'];b=np.nanmean(sp[max(1,c-6):c-1]);a=np.nanmean(sp[c+2:c+7])
        print('  cut',c,'t=%.1fs'%(c/30),'hc',hc[c-2:c+3].round(2).tolist(),'diff',A['diff'][c-2:c+3].round(0).astype(int).tolist(),'sp before/after %.0f/%.0f'%(b,a),'L',L[c-3:c+4].round(0).astype(int).tolist())
