import json,re
res={}
for n in range(1,8):
    v=f'v0{n}'
    W=json.load(open(f'../transcripts/{v}_words.json'))
    S=[];cur=[]
    for w in W:
        cur.append(w)
        if re.search(r'[.?!]["\']?$',w['w']):
            S.append(cur);cur=[]
    if cur:S.append(cur)
    res[v]=[(s[0]['s'],s[-1]['e'],len(s),' '.join(x['w'] for x in s)) for s in S]
    dur=W[-1]['e']-W[0]['s']
    print(f'== {v} words={len(W)} first={W[0]["s"]} last_end={W[-1]["e"]} wps={len(W)/dur:.2f} nsent={len(S)}')
    for i,(a,b,c,t) in enumerate(res[v]):print(f'{i:2d} {a:5.1f}-{b:5.1f} {c:2d}w {t[:90]}')
json.dump(res,open('sent.json','w'))
