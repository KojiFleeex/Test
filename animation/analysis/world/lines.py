import numpy as np, cv2, json
from scipy.ndimage import uniform_filter1d, median_filter
R=[("deck_v05_08","v05",8,100,640,340,854),("cabinet_v05_16","v05",16,240,640,480,854),("kwall_v05_16","v05",16,250,0,480,160),
("greenbrick_v02_04","v02",4,0,0,300,300),("tiles_v02_07","v02",7,0,600,300,854),("castle_v01_09","v01",9,0,0,300,300),
("stonewall_v01_03","v01",3,0,0,240,250),("alley_v06_10","v06",10,0,0,300,300),("shelf_v06_06","v06",6,0,100,350,350),
("woodwall_v03_12","v03",12,0,230,300,420),("sandbag_v03_02","v03",2,0,480,100,640),("pier_v04_18","v04",18,0,500,200,600),
("nighthill_v01_14","v01",14,0,0,480,300),("glasstower_v02_13","v02",13,0,0,300,400),("elev_v07_11","v07",11,60,0,420,330),
("carpet_v06_03","v06",3,0,700,300,854),("ceiling_v02_02","v02",2,0,0,300,200)]
def scans(g,axis):
    if axis==1: g=g.T
    out=[]
    H,W=g.shape
    for y in range(2,H-2,3):
        p=g[y-1:y+2].mean(0)
        bg=median_filter(p,size=25,mode='nearest')
        d=bg-p
        i=0
        while i<W:
            if d[i]>0.12*255 and d[i]>0.25*bg[i] :
                j=i
                while j<W and d[j]>0.04*255: j+=1
                if j-i<=12:
                    k=range(max(0,i-2),min(W,j+2))
                    ew=sum((bg[q]-p[q]) for q in k)/max(bg[i]-12,20)
                    out.append((ew,p[i:j].min(),bg[i]))
                i=j+1
            else: i+=1
    return out
res={}
for n,v,f,x0,y0,x1,y1 in R:
    im=cv2.imread(f"f/{v}_{f:02d}.png");g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(float)[y0:y1,x0:x1]
    a=scans(g,0)+scans(g,1)
    if a:
        e=np.array([q[0] for q in a]);m=np.array([q[1] for q in a]);b=np.array([q[2] for q in a])
        res[n]=(len(a),np.median(e)*2.25,np.percentile(e,25)*2.25,np.percentile(e,75)*2.25,np.median(m),np.median(b))
        print(f"{n:20s} n={len(a):4d} EW@1080 med {res[n][1]:.2f} IQR {res[n][2]:.2f}-{res[n][3]:.2f}  core luma {res[n][4]:.0f}  bg {res[n][5]:.0f}")
    else: print(n,"no lines")
