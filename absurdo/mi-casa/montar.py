"""Subtítulos, resplandor, sonido y video final. Uso: python montar.py carpeta_de_cuadros Poppins-Bold.ttf salida.mp4"""
import sys,json,os,subprocess,numpy as np,wave
from multiprocessing import Pool
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance,ImageChops
D=os.path.dirname(os.path.abspath(__file__))+"/"; FR,FONT,OUT=sys.argv[1:4]; N,FPS,SR=1953,30,44100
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
BRILLO=[(13.35,16.3),(27.4,28.55),(35.8,37.0),(38.1,38.95),(53.3,54.9),(64.2,65.2)]   # ojos encendidos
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
CALLA=[(5.0,6.3),(12.3,13.35),(22.2,22.7),(27.35,28.55),(32.0,33.4),(35.7,37.0),(43.95,45.75),(52.9,56.0),(63.9,65.2)]   # silencio antes de cada remate
NOCHE=[(10,16.3),(26.5,28.55),(35.1,43.95),(61.2,65.2)]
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
for c in (0,1.95,3.95,6.3,8.85,10.0,14.85,16.3,20.1,24.7,28.55,33.5,37.0,40.45,45.7,48.4,51.3,58.65,61.2): put(fx,max(0,c-.08),whoosh(.28),.45)
put(fx,.2,pop(300),.35); put(fx,5.0,thud(),1.0)
for T0 in(7.25,59.6):
    for k,m in enumerate((72,76,79,84)): put(fx,T0+k*.07,bell(hz(m),.9),.13)
for k in range(3): put(fx,9.0+k*.09,pop(420+k*130),.45)
chirrido(12.35); put(fx,12.75,thud(),.5); zumbido(13.8,1.2); put(fx,15.2,bell(2093,.9),.16); put(fx,15.3,bell(2637,1.0),.18)
for c in(18.4,19.1,19.8): put(fx,c,whoosh(.3),.22)
put(fx,22.7,pop(240),.7); put(fx,23.6,pop(700),.35); put(fx,24.15,pop(700),.35)
put(fx,25.45,thud(),.4)
for k in range(4): toc(26.65+k*.24,.16)
put(fx,27.42,thud(),.8); zumbido(27.5,1.0,.18)
put(fx,28.75,bell(988,.6),.2); put(fx,28.98,bell(784,.8),.2)
put(fx,30.85,lp(rng.standard_normal(int(.35*SR)),40)*np.exp(-tt(.35)*6),1.0); x=tt(2.6); put(fx,30.9,(np.sin(2*np.pi*60*x)+.5*np.sin(2*np.pi*120*x))*np.minimum(1,x*4)*np.minimum(1,(2.6-x)*4),.10); put(fx,32.2,thud(),.6)
put(fx,34.1,pop(500),.5); put(fx,34.1,bell(1568,.8),.14); grillos(35.1,37.0,.035); put(fx,35.85,thud(),.8); zumbido(35.9,1.0,.2)
for k in range(3): put(fx,37.3+k*.55,bell(196,1.8),.22)
zumbido(38.1,.8,.14); grillos(38.95,43.95); 
for k in range(5): chirrido(38.98+k*.3,.18,.26)
x=tt(1.3); put(fx,40.55,lp(rng.standard_normal(len(x)),60)*(np.sin(2*np.pi*24*x)>0)*np.sin(np.linspace(0,np.pi,len(x))),1.4); put(fx,42.35,whoosh(.4),.3)
for k in range(3): toc(44.76+k*.37/1.0*1.0,1.0)
chirrido(45.75,.45,.4); put(fx,46.3,bell(1760,.8),.12); put(fx,47.6,thud(),.35); x=tt(.3); put(fx,47.7,np.sin(2*np.pi*(300+500*x)*x)*np.sin(np.linspace(0,np.pi,len(x))),.16)
x=tt(1.6); put(fx,49.6,lp(rng.standard_normal(len(x)),6)*np.minimum(1,x*5)*np.minimum(1,(1.6-x)*5),.35)
for k in range(5): x=tt(.24); put(fx,49.7+k*.3,np.sin(2*np.pi*np.cumsum(430-130*x/.24+14*np.sin(x*60))/SR)*np.sin(np.linspace(0,np.pi,len(x))),.13)
zumbido(53.3,1.5,.18); put(fx,56.0,pop(300),.35); put(fx,56.1,bell(1568,1.1),.10); zumbido(64.05,1.0,.2); put(fx,64.3,thud(),.7)
wv=wave.open(D+"voz.wav"); v=np.frombuffer(wv.readframes(wv.getnframes()),dtype=np.int16)/32768; r=wv.getframerate(); v=np.interp(np.arange(int(len(v)*SR/r))*r/SR,np.arange(len(v)),v); v=np.concatenate([v,np.zeros(max(0,T-len(v)))])[:T]
v*=.80/np.abs(v).max(); env=lp(np.abs(v),int(.12*SR)); duck=1-.55*np.clip(env/.06,0,1); mus=mus[:T]*.13*duck; fx=fx[:T]*.19*(1-.3*np.clip(env/.06,0,1)); fade=np.minimum(1,(T-np.arange(T))/(.05*SR))
mix=np.tanh((v+mus+fx)*fade*1.1)/1.1
act=env>.03; db2=lambda s:20*np.log10(np.sqrt((s**2).mean())+1e-9); db=lambda s:20*np.log10(np.sqrt((s[act]**2).mean())+1e-9); q=[db2(v[k:k+SR])-db2((mus+fx)[k:k+SR]) for k in range(0,T-SR,SR//2) if act[k:k+SR].mean()>.5]; print("menor diferencia por segundo %.1f dB"%min(q)); print("voz %.1f dB, fondo %.1f dB"%(db(v),db(mus+fx)))
wo=wave.open("mix.wav","w"); wo.setnchannels(1); wo.setsampwidth(2); wo.setframerate(SR); wo.writeframes((mix/np.abs(mix).max()*.95*32767).astype(np.int16).tobytes()); wo.close()
if __name__=="__main__":
    p=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s","1080x1920","-r","30","-i","-","-i","mix.wav","-af","loudnorm=I=-14:TP=-1.5","-ar","44100","-c:v","libx264","-crf","17","-preset","medium","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart",OUT],stdin=subprocess.PIPE)
    with Pool(4) as P:
        for b in P.imap(one,range(N),chunksize=4): p.stdin.write(b)
    p.stdin.close(); p.wait()
