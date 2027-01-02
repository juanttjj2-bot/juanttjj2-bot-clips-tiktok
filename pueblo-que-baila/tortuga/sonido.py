"""Mezcla final. python3 sonido.py CARPETA_EP CANCION.wav FONDO.wav SALIDA (48k mono) -> con-musica.wav y sin-work.wav"""
import sys,json,wave,numpy as np
EP,SONG,FONDO,O=sys.argv[1:5];SR=48000;D=json.load(open(EP+'/tiempos.json'));N=int(D['dur']*SR)
def rd(f):
    w=wave.open(f);x=np.frombuffer(w.readframes(-1),np.int16).astype(np.float64)/32768;return x.reshape(-1,w.getnchannels()).mean(1)
voz=np.zeros(N);v=rd(EP+'/voz.wav');voz[:min(N,len(v))]=v[:N]
R=np.random.default_rng(4);fx=np.zeros(N+SR*4);W=D['palabras'];K=D['marcas'];B=60/92
nrm=lambda s:''.join(c for c in s.lower() if c.isalpha())
def T(txt):
    q=[nrm(a) for a in txt.split()]
    for i in range(len(W)-len(q)+1):
        if all(nrm(W[i+j][2])==q[j] for j in range(len(q))):return W[i][0]
    raise SystemExit('falta '+txt)
def pon(x,t,g):
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    x=x[:len(fx)-i];fx[i:i+len(x)]+=x*g
tt=lambda d:np.arange(int(d*SR))/SR
def filt(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);F*=1/(1+(lo/np.maximum(f,1))**4)*1/(1+(f/hi)**4);return np.fft.irfft(F,len(x))
def nor(x):return x/np.abs(x).max()
def whoosh(d=.7,lo=300,hi=3000,up=True):
    t=tt(d);x=R.normal(size=len(t));a=filt(x,lo,hi/3);b=filt(x,hi/3,hi);u=t/d;u=u if up else 1-u;return nor((a*(1-u)+b*u*1.6)*np.sin(np.pi*t/d)**1.5)
def boing(f=180,d=.45):
    t=tt(d);return np.sin(2*np.pi*(f*t+f*1.3*t*t+6*np.sin(2*np.pi*11*t)*np.exp(-t*5)/11))*np.exp(-t*6)
def pop(f=520):
    t=tt(.09);return np.sin(2*np.pi*(f*t+f*6*t*t))*np.exp(-t*38)
def golpe(f=62,d=.6):
    t=tt(d);return nor(np.sin(2*np.pi*(f*t+ -f*.3*t*t))*np.exp(-t*7)+.35*filt(R.normal(size=len(t)),60,500)*np.exp(-t*14))
def rumor(d,lo=25,hi=120):
    t=tt(d);return nor(filt(R.normal(size=len(t)),lo,hi)*np.minimum(1,np.minimum(t/.25,(d-t)/.35)))
def splash():
    t=tt(1.5);return nor(filt(R.normal(size=len(t)),350,7000)*np.exp(-t*3.6)*np.minimum(1,t/.012)+.8*filt(R.normal(size=len(t)),60,500)*np.exp(-t*7))
def camp(fs,d=1.4,sep=.07):
    x=np.zeros(int((d+sep*len(fs))*SR))
    for k,f in enumerate(fs):
        t=tt(d);y=(np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*6))*np.exp(-t*4);i=int(k*sep*SR);x[i:i+len(y)]+=y
    return nor(x)
def clic():
    t=tt(.12);return nor(filt(R.normal(size=len(t)),900,6000)*np.exp(-t*90)+np.sin(2*np.pi*140*t)*np.exp(-t*40))
def apaga():
    t=tt(1.0);f=420*np.exp(-t*2.8);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*2)*(.7+.3*np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)))
def crujido():
    t=tt(.7);f=260+120*np.sin(2*np.pi*2.2*t)+R.normal(size=len(t)).cumsum()*.02;s=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR));return nor(filt(s,400,2600)*np.sin(np.pi*t/.7))
def squish(d=.35):
    t=tt(d);return nor(filt(R.normal(size=len(t)),200,1500)*np.sin(np.pi*t/d)*(1+.7*np.sin(2*np.pi*34*t)))
# ---- efectos por toma
pon(whoosh(2.4,150,1600,False),.1,.10);pon(rumor(.8),2.6,.22)
for k,g in(('coroA',.3),('coroB',.26),('coroC',.3)):
    a,b=K[k]
    for n in range(int((b-a)/B)+1):pon(golpe(58,.35),a+n*B,g)
