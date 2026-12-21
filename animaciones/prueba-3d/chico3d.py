# Prueba 3D: el chico con alas modelado con código en Blender (sombreado cartoon + contorno de tinta), 3 s, 9:16.
# blender -b -P chico3d.py -- [salida] [--still N] [--res 0.5]
import bpy, math, sys, random
from mathutils import Vector, Euler

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = args[0] if args and not args[0].startswith('--') else '//render/f_'
STILL = int(args[args.index('--still') + 1]) if '--still' in args else None
RES = float(args[args.index('--res') + 1]) if '--res' in args else 1.0
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'BLENDER_EEVEE'
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
sc.render.resolution_percentage = int(RES * 100)
sc.render.fps = 30; sc.frame_start, sc.frame_end = 1, 90
sc.eevee.taa_render_samples = 24
sc.eevee.use_soft_shadows = True; sc.eevee.shadow_cube_size = '1024'; sc.eevee.shadow_cascade_size = '4096'
sc.eevee.use_gtao = True; sc.eevee.gtao_distance = 0.4; sc.eevee.use_bloom = True; sc.eevee.bloom_intensity = 0.03
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'

# ---------- materiales cartoon: luz → 3 bandas (sombra, medio, luz) ----------
def toon(name, base, shade=None, rim=0.1):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; N.clear()
    out = N.new('ShaderNodeOutputMaterial'); dif = N.new('ShaderNodeBsdfDiffuse'); s2r = N.new('ShaderNodeShaderToRGB')
    ramp = N.new('ShaderNodeValToRGB'); r = ramp.color_ramp; r.interpolation = 'CONSTANT'
    bc = Vector(base); sh = Vector(shade) if shade else bc * 0.62
    r.elements[0].position = 0.0; r.elements[0].color = (*sh, 1)
    r.elements[1].position = 0.55; r.elements[1].color = (*(bc * 1.06), 1)
    e = r.elements.new(0.2); e.color = (*(bc * 0.86 + sh * 0.14), 1)
    fres = N.new('ShaderNodeLayerWeight'); fres.inputs[0].default_value = 0.35
    rr = N.new('ShaderNodeValToRGB'); rr.color_ramp.interpolation = 'CONSTANT'; rr.color_ramp.elements[0].color = (0, 0, 0, 1); rr.color_ramp.elements[1].position = 0.75; rr.color_ramp.elements[1].color = (rim, rim, rim * 0.9, 1)
    add = N.new('ShaderNodeMixRGB'); add.blend_type = 'ADD'; add.inputs[0].default_value = 1
    emi = N.new('ShaderNodeEmission')
    L.new(dif.outputs[0], s2r.inputs[0]); L.new(s2r.outputs[0], ramp.inputs[0]); L.new(fres.outputs['Facing'], rr.inputs[0])
    L.new(ramp.outputs[0], add.inputs[1]); L.new(rr.outputs[0], add.inputs[2]); L.new(add.outputs[0], emi.inputs[0]); L.new(emi.outputs[0], out.inputs[0])
    return m
INKM = bpy.data.materials.new('tinta'); INKM.use_nodes = True; INKM.use_backface_culling = True
INKM.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.04, 0.03, 0.03, 1)
bsdf = INKM.node_tree.nodes['Principled BSDF']; em = INKM.node_tree.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (0.05, 0.035, 0.03, 1)
INKM.node_tree.links.new(em.outputs[0], INKM.node_tree.nodes['Material Output'].inputs[0])
def C(h): h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))
M = {k: toon(k, C(v), C(s) if s else None) for k, (v, s) in {
    'piel': ('#f3c7a2', '#d6926e'), 'pelo': ('#6b3f22', '#3e2212'), 'camiseta': ('#f7f6f1', '#b9c3d6'), 'jean': ('#4f78b0', '#2d4a7a'),
    'tenis': ('#fbfbfb', '#b8bec8'), 'suela': ('#dddddd', None), 'ojo': ('#ffffff', '#d9dde6'), 'iris': ('#5a3a22', '#2a180c'), 'negro': ('#1a1210', None),
    'boca': ('#8a3a32', '#5a1e1a'), 'pluma': ('#ffffff', '#bcc6d8'), 'punta': ('#9aa3b2', '#6a7282'), 'cesped': ('#79b84a', '#4f8a32'),
    'colina': ('#8cc65a', '#5a9a3a'), 'tronco': ('#7a5030', '#4e321c'), 'copa': ('#5fa83e', '#3a7a28'), 'nube': ('#ffffff', '#c8d6ea'), 'techo': ('#c8553a', '#8e3424'), 'pared': ('#f2e2c4', '#c9b08a')}.items()}
