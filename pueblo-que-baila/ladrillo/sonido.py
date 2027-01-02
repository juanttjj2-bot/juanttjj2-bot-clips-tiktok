"""Mezcla. python3 ladrillo/sonido.py ladrillo FONDO.wav SALIDA (48k mono) -> con-musica.wav, sin-musica.wav"""
import sys,json,wave,os,numpy as np
EP,FONDO,O=sys.argv[1:4]
# reutiliza los instrumentos del episodio 1 (todo lo anterior a «efectos por toma»)
src=open(os.path.join(EP,'../tortuga/sonido.py')).read().split('# ---- efectos por toma')[0]
sys.argv=['x',EP,'-',FONDO,O];exec(src)
m=K
def ladr(f=1.0,d=.5):   # golpe de ladrillo de juguete: madera hueca + clac
    t=tt(d);x=np.sin(2*np.pi*(150*f*t-60*f*t*t))*np.exp(-t*17)+.55*np.sin(2*np.pi*430*f*t)*np.exp(-t*42)+.5*filt(R.normal(size=len(t)),900,6500)*np.exp(-t*70)+.5*np.sin(2*np.pi*70*t)*np.exp(-t*9)
    return nor(x)
def silba(d=.45):
    t=tt(d);f=1500-1900*t;return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/d)**.7
def cae(t,g=.5,f=1.0,s=.05):pon(silba(.34),t-.34,s);pon(ladr(f),t,g)
def pasos(a,b,p,g=.07):
    x=a
    while x<b:pon(ladr(.6+.1*R.random(),.15),x,g);x+=p
def motor(d):
    t=tt(d);e=np.exp(-((t-d*.62)/.42)**2);f=170-55*np.tanh((t-d*.62)*5);return nor((filt(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)),80,1400)+.8*filt(R.normal(size=len(t)),200,3500))*e)
def grillos(d):
    t=tt(d);c=(np.sin(2*np.pi*3.1*t)>.2)*(np.sin(2*np.pi*27*t)>0);return filt(np.sin(2*np.pi*4300*t)*c,3000,6000)*np.minimum(1,np.minimum(t/.4,(d-t)/.4))
def viento(d):
    t=tt(d);return nor(filt(R.normal(size=len(t)),200,900)*(.6+.4*np.sin(2*np.pi*.7*t))*np.minimum(1,np.minimum(t/.3,(d-t)/.3)))
