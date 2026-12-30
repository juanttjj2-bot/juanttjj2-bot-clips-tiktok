from PIL import Image,ImageDraw,ImageFont
import random,glob
random.seed(4)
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
pat("t_duvet.png",(250,196,60),5,120)
pat("t_wall.png",(28,84,98),6,62,c=(60,130,130),pot=(60,130,130))
im=Image.new("RGB",(512,768),(252,250,240)); d=ImageDraw.Draw(im)
import os
F="Poppins-Bold.ttf"
f=lambda s:ImageFont.truetype(F,s)
d.rectangle([0,0,512,150],fill=(220,50,50)); d.text((256,78),"RECIBO",font=f(84),fill="white",anchor="mm")
d.text((256,260),"RENTA",font=f(110),fill=(20,20,20),anchor="mm"); d.text((256,400),"$8,500",font=f(112),fill=(220,50,50),anchor="mm")
for y in(520,580,640): d.rectangle([60,y,452,y+14],fill=(180,180,180))
im.save("t_recibo.png")
def hoja(fn,w,h,tit,lin,ft,fl):
    im=Image.new("RGB",(w,h),(252,250,240)); d=ImageDraw.Draw(im); d.rectangle([0,0,w,int(h*.2)],fill=(220,50,50)); d.text((w/2,h*.1),tit,font=f(ft),fill="white",anchor="mm")
    for i,t in enumerate(lin): d.text((w/2,h*(.2+.8*(i+.5)/len(lin))),t,font=f(fl),fill=(20,20,20),anchor="mm",align="center")
    im.save(fn)
hoja("t_reglas.png",784,1024,"REGLAS",["1. NO HACER RUIDO","2. BAÑO CON CITA","3. NADA ES TUYO"],130,66)
hoja("t_turno.png",400,560,"TURNO",["87"],92,250)
