import json,numpy as np
d=np.array(json.load(open('diff.json')))  # d[k] = diff between frame k+1... careful: d index = i-1 appended starting at frame1 -> d[0]=0 placeholder? 