# gancho
for d,f in((.28,1),(.92,1.12),(1.5,.9)):cae(d,.62,f)
for a in(.62,1.2):pon(whoosh(.25,500,4000),a,.09)
pasos(T('ladrillo en'),T('Y este'),.2,.10)
t0=T('Y este');pon(whoosh(1.6,200,3200),t0+.3,.2);pon(crujido(),t0+.3,.03);pon(motor(1.7),t0+1.1,.28);pon(crujido(),t0+1.9,.035)
k=m['castigo'][0]
for i in range(10):pon(ladr(1.25-.05*i,.3),k+.08+i*.085,.33)
pon(golpe(42,1.3),k+.86,.75);pon(ladr(.6,.8),k+.86,.4);pon(rumor(.8,30,140),k+.86,.22)
cae(T('Aquí nadie')+.95,.36,1.2);pon(camp([1760],.25,.02),T('Aquí nadie')+1.1,.03)
pon(whoosh(1.4,200,1800),T('y todos son'),.10)
pon(camp([1319,1319],.2,.16),m['nico'][0]-.1,.05);cae(m['nico16'][0]+.32,.55,.95)
t0=T('Las puertas');pon(crujido(),t0+.05,.07);pon(rumor(.6,40,200),t0+.1,.12);pasos(t0+.5,t0+2.2,.37,.1)
t0=T('El pinche peluquero')
for i in range(4):pon(clic(),t0+.06+i*.14,.12)
pon(whoosh(.5,500,5000),t0+.62,.1);pon(camp([3100,3900],.5,.05),t0+1.28,.06)
t0=T('Y en las');pon(camp([523,659,784],1.6,.16),t0+.1,.07);pon(camp([784,988,1175],1.6,.14),T('para siempre'),.06)
t0=T('todos se')-.1
for i in range(7):pon(pop(420+45*i),t0+.1+i*.07,.14)
for d,f in((.95,1),(1.12,1.1),(1.2,.9),(1.3,1.05)):cae(t0+d,.3,f,.03)
cae(m['cuarto'][0]+.26,.6)
pon(pop(300),T('Bueno')+.05,.05);pon(pop(520),T('cuatro')+.02,.07)
pasos(T('Pero mi abuela'),T('Cero'),.45,.05);pon(whoosh(.3,500,4500),T('Cero')-.1,.14);pon(camp([1568,2093],.9,.05),T('Cero')+.05,.06)
# noche
n0=T('Así que esa');n1=T('Se quitó');pon(grillos(n1-n0+6.5),n0,.022);pasos(n0+.1,T('Y síguenos'),.42,.05)
t0=T('Y síguenos');pon(pop(500),t0+.05,.06);pon(clic(),t0+.72,.2);pon(camp([1319,1760],.9,.09),t0+.8,.12)
pon(rumor(1.6,30,80),T('Eran miles'),.045);pasos(T('porque lo'),T('no era'),.46,.03)
t0=T('Se quitó');pon(squish(.4),t0+.45,.06);pon(pop(640),t0+.95,.16)
t0=T('y ahí');pon(camp([392,523,659,1047],1.5,.045),t0,.12);pon(whoosh(.3,400,4000),t0-.08,.12);pon(boing(190,.4),T('pinche ladrillo')+.02,.1)
t0=T('Lo sacó');pon(ladr(1.3,.2),t0+.1,.15);t0=T('le puso');pon(squish(1.0),t0+.1,.13)
pon(ladr(.8),T('y lo pegó')+.62,.5)
t0=T('Nuestra casa');pon(whoosh(2.2,120,2400),t0-.05,.2);pon(camp([262,330,392,523,659,784],3,.16),t0+.5,.10)
# recuerdos
for x in('l1','l2','l3'):pon(camp([880,1175],1.6,.12),m[x][0]-.05,.045);pon(whoosh(.5,300,2500),m['ab'+x[1]][0]-.4,.07)
pon(ladr(1.5,.2),m['ab1'][0]+.55,.07);pon(viento(2.0),m['ab2'][0]-.2,.07)
for i in range(5):pon(ladr(2.2,.06),m['ab2'][0]+.9+i*.09,.03)
pon(squish(.3),m['ab3'][0]-.4,.05)
pon(rumor(2.6,28,70),T('El que sostenía'),.08);pon(whoosh(1.6,120,1200,False),T('Y hasta abajo'),.08)
pon(golpe(38,1.6),T('Decía')+.35,.2)
pon(camp([659,587,494],2.2,.34),m['mama'][0]+.1,.05)
pon(grillos(m['ultimo'][1]-m['mama'][1]),m['mama'][1],.02)
DU=m['ultimo'][0]+1.0;cae(DU,.8,.92,.06);pon(golpe(50,.6),DU,.3)
t0=m['fin'][0];pon(ladr(.85),t0+.6,.55);pon(camp([392,494,587,784,988,1175],3,.13),t0+.95,.13);pon(whoosh(1.8,120,2000),t0+1.0,.12)
for i in range(5):pon(camp([2600+260*((i*3)%4),3100],.18,.05),t0+1.6+i*.33,.022)
fx=fx[:N]
# piano parejo de fondo; más bajito en los recuerdos, callado antes del último ladrillo
fon=filt(rd(FONDO)[:int(52.9*SR)],60,16000);ev=np.sqrt(np.convolve(fon**2,np.ones(SR*2)/(SR*2),'same'));fon=fon/np.maximum(ev,.008)
vr=np.sqrt((voz[np.abs(voz)>.01]**2).mean());fo=np.zeros(N)
def piano(a,b,src,f0,f1,db):
    i,n=int(a*SR),int((b-a)*SR);j=int(src*SR);x=fon[j:j+n].copy();assert len(x)==n,(a,b,src,len(x),n);p,q=int(f0*SR),int(f1*SR);x[:p]*=np.linspace(0,1,p);x[-q:]*=np.linspace(1,0,q);x=x[:N-i];fo[i:i+len(x)]+=x*vr*10**(db/20)
c1=T('Así que esa');c2=m['casa'][1]
piano(0,c1,.42,.03,.5,-10);piano(c1-.45,c2,3.7,.5,.7,-11.5);piano(c2-.5,m['ultimo'][0]+.1,20.0 if 20+m['ultimo'][0]-c2+.7<52.5 else 52.4-(m['ultimo'][0]-c2+.7),.6,.25,-12);piano(m['fin'][0]-2.2,D['dur'],.42,.6,.9,-9)
h=SR//100;e=np.sqrt(np.add.reduceat(voz**2,np.arange(0,N,h))/h);e=np.convolve(np.pad(e,12,'edge'),np.ones(25)/25,'valid')[:len(e)]
duck=np.interp(np.arange(N),np.arange(len(e))*h,1-.45*np.clip(e/.05,0,1));fx*=duck
gate=np.zeros(N)
for a,b,*_ in W:gate[max(0,int((a-.05)*SR)):int((b+.03)*SR)]=1
q=SR//20;c=np.cumsum(np.pad(gate,(q,0)));gate=(c[q:]-c[:-q])/q;fx*=1-.45*gate;fo*=1-.42*gate
def out(x,f):
    x=np.tanh(x*1.25)/1.25*1.15;x=np.clip(x,-.97,.97);w=wave.open(f,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype(np.int16).tobytes());w.close()
out(voz*1.15+fx+fo,O+'/con-musica.wav');out(voz*1.15+fx,O+'/sin-musica.wav')
r=[]
for a,b,p,_ in W:
    i,j=int(a*SR),int(b*SR)
    if j-i>SR*.08:r.append((20*np.log10(np.sqrt((voz[i:j]**2).mean()*1.3225+1e-9)/np.sqrt(((fx+fo)[i:j]**2).mean()+1e-9)),p,round(a,1)))
r.sort();print('voz sobre fondo, peores:',[(round(x[0],1),*x[1:]) for x in r[:10]])