M['brillo'] = bpy.data.materials.new('brillo'); M['brillo'].use_nodes = True
M['brillo'].node_tree.links.new(M['brillo'].node_tree.nodes.new('ShaderNodeEmission').outputs[0], M['brillo'].node_tree.nodes['Material Output'].inputs[0])

def link(o, coll=None): (coll or sc.collection).objects.link(o); return o
def prim(kind, name, loc, scale, mat, rot=(0, 0, 0), parent=None, ink=0.012, smooth=True, sub=2, **kw):
    getattr(bpy.ops.mesh, 'primitive_' + kind + '_add')(location=(0, 0, 0), **kw); o = bpy.context.object; o.name = name
    o.scale = scale; o.rotation_euler = Euler(rot); o.location = loc
    if parent: o.parent = parent
    o.data.materials.append(M[mat])
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    if sub: md = o.modifiers.new('sub', 'SUBSURF'); md.levels = md.render_levels = sub
    if ink:   # contorno de tinta: casco invertido
        o.data.materials.append(INKM); s = o.modifiers.new('tinta', 'SOLIDIFY'); s.thickness = ink; s.offset = 1; s.use_flip_normals = True; s.material_offset = 1; s.use_rim = False
    return o
def empty(name, loc, parent=None):
    e = bpy.data.objects.new(name, None); e.location = loc; e.parent = parent; link(e); return e

# ---------- el chico: un solo cuerpo orgánico (esqueleto con volumen + subdivisión) y un esqueleto de huesos ----------
from mathutils import Matrix
SK = {  # nombre: (posición, radio x, radio y, hueso, peso)
 'pelvis': ((0, 0, 0.95), 0.155, 0.11, 'pelvis'), 'cintura': ((0, 0, 1.15), 0.15, 0.105, 'spine'), 'pecho': ((0, 0, 1.36), 0.19, 0.12, 'spine'),
 'cuello': ((0, 0, 1.5), 0.055, 0.055, 'neck'), 'nuca': ((0, 0, 1.56), 0.05, 0.05, 'neck')}
for sx, sd in ((1, 'L'), (-1, 'R')):
    SK.update({f'hombro.{sd}': ((sx * 0.2, 0, 1.41), 0.068, 0.068, f'upperarm.{sd}'), f'codo.{sd}': ((sx * 0.235, 0.01, 1.14), 0.046, 0.046, f'forearm.{sd}'),
               f'muneca.{sd}': ((sx * 0.25, -0.01, 0.9), 0.036, 0.034, f'forearm.{sd}'), f'mano.{sd}': ((sx * 0.255, -0.02, 0.81), 0.05, 0.032, f'hand.{sd}'),
               f'cadera.{sd}': ((sx * 0.095, 0, 0.9), 0.092, 0.09, f'thigh.{sd}'), f'rodilla.{sd}': ((sx * 0.105, -0.01, 0.5), 0.068, 0.068, f'shin.{sd}'),
               f'tobillo.{sd}': ((sx * 0.11, 0.0, 0.12), 0.058, 0.058, f'shin.{sd}'), f'pie.{sd}': ((sx * 0.112, -0.13, 0.06), 0.062, 0.05, f'foot.{sd}')})
ED = [('pelvis', 'cintura'), ('cintura', 'pecho'), ('pecho', 'cuello'), ('cuello', 'nuca')]
for sd in 'LR': ED += [('pecho', f'hombro.{sd}'), (f'hombro.{sd}', f'codo.{sd}'), (f'codo.{sd}', f'muneca.{sd}'), (f'muneca.{sd}', f'mano.{sd}'),
                       ('pelvis', f'cadera.{sd}'), (f'cadera.{sd}', f'rodilla.{sd}'), (f'rodilla.{sd}', f'tobillo.{sd}'), (f'tobillo.{sd}', f'pie.{sd}')]
