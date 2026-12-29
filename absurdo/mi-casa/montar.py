"""Subtítulos, resplandor, sonido y video final. Uso: python montar.py carpeta_de_cuadros Poppins-Bold.ttf salida.mp4"""
import sys,json,os,subprocess,numpy as np,wave
from multiprocessing import Pool
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance,ImageChops
D=os.path.dirname(os.path.abspath(__file__))+"/"; FR,FONT,OUT=sys.argv[1:4]; N,FPS,SR=450,30,44100
# --- subtitulos de 1-2 palabras, como las referencias ---
W=json.load(open(D+"palabras.json"))
FIX={"dice,":"dice:","gracias,":"gracias.","pero":"Pero","casa,":"casa»,","ojos":"ojos"}
seen=0; w=[]
for a,b,t in W:
    if t=="mi": t="«mi"
    w.append([a,b,FIX.get(t,t)])
G=[(0,2),(2,3),(3,5),(5,7),(7,10),(10,12),(12,15),(15,17),(17,19),(19,21),(21,23),(23,25),(25,26),(26,28),(28,29),(29,31),(31,32),(32,34),(34,35),(35,36),(36,39),(39,41),(41,42),(42,43),(43,46),(46,48),(48,50)]
assert G[-1][1]==len(w),(len(w),)
SUB=[(w[a][0],w[b-1][1]," ".join(x[2] for x in w[a:b])) for a,b in G]
SUB=[(a,min(b+.35,SUB[i+1][0]) if i+1<len(SUB) else b+.4,t) for i,(a,b,t) in enumerate(SUB)]
def one(i):
    im=Image.open(f"{FR}/{i:04d}.png").convert("RGB"); W_,H=im.size
    if W_!=1080: im=im.resize((1080,1920),Image.LANCZOS)
    im=ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.14)).enhance(1.05)
    if i>=355:   # resplandor de los ojos
        s=im.resize((270,480)); a=np.asarray(s,dtype=np.float32); L=a.min(-1,keepdims=True); m=np.clip((L-215)/30,0,1)*a
        for r,k in((5,.55),(16,.6)):
            g=Image.fromarray(np.clip(m,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)).resize((1080,1920),Image.BICUBIC)
            im=ImageChops.screen(im,Image.fromarray(np.clip(np.asarray(g,dtype=np.float32)*k*2.2,0,255).astype(np.uint8)))
    t=i/FPS
    for a,b,x in SUB:
        if a<=t<b:
            q=min(1,(t-a)/.1); sz=int(70*(.86+.14*q)); f=ImageFont.truetype(FONT,sz); d=ImageDraw.Draw(im)
            sh=Image.new("L",im.size,0); ImageDraw.Draw(sh).text((540,1160),x,font=f,fill=150,anchor="mm",stroke_width=9); im.paste((0,0,0),(0,5),sh.filter(ImageFilter.GaussianBlur(7)))
            ImageDraw.Draw(im).text((540,1155),x,font=f,fill="white",anchor="mm",stroke_width=7,stroke_fill="black")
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
i=0; t=0
while t<N/FPS:
    night=t>=9.2
    if not(4.62<=t<6.0) and not(11.05<=t<11.9):   # la musica se calla en el "error" y al abrir la puerta
        put(mus,t,pluck(hz(sc[i%16]-(12 if night else 0)),.7),.5); 
        if mel[i%16]: put(mus,t,pluck(hz(mel[i%16]+(0 if not night else -12))),.32)
        if i%4==2: put(mus,t,lp(rng.standard_normal(2200),3)*np.exp(-np.arange(2200)/380),.10)
    t+=beat; i+=1
put(fx,0,whoosh(.45),1.0); put(fx,.18,pop(300),.35); put(fx,2.33,whoosh(.25),.5); put(fx,4.45,whoosh(.2),.6); put(fx,5.02,thud(),1.0)
put(fx,6.03,whoosh(.3),.6); 
for k,m in enumerate((72,76,79,84)): put(fx,6.62+k*.07,bell(hz(m),.9),.13)
put(fx,8.12,whoosh(.2),.5)
for k in range(3): put(fx,8.24+k*.09,pop(420+k*130),.45)
put(fx,9.18,whoosh(.4),.6); put(fx,9.3,lp(rng.standard_normal(int(.5*SR)),30)*np.exp(-tt(.5)*7),.5)
x=tt(.55); cr=np.sign(np.sin(2*np.pi*np.cumsum(38+34*np.sin(x*9)+20*x)/SR)); cr=lp(np.diff(cr,prepend=0),5)*np.sin(np.linspace(0,np.pi,len(x))); put(fx,11.1,cr,.6); put(fx,11.36,thud(),.5)
x=tt(1.6); hum=(np.sin(2*np.pi*55*x)+np.sin(2*np.pi*82.6*x)+.5*np.sin(2*np.pi*(220+260*x)*x))*np.minimum(1,x*1.4)*np.exp(-np.maximum(0,x-1.2)*8); put(fx,11.9,hum,.16); put(fx,12.32,bell(1760,.8),.10)
put(fx,13.4,whoosh(.25),.6); put(fx,13.95,bell(2093,.9),.16); put(fx,14.05,bell(2637,1.0),.18); put(fx,14.0,thud(),.35)
wv=wave.open(D+"voz.wav"); v=np.frombuffer(wv.readframes(wv.getnframes()),dtype=np.int16)/32768; r=wv.getframerate(); v=np.interp(np.arange(int(len(v)*SR/r))*r/SR,np.arange(len(v)),v); v=np.concatenate([v,np.zeros(max(0,T-len(v)))])[:T]
v*=.80/np.abs(v).max(); env=lp(np.abs(v),int(.12*SR)); duck=1-.55*np.clip(env/.06,0,1); mus=mus[:T]*.13*duck; fx=fx[:T]*.24*(1-.3*np.clip(env/.06,0,1)); fade=np.minimum(1,(T-np.arange(T))/(.18*SR))
mix=np.tanh((v+mus+fx)*fade*1.1)/1.1
act=env>.03; db=lambda s:20*np.log10(np.sqrt((s[act]**2).mean())+1e-9); print("voz %.1f dB, fondo %.1f dB"%(db(v),db(mus+fx)))
wo=wave.open("mix.wav","w"); wo.setnchannels(1); wo.setsampwidth(2); wo.setframerate(SR); wo.writeframes((mix/np.abs(mix).max()*.95*32767).astype(np.int16).tobytes()); wo.close()
if __name__=="__main__":
    p=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s","1080x1920","-r","30","-i","-","-i","mix.wav","-af","loudnorm=I=-14:TP=-1.5","-ar","44100","-c:v","libx264","-crf","17","-preset","medium","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart",OUT],stdin=subprocess.PIPE)
    with Pool(4) as P:
        for b in P.imap(one,range(N),chunksize=4): p.stdin.write(b)
    p.stdin.close(); p.wait()
