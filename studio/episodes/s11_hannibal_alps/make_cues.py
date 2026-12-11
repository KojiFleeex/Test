import json
ep='episodes/s11_hannibal_alps'
cues=[]
def c(sb,pre,sfx,gain,off=0.0,n=1,why='',dur=None):
    x={"word":f"{sb}:{pre}"+(f"#{n}" if n>1 else ""),"off":round(off,3),"sfx":sfx,"gain":gain,"_why":why}
    if dur: x["dur"]=dur
    cues.append(x)
c('hook.a','in','steps',.3,-.2,why='army marching',dur=4.6); c('hook.a','eighteen','pop',.3,why='218 BC'); c('hook.a','elephants','boing',.3,why='elephant trumpets/reveal'); c('hook.a','alps','riser',.3,dur=.8)
c('set.a','hannibal','pop',.3,why='HANNIBAL label'); c('set.a','behind','whoosh',.4,why='crane up')
c('set.b','sea','pop',.3,why='label'); c('set.b','mountains','whoosh',.35,why='turn to the mountains')
c('river.a','first','whoosh_down',.45,-.2,why='dive to the Rhône'); c('river.a','rh','bubbles',.3,why='river'); c('river.a','refuse','fail',.4,why='NOPE'); c('river.a','refuse','boing',.3,.15)
c('river.b','engineers','clunk',.3,why='raft building'); c('river.b','dirt','pop',.3,why='FAKE GROUND'); c('river.b','thought','laughs',.25,why='smug engineer'); c('river.b','land','sparkle',.3)
c('alps.a','then','whoosh',.4,-.2,why='fly into the Alps'); c('alps.a','narrow','pop',.25,why='THE ALPS'); c('alps.a','rockslides','rubble',.4,dur=1.4); c('alps.a','rolling','boom',.4,.3,why='boulders'); c('alps.a','boulders','rubble',.45,dur=1.6); c('alps.a','tribes','laughs',.25,.6)
c('alps.b','snow','riser',.2,dur=1.2); c('alps.b','slipped','whoosh_down',.4,why='soldier slides'); c('alps.b','cliffs','fail',.3)
c('rock.a','when','sizzle',.25,why='campfire',dur=5.0); c('rock.a','blocked','clunk',.35); c('rock.a','fire','sizzle',.35,dur=1.2); c('rock.a','vinegar','sizzle',.45,why='vinegar hiss',dur=1.2); c('rock.a','vinegar','pop',.25,.05,why='label')
c('rock.a','cracked','crack',.6,why='CRACK'); c('rock.a','cracked','rubble',.4,.1,dur=1.0); c('rock.a','cracked','laughs',.3,.3,why='cheer')
c('top.a','after','riser',.35,why='dawn crane',dur=1.6); c('top.a','showed','whoosh',.3); c('top.a','green','chime',.35,why='Italy reveal'); c('top.a','italy','sparkle',.3)
c('cost.a','half','fail',.25,why='HALF lost'); c('cost.a','half','pop',.25)
c('win.a','worked','whoosh',.35,-.1); c('win.a','beat','boom',.45,why='battle'); c('win.a','romans','laughs',.3,why='Carthage cheers'); c('win.a','again','clang',.35); c('win.a','again','clang',.35,n=2); c('win.a','fifteen','counter',.35,why='15 YEARS',dur=.6)
c('end.a','and','whoosh',.3,-.2); c('end.a','winter','riser',.2,dur=1.0); c('end.a','one','sparkle',.35,why='1 SURVIVOR'); c('end.a','survived','chime',.3)
c('end.b','rome','riser',.3,why='crane up',dur=2.0); c('end.b','elephants','chime',.4,.1,why='end sting')
d={"duck":.5,"music":[],"sfx":cues,"fx_gain":1.0,
 "music_bed":{"file":"assets/openverse/music_epic_orchestral_adventure_humanoide9000_bed.mp3","trim":0.0,"lu_re_voice":-18,"duck_db":3,"tail_s":4,"tail_db":4,"fade_out":.5,"hpf":90,"peq":[[2500,2,.8]],"level":.2,
  "_why":"S11: 'Epic Orchestral Adventure Theme' by humanoide9000 (CC BY 4.0, freesound 674139) - heroic march for an army crossing the Alps; looped with a 3 s crossfade to 68 s."}}
json.dump(d,open(ep+'/cues.json','w'),indent=1); print(len(cues),'cues')