a=K['coroA'][0]+B*5
for i in range(12):pon(whoosh(.8,400,4500),a+.05+i*.11,.055)
pon(boing(150),a+1.35,.12);pon(whoosh(1.2,200,2500),K['coroA'][1]-.1,.10)
t0=T('Pero un temblor')
for i in range(5):pon(pop(700+90*i),t0+i*.2,.10)
t0=T('La sopa')
for i in range(3):pon(boing(140+20*i,.3),t0+i*B/1.5,.07);pon(squish(.2),t0+.1+i*B/1.5,.05)
t0=T('Las camas')
for i in range(3):pon(boing(95,.35),t0+i*B/1.5,.09)
t0=T('Y el pinche panadero')
for i in range(11):pon(whoosh(.3,500,3500),t0+i*.24,.05)
pon(whoosh(.9,300,4500),K['pa'][0]+.95,.16)
pon(rumor(1.2),T('Si no bailas'),.12)
a=K['coroB'][0];pon(boing(130,.5),a+.3,.16);pon(whoosh(1.6,300,5000),a+.35,.2)
pon(camp([1568,2093,2637,3136],1.2,.05),K['coroB'][1]+.45,.055)
pon(whoosh(1.8,200,2600,False),T('Llevo cuarenta'),.13);pon(splash(),T('pinche alberca'),.30)
for i in range(4):pon(pop(900+120*(i%3)),K['sa'][0]+.2+i*.42,.04)
t0=T('Mi abuela en')
for i in range(7):pon(whoosh(.7,400,4500),t0+.35+i*.22,.05)
pon(crujido(),T('Así que la')+.25,.03)
t0=T('Y síguenos');pon(pop(500),t0+.05,.05);pon(clic(),t0+.75,.16);pon(camp([1319,1760],.9,.09),t0+.86,.10)
t0=T('Era un pinche');pon(squish(.8),t0+.35,.16);pon(rumor(2.6,30,90),t0-.4,.16)
t0=T('Y me parpadeó');pon(squish(.25),t0+.3,.22);pon(squish(.2),t0+.52,.16)
t0=T('El pueblo entero');pon(whoosh(2.4,120,2200),t0-.15,.17);pon(camp([523,659,784,1047,1319],2,.1),t0+1.5,.09)
pon(pop(420),T('Se llama')+.1,.12)
tb=T('bocina');pon(clic(),tb,.32);pon(apaga(),tb+.03,.17)
pon(rumor(1.3,30,80),K['silencio'][0]+.1,.05)
for i in range(3):pon(camp([2500+300*i],.12,.01),T('Silencio')+.15+i*.17,.03)
pon(rumor(1.4,40,110),T('Pero mi abuela')+.3,.06)
pon(rumor(6.6,30,75),K['ab'][0],.06)
pon(golpe(45,1.0),T('Era para que no'),.22)
t0=T('Y Tomasa');pon(rumor(2.4,22,130),t0+.5,.42);pon(golpe(40,1.2),t0+1.85,.35)
t0=T('Cruzó el río');t1=T('y cruzó el');s=0.
while t0+s<t1:pon(golpe(48,.7),t0+s,.2);s+=np.pi/5.2
for i in range(4):pon(splash(),t0+.1+i*.35,.07)
pon(crujido(),T('cruzó la frontera')-.05,.08)
for i in range(3):pon(splash(),t1+i*.7,.13)
t0=T('Ya le volvimos')+.75;pon(clic(),t0,.3)
pon(camp([587,659,880,988,1319],1.8,.11),T('Pero amanecimos')+.1,.10);pon(whoosh(1.6,150,1800,False),T('Pero amanecimos')-.2,.10)
a=K['coroC'][0]+B*6
for i in range(14):pon(whoosh(.8,400,4500),a+i*.07,.055)
pon(whoosh(1.4,300,5000),a+.6,.14)
# meneo de cadera: un «boing» por vaivén, alternando tono
for a,b,t0 in((K['coroA'][0]+B,K['coroA'][0]+3*B,K['coroA'][0]),(T('si bailas te'),T('Si no bailas')-.1,T('si bailas te')),(T('Mi abuela en')+1.1,T('Ni una')-.1,T('Mi abuela en')),(K['coroC'][0]+2*B,K['coroC'][0]+3*B,K['coroC'][0])):
    n=0
    while t0+(n+.5)*B/4<b:
        u=t0+(n+.5)*B/4
        if u>=a:pon(boing(210 if n%2 else 290,.17),u,.15)
        n+=1
