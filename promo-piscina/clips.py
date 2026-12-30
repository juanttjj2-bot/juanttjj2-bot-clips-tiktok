# Prepara el video real: estabiliza, corrige color, anima el agua y guarda el movimiento para pegar el 3D encima
import cv2,numpy as np,json,os,sys
SRC=sys.argv[1];OUT='salida/real';os.makedirs(OUT,exist_ok=True)
W,H=1080,1920;FPS=30
# nombre, inicio en la fuente, velocidad, duración, zoom, ancla x,y, ¿agua?
CL=[('a',7.05,1.0,2.0,1.12,.75,.35,1),('b',55.7,1.0,1.0,1.42,.75,.0,0),('c',65.2,1.0,1.0,1.3,.45,.0,0),('d',10.95,1.0,2.0,1.12,.7,.35,1)]
cap=cv2.VideoCapture(SRC);sf=cap.get(5);meta={}
def lee(t0,n,sp):
    a=int(t0*sf);cap.set(1,a);need=int(n/FPS*sp*sf)+3;fr=[cap.read()[1] for _ in range(need)]
    return [fr[min(need-1,round(i/FPS*sp*sf))] for i in range(n)]
for nom,t0,sp,dur,z,ax,ay,agua in CL:
    n=int(dur*FPS)+8;fr=lee(t0,n,sp);h,w=fr[0].shape[:2]
    P=[np.eye(3)]
    for a,b in zip(fr,fr[1:]):
        ga,gb=[cv2.cvtColor(x,6) for x in(a,b)];m=np.full(ga.shape,255,np.uint8)
        if agua:m[:int(h*.38)]=0
        p=cv2.goodFeaturesToTrack(ga,500,.008,9,mask=m);q,st,_=cv2.calcOpticalFlowPyrLK(ga,gb,p,None,winSize=(31,31),maxLevel=4)
        ok=st[:,0]==1;A,_=cv2.estimateAffinePartial2D(p[ok],q[ok],ransacReprojThreshold=2);P.append((np.vstack([A,[0,0,1]]) if A is not None else np.eye(3))@P[-1])
    par=np.array([[p[0,2],p[1,2],np.arctan2(p[1,0],p[0,0]),np.log(np.hypot(p[0,0],p[1,0]))] for p in P])
    pad=np.pad(par,((25,25),(0,0)),'reflect',reflect_type='odd');k=np.hanning(27);k/=k.sum();sm=np.stack([np.convolve(pad[:,i],k,'same') for i in range(4)],1)[25:-25]
    def mat(v):
        c,s=np.cos(v[2])*np.exp(v[3]),np.sin(v[2])*np.exp(v[3]);return np.array([[c,-s,v[0]],[s,c,v[1]],[0,0,1]])
    s=W/w*z;B=np.array([[s,0,-(W*z-W)*ax],[0,s,-(H*z-H)*ay],[0,0,1.]])
    mov=[]
    mid=dur*FPS/2
    Mr=B@mat(sm[int(mid)])
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    for i,f in enumerate(fr):
        T=B@mat(sm[i])@np.linalg.inv(mat(par[i]))
        g=cv2.warpAffine(f,T[:2],(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
        g=cv2.bilateralFilter(g,5,14,3)
        X=B@mat(sm[i])@np.linalg.inv(Mr);mov.append([round(float(v),5) for v in X[:2].ravel()])
        hsv=cv2.cvtColor(g,cv2.COLOR_BGR2HSV_FULL).astype(np.float32);hu,sa,va=hsv[...,0]*360/255,hsv[...,1]/255,hsv[...,2]/255
        if agua:
            pos=(np.linalg.inv(X)@np.stack([xx.ravel(),yy.ravel(),np.ones(W*H)])).reshape(3,H,W).astype(np.float32) if i%1==0 else pos
            u,v=pos[0],pos[1];t=i/FPS
            mk=((hu>188)&(hu<262)&(sa>.10)&(yy>90)).astype(np.float32)
            br=(sa<.16)&(va>.72)&(yy<H*.62)   # nubes reflejadas
            mk=np.maximum(mk,br.astype(np.float32));mk=cv2.morphologyEx(mk,cv2.MORPH_CLOSE,np.ones((25,25)));mk=cv2.morphologyEx(mk,cv2.MORPH_OPEN,np.ones((31,31)))
            nl,lb,sta,_=cv2.connectedComponentsWithStats((mk>.5).astype(np.uint8));
            if nl>1:mk=(lb==1+np.argmax(sta[1:,4])).astype(np.float32)
            mk=cv2.GaussianBlur(mk,(0,0),9)
            e=(.35+.9*yy/H)
            o1=np.sin(u*.021/e+v*.034/e+t*4.2)+.7*np.sin(-u*.033/e+v*.05/e+t*5.3+1.1*np.sin(u*.009+t))+.5*np.sin(u*.06/e+v*.021/e-t*6)
            o2=np.cos(u*.027/e-v*.031/e+t*3.7)+.6*np.sin(u*.048/e+v*.044/e+t*5)
            g=cv2.remap(g,xx+o1*4.2*e*mk,yy+o2*3.4*e*mk,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
            hsv=cv2.cvtColor(g,cv2.COLOR_BGR2HSV_FULL).astype(np.float32);hu,sa,va=hsv[...,0]*360/255,hsv[...,1]/255,hsv[...,2]/255
            bl=mk*np.clip(sa*4,0,1)
            hu=hu+bl*(np.clip(hu*.45+103,186,214)-hu)          # azul apagado -> turquesa
            va=va+bl*((np.power(va,.62)*1.02)-va);sa=sa+bl*(np.clip(sa*1.12+.03,0,.86)-sa)
            c=np.abs(np.sin(u*.017/e+1.5*np.sin(v*.021/e+t*1.6))+np.sin(v*.026/e-1.4*np.sin(u*.014/e-t*1.9)))
            ca=np.exp(-c*7)*bl;ca=ca*np.clip((yy/H-.3)*5,0,1);va=va+ca*.20;sa=sa*(1-ca*.45)
            up=mk*np.clip((.42-yy/H)*6,0,1);va=va+up*.4*(np.maximum(va,.55)-va);sa=sa+up*.35*(.5-sa);hu=hu+up*.6*(196-hu)
            gl=np.clip(o1*o2-1.75,0,1)*mk*np.clip((va-.55)*3,0,1);va=va+gl*.35;sa=sa*(1-gl*.6)
        else: mk=np.zeros((H,W),np.float32)
        nw=1-mk;sa=sa+nw*(np.clip(sa*1.32,0,.95)-sa);va=va+nw*(np.power(np.clip(va,0,1),.80)*1.03-va)
        hsv=np.stack([np.clip(hu*255/360,0,255),np.clip(sa,0,1)*255,np.clip(va,0,1)*255],-1).astype(np.uint8)
        g=cv2.cvtColor(hsv,cv2.COLOR_HSV2BGR_FULL).astype(np.float32)/255
        g=g*np.array([.95,1.0,1.05],np.float32)            # calidez
        g=g+.10*(g-.5)*(1-np.abs(2*g-1));bl=cv2.GaussianBlur(g,(0,0),1.6);g=g+.45*(g-bl)
        cv2.imwrite(f'{OUT}/{nom}_{i:03d}.jpg',np.clip(g*255,0,255).astype(np.uint8),[1,93])
    meta[nom]=mov
json.dump(meta,open(OUT+'/mov.json','w'))
