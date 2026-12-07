import cv2,numpy as np,json
H=854
man={'v01_04':('TAG',.24),'v01_09':('GOLDEN',.50),'v01_14':('GOLDEN',.28),'v01_18':('GOLDEN',.30),'v03_02':('BEWOELKT',.37),'v03_11':('GOLDEN',.40),'v03_13':('GOLDEN',.50),'v03_16':('GOLDEN',.40),'v03_19':('GOLDEN',.33),
'v04_01':('TAG',.31),'v04_06':('TAG',.33),'v04_18':('GOLDEN',.33),'v04_19':('GOLDEN',.36),'v05_02':('TAG',.21),'v05_06':('TAG',.21),'v01_12':('NACHT',.28),'v01_13':('NACHT',.20),'v01_08':('TAG',.14)}
hx=lambda c:'#%02x%02x%02x'%tuple(int(x) for x in c)
res={}
for f,(m,h) in man.items():
    im=cv2.cvtColor(cv2.imread(f'f/{f}.png'),cv2.COLOR_BGR2RGB)
    top=im[:int(.03*H)].reshape(-1,3).mean(0); hz=im[int((h-.05)*H):int((h-.01)*H)].reshape(-1,3).mean(0)
    ly=lambda c:float(c@[.2126,.7152,.0722]/255)
    res[f]=(m,hx(top),hx(hz),ly(hz)/ly(top))
    print(f,m,hx(top),hx(hz),round(ly(hz)/ly(top),2))
