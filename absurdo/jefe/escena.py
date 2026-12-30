import bpy, math, sys, glob, json, os, random, time
from mathutils import Vector as V, Matrix as M, Quaternion as Q
W=os.path.dirname(os.path.abspath(__file__))+"/"
args=dict(a.split("=") for a in sys.argv[1:] if "=" in a)
FPS=30
# (nombre, segundo en que empieza)
CORTES=[("jefe",0),("sonrie",2.75),("trabaja",4.9),("error",6.4),("permiso",8.75),("tres",10.9),("pijama",12.05),("pantufla",14.05),("empuja",15.25),("junto",16.95),("pregunta",18.5),("tapate",19.75),("apaga",20.9),("reglas",23.15),("cactus",24.9),("dos",27.8),
 ("calzon",30.35),("bano",32.6),("entra",33.95),("ocupado",35.25),("sigue",36.7),("desayuno",38.05),("junta",40.6),("bata",43.9),("sienta",46.0),("sillon",48.2),("callados",50.3),("ojos",51.9),("susurro",54.9),("ahora",58.4),("llega",60.5),("camas",62.05),("porque",64.2)]
TOTAL=1981
_c=[round(t*FPS) for _,t in CORTES]+[TOTAL]; SHOTS=[(n,_c[i],_c[i+1]) for i,(n,_) in enumerate(CORTES)]
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; VL=bpy.context.view_layer

random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; VL=bpy.context.view_layer

# ---------- materiales y piezas ----------
MATS={}
def mat(name,col=(.8,.8,.8),rough=.6,img=None,scale=(1,1),emit=0,metal=0):
    if name in MATS: return MATS[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value=(*col,1); b.inputs["Roughness"].default_value=rough; b.inputs["Metallic"].default_value=metal
    if emit: b.inputs["Emission Color"].default_value=(*col,1); b.inputs["Emission Strength"].default_value=emit
    if img:
        t=nt.nodes.new("ShaderNodeTexImage"); t.image=bpy.data.images.load(W+img); mp=nt.nodes.new("ShaderNodeMapping"); tc=nt.nodes.new("ShaderNodeTexCoord")
        mp.inputs["Scale"].default_value=(*scale,1); nt.links.new(tc.outputs["UV"],mp.inputs[0]); nt.links.new(mp.outputs[0],t.inputs[0]); nt.links.new(t.outputs[0],b.inputs["Base Color"])
    MATS[name]=m; return m
NOMC=("EXT","INT","BED","BD2","OFI","OFW","DES","COP","JUN")
for n_ in NOMC: globals()[n_]=bpy.data.collections.new(n_); S.collection.children.link(globals()[n_])
def link(o,c): c.objects.link(o); return o
def box(c,m,x0,x1,y0,y1,z0,z1,bev=.012,rot=None):
    me=bpy.data.meshes.new("b"); hx,hy,hz=(x1-x0)/2,(y1-y0)/2,(z1-z0)/2
    vs=[(sx*hx,sy*hy,sz*hz) for sx in(-1,1) for sy in(-1,1) for sz in(-1,1)]
    me.from_pydata(vs,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)])
    uv=me.uv_layers.new()
    for p in me.polygons:
        n=p.normal
        for li in p.loop_indices:
            co=V(vs[me.loops[li].vertex_index])
            uv.data[li].uv=(co.x+co.y,co.z) if abs(n.z)<.5 else (co.x,co.y)
    o=link(bpy.data.objects.new("b",me),c); o.location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); me.materials.append(m)
    if rot: o.rotation_euler=rot
    if bev:
        b=o.modifiers.new("b","BEVEL"); b.width=min(bev,hx*.45,hy*.45,hz*.45); b.segments=2
        for p in me.polygons: p.use_smooth=True
        o.modifiers.new("n","WEIGHTED_NORMAL")
    return o
def ball(c,m,p,s,seg=24):
    import bmesh
    me=bpy.data.meshes.new("s"); bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2,radius=1); bm.to_mesh(me); bm.free()
    for q in me.polygons: q.use_smooth=True
    me.materials.append(m); o=link(bpy.data.objects.new("s",me),c); o.location=p; o.scale=s if hasattr(s,"__len__") else (s,)*3; return o
def cyl(c,m,p,r,h,r2=None,seg=28):
    import bmesh
    me=bpy.data.meshes.new("c"); bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=h); bm.to_mesh(me); bm.free()
    for q in me.polygons: q.use_smooth=len(q.vertices)==4
    me.materials.append(m); o=link(bpy.data.objects.new("c",me),c); o.location=(p[0],p[1],p[2]+h/2); return o
def tube(c,m,pts,r,cyclic=False,flat=None):
    cu=bpy.data.curves.new("t","CURVE"); cu.dimensions="3D"; sp=cu.splines.new("NURBS"); sp.points.add(len(pts)-1)
    for q,p in zip(sp.points,pts): q.co=(*p,1)
    sp.use_endpoint_u=True; sp.use_cyclic_u=cyclic; sp.order_u=4; cu.bevel_depth=r; cu.bevel_resolution=5; cu.materials.append(m)
    o=link(bpy.data.objects.new("t",cu),c); return o

# ---------- exterior ----------
white=mat("white",(.86,.85,.82),.55); wall=mat("wall",(.93,.62,.42),.7); trim=white
door=mat("door",(.05,.36,.38),.4); roof=mat("roof",(.30,.12,.10),.8); grass=mat("grass",(.22,.42,.12),.95); path=mat("path",(.62,.60,.57),.9)
glass=mat("glass",(.07,.12,.2),.12); wood=mat("wood",(.36,.19,.09),.55); gold=mat("gold",(.8,.55,.15),.3,metal=1); red=mat("red",(.75,.03,.04),.3)
leaf=mat("leaf",(.13,.33,.1),.9); leaf2=mat("leaf2",(.2,.42,.13),.9); cact=mat("cact",(.12,.36,.16),.7); pot=mat("pot",(.72,.27,.12),.7); pink=mat("pink",(.9,.2,.4),.5)
box(EXT,grass,-40,40,-40,40,-.3,-.02,0)
for i in range(9): box(EXT,path,-.75,.75,-2.15-i*1.05,-1.15-i*1.05,-.05,.0)
box(EXT,path,-40,40,-14,-11.8,-.05,.0)
box(EXT,mat("road",(.16,.16,.18),.9),-40,40,-22,-14.2,-.05,-.015,0)
def cactus(c,x,y,z,s):
    cyl(c,pot,(x,y,z),.16*s,.24*s,.2*s); cyl(c,cact,(x,y,z+.2*s),.09*s,.5*s); ball(c,cact,(x,y,z+.7*s),(.09*s,)*3)
    for sg,h in((-1,.42),(1,.52)):
        tube(c,cact,[(x,y,z+h*s),(x+sg*.12*s,y,z+h*s),(x+sg*.2*s,y,z+h*s),(x+sg*.2*s,y,z+(h+.1)*s),(x+sg*.2*s,y,z+(h+.2)*s)],.055*s); ball(c,cact,(x+sg*.2*s,y,z+(h+.2)*s),.055*s)
    ball(c,pink,(x,y,z+.8*s),(.06*s,.06*s,.04*s))
def window(c,x,y,z,w=1.1,h=1.3,gm=glass,shut=door):
    box(c,trim,x-w/2-.1,x+w/2+.1,y-.07,y,z-.1,z+h+.12); box(c,gm,x-w/2,x+w/2,y-.085,y-.02,z,z+h,0)
    box(c,trim,x-.025,x+.025,y-.11,y-.05,z,z+h); box(c,trim,x-w/2,x+w/2,y-.11,y-.05,z+h*.5-.025,z+h*.5+.025); box(c,trim,x-w/2-.16,x+w/2+.16,y-.17,y,z-.16,z-.08)
    if shut:
        for sg in(-1,1): box(c,shut,x+sg*(w/2+.32)-.2,x+sg*(w/2+.32)+.2,y-.07,y,z-.08,z+h+.08)
# casa con vano de puerta (x -.5..5, z .16..2.3), pared en y=0
def siding(x0,x1,z0,z1,m=wall,y=0,c=EXT):
    n=max(1,round((z1-z0)/.17)); h=(z1-z0)/n
    for i in range(n): box(c,m,x0,x1,y-.03,y+.1,z0+i*h,z0+(i+1)*h-.012,.008)
    box(c,m,x0,x1,y+.0,y+.12,z0,z1,0)
siding(-4,-.62,0,3.1); siding(.62,4,0,3.1); siding(-.62,.62,2.42,3.1)
for x in(-4,4): box(EXT,trim,x-.1,x+.1,-.07,.12,0,3.15)
for sg in(-1,1): box(EXT,trim,sg*.62-.09,sg*.62+.09,-.09,.14,.16,2.5)
box(EXT,trim,-.75,.75,-.11,.14,2.36,2.56)
for sg in(-1,1): box(EXT,wall,sg*4-.05,sg*4+.05,.05,6,0,3.1,0)
box(EXT,wall,-4,4,5.9,6,0,3.1,0)
box(EXT,path,-1.5,1.5,-1.5,0,0,.16);
hinge=bpy.data.objects.new("h",None); link(hinge,EXT); hinge.location=(-.53,.02,.16)
for o in (box(EXT,door,0,1.06,-.03,.03,0,2.2),box(EXT,trim,.2,.86,-.045,.0,1.45,1.95),box(EXT,glass,.24,.82,-.05,.0,1.49,1.91,0),ball(EXT,gold,(.96,-.07,1.0),.04)):
    o.parent=hinge
hinge.rotation_euler.z=math.radians(78)
# recibidor calido detras de la puerta
hall=mat("hall",(.85,.62,.38),.8); box(EXT,wood,-1.6,1.6,.1,4,.05,.16,0); box(EXT,hall,-1.6,1.6,3.9,4,.1,3,0); box(EXT,hall,-1.7,-1.6,.12,4,.1,3,0); box(EXT,hall,1.6,1.7,.12,4,.1,3,0); box(EXT,hall,-1.6,1.6,.12,4,2.9,3,0)
box(EXT,wood,.2,.9,3.6,3.88,.16,.95); cactus(EXT,.55,3.74,.95,.9); box(EXT,trim,.25,.85,3.86,3.9,1.75,2.3)
window(EXT,-2.4,-.03,1.0); window(EXT,2.4,-.03,1.0)
for x in(-2.4,2.4):
    box(EXT,trim,x-.65,x+.65,-.42,-.06,.62,.8);
    for k in range(5): ball(EXT,leaf2,(x-.5+k*.25,-.25,.86),(.15,.13,.12),14); ball(EXT,pink if k%2 else gold,(x-.45+k*.23,-.33,.96),.045,10)
