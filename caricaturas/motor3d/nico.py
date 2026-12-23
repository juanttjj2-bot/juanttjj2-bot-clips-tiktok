"""Nico (19) en 3D.  python nico.py SALIDA.png [plano] [ancho] [muestras]"""
import sys, os, math, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy; from concurrent.futures import ProcessPoolExecutor; from formas import *; from mathutils import Matrix, Vector
sal, plano, ancho, mu, TINTA = sys.argv[1], (sys.argv[2:] + ['medio'])[0], int((sys.argv[3:] + [960])[0]), int((sys.argv[4:] + [32])[0]), 'tinta' in sys.argv
def ruido(P, f, a): return a * (np.sin(P[..., 0] * f + 2 * np.sin(P[..., 2] * f * .6)) * np.sin(P[..., 2] * f * 1.1 + P[..., 1] * f * .7))
def cabeza(P):
    k = elip(P, (0, .01, 1.645), (.192, .186, .19)); k = une(k, elip(P, (0, -.045, 1.505), (.132, .122, .112)), .09); k = une(k, elip(P, (0, -.105, 1.425), (.055, .045, .034)), .06)
    for x in (-1, 1):
        k = une(k, elip(P, (x * .085, -.105, 1.515), (.06, .05, .05)), .05)
        o = elip(P, (x * .198, .03, 1.575), (.022, .04, .056)); o = quita(o, elip(P, (x * .218, .012, 1.58), (.016, .025, .038)), .012); k = une(k, o, .014)
    k = une(k, elip(P, (0, -.178, 1.548), (.027, .034, .022)), .016)
    return une(k, cono(P, (0, .02, 1.45), (0, .02, 1.26), .06, .068), .03)
def pelo(P):
    k = elip(P, (0, .03, 1.68), (.209, .20, .185)); k = quita(k, elip(P, (0, -.225, 1.61), (.184, .20, .203)), .008); k = np.maximum(k, 1.605 - .6 * P[..., 1] - P[..., 2])
    L = [(-.15, -.10, 1.74, -.05, -.03, .06), (-.11, -.14, 1.78, -.02, -.07, .10), (-.05, -.16, 1.80, .05, -.09, .13), (.02, -.165, 1.80, .11, -.08, .14), (.09, -.145, 1.78, .13, -.05, .10), (.15, -.09, 1.74, .10, -.02, .06),
         (-.13, -.02, 1.80, -.07, -.01, .12), (-.06, -.05, 1.84, -.01, -.03, .16), (.02, -.05, 1.85, .07, -.02, .16), (.10, -.03, 1.82, .11, 0, .13), (-.1, .08, 1.81, -.05, .05, .12), (0, .08, 1.84, .04, .07, .14), (.1, .09, 1.80, .10, .06, .10),
         (-.17, .05, 1.70, -.07, .03, .05), (.17, .05, 1.70, .08, .03, .05), (-.1, .17, 1.68, -.05, .08, .0), (.02, .19, 1.70, .02, .09, .02), (.12, .17, 1.67, .06, .07, -.02)]
    for x, y, z, a, b, c in L:
        z += .05 * (y < -.08); k = une(k, cadena(P, [(x, y * .85, z - .03), (x + a * .5, y + b * .7, z + c * .38), (x + a * 1.35, y + b * .5, z + c * .62)], [.058, .041, .002], .012), .012)
    for x, l, a in ((-.03, .055, .03), (.05, .075, .045)): k = une(k, cadena(P, [(x, -.13, 1.86), (x + a * .6, -.172, 1.85), (x + a * 1.4, -.178, 1.85 - l * .8)], [.03, .021, .002], .01), .01)
    for q in (-1, 1): k = une(k, cadena(P, [(q * .192, -.03, 1.66), (q * .199, -.05, 1.6), (q * .186, -.06, 1.545)], [.02, .014, .002], .01), .01)
    return k
def cara(x, z, y=-.32):
    for _ in range(40): y += float(cabeza(V(x, y, z)[None])[0]) * .8
    return float(y)
