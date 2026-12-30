# python3 mezcla.py voz.wav musica.wav -> mezcla.wav (voz colocada por frases, música que baja cuando habla)
import sys,subprocess,numpy as np,wave
R=44100;N=30*R
def lee(f,c,af='anull'):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af',af,'-ac',str(c),'-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,c).T.copy()
v=lee(sys.argv[1],1,'highpass=f=85,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3500:t=q:w=1.2:g=3,acompressor=threshold=-20dB:ratio=3:attack=6:release=120:makeup=2')[0]
m=lee(sys.argv[2],2)[:,:N];m=np.pad(m,((0,0),(0,N-m.shape[1])))
fx=lee('fx.wav',2)[:,:N]
DESDE=float(sys.argv[3]) if len(sys.argv)>3 else 0  # omite las frases anteriores a ese segundo
# (inicio, fin) en la voz -> segundo del video
F=[(0,2.76,.12),(3.10,4.02,2.98),(4.36,7.68,4.06),(8.0,9.49,7.62),(9.84,13.54,9.98),(13.73,14.84,14.0),(15.17,16.13,17.98),(16.37,18.15,19.0),(18.37,20.1,20.88),(20.44,23.55,22.72),(23.88,26.38,25.93),(26.55,27.7,28.5)]
V=np.zeros(N);fin=0
F=[f for f in F if f[2]>=DESDE]
for a,b,t in F:
    x=v[int(a*R):int(b*R)].copy();k=int(.012*R);x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);i=int(t*R);assert t>=fin,(t,fin);fin=t+len(x)/R;V[i:i+len(x)]+=x[:N-i]
print('fin de la voz',round(fin,2))
act=lambda x,h=2205:np.sqrt(np.convolve(x**2,np.ones(h)/h,'same'))
rv=np.sqrt((V[act(V)>.02]**2).mean());V*=10**(-15.5/20)/rv
s=np.convolve((act(V)>.02).astype(float),np.hanning(int(.36*R))/np.hanning(int(.36*R)).sum(),'same')
def nivel(x,db):return x*10**(db/20)/np.sqrt((x[:,6*R:17*R]**2).mean())
m=nivel(m,-20);
# hueco para la voz en medios de la música
X=np.fft.rfft(m);q=np.fft.rfftfreq(N,1/R);med=np.fft.irfft(X*np.exp(-(np.log2(np.maximum(q,1)/1800)/1.1)**2),N)
m=m*(1+.12*(1-s)*4)-med*.45*s;m*=1-.42*s
fx*=.30*(1-.5*s)
y=V+m+fx
fondo=(m+fx).mean(0);w=int(.4*R)
d=[20*np.log10(np.sqrt((V[i:i+w]**2).mean())/np.sqrt((fondo[i:i+w]**2).mean())) for i in range(0,N-w,w//2) if s[i:i+w].min()>.95]
print('voz sobre el fondo, dB: mínimo %.1f, media %.1f'%(min(d),np.mean(d)))
y=np.tanh(y*1.15/.95)*.95
y[:,-int(.35*R):]*=np.linspace(1,0,int(.35*R))
o=wave.open('mezcla.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(R);o.writeframes((np.clip(y,-1,1)*.93*32767).T.astype('<i2').tobytes())
e=act(v,1100);z=e[int(10.8*R):int(12.3*R)];print('pausa interna L5 en voz',round(10.8+z.argmin()/R,2),'-> video',round(10.8+z.argmin()/R+.14,2))
