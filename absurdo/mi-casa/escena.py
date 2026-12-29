import bpy, math, sys, glob, json, os, random, time
from mathutils import Vector as V, Matrix as M, Quaternion as Q
W=os.path.dirname(os.path.abspath(__file__))+"/"
args=dict(a.split("=") for a in sys.argv[1:] if "=" in a)
FPS=30
SHOTS=[("s1",0,70),("s2",70,134),("s3",134,182),("s4",182,244),("s5",244,276),("s6",276,334),("s7",334,355),("s8",355,401),("s9",401,450)]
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
EXT=bpy.data.collections.new("ext"); INT=bpy.data.collections.new("int"); BOW=bpy.data.collections.new("bow")
for c in (EXT,INT,BOW): S.collection.children.link(c)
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
box(INT,orange,bx0-.08,bx1+.08,1.92,2.04,0,1.35,.05); box(INT,orange,bx0-.08,bx1+.08,-.22,-.12,0,.62,.04); box(INT,orange,bx0-.05,bx0,-.15,1.95,.2,.42); box(INT,orange,bx1,bx1+.05,-.15,1.95,.2,.42)
for x in(bx0-.04,bx1+.04): ball(INT,gold,(x,1.98,1.42),.07); ball(INT,gold,(x,-.17,.68),.06)
box(INT,sheet,bx0+.01,bx1-.01,-.1,1.92,.32,MZ,.07)
pw=box(INT,sheet,-.38,.38,-.25,.25,-.09,.09,.08); pw.location=(bcx,1.6,MZ+.07); pw.modifiers["b"].segments=6
def ease_(x): x=min(1,max(0,x)); return x*x*(3-2*x)
def duvet():
    nx,ny=90,90; vs=[];fs=[]
    y0,y1=-.12,.98
    for j in range(ny+1):
        for i in range(nx+1):
            u=i/nx*2-1; x=u*.98; y=y0+(y1-y0)*j/ny
            ft=ease_(1-(y-.12)/.22); zz=MZ+.05+(.20+.13*ft)*math.exp(-(x/(.27+.03*ft))**4)*ease_((y-y0)/.09)+.012*math.sin(x*9+y*5)*math.cos(y*11-x*4)+.008*math.sin(x*23+y*9)
            over=max(0,abs(x)-.76)
            if over>0: x=math.copysign(.76+.06*math.sin(min(over/.1,1)*math.pi/2)+.008*math.sin(y*18),x); zz-=over*1.5
            e=(y1-y);
            if e<.05: zz-= (.05-e)*.5
            vs.append((x,y,zz))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; fs.append((a,a+1,a+nx+2,a+nx+1))
    me=bpy.data.meshes.new("dv"); me.from_pydata(vs,[],fs); uv=me.uv_layers.new(); acc=[0]*len(vs)
    for i in range(nx+1,len(vs)): acc[i]=acc[i-nx-1]+(V(vs[i])-V(vs[i-nx-1])).length
    for l in me.loops: i=l.vertex_index; uv.data[l.index].uv=((i%(nx+1))/nx*1.9,acc[i])
    for p in me.polygons: p.use_smooth=True
    me.materials.append(dv); o=link(bpy.data.objects.new("dv",me),INT); o.location.x=bcx; so=o.modifiers.new("s","SOLIDIFY"); so.thickness=.045; so.offset=1; return o
DV=duvet()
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
            if k.to_socket.name=="Normal" and k.to_node.type=="BSDF_PRINCIPLED": m.node_tree.links.remove(k)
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
    def fwd(s):
        pb=s.arm.pose.bones["head"]; r=s.arm.data.bones["head"].matrix_local
        # frente en reposo: -Y del mundo con armature sin girar
        rel=(s.arm.matrix_world.to_3x3()@pb.matrix.to_3x3()@r.to_3x3().inverted()); return (rel@s.front0).normalized()
    def arms_down(s,out=.16):
        for sd,sg in(("L",1),("R",-1)): pass
yo=Char("yo"); am=Char("am")
for c in(yo,am):
    c.place((0,0,0)); c.pose(None,0); m3=c.arm.matrix_world.to_3x3(); c.front0=(m3.inverted()@V((0,-1,0))).normalized()
S.render.fps=FPS
GL=[light(f"gl{i}","POINT",0,(0,0,0),size=.02,col=(1,.72,.2)) for i in(0,1)]
gm=mat("glow",(1,.78,.25),.5,emit=14); GE=[ball(S.collection,gm,(0,0,0),.0165,20) for i in(0,1)]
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
    e=0
    for i,b in enumerate(("eye.L","eye.R")):
        p=yo.P(b); f=yo.fwd(); GE[i].location=p+f*.0; GE[i].hide_render=on<=0; GL[i].location=p+f*.035; GL[i].data.energy=.16*on
    gm.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value=14*on

