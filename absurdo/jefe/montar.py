"""Subtítulos, resplandor, sonido y video final. Uso: python montar.py carpeta_de_cuadros Poppins-Bold.ttf salida.mp4"""
import sys,json,os,subprocess,numpy as np,wave
from multiprocessing import Pool
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance,ImageChops
D=os.path.dirname(os.path.abspath(__file__))+"/"; FR,FONT,OUT=sys.argv[1:4]; N,FPS,SR=1981,30,44100
# --- subtitulos de 1-2 palabras, como las referencias ---
W=json.load(open(D+"palabras.json"))
# grupos de 1 a 3 palabras; se cortan en la puntuacion
SUB=[]; g=[]
for i,(a,b,t) in enumerate(W):
    if g and (len(" ".join(x[2] for x in g)+" "+t)>(17 if len(g)==1 and len(g[0][2])<4 else 13) or len(g)==3): SUB.append(g); g=[]
    g.append((a,b,t))
    if t[-1] in ".,:?»": SUB.append(g); g=[]
if g: SUB.append(g)
SUB=[(g[0][0],g[-1][1]," ".join(x[2] for x in g)) for g in SUB]
SUB=[(a,min(b+.35,SUB[i+1][0]) if i+1<len(SUB) else b+.4,t) for i,(a,b,t) in enumerate(SUB)]
BRILLO=[(22.4,24.9),(35.5,36.7),(56.1,58.4),(59.1,60.5),(64.9,66.1)]   # ojos encendidos
def one(i):
    im=Image.open(f"{FR}/{i:04d}.png").convert("RGB"); W_,H=im.size
    if W_!=1080: im=im.resize((1080,1920),Image.LANCZOS)
    im=ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.14)).enhance(1.05)
    if any(a<=i/FPS<b for a,b in BRILLO):   # resplandor de los ojos
        s=im.resize((270,480)); a=np.asarray(s,dtype=np.float32); L=a.min(-1,keepdims=True); m=np.clip((L-232)/18,0,1)*a
        for r,k in((5,.55),(16,.6)):
            g=Image.fromarray(np.clip(m,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)).resize((1080,1920),Image.BICUBIC)
            im=ImageChops.screen(im,Image.fromarray(np.clip(np.asarray(g,dtype=np.float32)*k*2.2,0,255).astype(np.uint8)))
    t=i/FPS
    for a,b,x in SUB:
        if a<=t<b:
            q=min(1,(t-a)/.1); sz=int(70*(.86+.14*q)); f=ImageFont.truetype(FONT,sz); d=ImageDraw.Draw(im)
            sh=Image.new("L",im.size,0); ImageDraw.Draw(sh).text((540,1305),x,font=f,fill=150,anchor="mm",stroke_width=9); im.paste((0,0,0),(0,5),sh.filter(ImageFilter.GaussianBlur(7)))
            ImageDraw.Draw(im).text((540,1300),x,font=f,fill="white",anchor="mm",stroke_width=7,stroke_fill="black")
    return im.tobytes()
