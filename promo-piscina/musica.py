# Música original: tropical house 120 BPM, 30 s, con efectos sincronizados a los cortes
import numpy as np,wave
R=44100;D=30;N=R*D;L=np.zeros((2,N+R*4));rng=np.random.default_rng(4)
def put(x,t,v=1,p=0):
    i=int(t*R);n=min(len(x),L.shape[1]-i);L[0,i:i+n]+=x[:n]*v*np.sqrt((1-p)/2)*1.41;L[1,i:i+n]+=x[:n]*v*np.sqrt((1+p)/2)*1.41
T=lambda d:np.arange(int(d*R))/R
f=lambda m:440*2**((m-69)/12)
def filt(x,lo,hi):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(X*(1/(1+(lo/np.maximum(q,1))**4))*(1/(1+(q/hi)**4)),len(x))
def kick():t=T(.35);return np.sin(2*np.pi*(48*t+28*(1-np.exp(-t*32))/6))*np.exp(-t*9)+.25*rng.normal(size=len(t))*np.exp(-t*300)
def clap():t=T(.3);return filt(rng.normal(size=len(t)),900,6500)*(np.exp(-t*22)+.6*np.exp(-np.abs(t-.012)*300))
def hat(d=.05):t=T(.2);return filt(rng.normal(size=len(t)),7000,16000)*np.exp(-t/d)
def mar(m,d=.7):t=T(d);w=f(m);return(np.sin(2*np.pi*w*t)+.45*np.sin(2*np.pi*3.93*w*t)*np.exp(-t*22)+.3*np.sin(2*np.pi*2*w*t)*np.exp(-t*9))*np.exp(-t*7)*np.minimum(1,t*500)
def steel(m,d=.9):t=T(d);w=f(m);return(np.sin(2*np.pi*w*t+1.3*np.exp(-t*8)*np.sin(2*np.pi*2.01*w*t))+.35*np.sin(2*np.pi*3.01*w*t)*np.exp(-t*12))*np.exp(-t*4.2)*np.minimum(1,t*300)
def bass(m,d):t=T(d);w=f(m);x=np.sin(2*np.pi*w*t)+.35*np.sin(4*np.pi*w*t)+.12*np.sin(6*np.pi*w*t);return np.tanh(x*1.3)*np.minimum(1,t*200)*np.minimum(1,(d-t)*60)
def saw(m,d):
    t=T(d);x=0
    for c in(-.09,-.03,.04,.1):
        w=f(m+c);x=x+2*((w*t+rng.random())%1)-1
    return x/4
def pad(ms,d,hi):t=T(d);x=filt(sum(saw(m,d) for m in ms),150,hi);return x*np.minimum(1,t*3)*np.minimum(1,(d-t)*3)
def noise(d,lo,hi,env):t=T(d);return filt(rng.normal(size=len(t)),lo,hi)*env(t)
def boom():t=T(2);return(np.sin(2*np.pi*(38*t+30*(1-np.exp(-t*9))/9))*np.exp(-t*3)*.9+filt(rng.normal(size=len(t)),40,700)*np.exp(-t*5)*2)
def crack():
    t=T(1.2);x=np.zeros(len(t))
    for i in rng.integers(2000,45000,90):x[i:i+90]+=rng.normal(size=len(x[i:i+90]))*np.linspace(1,0,len(x[i:i+90]))*rng.random()
    return filt(x,2000,12000)*np.exp(-t*1.6)
def splash(d=1.5):return noise(d,500,9000,lambda t:np.minimum(1,t*60)*np.exp(-t*3.4))+.5*noise(d,120,900,lambda t:np.exp(-t*7))
def whoosh(d=.8):
    t=T(d);return filt(rng.normal(size=len(t)),400,5000)*np.exp(-((t-d*.6)/(d*.2))**2)
