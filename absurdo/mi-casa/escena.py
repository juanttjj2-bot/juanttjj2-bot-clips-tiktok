import bpy, math, sys, glob, json, os, random, time
from mathutils import Vector as V, Matrix as M, Quaternion as Q
W=os.path.dirname(os.path.abspath(__file__))+"/"
args=dict(a.split("=") for a in sys.argv[1:] if "=" in a)
FPS=30
# (nombre, segundo en que empieza). Los que llevan "*" repiten una toma con los papeles cambiados
CORTES=[("s1",0),("s2",1.95),("s3",3.95),("s4",6.3),("s5",8.85),("s6",10.0),("s7",12.35),("s8",13.35),("s9",14.85),("alega",16.3),("niega",17.8),("senala",20.1),("voltean",21.6),("cactus",22.65),
 ("reglas",24.7),("ruido",26.5),("bano",28.55),("refri1",30.75),("refri2",32.15),("sigue",33.5),("sala",35.1),("vigila",37.0),("empuja",38.95),("dormido",40.45),("shh",42.0),("toca",43.95),("abre",45.7),
 ("abrazo",47.3),("pasa",48.4),("llora",49.4),("frente",51.3),("ojos",52.3),("susurro",54.9),("*s1",56.05),("*s4",58.65),("*s6",61.2),("*s8",63.9)]
TOTAL=1953
_c=[round(t*FPS) for _,t in CORTES]+[TOTAL]; SHOTS=[(n,_c[i],_c[i+1]) for i,(n,_) in enumerate(CORTES)]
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
EXT=bpy.data.collections.new("ext"); INT=bpy.data.collections.new("int"); BOW=bpy.data.collections.new("bow"); BED=bpy.data.collections.new("bed"); PAS=bpy.data.collections.new("pas"); KIT=bpy.data.collections.new("kit"); SAL=bpy.data.collections.new("sal")
for c in (EXT,INT,BOW,BED,PAS,KIT,SAL): S.collection.children.link(c)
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
# moño gigante de regalo sobre la casa
box(BOW,red,-.42,.42,-.66,-.6,2.75,5.5,.02); rb=box(BOW,red,-4.12,4.12,-.2,6.1,2.55,3.0,.02);
for sg in(-1,1): box(BOW,red,-2.6,2.6,-.35,.35,-.1,.12,.02,rot=(0,sg*ang,0)).location=(sg*2.12,.6,4.32)
def loop(sg,sc=1):
    P=[(0,0,0),(.5,-.1,.55),(1.35,-.15,.95),(1.95,-.1,.45),(1.6,-.1,-.2),(.7,-.1,-.2),(0,0,0)]
    o=tube(BOW,red,[(sg*x*sc,y,z*sc) for x,y,z in P],.02); o.data.extrude=.42; o.data.bevel_depth=.03; o.location=(0,-.75,3.05); return o
BO=[loop(1),loop(-1)]
for sg in(-1,1):
    o=tube(BOW,red,[(0,0,0),(sg*.3,-.1,-.4),(sg*.75,-.1,-.75),(sg*.95,-.12,-1.3)],.02); o.data.extrude=.3; o.data.bevel_depth=.03; o.location=(0,-.8,3.05); BO.append(o)
BO.append(ball(BOW,red,(0,-1.0,3.1),(.36,.3,.34)))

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
def duvet():
    nx,ny=90,90; vs=[];fs=[];pl=[]
    y0,y1=-.12,.98
    for j in range(ny+1):
        for i in range(nx+1):
            u=i/nx*2-1; x=u*.98; y=y0+(y1-y0)*j/ny
            ft=ease_(1-(y-.12)/.22); bu=(.20+.13*ft)*math.exp(-(x/(.27+.03*ft))**4)*ease_((y-y0)/.09); zz=MZ+.05+bu+.012*math.sin(x*9+y*5)*math.cos(y*11-x*4)+.008*math.sin(x*23+y*9)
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

# ---------- cosas nuevas del cuarto ----------
eyew=mat("eyew",(.95,.95,.95),.25); eyeb=mat("eyeb",(.01,.01,.01),.2)
def texto(c,t,p,size,m,rot=(math.pi/2,0,0)):
    cu=bpy.data.curves.new("tx","FONT"); cu.body=t; cu.size=size; cu.align_x="CENTER"; cu.align_y="CENTER"; cu.extrude=.002; cu.font=bpy.data.fonts.load(W+"Poppins-Bold.ttf",check_existing=True); cu.materials.append(m); o=link(bpy.data.objects.new("tx",cu),c); o.location=p; o.rotation_euler=rot; return o
box(INT,eyeb,X+.80,X+1.02,1.52,1.60,.60,.72,.02); RELOJ=texto(INT,"8:01",(X+.91,1.515,.66),.085,mat("led",(1,.06,.02),.5,emit=2.2))
# el cactus testigo: segundo de la repisa, con ojos y corbata
_cx,_cy,_cz,_cs=X+1.22,1.96,1.76,.558; TEST=[]
for sg in(-1,1): TEST+=[ball(INT,eyew,(_cx+sg*.023,_cy-.045,_cz+.62*_cs),.021,18),ball(INT,eyeb,(_cx+sg*.023,_cy-.062,_cz+.62*_cs),.0095,14)]
for sg in(-1,1): o=cyl(INT,red,(_cx+sg*.02,_cy-.058,_cz+.40*_cs-.018),.017,.036,.004,16); o.rotation_euler=(0,-sg*math.pi/2,0); TEST.append(o)
TEST.append(ball(INT,red,(_cx,_cy-.06,_cz+.40*_cs),.008,12))
# ---------- pasillo: reglas y baño (x=200) ----------
P0=200
box(PAS,fl,P0-3,P0+6,-5,1,-.05,0,0); box(PAS,wp,P0-3,P0+6,1,1.1,0,2.9,0); box(PAS,cream,P0-3,P0+6,.97,1,0,.14)
box(PAS,cream,P0-3,P0+6,-5,1.1,2.9,3,0)
box(PAS,gold,P0+.42,P0+1.48,.96,1,.88,2.24); reg=mat("reglas",(1,1,1),.8,"t_reglas.png")
def lamina(c,m,x0,x1,z0,z1,y):
    me=bpy.data.meshes.new("l"); me.from_pydata([(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)],[],[(0,1,2,3)]); uv=me.uv_layers.new()
    for l,q in zip(uv.data,((0,0),(1,0),(1,1),(0,1))): l.uv=q
    me.materials.append(m); return link(bpy.data.objects.new("l",me),c)
