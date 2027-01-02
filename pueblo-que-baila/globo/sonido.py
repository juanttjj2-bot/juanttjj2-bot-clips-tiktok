"""Mezcla. python3 globo/sonido.py globo FONDO.wav SALIDA (48k mono) -> con-musica.wav, sin-musica.wav"""
import sys,json,wave,os,numpy as np
EP,FONDO,O=sys.argv[1:4]
src=open(os.path.join(EP,'../tortuga/sonido.py')).read().split('# ---- efectos por toma')[0]
sys.argv=['x',EP,'-',FONDO,O];exec(src)
m=K
def T(x,n=0):   # segundo en que empieza la frase (n = repetición)
    f=lambda s:''.join(c for c in s.lower() if c.isalpha());q=[f(a) for a in x.split()]
    return [W[i][0] for i in range(len(W)-len(q)+1) if all(f(W[i+j][2])==a for j,a in enumerate(q))][n]
def infla(d=.35,f0=180,f1=620):   # goma que se estira + aire
    t=tt(d);u=t/d;f=f0*(f1/f0)**u*(1+.05*np.sin(2*np.pi*31*t));x=np.sin(2*np.pi*np.cumsum(f)/SR);x=np.tanh(2.2*x)*(.35+.65*u)+.7*filt(R.normal(size=len(t)),700,5000)*u;return nor(x*np.minimum(1,(d-t)/.03))
def sale(d=1.1):   # despegue: silbido que sube
    t=tt(d);f=260+1500*(t/d)**.7;return nor((.55*np.sin(2*np.pi*np.cumsum(f)/SR)+.9*filt(R.normal(size=len(t)),500,4500))*np.exp(-t*2.6)*np.minimum(1,t/.02))
def desinfla(d=1.1):   # globo que se suelta
    t=tt(d);f=520-230*t/d+70*np.sin(2*np.pi*13*t)+45*np.sin(2*np.pi*29*t);x=np.tanh(3*np.sin(2*np.pi*np.cumsum(f)/SR))*(.6+.4*np.sin(2*np.pi*37*t));return nor((filt(x,300,3800)+.5*filt(R.normal(size=len(t)),1500,6500))*np.minimum(1,np.minimum(t/.04,(d-t)/.15)))
def chifla(d):   # vapor por las orejas
    t=tt(d);return nor(filt(R.normal(size=len(t)),3000,8500)*(.55+.45*np.sin(2*np.pi*3.4*t))*np.minimum(1,np.minimum(t/.08,(d-t)/.12)))
def aire(d):
    t=tt(d);return nor(filt(R.normal(size=len(t)),150,750)*(.7+.3*np.sin(2*np.pi*.5*t))*np.minimum(1,np.minimum(t/.4,(d-t)/.4)))
def tribuna(d):
    t=tt(d);n=filt(R.normal(size=len(t)),350,1400)*(.5+.5*np.minimum(1,t/(d*.6)));return nor(n*np.minimum(1,np.minimum(t/.1,(d-t)/.15)))
def madera():return nor(golpe(95,.5)[:int(.5*SR)]+.9*filt(R.normal(size=int(.5*SR)),300,4200)*np.exp(-tt(.5)*13))
# 1 gancho
for d,f in((.5,1),(1.15,1.15),(1.9,.9)):
    pon(infla(.34,170*f,640*f),max(0,d-.5),.13);pon(sale(.8),d+.12,.2);pon(pop(260*f),d+.1,.2)