FA=V((-.42,-.85,.16)); YA=V((.62,-1.35,.16));
def seated(a,arms="cross"):
    """yo en la cama; a=0 acostado, a=1 sentado"""
    yo.place((bcx,.07,MZ+.135),0,-math.pi/2); yo.pose(None,0)
    for sd,sg in(("L",1),("R",-1)):
        yo.aim(f"upperleg01.{sd}",f"lowerleg01.{sd}",(sg*.05,-1,0)); yo.aim(f"lowerleg01.{sd}",f"foot.{sd}",(sg*.03,-1,0)); yo.aim(f"foot.{sd}",f"toe2-1.{sd}",(sg*.15,-.85,.42))
    for b,k in(("spine05",30),("spine04",22),("spine03",14),("spine02",8)):
        if a: yo.rot(b,(1,0,0),k*a)
    U=(yo.P("neck01")-yo.P("spine05")).normalized(); F=V((0,-U.z,U.y)) if U.z>.0 else V((0,0,1)); F=U.cross(V((1,0,0)));  F=F if F.z>=-.3 and (F.y<=.01) else -F
    return U,F
def cross_arms(U,F):
    for sd,sg in(("L",1),("R",-1)):
        yo.aim(f"upperarm01.{sd}",f"lowerarm01.{sd}",-U*.95+V((sg*.42,0,0))+F*.30)
        yo.aim(f"lowerarm01.{sd}",f"wrist.{sd}",V((-sg*.9,0,0))+U*.26+F*(.46 if sd=="L" else .24))
        yo.hand(sd,V((-sg*.9,0,0))+U*.36-F*.12,-F)

def stage(fr):
    n,a,b=[s for s in SHOTS if s[1]<=fr<s[2]][0]; t=(fr-a)/FPS; u=(fr-a)/(b-a); T=fr/FPS
    ext=n in("s1","s2","s3","s4","s5"); EXT.hide_render=not ext; INT.hide_render=ext; BOW.hide_render=n!="s4" and n!="s5"
    w.node_tree.nodes["Background"].inputs[1].default_value=.75 if ext else .0
    yo.show(True); am.show(n in("s1","s2","s4","s7","s9")); rc.hide_render=n!="s9"; S.view_settings.exposure=0 if ext else .8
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
        am.face(jawOpen=.55*mouth(fr) if 40<=fr<70 else .08,mouthSmile=.85,browInnerUp=.4,browOuterUp=.5,eyeBlink=blink(fr,20)); yo.face(eyeBlink=blink(fr))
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
        k=eout((t-.55)/.22); shoot(L((0,-4.75,1.62),(0,-4.12,1.66),k)+V((0,.04*t,0)),L((0,-3.2,1.52),(0,-3.2,1.655),k),50,fr,roll=L(0,-4,k),f=2.8)
        yo.look(cam.location); yo.face(browDown=.75*ease((t-.5)/.2),eyeSquint=.35,mouthPress=.5)
        d0=ease((t-.1)/.3)*0
    if n=="s4":
        k=eout((t-.55)/.45); yo.place((-.62,-5.3,0),math.pi+.15); am.place((.62,-5.0,0),math.pi-.25); yo.pose("Idle",T); am.pose("Idle",T+2)
        for i,o in enumerate(BO): o.scale=(max(.01,back((t-.45-(i>1)*.08)/.4)),)*3 if i<4 else (.36*max(.01,back((t-.4)/.3)),)*3
        up=V((0,-.6,3.4)); yo.look(up,maxh=40); am.look(L(up,yo.P("head"),ease((t-1.2)/.3)),maxh=75); am.face(browInnerUp=.9,eyeWide=.8,jawOpen=.35)
        d0=(yo.P("lowerarm01.R")-yo.P("upperarm01.R")).normalized(); kk=ease((t-.35)/.35)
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
    glow(g_)

# ---------- render ----------
R=S.render; R.engine="CYCLES"; S.cycles.device="CPU"; sc=float(args.get("res",1)); R.resolution_x=int(720*sc); R.resolution_y=int(1280*sc); R.use_persistent_data=True
S.cycles.samples=int(args.get("spp",16)); S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.05; S.cycles.use_denoising=True; S.cycles.denoiser="OPENIMAGEDENOISE"
S.cycles.max_bounces=4; S.cycles.diffuse_bounces=2; S.cycles.glossy_bounces=2; S.cycles.transparent_max_bounces=12; S.cycles.caustics_reflective=False; S.cycles.caustics_refractive=False; S.cycles.sample_clamp_indirect=4
S.view_settings.view_transform="AgX"; S.view_settings.look="AgX - Medium High Contrast"; R.image_settings.file_format="PNG"
if "threads" in args: R.threads_mode="FIXED"; R.threads=int(args["threads"])
out=args.get("out","fr"); os.makedirs(W+out,exist_ok=True)
if "frames" in args: FR=[int(x) for x in args["frames"].split(",")]
else: a,b=map(int,args["range"].split("-")); FR=list(range(a,b,int(args.get("step",1))))
for f in FR:
    p=W+f"{out}/{f:04d}.png"
    if os.path.exists(p) and "force" not in args: continue
    t0=time.time(); stage(f); t1=time.time(); R.filepath=p; bpy.ops.render.render(write_still=True); print("FRAME",f,round(t1-t0,1),round(time.time()-t1,1),flush=True)