CH=[[53,57,60,64],[55,59,62,65],[57,60,64,67],[60,64,67,71]];BS=[29,31,33,36] # Fmaj7 G Am C
# 0-4: fiesta ajena que se cuela por la ventana (todo apagado), golpes y tic-tac; 4-6: amanece
par=np.zeros(4*R)
for i in range(8):
    k=kick();j=int(i*.5*R);par[j:j+len(k)]+=k
    for q in(.25,.375):
        x=saw([41,41,44,39][i//2%4],.11)*np.minimum(1,(.11-T(.11))*60);j2=int((i*.5+q)*R);par[j2:j2+len(x)]+=x[:len(par)-j2]*.5
par=filt(par,30,330);par[-1500:]*=np.linspace(1,0,1500);put(par,0,.85)
put(filt(rng.normal(size=4*R),200,900)*(.6+.4*np.sin(T(4)*9)),0,.05)
for t,p in((.1,-.5),(.5,.5),(1,-.3),(1.5,.4),(2.05,-.5),(2.5,.5),(3,-.2),(3.5,.4)):put(filt(boom(),30,1200),t,.42,p)
for i in range(8):put(hat(.012),i*.5+.25,.22,.6)
for t in(1.25,1.42,3.2,3.37):put(filt(saw(65,.13)+saw(69,.13),300,1800)*np.minimum(1,(.13-T(.13))*80),t,.16,-.6)
for t0 in(4.1,4.3,4.75,4.95,5.3):
    t=T(.12);put(np.sin(2*np.pi*(2900*t+500*np.sin(2*np.pi*13*t)/13*2))*np.sin(np.pi*t/.12)**2,t0,.07,.5)
put(pad([60,64,67,72,76],2.05,2600),4,.15)
for i,mm in enumerate((72,76,79,84,79,84,88,91)):put(mar(mm,1.2),4+i*.25,.24,.4*(-1)**i)
for i in range(6):put(clap(),5+i*.125,.10+.03*i)
t=T(2);ri=filt(rng.normal(size=len(t)),800,9000)*(t/2)**2.4;put(ri,3.8,.35);put(np.sin(2*np.pi*(200*t+250*t*t))*(t/2)**2,3.8,.05)
# parte principal 6-26 (con respiro al revelar el precio) y final 26-30
SC=np.ones(L.shape[1]);LEAD=[(0,76),(.5,79),(.75,81),(1.25,79),(1.5,76),(2,74),(2.5,79),(2.75,83),(3.25,81),(3.5,79),(4,76),(4.5,81),(4.75,84),(5.25,83),(5.5,81),(6,79),(6.5,76),(6.75,79),(7.25,74),(7.5,72)]
D1=np.zeros_like(L);
def seg(a,b,full=1):
    for k in range(int((b-a)/.5)):
        t=a+k*.5
        put(kick(),t,.85);SC[int(t*R):int((t+.28)*R)]*=1-.65*np.linspace(1,0,int((t+.28)*R)-int(t*R))**1.3
        if k%2:put(clap(),t,.42)
        put(hat(),t+.25,.34,.2);put(hat(.02),t+.125,.13,-.3);put(hat(.02),t+.375,.15,.4)
S=[(6,18),(18.5,26),(26,29)]
for a,b in S:seg(a,b)
drums=L.copy();L[:]=0
def arm(a,b):
    t=a
    while t<b-.01:
        c=int((t-6)//2)%4;
        put(pad([m+12 for m in CH[c]],min(2.05,b-t+.05),3200),t,.12)
        for q in(0,.75,1.0,1.5):
            if t+q<b:[put(steel(m+12,.5),t+q,.055,(j-1.5)*.4) for j,m in enumerate(CH[c])]
        for q,d,o in((.25,.2,0),(.5,.2,12),(.75,.22,0),(1.25,.2,0),(1.5,.2,12),(1.75,.2,7)):
            if t+q<b:put(bass(BS[c]+o,d),t+q,.36)
        t+=2
arm(6,18);arm(18.5 if 0 else 20,26);arm(26,28)
put(pad([65,69,72,76],.7,2500),18,.14);[put(bass(29,.4),18.5+q,.4) for q in(0,.5,1)];put(pad([65,69,72,76],1.5,3200),18.5,.12)
for bar in(6,14,20,):
    for q,m in LEAD:
        tt=bar+q
        if tt<(18 if bar<18 else 26):put(steel(m,.9),tt,.20,.15);put(steel(m+12,.5),tt+.375,.045,-.5)
for q,m in((0,76),(.5,79),(.75,81),(1.25,84),(1.5,83),(2,84)):put(steel(m,1.4),26+q,.21,.1)
for m in(48,60,64,67,72,76,84):put(mar(m,2.2),28,.10,(m-66)/40);put(pad([60,64,67,72],.1,3000),28,0)
put(pad([60,64,67,71,72],2.3,2600),28,.11);put(bass(36,1.6),28,.3)
mus=L*SC;L[:]=0
# efectos
for t in(6,18.5):put(splash(2),t,.42);put(boom(),t,.38)
for t in(10,14,18,23,26):put(whoosh(),t-.48,.55,-.3);put(splash(.9),t,.16,.3)
for t in(8,12,13,16):put(whoosh(.5),t-.3,.35)
for i,m in enumerate((88,95,100)):put(mar(m,1.3),18.95+i*.07,.20)
for i,m in enumerate((91,96)):put(mar(m,.6),20.25+i*.08,.16);put(mar(m,.6),27.4+i*.08,.13)
fx=L.copy()
# pista solo de efectos, para mezclar con otra música
L[:]*=1
for t,p in((.1,-.5),(.5,.5),(1,-.3),(1.5,.4),(2.05,-.5),(2.5,.5),(3,-.2),(3.5,.4)):put(filt(boom(),30,1200),t,.8,p)
for t in(1.25,1.42,3.2,3.37):put(filt(saw(65,.13)+saw(69,.13),300,1800)*np.minimum(1,(.13-T(.13))*80),t,.2,-.6)
for t0 in(4.1,4.3,4.75,4.95,5.3):
    t=T(.12);put(np.sin(2*np.pi*(2900*t+500*np.sin(2*np.pi*13*t)/13*2))*np.sin(np.pi*t/.12)**2,t0,.16,.5)
y=np.tanh(L[:,:N]);w=wave.open('fx.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((y.T*32767).astype('<i2').tobytes())
x=(drums*.62+mus*1.15+fx*.8)[:,:N]
# eco corto
r=np.zeros_like(x)
for d,v in((.031,.18),(.047,.15),(.073,.12),(.113,.09),(.181,.06)):k=int(d*R);r[:,k:]+=v*(mus+fx*.5)[::-1,:N-k]
x=x+r;x=np.tanh(x/np.percentile(np.abs(x),99.7)*1.05)*.88
x[:,-int(.9*R):]*=np.linspace(1,0,int(.9*R))**1.5;x[:,:400]*=np.linspace(0,1,400)
w=wave.open('musica.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((x.T*32767).astype('<i2').tobytes())
for a,b in((0,6),(6,18),(18,26),(26,29)):print(a,b,'rms dB',round(20*np.log10(np.sqrt((x[:,a*R:b*R]**2).mean())),1))
