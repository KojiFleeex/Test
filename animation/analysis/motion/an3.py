import numpy as np
from an2 import *
for v in ['v01','v02','v03','v04','v05','v06','v07']:
    A=load(v);L=A['luma'];W=A['white'];S=A['sat']
    med=np.convolve(L,np.ones(31)/31,'same')
    idx=np.where((L-med>18)|(W>0.25)|(S<0.5*np.convolve(S,np.ones(31)/31,'same')))[0]
    g=[];
    for i in idx:
        if g and i-g[-1][-1]<=2:g[-1].append(i)
        else:g.append([i])
    print(v,[(x[0],len(x),round(L[x].max()),round(W[x].max(),2),round(S[x].min())) for x in g])