fx=fx[:N]
# ---- canción: coro entero en los bailes, entrada instrumental muy bajita bajo la voz
song=rd(SONG);C0=8.425;I0=.599;BAR=4*B;mus=np.zeros(N)
def tramo(a,b,src,g,f0=.02,f1=.12,loop=None):
    n=int((b-a)*SR);i=int(src*SR)
    x=song[i:i+n] if loop is None else np.resize(song[i:i+int(loop*SR)],n)
    x=x.copy();p=int(f0*SR);q=int(f1*SR);x[:p]*=np.linspace(0,1,p);x[-q:]*=np.linspace(1,0,q);j=int(a*SR);x=x[:N-j];mus[j:j+len(x)]+=x*g
for k in('coroA','coroB','coroC'):a,b=K[k];tramo(a-.01,b+.1 if k!='coroC' else b,C0-.01,.95,.01,.18 if k!='coroC' else .35)
# fondo de piano cuando no suena el coro; calla solo en el silencio de la bocina apagada
fon=filt(rd(FONDO)[:int(52.9*SR)],60,16000);h=SR//100
ev=np.sqrt(np.convolve(fon**2,np.ones(SR*2)/(SR*2),'same'));fon=fon/np.maximum(ev,.008)   # nivel parejo
vr=np.sqrt((voz[np.abs(voz)>.01]**2).mean());fo=np.zeros(N)
def piano(a,b,src,f0,f1):
    i,n=int(a*SR),int((b-a)*SR);j=int(src*SR);x=fon[j:j+n].copy();assert len(x)==n,(a,b,src);p,q=int(f0*SR),int(f1*SR)
    x[:p]*=np.linspace(0,1,p);x[-q:]*=np.linspace(1,0,q);fo[i:i+n]+=x[:N-i]*vr*10**(-10/20)
piano(0,K['coroA'][0]+.03,.42,.03,.06)
piano(K['coroA'][1],K['coroB'][0]+.03,3.7,.12,.06)
piano(K['coroB'][1],tb+.03,52.6-(tb+.03-K['coroB'][1]),.25,.03)
piano(K['silencio'][1],K['coroC'][0]+.03,.42,.03,.06)
# la voz siempre manda: baja música y efectos cuando alguien habla
h=SR//100;e=np.sqrt(np.add.reduceat(voz**2,np.arange(0,N,h))/h);e=np.convolve(np.pad(e,12,'edge'),np.ones(25)/25,'valid')[:len(e)]
duck=np.interp(np.arange(N),np.arange(len(e))*h,1-.45*np.clip(e/.05,0,1));fx*=duck
gate=np.zeros(N)
for a,b,*_ in W:gate[max(0,int((a-.05)*SR)):int((b+.03)*SR)]=1
q=SR//20;c=np.cumsum(np.pad(gate,(q,0)));gate=(c[q:]-c[:-q])/q;fx*=1-.5*gate;fo*=1-.42*gate
mus*=np.interp(np.arange(N),np.arange(len(e))*h,1-.25*np.clip(e/.05,0,1))
def out(x,f):
    x=np.tanh(x*1.25)/1.25*1.15;x=np.clip(x,-.97,.97);w=wave.open(f,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype(np.int16).tobytes());w.close()
mus*=1-.6*gate;out(voz*1.15+fx+mus+fo,O+'/con-musica.wav');out(voz*1.15+fx+fo,O+'/sin-work.wav')
# comprobación: cuánto queda la voz por encima de lo demás, palabra por palabra
r=[]
for a,b,p,_ in W:
    i,j=int(a*SR),int(b*SR)
    if j-i>SR*.08:r.append((20*np.log10(np.sqrt((voz[i:j]**2).mean()*1.3225+1e-9)/np.sqrt(((fx+mus+fo)[i:j]**2).mean()+1e-9)),p,round(a,1)))
r.sort();print('voz sobre fondo, peores:',[(round(x[0],1),*x[1:]) for x in r[:9]])
db=lambda v:round(float(20*np.log10(np.sqrt((v**2).mean())+1e-9)),1)
for a,b in((0,3),(9,27),(30.3,62),(62.9,64.2),(65,91)):i,j=int(a*SR),int(b*SR);print(a,b,'voz',db(voz[i:j]*1.15),'piano',db(fo[i:j]),'work',db(mus[i:j]))
