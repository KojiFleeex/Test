import cv2,numpy as np,json
H,W=854,480
sky=['v01_04','v01_08','v01_09','v01_14','v01_18','v01_19','v03_00','v03_01','v03_02','v03_03','v03_11','v03_13','v03_14','v03_16','v03_19','v04_01','v04_04','v04_06','v04_17','v04_18','v04_19','v05_02','v05_03','v05_05','v05_06','v05_00','v01_12','v01_13','v05_12','v05_16','v05_17','v05_18','v05_19','v06_01','v06_12']
out={}
tiles=[]
for f in sky:
    im=cv2.cvtColor(cv2.imread(f'f/{f}.png'),cv2.COLOR_BGR2RGB)
    s=cv2.GaussianBlur(im,(0,0),3).astype(np.float32)
    col=s[:int(.55*H)].mean(1)  # per row mean (all columns)
    Y=col@[.2126,.7152,.0722]/255
    g=np.abs(np.gradient(Y))
    g[:int(.04*H)]=0
    # horizon = row of max gradient in 8%-50%
    hr=int(np.argmax(g)); 
    top=im[:int(.03*H)].reshape(-1,3).mean(0); hz=im[max(hr-int(.04*H),0):max(hr-int(.01*H),1)].reshape(-1,3).mean(0)
    mid=im[int(hr*.5)-6:int(hr*.5)+6].reshape(-1,3).mean(0)
    hx=lambda c:'#%02x%02x%02x'%tuple(int(x) for x in c)
    ly=lambda c:float(c@[.2126,.7152,.0722]/255)
    out[f]=dict(top=hx(top),mid=hx(mid),horizon=hx(hz),hrow=hr/H,ratio=ly(hz)/max(ly(top),1e-3))
    t=cv2.resize(im,(150,267)).copy(); cv2.line(t,(0,int(hr/H*267)),(150,int(hr/H*267)),(255,0,255),1); cv2.putText(t,f[1:],(2,12),0,.4,(255,255,0),1); tiles.append(t)
rows=[np.hstack(tiles[i:i+10]+[np.zeros_like(tiles[0])]*(10-len(tiles[i:i+10]))) for i in range(0,len(tiles),10)]
cv2.imwrite('sky_check.jpg',cv2.cvtColor(np.vstack(rows),cv2.COLOR_RGB2BGR))
json.dump(out,open('sky.json','w'),indent=1)
for k,v in out.items(): print(k,v['top'],v['mid'],v['horizon'],round(v['hrow'],2),round(v['ratio'],2))