names = list(SK); me = bpy.data.meshes.new('cuerpo'); me.from_pydata([SK[n][0] for n in names], [(names.index(a), names.index(b)) for a, b in ED], [])
BODY = bpy.data.objects.new('cuerpo', me); link(BODY); bpy.context.view_layer.objects.active = BODY; BODY.select_set(True)
sk = BODY.modifiers.new('piel', 'SKIN'); sk.use_smooth_shade = True; sk.branch_smoothing = 0.6
for k, n in enumerate(names):
    me.skin_vertices[0].data[k].radius = (SK[n][1], SK[n][2])
me.skin_vertices[0].data[0].use_root = True
# huesos
ARM = bpy.data.objects.new('esqueleto', bpy.data.armatures.new('esqueleto')); link(ARM); bpy.context.view_layer.objects.active = ARM; bpy.ops.object.mode_set(mode='EDIT')
EB = ARM.data.edit_bones
def bone(n, h, t, par=None):
    b = EB.new(n); b.head, b.tail = Vector(h), Vector(t); b.parent = EB[par] if par else None; b.use_connect = False; return b
bone('pelvis', (0, 0, 0.8), (0, 0, 0.95)); bone('spine', (0, 0, 0.95), (0, 0, 1.4), 'pelvis'); bone('neck', (0, 0, 1.4), (0, 0, 1.56), 'spine'); bone('head', (0, 0, 1.56), (0, 0, 1.9), 'neck')
for sx, sd in ((1, 'L'), (-1, 'R')):
    bone(f'upperarm.{sd}', (sx * 0.2, 0, 1.41), (sx * 0.235, 0.01, 1.14), 'spine'); bone(f'forearm.{sd}', (sx * 0.235, 0.01, 1.14), (sx * 0.25, -0.01, 0.9), f'upperarm.{sd}')
    bone(f'hand.{sd}', (sx * 0.25, -0.01, 0.9), (sx * 0.255, -0.02, 0.78), f'forearm.{sd}')
    bone(f'thigh.{sd}', (sx * 0.095, 0, 0.9), (sx * 0.105, -0.01, 0.5), 'pelvis'); bone(f'shin.{sd}', (sx * 0.105, -0.01, 0.5), (sx * 0.11, 0, 0.12), f'thigh.{sd}')
    bone(f'foot.{sd}', (sx * 0.11, 0, 0.12), (sx * 0.112, -0.15, 0.06), f'shin.{sd}')
bpy.ops.object.mode_set(mode='OBJECT')
for n in names: BODY.vertex_groups.new(name=SK[n][3]) if SK[n][3] not in BODY.vertex_groups else None
for b in ['pelvis', 'spine', 'neck', 'head'] + [f'{p}.{s}' for p in ('upperarm', 'forearm', 'hand', 'thigh', 'shin', 'foot') for s in 'LR']:
    if b not in BODY.vertex_groups: BODY.vertex_groups.new(name=b)
for k, n in enumerate(names): BODY.vertex_groups[SK[n][3]].add([k], 1.0, 'REPLACE')
for sd in 'LR':   # articulaciones repartidas entre dos huesos
    BODY.vertex_groups[f'upperarm.{sd}'].add([names.index(f'codo.{sd}')], 0.5, 'REPLACE')
    BODY.vertex_groups[f'thigh.{sd}'].add([names.index(f'rodilla.{sd}')], 0.5, 'REPLACE')
    BODY.vertex_groups['spine'].add([names.index(f'hombro.{sd}')], 0.25, 'REPLACE')
bpy.context.view_layer.objects.active = BODY
sub = BODY.modifiers.new('sub', 'SUBSURF'); sub.levels = sub.render_levels = 2
bpy.ops.object.modifier_apply(modifier='piel'); bpy.ops.object.modifier_apply(modifier='sub')
# colores por zona: camiseta (tronco y media manga), jean (cadera y piernas), tenis (pies), piel (el resto)
for m in ('piel', 'camiseta', 'jean', 'tenis'): me.materials.append(M[m])
me.materials.append(INKM)
gi = {g.index: g.name for g in BODY.vertex_groups}
for p in me.polygons:
    w = {}
    for v in p.vertices:
        for ge in me.vertices[v].groups: w[gi[ge.group]] = w.get(gi[ge.group], 0) + ge.weight
    top = max(w, key=w.get) if w else 'spine'; c = p.center
    if top in ('spine', 'pelvis') and c.z > 0.93 or (top.startswith('upperarm') and c.z > 1.27): mi = 1
    elif top in ('pelvis',) or top.startswith('thigh') or (top.startswith('shin') and c.z > 0.14): mi = 2
    elif top.startswith('foot') or (top.startswith('shin') and c.z <= 0.14): mi = 3
    else: mi = 0
    p.material_index = mi; p.use_smooth = True