BR = {-1: [(-.175, .01, 1.245), (-.285, -.03, 1.005), (-.185, -.235, 1.105)], 1: [(.175, .01, 1.245), (.325, -.015, 1.015), (.372, -.17, 1.215)]}
def sudadera(P):
    k = elip(P, (0, .01, 1.16), (.175, .118, .17)); k = une(k, elip(P, (0, .01, .98), (.165, .122, .16)), .08); k = une(k, cono(P, (-.14, .01, 1.26), (.14, .01, 1.26), .062, .062), .06)
    for s in (-1, 1):
        a, b, c = [np.array(q) for q in BR[s]]; m = c + (b - c) * .16
        w = une(cono(P, a, b, .069, .060), cono(P, b, m, .062, .047), .03); t = (P - b) @ uni(m - b); w = w + .0045 * np.sin(t * 95 + 2 * P[..., 2]) * np.exp(-(t / .11) ** 2) * 1.2
        k = une(k, w, .035)
    k = k + ruido(P, 21, .0045) + .004 * np.sin(P[..., 2] * 60 + 9 * np.abs(P[..., 0])) * np.exp(-((P[..., 2] - .9) / .06) ** 2)
    cap = elip(P, (0, .075, 1.335), (.15, .112, .085)); cap = np.maximum(cap, -elip(P, (0, .02, 1.385), (.108, .108, .1))); k = une(k, cap, .02)
    q = np.maximum(np.abs(P[..., 0]) - .105 + .35 * np.maximum(P[..., 2] - .945, 0), np.abs(P[..., 2] - .945) - .058); bol = np.maximum(k - .009, q); k = une(k, bol, .006)
    k = np.maximum(k, .845 - P[..., 2]); return quita(k, cono(P, (0, .012, 1.25), (0, .012, 1.5), .074, .092), .012)
def puno(P):
    k = np.maximum(elip(P, (0, .01, .95), (.166, .122, .28)), np.abs(P[..., 2] - .845) - .022) - .006 + .0018 * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 90)
    for s in (-1, 1): a, b, c = [np.array(q) for q in BR[s]]; u = uni(b - c); k = np.minimum(k, cono(P, c + u * .008, c + u * .05, .036, .039) + .001 * np.sin((P - c) @ uni(np.cross(u, (0, 0, 1))) * 600))
    return k
def jean(P):
    k = elip(P, (0, .015, .84), (.15, .115, .1))
    for s in (-1, 1):
        w = une(cono(P, (s * .083, .015, .8), (s * .105, 0, .46), .085, .064), cono(P, (s * .105, 0, .46), (s * .115, .02, .11), .064, .056), .03)
        k = une(k, w + .005 * np.sin(P[..., 2] * 70 + s * P[..., 0] * 30) * (np.exp(-((P[..., 2] - .16) / .07) ** 2) + .6 * np.exp(-((P[..., 2] - .47) / .05) ** 2)), .02)
    return np.maximum(k, .085 - P[..., 2])
def zapato(P):
    k = None
    for s in (-1, 1): w = une(elip(P, (s * .12, -.075, .055), (.052, .095, .048)), elip(P, (s * .117, .025, .075), (.05, .065, .065)), .04); k = w if k is None else np.minimum(k, w)
    return np.maximum(k, .024 - P[..., 2])
def suela(P):
    k = None
    for s in (-1, 1): w = une(elip(P, (s * .12, -.08, .03), (.058, .106, .09)), elip(P, (s * .117, .03, .03), (.053, .072, .09)), .04); w = np.maximum(w, np.abs(P[..., 2] - .019) - .017) - .003; k = w if k is None else np.minimum(k, w)
    return k
md = [.35, .5, .3]; D = mano(BR[-1][2], (.93, -.12, .36), (-.3, .1, .95), -1, [[.25, 1.0, .75], [.25, 1.05, .8], [.25, 1.05, .8], [.3, 1.0, .75]], [(.045, .046, .022), (.064, .056, .036), (.082, .055, .046)], abre=.05, codo=BR[-1][1])
I = mano(BR[1][2], (.16, -.18, .95), (-.95, -.25, .1), 1, [[.05, .14, .1], [.12, .22, .15], [.25, .35, .25], [.32, .42, .3]], [(.042, .052, .012), (.066, .074, .016), (.088, .086, .014)], abre=.17, codo=BR[1][1])
MM = {'cabeza': (cabeza, (-.25, -.25, 1.24), (.25, .25, 1.87), .0036), 'pelo': (pelo, (-.27, -.27, 1.44), (.36, .27, 2.03), .0036), 'sudadera': (sudadera, (-.42, -.29, .82), (.46, .22, 1.44), .0042), 'puno': (puno, (-.42, -.31, .8), (.46, .17, 1.24), .003),
      'jean': (jean, (-.21, -.14, .07), (.21, .16, .95), .0045), 'zapato': (zapato, (-.2, -.2, .0), (.2, .12, .16), .003), 'suela': (suela, (-.2, -.2, -.01), (.2, .13, .05), .0025), 'manoD': (D[0], *D[2], .0014), 'manoI': (I[0], *I[2], .0014)}