# --- sonido ---
rng=np.random.default_rng(3); T=int(N/FPS*SR); mus=np.zeros(T+SR*2); fx=np.zeros(T+SR*2)
def put(b,t,s,g=1): i=int(t*SR); s=s[:max(0,len(b)-i)]; b[i:i+len(s)]+=s*g
def tt(d): return np.arange(int(d*SR))/SR
def pluck(f,d=.5): x=tt(d); return (np.sin(2*np.pi*f*x)+.45*np.sin(4*np.pi*f*x)*np.exp(-x*9)+.2*np.sin(6*np.pi*f*x)*np.exp(-x*16))*np.exp(-x*8.5)*np.minimum(1,x*400)
def lp(s,k): return np.convolve(s,np.ones(k)/k,"same")
def whoosh(d=.35,up=1): n=rng.standard_normal(int(d*SR)); e=np.sin(np.linspace(0,np.pi,len(n)))**2; return (lp(n,14)*(1-.0)-lp(n,90))*e
def thud(): x=tt(.5); return np.sin(2*np.pi*(48+70*np.exp(-x*28))*x)*np.exp(-x*9)+lp(rng.standard_normal(len(x)),20)*np.exp(-x*40)
def pop(f=520): x=tt(.12); return np.sin(2*np.pi*(f+900*x*4)*x)*np.exp(-x*34)
def bell(f,d=1.1): x=tt(d); return sum(np.sin(2*np.pi*f*m*x)*np.exp(-x*(4+2*m))*g for m,g in((1,1),(2.76,.5),(5.4,.25)))
beat=60/112/2; sc=[45,52,57,52,43,50,55,50,41,48,53,48,40,47,52,56]; mel=[None,69,None,72,None,71,69,None,None,67,None,71,None,69,64,None]
hz=lambda m:440*2**((m-69)/12)
CALLA=[(7.0,8.75),(22.3,23.15),(27.0,27.8),(35.2,36.7),(50.3,51.9),(53.9,58.4),(59.0,60.5),(64.2,66.1)]   # silencio antes de cada remate
NOCHE=[(22.3,27.8),(51.9,60.5),(62.05,66.1)]
i=0; t=0
while t<N/FPS:
    night=any(a<=t<b for a,b in NOCHE); tr=(0,0,3,-2)[int(t//(beat*32))%4]
    if not any(a<=t<b for a,b in CALLA):
        put(mus,t,pluck(hz(sc[i%16]+tr-(12 if night else 0)),.7),.5)
        if mel[i%16] and (i//16)%4!=3: put(mus,t,pluck(hz(mel[i%16]+tr-(12 if night else 0))),.32)
        if i%4==2: put(mus,t,lp(rng.standard_normal(2200),3)*np.exp(-np.arange(2200)/380),.10)
    t+=beat; i+=1
def chirrido(t,g=.6,d=.55): x=tt(d); c=np.sign(np.sin(2*np.pi*np.cumsum(38+34*np.sin(x*9)+20*x)/SR)); put(fx,t,lp(np.diff(c,prepend=0),5)*np.sin(np.linspace(0,np.pi,len(x))),g)
def zumbido(t,d=1.5,g=.16): x=tt(d); put(fx,t,(np.sin(2*np.pi*55*x)+np.sin(2*np.pi*82.6*x)+.5*np.sin(2*np.pi*(220+260*x)*x))*np.minimum(1,x*1.4)*np.exp(-np.maximum(0,x-d*.75)*8),g)
def toc(t,g=.9): x=tt(.12); put(fx,t,(np.sin(2*np.pi*210*x)+.6*np.sin(2*np.pi*390*x)+.3*rng.standard_normal(len(x)))*np.exp(-x*48),g)
def grillos(a,b,g=.05):
    x=tt(b-a); put(fx,a,np.sin(2*np.pi*4300*x)*(np.sin(2*np.pi*23*x)>0)*(np.sin(2*np.pi*1.3*x)>.1)*np.minimum(1,np.minimum(x,(b-a)-x)*6),g)
def tecleo(a,b,g=.10):
    t=a
    while t<b: x=tt(.03); put(fx,t,rng.standard_normal(len(x))*np.exp(-x*170),g*rng.uniform(.6,1.2)); t+=rng.uniform(.045,.11)
def pasos(a,b,cada=.42,g=.4):
    t=a
    while t<b: x=tt(.16); put(fx,t,lp(rng.standard_normal(len(x)),30)*np.exp(-x*28)+.5*np.sin(2*np.pi*95*x)*np.exp(-x*40),g); t+=cada
def chillon(t,g=.12): x=tt(.13); put(fx,t,np.sin(2*np.pi*(900+500*np.sin(x*24))*x)*np.sin(np.linspace(0,np.pi,len(x))),g)   # pantufla de hule
def agua(a,b,g=.30): x=tt(b-a); n=rng.standard_normal(len(x)); put(fx,a,(lp(n,3)-lp(n,24))*(.75+.25*np.sin(x*17))*np.minimum(1,np.minimum(x,(b-a)-x)*7),g)
def aah(t,d=1.2,g=.12): x=tt(d); put(fx,t,sum(np.sin(2*np.pi*np.cumsum(f*(1-.10*x/d)*np.ones(len(x)))/SR+p) for f,p in((196,0),(247,1),(294,2),(392,.5)))*np.sin(np.linspace(0,np.pi,len(x)))**.6,g*.5)
def clic(t,g=.7): x=tt(.05); put(fx,t,rng.standard_normal(len(x))*np.exp(-x*160)+np.sin(2*np.pi*1500*x)*np.exp(-x*120),g)
for c in (0,2.75,6.4,8.75,12.05,15.25,16.95,18.5,24.9,30.35,32.6,36.7,38.05,40.6,43.9,48.2,51.9,58.4,60.5): put(fx,max(0,c-.08),whoosh(.28),.42)
put(fx,.2,pop(300),.35); tecleo(4.45,6.35); put(fx,3.1,bell(1568,.8),.10); put(fx,7.22,thud(),1.0)
put(fx,9.05,pop(500),.5); put(fx,9.95,thud(),.55); put(fx,10.0,bell(2093,.9),.14)
for k in range(3): put(fx,11.0+k*.09,pop(420+k*130),.45)
pasos(12.2,15.2)
for k in range(3): chillon(14.15+k*.42)
for k in range(5): chirrido(15.3+k*.32,.18,.26)
put(fx,17.1,thud(),.5); put(fx,17.9,bell(784,.7),.16)
put(fx,19.8,whoosh(.5),.8); put(fx,20.25,thud(),.35)
clic(22.33,1.0); zumbido(22.45,2.3,.16); grillos(22.6,24.9,.04)
put(fx,24.95,pop(240),.7); put(fx,25.45,pop(700),.35); put(fx,26.4,pop(700),.35); put(fx,27.3,pop(700),.35); grillos(24.9,27.7,.025)
for k in range(2): put(fx,27.9+k*.10,pop(420+k*160),.45)
x=tt(1.3); put(fx,30.45,(lp(rng.standard_normal(len(x)),5)*.6+.5*np.sign(np.sin(2*np.pi*70*x)))*(np.sin(2*np.pi*3.2*x)>-.3)*np.minimum(1,np.minimum(x,1.3-x)*8),.20); put(fx,31.75,bell(1760,.7),.13); put(fx,31.9,pop(600),.35)
agua(32.6,36.7,.26)
for k in range(5): x=tt(.10); put(fx,32.8+k*.25,lp(rng.standard_normal(len(x)),8)*np.sin(np.linspace(0,np.pi,len(x))),.35)
chirrido(34.05,.45,.4); put(fx,34.55,bell(196,1.2),.22); put(fx,35.5,thud(),.9); zumbido(35.55,1.0,.2)
put(fx,37.4,pop(500),.5); put(fx,37.45,bell(1568,.8),.14)
for k in range(9): x=tt(.06); put(fx,38.2+k*.26,lp(rng.standard_normal(len(x)),2)*np.exp(-x*60),.30)
for k in range(3): put(fx,38.6+k*.68,bell(2950,.25),.07)
put(fx,40.75,bell(98,2.2),.40)
chirrido(43.95,.4,.35); pasos(44.2,45.9,.45,.45); 
put(fx,46.98,thud(),.7); chirrido(47.0,.4,.35); aah(47.1,1.0)
x=tt(.5); put(fx,48.95,lp(rng.standard_normal(len(x)),4)*np.sin(np.linspace(0,np.pi,len(x)))**2*(1+.6*np.sin(2*np.pi*31*x)),.35); put(fx,49.75,pop(260),.25)
put(fx,50.45,thud(),.6); grillos(50.6,54.0,.045); aah(50.5,1.2,.10)
zumbido(53.4,1.4,.12); zumbido(56.05,2.3,.17); put(fx,54.95,bell(98,2.4),.30)
put(fx,59.15,thud(),1.0); zumbido(59.15,1.3,.20); 
chirrido(60.7,.18,.26); chirrido(61.1,.18,.26); chirrido(61.5,.18,.26)
for k in range(2): x=tt(.75); put(fx,62.15+k*1.05,lp(rng.standard_normal(len(x)),60)*(np.sin(2*np.pi*24*x)>0)*np.sin(np.linspace(0,np.pi,len(x))),1.1)
grillos(62.05,64.2,.035); put(fx,64.95,thud(),1.0); zumbido(64.95,1.05,.22)
wv=wave.open(D+"voz.wav"); v=np.frombuffer(wv.readframes(wv.getnframes()),dtype=np.int16)/32768; r=wv.getframerate(); v=np.interp(np.arange(int(len(v)*SR/r))*r/SR,np.arange(len(v)),v); v=np.concatenate([v,np.zeros(max(0,T-len(v)))])[:T]
v*=.80/np.abs(v).max(); env=lp(np.abs(v),int(.12*SR)); duck=1-.55*np.clip(env/.06,0,1); mus=mus[:T]*.13*duck; fx=fx[:T]*.19*(1-.3*np.clip(env/.06,0,1)); fade=np.minimum(1,(T-np.arange(T))/(.05*SR))
mix=np.tanh((v+mus+fx)*fade*1.1)/1.1
act=env>.03; db2=lambda s:20*np.log10(np.sqrt((s**2).mean())+1e-9); db=lambda s:20*np.log10(np.sqrt((s[act]**2).mean())+1e-9); q=[db2(v[k:k+SR])-db2((mus+fx)[k:k+SR]) for k in range(0,T-SR,SR//2) if act[k:k+SR].mean()>.5]; print("menor diferencia por segundo %.1f dB"%min(q)); print("voz %.1f dB, fondo %.1f dB"%(db(v),db(mus+fx)))
wo=wave.open("mix.wav","w"); wo.setnchannels(1); wo.setsampwidth(2); wo.setframerate(SR); wo.writeframes((mix/np.abs(mix).max()*.95*32767).astype(np.int16).tobytes()); wo.close()
if __name__=="__main__":
    p=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s","1080x1920","-r","30","-i","-","-i","mix.wav","-af","loudnorm=I=-14:TP=-1.5","-ar","44100","-c:v","libx264","-crf","18","-maxrate","3300k","-bufsize","6600k","-preset","slow","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart",OUT],stdin=subprocess.PIPE)
    with Pool(4) as P:
        for b in P.imap(one,range(N),chunksize=4): p.stdin.write(b)
    p.stdin.close(); p.wait()
