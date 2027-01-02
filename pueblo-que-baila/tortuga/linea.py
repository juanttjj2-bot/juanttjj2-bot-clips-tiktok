"""Monta la voz (narrador + personajes) y saca los tiempos de cada palabra -> tiempos.json, voz.wav
Uso: python3 linea.py CARPETA_AUDIOS CARPETA_SALIDA"""
import sys,json,re,wave,subprocess,numpy as np
A,O=sys.argv[1:3]; SR=48000; V=1.06
def load(f,v=1.0):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'{A}/{f}.wav','-af',f'atempo={v}','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).copy()
N=load('n',V)
# [ini,fin,texto] en segundos del WAV original; los cortes son las pausas medidas
SEG=[(0,3.48,"En este pinche pueblo, a las ocho en punto, el piso hace..."),('CORO',5.22,'coroA'),
(6.5,9.85,"Y todos salimos volando. Los científicos dijeron que era un temblor."),(10.11,11.87,"Pero un temblor no trae ritmo."),
(12.11,19.43,"Aquí ya nos acostumbramos. La sopa se come con casco. Las camas llevan cinturón. Y el pinche panadero ya ni reparte el pan: lo avienta."),('VOZ','pa',"¡Va el paaaaan!"),
(21.46,24.24,"La regla es fácil: si bailas, te quedas en el piso."),(24.53,26.24,"Si no bailas..."),('CORO',2.61,'coroB'),
(28.26,30.78,"Adiós. Y yo no sé bailar."),(31.08,33.92,"Llevo cuarenta días cayendo en la misma pinche alberca."),('VOZ','sa',"Tu toalla, Beto."),
(35.96,39.71,"Mi abuela, en cambio, nunca ha volado. Ni una sola vez."),(39.99,40.81,"Sospechoso."),(41.11,42.7,"Así que la seguí hasta su sótano."),
(42.94,45.76,"Y síguenos tú también, porque lo que había ahí abajo..."),(46.2,47.33,"no era un sótano."),(47.62,49.25,"Era un pinche ojo."),(49.7,50.53,"Gigante."),(50.98,51.82,"Y me parpadeó."),
(52.14,55.32,"¡El pueblo entero está construido encima de una tortuga!"),(55.63,56.47,"Se llama Tomasa."),(56.75,62.23,"Y mi abuela le pone música desde hace cincuenta años. Entonces hice lo más tonto de mi vida:"),(62.51,63.43,"le apagué la bocina."),('PAUSA',1.5,'silencio'),
(65.46,66.25,"Silencio."),(66.68,67.61,"Por fin, paz."),(67.89,68.82,"El alcalde lloró."),(69.11,71.19,"El panadero entregó un pan... en la mano."),(71.46,72.99,"Pero mi abuela se puso pálida."),
('VOZ','ab',"¡Ay, mijo! La música no era para que bailara... | ¡Era para que no caminara!"),
(75.01,76.97,"Y Tomasa... se levantó."),(77.2,81.27,"Cruzó el río, cruzó la frontera, ¡y cruzó el pinche mar!"),('PAUSA',.9,'mar'),
(82.3,84.0,"Ya le volvimos a poner su canción."),(84.28,86.35,"Pero amanecimos en Japón."),(86.72,89.25,"Y mañana, a las ocho en punto..."),('CORO',6.0,'coroC')]
def sil(x,th=.012,d=.09):
    h=SR//100; e=np.sqrt(np.add.reduceat(x**2,np.arange(0,len(x),h))/h); q=e<th; r=[];i=0
    while i<len(q):
        if q[i]:
            j=i
            while j<len(q) and q[j]: j+=1
            if (j-i)*.01>=d and i>0 and j<len(q): r.append((i*.01,j*.01))
            i=j
        else: i+=1
    return r
def syl(w): return max(1,len(re.findall(r'[aeiouáéíóúü]+',w.lower())))+.35
def words(x,text,t0,who):
    """reparte por sílabas; los signos se anclan a la pausa real más cercana"""
    vz=np.where(np.abs(x)>.02)[0]; lead=max(0,vz[0]/SR-.03); D=min(len(x)/SR,vz[-1]/SR+.05); ph=[p.split() for p in re.split(r'(?<=[,.:!|])\s+',text.replace(' |','|'))if p.strip()]
    S=[sum(map(syl,p)) for p in ph]; tot=sum(S); ss=sil(x); st=[lead];en=[]; ac=0
    for k in range(len(ph)-1):
        ac+=S[k]; g=lead+ac/tot*(D-lead)
        c=[s for s in ss if abs((s[0]+s[1])/2-g)<(1.5 if ph[k][-1].endswith(('...','|')) else .36) and s[0]>st[-1]+.09*S[k]]
        if c: b=max(c,key=lambda s:(s[1]-s[0])-abs((s[0]+s[1])/2-g)*.9); en.append(b[0]);st.append(b[1])
        else: en.append(g);st.append(g)
    en.append(D); out=[]
    for p,a,b in zip(ph,st,en):
        q=sum(map(syl,p)); t=a
        for w in p:
            d=(b-a)*syl(w)/q; out.append([round(t0+t,3),round(t0+t+d,3),w.replace('|',''),who]); t+=d
    return out
T=0;buf=[];W=[];M={};prev=None
def put(x):
    global T; buf.append(x);T+=len(x)/SR
z=lambda s:put(np.zeros(int(s*SR),np.float32))
for s in SEG:
    if isinstance(s[0],str):
        if s[0]=='VOZ':
            z(.12); x=load(s[1],1.0); e=np.where(np.abs(x)>.015)[0]; x=x[e[0]:e[-1]]
            x*=.115/np.sqrt((x[np.abs(x)>.02]**2).mean()); M[s[1]]=[round(T,3),round(T+len(x)/SR,3)]; W+=words(x,s[2],T,s[1]); put(x); z(.18)
        else: M[s[2]]=[round(T,3),round(T+s[1],3)]; z(s[1])
        prev=None; continue
    if prev is not None: z(min(.3,(s[0]-prev))/V)
    x=N[int(s[0]/V*SR):int(s[1]/V*SR)].copy(); x*=.115/np.sqrt((N[np.abs(N)>.02]**2).mean())
    f=int(.006*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    W+=words(x,s[2],T,'n'); put(x); prev=s[1]
y=np.concatenate(buf); y=np.tanh(y*1.0/.95)*.95
wave_=wave.open(f'{O}/voz.wav','wb');wave_.setnchannels(1);wave_.setsampwidth(2);wave_.setframerate(SR);wave_.writeframes((y*32767).astype(np.int16).tobytes());wave_.close()
h=SR//30; env=[round(float(np.sqrt((y[i:i+h]**2).mean())),3) for i in range(0,len(y)-h,h)]
json.dump(dict(dur=round(T,3),palabras=W,marcas=M,env=env),open(f'{O}/tiempos.json','w'),ensure_ascii=False)
print('dur',T,M)
print(' '.join(f"{w[0]:.2f}:{w[2]}" for w in W))