s = BODY.modifiers.new('tinta', 'SOLIDIFY'); s.thickness = 0.012; s.offset = 1; s.use_flip_normals = True; s.material_offset = 4; s.use_rim = False
am = BODY.modifiers.new('huesos', 'ARMATURE'); am.object = ARM; BODY.modifiers.move(1, 0)
def on_bone(name, bone_name, at):
    e = bpy.data.objects.new(name, None); link(e); e.parent = ARM; e.parent_type = 'BONE'; e.parent_bone = bone_name
    bpy.context.view_layer.update(); e.matrix_world = Matrix.Translation(at); return e
ROOT = ARM; PB = ARM.pose.bones
for b in PB: b.rotation_mode = 'XYZ'
HEAD = on_bone('cabeza', 'head', (0, 0, 1.54)); HEAD.scale = (1.17, 1.17, 1.17)
prim('uv_sphere', 'craneo', (0, 0, 0.17), (0.15, 0.15, 0.165), 'piel', parent=HEAD, segments=32, ring_count=20)
prim('uv_sphere', 'menton', (0, -0.035, 0.085), (0.112, 0.1, 0.085), 'piel', parent=HEAD, segments=24, ring_count=12, ink=0)
prim('uv_sphere', 'nariz', (0, -0.158, 0.135), (0.02, 0.022, 0.024), 'piel', parent=HEAD, segments=16, ring_count=8, ink=0.004)
for sx in (-1, 1):
    prim('uv_sphere', f'oreja{sx}', (sx * 0.148, 0.0, 0.16), (0.024, 0.035, 0.045), 'piel', parent=HEAD, segments=16, ring_count=8, ink=0.005)
    prim('uv_sphere', f'ojo{sx}', (sx * 0.056, -0.122, 0.19), (0.042, 0.03, 0.052), 'ojo', parent=HEAD, segments=24, ring_count=12, ink=0.005)
    prim('uv_sphere', f'iris{sx}', (sx * 0.054, -0.148, 0.186), (0.028, 0.012, 0.033), 'iris', parent=HEAD, segments=16, ring_count=8, ink=0)
    prim('uv_sphere', f'pupila{sx}', (sx * 0.054, -0.158, 0.186), (0.014, 0.006, 0.017), 'negro', parent=HEAD, segments=12, ring_count=6, ink=0, sub=1)
    prim('uv_sphere', f'luz{sx}', (sx * 0.046, -0.164, 0.2), (0.008, 0.003, 0.009), 'brillo', parent=HEAD, segments=8, ring_count=4, ink=0, sub=0)
    prim('cube', f'ceja{sx}', (sx * 0.058, -0.138, 0.262), (0.032, 0.008, 0.008), 'pelo', rot=(0, sx * 0.16, 0), parent=HEAD, ink=0, sub=1)
MOUTH = prim('uv_sphere', 'boca', (0, -0.136, 0.085), (0.034, 0.012, 0.012), 'boca', parent=HEAD, segments=16, ring_count=8, ink=0.004)
prim('uv_sphere', 'pelo_base', (0, 0.015, 0.215), (0.158, 0.163, 0.14), 'pelo', parent=HEAD, segments=32, ring_count=16)
for i in range(16):
    a = i / 16 * math.tau; r = 0.11
    prim('cone', f'mechon{i}', (math.sin(a) * r * 0.9, math.cos(a) * r * 0.8 + 0.025, 0.3 + random.uniform(-0.02, 0.02)), (0.05, 0.05, 0.1), 'pelo',
         rot=(math.cos(a) * 0.9 + random.uniform(-0.2, 0.2), -math.sin(a) * 0.9, random.uniform(-0.5, 0.5)), parent=HEAD, sub=1, ink=0.006, vertices=8, radius1=1, depth=1)
