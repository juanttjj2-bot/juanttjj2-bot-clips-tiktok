"""Corta el audio final (todo.wav en la carpeta) por silencios y saca tiempos por palabra. python cortar.py CARPETA MODELO_WHISPER"""
import sys, re, json, subprocess, numpy as np
import wave
class sf:
    read=staticmethod(lambda p:(lambda w:(np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.0,w.getframerate()))(wave.open(p)))
    @staticmethod
    def write(p,s,sr):
        w=wave.open(p,"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(s,-1,1)*32767).astype(np.int16).tobytes()); w.close()
from faster_whisper import WhisperModel
d=sys.argv[1]; a,sr=sf.read(d+'/todo.wav')
o=subprocess.run(['ffmpeg','-hide_banner','-i',d+'/todo.wav','-af','silencedetect=noise=-38dB:d=0.8','-f','null','-'],capture_output=True,text=True).stderr
i=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',o)]; f=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',o)]
if i and f and i[0]<.05: i=i[1:]; ini=[f[0]]; f=f[1:]
else: ini=[0]
ini+=f; fin=i+[len(a)/sr]; fin=fin[:len(ini)]
m=WhisperModel(sys.argv[2],compute_type='int8',cpu_threads=4); R=[]
for k,(x,y) in enumerate(zip(ini,fin)):
    s=a[max(0,int((x-.06)*sr)):int((y+.12)*sr)]; sf.write(f'{d}/{k+1:02}.wav',s,sr)
    t=np.interp(np.arange(0,len(s),1.5),np.arange(len(s)),s).astype('float32'); g,_=m.transcribe(np.pad(t,(3200,8000)),language='es',word_timestamps=True,beam_size=5)
    w=[(q.word.strip(),round(q.start-.2,2),round(q.end-.2,2)) for z in g for q in z.words]
    P=[]
    for j in range(0,len(s)-1200,480):
        v=s[j:j+1200]
        if np.sqrt((v**2).mean())<.04: continue
        c=np.correlate(v,v,'full')[1199:]; l=np.argmax(c[48:320])+48
        if c[l]>.5*c[0]: P.append(sr/l)
    R.append({'n':k+1,'d':round(len(s)/sr,2),'w':w}); print(k+1,R[-1]['d'],'tono',round(float(np.median(P or [0]))),' '.join(q[0] for q in w))
json.dump(R,open(d+'/pal.json','w'),ensure_ascii=False)
