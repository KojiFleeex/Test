import json,sys
D=json.load(open(sys.argv[1]))
def runs(fr):
    out=[]
    for f in fr:
        if out and f-out[-1][1]<=2: out[-1][1]=f
        else: out.append([f,f])
    return out
bad=[r['f'] for r in D if any(g['inF'] and g['sz']>=0.10 and g['blur']>1.5 for g in r['figs']) and not any(g['inF'] and g['sz']>=0.10 and g['blur']<=0.6 for g in r['figs'])]
print('every big figure blurred:',len(bad), runs(bad))
ling=[r['f'] for r in D if r['bokeh']>1 and not any(g['inF'] and g['sz']>=0.06 for g in r['figs'])]
print('bokeh on, no figure:',len(ling), runs(ling))
big=[r['f'] for r in D if any(g['inF'] and g['sz']>=0.25 and g['blur']>1.5 for g in r['figs'])]
print('a dominant figure (>=25% frame) blurred:',len(big), runs(big))
