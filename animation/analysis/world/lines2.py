import numpy as np, cv2
from scipy.ndimage import median_filter
def dips(p,ink=12):
    W=len(p);bg=median_filter(p,size=21,mode='nearest');out=[]
    i=0
    while i<W-1:
        d=bg[i]-p[i]
        if d>0.3*bg[i] and d>25:
            # find local min extent: contiguous where (bg-p)>0.5*max
            j=i
            while j<W and bg[j]-p[j]>0.06*bg[j]: j+=1
            seg=slice(max(0,i-2),min(W,j+2))
            dm=(bg[seg]-p[seg]); mx=dm.max()
            fw=(dm>mx/2).sum()
            ew=dm.sum()/max(np.median(bg[seg])-ink,20)
            if (j-i)<=14: out.append((ew,fw,p[seg].min(),np.median(bg[seg])))
            i=j+1
        else:i+=1
    return out
# name,video,frame,x0,y0,x1,y1,axis(0=scan along x i.e. vertical lines; 1=along y)
R=[("deck gaps v05_08","v05",8,100,640,340,854,0),("cabinet v05_16","v05",16,240,640,480,854,0),
("green brick mortar v02_04 (horiz lines)","v02",4,0,0,200,300,1),("green brick mortar v02_04 (vert)","v02",4,0,0,300,300,0),
("castle masonry v01_09","v01",9,20,150,300,300,0),("stone wall v01_03","v01",3,0,0,150,250,0),
("alley wall v06_10","v06",10,20,0,300,300,0),("shelf lines v06_06","v06",6,0,300,350,350,0),("plank wall v03_12 (horiz)","v03",12,0,260,300,400,1),
("floor tiles v02_07 vert","v02",7,0,650,300,854,0),("night tower v01_14","v01",14,0,0,200,300,0),
("window mullions v02_13","v02",13,0,0,300,400,0),("sandbags v03_02","v03",2,0,490,100,640,0),("sandbags v03_08 etc","v03",4,0,520,480,700,1)]
for n,v,f,x0,y0,x1,y1,ax in R:
    g=cv2.cvtColor(cv2.imread(f"f/{v}_{f:02d}.png"),cv2.COLOR_BGR2GRAY).astype(float)[y0:y1,x0:x1]
    if ax==1:g=g.T
    a=[]
    for y in range(1,g.shape[0]-1,2): a+=dips(g[y-1:y+2].mean(0))
    if len(a)<5: print(n,"few",len(a));continue
    A=np.array(a)
    print(f"{n:42s} n={len(A):4d} EW480 {np.median(A[:,0]):.2f} (@1080 {np.median(A[:,0])*2.25:.2f}) FWHM@1080 {np.median(A[:,1])*2.25:.1f} core {np.median(A[:,2]):.0f} bg {np.median(A[:,3]):.0f} depth% {100*(1-np.median(A[:,2])/np.median(A[:,3])):.0f}")
