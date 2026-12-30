from PIL import Image,ImageDraw,ImageFont
import random
random.seed(4)
F="Poppins-Bold.ttf"; f=lambda s:ImageFont.truetype(F,s)
def cactus(d,x,y,s,c=(66,150,84),pot=(226,110,70)):
    w=s*.16
    d.rounded_rectangle([x-w,y-s*.55,x+w,y+s*.3],w,fill=c)
    for sg,h in((-1,.1),(1,-.08)):
        d.rounded_rectangle([min(x,x+sg*s*.42),y+h*s-w*.6,max(x,x+sg*s*.42),y+h*s+w*.6],w*.6,fill=c)
        d.rounded_rectangle([x+sg*s*.42-w*.6,y+h*s-s*.3,x+sg*s*.42+w*.6,y+h*s+w*.6],w*.6,fill=c)
    d.polygon([(x-s*.28,y+s*.26),(x+s*.28,y+s*.26),(x+s*.2,y+s*.6),(x-s*.2,y+s*.6)],fill=pot)
    d.ellipse([x-w*.6,y-s*.68,x+w*.6,y-s*.5],fill=(240,90,140))
def pat(fn,bg,n,s,**k):
    im=Image.new("RGB",(1024,1024),bg); d=ImageDraw.Draw(im); st=1024/n
    for i in range(n):
        for j in range(n): cactus(d,(i+.5)*st,(j+(.5 if i%2 else .2))*st+st*.1,s,**k)
    im.save(fn)
pat("t_duvet.png",(250,196,60),5,120); pat("t_duvet2.png",(70,120,200),5,120)
pat("t_wall.png",(28,84,98),6,62,c=(60,130,130),pot=(60,130,130))
def hoja(fn,w,h,tit,lin,ft,fl,col=(220,50,50)):
    im=Image.new("RGB",(w,h),(252,250,240)); d=ImageDraw.Draw(im); d.rectangle([0,0,w,int(h*.2)],fill=col); d.text((w/2,h*.1),tit,font=f(ft),fill="white",anchor="mm")
    for i,(t,q,c) in enumerate(lin): d.text((w/2,h*(.2+.8*(i+.5)/len(lin))),t,font=f(q),fill=c,anchor="mm",align="center")
    im.save(fn)
N=(25,25,30); hoja("t_permiso.png",560,784,"PERMISO",[("SENTIRSE",62,N),("COMO EN",62,N),("SU CASA",62,N),("SÍ",190,(40,150,70))],98,0)
# corazones para los calzones
im=Image.new("RGB",(512,512),(250,240,240)); d=ImageDraw.Draw(im)
for i in range(4):
    for j in range(4):
        x=64+i*128; y=64+j*128+(32 if i%2 else -10); s=26; d.ellipse([x-s*1.1,y-s,x+2,y+s*.2],fill=(225,40,60)); d.ellipse([x-2,y-s,x+s*1.1,y+s*.2],fill=(225,40,60)); d.polygon([(x-s*1.02,y-s*.2),(x+s*1.02,y-s*.2),(x,y+s)],fill=(225,40,60))
im.save("t_corazon.png")
# ciudad de dia
im=Image.new("RGB",(1024,768)); d=ImageDraw.Draw(im)
for y in range(768): k=y/768; d.line([(0,y),(1024,y)],fill=(int(95+120*k),int(170+60*k),int(235+10*k)))
for cx,cy in((200,130),(720,200)):
    for k in range(6): r=random.randint(34,60); d.ellipse([cx+k*42-r,cy+random.randint(-14,14)-r*.6,cx+k*42+r,cy+r*.6],fill=(248,250,252))
for capa,col in((0,(140,175,205)),(1,(95,130,165))):
    x=-20
    while x<1024:
        w=random.randint(70,130); h=random.randint(200,430)-capa*70; d.rectangle([x,768-h,x+w,768],fill=col)
        for yy in range(768-h+18,768,34):
            for xx in range(int(x)+12,int(x+w)-16,26): d.rectangle([xx,yy,xx+13,yy+18],fill=tuple(min(255,c+45) for c in col))
        x+=w+random.randint(0,18)
im.save("t_ciudad.png")
# grafica de la junta
im=Image.new("RGB",(1408,800),(245,247,250)); d=ImageDraw.Draw(im); d.rectangle([0,0,1408,150],fill=(25,60,130)); d.text((704,75),"JUNTA MUY IMPORTANTE",font=f(86),fill="white",anchor="mm")
P=[(120,280),(330,360),(520,310),(740,500),(930,460),(1250,690)]; d.line(P,fill=(220,50,50),width=26,joint="curve"); d.polygon([(1290,730),(1190,710),(1262,625)],fill=(220,50,50)); d.line([(90,190),(90,745),(1340,745)],fill=(60,60,70),width=10)
im.save("t_grafica.png")
im=Image.new("RGB",(400,512),(250,205,60)); d=ImageDraw.Draw(im); d.rectangle([0,0,400,120],fill=(215,40,45)); d.text((200,62),"CACTUS",font=f(84),fill="white",anchor="mm"); cactus(d,200,310,220); im.save("t_cereal.png")
im=Image.new("RGB",(256,512),(236,214,176)); d=ImageDraw.Draw(im); d.polygon([(0,512),(256,512),(190,330),(66,330)],fill=(120,110,120)); d.rectangle([66,110,190,330],fill=(250,236,205)); d.polygon([(0,0),(66,110),(66,330),(0,512)],fill=(214,188,146)); d.polygon([(256,0),(190,110),(190,330),(256,512)],fill=(214,188,146)); im.save("t_pasillo.png")
# retrato del cactus fundador
im=Image.new("RGB",(512,656),(40,60,110)); d=ImageDraw.Draw(im); d.ellipse([60,60,452,560],fill=(70,100,160)); cactus(d,256,340,330)
for sg in(-1,1): d.ellipse([256+sg*26-20,230,256+sg*26+20,270],fill="white"); d.ellipse([256+sg*26-8,244,256+sg*26+8,260],fill="black")
d.polygon([(256,330),(238,350),(256,430),(274,350)],fill=(215,40,45)); im.save("t_retrato.png")
