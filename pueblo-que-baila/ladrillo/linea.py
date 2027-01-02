"""Monta la voz (narrador + personajes) y saca los tiempos de cada palabra -> tiempos.json, voz.wav
Uso: python3 linea.py CARPETA_AUDIOS CARPETA_SALIDA"""
import sys,json,re,wave,subprocess,numpy as np
A,O=sys.argv[1:3]; SR=48000; V=1.05
def load(f,v=1.0):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'{A}/{f}.wav','-af',f'atempo={v}','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).copy()
N=load('n',V)
# [ini,fin,texto] en segundos del WAV original; los cortes son las pausas medidas
SEG=[(0,3.22,"En este pinche pueblo, cada mentira te pone un ladrillo en la cabeza."),(3.44,4.78,"Y este es el alcalde."),('PAUSA',1.15,'avion'),
('VOZ','alcalde',"¡Yo jamás he robado!"),('PAUSA',1.7,'castigo'),
(6.72,8.52,"Aquí nadie se salva."),(8.60,12.25,"Mi amigo Nico trae quince, y todos son de la misma mentira."),('VOZ','nico',"¡Ya voy llegando!"),('PAUSA',1.15,'nico16'),
(14.18,16.3,"Las puertas miden diez metros."),(16.53,17.92,"El pinche peluquero renunció."),(18.17,20.72,"Y en las bodas, cuando dicen «para siempre»..."),(20.9,22.1,"todos se ponen casco."),
(22.42,24.56,"Yo solo traigo tres, porque casi no miento."),('PAUSA',.95,'cuarto'),(25.53,26.14,"Bueno..."),(26.31,26.95,"cuatro."),
(27.25,28.9,"Pero mi abuela no trae ni uno."),(29.12,29.52,"Cero."),(29.71,31.84,"Nadie es tan pinche honesto."),
(32.06,33.62,"Así que esa noche la seguí."),(34.13,37.42,"Y síguenos tú también, porque lo que escondía no era una mentira."),(37.65,39.1,"Eran miles."),('PAUSA',.35,'miles'),
(40.32,41.32,"Se quitó el chongo..."),(41.55,43.25,"¡y ahí traía el pinche ladrillo!"),(43.97,44.62,"Lo sacó,"),(44.86,45.99,"le puso cemento"),(46.15,47.5,"y lo pegó en la pared."),('PAUSA',.35,'pegado'),
(48.38,50.9,"Nuestra casa entera estaba hecha de sus mentiras."),('PAUSA',.5,'casa'),(51.82,52.75,"Me acerqué a leerlos."),('PAUSA',1.0,'l1'),
('VOZ','ab1',"Ya cené, mijo."),('PAUSA',1.25,'l2'),('VOZ','ab2',"No tengo frío."),('PAUSA',1.25,'l3'),('VOZ','ab3',"No me duele nada."),('PAUSA',1.0,'l4'),
(54.86,55.62,"Y hasta abajo,"),(56.17,57.35,"el más viejo de todos."),(58.44,59.94,"El que sostenía la casa."),(59.98,60.42,"Decía:"),('PAUSA',1.0,'dec'),
(62.12,63.25,"«Tu mamá anda de viaje»."),('PAUSA',1.9,'mama'),
(65.18,67.55,"Mi abuela me preguntó si estaba llorando."),('PAUSA',.45,'pre'),(68.9,69.66,"Le dije que no."),('PAUSA',1.9,'ultimo'),
(71.66,73.3,"Pinche ladrillo."),(73.66,74.84,""),('PAUSA',3.4,'fin')]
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