lamina(PAS,reg,P0+.46,P0+1.44,.92,2.20,.955)
bx=P0+4.0
for sg in(-1,1): box(PAS,cream,bx+sg*.56-.07,bx+sg*.56+.07,.92,1,0,2.115)
box(PAS,cream,bx-.63,bx+.63,.92,1,2.12,2.27); box(PAS,orange,bx-.49,bx+.49,.95,.99,.01,2.12); ball(PAS,gold,(bx+.40,.91,1.0),.04)
box(PAS,white,bx-.27,bx+.27,.93,.95,1.85,2.07); texto(PAS,"BAÑO",(bx,.922,1.96),.15,mat("negro",(.02,.02,.02),.9))
box(PAS,eyeb,bx-.5,bx+.5,.86,.97,2.36,2.62,.03); texto(PAS,"TURNO 04",(bx,.85,2.49),.17,mat("led",(1,.12,.05)))
cactus(PAS,P0+2.55,.55,0,1.7); cactus(PAS,P0-.95,.5,0,1.5)
# ---------- cocina con refrigerador hueco (x=300) ----------
K=300; tile=mat("tile",(.95,.86,.62),.35); fr_=mat("fridge",(.80,.13,.09),.28); inn=mat("inn",(.86,.93,.97),.4)
box(KIT,cream,K-3,K+3,-5,1.1,-.05,0,0); box(KIT,cream,K-3,K+3,-5,1.1,2.9,3,0)
box(KIT,mat("kwall",(.08,.38,.40),.8),K-3,K+3,1.05,1.15,0,2.9,0)
for sg in(-1,1):
    x0,x1=sorted((K+sg*.62,K+sg*2.8)); box(KIT,orange,x0,x1,.35,1.05,.08,.86); box(KIT,cream,x0,x1,.3,1.05,.86,.92); box(KIT,orange,x0,x1,.65,1.05,1.75,2.5)
    for i in range(12):
        for j in range(4): box(KIT,tile,x0+i*.18,x0+i*.18+.17,1.03,1.05,.95+j*.19,.95+j*.19+.18,.004)
    for i in range(1,4): box(KIT,gold,K+sg*(.62+i*.55)-.06,K+sg*(.62+i*.55)+.06,.32,.35,.7,.72)