# techo a dos aguas con fronton
def prism(c,m,x0,x1,y0,y1,z0,h,ov=0):
    me=bpy.data.meshes.new("p"); xm=(x0+x1)/2
    me.from_pydata([(x0,y0,z0),(x1,y0,z0),(xm,y0,z0+h),(x0,y1,z0),(x1,y1,z0),(xm,y1,z0+h)],[],[(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(0,2,5,3)]); me.materials.append(m); return link(bpy.data.objects.new("p",me),c)
prism(EXT,wall,-4,4,0,6,3.1,2.3)
ang=math.atan2(2.3,4)
for sg in(-1,1): box(EXT,roof,-2.55,2.55,-.55,6.5,-.09,.09,.02,rot=(0,sg*ang,0)).location=(sg*2.12,2.95,4.3)
for sg in(-1,1): box(EXT,trim,-2.58,2.58,-.03,.03,-.13,.13,.01,rot=(0,sg*ang,0)).location=(sg*2.12,-.57,4.26)
window(EXT,0,-.0,3.5,.8,.9,shut=None)
cactus(EXT,-1.18,-.5,.16,1.25); cactus(EXT,1.2,-.45,.16,1.0)
ball(EXT,mat("lampg",(1,.8,.5),.5,emit=3),(.98,-.17,2.0),.09); box(EXT,wood,-.42,.42,-1.05,-.45,.16,.18)
def bush(x,y,s):
    for k in range(6): ball(EXT,random.choice((leaf,leaf2)),(x+random.uniform(-.4,.4)*s,y+random.uniform(-.2,.2)*s,.3*s+random.uniform(0,.2)*s),random.uniform(.28,.42)*s,16)
for x in(-3.4,-2.2,1.9,3.2): bush(x,-.85,.75)
def tree(x,y,s):
    cyl(EXT,wood,(x,y,0),.16*s,2*s,.1*s)
    for k in range(9): ball(EXT,random.choice((leaf,leaf2)),(x+random.uniform(-.8,.8)*s,y+random.uniform(-.8,.8)*s,2.5*s+random.uniform(-.4,.9)*s),random.uniform(.6,.95)*s,18)
for x,y,s in((-6.5,1,1.2),(6.6,2,1.3),(-7.5,-6,1.1),(8,-7,1.2),(-10,-10.5,1.3),(11,-10,1)): tree(x,y,s)
for sg in(-1,1):
    for i in range(18):
        x=sg*(1.2+i*.32); box(EXT,white,x-.05,x+.05,-9.9,-9.86,.05,.95)
    for z in(.35,.7): box(EXT,white,min(sg*1.1,sg*6.9),max(sg*1.1,sg*6.9),-9.86,-9.83,z,z+.07)
def far(x,y,col,yaw=0):
    m=mat("far%s"%(col,),col,.8); e=bpy.data.objects.new("e",None); link(e,EXT); e.location=(x,y,0); e.rotation_euler.z=yaw; a=set(EXT.objects)
    box(EXT,m,-3.5,3.5,0,5,0,3.2,0); prism(EXT,roof,-3.9,3.9,-.4,5.4,3.2,2.2); window(EXT,-2,0,1); window(EXT,2,0,1); box(EXT,door,-.5,.5,-.06,.05,0,2.2); box(EXT,trim,-.62,.62,-.03,.05,0,2.32)
    for o in set(EXT.objects)-a: o.parent=e
for x,c in((-12,(.45,.62,.75)),(12,(.75,.7,.42))): far(x,1,c)
for x,c in((-15,(.75,.5,.5)),(-5,(.55,.7,.55)),(5,(.8,.72,.6)),(15,(.5,.55,.75))): far(x,-25,c,math.pi)
# ---------- recamara (origen aparte: x=100) ----------
X=100
wp=mat("wallp",(1,1,1),.85,"t_wall.png",(.62,.62)); dv=mat("duvet",(1,1,1),.8,"t_duvet.png",(1,1)); fl=mat("floor",(.33,.16,.08),.45); orange=mat("orange",(.8,.22,.07),.45); cream=mat("cream",(.85,.78,.66),.8); sheet=mat("sheet",(.88,.88,.9),.8)
for i in range(22): box(INT,fl if i%3 else wood,X-2.2+i*.2,X-2.2+i*.2+.194,-3.2,2.1,-.05,0,.006)
box(INT,wp,X-2.3,X+2.3,2.1,2.2,0,2.8,0); box(INT,wp,X-2.3,X-2.2,-3.2,2.1,0,2.8,0)
box(INT,wp,X+2.2,X+2.3,-1.0,2.1,0,2.8,0); box(INT,wp,X+2.2,X+2.3,-3.2,-2.1,0,2.8,0); box(INT,wp,X+2.2,X+2.3,-2.1,-1.0,2.2,2.8,0)
box(INT,wp,X-2.3,X+2.3,-3.3,-3.2,0,2.8,0); box(INT,cream,X-2.3,X+2.3,-3.3,2.2,2.8,2.9,0)
for a in((X-2.2,X+2.2,2.07,2.1),(X-2.2,X+2.2,-3.2,-3.17)): box(INT,cream,a[0],a[1],a[2],a[3],0,.14)
box(INT,cream,X-2.2,X-2.17,-3.2,2.1,0,.14); box(INT,cream,X+2.17,X+2.2,-1,2.1,0,.14)
for y in(-2.15,-.95): box(INT,cream,X+2.14,X+2.32,y-.06,y+.06,0,2.26)
box(INT,cream,X+2.125,X+2.335,-2.22,-.88,2.16,2.31)
dh=bpy.data.objects.new("dh",None); link(dh,INT); dh.location=(X+2.25,-2.07,0)
for o in(box(INT,orange,-.03,.03,0,1.05,.01,2.14),box(INT,orange,-.045,.045,.15,.9,1.2,1.95),box(INT,orange,-.045,.045,.15,.9,.2,1.05),ball(INT,gold,(-.08,.97,1.02),.04)): o.parent=dh
# pasillo con luz detras
box(INT,hall,X+3.9,X+4,-6,5,0,2.9,0); box(INT,fl,X+2.19,X+4,-6,5,-.05,-.001,0); box(INT,hall,X+2.3,X+4,-6,5,2.8,2.9,0); box(INT,trim,X+3.85,X+3.9,-1.9,-1.2,1.3,2.0)
# cama: x X-1..X+.6 ; cabecera en y=2
bx0,bx1=X-1.05,X+.55; bcx=(bx0+bx1)/2; MZ=.62
box(BED,orange,bx0-.08,bx1+.08,1.92,2.04,0,1.35,.05); box(BED,orange,bx0-.08,bx1+.08,-.22,-.12,0,.62,.04); box(BED,orange,bx0-.05,bx0,-.15,1.95,.2,.42); box(BED,orange,bx1,bx1+.05,-.15,1.95,.2,.42)
for x in(bx0-.04,bx1+.04): ball(BED,gold,(x,1.98,1.42),.07); ball(BED,gold,(x,-.17,.68),.06)
box(BED,sheet,bx0+.01,bx1-.01,-.1,1.92,.32,MZ,.07)
pw=box(BED,sheet,-.38,.38,-.25,.25,-.09,.09,.08); pw.location=(bcx,1.6,MZ+.07); pw.modifiers["b"].segments=6
def ease_(x): x=min(1,max(0,x)); return x*x*(3-2*x)
def duvet(y1=.98,aw=.27,ex=0):
    nx,ny=90,90; vs=[];fs=[];pl=[]
    y0=-.12
    for j in range(ny+1):
        for i in range(nx+1):
            u=i/nx*2-1; x=u*.98; y=y0+(y1-y0)*j/ny
            ft=ease_(1-(y-.12)/.22); bu=(.20+.13*ft+ex*ease_((y-.75)/.3))*math.exp(-(x/(aw+.03*ft))**4)*ease_((y-y0)/.09); zz=MZ+.05+bu+.012*math.sin(x*9+y*5)*math.cos(y*11-x*4)+.008*math.sin(x*23+y*9)
            over=max(0,abs(x)-.76)
            if over>0: x=math.copysign(.76+.06*math.sin(min(over/.1,1)*math.pi/2)+.008*math.sin(y*18),x); zz-=over*1.5
            e=(y1-y);
            if e<.05: zz-= (.05-e)*.5
            vs.append((x,y,zz)); pl.append(zz-bu*.93)
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; fs.append((a,a+1,a+nx+2,a+nx+1))
    me=bpy.data.meshes.new("dv"); me.from_pydata(vs,[],fs); uv=me.uv_layers.new(); acc=[0]*len(vs)
    for i in range(nx+1,len(vs)): acc[i]=acc[i-nx-1]+(V(vs[i])-V(vs[i-nx-1])).length
    for l in me.loops: i=l.vertex_index; uv.data[l.index].uv=((i%(nx+1))/nx*1.9,acc[i])
    for p in me.polygons: p.use_smooth=True
    me.materials.append(dv); o=link(bpy.data.objects.new("dv",me),BED); o.location.x=bcx; o.shape_key_add(name="b"); kb=o.shape_key_add(name="plana")
    for i,z in enumerate(pl): kb.data[i].co.z=z
    so=o.modifiers.new("s","SOLIDIFY"); so.thickness=.045; so.offset=1; return o
DV=duvet()
BE=bpy.data.objects.new("BE",None); link(BE,BED)
for o in list(BED.objects):
    if o is not BE: o.parent=BE
# buró, lampara, ventana, cuadros, repisa de cactus, alfombra
box(INT,wood,X+.78,X+1.3,1.5,2.0,0,.6,.02); box(INT,orange,X+.83,X+1.25,1.48,1.5,.3,.52); ball(INT,gold,(X+1.04,1.46,.41),.025)
cyl(INT,gold,(X+1.04,1.75,.6),.1,.03); cyl(INT,cact,(X+1.04,1.75,.63),.05,.24); cyl(INT,mat("shade",(1,.72,.4),.8,emit=2.2),(X+1.04,1.75,.88),.17,.22,.11)
nite=mat("nite",(.02,.05,.18),.3,emit=.5)
window(INT,X-1.62,2.1,1.1,.8,1.2,nite,None); ball(INT,mat("moon",(1,.95,.8),.5,emit=5),(X-1.5,2.03,1.95),(.11,.01,.11))
for sg in(-1,1):
    for k in range(4): cyl(INT,orange,(X-1.62+sg*(.46+k*.05),2.03,.75),.035,1.75)
box(INT,wood,X+.75,X+2.0,1.86,2.1,1.72,1.76)
for k,s in enumerate((.5,.62,.45,.55)): cactus(INT,X+.92+k*.3,1.96,1.76,s*.9)
for x,z in((X-.55,1.75),(X+.05,1.9)): box(INT,gold,x-.2,x+.2,2.06,2.1,z-.0,z+.5); box(INT,dv,x-.17,x+.17,2.045,2.08,z+.03,z+.47,0)
cyl(INT,cream,(X-.1,-1.4,0),1.05,.015); cyl(INT,orange,(X-.1,-1.4,.004),.9,.015)
cactus(INT,X-1.75,-2.4,0,2.0); cactus(INT,X+1.8,.1,0,1.7)
eyew=mat("eyew",(.95,.95,.95),.25); eyeb=mat("eyeb",(.01,.01,.01),.2)
def texto(c,t,p,size,m,rot=(math.pi/2,0,0)):
    cu=bpy.data.curves.new("tx","FONT"); cu.body=t; cu.size=size; cu.align_x="CENTER"; cu.align_y="CENTER"; cu.extrude=.002; cu.font=bpy.data.fonts.load(W+"Poppins-Bold.ttf",check_existing=True); cu.materials.append(m); o=link(bpy.data.objects.new("tx",cu),c); o.location=p; o.rotation_euler=rot; return o
def lamina(c,m,x0,x1,z0,z1,y):
    me=bpy.data.meshes.new("l"); me.from_pydata([(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)],[],[(0,1,2,3)]); uv=me.uv_layers.new()
    for l,q in zip(uv.data,((0,0),(1,0),(1,1),(0,1))): l.uv=q
    me.materials.append(m); return link(bpy.data.objects.new("l",me),c)
# ---------- grupos con giro ----------
def grupo(c,p,yw,fn):
    e=bpy.data.objects.new("g",None); link(e,c); a=set(c.objects); fn()
    for o in set(c.objects)-a: 
        if o.parent is None: o.parent=e
    e.location=p; e.rotation_euler.z=yw; return e
def memit(name,img,k):
    m=mat(name,(1,1,1),.9,img); nt=m.node_tree; t=[n for n in nt.nodes if n.type=="TEX_IMAGE"][0]; b=nt.nodes["Principled BSDF"]; nt.links.new(t.outputs[0],b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value=k; b.inputs["Base Color"].default_value=(0,0,0,1)
    for l in list(b.inputs["Base Color"].links): nt.links.remove(l)
    return m
gris=mat("gris",(.42,.44,.47),.5); negro=mat("negro",(.025,.025,.03),.5); alfo=mat("alfo",(.13,.20,.30),.95); alfo2=mat("alfo2",(.16,.24,.35),.95); mesa=mat("mesa",(.40,.19,.08),.3); plata=mat("plata",(.7,.72,.75),.3,metal=1)
ciudad=memit("ciudad","t_ciudad.png",1.5); ofw=mat("ofw",(.06,.36,.40),.8); crema2=mat("crema2",(.90,.80,.62),.8); cuero=mat("cuero",(.10,.05,.035),.35); naranja=orange
def silla(c,p,yw,m=negro,alto=1.02,brazos=False):
    def f():
        box(c,m,-.24,.24,-.25,.23,.40,.48,.04); box(c,m,-.23,.23,.23,.30,.52,alto,.04); box(c,gris,-.03,.03,.25,.29,.38,.60); cyl(c,gris,(0,0,.08),.03,.33)
        for k in range(5): a=k*2*math.pi/5; tube(c,gris,[(0,0,.09),(math.cos(a)*.14,math.sin(a)*.14,.08),(math.cos(a)*.27,math.sin(a)*.27,.05)],.018); ball(c,negro,(math.cos(a)*.27,math.sin(a)*.27,.03),.03,10)
        if brazos:
            for sg in(-1,1): box(c,m,sg*.29-.035,sg*.29+.035,-.17,.22,.66,.70,.02); box(c,gris,sg*.29-.015,sg*.29+.015,.05,.09,.42,.67)
    return grupo(c,p,yw,f)
def laptop(c,p,yw):
    def f():
        box(c,plata,-.17,.17,-.12,.12,0,.018,.006); box(c,negro,-.15,.15,-.03,.10,.018,.021,0)
        o=box(c,plata,-.17,.17,-.006,.006,0,.23,.005); o.rotation_euler.x=math.radians(16); o.location=(0,-.155,.125)
        q=box(c,mat("pant",(.6,.8,1),.5,emit=1.0),-.155,.155,-.001,.001,.0,.205,0); q.rotation_euler.x=math.radians(16); q.location=(0,-.146,.127)
        b=ball(c,cact,(0,-.166,.13),(.022,.004,.03),12)
    return grupo(c,p,yw,f)
def taza(c,m):
    def f():
        cyl(c,m,(0,0,-.05),.036,.095,.041); cyl(c,mat("cafe",(.09,.035,.012),.2),(0,0,.036),.036,.0105); tube(c,m,[(0,.036,.03),(0,.075,.03),(0,.078,-.02),(0,.036,-.032)],.0075)
    return grupo(c,(0,0,0),0,f)
def cuarto(c,x0,x1,y0,y1,h,mp,ms):
    nx=int((x1-x0)/.5); ny=int((y1-y0)/.5)
    for i in range(nx):
        for j in range(ny): box(c,alfo if (i+j)%2 else alfo2,x0+i*.5,x0+i*.5+.5,y0+j*.5,y0+j*.5+.5,-.05,0,0)
    box(c,mp,x0-.1,x1+.1,y1,y1+.1,0,h,0); box(c,ms,x0-.1,x0,y0,y1,0,h,0); box(c,ms,x1,x1+.1,y0,y1,0,h,0); box(c,ms,x0-.1,x1+.1,y0-.1,y0,0,h,0); box(c,cream,x0-.1,x1+.1,y0-.1,y1+.1,h,h+.1,0)
    for a in((x0,x1,y1-.03,y1),(x0,x0+.03,y0,y1),(x1-.03,x1,y0,y1)): box(c,cream,*a,0,.13)
panel=mat("panel",(1,.97,.9),.5,emit=3.2)
def ventanal(c,x,y,w,z0,z1):
    lamina(c,ciudad,x-w/2,x+w/2,z0,z1,y-.02)
    for k in range(4): xx=x-w/2+k*w/3; box(c,cream,xx-.03,xx+.03,y-.08,y,z0-.06,z1+.06)
    for z in(z0,z1): box(c,cream,x-w/2-.03,x+w/2+.03,y-.09,y,z-.05,z+.04)
def testigo(c,p,s):
    cactus(c,*p,s); x,y,z=p; T=[]; q=s/.558
    for sg in(-1,1): T+=[ball(c,eyew,(x+sg*.023*q,y-.045*q,z+.62*s),.021*q,18),ball(c,eyeb,(x+sg*.023*q,y-.062*q,z+.62*s),.0095*q,14)]
    for sg in(-1,1): o=cyl(c,red,(x+sg*.02*q,y-.058*q,z+.40*s-.018*q),.017*q,.036*q,.004*q,16); o.rotation_euler=(0,-sg*math.pi/2,0)
    ball(c,red,(x,y-.06*q,z+.40*s),.008*q,12)
    return T
# ---------- oficina (x=500) ----------
O=500; cuarto(OFI,O-4.5,O+4.5,-7,3,2.9,ofw,crema2)
ventanal(OFI,O+3.0,3,2.4,.9,2.4); ventanal(OFI,O-3.75,3,1.1,.9,2.4)
for x in(-2.4,.2,2.8):
    for y in(-5,-2.2,.8): box(OFI,panel,O+x-.5,O+x+.5,y-.25,y+.25,2.885,2.9,0)
box(OFI,mesa,O-.95,O+.95,.85,1.65,.70,.76,.015); box(OFI,mesa,O-.88,O+.88,.93,.97,.04,.70); 
for sg in(-1,1): box(OFI,mesa,O+sg*.72-.17,O+sg*.72+.17,.95,1.58,.0,.70)
for k in(-1,0,1): box(OFI,gold,O+k*.56-.25,O+k*.56+.25,.918,.93,.14,.60,.01)
SJ=silla(OFI,(O,2.12,0),0,cuero,1.25,True)
box(OFI,gold,O-.36,O+.36,2.95,3,1.42,2.32); lamina(OFI,mat("retrato",(1,1,1),.8,"t_retrato.png"),O-.32,O+.32,1.46,2.28,2.94)
TESO=testigo(OFI,(O+.70,1.12,.76),.62); LAPJ=laptop(OFI,(O-.05,1.36,.76),math.pi)
box(OFI,cream,O+1.62,O+1.72,2.97,3,1.22,1.36,.005); SW=box(OFI,white,O+1.65,O+1.69,2.95,2.975,1.265,1.315,.003)
cactus(OFI,O+4.0,2.3,0,2.3); cactus(OFI,O-4.05,-1.6,0,2.0); box(OFI,orange,O+2.05,O+3.9,2.45,2.9,0,.75); 
for k in range(4): box(OFI,(red,gold,cact,orange)[k],O+2.3+k*.12,O+2.40+k*.12,2.5,2.8,.75,1.05,.006)
# mesas de los empleados
WX=(1.55,2.65,3.75)
box(OFW,crema2,O+1.0,O+4.35,-3.25,-2.62,.70,.745,.012); box(OFW,naranja,O+1.05,O+4.3,-3.18,-3.15,.10,.70)
for i,x in enumerate(WX):
    silla(OFW,(O+x,-2.22,0),0,(cact,orange,red)[i]); laptop(OFW,(O+x,-2.93,.745),math.pi); cyl(OFW,(white,red,gold)[i],(O+x+.32,-2.98,.745),.035,.09)
cactus(OFW,O+2.1,-3.05,.745,.4); cactus(OFW,O+3.2,-3.05,.745,.36)
# desayuno en el escritorio
def plato(x):
    cyl(DES,white,(O+x,1.12,.76),.05,.07,.10); cyl(DES,mat("leche",(.95,.93,.86),.3),(O+x,1.12,.822),.088,.004)
    for k in range(9): r=random.Random(k); ball(DES,gold if k%2 else cact,(O+x+r.uniform(-.055,.055),1.12+r.uniform(-.055,.055),.828),.013,8)
plato(-.42); plato(.42)
grupo(DES,(O+.0,1.12,.76),.18,lambda:(box(DES,red,-.10,.10,-.035,.035,0,.30,.004),lamina(DES,mat("cereal",(1,1,1),.8,"t_cereal.png"),-.098,.098,.004,.296,-.037)))
CUCH=[grupo(DES,(0,0,0),0,lambda:(box(DES,plata,-.006,.006,-.003,.003,-.07,.06,.002),ball(DES,plata,(0,0,.08),(.016,.006,.024),12))) for _ in(0,1)]
for x in(-.42,.42): silla(DES,(O+x,2.0,0),0,orange)
# ---------- cuarto de copias (x=600) ----------
Z=600; tc_=mat("tcop",(.93,.50,.22),.8); cuarto(COP,Z-2.6,Z+6.2,-5,1.1,2.8,tc_,crema2)
def impresora():
    box(COP,white,-.42,.42,-.32,.30,.0,.92,.03); box(COP,gris,-.36,.36,-.335,-.31,.08,.36,.01); box(COP,gris,-.36,.36,-.335,-.31,.40,.62,.01); box(COP,negro,-.30,.30,-.34,-.30,.70,.80,.004); box(COP,gris,-.45,.45,-.34,.32,.92,1.02,.02)
    a=box(COP,gris,-.28,.28,-.60,-.31,.665,.685,.006); box(COP,negro,.14,.40,-.33,-.12,1.02,1.045,.008); box(COP,mat("led2",(.1,1,.3),.5,emit=3),.32,.36,-.30,-.27,1.045,1.05,0)
grupo(COP,(Z-.95,.62,0),0,impresora)
cyl(COP,gold,(Z-1.32,.62,1.02),.018,.86); cyl(COP,gold,(Z+1.42,.62,0),.02,1.88); cyl(COP,gold,(Z+1.42,.62,0),.16,.03)
tube(COP,white,[(Z-1.32,.62,1.84),(Z-.4,.62,1.80),(Z+.5,.62,1.80),(Z+1.42,.62,1.84)],.006)
def calzon(c,p,m,rx=0):
    P=[(-.17,0),(.17,0),(.185,-.08),(.055,-.215),(-.055,-.215),(-.185,-.08)]
    me=bpy.data.meshes.new("cz"); n=12; vs=[];fs=[]
    for j in range(n+1):
        v=j/n; zz=-.215*v; hw=.17+.015*min(1,v/.35) if v<.38 else .185-(.13)*((v-.38)/.62)**.8
        for i in range(n+1): q=i/n*2-1; vs.append((q*hw,.018*math.sin(q*5+v*3)*(.4+v),zz))
    for j in range(n):
        for i in range(n): a=j*(n+1)+i; fs.append((a,a+1,a+n+2,a+n+1))
    me.from_pydata(vs,[],fs); [setattr(x,"use_smooth",True) for x in me.polygons]
    uv=me.uv_layers.new(); [setattr(uv.data[l.index],"uv",(vs[l.vertex_index][0]*2.4,vs[l.vertex_index][2]*2.4)) for l in me.loops]
    me.materials.append(m); o=link(bpy.data.objects.new("cz",me),c); s=o.modifiers.new("s","SOLIDIFY"); s.thickness=.012
    b=box(c,red,-.172,.172,-.012,.012,-.022,.008,.004); b.parent=o; b.location=(0,0,-.005)
    o.location=p; o.rotation_euler.x=rx; return o
cz=[mat("cz0",(1,1,1),.8,"t_corazon.png"),mat("cz1",(1,1,1),.8,"t_duvet.png",(1.6,1.6)),mat("cz2",(.95,.95,.95),.8)]
CZ=[calzon(COP,(x_,.62,1.80),m_) for x_,m_ in((Z-.45,cz[0]),(Z-.92,cz[2]))]; CZI=calzon(COP,(Z-.95,.1,.70),cz[1],math.radians(80)); CZM=calzon(COP,(Z,.2,1.8),cz[1])
for x in(Z-.55,Z-.35,Z-1.02,Z-.82): box(COP,wood,x-.008,x+.008,.60,.64,1.785,1.835,.002)
cactus(COP,Z+1.95,.7,0,1.4)
# garrafon y tina
GAx=Z+3.0
def garrafon():
    box(COP,orange,-.30,.30,-.22,.24,0,.50,.02); box(COP,white,-.17,.17,-.17,.17,.50,1.40,.03); box(COP,gris,-.13,.13,-.185,-.165,1.02,1.32,.01)
    ball(COP,red,(-.06,-.22,1.24),.02,12); ball(COP,mat("azul",(.05,.2,.9),.3),(.06,-.22,1.24),.02,12); tube(COP,plata,[(.0,-.17,1.22),(0,-.26,1.22),(0,-.30,1.20),(0,-.30,1.16)],.016)
    ag=mat("garr",(.25,.55,.95),.08,emit=.12); cyl(COP,ag,(0,0,1.40),.06,.05); cyl(COP,ag,(0,0,1.45),.10,.05,.145); cyl(COP,ag,(0,0,1.50),.145,.30); ball(COP,ag,(0,0,1.80),(.145,.145,.05),24)
    for z in(1.56,1.65,1.74): o=cyl(COP,mat("garr2",(.15,.42,.85),.1),(0,0,z),.150,.014)
grupo(COP,(GAx,.75,0),0,garrafon)
TY=.05
for k,(r,zz) in enumerate(((.085,.085),(.085,.235),(.085,.385))):
    pts=[(GAx+.62*math.cos(a*2*math.pi/14),TY-.05+.62*math.sin(a*2*math.pi/14),zz) for a in range(14)]; tube(COP,(orange,mat("tina",(.10,.45,.85),.35),orange)[k],pts,r,True)
cyl(COP,mat("agua2",(.45,.75,.95),.1),(GAx,TY-.05,.02),.60,.30)
esp=mat("espuma",(.95,.96,1),.6); ESP=[]
for k in range(120):
    r=random.Random(k+5); a=r.uniform(0,2*math.pi); d=.54*math.sqrt(r.random()); h=.33+.08*(1-d/.54); ESP.append(ball(COP,esp,(GAx+d*math.cos(a),TY-.05+d*math.sin(a),h),r.uniform(.035,.085),12))
agua=mat("agua",(.55,.8,1),.05,emit=.25); CHO=tube(COP,agua,[(GAx,.45,1.16),(GAx,.44,1.10),(GAx,.42,1.03),(GAx,.40,.97)],.015); GOT=[ball(COP,agua,(0,0,0),.012,10) for _ in range(26)]
PD=Z+4.7
for sg in(-1,1): box(COP,cream,PD+sg*.52-.07,PD+sg*.52+.07,1.02,1.1,0,2.12)
box(COP,cream,PD-.59,PD+.59,1.02,1.1,2.08,2.22); box(COP,negro,PD-.45,PD+.45,1.085,1.099,0,2.08,0)
# hueco de la puerta con pasillo claro detras
lamina(COP,memit("pasi","t_pasillo.png",.8),PD-.449,PD+.449,0.001,2.079,1.07)
HC=bpy.data.objects.new("hc",None); link(HC,COP); HC.location=(PD+.45,1.03,0)
for o in(box(COP,ofw,-.90,0,-.025,.025,.01,2.07),box(COP,white,-.62,-.28,-.035,.0,1.5,1.85),ball(COP,gold,(-.82,-.06,1.0),.035,14)): o.parent=HC
# ---------- sala de juntas (x=700) ----------
B=700; cuarto(JUN,B-3.4,B+3.4,-6,2.6,2.9,mat("junw",(.10,.17,.34),.8),crema2)
def mesaj():
    box(JUN,mesa,-.70,.70,-3.6,.12,.70,.76,.02); box(JUN,cuero,-.45,-.35,-3.2,-.3,.0,.70); box(JUN,cuero,.35,.45,-3.2,-.3,0,.70)
grupo(JUN,(B,0,0),0,mesaj)
box(JUN,negro,B-1.15,B+1.15,2.52,2.6,1.05,2.40,.02); lamina(JUN,memit("graf","t_grafica.png",1.1),B-1.1,B+1.1,1.10,2.35,2.51)
SB=silla(JUN,(B,.92,0),0,cuero,1.28,True)
JP=[(-1.02,-.75,"m1"),(-1.02,-1.85,"h1"),(1.02,-.75,"am"),(1.02,-1.85,"m2")]
for x,y,_ in JP:
    silla(JUN,(B+x,y,0),math.pi/2 if x<0 else -math.pi/2,negro); box(JUN,white,B+x*.50-.10,B+x*.50+.10,y-.14,y+.14,.76,.764,0); cyl(JUN,gris,(B+x*.45,y+.25,.76),.03,.10)
cactus(JUN,B,-1.3,.76,.42)
PJ=B-2.35
for sg in(-1,1): box(JUN,cream,PJ+sg*.55-.07,PJ+sg*.55+.07,2.52,2.6,0,2.115)
box(JUN,cream,PJ-.62,PJ+.62,2.52,2.6,2.11,2.25); lamina(JUN,memit("pasi2","t_pasillo.png",1.1),PJ-.48,PJ+.48,.001,2.11,2.58)
HJ=bpy.data.objects.new("hj",None); link(HJ,JUN); HJ.location=(PJ-.48,2.54,0)
for o in(box(JUN,mesa,0,.96,-.025,.025,.01,2.10),ball(JUN,gold,(.88,-.06,1.0),.035,14)): o.parent=HJ
for x in(-2.0,0,2.0):
    for y in(-4,-1.2): box(JUN,panel,B+x-.5,B+x+.5,y-.2,y+.2,2.885,2.9,0)
cactus(JUN,B+2.8,2.0,0,2.2)
# ---------- cama tapada hasta el cuello y cama del jefe ----------
DV2=duvet(1.53,.36,.05); DV2.parent=BE
BE2=bpy.data.objects.new("BE2",None); link(BE2,BD2)
for o in list(BED.objects):
    if o is BE or o is DV2: continue
    q=o.copy(); link(q,BD2); q.parent=BE2
    if o.name.startswith("dv"):
        q.data=o.data.copy(); q.data.materials[0]=mat("duvet2",(1,1,1),.8,"t_duvet2.png"); DVJ=q
    elif q.type=="MESH" and o.data.materials[0] is orange: q.data=o.data.copy(); q.data.materials[0]=mat("azulc",(.06,.12,.42),.4)
LEDS=[]

# ---------- luces ----------
def light(n,k,e,loc,rot=(0,0,0),size=1,col=(1,1,1),c=None):
    l=bpy.data.lights.new(n,k); l.energy=e; l.color=col
    if k=="SUN": l.angle=size
    elif k=="AREA": l.size=size
    else: l.shadow_soft_size=size
    return_=link(bpy.data.objects.new(n,l),c or S.collection); return_.location=loc; return_.rotation_euler=rot; return return_
light("sun","SUN",3.6,(0,0,9),(math.radians(48),0,math.radians(-38)),.06,(1,.93,.82),EXT)
light("hallE","POINT",40,(0,2,2.4),size=.3,col=(1,.75,.45),c=EXT)
light("moonL","AREA",22,(X-1.6,1.7,2.3),(math.radians(-38),0,math.radians(20)),.9,(.45,.6,1),INT)
light("nightfill","AREA",26,(X-.2,-2.2,2.7),(math.radians(20),0,0),2.4,(.42,.5,.95),INT)
light("lamp","POINT",16,(X+1.04,1.72,1.22),size=.12,col=(1,.6,.28),c=INT)
light("fillE","SUN",.9,(0,0,9),(math.radians(68),0,math.radians(12)),.9,(.85,.92,1),EXT)
light("fillI","AREA",16,(X+.7,-1.9,1.7),(math.radians(78),0,math.radians(-8)),1.2,(1,.82,.62),INT)
light("fillD","AREA",9,(X+.7,-.2,1.9),(math.radians(75),0,math.radians(-130)),.7,(.8,.85,1),INT)
HL=light("hallI","AREA",150,(X+3.6,-1.6,2.3),(0,math.radians(65),0),.8,(1,.75,.45),INT)
light("noche","AREA",60,(6,-9,6.5),(math.radians(52),0,math.radians(34)),3,(.45,.6,1),EXT); light("porche","POINT",35,(1.0,-.5,2.2),size=.15,col=(1,.6,.28),c=EXT)
light("ofA","AREA",95,(O-1.6,-3.6,2.8),(math.radians(28),0,0),2.4,(1,.93,.82),OFI); light("ofB","AREA",80,(O+1.8,-1.2,2.8),(math.radians(18),0,0),2.2,(1,.95,.86),OFI); light("ofC","AREA",40,(O-1.2,.6,2.8),(math.radians(10),0,0),1.8,(1,.9,.75),OFI); light("ofD","AREA",45,(O,-6.6,1.7),(math.radians(84),0,0),3,(.8,.9,1),OFI); light("ofS","AREA",45,(O+3.0,2.7,1.8),(math.radians(-80),0,0),1.8,(.75,.88,1),OFI)
light("coA","AREA",75,(Z+.2,-2.4,2.7),(math.radians(36),0,0),2.2,(1,.92,.8),COP); light("coB","AREA",75,(Z+3.4,-2.4,2.7),(math.radians(36),0,0),2.0,(1,.92,.8),COP); light("coC","AREA",28,(Z+1.8,-4.7,1.5),(math.radians(86),0,0),3,(.75,.87,1),COP)
light("juA","AREA",90,(B,-3.6,2.8),(math.radians(34),0,0),2.4,(1,.92,.8),JUN); light("juB","AREA",45,(B,-.2,2.8),(math.radians(0),0,0),1.6,(1,.92,.8),JUN); light("juC","AREA",38,(B+.3,-5.7,1.6),(math.radians(85),0,0),3,(.75,.87,1),JUN); light("juD","AREA",22,(B-2.2,1.2,2.7),(math.radians(8),0,0),1.2,(1,.9,.8),JUN); light("juE","AREA",20,(B,.0,1.6),(math.radians(-88),0,0),1.6,(.9,.93,1),JUN)

LUZ={l.name:l.energy for l in bpy.data.lights}
w=bpy.data.worlds.new("w"); S.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes["Background"]
g=nt.nodes.new("ShaderNodeValToRGB"); tc=nt.nodes.new("ShaderNodeTexCoord"); sx=nt.nodes.new("ShaderNodeSeparateXYZ"); nz=nt.nodes.new("ShaderNodeTexNoise"); mp=nt.nodes.new("ShaderNodeMapping"); mx=nt.nodes.new("ShaderNodeMix"); cr=nt.nodes.new("ShaderNodeValToRGB")
nt.links.new(tc.outputs["Generated"],sx.inputs[0]); nt.links.new(sx.outputs[2],g.inputs[0]); g.color_ramp.elements[0].color=(.62,.8,.95,1); g.color_ramp.elements[1].color=(.09,.3,.72,1); g.color_ramp.elements[1].position=.75
mp.inputs["Scale"].default_value=(2.2,2.2,6); nt.links.new(tc.outputs["Generated"],mp.inputs[0]); nt.links.new(mp.outputs[0],nz.inputs[0]); nz.inputs["Detail"].default_value=6; nt.links.new(nz.outputs[0],cr.inputs[0]); cr.color_ramp.elements[0].position=.52; cr.color_ramp.elements[1].position=.68
mx.data_type="RGBA"; nt.links.new(cr.outputs[0],mx.inputs["Factor"]); nt.links.new(g.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(1,1,1,1); nt.links.new(mx.outputs[2],bg.inputs[0])
PIJ={"yop":((.55,.78,.95),(.12,.30,.68),26),"jefep":((.93,.86,.74),(.62,.05,.06),26)}
# ---------- personajes ----------
class Char:
    def __init__(s,n):
        b=set(bpy.data.objects); acts=set(bpy.data.actions); bpy.ops.import_scene.gltf(filepath=W+f"ara3d/out_{n}/{n}.glb"); new=set(bpy.data.objects)-b
        s.arm=[o for o in new if o.type=="ARMATURE"][0]; s.mesh=[o for o in new if o.type=="MESH" and len(o.data.vertices)>1000][0]
        junk=[o for o in new if o.type=="MESH" and o is not s.mesh]; new-=set(junk)
        for o in junk: bpy.data.objects.remove(o)
        s.root=s.arm; s.root.rotation_mode="XYZ"
        s.clip={}
        for t in s.arm.animation_data.nla_tracks:
            st=t.strips[0]; a=st.action; bag=a.layers[0].strips[0].channelbag(st.action_slot or a.slots[0]); s.clip[t.name]=([(fc,fc.data_path.split('"')[1],fc.data_path.rsplit(".",1)[1],fc.array_index) for fc in bag.fcurves if '"' in fc.data_path],a.frame_range[0],a.frame_range[1])
            t.mute=True
        s.arm.animation_data.action=None
        for ob in new:
            if ob.animation_data and ob is not s.arm: ob.animation_data_clear()
        if s.mesh.data.shape_keys: s.mesh.data.shape_keys.animation_data_clear()
        for m in s.mesh.modifiers: m.show_viewport=False
        for pb in s.arm.pose.bones: pb.rotation_mode="QUATERNION"
        s.K=s.mesh.data.shape_keys.key_blocks; s.eye=None
        for m in s.mesh.data.materials:
            if m.name.startswith("Eyes"):
                s.eye=[x for x in m.node_tree.nodes if x.type=="BSDF_PRINCIPLED"][0]
            if m.name.startswith("Outfit") and n=="yo": s.shirt(m)
            if m.name.startswith("Outfit") and n in PIJ: s.pijama(m,*PIJ[n])
    def shirt(s,m):
        im=[x for x in m.node_tree.nodes if x.type=="TEX_IMAGE" and x.outputs[0].links and x.outputs[0].links[0].to_socket.name in("Base Color","A","B","Color")][0].image
        import numpy as np
        w,h=im.size; a=np.array(im.pixels[:],dtype=np.float32).reshape(h,w,4); top=a[int(h*.58):]   # origen abajo: playera arriba
        L=top[...,:3].mean(-1); sat=top[...,:3].max(-1)-top[...,:3].min(-1); L=np.full_like(L,.82)
        k=np.clip(L/.82,0,1.15)[...,None]; top[...,:3]=np.clip(k*np.array([.98,.66,.05]),0,1); a[int(h*.58):]=top
        for k in list(m.node_tree.links):
            if k.to_socket.name in("Normal","Roughness","Metallic") and k.to_node.type=="BSDF_PRINCIPLED": m.node_tree.links.remove(k)
        b=[x for x in m.node_tree.nodes if x.type=="BSDF_PRINCIPLED"][0]; b.inputs["Roughness"].default_value=.85; b.inputs["Metallic"].default_value=0
        me=s.mesh.data; mi=list(me.materials).index(m); nv=len(me.vertices); co=np.empty(nv*3,np.float32); me.vertices.foreach_get("co",co); co=co.reshape(-1,3)
        uv=me.uv_layers.active.data; use=np.zeros(nv,bool); fs=[]
        for p in me.polygons:
            if p.material_index==mi and all(uv[l].uv.y>.58 for l in p.loop_indices): fs.append(list(p.vertices)); use[fs[-1]]=True
        ids=np.where(use)[0]; _,inv=np.unique(np.round(co[ids],5),axis=0,return_inverse=True); inv=inv.ravel(); mp=-np.ones(nv,int); mp[ids]=inv; n=inv.max()+1; P=np.zeros((n,3)); P[inv]=co[ids]; P0_=P.copy(); C={}
        for f in fs:
            for i in range(len(f)): e=tuple(sorted((mp[f[i]],mp[f[i-1]]))); C[e]=C.get(e,0)+1
        E=np.array([e for e in C if e[0]!=e[1]]); fix=np.zeros(n,bool)
        for e,k in C.items():
            if k==1: fix[list(e)]=True
        dg=np.zeros(n); np.add.at(dg,E[:,0],1); np.add.at(dg,E[:,1],1)
        for it in range(14):
            A=np.zeros((n,3)); np.add.at(A,E[:,0],P[E[:,1]]); np.add.at(A,E[:,1],P[E[:,0]]); Q_=A/np.maximum(dg,1)[:,None]; g=.5 if it%2==0 else -.52; P=np.where(fix[:,None],P,P+g*(Q_-P))
        dl=np.zeros((nv,3),np.float32); dl[ids]=(P-P0_)[inv]; print("PLAYERA",n,int(fix.sum()),float(np.abs(dl).max()))
        vn=np.empty(nv*3,np.float32); me.vertices.foreach_get("normal",vn); cn=np.empty(len(me.loops)*3,np.float32); me.corner_normals.foreach_get("vector",cn); cn=cn.reshape(-1,3); li=np.empty(len(me.loops),int); me.loops.foreach_get("vertex_index",li)
        me.vertices.foreach_set("co",(co+dl).ravel()); FN=np.zeros((n,3))
        for f in fs:
            q=[mp[i] for i in f]; k_=np.cross(P[q[1]]-P[q[0]],P[q[-1]]-P[q[0]]); FN[q]+=k_
        for it in range(6): A=np.zeros((n,3)); np.add.at(A,E[:,0],FN[E[:,1]]); np.add.at(A,E[:,1],FN[E[:,0]]); FN=FN/np.maximum(np.linalg.norm(FN,axis=1),1e-9)[:,None]+A/np.maximum(np.linalg.norm(A,axis=1),1e-9)[:,None]
        FN/=np.maximum(np.linalg.norm(FN,axis=1),1e-9)[:,None]; sel=use[li]; cn[sel]=FN[mp[li[sel]]]; NORM=cn.copy()
        for kb in me.shape_keys.key_blocks: q=np.empty(nv*3,np.float32); kb.data.foreach_get("co",q); kb.data.foreach_set("co",q+dl.ravel())
        me.normals_split_custom_set(NORM.tolist())
        im.pixels.foreach_set(a.ravel()); im.update(); im.pack()
    def pijama(s,m,c1,c2,k_):
        """tela a rayas para toda la ropa"""
        import numpy as np
        im=[x for x in m.node_tree.nodes if x.type=="TEX_IMAGE" and x.outputs[0].links and x.outputs[0].links[0].to_socket.name in("Base Color","A","B","Color")][0].image
        w_,h_=im.size; a=np.ones((h_,w_,4),np.float32); u=(np.arange(w_)*k_/w_)%1; q=np.where(u<.30,1,0)+np.where((u>.40)&(u<.45),1,0); a[...,:3]=np.where(q[None,:,None]>0,np.array(c2,np.float32),np.array(c1,np.float32))
        im.pixels.foreach_set(a.ravel()); im.update(); im.pack()
        b=[x for x in m.node_tree.nodes if x.type=="BSDF_PRINCIPLED"][0]
        for l in list(m.node_tree.links):
            if l.to_socket.name in("Roughness","Metallic") and l.to_node is b: m.node_tree.links.remove(l)
        b.inputs["Roughness"].default_value=.85; b.inputs["Metallic"].default_value=0
    def rel(s,bn):
        pb=s.arm.pose.bones[bn]; r=s.arm.data.bones[bn].matrix_local; return (s.arm.matrix_world.to_3x3()@pb.matrix.to_3x3()@r.to_3x3().inverted()@s.m0i).to_quaternion().to_matrix()
    def pega(s,o,bn,off=(0,0,0),rot=None):
        """pega un objeto a un hueso; off se mide con el personaje de pie mirando a -Y"""
        R_=s.rel(bn); o.matrix_world=M.Translation(s.P(bn)+R_@V(off))@(R_@(rot or M.Identity(3))).to_4x4()
    def show(s,v):
        s.mesh.hide_render=not v
    def place(s,p,yaw=0,rx=0):
        s.root.location=p; s.root.rotation_euler=(rx,0,yaw)
    def pose(s,name,t):
        for pb in s.arm.pose.bones: pb.rotation_quaternion=(1,0,0,0); pb.location=(0,0,0); pb.scale=(1,1,1)
        if name:
            fcs,a,b=s.clip[name]; f=a+(t*S.render.fps)%max(1,b-a)
            for fc,bn,prop,i in fcs:
                pb=s.arm.pose.bones.get(bn)
                if pb: getattr(pb,prop)[i]=fc.evaluate(f)
        VL.update()
    def P(s,b): return s.arm.matrix_world@s.arm.pose.bones[b].head
    def _apply(s,b,R):
        pb=s.arm.pose.bones[b]; mw=s.arm.matrix_world; h=mw@pb.head
        pb.matrix=mw.inverted()@(M.Translation(h)@R.to_4x4()@M.Translation(-h))@mw@pb.matrix; VL.update()
    def rot(s,b,axis,deg): s._apply(b,M.Rotation(math.radians(deg),3,V(axis)))
    def aim(s,b,ch,d,k=1):
        c=(s.P(ch)-s.P(b)).normalized(); q=c.rotation_difference(V(d).normalized()); s._apply(b,Q().slerp(q,k).to_matrix())
    def hand(s,sd,f,n):
        """f: hacia los dedos, n: normal de la palma (hacia donde mira la palma)"""
        F=(s.P(f"finger3-1.{sd}")-s.P(f"wrist.{sd}")).normalized(); A=(s.P(f"finger2-1.{sd}")-s.P(f"finger5-1.{sd}")).normalized()
        N=F.cross(A).normalized()*(1 if sd=="L" else -1);
        def fr(F,N): F=F.normalized(); N=(N-F*N.dot(F)).normalized(); return M((F,N,F.cross(N))).transposed()
        R=fr(V(f),V(n))@fr(F,N).transposed(); q=R.to_quaternion(); half=Q().slerp(q,.0)
        s._apply(f"wrist.{sd}",q.to_matrix())
    def palm(s,sd):
        F=(s.P(f"finger3-1.{sd}")-s.P(f"wrist.{sd}")); A=(s.P(f"finger2-1.{sd}")-s.P(f"finger5-1.{sd}")); return F.cross(A).normalized()*(1 if sd=="L" else -1)
    def curl(s,sd,i,deg):
        """dobla el dedo i hacia la palma"""
        for j in(1,2,3):
            N=s.palm(sd); a=s.P(f"finger{i}-{j}.{sd}"); base=(s.P(f"finger{i}-2.{sd}")-s.P(f"finger{i}-1.{sd}")) if j<3 else (s.P(f"finger{i}-3.{sd}")-s.P(f"finger{i}-2.{sd}"))
            A=(s.P(f"finger2-1.{sd}")-s.P(f"finger5-1.{sd}")).normalized(); F=(s.P(f"finger3-1.{sd}")-s.P(f"wrist.{sd}")).normalized(); ax=F.cross(N)
            s.rot(f"finger{i}-{j}.{sd}",ax,deg)
    def face(s,**k):
        for b in s.K[1:]: b.value=0
        for n,v in k.items():
            for x in ((n,) if n in s.K else (n+"Left",n+"Right")): s.K[x].value=v
    def look(s,target,k=1,maxh=60):
        """gira cabeza hacia un punto; el frente sale del yaw/orientacion de la cabeza"""
        e=(s.P("eye.L")+s.P("eye.R"))/2; h=s.P("head"); R=(s.P("eye.R")-s.P("eye.L")).normalized(); U=(e-h); U=(U-R*U.dot(R));
        fwd=s.fwd(); q=fwd.rotation_difference((V(target)-e).normalized())
        if math.degrees(q.angle)>maxh: q=Q(q.axis,math.radians(maxh))
        for b,f in(("neck01",.3),("head",.7)):
            s._apply(b,Q(q.axis,q.angle*f*k).to_matrix())
    def reach(s,sd,tg,pole,k=1):
        """lleva la muñeca a un punto (dos huesos); pole: hacia donde apunta el codo"""
        u,l,wr=f"upperarm01.{sd}",f"lowerarm01.{sd}",f"wrist.{sd}"; A,B,C=s.P(u),s.P(l),s.P(wr); a=(B-A).length; b=(C-B).length
        T_=C.lerp(V(tg),k); d=T_-A; D_=min(d.length,(a+b)*.995); d.normalize(); x=(a*a-b*b+D_*D_)/(2*D_); h=math.sqrt(max(0,a*a-x*x)); pl=V(pole); pl=(pl-d*pl.dot(d)).normalized()
        e=A+d*x+pl*h; s.aim(u,l,e-A); s.aim(l,wr,A+d*D_-s.P(l))
    def dir(s):
        y=s.root.rotation_euler.z; return V((math.sin(y),-math.cos(y),0)),V((math.cos(y),math.sin(y),0))
    def fwd(s):
        pb=s.arm.pose.bones["head"]; r=s.arm.data.bones["head"].matrix_local
        # frente en reposo: -Y del mundo con armature sin girar
        rel=(s.arm.matrix_world.to_3x3()@pb.matrix.to_3x3()@r.to_3x3().inverted()); return (rel@s.front0).normalized()
    def arms_down(s,out=.16):
        for sd,sg in(("L",1),("R",-1)): pass
REP=("yo","yop","yob","jefe","jefep","am","m1","m2","h1"); CH={}
for n_ in REP:
    c=Char(n_); CH[n_]=c; c.place((0,0,0)); c.pose(None,0); m3=c.arm.matrix_world.to_3x3(); c.m0=m3; c.m0i=m3.inverted(); c.front0=(m3.inverted()@V((0,-1,0))).normalized(); c.hip=c.P("upperleg01.L").z; c.e0=(c.P("eye.L")+c.P("eye.R"))/2-c.P("head")
yo=YO=CH["yo"]; yop,yob,jefe,jefep,am,m1,m2,h1=[CH[k] for k in REP[1:]]
S.render.fps=FPS
GL=[light(f"gl{i}","POINT",0,(0,0,0),size=.02,col=(1,.72,.2)) for i in range(4)]
gm=mat("glow",(1,.78,.25),.5,emit=14); GE=[ball(S.collection,gm,(0,0,0),.0165,20) for i in range(4)]
# --- cosas que se pegan a los personajes ---
PRO=bpy.data.collections.new("PRO"); S.collection.children.link(PRO)
rosa=mat("rosa",(.95,.45,.60),.95); rosa2=mat("rosa2",(1,.72,.80),.95)
def pantufla(m,m2):
    def f():
        ball(PRO,m,(0,-.055,-.030),(.066,.158,.062)); ball(PRO,m,(0,-.12,-.012),(.066,.085,.062))
        for sg in(-1,1): o=ball(PRO,m,(sg*.030,-.075,.085),(.016,.013,.062),14); o.rotation_euler=(.25,sg*.25,0); ball(PRO,eyew,(sg*.024,-.184,.018),.014,12); ball(PRO,eyeb,(sg*.024,-.196,.018),.0075,10)
        ball(PRO,m2,(0,-.205,-.004),.011,10)
    return grupo(PRO,(0,0,0),0,f)
PAN={c:[pantufla(a,b) for _ in(0,1)] for c,a,b in((yop,rosa,red),(yob,rosa,red),(jefep,mat("celeste",(.35,.6,.95),.95),red))}
def gorro():   # gorro de baño
    ball(PRO,mat("gorro",(1,.45,.68),.35),(0,.075,.078),(.098,.124,.094)); 
    pts=[(.097*math.cos(a*math.pi/8),.070+.122*math.sin(a*math.pi/8),.060+.020*math.sin(a*math.pi/8+math.pi)) for a in range(16)]; tube(PRO,rosa2,pts,.011,True)
    for k in range(12): a=k*2.4; h=.25+.7*(k/12); r=math.sqrt(1-h*h); ball(PRO,white,(.094*r*math.cos(a),.075+.120*r*math.sin(a),.078+.093*h),.014,10)
for c_ in(yop,yob,jefep):
    for m_ in c_.mesh.data.materials:
        if m_.name.split('.')[0] in('Shoes','Flip-flop soles','Flip-flop straps'):
            b_=[x for x in m_.node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0]
            for l in list(b_.inputs['Base Color'].links): m_.node_tree.links.remove(l)
            b_.inputs['Base Color'].default_value=(.35,.6,.95,1) if c_ is jefep else (.95,.45,.60,1); b_.inputs['Roughness'].default_value=.95
GOR=grupo(PRO,(0,0,0),0,gorro)
def dormilon():   # gorro de dormir a rayas
    n=15
    for k in range(n):
        q=k/(n-1); x=.24*q*q; z=.095+.20*q-.26*q*q*q; r=.102*(1-q)**.75+.012; ball(PRO,red if k%2 else white,(x,.072+.01*q,z),(r*.98,r*1.22 if k<3 else r,r*.62 if k<4 else r),20)
    ball(PRO,white,(.26,.082,.03),.034,16); pts=[(.099*math.cos(a*math.pi/8),.070+.124*math.sin(a*math.pi/8),.068-.012*math.sin(a*math.pi/8)) for a in range(16)]; tube(PRO,white,pts,.017,True)
DOR=grupo(PRO,(0,0,0),0,dormilon)
TZ=taza(PRO,mat("tazab",(.95,.25,.2),.3)); CEP=grupo(PRO,(0,0,0),0,lambda:(box(PRO,wood,-.012,.012,-.010,.010,-.10,.14,.004),box(PRO,wood,-.024,.024,-.014,.014,.10,.24,.006),box(PRO,eyew,-.022,.022,-.045,-.012,.105,.235,.003)))
PER=lamina(PRO,mat("permiso",(1,1,1),.8,"t_permiso.png"),-.105,.105,-.147,.147,0)
VAP=[]
def vis(e,v):
    for o in e.children: o.hide_render=not v

# ---------- camara ----------
cam=bpy.data.objects.new("cam",bpy.data.cameras.new("cam")); S.collection.objects.link(cam); S.camera=cam; cam.data.dof.use_dof=True; cam.data.clip_start=.02
def ease(x): x=min(1,max(0,x)); return x*x*(3-2*x)
def eout(x): x=min(1,max(0,x)); return 1-(1-x)**3
def back(x): x=min(1,max(0,x)); return 1+2.7*(x-1)**3+1.7*(x-1)**2
def L(a,b,k): return V(a).lerp(V(b),k) if hasattr(a,"__len__") else a+(b-a)*k
def shoot(loc,tgt,lens,fr,roll=0,f=4,sh=.006):
    n=V((math.sin(fr*.13)*sh,math.cos(fr*.11)*sh,math.sin(fr*.09+1)*sh)); loc=V(loc)+n; d=V(tgt)-loc
    cam.location=loc; cam.rotation_euler=(d.to_track_quat("-Z","Y")@Q((0,0,1),math.radians(roll))).to_euler(); cam.data.lens=lens; cam.data.dof.focus_distance=d.length; cam.data.dof.aperture_fstop=f
def yaw(a,b): return math.atan2(b[0]-a[0],-(b[1]-a[1]))
env=json.load(open(W+"env.json"))
def mouth(fr): return env[fr] if fr<len(env) else 0
def blink(fr,o=0):
    k=(fr+o)%83; return 1 if k in(1,2) else .5 if k in(0,3) else 0
def seated(a,c=None,off=(0,0,0)):
    """yo en la cama; a=0 acostado, a=1 sentado"""
    c=c or yo
    c.place(V(off)+V((bcx,.07,MZ+.135)),0,-math.pi/2); c.pose(None,0)
    for sd,sg in(("L",1),("R",-1)):
        c.aim(f"upperleg01.{sd}",f"lowerleg01.{sd}",(sg*.05,-1,0)); c.aim(f"lowerleg01.{sd}",f"foot.{sd}",(sg*.03,-1,0)); c.aim(f"foot.{sd}",f"toe2-1.{sd}",(sg*.15,-.85,.42))
    for b,k in(("spine05",30),("spine04",22),("spine03",14),("spine02",8)):
        if a: c.rot(b,(1,0,0),k*a)
    U=(c.P("neck01")-c.P("spine05")).normalized(); F=V((0,-U.z,U.y)) if U.z>.0 else V((0,0,1)); F=U.cross(V((1,0,0)));  F=F if F.z>=-.3 and (F.y<=.01) else -F
    return U,F
def cross_arms(U,F,c=None):
    c=c or yo
    for sd,sg in(("L",1),("R",-1)):
        c.aim(f"upperarm01.{sd}",f"lowerarm01.{sd}",-U*.95+V((sg*.42,0,0))+F*.30)
        c.aim(f"lowerarm01.{sd}",f"wrist.{sd}",V((-sg*.9,0,0))+U*.26+F*(.46 if sd=="L" else .24))
        c.hand(sd,V((-sg*.9,0,0))+U*.36-F*.12,-F)
# ---------- ayudas ----------
def glow(on_):
    cs=[(c,v) for c,v in on_.items() if v>0][:2]
    for i in range(4):
        if i//2<len(cs):
            c,v=cs[i//2]; p=c.P(("eye.L","eye.R")[i%2]); GE[i].location=p; GE[i].hide_render=False; GL[i].location=p+c.fwd()*.035; GL[i].data.energy=.16*v
        else: GE[i].hide_render=True; GL[i].data.energy=0
    gm.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value=14*max([0,*on_.values()])
def on(n,e): bpy.data.lights[n].energy=e
def dedos(c,sd,arr):
    for i,d in arr: c.curl(sd,i,d)
def puno(c,sd,d=60): dedos(c,sd,((2,d),(3,d),(4,d),(5,d),(1,d*.4)))
def indice(c,sd,d):
    dedos(c,sd,((3,62),(4,66),(5,68),(1,25)))
    for j in(1,2): c.aim(f"finger2-{j}.{sd}",f"finger2-{j+1}.{sd}",d)
def pulgar(c):
    c.curl("R",5,66); c.aim("finger1-1.R","finger1-2.R",(-.55,-.45,.6)); c.aim("finger1-2.R","finger1-3.R",(-.9,-.3,.25)); c.rot("finger1-3.R",(0,1,0),-25)
def of(x,y,z=0): return V((O+x,y,z))
def ju(x,y,z=0): return V((B+x,y,z))
def co(x,y,z=0): return V((Z+x,y,z))
def sent(c,p,yw,seat=.48,k=1,ab=.10,manos=True):
    """sienta a c en p mirando a yw; k=0 de pie, k=1 sentado"""
    z1=seat+.095-c.hip; c.place((p[0],p[1],p[2]+z1*k),yw); c.pose(None,0); f,l=c.dir()
    for sd,sg in(("L",1),("R",-1)):
        c.aim(f"upperleg01.{sd}",f"lowerleg01.{sd}",V((0,0,-1)).lerp(f+V((0,0,-.05)),k)+l*sg*ab); c.aim(f"lowerleg01.{sd}",f"foot.{sd}",V((0,0,-1))+f*.04); c.aim(f"foot.{sd}",f"toe2-1.{sd}",f+l*sg*.12+V((0,0,-.42)))
        if manos: kn=c.P(f"lowerleg01.{sd}"); c.reach(sd,kn-f*.12+V((0,0,.115)),l*sg-f*.4+V((0,0,.1))); c.hand(sd,f-l*sg*.1+V((0,0,-.1)),V((0,0,-1)))
    return f,l
def teclea(c,p,yw,z,T,o=0,d=.33):
    f,l=sent(c,p,yw,manos=False)
    for sd,sg in(("L",1),("R",-1)):
        w_=V(p)+f*d+l*sg*.105; w_.z=z+.065+.010*max(0,math.sin(T*19+o+sg*1.3)); c.reach(sd,w_,l*sg-f*.5+V((0,0,-.8))); c.hand(sd,f-l*sg*.12+V((0,0,-.18)),V((0,0,-1)))
        for i in(2,3,4,5): c.curl(sd,i,16+9*math.sin(T*23+i*1.7+o+sg))
    return f,l
def pantu(c):
    for g,sd in zip(PAN[c],("L","R")): vis(g,True); c.pega(g,f"foot.{sd}",(0,0,0))
def toma_taza(c,sd,p,f,l,sg,k=1):
    """la mano sd sostiene la taza con el centro en p"""
    TZ.location=p; TZ.rotation_euler=(0,0,math.atan2((l*sg).y,(l*sg).x)-math.pi/2); 
    c.reach(sd,V(p)+l*sg*.085-f*.045+V((0,0,-.045)),l*sg*.6-f*.4+V((0,0,-1)),k); c.hand(sd,f*.75-l*sg*.45+V((0,0,.25)),-l*sg*.7-f*.45); dedos(c,sd,((2,48),(3,50),(4,52),(5,54),(1,18)))
def dormir(c,off=(0,0,0),T=0,a=0,br="cruz",z=0):
    U,F=seated(a,c,V(off)+V((0,0,z)))
    if br=="cruz": cross_arms(U,F,c)
    else:
        for sd,sg in(("L",1),("R",-1)): c.aim(f"upperarm01.{sd}",f"lowerarm01.{sd}",-U+V((sg*.14,0,0))); c.aim(f"lowerarm01.{sd}",f"wrist.{sd}",-U+V((sg*.02,0,0))+F*.05); c.hand(sd,-U,V((-sg,0,0)))
    return U,F
def cama(x,y,z=0,yw=0,E=None):
    E=E or BE; E.rotation_euler.z=yw; R_=M.Rotation(yw,3,"Z"); E.location=V((x,y,z))-R_@V((bcx,0,0)); return E.location.copy()
def oficina(k):
    for n in("ofA","ofB","ofC","ofD","ofS"): on(n,LUZ[n]*k)
    b=panel.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]; b.default_value=3.2*k
    ciudad.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value=1.5*(k if k==1 else .06)
OX,OY=-1.95,.92     # cama junto al escritorio del jefe
AMB=dict(jefe="OFI",sonrie="OFI OFW",trabaja="OFI OFW",error="OFI",permiso="OFI",tres="OFI",pijama="OFI OFW",pantufla="OFI OFW",empuja="OFI OFW BED",junto="OFI BED",pregunta="OFI BED",tapate="OFI BED",apaga="OFI BED",reglas="OFI BED",cactus="OFI BED",dos="OFI BED",
 calzon="COP",bano="COP",entra="COP",ocupado="COP",sigue="OFI BED",desayuno="OFI DES",junta="JUN",bata="JUN",sienta="JUN",sillon="JUN",callados="JUN",ojos="JUN",susurro="JUN",ahora="JUN",llega="EXT BED",camas="INT BED BD2",porque="INT BED BD2")
def preparar(n):
    A=AMB[n].split()
    for k in NOMC: globals()[k].hide_render=k not in A
    for k,v in LUZ.items(): on(k,v)
    for c in CH.values(): c.show(False)
    for e in(GOR,DOR,TZ,CEP,*[x for p in PAN.values() for x in p]): vis(e,False)
    PER.hide_render=True; CZM.hide_render=n!="calzon"; CZI.hide_render=n!="calzon"
    for o in GOT: o.hide_render=n not in("bano","entra","ocupado")
    BE.rotation_euler.z=BE2.rotation_euler.z=0; BE.location=BE2.location=(0,0,0)
    if "OFI" in A and "BED" in A and n!="empuja": cama(O+OX,OY)
    tap=n in("tapate","apaga","reglas","cactus"); DV.hide_render=tap; DV2.hide_render=not tap; DV2.scale=(1,1,1); DV2.location.y=0; DV2.data.shape_keys.key_blocks['plana'].value=0; DVJ.data.shape_keys.key_blocks['plana'].value=0
    pl=1 if n in("dos","sigue") else 0; DV.data.shape_keys.key_blocks["plana"].value=pl
    vis(LAPJ,n not in("desayuno",)); vis(SJ,n!="desayuno"); vis(SB,True)
    oficina(1); w.node_tree.nodes["Background"].inputs[1].default_value=.75 if "EXT" in A else 0
    on("noche",0); on("porche",0); on("hallI",0); S.view_settings.exposure=0 if "EXT" in A else .8 if "INT" in A else .5
    hinge.rotation_euler.z=0; HC.rotation_euler.z=0; HJ.rotation_euler.z=0; dh.rotation_euler.z=0
    for o in RELOC: o.hide_render="BD2" in A
RELOC=[o for o in INT.objects if X+.6<o.location.x<X+2.05 and 1.3<o.location.y<2.05 and o.location.z<1.5]
def ver(*cs):
    for c in cs: c.show(True)
def sonrisa(c,fr,o=0,**k): c.face(**{**dict(mouthSmile=1,browOuterUp=.5,eyeSquint=.35,eyeBlink=blink(fr,o),jawOpen=.10),**k})
def empleados(T,fr,quien=(("am",0),("m1",1),("h1",2)),mira=None,tecla=True):
    for n,i in quien:
        c=CH[n]; ver(c); teclea(c,of(WX[i],-2.26),0,.745,T if tecla else 0,i*2.1)
        c.look(mira if mira is not None else of(WX[i],-2.95,.90),maxh=70)
# ---------- tomas ----------
def t_jefe(t,u,T,fr):
    ver(yo,jefe); FA=of(-.36,-.85); YA=of(.88,-1.71); y0=yaw(FA,YA)*.75; jefe.place(FA,y0); yo.place(YA,yaw(YA,FA)); jefe.pose("Idle",T+1); yo.pose("Idle",T); k=back((t-.1)/.45); fw,rt=jefe.dir()
    for sd,sg in(("L",1),("R",-1)):
        d0=(jefe.P(f"lowerarm01.{sd}")-jefe.P(f"upperarm01.{sd}")).normalized(); jefe.aim(f"upperarm01.{sd}",f"lowerarm01.{sd}",d0.lerp(rt*sg*.95+fw*.25+V((0,0,-.35+.04*math.sin(T*9))),k))
        d1=(jefe.P(f"wrist.{sd}")-jefe.P(f"lowerarm01.{sd}")).normalized(); jefe.aim(f"lowerarm01.{sd}",f"wrist.{sd}",d1.lerp(rt*sg*.75+fw*.5+V((0,0,.45+.06*math.sin(T*9+sg))),k))
        if k>.3: jefe.hand(sd,rt*sg*.8+fw*.2+V((0,0,.55)),fw+V((0,0,.6)))
    jefe.look(yo.P("head")+V((-.1,-.25,.04))); yo.look(jefe.P("head")+V((0,0,.08))); jefe.face(jawOpen=.55*mouth(fr) if t>.9 else .1,mouthSmile=.85,browInnerUp=.4,browOuterUp=.5,eyeBlink=blink(fr,20)); yo.face(eyeBlink=blink(fr))
    k=eout(t/.55); shoot(L(of(1.7,-4.3,1.7),of(1.15,-3.35,1.72),k)+V((-.05,.08,0))*t,L(of(-.10,-.9,1.35),of(-.10,-.95,1.45),k),L(26,27.5,k),fr,roll=L(-6,0,k),f=5)
def t_sonrie(t,u,T,fr):
    empleados(T,fr,tecla=t>1.7); k=ease((t-1.75)/.3); c=of(L(.25,.45,ease(u)),L(-4.75,-4.35,ease(u)),1.5); shoot(c,of(2.12,-2.3,1.07),34,fr,f=10)
    for i,x in enumerate((am,m1,h1)): x.look(cam.location,1-k,60); sonrisa(x,fr,i*23,jawOpen=.16)
def t_trabaja(t,u,T,fr):
    empleados(T*1.35,fr); shoot(L(of(-.25,-3.9,1.55),of(.0,-3.65,1.5),ease(u)),of(2.2,-2.42,1.0),31,fr,f=9)
    for i,x in enumerate((am,m1,h1)): sonrisa(x,fr,i*23,eyeWide=.6,eyeSquint=0)
def t_error(t,u,T,fr):
    ver(yo); yo.place(of(-.5,-1.6),0); yo.pose("Idle",T); k=eout((t-.80)/.22); shoot(L(of(-.5,-3.25,1.62),of(-.5,-2.55,1.66),k)+V((0,.03*t,0)),L(of(-.5,-1.6,1.50),of(-.5,-1.6,1.655),k),50,fr,roll=L(0,-4,k),f=11); yo.look(cam.location); yo.face(browDown=.75*ease((t-.75)/.2),eyeSquint=.35,mouthPress=.5)
def t_permiso(t,u,T,fr):
    ver(yo); PER.hide_render=False; yo.place(of(-.5,-1.6),.12); yo.pose("Idle",T); f,l=yo.dir(); k=back((t-.1)/.35); ch=yo.P("spine02")
    yo.reach("R",ch+f*.37-l*.235+V((0,0,.05)),-l*.6+V((0,0,-1)),min(1,max(0,k)))
    if k>.4: yo.hand("R",V((0,0,1))+f*.25+l*.1,l*.55-f*.5); dedos(yo,"R",((2,38),(3,44),(4,50),(5,55),(1,24)))
    PER.location=(yo.P("finger2-2.R")+yo.P("finger1-3.R"))/2+V((.0,-.014,.172)); PER.rotation_euler=(math.radians(-5),0,math.radians(3))
    q=ease((t-.9)/.8); shoot(L(of(-.52,-3.7,1.52),of(-.66,-2.95,1.50),q),L(of(-.55,-1.6,1.42),of(-.70,-1.95,1.46),q),L(40,46,q),fr,f=11); yo.look(cam.location); yo.face(browOuterUp=.7,mouthPress=.3,eyeBlink=blink(fr,40))
def t_dedos(c,t,n):
    k=back(t/.28); c.aim("upperarm01.R","lowerarm01.R",((c.P("lowerarm01.R")-c.P("upperarm01.R")).normalized()).lerp(V((-.30,-.35,-.88)),k)); c.aim("lowerarm01.R","wrist.R",((c.P("wrist.R")-c.P("lowerarm01.R")).normalized()).lerp(V((-.10,-.34,.93)),k)); c.hand("R",V((-.05,-.1,1)),V((.12,-1,0)))
    if n==3:
        pulgar(c)
        for i,d in((2,-3),(3,-5),(4,-11)): c.curl("R",i,d)
    else: pulgar(c); dedos(c,"R",((4,68),(2,-3),(3,-5)))
def t_tres(t,u,T,fr):
    ver(yo); yo.place(of(-.5,-1.6),0); yo.pose("Idle",T); t_dedos(yo,t,3); shoot(L(of(-.5,-3.75,1.55),of(-.5,-3.5,1.55),ease(u)),of(-.6,-1.6,1.5),44,fr,f=9); yo.look(cam.location); yo.face(browDown=.35,browOuterUpLeft=.5,mouthPress=.3)
def camina(c,p,yw,T,v=.8): c.place(p,yw); c.pose("Walk",T)
def t_pijama(t,u,T,fr):
    y=-.55-.85*t; ver(yop); camina(yop,of(-.55,y),0,T); pantu(yop); empleados(0,fr,mira=yop.P("head"),tecla=False); k=ease((t-.1)/1.2)
    for i,x in enumerate((am,m1,h1)): x.face(eyeWide=.9,browInnerUp=.9,jawOpen=.3)
    shoot(of(L(-.95,-.7,k),-5.3,L(.45,1.35,k)),V((O-.38,y,L(.35,1.12,k))),33,fr,f=9); yop.look(cam.location,.7); yop.face(mouthPress=.4,browDown=.3)
def t_pantufla(t,u,T,fr):
    y=-2.0-.8*t; ver(yop); camina(yop,of(-.55,y),0,T); pantu(yop); shoot(of(-1.35,y-1.02,.22),of(-.52,y-.05,.15),35,fr,f=11)
def t_empuja(t,u,T,fr):
    by=-1.0-.62*t; gx=-1.95; b=cama(O+gx,by,-.02); y=by+2.04; ver(yop); camina(yop,of(gx,y+.50),0,T); pantu(yop); DV.data.shape_keys.key_blocks["plana"].value=1
    for bn in("spine05","spine03"): yop.rot(bn,(1,0,0),8)
    for sd,sg in(("L",1),("R",-1)): yop.reach(sd,of(gx+sg*.27,y+.075,1.30),(sg*.8,.3,-.8)); yop.hand(sd,V((0,-.25,1)),V((0,-1,-.1)))
    jefe_escritorio(T,fr); jefe.look(yop.P('head'),maxh=75); jefe.face(eyeWide=1,browInnerUp=1,jawOpen=.55)
    shoot(L(of(-1.1,-5.0,1.85),of(-1.2,-5.2,1.75),ease(u)),of(-1.32,.4,1.02),29,fr,f=10); yop.look(cam.location,.6,40); yop.face(mouthPress=.5,browDown=.3)
OFF=V((O+OX-bcx,OY,0))
def jefe_escritorio(T,fr,mira=None):
    teclea(jefe,of(0,2.06),0,.76,0,d=.36); jefe.show(True)
def t_junto(t,u,T,fr):
    ver(yop); jefe_escritorio(T,fr); U,F=dormir(yop,OFF,T,a=1); yop.look(of(OX+.8,.5,1.8),maxh=45); yop.face(mouthPress=.3,eyeBlink=blink(fr)); jefe.look(yop.P("head")+V((0,0,.1)),maxh=75); jefe.face(eyeWide=1,browInnerUp=1,jawOpen=.35*ease((t-.4)/.3))
    shoot(L(of(-.75,-2.9,1.75),of(-.85,-2.3,1.7),ease(u)),of(-1.02,1.6,1.08),L(29,31,u),fr,f=9)
def t_pregunta(t,u,T,fr):
    ver(yop,jefe); dormir(yop,OFF,T,a=1); p=of(-.78,.42); jefe.place(p,yaw(p,of(OX+.1,2.2))); jefe.pose("Idle",T); f,l=jefe.dir(); k=ease(t/.25); b=.02*math.sin(t*20); ch=jefe.P("spine02")
    jefe.rot("spine05",l,14*k); ch=jefe.P("spine02")
    for sd,sg in(("L",1),("R",-1)): jefe.reach(sd,ch+f*(.32+b)+l*sg*.24+V((0,0,-.06)),l*sg*.5+V((0,0,-1)),k); jefe.hand(sd,f*.8+l*sg*.5+V((0,0,.15)),V((0,0,1)))
    jefe.look(yop.P("head"),maxh=60); yop.look(jefe.P("head"),maxh=50); jefe.face(jawOpen=.15+.6*mouth(fr),browInnerUp=1,eyeWide=.7,mouthFrown=.4); yop.face(mouthPress=.5,eyeBlink=blink(fr))
    shoot(L(of(-4.35,-.05,1.7),of(-4.1,.08,1.65),ease(u)),of(-1.35,1.42,1.16),24,fr,f=9)
def tapado(T,fr,**k):
    ver(yop); dormir(yop,OFF,T,br="lado",z=-.02)
def t_tapate(t,u,T,fr):
    tapado(T,fr); k=ease((t-.05)/.40); DV2.scale=(1,L(.62,1,k),1); DV2.location.y=0; c=of(OX,OY); shoot(L(c+V((.55,-.75,2.35)),c+V((.16,.72,2.38)),ease(u*1.2)),L(c+V((0,.95,.7)),c+V((0,1.42,.78)),ease(u)),L(30,40,u),fr,roll=L(8,0,ease(u)),f=8); yop.look(cam.location,maxh=22); yop.face(browDown=.4*k,mouthPress=.5,eyeWide=.25)
TOFF=1.45
def t_apaga(t,u,T,fr):
    k=0 if t>TOFF else 1; oficina(1 if k else .11); tapado(T,fr); ver(jefe); p=of(1.38,2.42); jefe.place(p,math.pi-.95); jefe.pose("Idle",T); r=ease((t-.55)/.5); q=1-ease((t-1.75)/.3)
    jefe.reach("R",of(1.63,2.86,1.215),(-.2,-.4,-1),min(r,q))
    if min(r,q)>.5: jefe.hand("R",V((.15,.5,.8)),V((.35,1,-.3))); indice(jefe,"R",V((.05,.6,.7)))
    shoot(L(of(.25,-3.2,2.35),of(.2,-2.85,2.3),ease(u)),of(-.10,2.0,1.10),L(24,24,u),fr,f=10); jefe.look(of(-.6,-.6,1.3),maxh=80); jefe.face(browInnerUp=1,mouthFrown=.8,eyeBlink=.3); yop.look(of(OX+.6,.4,2.0),maxh=25); on("juE",0)
    return {yop:0 if k else ease((t-TOFF-.12)/.15)}
def t_reglas(t,u,T,fr):
    oficina(.10); on("ofC",LUZ["ofC"]*.42); tapado(T,fr); ver(jefe); sent(jefe,of(0,2.06),0,manos=False); f,l=jefe.dir(); jefe.rot("spine05",(1,0,0),8); 
    for sd,sg in(("L",1),("R",-1)): e=(jefe.P("eye.L")+jefe.P("eye.R"))/2; jefe.reach(sd,e+V((sg*.115,-.045,-.155)),(sg,-.5,-1)); jefe.hand(sd,V((-sg*.10,.05,1)),V((-sg,.35,0)))
    shoot(L(of(.75,-1.05,2.0),of(.55,-.65,1.95),ease(u)),of(-.62,2.0,1.10),L(26,27,u),fr,f=10); jefe.look(cam.location+V((-.2,0,-.35)),maxh=40); jefe.face(browInnerUp=1,mouthFrown=.9,eyeWide=.3,eyeBlink=blink(fr,8)); yop.look(of(OX+.9,.2,2.0),maxh=28); return {yop:1}
def t_cactus(t,u,T,fr):
    oficina(.22); on("ofC",LUZ["ofC"]*1.0); s=.62; q=s/.558; cx,cy,cz_=O+.70,1.12,.76; k=ease(t/.9); m=.0055*q*(1 if 1.0<t<1.5 else -1 if t>1.7 else 0)
    for i in(1,3): TESO[i].location.x=cx+(-.023 if i==1 else .023)*q+m
    s_=.12 if (1.5<t<1.6 or .55<t<.63 or 2.4<t<2.48) else 1
    for i in(0,2): TESO[i].scale.z=.021*q*s_
    for i in(1,3): TESO[i].scale.z=.0095*q*s_
    shoot(L(V((cx-.55,-.35,1.34)),V((cx-.08,.22,1.20)),k)+V((0,.04*t,0)),V((cx,cy-.03,cz_+.50*s)),L(38,50,k),fr,f=6,sh=.002)
def ojos_teso():
    s=.62; q=s/.558; cx=O+.70
    for i in(1,3): TESO[i].location.x=cx+(-.023 if i==1 else .023)*q
    for i in(0,2): TESO[i].scale.z=.021*q
    for i in(1,3): TESO[i].scale.z=.0095*q
def t_dos(t,u,T,fr):
    ver(yop); yop.place(of(-.75,-1.3),.05); yop.pose("Idle",T); pantu(yop); t_dedos(yop,t-.05,2); z=ease((t-.9)/.4); shoot(L(of(-.72,-3.95,1.5),of(-.72,-3.4,1.55),z),L(of(-.82,-1.3,1.36),of(-.82,-1.3,1.47),z),41,fr,f=9); yop.look(cam.location); yop.face(browDown=.35,browOuterUpLeft=.5,mouthPress=.3,eyeBlink=blink(fr,12))
def t_calzon(t,u,T,fr):
    ver(yop,am); q=ease((t-.15)/1.0); CZI.location=co(-.95,L(.42,.12,q),.695); CZI.rotation_euler.x=math.radians(-82)
    p=co(.10,.10); yop.place(p,math.pi*.0+.35); yop.pose("Idle",T); f,l=yop.dir(); pantu(yop); yop.place(co(.40,.22),-math.pi/2-.35); yop.pose("Idle",T); f,l=yop.dir()
    k=ease((t-.05)/.5); m_=V((Z+.02,.62-.045,L(1.45,1.80,k))); CZM.location=m_; CZM.rotation_euler=(0,0,0)
    for sd,sg in(("L",1),("R",-1)):
        yop.reach(sd,m_+V((sg*.150+.05,-sg*.075,-.085)),l*sg*.6+V((.2,0,-.9))); yop.hand(sd,V((-.35,sg*.15,.9)),V((-.35,sg*.9,-.2))); dedos(yop,sd,((2,45),(3,48),(4,50),(5,52),(1,20)))
    pantu(yop); p=co(1.16,-.20); am.place(p,yaw(p,co(.0,.6))); am.pose("Idle",T+1); am.look(CZM.location+V((0,0,-.1)),maxh=70); am.face(browInnerUp=.7,noseSneer=.9,mouthFrown=.6,eyeWide=.6) if "noseSneerLeft" in am.K else am.face(browInnerUp=.7,mouthFrown=.7,eyeWide=.7)
    yop.look(of(0,0) if False else co(.15,-2.5,1.5),ease((t-1.1)/.35),75); yop.face(mouthPress=.4,browDown=.3); shoot(L(co(-.05,-3.6,1.55),co(.05,-3.2,1.5),ease(u)),co(.14,.4,1.18),28,fr,f=9)
def tina(t,T,fr,gr=False):
    ver(yop); yop.place((GAx,.32,-.60),0); yop.pose(None,0); vis(GOR,True)
    z1=.12+.095-yop.hip; yop.place((GAx,.27,z1),0); yop.pose(None,0)
    for sd,sg in(("L",1),("R",-1)): yop.aim(f"upperleg01.{sd}",f"lowerleg01.{sd}",(sg*.22,-.72,.72)); yop.aim(f"lowerleg01.{sd}",f"foot.{sd}",(sg*.02,-.30,-1)); yop.aim(f"foot.{sd}",f"toe2-1.{sd}",(sg*.1,-1,-.2))
    yop.pega(GOR,"head",yop.e0+V((0,0,-.02))); hd=yop.P("head"); CHO.location=(0,0,0)
    top=hd+yop.rel("head")@(yop.e0+V((0,.075,.17)))
    for i,o in enumerate(GOT):
        r=random.Random(i); ph=(T*1.7+i/len(GOT)*3.1)%1; a=r.uniform(0,2*math.pi); d=.05+.22*ph; o.location=top+V((d*math.cos(a),d*math.sin(a)*.8,.02+.30*ph-1.05*ph*ph)); s_=.012*(.6+.6*r.random()); o.scale=(s_,s_,s_*1.4)
def tallar(T):
    """cepillo de mango en la espalda"""
    b=.022*math.sin(T*15); c_=yop.P("head")+yop.rel("head")@(yop.e0+V((0,.055,.058))); p=c_+V((-.170,-.075,-.035+b)); yop.reach("R",p,(-1,-.25,-.1)); yop.hand("R",V((.42,.12+b*4,.85)),V((.85,.40,-.30))); dedos(yop,"R",((2,14),(3,14),(4,14),(5,16),(1,10)))
    e=yop.P("spine02"); yop.reach("L",e+V((.16,-.23,-.12+b*.5)),(1,-.1,-.7)); yop.hand("L",V((-.8,-.1,.4)),V((0,1,0)))
def t_bano(t,u,T,fr):
    tina(t,T,fr); tallar(T); shoot(L((GAx+.45,-3.5,1.45),(GAx+.18,-2.75,1.35),ease(u)),(GAx,.2,L(.80,.86,u)),L(37,40,u),fr,f=9); yop.look(cam.location,maxh=25); yop.face(eyeBlink=.85+.15*math.sin(T*5),mouthPucker=.7,browInnerUp=.6)
def t_entra(t,u,T,fr):
    tina(t,T,fr); tallar(T); HC.rotation_euler.z=math.radians(-100)*ease((t-.10)/.35)*-1; x=PD+.02; ver(m1); p=V((x-.05,.95-.12*ease((t-.3)/.4),0)); m1.place(p,-.35); m1.pose("Idle",T); f,l=m1.dir()
    vis(TZ,True); TZ.location=(0,0,0); toma_taza(m1,"R",m1.P("spine02")+f*.29-l*.09+V((0,0,-.05)),f,l,-1); k=ease((t-.55)/.2)
    m1.look(yop.P("head"),maxh=70); m1.face(eyeWide=k,browInnerUp=k,browOuterUp=.8*k,jawOpen=.55*k); yop.look(m1.P("head"),ease((t-.65)/.2),75); yop.face(eyeWide=.5*k,mouthPress=.3)
    shoot(L((GAx-.65,-3.55,1.5),(GAx-.45,-3.35,1.48),ease(u)),(GAx+.86,.45,1.05),29,fr,f=10)
def t_ocupado(t,u,T,fr):
    tina(t,T,fr); g=ease((t-.02)/.2); z=eout((t-.05)/.35); shoot(L((GAx+.55,-2.3,1.2),(GAx+.32,-1.32,1.16),z)+V((0,.05*t,0)),yop.P("head")+V((0,0,.055)),L(40,44,z),fr,roll=L(0,-5,z),f=11); yop.look(cam.location,maxh=45); yop.rot("head",(1,0,0),-3*math.sin(t*30)*mouth(fr)); vis(GOR,True); yop.pega(GOR,"head",yop.e0+V((0,0,-.02))); yop.face(jawOpen=.25+.75*mouth(fr),browDown=1,eyeWide=.4,mouthFrown=.4)
    for sd,sg in(("L",1),("R",-1)): e=yop.P("spine02"); yop.reach(sd,e+V((sg*.16,-.24,-.06)),(sg,-.1,-.6)); yop.hand(sd,V((-sg*.35,-.1,1)),V((-sg*.4,-1,0)))
    return {yop:ease((t-.35)/.2)}
def t_sigue(t,u,T,fr):
    ver(yop,jefe); yop.place(of(-.98,-1.6),.08); jefe.place(of(-.28,-1.45),-.12); yop.pose("Idle",T); jefe.pose("Idle",T+1.4); pantu(yop); shoot(L(of(-.72,-4.15,1.6),of(-.72,-3.85,1.62),ease(u)),of(-.70,-1.5,1.40),33,fr,f=9); k=back((t-.50)/.25)
    sh=yop.P("upperarm01.R"); d=(cam.location+V((-.05,0,-.16))-sh).normalized(); yop.reach("R",sh+d*.47,(-.6,0,-1),max(0,min(1,k)))
    if k>.3: yop.hand("R",d,V((1,0,-.25))); dedos(yop,"R",((3,82),(4,84),(5,86),(1,58))); [yop.aim(f"finger2-{j}.R",f"finger2-{j+1}.R",d) for j in(1,2)]
    ch=jefe.P("spine02")
    yop.look(cam.location); jefe.look(cam.location); yop.face(browDown=.3,mouthPress=.3,eyeBlink=blink(fr)); jefe.face(mouthFrown=.8,browInnerUp=1,eyeBlink=blink(fr,30))
def t_desayuno(t,u,T,fr):
    ver(yop,am); vis(LAPJ,False)
    for j,(c,x) in enumerate(((yop,-.42),(am,.42))):
        f,l=sent(c,of(x,1.96),0,manos=False); q=.5+.5*math.sin(T*4.6+j*2.2); hd=c.P("head"); boca=hd+V((0,-.115,.005 if c is am else 0)); bol=of(x,1.13,.86); s_=L(bol,boca+V((0,-.02,0)),ease(q)); hp=s_+V((-.10,-.01,-.02))
        c.reach("R",hp+V((-.075,.03,-.05)),(-1,.1,-.6)); c.hand("R",V((.6,-.55,.25)),V((.35,.2,-1))); dedos(c,"R",((2,45),(3,55),(4,60),(5,62),(1,20)))
        g=CUCH[j]; hp=(c.P("finger2-2.R")+c.P("finger1-3.R"))/2; dv_=(s_-hp).normalized(); g.location=hp+dv_*.035; g.rotation_mode="QUATERNION"; g.rotation_quaternion=dv_.to_track_quat("Z","X")
        c.reach("L",of(x+.17,1.28,.80),(1,.2,-.6)); c.hand("L",V((-.35,-1,-.05)),V((0,0,-1))); c.look(L(of(-.1,-2.2,1.35),bol+V((0,-.1,0)),.12+.1*q)); c.face(jawOpen=.45*ease((q-.6)/.3) if q>.6 else .07+.07*math.sin(T*17),eyeBlink=blink(fr,j*30),**(dict(mouthSmile=.5) if c is am else dict(browDown=.3)))
    shoot(L(of(.08,-1.75,1.42),of(.03,-1.25,1.38),ease(u)),of(0,1.6,1.12),36,fr,f=11)
def junta(T,fr,mira=None,cara=None,manos=True):
    for x,y,n in JP:
        c=CH[n]; ver(c); yw=math.pi/2 if x<0 else -math.pi/2; f,l=sent(c,ju(x*1.02,y),yw,manos=False)
        for sd,sg in(("L",1),("R",-1)): c.reach(sd,ju(x*.60,y)+l*sg*.13+V((0,0,.80)),l*sg+V((0,0,-.4))); c.hand(sd,f-l*sg*.4,V((0,0,-1)))
        if mira is not None: c.look(mira,maxh=80)
        c.face(**(cara or dict(browDown=.3,mouthPress=.3,eyeBlink=blink(fr,hash(n)%60 if False else ord(n[0])+ord(n[-1])))))
def jefe_junta(manos="mesa"):
    ver(jefe); f,l=sent(jefe,ju(0,.86),0,manos=False)
    for sd,sg in(("L",1),("R",-1)):
        if manos=="mesa": jefe.reach(sd,ju(sg*.18,.40,.84),(sg,.2,-.5)); jefe.hand(sd,V((-sg*.6,-1,0)),V((0,0,-1)))
        else: jefe.reach(sd,ju(sg*.30,.80,.755),(sg*.25,1,-.35)); jefe.hand(sd,V((0,-1,-.1)),V((0,0,-1)))
def t_junta(t,u,T,fr):
    jefe_junta(); junta(T,fr,mira=jefe.P("head")); jefe.look(ju(0,-4,1.3)); jefe.face(jawOpen=.10+.28*abs(math.sin(T*8)),browDown=.5)
    shoot(L(ju(.0,-5.6,2.05),ju(0,-4.0,1.62),ease(u)),L(ju(0,-.4,1.12),ju(0,.6,1.22),ease(u)),L(27,30,ease(u)),fr,f=10)
def bata(c,T): pantu(c)
def t_bata(t,u,T,fr):
    HJ.rotation_euler.z=math.radians(100)*ease(t/.35); ver(yob); x=-2.35+.12*ease(t/2); y=2.75-1.0*min(t,1.9)*.85; p=ju(x,y); camina(yob,p,.10,T*.8); f,l=yob.dir(); pantu(yob); vis(TZ,True); toma_taza(yob,"R",yob.P("spine02")+f*.30-l*.13+V((0,0,.0)),f,l,-1)
    k=ease((t-.1)/1.3); shoot(L(ju(-1.45,-1.85,.95),ju(-1.75,-1.35,1.5),k),L(ju(-2.25,2.0,.95),ju(-2.2,y,1.38),k),L(30,34,k),fr,f=9); yob.look(cam.location,.85); yob.face(browDown=.3,mouthPress=.4,eyeSquint=.3,eyeBlink=blink(fr,3))
    junta(T,fr,mira=yob.P("head"),cara=dict(eyeWide=.9,browInnerUp=.8,jawOpen=.3)) if k<0 else None
def en_piernas(T,fr,k=1,sorbo=0,mira=None):
    """yo sentado de lado en las piernas del jefe"""
    p=ju(L(-.62,-.23,k),.86-.27); f,l=sent(yob,p,math.pi/2-.10,.665,k=k,ab=.05,manos=False); ver(yob); pantu(yob)
    vis(TZ,True); ch=yob.P("spine02"); hd=yob.P("head"); a=ch+f*.27-l*.15+V((0,0,-.04)); 
    b=(yob.P('eye.L')+yob.P('eye.R'))/2+f*.070-l*.004+V((0,0,-.124)); toma_taza(yob,"R",L(a,b,sorbo),f,l,-1)
    if mira is not None: yob.look(mira,1-ease(sorbo*2.5),55); TZ.rotation_euler.x=0
    kn=yob.P("lowerleg01.L"); yob.reach("L",kn-f*.14+V((0,0,.12)),l-f*.3); yob.hand("L",f-l*.1+V((0,0,-.1)),V((0,0,-1))); return f,l
def t_sienta(t,u,T,fr):
    jefe_junta("brazos"); k=ease((t-.55)/.45); en_piernas(T,fr,k); junta(T,fr,mira=yob.P("head"),cara=dict(eyeWide=.9*k,browInnerUp=.9,jawOpen=.45*k)); yob.look(ju(-.3,-3,1.35),maxh=65); yob.face(mouthPress=.4,browDown=.2)
    jefe.look(yob.P("head"),maxh=60); jefe.face(eyeWide=.6+.4*k,browInnerUp=1,mouthStretch=.7*k,jawOpen=.25*k); shoot(L(ju(.35,-3.3,1.85),ju(.22,-2.5,1.62),ease(u)),ju(-.08,.55,1.12),L(29,32,ease(u)),fr,f=10)
def t_sillon(t,u,T,fr):
    jefe_junta("brazos"); s_=ease((t-.45)/.35)*(1-ease((t-1.35)/.35)); en_piernas(T,fr,1,s_,ju(-.1,-2.4,1.5)); yob.face(eyeBlink=.9*s_ if s_>.05 else blink(fr),mouthPucker=.4*s_,browOuterUp=.3)
    jefe.look(ju(.25,-2.2,1.4),maxh=40); jefe.face(eyeWide=1,browInnerUp=1,mouthPress=.6,mouthFrown=.6); shoot(L(ju(.28,-1.55,1.50),ju(.20,-1.25,1.48),ease(u)),ju(-.10,.7,1.30),L(33,35,u),fr,f=10)
def t_callados(t,u,T,fr):
    junta(T,fr,mira=ju(0,.7,1.35),cara=dict(eyeWide=1,browInnerUp=1,jawOpen=.75*ease((t-.15)/.3))); shoot(L(ju(.35,.55,1.50),ju(-.35,.55,1.50),ease((t-.35)/.8)),L(ju(-.95,-1.2,1.10),ju(.95,-1.2,1.10),ease((t-.35)/.8)),29,fr,f=11)
def t_ojos(t,u,T,fr):
    jefe_junta("brazos"); en_piernas(T,fr,1,0); k=ease((t-.45)/.9); yob.look(L(ju(1.0,-1.6,1.45),jefe.P("head")+V((0,-.03,.06)),k),maxh=85); jefe.look(L(ju(.2,-2,1.4),yob.P("head")+V((0,0,.05)),ease((t-.9)/.6)*.85),maxh=55); yob.face(browDown=.55*k,mouthPress=.4,eyeWide=.3*k); jefe.face(eyeWide=1,browInnerUp=1,mouthFrown=.6)
    shoot(L(ju(1.30,-.75,1.52),ju(1.22,-.28,1.52),ease(u)),L(ju(-.10,.66,1.36),ju(-.10,.68,1.42),ease(u)),L(36,42,u),fr,f=11)
def t_susurro(t,u,T,fr):
    q=1-.72*ease(t/.6); on("juA",LUZ["juA"]*q); on("juB",LUZ["juB"]*q); on("juC",LUZ["juC"]*q); panel.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value=3.2*q
    jefe_junta("brazos"); en_piernas(T,fr,1,0); f,l=yob.dir(); k=ease(t/.6)
    yob.rot("spine03",f,-7*k); yob.look(jefe.P("head")+V((.07,.05,.05)),maxh=85); yob.face(jawOpen=.08+.34*mouth(fr),mouthPucker=.4,browDown=.4); jefe.look(ju(.45,-1.7,1.45),maxh=35); jefe.face(eyeWide=ease((t-.7)/.4),browInnerUp=1,mouthFrown=.6,mouthPress=.3)
    shoot(L(ju(1.18,-.22,1.52),ju(.98,-.10,1.52),ease(u)),L(ju(-.10,.68,1.42),ju(-.09,.70,1.43),ease(u)),L(43,46,u),fr,roll=L(0,3,ease(u)),f=12); return {yob:ease((t-1.25)/.3)}
def t_ahora(t,u,T,fr):
    q=.45+.0*t; on("juA",LUZ["juA"]*q); on("juC",LUZ["juC"]*q); jefe_junta("mesa"); z=eout((t-.1)/1.6); shoot(L(ju(.0,-1.7,1.42),ju(0,-.75,1.40),z),jefe.P("head")+V((0,0,.03)),L(42,46,z),fr,roll=L(0,-3,z),f=11); jefe.look(cam.location); s_=ease((t-.75)/.3); jefe.face(mouthSmile=1*s_,browDown=.6*s_,browInnerUp=.6*(1-s_),eyeWide=.4,jawOpen=.10*s_); return {jefe:s_}
def t_llega(t,u,T,fr):
    by=-7.0+1.0*t; cama(0,by,-.0,math.pi); DV.data.shape_keys.key_blocks["plana"].value=1; y=by+.22+.52; ver(jefep); camina(jefep,(0,y,0),math.pi,T); pantu(jefep); jefep.rot("spine05",(1,0,0),-7)
    for sd,sg in(("L",1),("R",-1)): jefep.reach(sd,V((-sg*.33,by+.30,.74)),(-sg*.7,-.6,.2)); jefep.hand(sd,V((0,-.8,-.5)),V((sg*.2,-.5,-1))); puno(jefep,sd,45)
    shoot(L((1.55,-2.0,1.75),(1.30,-1.85,1.8),ease(u)),(.0,by-.1,1.05),31,fr,f=10); jefep.look(cam.location,.8,45); on('fillE',3.2); vis(DOR,True); jefep.pega(DOR,"head",jefep.e0+V((0,0,-.02))); jefep.face(mouthSmile=.9,eyeWide=.4,browOuterUp=.5,jawOpen=.12)
XA,XB=X-1.35,X+.38
def recamara(T,fr,ay=0,aj=0):
    cama(XA,0); cama(XB,0,E=BE2); on("lamp",0); on("nightfill",40); on("fillI",26); on("moonL",40); 
def t_camas(t,u,T,fr):
    recamara(T,fr); ver(yop,jefep); a=ease((t-.35)/.4); U,F=dormir(yop,V((XA-bcx,0,0)),T,a=a); U2,F2=dormir(jefep,V((XB-bcx,0,0)),T); jefep.rot("head",(0,1,0),-6); vis(DOR,True); jefep.pega(DOR,"head",jefep.e0+V((0,0,-.02))); jefep.face(eyeBlink=1,mouthSmile=.6,jawOpen=.2+.14*math.sin(T*3)); yop.look(L(V((XA,.5,2)),jefep.P("head"),ease((t-.7)/.3)),maxh=80); yop.face(eyeWide=1,browInnerUp=.9,jawOpen=.3*ease((t-.9)/.2))
    shoot(L((X-.45,-2.75,2.45),(X-.47,-2.2,2.4),ease(u)),(X-.47,1.0,.82),27,fr,f=9)
def t_porque(t,u,T,fr):
    recamara(T,fr); ver(yop,jefep); a=ease((t-.45)/.35); U,F=dormir(yop,V((XA-bcx,0,0)),T,a=1); dormir(jefep,V((XB-bcx,0,0)),T,a=a); k=ease(t/.9); shoot(L((X-.45,-1.95,1.65),(X-.46,-1.45,1.5),k),L((X-.47,1.15,1.05),(X-.47,1.2,1.12),k),L(25,24.5,k),fr,f=10)
    yop.look(L(jefep.P("head"),cam.location,ease((t-.9)/.3)),maxh=70); yop.face(eyeWide=.7,browInnerUp=1,mouthFrown=.5); jefep.look(cam.location,a,60); vis(DOR,True); jefep.pega(DOR,"head",jefep.e0+V((0,0,-.02))); jefep.face(browDown=.5*a,mouthSmile=.8,eyeBlink=1-a); return {jefep:ease((t-.75)/.25)}
def stage(fr):
    n,a,b=[s for s in SHOTS if s[1]<=fr<s[2]][0]; t=(fr-a)/FPS; u=(fr-a)/(b-a); T=fr/FPS
    preparar(n)
    if n!="cactus": ojos_teso()
    g=globals()["t_"+n](t,u,T,fr) or {}; glow(g)


# ---------- render ----------
R=S.render; R.engine="CYCLES"; S.cycles.device="CPU"; sc=float(args.get("res",1)); R.resolution_x=int(720*sc); R.resolution_y=int(1280*sc); R.use_persistent_data=True
S.cycles.samples=int(args.get("spp",16)); S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.05; S.cycles.use_denoising=True; S.cycles.denoiser="OPENIMAGEDENOISE"
S.cycles.max_bounces=4; S.cycles.diffuse_bounces=2; S.cycles.glossy_bounces=2; S.cycles.transparent_max_bounces=12; S.cycles.caustics_reflective=False; S.cycles.caustics_refractive=False; S.cycles.sample_clamp_indirect=4
S.view_settings.view_transform="AgX"; S.view_settings.look="AgX - Medium High Contrast"; R.image_settings.file_format="PNG"
if "threads" in args: R.threads_mode="FIXED"; R.threads=int(args["threads"])
if "lista" in args:
    for n,a,b in SHOTS: print("TOMA",n,a,b)
    sys.exit()
out=args.get("out","fr"); os.makedirs(W+out,exist_ok=True)
if "frames" in args: FR=[int(x) for x in args["frames"].split(",")]
else: a,b=map(int,args["range"].split("-")); FR=list(range(a,b,int(args.get("step",1))))
for f in FR:
    p=W+f"{out}/{f:04d}.png"
    if os.path.exists(p) and "force" not in args: continue
    t0=time.time(); stage(f); t1=time.time(); R.filepath=p; bpy.ops.render.render(write_still=True); print("FRAME",f,round(t1-t0,1),round(time.time()-t1,1),flush=True)