import numpy as np
from scipy.ndimage import median_filter
from an2 import *
for v in ['v01','v02','v03','v04','v05','v06','v07']:
    A=load(v);L=A['luma'];S=A['sat']
    med=median_filter(L,size=41,mode='nearest')
    d=L-med
    idx=np.where(d>15)[0];g=[]
    for i in idx:
        if g and i-g[-1][-1]<=2:g[-1].append(i)
        else:g.append([i])
    print(v,[(int(x[0]),len(x),int(d[x].max()),int(L[x].max())) for x in g if len(x)<=14])
    idx=np.where(d<-15)[0];g=[]
    for i in idx:
        if g and i-g[-1][-1]<=2:g[-1].append(i)
        else:g.append([i])
    print('  dark',[(int(x[0]),len(x),int(d[x].min())) for x in g if len(x)<=14])