prim('uv_sphere', 'flequillo', (0.03, -0.1, 0.29), (0.12, 0.05, 0.045), 'pelo', rot=(0.35, 0, 0.15), parent=HEAD, segments=16, ring_count=8)
CH = on_bone('espalda', 'spine', (0, 0, 0.95))
# alas: 3 filas de plumas (primarias largas, secundarias, cobertoras) sobre un brazo de ala que se despliega
def wing(sx):
    WR = empty(f'ala{sx}', (sx * 0.07, 0.11, 0.42), CH)
    rows = [(14, 0.55, 0.075, 'pluma', 0.0), (12, 0.36, 0.07, 'pluma', 0.06), (10, 0.2, 0.06, 'pluma', 0.11)]
    for ri, (n, ln, wd, mat, up) in enumerate(rows):
        for i in range(n):
            k = i / (n - 1); x = sx * (0.05 + k * 1.05); z = up + 0.28 * math.sin(k * math.pi * 0.9) - 0.1 * k
            ang = sx * (-0.25 - k * 1.1)
            f = prim('uv_sphere', f'pluma{sx}_{ri}_{i}', (x, 0.01 * ri, z), (wd, 0.012, ln * (0.65 + 0.5 * k if ri == 0 else 0.8 + 0.2 * k)), mat,
                     rot=(0, ang - sx * math.pi * 0.0, 0), parent=WR, segments=12, ring_count=8, ink=0.008, sub=1)
            if ri == 0:   # punta gris en las primarias
                prim('uv_sphere', f'punta{sx}_{i}', (x + math.sin(-ang) * 0 , 0.012, z), (wd * 0.8, 0.013, ln * 0.25), 'punta', rot=(0, ang, 0), parent=WR, segments=10, ring_count=6, ink=0, sub=1).location = \
                    (x - math.sin(ang) * ln * (0.55 + 0.4 * k) * 0.95, 0.013, z - math.cos(ang) * ln * (0.55 + 0.4 * k) * 0.95)
    return WR
WINGS = {sx: wing(sx) for sx in (-1, 1)}

# ---------- el mundo ----------
bpy.ops.mesh.primitive_plane_add(size=200); g = bpy.context.object; g.data.materials.append(M['cesped'])
for i in range(14):
    a = random.uniform(0, math.tau); r = random.uniform(14, 40)
    prim('uv_sphere', f'colina{i}', (math.sin(a) * r, math.cos(a) * r + 8, -random.uniform(2, 4)), (random.uniform(6, 12), random.uniform(6, 12), random.uniform(4, 7)), 'colina', segments=32, ring_count=16, ink=0.08, sub=1)
def tree(x, y, s):
    prim('cylinder', 'tronco', (x, y, 0.9 * s), (0.18 * s, 0.18 * s, 0.9 * s), 'tronco', vertices=12, sub=1, ink=0.03)
    for j in range(5): prim('uv_sphere', 'copa', (x + random.uniform(-0.7, 0.7) * s, y + random.uniform(-0.7, 0.7) * s, (2.2 + random.uniform(0, 0.9)) * s), (s * random.uniform(0.8, 1.1),) * 3, 'copa', segments=20, ring_count=12, ink=0.04, sub=1)
for (x, y, s) in [(-4, 6, 1.0), (5, 9, 1.2), (-8, 14, 1.3), (9, 3, 0.9), (2, 16, 1.4), (-12, 4, 1.1), (13, 13, 1.2)]: tree(x, y, s)
def casa(x, y, r):
    p = prim('cube', 'pared', (x, y, 1.0), (1.4, 1.1, 1.0), 'pared', rot=(0, 0, r), sub=0, ink=0.03, smooth=False)
    prim('cone', 'techo', (x, y, 2.55), (2.1, 1.6, 0.8), 'techo', rot=(0, 0, r + math.pi / 4), sub=0, ink=0.03, smooth=False, vertices=4)
for (x, y, r) in [(-7, 22, 0.3), (-3.5, 24, -0.2), (4, 25, 0.5), (8, 21, 0.1)]: casa(x, y, r)
for i in range(9):
    cx, cy, cz = random.uniform(-25, 25), random.uniform(25, 45), random.uniform(8, 16)
    for j in range(4): prim('uv_sphere', 'nube', (cx + j * 1.6 - 2.4, cy, cz + random.uniform(-0.3, 0.6)), (random.uniform(1.4, 2.2),) * 3, 'nube', segments=16, ring_count=10, ink=0.05, sub=1)
