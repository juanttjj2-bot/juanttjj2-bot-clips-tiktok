"""Monta la voz (narrador + personajes) y saca los tiempos de cada palabra -> tiempos.json, voz.wav
Uso: python3 linea.py CARPETA_AUDIOS CARPETA_SALIDA"""
import sys,json,re,wave,subprocess,numpy as np
A,O=sys.argv[1:3]; SR=48000; V=1.05
def load(f,v=1.0):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'{A}/{f}.wav','-af',f'atempo={v}','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).copy()
N=load('n',V)
# [ini,fin,texto] en segundos del WAV original; los cortes son las pausas medidas
SEG=[(0,1.34,"En este pinche pueblo,"),(1.6,2.9,"el que se enoja se infla"),(3.02,3.96,"y sale volando."),('VOZ','senora',"¡Que no estoy enojada!"),('PAUSA',1.6,'vuela'),
(5.92,7.75,"Solo te desinflas si pides perdón."),(8.09,10.48,"Por eso hay gente que lleva tres semanas allá arriba."),(10.71,13.14,"Nadie se pierde, porque a todos les sale un hilito."),(13.36,14.2,"Quién sabe de dónde."),
(14.55,15.98,"Los novios pasean con cuerda."),(16.13,17.54,"El maestro da clase con un ancla."),(17.92,19.49,"Y en el pinche tráfico..."),(19.75,20.99,"mejor mira para arriba."),('PAUSA',.9,'trafico'),
(21.99,24.18,"Pero el más enojado es mi abuelo."),(24.4,25.74,"Lleva diez años arriba,"),(25.85,27.43,"y dicen que es por orgulloso."),(27.87,29.18,"Así que subí a reclamarle."),
(29.78,31.36,"Para subir tenía que enojarme."),(31.6,33.08,"Pensé en los que te dejan en visto."),(33.5,34.05,"Nada."),(34.46,36.57,"Pensé en los que no te regresan el túper."),('PAUSA',.85,'tic'),
(37.82,39.93,"¡El pinche túper!"),('PAUSA',1.6,'cohete'),(41.92,43.17,"Y síguenos tú también,"),(43.54,45.35,"porque mi abuelo no estaba enojado."),(45.85,47.22,"Estaba trabajando."),('PAUSA',.45,'trab'),
(48.26,50.16,"¡Los hilos los amarraba él!"),(50.34,52.88,"A cada enojado que se iba al espacio,"),(53.11,54.34,"mi abuelo lo cachaba."),(54.71,55.57,"Diez años,"),(55.88,57.02,"y nadie le dio las gracias."),('PAUSA',.6,'solo'),
(58.0,60.08,"El hilo más viejo traía un zapatito."),('PAUSA',.35,'zap'),(60.94,61.46,"Era mío."),('PAUSA',.7,'mio'),(62.08,64.11,"A los cinco años salí volando"),(64.23,65.07,"por un pinche helado."),('PAUSA',.3,'sube'),
(66.16,66.89,"Y mi abuelo,"),(66.98,68.15,"que nunca se enojaba,"),(68.85,70.7,"se enojó a propósito para alcanzarme."),('PAUSA',1.1,'cacha'),(71.7,73.44,"Le pregunté por qué nunca bajó."),('PAUSA',.9,'calla'),
('VOZ','abuelo',"Porque te enojas bien seguido, mijo."),('PAUSA',1.2,'hilos'),(75.52,76.35,"Le dije:"),(77.05,78.0,"perdóname, abuelo."),('PAUSA',.5,'abrazo'),(78.73,80.08,"Y bajamos los dos."),('PAUSA',1.35,'baja'),
(81.06,82.92,"Ese domingo comimos juntos,"),(83.11,84.19,"y nadie se enojó."),('PAUSA',.8,'tele'),(85.17,87.18,"Hasta que empezó el pinche partido."),('PAUSA',3.1,'fin')]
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
    if s[2]: W+=words(x,s[2],T,'n')
    put(x); prev=s[1]
y=np.concatenate(buf); y=np.tanh(y*1.0/.95)*.95
wave_=wave.open(f'{O}/voz.wav','wb');wave_.setnchannels(1);wave_.setsampwidth(2);wave_.setframerate(SR);wave_.writeframes((y*32767).astype(np.int16).tobytes());wave_.close()
h=SR//30; env=[round(float(np.sqrt((y[i:i+h]**2).mean())),3) for i in range(0,len(y)-h,h)]
json.dump(dict(dur=round(T,3),palabras=W,marcas=M,env=env),open(f'{O}/tiempos.json','w'),ensure_ascii=False)
print('dur',T,M)
print(' '.join(f"{w[0]:.2f}:{w[2]}" for w in W))
