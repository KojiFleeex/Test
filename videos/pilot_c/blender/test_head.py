import sys, os, time; sys.path.insert(0, os.path.dirname(__file__)); from lib import *
sc=reset(); h=head(height=0.42, rot=(math.radians(-90),0,0))
cam((0.35,-0.25,0.55),(0,0.05,0.05),lens=50)
light('AREA',(0.6,-0.6,1.0),120,size=1.2)
t=time.time(); sc.render.resolution_percentage=50; still("/tmp/claude-0/s/618280179542/scratchpad/head_lying.png",1); print("T",time.time()-t)