def haz(n): return n, malla(*MM[n])
if __name__ == '__main__':
    t0 = time.time()
    import multiprocessing as mp
    import hashlib, pickle; cl = os.path.join(os.environ.get('CACHE3D', '/tmp'), 'nico-' + hashlib.md5(open(__file__).read().split("if __name__")[0].encode() + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'formas.py'), 'rb').read()).hexdigest()[:10] + '.pkl')
    if os.path.exists(cl): M = pickle.load(open(cl, 'rb'))
    else:
        with ProcessPoolExecutor(4, mp_context=mp.get_context('fork')) as ex: M = dict(ex.map(haz, sorted(MM, key=lambda n: n not in ('sudadera', 'pelo', 'puno'))))
        pickle.dump(M, open(cl, 'wb'))
    if sal == 'solo-mallas': print('mallas', round(time.time() - t0, 1)); sys.exit()
    print('mallas', round(time.time() - t0, 1), flush=True)
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    def mat(n, c, ru=.5, **k):
        if TINTA:
            m = bpy.data.materials.new(n); m.use_nodes = True; N = m.node_tree; N.nodes.clear(); A = N.nodes.new; c = np.array(c) ** .92
            df = A('ShaderNodeBsdfDiffuse'); sr = A('ShaderNodeShaderToRGB'); bw = A('ShaderNodeRGBToBW'); ra = A('ShaderNodeValToRGB'); e = A('ShaderNodeEmission'); o = A('ShaderNodeOutputMaterial'); N.links.new(df.outputs[0], sr.inputs[0]); N.links.new(sr.outputs[0], bw.inputs[0]); N.links.new(bw.outputs[0], ra.inputs[0])
            R = ra.color_ramp; T = [(0, c * (.30, .22, .42)), (.10, c * (.34, .25, .46)), (.125, c * (.62, .50, .66)), (.24, c * (.66, .54, .68)), (.265, c), (.62, c), (.66, np.minimum(c * 1.22 + .03, 1))]
            for i, (p, q) in enumerate(T): x = R.elements[i] if i < 2 else R.elements.new(p); x.position = p; x.color = (*q, 1)
            lw = A('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .32; r2 = A('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position = .74; r2.color_ramp.elements[1].position = .80; se = A('ShaderNodeSeparateXYZ'); ge = A('ShaderNodeNewGeometry'); mr = A('ShaderNodeMapRange'); mr.inputs[1].default_value = .1; mr.inputs[2].default_value = .3; mu_ = A('ShaderNodeMath'); mu_.operation = 'MULTIPLY'; mx = A('ShaderNodeMix'); mx.data_type = 'RGBA'
            N.links.new(lw.outputs['Facing'], r2.inputs[0]); N.links.new(ge.outputs['Normal'], se.inputs[0]); N.links.new(se.outputs[0], mr.inputs[0]); N.links.new(r2.outputs[0], mu_.inputs[0]); N.links.new(mr.outputs[0], mu_.inputs[1]); N.links.new(mu_.outputs[0], mx.inputs[0]); N.links.new(ra.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (1, .55, .22, 1); N.links.new(mx.outputs[2], e.inputs[0]); N.links.new(e.outputs[0], o.inputs[0]); return m
        m = bpy.data.materials.new(n); m.use_nodes = True; N = m.node_tree; b = N.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = ru
        for a, v in k.items():
            if a != 'tela': b.inputs[a.replace('_', ' ')].default_value = v
        if k.get('tela'):
            x = N.nodes.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = 420; x.inputs['Detail'].default_value = 3; u = N.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = k['tela']; u.inputs['Distance'].default_value = .002
            co = N.nodes.new('ShaderNodeTexCoord'); N.links.new(co.outputs['Object'], x.inputs['Vector']); N.links.new(x.outputs['Fac'], u.inputs['Height']); N.links.new(u.outputs['Normal'], b.inputs['Normal'])
        return m
    sss = dict(Subsurface_Weight=.35, Subsurface_Radius=(.03, .012, .007), Subsurface_Scale=.6)
    PI = mat('piel', (.86, .45, .29), .5, **sss); PE = mat('pelo', (.085, .032, .014), .55, Specular_IOR_Level=.35); RJ = mat('rojo', (.62, .022, .03), .85, tela=.5, Sheen_Weight=.5); RO2 = mat('puno', (.45, .012, .02), .9, tela=.6)
    JE = mat('jean', (.028, .05, .13), .85, tela=.7); BL = mat('blanco', (.85, .85, .83), .4); NE = mat('negro', (.01, .01, .012), .25); OB = mat('ojo', (.93, .93, .95), .08, Coat_Weight=1.); IR = mat('iris', (.16, .065, .02), .15, Coat_Weight=1.); UN = mat('una', (.90, .60, .50), .22)
    def luz(n, c, f):
        if TINTA: m = bpy.data.materials.new(n); m.use_nodes = True; N = m.node_tree; N.nodes.clear(); e = N.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*c, 1); e.inputs[1].default_value = min(f, 1.6); N.links.new(e.outputs[0], N.nodes.new('ShaderNodeOutputMaterial').inputs[0]); return m
        m = mat(n, (0, 0, 0)); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = f; return m
    if TINTA: LI = luz('linea', (.012, .006, .03), 1); LI.use_backface_culling = True; LI.use_backface_culling_shadow = True
    def borde(o, g=.0036):
        if TINTA: o.data.materials.append(LI); q = o.modifiers.new('b', 'SOLIDIFY'); q.thickness = -g; q.offset = -1; q.use_flip_normals = True; q.material_offset = 1; q.use_rim = False
        return o
    def obj(n, v, c, m):
        me = bpy.data.meshes.new(n); me.from_pydata(v.tolist(), [], c.tolist()); me.materials.append(m); me.shade_smooth(); o = bpy.data.objects.new(n, me); sc.collection.objects.link(o); return o
    for n, m in dict(cabeza=PI, pelo=PE, sudadera=RJ, puno=RO2, jean=JE, zapato=BL, suela=BL, manoD=PI, manoI=PI).items():
        o = obj(n, *M[n], m); s = o.modifiers.new('s', 'SMOOTH'); s.iterations = 3 if n[:4] != 'mano' else 2; borde(o, .0036 if n[:4] != 'mano' else .0026)
    def esf(l, e, m, rot=None, seg=48):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=1, location=l); o = bpy.context.object; o.scale = e if hasattr(e, '__len__') else (e,) * 3
        if rot is not None: o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = rot
        o.data.materials.append(m); o.data.shade_smooth(); return o
    cam = {'medio': ((-.34, -2.2, 1.52), (.03, -.05, 1.505), 42), 'cuerpo': ((-.8, -4.3, .80), (0, 0, 1.0), 41), 'manos': ((.12, -1.35, 1.22), (.06, -.2, 1.17), 60)}[plano]
    for q in (-1, 1):
        c = Vector((q * .078, cara(q * .078, 1.612) + .022, 1.612)); esf(c, (.068, .046, .078), OB); borde(bpy.context.object, .003); g = Vector((-.010, 0, -.004))
        def sobre(dx, dz, sal): return c + Vector((dx, -(.046 * math.sqrt(max(0, 1 - (dx / .068) ** 2 - (dz / .078) ** 2)) + sal), dz))
        gi = Matrix.Rotation(-q * .0, 4, 'Z').to_quaternion(); esf(sobre(g.x, g.z, -.004), (.034, .008, .039), IR); esf(sobre(g.x, g.z, -.002), (.019, .0085, .023), NE); esf(sobre(g.x - .012, g.z + .015, .004), (.0095, .003, .0105), luz('b', (1, 1, 1), 3), None, 24); esf(sobre(g.x + .012, g.z - .016, .003), (.0045, .003, .005), luz('b2', (1, 1, 1), 2), None, 24)
        o = esf(c, (.068 * 1.07, .046 * 1.13, .078 * 1.05), PI); bpy.context.view_layer.objects.active = o; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.mesh.bisect(plane_co=c + Vector((0, 0, .030 if q < 0 else .040)), plane_no=(.12 * q, .1, 1), clear_inner=True); bpy.ops.object.mode_set(mode='OBJECT'); borde(o, .004)
        for x, z in ((.058, 1.528), (.078, 1.519), (.097, 1.53)): esf((q * x, cara(q * x, z) + .0012, z), (.0052, .0022, .0045), mat('peca', (.50, .22, .12), .5), None, 16)
    def tubo(pts, r, m, res=12):
        cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; s = cu.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1); cu.bevel_depth = 1; cu.bevel_resolution = 5; cu.use_fill_caps = True; s.resolution_u = res
        for p, w, R in zip(s.bezier_points, pts, r): p.co = w; p.radius = R; p.handle_left_type = p.handle_right_type = 'AUTO'
        cu.materials.append(m); o = bpy.data.objects.new('t', cu); sc.collection.objects.link(o); return o
    pc = lambda L, e: [(x, cara(x, z) - e, z) for x, z in L]
    tubo(pc([(-.136, 1.706), (-.09, 1.722), (-.036, 1.706)], .004), [.004, .0125, .0095], PE); tubo(pc([(.036, 1.716), (.092, 1.744), (.138, 1.720)], .004), [.0095, .0125, .004], PE)
    BO = luz('boca', (.10, .012, .02), 1) if TINTA else mat('boca', (.10, .012, .02), .5); tubo(pc([(-.042, 1.474), (-.01, 1.466), (.03, 1.471), (.064, 1.496)], .0002), [.0018, .0036, .0040, .0022], BO); tubo(pc([(.060, 1.504), (.069, 1.498), (.071, 1.488)], .0), [.001, .0026, .001], BO); tubo(pc([(-.012, 1.448), (.008, 1.446), (.026, 1.449)], -.0006), [.0008, .0022, .0008], BO)
    for s in (-1, 1): tubo([(s * .048, -.098, 1.318), (s * .055, -.135, 1.24), (s * .05, -.135, 1.13)], [.0045] * 3, BL); esf((s * .05, -.135, 1.122), (.0065, .0065, .013), BL)
    for f in (D, I):
        for c, w, d, r in f[1]:
            c, w, d, r = [float(t) for t in c], [float(t) for t in w], [float(t) for t in d], float(r); z = Vector(d); y = Vector(w); x = y.cross(z); esf(Vector(c) , (r * .66, r * .85, r * .42), UN, Matrix((x, y, z)).transposed().to_quaternion(), 24)
    # telefono en la mano derecha
    d, s = uni((.93, -.12, .36)), np.array((-.3, .1, .95)); s = uni(s - (s @ d) * d); n = -np.cross(d, s); p = np.array(BR[-1][2]) + 1.2 * (.074 * d + .018 * s + .0285 * n)
    def bloque(c, e, m, bi):
        bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.scale = e; bpy.ops.object.transform_apply(scale=True, location=False, rotation=False); b = o.modifiers.new('b', 'BEVEL'); b.width = bi; b.segments = 5; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Matrix((d, s, np.cross(d, s))).transposed().to_quaternion(); o.location = c; o.data.materials.append(m); o.data.shade_smooth(); return o
    bloque(p, (.084, .172, .009), mat('tel', (.02, .02, .03), .2, Metallic=.6), .004); bloque(p + n * .0048, (.076, .162, .001), luz('pant', (.35, .75, 1), 5), .0004); bloque(p + s * .062 - d * .02 - n * .006, (.026, .034, .005), mat('cam', (.05, .05, .07), .15), .002)
    LT = [float(t) for t in p + n * .03]
    # calle de noche
    bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.data.materials.append(mat('suelo', (.03, .03, .045), .16))
    r = np.random.RandomState(8); cl = [(1, .45, .12), (1, .72, .32), (.1, .6, 1), (1, .1, .45), (.55, .25, 1)]; lu = [luz(f'l{i}', c, 7) for i, c in enumerate(cl)]; ve = [luz(f'v{i}', c, 1.6) for i, c in enumerate(cl)]
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 22, 5), rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; o.scale = (60, 14, 1); m = bpy.data.materials.new('cielo'); m.use_nodes = True; N = m.node_tree; N.nodes.clear(); A = N.nodes.new; co = A('ShaderNodeTexCoord'); se = A('ShaderNodeSeparateXYZ'); ra = A('ShaderNodeValToRGB'); e = A('ShaderNodeEmission'); ou = A('ShaderNodeOutputMaterial')
    for x, y in ((co.outputs['Generated'], se.inputs[0]), (se.outputs[1], ra.inputs[0]), (ra.outputs[0], e.inputs[0]), (e.outputs[0], ou.inputs[0])): N.links.new(x, y)
    for i, (p, c) in enumerate([(.12, (1, .42, .12)), (.30, (.85, .13, .30)), (.55, (.20, .06, .42)), (.95, (.03, .03, .16))]): x = ra.color_ramp.elements[i] if i < 2 else ra.color_ramp.elements.new(p); x.position = p; x.color = (*c, 1)
    e.inputs[1].default_value = .9; o.data.materials.append(m); quad = {i: ([], []) for i in range(5)}
    for i in range(18):
        x = -10 + i * 1.2; h = (1.6 + 5 * abs(x / 10) ** .8) * r.uniform(.8, 1.35); y = 7.5 + r.uniform(0, 4); bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, h / 2)); o = bpy.context.object; o.scale = (1.15, 1.5, h); t = r.uniform(.6, 1.3); o.data.materials.append(luz(f'e{i}', (.055 * t, .035 * t, .13 * t), 1) if TINTA else mat(f'e{i}', (.10 * t, .08 * t, .2 * t), .7))
        for a in range(4):
            for b in range(int(h / .34)):
                if r.rand() < .5: v, c = quad[r.choice(5, p=[.33, .45, .1, .07, .05])]; X, Z = x - .42 + a * .28, .25 + b * .34; n = len(v); v += [(X - .08, y - .76, Z - .1), (X + .08, y - .76, Z - .1), (X + .08, y - .76, Z + .1), (X - .08, y - .76, Z + .1)]; c.append((n, n + 1, n + 2, n + 3))
    for i, (v, c) in quad.items():
        if v: me = bpy.data.meshes.new('q'); me.from_pydata(v, [], c); me.materials.append(ve[i]); sc.collection.objects.link(bpy.data.objects.new('q', me))
    for i in range(12): esf((-5 + i * .95 + r.uniform(-.2, .2), 3.5 + r.uniform(0, 3), r.uniform(.5, 1.5)), .05, lu[r.randint(0, 5)], None, 12)
    def area(l, a, e, t, c):
        bpy.ops.object.light_add(type='AREA', location=l); o = bpy.context.object; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (Vector(a) - Vector(l)).to_track_quat('-Z', 'Y'); o.data.energy = e * (1.25 if TINTA else 1); o.data.size = t * (.12 if TINTA else 1); o.data.color = c
    area((-1.7, -1.9, 2.5), (0, 0, 1.4), 76, 1.1, (1, .80, .60)); area((1.9, -1.2, 1.5), (0, 0, 1.3), 16, 1.6, (.45, .6, 1)); area((1.3, 1.6, 2.4), (0, 0, 1.5), 95, .7, (1, .3, .62)); area((-1.5, 1.5, 2.1), (0, 0, 1.4), 75, .7, (.2, .62, 1)); area(LT, (0, -.1, 1.6), .55, .08, (.45, .8, 1))
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.05, .04, .13, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .8
    bpy.ops.object.camera_add(location=cam[0]); c = bpy.context.object; c.rotation_mode = 'QUATERNION'; c.rotation_quaternion = (Vector(cam[1]) - Vector(cam[0])).to_track_quat('-Z', 'Y'); sc.camera = c; c.data.lens = cam[2]
    c.data.dof.use_dof = True; c.data.dof.focus_distance = (Vector((0, -.16, 1.6 if plano != 'manos' else 1.2)) - Vector(cam[0])).length; c.data.dof.aperture_fstop = {'medio': .9, 'cuerpo': .7, 'manos': 2.2}[plano]
    R = sc.render; R.engine = 'CYCLES'; sc.cycles.samples = mu; R.threads_mode = 'FIXED'; R.threads = int(os.environ.get('HILOS', 4)); sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; R.resolution_x = ancho; R.resolution_y = ancho * 9 // 16; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35
    if TINTA:
        R.engine = 'BLENDER_EEVEE'; sc.eevee.taa_render_samples = mu; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0
        w.node_tree.nodes['Background'].inputs[0].default_value = (.16, .09, .30, 1)
    R.filepath = os.path.abspath(sal); t = time.time(); bpy.ops.render.render(write_still=True); print('render', round(time.time() - t, 1))
