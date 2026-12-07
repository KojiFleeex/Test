import numpy as np, scipy.io.wavfile as w, sys
from scipy import signal
from PIL import Image
for i in range(1,8):
    sr,x=w.read(f"v0{i}.wav"); x=x.astype(np.float64)/32768
    f,t,S=signal.stft(x,sr,nperseg=2048,noverlap=2048-480)
    P=np.abs(S)**2
    def band(lo,hi): return 10*np.log10(P[(f>=lo)&(f<hi)].sum(0)+1e-12)
    voice=band(150,3500); low=band(30,150); hi=band(6000,16000)
    # 100ms resolution print of band 150-3500 dB
    print(f"v0{i} dur={len(x)/sr:.1f}")
    print(" voiceband pctl 5/25/50/75/95:",np.round(np.percentile(voice,[5,25,50,75,95]),1))
    print(" low pctl:",np.round(np.percentile(low,[5,50,95]),1)," hi pctl:",np.round(np.percentile(hi,[5,50,95]),1))
    # spectrogram png (0-8k, log-ish)
    D=10*np.log10(P+1e-12); sel=f<=10000
    D=D[sel]; D=np.clip((D-(D.max()-80))/80,0,1)
    img=(D[::-1]*255).astype(np.uint8)
    im=Image.fromarray(img).resize((1400,500),Image.BILINEAR).convert("L")