# cielo degradado
w = bpy.data.worlds.new('cielo'); sc.world = w; w.use_nodes = True; N = w.node_tree.nodes; Lk = w.node_tree.links
bg = N['Background']; tc = N.new('ShaderNodeTexCoord'); sep = N.new('ShaderNodeSeparateXYZ'); rp = N.new('ShaderNodeValToRGB')
rp.color_ramp.elements[0].color = (*C('#dff0ff'), 1); rp.color_ramp.elements[1].position = 0.45; rp.color_ramp.elements[1].color = (*C('#5aa7ec'), 1)
Lk.new(tc.outputs['Generated'], sep.inputs[0]); Lk.new(sep.outputs['Z'], rp.inputs[0]); Lk.new(rp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 1.0
mp = N.new('ShaderNodeMapping'); Lk.new(tc.outputs['Window'], mp.inputs[0])
# luz
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(52), 0, math.radians(-35))); sun = bpy.context.object; sun.data.energy = 3.2; sun.data.angle = 0.05; sun.data.color = C('#fff1dc'); sun.data.shadow_buffer_bias = 0.6; sun.data.shadow_cascade_max_distance = 40; sun.data.use_contact_shadow = False

# ---------- animación (90 cuadros) ----------
def key(o, path, f, v):
    setattr(o, path, v); o.keyframe_insert(path, frame=f)
def ease(k): return k * k * (3 - 2 * k)
for f in range(1, 91, 3):
    k = (f - 1) / 89
    op = ease(min(1, max(0, (k - 0.1) / 0.45)))                       # las alas se abren
    flap = math.sin(max(0, k - 0.55) * 26) * 0.35 * min(1, max(0, (k - 0.55) / 0.1))
    for sx in (-1, 1):
        key(WINGS[sx], 'rotation_euler', f, Euler((0, sx * (1.25 * (1 - op) - flap), sx * (1.3 * (1 - op) + 0.15))))
        key(WINGS[sx], 'scale', f, (0.35 + 0.65 * op,) * 3)
        sd = 'L' if sx > 0 else 'R'
        key(PB[f'upperarm.{sd}'], 'rotation_euler', f, Euler((0.1 * op, 0, -sx * (0.1 + 0.9 * op) * 0)))
        key(PB[f'upperarm.{sd}'], 'rotation_euler', f, Euler((-sx * (0.12 + 0.85 * op), 0, 0)))
        key(PB[f'forearm.{sd}'], 'rotation_euler', f, Euler((-sx * 0.25 * op, 0, 0)))
    up = 0.0 if k < 0.6 else 0.6 * ease((k - 0.6) / 0.4)
    key(PB['pelvis'], 'location', f, (0, up + 0.01 * math.sin(f * 0.25), 0))
    key(PB['head'], 'rotation_euler', f, Euler((0.08 * math.sin(f * 0.11) - 0.1 * op, 0.12 * math.sin(f * 0.07), 0)))
    key(MOUTH, 'scale', f, (0.036 * (1 - 0.3 * op), 0.012, 0.012 + 0.02 * op))
# parpadeo
for sx in (-1, 1):
    eye = bpy.data.objects[f'ojo{sx}']
    for f, s_ in [(1, 0.052), (38, 0.052), (41, 0.004), (44, 0.052)]: key(eye, 'scale', f, (0.042, 0.03, s_))
# cámara: entra en arco desde un lado y sube con él
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); link(cam); sc.camera = cam; cam.data.lens = 32
cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 2.8
tgt = empty('mira', (0, 0, 1.2)); cam.data.dof.focus_object = tgt
c = cam.constraints.new('TRACK_TO'); c.target = tgt; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
for f in range(1, 91, 3):
    k = ease((f - 1) / 89); a = math.radians(-35 + 45 * k); r = 4.6 - 0.9 * k
    key(cam, 'location', f, (math.sin(a) * r, -math.cos(a) * r, 1.0 + 0.5 * k))
    key(tgt, 'location', f, (0, 0, 1.15 + 0.45 * k))

sc.render.filepath = OUT; sc.render.image_settings.file_format = 'PNG'
if STILL:
    sc.frame_set(STILL); sc.render.filepath = OUT + f'{STILL:04d}.png'; bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