pon(whoosh(1.0,300,2600),T('y sale'),.15)
a,b=m['senora'];pon(infla(b-a,120,330),a,.05);pon(chifla(b-a),a,.045)
t0=m['vuela'][0]+.1;pon(madera(),t0,.75);pon(golpe(45,1.0),t0,.5);pon(sale(1.3),t0+.04,.22)
for i in range(7):pon(clic(),t0+.45+.12*i+.05*R.random(),.1)
pon(aire(T('Los novios')-T('Solo te')+.3),T('Solo te')-.1,.045);pon(pop(480),T('pides')+.02,.03)
t0=T('Por eso')
for i in range(3):pon(camp([2400+300*(i%2),2900],.12,.05),t0+.9+i*.55,.025)
pon(whoosh(1.6,200,1500),T('porque a todos'),.07);pon(camp([784,988,1319],.9,.07),T('Quién sabe'),.05)
t0=T('El maestro');pon(golpe(70,.5),t0+.05,.22);pon(camp([330,495],.9,.01),t0+.05,.05)
t0=T('Y en el');
for d,f in((.1,392),(.55,330),(1.0,440)):pon(filt(np.sign(np.sin(2*np.pi*f*tt(.22)))+np.sign(np.sin(2*np.pi*f*1.26*tt(.22))),250,2600)*.5,t0+d,.045)
for i,d in enumerate((.9,1.35,1.9,1.6,2.3,2.1)):pon(pop(240+30*i),t0+d+.1,.22);pon(sale(.7),t0+d+.12,.13);pon(madera(),t0+d+.1,.13)
pon(aire(1.4),T('Lleva diez')-.1,.05)
t0=T('Así que subí')
for i in range(4):pon(boing(190+15*i,.3),t0+.05+i*.449,.055)
t0=T('Para subir')
for i in range(3):pon(infla(.3,130,210),t0+.15+i*.5,.05)
t0=T('Pensé en');pon(pop(620),t0+.16,.1);pon(camp([1568],.3,.02),t0+.5,.05);pon(camp([1568],.3,.02),t0+.68,.05)
pon(pop(620),T('Pensé en',1)+.16,.1);t0=m['tic'][0]
for i in range(4):pon(clic(),t0+.1+i*.185,.09)
pon(rumor(.85,35,110),t0,.28);pon(infla(.85,90,240),t0,.05)
t0=T('El pinche túper');pon(infla(.5,150,760),t0-.02,.1);pon(chifla(1.8),t0+.2,.045);pon(rumor(1.9,30,90),t0,.1)
t0=m['cohete'][0]+.08;pon(golpe(42,1.3),t0,.7);pon(sale(1.5),t0,.34);pon(whoosh(1.4,300,5000),t0+.05,.2)
t0=T('Y síguenos');pon(pop(500),t0+.05,.06);pon(clic(),t0+.79,.2);pon(camp([1319,1760],.9,.09),t0+.86,.11)
pon(aire(T('A cada')-T('porque mi')),T('porque mi'),.04);pon(camp([523,659],.9,.1),T('Estaba trabajando'),.045)
t0=T('Los hilos');pon(whoosh(1.8,150,2600),t0-.05,.10);pon(camp([392,523,659,784,1047],2.4,.12),t0+.1,.1)
t0=T('A cada');ch=T('lo cachaba')+.12
for i in range(5):pon(whoosh(.3,500,2600),t0+.3+i*.42,.05)
pon(sale(1.4),t0+.32,.06);pon(whoosh(.5,200,1500),t0+.15,.08);pon(boing(150,.6),ch,.17);pon(pop(300),ch,.12)
pon(aire(2.4),T('Diez años',1),.045)
t0=T('El hilo');pon(camp([1319,1568,1976],2.2,.26),t0+.8,.05);pon(camp([880,1175],2,.2),m['mio'][0],.05)
t0=T('A los cinco');pon(camp([988,1319],1.4,.12),t0-.05,.05);pon(squish(.3),t0+1.03,.13);v=T('salí volando');pon(infla(.32,260,900),v-.28,.1);pon(sale(.8),v+.12,.12)
t0=T('por un pinche');pon(pop(210),t0+.42,.16);pon(squish(.25),t0+.42,.08)
t0=T('se enojó');pon(infla(.4,120,520),t0+.65,.1);pon(golpe(48,.8),t0+1.1,.28);pon(sale(1.0),t0+1.1,.14)
t0=m['cacha'][0];pon(pop(340),t0+.13,.14);pon(camp([659,784,988,1319],2.2,.13),t0+.2,.09)
pon(aire(3.2),T('Le pregunté'),.035)
t0=m['hilos'][0]
for i in range(6):pon(clic(),t0+.12+i*.07,.07)
pon(camp([523,440],.5,.14),t0+.45,.08)
pon(camp([523,659,784],2,.2),T('perdóname'),.05)
t0=T('Y bajamos');pon(desinfla(m['baja'][0]-t0),t0,.07);b0=m['baja'][0]+.23;pon(golpe(55,.7),b0,.45);pon(madera(),b0,.16);pon(camp([523,659,784,1047],1.8,.08),b0+.2,.1)
t0=T('Ese domingo')
for d in(.3,.8,1.35,1.9,2.4):pon(camp([2600+200*R.random(),3900],.16,.01),t0+d,.022)
t0=m['tele'][0];pon(clic(),t0+.05,.15);pon(rumor(.8,35,100),t0,.18);t1=T('Hasta que');pon(tribuna(m['fin'][0]-t1+.3),t1,.045)
F=m['fin'][0]
for i,d in enumerate((.35,.5,.1,.62,.75)):pon(infla(.28,150+25*i,600+50*i),F+d,.17);pon(sale(.7),F+d+.42,.13)
for i in range(5):pon(madera(),F+1.4+i*.17,.5);pon(golpe(48-2*i,.8),F+1.4+i*.17,.28);pon(sale(1.1),F+1.42+i*.17,.14)
fx=fx[:N]
fon=filt(rd(FONDO)[:int(52.9*SR)],60,16000);ev=np.sqrt(np.convolve(fon**2,np.ones(SR*2)/(SR*2),'same'));fon=fon/np.maximum(ev,.008)
vr=np.sqrt((voz[np.abs(voz)>.01]**2).mean());fo=np.zeros(N)
def piano(a,b,s0,f0,f1,db):
    # si el tramo es más largo que la pista, se empalma con un fundido
    while b-a>50-s0:
        c=a+50-s0;piano(a,c,s0,f0,.6,db);a,s0,f0=c-.6,.42,.6
    i,n=int(a*SR),int((b-a)*SR);j=int(s0*SR);x=fon[j:j+n].copy();assert len(x)==n;p,q=int(f0*SR),int(f1*SR);x[:p]*=np.linspace(0,1,p);x[-q:]*=np.linspace(1,0,q);x=x[:N-i];fo[i:i+len(x)]+=x*vr*10**(db/20)