for a in((-.58,-.52,.1,1.0,.0,2.25),(.52,.58,.1,1.0,.0,2.25),(-.519,.519,.105,1.0,2.18,2.245),(-.519,.519,.105,1.0,0.005,.07)): box(KIT,fr_,K+a[0],K+a[1],*a[2:],.015)
for a in((-.525,-.505,.12,1.0,.07,2.18),(.505,.525,.12,1.0,.07,2.18),(-.504,.504,.97,1.0,.071,2.179),(-.504,.504,.125,.969,2.165,2.179),(-.504,.504,.125,.969,.071,.085)): box(KIT,inn,K+a[0],K+a[1],*a[2:],0)
RH=bpy.data.objects.new("rh",None); link(RH,KIT); RH.location=(K+.58,.09,0)
for o in(box(KIT,fr_,-1.16,0,-.09,-.02,.0,2.25,.02),box(KIT,inn,-1.10,-.06,-.02,.0,.07,2.18,.01),box(KIT,gold,-1.09,-1.05,-.15,-.12,.95,1.45),box(KIT,gold,-1.09,-1.05,-.13,-.08,.97,1.0),box(KIT,gold,-1.09,-1.05,-.13,-.08,1.40,1.43)): o.parent=RH
ESTANTE=[box(KIT,inn,K-.5,K+.5,.2,.95,1.13,1.15,.004)]   # solo se ve cuando la camara esta adentro
_b=set(KIT.objects); cactus(KIT,K-.24,.28,1.15,.30); cactus(KIT,K+.23,.32,1.15,.34); cyl(KIT,white,(K+.36,.5,1.15),.045,.17); cyl(KIT,red,(K+.36,.5,1.32),.03,.03); cyl(KIT,pot,(K-.1,.7,1.15),.05,.09); ESTANTE+=list(set(KIT.objects)-_b)
box(KIT,cream,K-3,K+3,-5.1,-5,0,2.9,0); box(KIT,mat("kfront",(.10,.42,.44),.8),K-3,K+3,-4.99,-4.9,1.0,2.9,0); box(KIT,orange,K-1.5,K-.6,-4.9,-4.8,0,2.1); box(KIT,dv,K+.5,K+1.3,-4.9,-4.86,1.3,2.2,0); cactus(KIT,K+1.7,-4.3,0,1.8)
# ---------- sala de noche (x=400) ----------
G=400; sofa=mat("sofa",(.45,.09,.10),.85); wn=mat("salaw",(.30,.36,.52),.85)
box(SAL,fl,G-3,G+3,-5,1.2,-.05,0,0); box(SAL,wn,G-3,G+3,1.2,1.3,0,2.9,0); box(SAL,cream,G-3,G+3,1.17,1.2,0,.14); box(SAL,cream,G-3,G+3,-5,1.3,2.9,3,0)
box(SAL,sofa,G-1.0,G+1.0,-.02,.85,.10,.30,.05); box(SAL,sofa,G-1.0,G+1.0,.52,.95,.10,.98,.10)
for sg in(-1,1): box(SAL,sofa,G+sg*1.1-.13,G+sg*1.1+.13,-.05,.92,.06,.66,.09); a=sorted((G+sg*.01,G+sg*.97)); box(SAL,sofa,a[0],a[1],-.05,.54,.28,.44,.06)
window(SAL,G+1.75,1.2,1.0,.8,1.2,mat("nite",()),None); window(SAL,G-1.75,1.2,1.0,.8,1.2,mat("nite",()),None)
cactus(SAL,G-1.65,.3,0,1.6); box(SAL,gold,G-.5,G+.5,1.16,1.2,1.45,2.15); box(SAL,dv,G-.45,G+.45,1.145,1.165,1.5,2.1,0)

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
light("pasA","AREA",70,(P0+1.6,-2.6,2.7),(math.radians(38),0,0),2.2,(1,.86,.68),PAS); light("pasB","AREA",60,(P0+4.4,-2.6,2.7),(math.radians(38),0,0),1.6,(1,.86,.68),PAS); light("pasC","AREA",22,(P0+3,-4.6,1.5),(math.radians(85),0,0),2.5,(.7,.85,1),PAS)
light("kitA","AREA",45,(K-.9,-2.4,2.7),(math.radians(42),0,math.radians(-14)),1.8,(1,.85,.65),KIT); light("kitB","AREA",16,(K+1.2,-4,1.6),(math.radians(80),0,math.radians(15)),2,(.7,.85,1),KIT)
RL=light("refL","AREA",14,(K,.5,2.14),(0,0,0),.5,(.82,.94,1),KIT); RL2=light("refF","AREA",7,(K,.16,1.3),(math.radians(-90),0,0),.8,(.85,.95,1),KIT)
light("salM","AREA",40,(G+2.4,-1.2,2.6),(math.radians(20),math.radians(42),0),1.2,(.42,.56,1),SAL); light("salT","AREA",14,(G-.2,-3.4,.8),(math.radians(100),0,0),.9,(.45,.75,1),SAL); light("salL","POINT",9,(G-2.3,.5,1.4),size=.15,col=(1,.55,.25),c=SAL)
light("noche","AREA",60,(6,-9,6.5),(math.radians(52),0,math.radians(34)),3,(.45,.6,1),EXT); light("porche","POINT",35,(1.0,-.5,2.2),size=.15,col=(1,.6,.28),c=EXT)
LUZ={l.name:l.energy for l in bpy.data.lights}
w=bpy.data.worlds.new("w"); S.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes["Background"]
g=nt.nodes.new("ShaderNodeValToRGB"); tc=nt.nodes.new("ShaderNodeTexCoord"); sx=nt.nodes.new("ShaderNodeSeparateXYZ"); nz=nt.nodes.new("ShaderNodeTexNoise"); mp=nt.nodes.new("ShaderNodeMapping"); mx=nt.nodes.new("ShaderNodeMix"); cr=nt.nodes.new("ShaderNodeValToRGB")
nt.links.new(tc.outputs["Generated"],sx.inputs[0]); nt.links.new(sx.outputs[2],g.inputs[0]); g.color_ramp.elements[0].color=(.62,.8,.95,1); g.color_ramp.elements[1].color=(.09,.3,.72,1); g.color_ramp.elements[1].position=.75
mp.inputs["Scale"].default_value=(2.2,2.2,6); nt.links.new(tc.outputs["Generated"],mp.inputs[0]); nt.links.new(mp.outputs[0],nz.inputs[0]); nz.inputs["Detail"].default_value=6; nt.links.new(nz.outputs[0],cr.inputs[0]); cr.color_ramp.elements[0].position=.52; cr.color_ramp.elements[1].position=.68
mx.data_type="RGBA"; nt.links.new(cr.outputs[0],mx.inputs["Factor"]); nt.links.new(g.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(1,1,1,1); nt.links.new(mx.outputs[2],bg.inputs[0])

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
yo=Char("yo"); am=Char("am"); YO,AM=yo,am
for c in(yo,am):
    c.place((0,0,0)); c.pose(None,0); m3=c.arm.matrix_world.to_3x3(); c.front0=(m3.inverted()@V((0,-1,0))).normalized()
S.render.fps=FPS
GL=[light(f"gl{i}","POINT",0,(0,0,0),size=.02,col=(1,.72,.2)) for i in range(4)]
gm=mat("glow",(1,.78,.25),.5,emit=14); GE=[ball(S.collection,gm,(0,0,0),.0165,20) for i in range(4)]
for n in yo.eye.id_data.nodes: pass
rc=bpy.data.objects.new("rc",bpy.data.meshes.new("rc")); S.collection.objects.link(rc)
_v=[];_f=[]
for j in range(9):
    for i in(0,1): _v.append(((i-.5)*.19,0,(j/8-.5)*.285+0));
    _v[-1]=(*_v[-1][:1],.012*math.sin(j/8*3.1),_v[-1][2]); _v[-2]=(*_v[-2][:1],.012*math.sin(j/8*3.1),_v[-2][2])
for j in range(8): _f.append((j*2,j*2+1,j*2+3,j*2+2))
rc.data.from_pydata(_v,[],_f); u=rc.data.uv_layers.new()
for l in rc.data.loops: u.data[l.index].uv=(l.vertex_index%2,(l.vertex_index//2)/8)
rc.data.materials.append(mat("recibo",(1,1,1),.8,"t_recibo.png"))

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

def glow(on):
    for i in range(4):
        c=(YO,AM)[i//2]; v=on.get(c,0); p=c.P(("eye.L","eye.R")[i%2]); f=c.fwd(); GE[i].location=p; GE[i].hide_render=v<=0; GL[i].location=p+f*.035; GL[i].data.energy=.16*v
    gm.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value=14*max([0,*on.values()])

FA=V((-.42,-.85,.16)); YA=V((.62,-1.35,.16));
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


# ---------- tomas nuevas ----------
E_DIA={"s1","s2","s3","s4","s5","sigue","toca","abre","abrazo","pasa","llora","frente","ojos","susurro"}; E_NOCHE={"empuja","dormido","shh"}
def papel(c,img,wd,h):
    o=lamina(c,mat(img,(1,1,1),.8,img),-wd/2,wd/2,-h/2,h/2,0); return o
TUR=papel(S.collection,"t_turno.png",.15,.21)
agua=mat("agua",(.35,.7,1),.08,emit=.35); LAG=[ball(S.collection,agua,(0,0,0),.011,12) for _ in range(44)]
def on(n,e): bpy.data.lights[n].energy=e
def preparar(n):
    """deja el escenario listo para la toma n"""
    ext=n in E_DIA or n in E_NOCHE; nig=n in E_NOCHE; pas=n in("reglas","bano"); kit=n in("refri1","refri2"); sal=n=="sala"
    EXT.hide_render=not ext; INT.hide_render=ext or pas or kit or sal; PAS.hide_render=not pas; KIT.hide_render=not kit; SAL.hide_render=not sal; BOW.hide_render=n not in("s4","s5")
    BED.hide_render=not(nig or n=="toca" or not INT.hide_render); BE.location=(0,0,0)
    for k,v in LUZ.items(): on(k,v)
    on("noche",190 if nig else 0); on("porche",35 if nig else 0)
    if nig: on("sun",.5); on("fillE",.22); bpy.data.lights["sun"].color=(.5,.65,1)
    else: bpy.data.lights["sun"].color=(1,.93,.82)
    b=w.node_tree.nodes["Background"].inputs[1]; b.default_value=.05 if nig else .75 if ext else .0
    S.view_settings.exposure=.9 if nig else 0 if ext else .8
    yo.show(n not in("llora","cactus","alega","refri1","toca","dormido")); am.show(n not in("s3","s5","s6","s8","niega","cactus","reglas","shh","ojos")); rc.hide_render=n!="s9"; TUR.hide_render=n!="bano"
    if n=="shh": am.show(True)
    for o in LAG: o.hide_render=n!="llora"
    for o in TEST: o.hide_render=n not in("voltean","cactus")
    for o in ESTANTE: o.hide_render=n!="refri1"
    DV.data.shape_keys.key_blocks["plana"].value=1 if n=="toca" else 0
    RELOJ.data.body="12:00" if n=="vigila" else "8:01"
    hinge.rotation_euler.z=math.radians(78); dh.rotation_euler.z=0; HL.data.energy=0; RH.rotation_euler.z=0
AP=V((X+1.13,.42,0)); GX=2.7   # GX: x de la cama en el jardin
def cama(by,gx=GX): BE.location=(gx-bcx,by,-.02); return V((gx-bcx,by,-.02))
def dormir(c,off=(0,0,0),T=0):
    U,F=seated(0,c,off); cross_arms(U,F,c); c.rot("head",(0,1,0),8); c.face(eyeBlink=1,jawOpen=.22+.16*math.sin(T*2.6),browInnerUp=.3); return U,F
def dedos(c,sd,arr):
    for i,d in arr: c.curl(sd,i,d)
def indice(c,sd,d):
    dedos(c,sd,((3,62),(4,66),(5,68),(1,25)))
    for j in(1,2): c.aim(f"finger2-{j}.{sd}",f"finger2-{j+1}.{sd}",d)
    c.rot(f"finger2-3.{sd}",(0,0,1),0)
def pulgar(c):
    c.curl("R",5,66); c.aim("finger1-1.R","finger1-2.R",(-.55,-.45,.6)); c.aim("finger1-2.R","finger1-3.R",(-.9,-.3,.25)); c.rot("finger1-3.R",(0,1,0),-25)
def alega(t,u,T,fr):
    am.place(AP,yaw(AP,(bcx,1.0))); am.pose("Idle",T); f,l=am.dir(); ch=am.P("spine02"); k=ease(t/.25); b=.02*math.sin(t*22)*(t>.3)
    for sd,sg in(("R",-1),("L",1)):
        am.reach(sd,ch+f*(.215+b)+l*sg*.085+V((0,0,.07)),l*sg+V((0,0,-.5)),k)
        if k>.5: am.hand(sd,-l*sg*.8+V((0,0,.5))+f*.05,-f)
    shoot(L((X+.02,-.75,1.45),(X+.16,-.55,1.5),ease(u)),am.P("head")+V((0,0,-.02)),43,fr,f=5.6); am.look(cam.location+V((-.3,.9,-.2)),maxh=45)
    on('fillD',30); on('fillI',26); am.face(jawOpen=.12+.5*mouth(fr),browInnerUp=.9,browOuterUp=.5,eyeWide=.7,mouthFrown=.4)
def niega(t,u,T,fr):
    U,F=seated(1); cross_arms(U,F); h=yo.P("head"); shoot(L((bcx+.14,-.05,1.3),(bcx+.10,.2,1.3),ease(u)),h+V((0,0,.05)),46,fr,f=8)
    yo.look(cam.location,maxh=55); yo.rot("head",(0,0,1),24*math.sin(max(0,t-.15)*4.3)*ease(t/.3)); yo.face(eyeBlink=.35,browDown=.35,mouthPress=.6)
def senala(t,u,T,fr):
    U,F=seated(1); cross_arms(U,F); am.place(AP,yaw(AP,(bcx,1.0))); am.pose("Idle",T); k=back(t/.3); d=(am.P("spine02")-yo.P("upperarm01.L")).normalized()
    yo.reach("L",yo.P("upperarm01.L")+d*.50,(0,-.4,-1),min(1,k)); yo.hand("L",d,V((-.2,-.3,-1))); indice(yo,"L",d)
    yo.look(am.P("head"),maxh=70); yo.face(browDown=.6,mouthPress=.4); am.look(yo.P("head")); shoot(L((X+.62,-1.75,1.62),(X+.52,-1.5,1.58),ease(u)),(bcx+.62,.9,1.12),32,fr,f=9)
def voltean(t,u,T,fr):
    U,F=seated(1); cross_arms(U,F); am.place((X+1.62,.75,0),-1.25); am.pose("Idle",T); c=V((_cx,_cy,2.08)); k=ease((t-.15)/.3)
    yo.look(c,k,70); am.look(c,k,75); yo.face(browInnerUp=.3); am.face(browInnerUp=.9,eyeWide=.6*k,jawOpen=.2*k)
    shoot(L((X-.75,-2.5,1.35),(X-.55,-2.2,1.42),ease(u)),L((X+.42,.9,1.35),(X+.72,1.1,1.45),ease(u)),29,fr,f=9)
def cactus_t(t,u,T,fr):
    k=ease(t/.8); e=math.sin(max(0,t-.5)*5); m=.0055*(1 if t>.95 and t<1.5 else -1 if t>1.5 else 0)
    for i in(1,3): TEST[i].location.x=_cx+(-.023 if i==1 else .023)+m
    s_=.12 if (1.42<t<1.5 or .62<t<.70) else 1
    for i in(0,2): TEST[i].scale.z=.021*s_
    for i in(1,3): TEST[i].scale.z=.0095*s_
    shoot(L((_cx-.35,.75,1.98),(_cx-.05,1.15,2.05),k)+V((0,.05*t,0)),(_cx,_cy-.03,_cz+.55*_cs),L(38,50,k),fr,f=5.6,sh=.002)
def reglas(t,u,T,fr):
    yo.place((P0-.02,.12,0),0); yo.pose("Idle",T); k=back(t/.28); kl=ease((t-.75)/.3)
    yo.aim("upperarm01.R","lowerarm01.R",((yo.P("lowerarm01.R")-yo.P("upperarm01.R")).normalized()).lerp(V((-.30,-.35,-.88)),k)); yo.aim("lowerarm01.R","wrist.R",((yo.P("wrist.R")-yo.P("lowerarm01.R")).normalized()).lerp(V((-.10,-.34,.93)),k)); yo.hand("R",V((-.05,-.1,1)),V((.12,-1,0))); pulgar(yo); dedos(yo,"R",((4,68),(2,-3),(3,-5)))
    yo.reach("L",V((P0+.50,-.02,1.36)),(.2,.3,-1),kl)
    if kl>.3: yo.hand("L",V((.8,.25,.5)),V((-.2,-1,.2)))
    shoot(L((P0+.45,-2.75,1.5),(P0+.5,-2.35,1.55),ease(u)),(P0+.50,.4,1.45),L(31,33,u),fr,f=8); yo.look(cam.location); yo.face(browDown=.35,browOuterUpLeft=.5,mouthPress=.4)
def ruido(t,u,T,fr):
    st=ease((t-.95)/.12); x=X+1.35-.62*min(t,1.0); am.place((x,-1.2,0),-math.pi/2+.35); am.pose("Walk",min(t,1.0)*.75); f,l=am.dir(); ch=am.P("spine02")
    for sd,sg in(("R",-1),("L",1)): am.reach(sd,ch+f*.33+l*sg*.17+V((0,0,.12+.03*math.sin(min(t,1)*8+sg))),l*sg+V((0,0,-.6))); am.hand(sd,f*.5+V((0,0,-.55)),-f*.4+V((0,0,-1)))
    U,F=seated(ease((t-.92)/.22)); cross_arms(U,F)
    shoot(L((X+.35,-3.05,1.35),(X+.25,-2.9,1.4),ease(u)),L((X+.45,0,1.05),(X+.3,0,1.1),ease(u)),28,fr,f=10); on("lamp",5); yo.look(am.P("head"),maxh=65); yo.face(browDown=.6)
    am.look(cam.location,st,70); am.face(eyeWide=.4+.6*st,mouthPress=.6*(1-st),mouthStretch=.8*st,jawOpen=.15*st,browInnerUp=.4+.6*st); return {yo:ease((t-1.0)/.15)}
def bano(t,u,T,fr):
    yo.place((bx+.05,.42,0),-.35); yo.pose("Idle",T); f,l=yo.dir(); k=back((t-.25)/.25)
    yo.reach("R",yo.P("upperarm01.R")+(f*.9-l*.35).normalized()*.46+V((0,0,.02)),(-.3,.2,-1),min(1,max(0,k)));
    if k>.4: yo.hand("R",V((0,0,1))+f*.1,f)
    p=V((bx-1.15,-.42,abs(math.sin(t*9))*.018)); am.place(p,yaw(p,(bx,.6))-.15); am.pose("Idle",T); fa,la=am.dir(); w_=math.sin(t*9)*.05
    for sd,sg in(("L",1),("R",-1)): am.aim(f"upperleg01.{sd}",f"lowerleg01.{sd}",V((0,0,-1))-la*sg*(.17+w_*sg)+fa*.22); am.aim(f"lowerleg01.{sd}",f"foot.{sd}",V((0,0,-1))+la*sg*.12-fa*.24)
    am.rot("spine05",la,6); ch=am.P("spine02")
    am.reach("R",ch+fa*.40-la*.20+V((0,0,.16)),-la+V((0,0,-1))); am.hand("R",V((0,0,1))+fa*.3,la); dedos(am,"R",((2,40),(3,45),(4,50),(5,55),(1,24)))
    am.reach("L",am.P("spine05")+fa*.20+la*.02+V((0,0,.02)),la+V((0,0,.1))); am.hand("L",V((0,0,-.5))-la,-fa)
    TUR.location=(am.P("finger2-2.R")+am.P("finger1-3.R"))/2+V((0,-.012,.085)); TUR.rotation_euler=(math.radians(-6),0,math.radians(-8))
    shoot(L((bx-1.0,-3.75,1.45),(bx-.75,-3.3,1.45),ease(u)),(bx-.52,.1,L(1.38,1.42,u)),L(33,34,u),fr,f=9); yo.look(am.P("head")); am.look(yo.P("head")); yo.face(browDown=.5,mouthPress=.5); am.face(browInnerUp=1,mouthStretch=.7,eyeSquint=.5,jawOpen=.1)
def refri1(t,u,T,fr):
    k=ease((t-.12)/.55); RH.rotation_euler.z=math.radians(112)*k; am.place((K-.12,-.62,0),math.pi); am.pose("Idle",T); am.rot("spine05",(1,0,0),-10*ease((t-.5)/.4))
    am.reach("R",V((K+.22,-.22,1.22)),(.35,-.35,-1),1-ease((t-.55)/.35)); on("refL",14*k); on("refF",7*k)
    shoot(L((K+.02,.93,1.5),(K+.02,.90,1.47),u),(K-.03,-.7,1.5),25,fr,f=8); am.look((K+.05,.7,1.25)); am.face(mouthSmile=.6,browOuterUp=.6,eyeWide=.3,jawOpen=.15)
def refri2(t,u,T,fr):
    RH.rotation_euler.z=math.radians(112); on("refL",5); on("refF",4); yo.place((K,.55,.085),0); yo.pose(None,0); am.place((K-.52,-1.0,0),yaw((K-.52,-1.0),(K,.5))); am.pose("Idle",T)
    for sd,sg in(("L",1),("R",-1)): yo.reach(sd,yo.P("spine02")+V((-sg*.10,-.21 if sd=="L" else -.17,-.05 if sd=="L" else -.10)),(sg,.1,-.7)); yo.hand(sd,V((-sg,-.05,.25)),V((0,1,0))); dedos(yo,sd,((2,22),(3,24),(4,26),(5,28)))
    k=ease((t-.35)/.5); shoot(L((K+.42,-2.75,1.55),(K+.18,-1.5,1.62),k),L((K-.05,.4,1.4),yo.P("head")+V((0,0,.0)),k),L(37,44,k),fr,f=8)
    yo.look(cam.location); yo.face(browDown=.55,browOuterUpLeft=.4,mouthPress=.4); am.look(yo.P("head")); am.face(eyeWide=1,jawOpen=.5); return {yo:.0}
def sigue(t,u,T,fr):
    yo.place((-.30,-3.3,0),.08); am.place((.40,-3.05,0),-.12); yo.pose("Idle",T); am.pose("Idle",T+1.4); c=V(L((.06,-5.75,1.6),(.04,-5.35,1.62),ease(u))); shoot(c,(.02,-3.2,1.42),33,fr,f=8); k=back((t-.55)/.25)
    sh=yo.P("upperarm01.R"); d=(cam.location+V((-.25,0,-.1))-sh).normalized(); yo.reach("R",sh+d*.47,(-.5,0,-1),max(0,min(1,k)))
    if k>.3: yo.hand("R",d,V((.35,0,-1))); indice(yo,"R",d)
    yo.look(cam.location); am.look(cam.location); yo.face(browDown=.3,mouthPress=.3,eyeBlink=blink(fr)); am.face(mouthSmile=1,browOuterUp=.6,eyeBlink=blink(fr,30),jawOpen=.1)
def sentar(c,x,T):
    c.place((x,.30,-.375),0); c.pose(None,0); f,l=c.dir()
    for sd,sg in(("L",1),("R",-1)):
        c.aim(f"upperleg01.{sd}",f"lowerleg01.{sd}",(sg*.08,-1,-.07)); c.aim(f"lowerleg01.{sd}",f"foot.{sd}",(0,-.06,-1)); c.aim(f"foot.{sd}",f"toe2-1.{sd}",(sg*.1,-1,-.42))
        kn=c.P(f"lowerleg01.{sd}"); c.reach(sd,kn+V((0,.10,.115)),(sg,.4,.1)); c.hand(sd,V((-sg*.05,-1,-.10)),V((0,0,-1)))
def sala(t,u,T,fr):
    sentar(yo,G-.42,T); sentar(am,G+.42,T); shoot(L((G+.05,-3.6,1.15),(G,-2.55,1.1),ease(u)),(G,.2,.93),35,fr,f=8); yo.look(cam.location); am.look(cam.location); yo.face(mouthPress=.4,browDown=.4); am.face(mouthSmile=.9)
    k=ease((t-.75)/.15); return {yo:k,am:k}
def vigila(t,u,T,fr):
    dormir(am,(0,0,0),T); p=V((X+1.02,.78,0)); yo.place(p,yaw(p,(bcx,1.35))); yo.pose("Idle",T*.5); yo.look(am.P("head"),maxh=60); yo.face(browDown=.3,mouthPress=.4); on("lamp",1.6); on("nightfill",34); on("moonL",45)
    shoot(L((X-.45,-1.35,2.35),(X-.3,-1.0,2.35),ease(u)),(X+.38,1.15,1.05),L(28,30,u),fr,roll=L(4,0,ease(u)),f=8); return {yo:ease((t-1.2)/.2)}
def empuja(t,u,T,fr):
    by=-4.3-1.0*t*.75; o=cama(by); dormir(am,o,T); y=by+2.04
    yo.place((GX,y+.50,-.02),0); yo.pose("Walk",T)
    for b in("spine05","spine03"): yo.rot(b,(1,0,0),8)
    for sd,sg in(("L",1),("R",-1)): yo.reach(sd,V((GX+sg*.27,y+.075,1.30)),(sg*.8,.3,-.8)); yo.hand(sd,V((0,-.25,1)),V((0,-1,-.1)))
    shoot(L((-2.1,-4.6,1.55),(-2.0,-5.2,1.5),ease(u)),(GX-.1,by+1.42,.92),28,fr,f=9); yo.look(cam.location,.6,40); yo.face(mouthPress=.5,browDown=.3)
def dormido(t,u,T,fr):
    by=-5.8; o=cama(by); dormir(am,o,T); shoot(L((GX+.8,by-.5,2.5),(GX+.2,by+.75,2.35),ease(u)),L((GX+.05,by+.85,.6),(GX,by+1.3,.7),ease(u)),L(29,36,u),fr,roll=L(9,0,ease(u)),f=8)
def shh(t,u,T,fr):
    by=-5.8; o=cama(by); dormir(am,o,T); p=V((GX+1.12,by+1.15,-.02)); yo.place(p,-.25); yo.pose("Idle",T); k=ease(t/.35)
    shoot(L((GX+.75,by-1.75,1.5),(GX+.72,by-1.35,1.5),ease(u)),(GX+.74,by+1.1,1.22),36,fr,f=8); yo.look(cam.location,maxh=45); f=yo.fwd(); lf=V((-f.y,f.x,0)).normalized(); e=(yo.P("eye.L")+yo.P("eye.R"))/2; m=e+V((0,0,-.075))+f*.045
    yo.reach("R",m+f*.012-lf*.01+V((0,0,-.135)),-lf+V((0,0,-.8)),k); yo.hand("R",V((0,0,1))+lf*.05,lf*.8-f*.6); indice(yo,"R",V((0,0,1))+lf*.05)
    yo.face(mouthPucker=.7,browInnerUp=.4,eyeBlink=blink(fr,9))
def toca(t,u,T,fr):
    hinge.rotation_euler.z=0; cama(-4.1,1.95); am.place((-.12,-.62,.16),math.pi); am.pose("Idle",T); q=max(0,math.sin((t-.75)*17)) if .75<t<1.6 else 0; k=ease((t-.4)/.3)
    am.reach("R",V((.14,-.215+.055*q,1.50)),(.8,-.2,-1),k)
    if k>.3: am.hand("R",V((0,.35,1)),V((-.2,1,-.3))); dedos(am,"R",((2,75),(3,75),(4,75),(5,75),(1,35)))
    k=ease((t-.05)/.85); shoot(L((3.1,-6.9,2.0),(1.0,-2.75,1.75),k),L((1.0,-2.2,.95),(0,-.45,1.45),k),L(29,35,k),fr,f=9); am.look((.0,0,1.65))
def abre(t,u,T,fr):
    k=ease((t-.08)/.4); hinge.rotation_euler.z=math.radians(88)*k; yo.place((0,.42,.16),0); yo.pose("Idle",T); am.place((-.38,-.95,.16),math.pi-.3); am.pose("Idle",T+1)
    z=ease((t-.45)/.5); shoot(L((.62,-3.0,1.8),(.36,-1.75,1.82),z),L((-.02,.2,1.55),yo.P("head")+V((0,0,.02)),z),L(36,44,z),fr,f=8); yo.look(cam.location+V((-.35,0,0))); s_=ease((t-.45)/.35); yo.face(mouthSmile=1.0*s_,eyeSquint=.3*s_,eyeWide=.5*s_,jawOpen=.22*s_); am.look(yo.P("head")); am.face(browInnerUp=.8)
def abrazo(t,u,T,fr):
    k=ease(t/.35); d=L(.34,.205,k); yo.place((-d,-.95,.16),math.pi/2); am.place((d,-.95,.16),-math.pi/2); yo.pose("Idle",0); am.pose("Idle",0); sq=.012*math.sin(t*14)*(t>.4)
    b=am.P("spine02")
    for sd,sg in(("L",1),("R",-1)): f,l=yo.dir(); yo.reach(sd,b+f*(.185-sq)+l*sg*.10+V((0,0,.03 if sd=="L" else -.09)),l*sg+V((0,0,-.25)),k); yo.hand(sd,-l*sg+f*.05,-f)
    yo.rot("head",(1,0,0),14*k); am.rot("head",(1,0,0),-10*k); yo.face(eyeBlink=1*k,mouthSmile=.9); am.face(eyeWide=1,mouthStretch=.6,browInnerUp=.8)
    shoot(L((.35,-3.6,1.7),(.2,-3.15,1.72),ease(u)),(0,-.95,1.52),43,fr,f=8)
def pasa(t,u,T,fr):
    yo.place((-.88,-.72,.16),.75); yo.pose("Idle",T); am.place((.42,-1.0,.16),math.pi-.15); am.pose("Idle",T+1); k=back((t-.05)/.35); sh=yo.P("upperarm01.L"); d=V((.86,.42,-.10)).normalized()
    yo.reach("L",sh+d*.50,(0,0,-1),max(0,min(1,k))); 
    if k>.3: yo.hand("L",d,V((0,-.3,1)))
    f,l=yo.dir(); yo.reach("R",yo.P("spine03")+f*.19-l*.0,-l+V((0,0,-.5)),ease(t/.3)); yo.hand("R",l+V((0,0,.1)),-f)
    yo.rot("spine05",l,9*ease(t/.4)); yo.look(am.P("head")); yo.face(mouthSmile=.9,eyeBlink=blink(fr)); am.look((-.1,.8,1.5)); shoot(L((.05,-4.5,1.5),(0,-4.1,1.5),ease(u)),(-.2,-.8,1.36),36,fr,f=9)
def llora(t,u,T,fr):
    am.place((.10,-1.35,.16),0); am.pose("Idle",T); c=V(L((.12,-2.95,1.75),(.11,-2.62,1.77),ease(u))); shoot(c,am.P("head")+V((0,0,-.03)),46,fr,f=8); am.look(cam.location); am.rot("head",(1,0,0),-5+2.5*math.sin(t*19)); k=ease((t-.1)/.3)
    am.face(mouthFrown=.9*k,jawOpen=.42*k+.08*math.sin(t*19)*k,browInnerUp=1,eyeSquint=.7*k,eyeBlink=.55*k,mouthStretch=.4*k); f=am.fwd(); l=V((-f.y,f.x,0)).normalized()
    for i,o in enumerate(LAG):
        sg=1 if i%2 else -1; ph=(t*1.9+i/len(LAG)*1.0*2.6)%1.0; r=random.Random(i); q=ph*.46; e=am.P("eye.L" if sg>0 else "eye.R")
        o.location=e+f*(.022+.42*q)+l*sg*(.026+(.62+.16*r.random())*q)+V((0,0,-.008+(.55+.12*r.random())*q-4.3*q*q)); s_=(.55+.75*ph)*.0105; o.scale=(s_,s_,s_*1.35); o.hide_render=t<.18 or ph>t*1.9
def frente(t,u,T,fr):
    yo.place((-.46,-1.0,.16),math.pi/2-.12); am.place((.46,-1.0,.16),-math.pi/2+.12); yo.pose("Idle",T); am.pose("Idle",T+1); yo.look(am.P("head")); am.look(yo.P("head")); shoot(L((.1,-3.7,1.65),(0,-3.2,1.68),ease(u)),(0,-1.0,1.6),37,fr,f=8); yo.face(browDown=.4,mouthPress=.3); am.face(browInnerUp=.9,mouthFrown=.5,eyeSquint=.3)
def ojos(t,u,T,fr):
    yo.place((0,-1.0,.16),0); yo.pose("Idle",T); k=eout((t-.1)/2.2); shoot(L((.02,-2.55,1.78),(0,-1.98,1.80),k),yo.P("head")+V((0,0,.03)),52,fr,roll=L(0,3,k),f=9); yo.look(cam.location); yo.face(browDown=.55,mouthPress=.4); return {yo:ease((t-1.15)/.25)}
def susurro(t,u,T,fr):
    am.place((.20,-1.0,.16),0); am.pose("Idle",T); yo.place((-.33,-1.05,.16),math.pi/2); yo.pose("Idle",T); f,l=yo.dir()
    for b in("spine05","spine03"): yo.rot(b,l,5*ease(t/.35))
    shoot(L((-.08,-2.75,1.78),(-.06,-2.5,1.8),ease(u)),(-.08,-1.0,1.72),42,fr,f=8); yo.look(am.P("head")+V((.1,-.05,.05)),maxh=30); yo.face(jawOpen=.10+.3*mouth(fr),mouthPucker=.4,eyeSquint=.4); am.look(cam.location+V((-.3,0,0)),maxh=30); am.face(eyeWide=ease((t-.35)/.25),browInnerUp=1,mouthFrown=.3)
TOMAS=dict(alega=alega,niega=niega,senala=senala,voltean=voltean,cactus=cactus_t,reglas=reglas,ruido=ruido,bano=bano,refri1=refri1,refri2=refri2,sigue=sigue,sala=sala,vigila=vigila,empuja=empuja,dormido=dormido,shh=shh,toca=toca,abre=abre,abrazo=abrazo,pasa=pasa,llora=llora,frente=frente,ojos=ojos,susurro=susurro)

def stage(fr):
    n,a,b=[s for s in SHOTS if s[1]<=fr<s[2]][0]; t=(fr-a)/FPS; u=(fr-a)/(b-a); T=fr/FPS
    global yo,am
    yo,am=(AM,YO) if n[0]=="*" else (YO,AM); n=n.strip("*")
    preparar(n)
    if n in TOMAS:
        g=TOMAS[n](t,u,T,fr) or {}; glow(g); return
    g_=0
    if n in("s1","s2"):
        YP=YA+(V((.26,-.36,0)) if n=="s1" else V((0,0,0))); am.place(FA,yaw(FA,YA)*.75); yo.place(YP,yaw(YP,FA)); am.pose("Idle",T+1); yo.pose("Idle",T)
    if n=="s1":
        k=back((t-.15)/.5); fw=V((math.sin(yaw(FA,YA)*.75),-math.cos(yaw(FA,YA)*.75),0)); rt=V((-fw.y,fw.x,0))   # rt = izquierda del personaje
        for sd,sg in(("L",1),("R",-1)):
            d0=(am.P(f"lowerarm01.{sd}")-am.P(f"upperarm01.{sd}")).normalized(); am.aim(f"upperarm01.{sd}",f"lowerarm01.{sd}",d0.lerp(rt*sg*.95+fw*.25+V((0,0,-.35+.04*math.sin(T*9))),k))
            d1=(am.P(f"wrist.{sd}")-am.P(f"lowerarm01.{sd}")).normalized(); am.aim(f"lowerarm01.{sd}",f"wrist.{sd}",d1.lerp(rt*sg*.75+fw*.5+V((0,0,.45+.06*math.sin(T*9+sg))),k))
            if k>.3: am.hand(sd,rt*sg*.8+fw*.2+V((0,0,.55)),fw+V((0,0,.6)))
        am.look(yo.P("head")+V((0,0,.06))); yo.look(am.P("head")+V((0,0,.08)))
        am.face(jawOpen=.55*mouth(fr) if t>.7 else .08,mouthSmile=.85,browInnerUp=.4,browOuterUp=.5,eyeBlink=blink(fr,20)); yo.face(eyeBlink=blink(fr))
        k=eout(t/.55); shoot(L((1.7,-3.9,1.75),(1.2,-3.1,1.8),k)+V((-.05,.08,0))*t,L((0,-.9,1.4),(-.1,-.85,1.6),k),L(29,33,k),fr,roll=L(-7,0,k),f=3.2)
    if n=="s2":
        k=ease(t/.45)*(1-ease((t-1.55)/.4)); fy=(FA-YA).normalized();
        for b,d in(("spine05",16),("spine03",16),("spine02",10)): yo.rot(b,V((-fy.y,fy.x,0))*1,d*k)
        for sd,sg in(("L",1),):
            lf=V((-fy.y,fy.x,0)); up=(yo.P("neck01")-yo.P("spine03")).normalized(); fo=lf.cross(up)*-1; fo=fo if fo.dot(fy)>0 else -fo
            d0=(yo.P("lowerarm01.L")-yo.P("upperarm01.L")).normalized(); yo.aim("upperarm01.L","lowerarm01.L",d0.lerp(-up*.85+lf*.45+fo*.3,ease(t/.35)))
            d1=(yo.P("wrist.L")-yo.P("lowerarm01.L")).normalized(); yo.aim("lowerarm01.L","wrist.L",d1.lerp(-lf*.80+up*.42+fo*.36,ease(t/.35)));
            if t>.15: yo.hand("L",-lf*.85+up*.45+fo*.02,-fo)
        am.look(yo.P("head")); am.face(mouthSmile=.8,browInnerUp=.3,eyeSquint=.4,eyeBlink=blink(fr,40)); yo.face(eyeBlink=1 if k>.75 else 0,mouthSmile=.3)
        shoot(L((-.15,-4.35,1.35),(.25,-4.0,1.35),ease(u)),(.08,-1.0,1.22),40,fr,f=4)
    if n=="s3":
        yo.place((0,-3.2,0),0); yo.pose("Idle",T); c=yo.P("head");
        k=eout((t-1.02)/.22); shoot(L((0,-4.75,1.62),(0,-4.12,1.66),k)+V((0,.04*t,0)),L((0,-3.2,1.52),(0,-3.2,1.655),k),50,fr,roll=L(0,-4,k),f=11)
        yo.look(cam.location); yo.face(browDown=.75*ease((t-.95)/.2),eyeSquint=.35,mouthPress=.5)
        d0=ease((t-.1)/.3)*0
    if n=="s4":
        k=eout((t-.55)/.45); yo.place((-.62,-5.3,0),math.pi+.15); am.place((.62,-5.0,0),math.pi-.25); yo.pose("Idle",T); am.pose("Idle",T+2)
        for i,o in enumerate(BO): o.scale=(max(.01,back((t-.95-(i>1)*.08)/.4)),)*3 if i<4 else (.36*max(.01,back((t-.9)/.3)),)*3
        up=V((0,-.6,3.4)); yo.look(up,maxh=40); am.look(L(up,yo.P("head"),ease((t-1.9)/.3)),maxh=75); am.face(browInnerUp=.9,eyeWide=.8,jawOpen=.35)
        d0=(yo.P("lowerarm01.R")-yo.P("upperarm01.R")).normalized(); kk=ease((t-.8)/.35)
        yo.aim("upperarm01.R","lowerarm01.R",d0.lerp(V((.62,.75,.1)),kk)); yo.aim("lowerarm01.R","wrist.R",((yo.P("wrist.R")-yo.P("lowerarm01.R")).normalized()).lerp(V((.12,.7,.7)),kk))
        if kk>.4: yo.hand("R",V((.2,.7,.7)),V((-.75,.1,.5)))
        shoot(L((.1,-9.3,.75),(-.05,-8.5,.55),ease(u)),L((0,-2,1.9),(0,-1,2.45),ease(u)),27,fr,f=9)
    if n=="s5":
        yo.place((0,-3.2,0),0); yo.pose("Idle",T); k=back(t/.28)
        d0=(yo.P("lowerarm01.R")-yo.P("upperarm01.R")).normalized(); yo.aim("upperarm01.R","lowerarm01.R",d0.lerp(V((-.30,-.35,-.88)),k))
        yo.aim("lowerarm01.R","wrist.R",((yo.P("wrist.R")-yo.P("lowerarm01.R")).normalized()).lerp(V((-.10,-.34,.93)),k)); yo.hand("R",V((-.05,-.1,1)),V((.12,-1,0)))
        yo.curl("R",5,66); yo.aim("finger1-1.R","finger1-2.R",(-.55,-.45,.6)); yo.aim("finger1-2.R","finger1-3.R",(-.9,-.3,.25)); yo.rot("finger1-3.R",(0,1,0),-25)
        for i,d in((2,-3),(3,-5),(4,-11)): yo.curl("R",i,d)
        shoot(L((0,-5.3,1.55),(0,-5.1,1.55),ease(u)),(-.1,-3.2,1.5),44,fr,f=3.2); yo.look(cam.location); yo.face(browDown=.35,browOuterUpLeft=.5,mouthPress=.3)
        BO[4].scale=(.36,)*3
    dh.rotation_euler.z=0; HL.data.energy=0
    if n=="s6":
        U,F=seated(0); cross_arms(U,F); yo.look(yo.P("head")+V((0,.0,2)),maxh=20); yo.face(eyeWide=.5,mouthPress=.4,eyeBlink=blink(fr,28))
        shoot(L((bcx+.75,-1.75,2.35),(bcx+.12,.35,2.45),ease(u)),L((bcx,.75,.75),(bcx,1.02,.75),ease(u)),L(29,30,u),fr,roll=L(10,0,ease(u)),f=5)
    if n in("s7","s8","s9"):
        dh.rotation_euler.z=math.radians(-100*(ease(t/.3) if n=="s7" else 1))*-1; dh.rotation_euler.z=abs(dh.rotation_euler.z); HL.data.energy=150
    if n=="s7":
        am.place((X+3.05-.75*ease(t/.6),-1.62,0),yaw((X+2.3,-1.62),(bcx,1.2))); am.pose("Walk",T);
        if t>.35: am.pose("Idle",T)
        U,F=seated(0); cross_arms(U,F); am.look((bcx,1.3,.8)); am.face(browInnerUp=.9*ease(t/.3),eyeWide=ease((t-.2)/.2),jawOpen=.45*ease((t-.25)/.2))
        shoot(L((X+.25,.55,1.35),(X+.45,.3,1.42),ease(u)),(X+2.3,-1.6,1.42),35,fr,f=5)
    if n=="s8":
        k=ease((t-.05)/.75); U,F=seated(k); cross_arms(U,F); e=yo.P("head"); g_=ease((t-.45)/.3)
        shoot(L((bcx+.30,-1.25,1.75),(bcx+.12,.12,1.28),ease((t-.15)/1.0)),L((bcx,1.2,.85),(bcx,yo.P("head").y,yo.P("head").z+.06),ease((t-.1)/.6)),L(34,42,ease(t)),fr,f=3)
        yo.look(cam.location,maxh=55); yo.face(browDown=.5,mouthPress=.4)
    if n=="s9":
        U,F=seated(1); g_=1; ap=V((X+1.13,.42,0)); am.place(ap,yaw(ap,(bcx,1.0))); am.pose("Idle",T)
        cross_arms(U,F); k=back((t-.08)/.3); kd=ease((t-.05)/.3)
        tw=V((.86,-.35,.0)); d0=(yo.P("lowerarm01.L")-yo.P("upperarm01.L")).normalized()
        yo.aim("upperarm01.L","lowerarm01.L",d0.lerp(V((.62,-.42,-.42)),kd)); yo.aim("lowerarm01.L","wrist.L",((yo.P("wrist.L")-yo.P("lowerarm01.L")).normalized()).lerp(V((.72,-.36,.42)),kd)); yo.hand("L",V((.55,-.3,.75)),V((.62,-.6,-.1)))
        for i in(2,3,4,5): yo.curl("L",i,38)
        yo.curl("L",1,24)
        hp=(yo.P("finger2-2.L")+yo.P("finger1-3.L"))/2; rc.location=hp+V((.02,-.03,.115)); rc.rotation_euler=(0,0,math.radians(18)); rc.rotation_euler.x=math.radians(-8)
        yo.look(am.P("head")+V((0,0,.05)),maxh=70); yo.face(browDown=.45,mouthSmile=.25*ease((t-.7)/.3))
        am.look(rc.location if t<.75 else yo.P("head")); am.face(eyeWide=1,browInnerUp=1,browOuterUp=.7,jawOpen=.75*ease((t-.4)/.25),mouthStretch=.3)
        sh=ease((t-.45)/.25)
        for sd,sg in(("L",1),("R",-1)):
            fw=(V((bcx,1.0,0))-ap).normalized(); lf=V((-fw.y,fw.x,0))
            am.aim(f"upperarm01.{sd}",f"lowerarm01.{sd}",((am.P(f"lowerarm01.{sd}")-am.P(f"upperarm01.{sd}")).normalized()).lerp(lf*sg*.62-V((0,0,.6))+fw*.1,sh)); am.aim(f"lowerarm01.{sd}",f"wrist.{sd}",((am.P(f"wrist.{sd}")-am.P(f"lowerarm01.{sd}")).normalized()).lerp(lf*sg*.35+V((0,0,.85))+fw*.3,sh))
            if sh>.3: am.hand(sd,V((0,0,1))+lf*sg*.2,fw)
        z=ease((t-.72)/.45); shoot(L((X+.38,-2.7,1.4),(X+.16,-2.0,1.42),z),L((X+.38,.7,1.34),(X+.09,.75,1.30),z),L(37,51,z),fr,f=5.6)
    glow({yo:g_})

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
