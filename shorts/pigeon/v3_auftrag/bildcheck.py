"""Python 3.9+, ffprobe. Erstellt Prüfseite und an die MP4 gebundenes Protokoll."""
import argparse, hashlib, json, pathlib, subprocess, html, sys
P=pathlib.Path
p=argparse.ArgumentParser()
p.add_argument('mp4',type=P)
p.add_argument('plan',type=P)
p.add_argument('--check',action='store_true')
a=p.parse_args()
def sha(path):
 h=hashlib.sha256()
 with path.open('rb') as f:
  for b in iter(lambda:f.read(1048576),b''): h.update(b)
 return h.hexdigest()
v=a.mp4.resolve()
info=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,color_range,color_space,color_transfer,color_primaries,r_frame_rate:format=duration','-of','json',str(v)]))
s=info['streams'][0]
missing=[k for k in ['color_range','color_space','color_transfer','color_primaries'] if s.get(k,'unknown') in ('unknown','unspecified')]
rows=json.loads(a.plan.read_text(encoding='utf-8-sig'))
if not rows or len(set(r[0] for r in rows))!=len(rows): sys.exit('Leerer Plan oder doppelte Shot-ID')
for key,start,end,goal in rows:
 if not 0<=start<end<=float(info['format']['duration'])+.01: sys.exit('Zeitfenster prüfen '+key)
base=v.parent/(v.stem+'_Bildcheck_'+sha(v)[:12]+'_'+sha(a.plan)[:8])
out=base.with_suffix('.json')
doc={'video':sha(v),'plan':sha(a.plan),'technik':info,'fehlende_farbangaben':missing,
 'pruefung':{k:{'ziel':g,'status':'offen','beobachtung':'','beleg':''} for k,g in [('Farbe','Referenzen, Quellframe und MP4 vergleichen. Farbangaben klären.'),('Cast','Modell-IDs und unterscheidbare Silhouetten belegen.'),('Bewegung','Ganzer Export 1x, stumm und mit Ton, alle Anschlüsse.')]+[(r[0],r[3]) for r in rows]},
 'tiefe_shots':[]}
if not out.exists(): out.write_text(json.dumps(doc,ensure_ascii=False,indent=2),encoding='utf8')
if a.check:
 saved=json.loads(out.read_text(encoding='utf8'))
 if any(saved.get(k)!=doc[k] for k in ('video','plan')):sys.exit('Falscher Export oder Plan')
 errors=[]
 for key in doc['pruefung']:
  x=saved.get('pruefung',{}).get(key,{})
  if x.get('status')!='geprüft' or any(not str(x.get(k,'')).strip() for k in ('beobachtung','beleg')):errors.append(key)
 low=saved.get('tiefe_shots',[])
 if len({r.get('id') for r in low if r.get('id') in {t[0] for t in rows} and all(str(r.get(k,'')).strip() for k in ('hoehe','fov','vordergrund','beleg'))})<4: errors.append('vier unterschiedliche tiefe Shots')
 if missing: errors.append('Farbangaben fehlen '+str(missing))
 print('Offen: '+', '.join(errors) if errors else 'Nachweise eingetragen. Inhalt und Wirkung manuell bewerten.')
 sys.exit(2 if errors else 0)
page="""<!doctype html><meta charset=utf-8><title>BLOKY · Sichtprüfung</title>
<style>body{background:#121c24;color:#eef6fa;font:16px system-ui;margin:3vw}main{display:flex;gap:3vw;flex-wrap:wrap}video{position:sticky;top:8px;align-self:start;width:180px;max-height:92vh}section{max-width:660px}button{cursor:pointer;background:#214052;color:white;border:1px solid #5b7788;border-radius:6px;padding:9px;margin:3px;text-align:left}button:hover{background:#367062}p{color:#ffd390}</style>
<h2>BLOKY · Sichtprüfung</h2><p>WARN</p><main><video muted controls playsinline src="SOURCE"></video><section>
<button onclick="loop=null;v.currentTime=0;v.play()">Gesamt</button>
<button onclick="v.style.width=v.offsetWidth==180?'min(50vw,500px)':'180px'">Größe</button>
<button onclick="v.playbackRate=1">1×</button><button onclick="v.playbackRate=.25">0,25×</button>
<div id="list"></div></section></main>
<script>let v=document.querySelector('video'),loop=null;
for(let [id,a,b,g] of ROWS){let btn=document.createElement('button');btn.textContent=id+' · '+a+'–'+b+' s · '+g;btn.onclick=()=>{loop=[a,b];v.currentTime=a;v.play()};document.querySelector('#list').append(btn,document.createElement('br'))}
function tick(){if(loop && (v.currentTime>=loop[1]||v.ended)){v.currentTime=loop[0];v.play()}requestAnimationFrame(tick)}tick()</script>"""
from urllib.parse import quote
base.with_suffix('.html').write_text(page.replace('WARN',html.escape('Fehlende Farbmetadaten: '+', '.join(missing) if missing else 'Farbmetadaten vorhanden. Bildvergleich erforderlich.')).replace('SOURCE',quote(v.name)).replace('ROWS',json.dumps(rows).replace('<',r'\u003c')),encoding='utf8')
print(out,missing)
