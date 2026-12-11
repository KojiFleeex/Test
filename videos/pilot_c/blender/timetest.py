import sys, time; sys.path.insert(0,'.'); sys.argv=['x','S1']
import scenes
sc,(f0,f1)=scenes.S1(); sc.render.fps=24; sc.cycles.samples=12
t=time.time(); scenes.still('/tmp/claude-0/s/618280179542/scratchpad/full.png',60); print("FULL",time.time()-t)