c1=m['tic'][0];c2=T('El hilo');c3=m['tele'][0]
piano(0,c1+.15,.42,.03,.3,-10);piano(m['cohete'][0]+.3,c2,.42,.5,.7,-10.5);piano(c2-.5,T('Ese domingo'),16.0,.6,.6,-11.5);piano(T('Ese domingo')-.5,c3+.1,.42,.4,.2,-10);piano(m['fin'][0]+1.3,D['dur'],.42,.1,.35,-9)
h=SR//100;e=np.sqrt(np.add.reduceat(voz**2,np.arange(0,N,h))/h);e=np.convolve(np.pad(e,12,'edge'),np.ones(25)/25,'valid')[:len(e)]
duck=np.interp(np.arange(N),np.arange(len(e))*h,1-.5*np.clip(e/.05,0,1));fx*=duck
gate=np.zeros(N)
for a,b,*_ in W:gate[max(0,int((a-.05)*SR)):int((b+.03)*SR)]=1
q=SR//20;c=np.cumsum(np.pad(gate,(q,0)));gate=(c[q:]-c[:-q])/q;fx*=1-.5*gate;fo*=1-.42*gate
def out(x,f):
    x=np.tanh(x*1.25)/1.25*1.15;x=np.clip(x,-.97,.97);w=wave.open(f,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype(np.int16).tobytes());w.close()
out(voz*1.15+fx+fo,O+'/con-musica.wav');out(voz*1.15+fx,O+'/sin-musica.wav')
r=[]
for a,b,p,_ in W:
    i,j=int(a*SR),int(b*SR)
    if j-i>SR*.08:r.append((20*np.log10(np.sqrt((voz[i:j]**2).mean()*1.3225+1e-9)/np.sqrt(((fx+fo)[i:j]**2).mean()+1e-9)),p,round(a,1)))
r.sort();print('voz sobre fondo, peores:',[(round(float(x[0]),1),*x[1:]) for x in r[:12]])
