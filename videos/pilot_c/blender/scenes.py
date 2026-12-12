# Pilot C – "Why Egyptians Threw Away The Brain?"  (24 fps, 924 frames)
# usage: python scenes.py <shot|all> [still|render] [samples]
import sys, os, math, random
import bpy, bmesh
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import timemap
R = math.radians
OUT = os.path.join(HERE, "..", "frames")
os.makedirs(OUT, exist_ok=True)

# ---------- materials ----------
def M():
    return dict(
        stone=mat("Stone", (0.50, 0.35, 0.21), rough=0.85, bump=0.35, bumpscale=25),
        linen=mat("Linen", (0.68, 0.56, 0.40), rough=0.95, bump=0.25, bumpscale=180),
        bronze=mat("Bronze", (0.72, 0.45, 0.20), rough=0.32, metal=1.0),
        brain=brain_mat(),
        sand=mat("Studio", (0.030, 0.150, 0.165), rough=0.45),
        jar=mat("Alabaster", (0.90, 0.84, 0.70), rough=0.4, sss=0.2),
        red=mat("Cut", (0.45, 0.02, 0.02), rough=0.3),
        salt=mat("Natron", (0.95, 0.95, 0.97), rough=0.55, bump=0.8, bumpscale=400),
        card=mat("Card", (0.97, 0.97, 0.95), rough=0.6),
        ink=mat("Ink", (0.08, 0.08, 0.10), rough=0.6),
        gold=mat("Gold", (1.0, 0.72, 0.15), rough=0.25, metal=1.0, emit=(1, 0.7, 0.1), emit_str=0.6),
        grey=mat("Grey", (0.72, 0.72, 0.74), rough=0.6),
        blue=mat("Lanyard", (0.10, 0.28, 0.75), rough=0.7),
    )

def lights():
    light('AREA', (0.9, -0.9, 1.4), 100, size=1.2, color=(1, 0.90, 0.78), look=(0, -0.3, 0), name="Key")
    light('AREA', (-1.2, -0.4, 0.8), 12, size=2.0, color=(0.6, 0.85, 1.0), look=(0, -0.3, 0), name="Fill")
    light('AREA', (-0.3, 1.2, 0.9), 110, size=0.8, color=(0.65, 0.95, 1.0), look=(0, -0.2, 0), name="Rim")

def nose_tip(h):
    bpy.context.view_layer.update()
    me = h.data; mw = h.matrix_world
    return max((mw @ v.co for v in me.vertices), key=lambda p: p.z)

def brain_mat(gyri=2.6, name="Brain"):
    """v2: wet brain tissue: ridged-noise sulci as true displacement, red crevices, pink-beige gyri,
    clear wet coat, SSS, blood smears."""
    if name in bpy.data.materials: return bpy.data.materials[name]
    b = mat(name, (0.66, 0.42, 0.40), rough=0.38, sss=0.3); nt = b.node_tree; p = nt.nodes['Principled BSDF']
    p.inputs['Subsurface Radius'].default_value = (1.0, 0.35, 0.25); p.inputs['Subsurface Scale'].default_value = 0.004
    p.inputs['Coat Weight'].default_value = 0.55; p.inputs['Coat Roughness'].default_value = 0.07
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = gyri
    nz.inputs['Detail'].default_value = 2.5; nz.inputs['Distortion'].default_value = 0.6
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    sb = nt.nodes.new('ShaderNodeMath'); sb.operation = 'SUBTRACT'; sb.inputs[1].default_value = 0.5
    ab = nt.nodes.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'
    nt.links.new(nz.outputs['Fac'], sb.inputs[0]); nt.links.new(sb.outputs[0], ab.inputs[0])
    rr = nt.nodes.new('ShaderNodeMapRange'); rr.inputs[1].default_value = 0.0; rr.inputs[2].default_value = 0.16
    rr.interpolation_type = 'SMOOTHSTEP'; nt.links.new(ab.outputs[0], rr.inputs[0])   # 0 = sulcus, 1 = gyrus
    dp = nt.nodes.new('ShaderNodeDisplacement'); dp.space = 'OBJECT'
    dp.inputs['Scale'].default_value = 0.11; dp.inputs['Midlevel'].default_value = 1.0
    nt.links.new(rr.outputs[0], dp.inputs['Height']); nt.links.new(dp.outputs[0], nt.nodes['Material Output'].inputs['Displacement'])
    cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements
    e[0].position = 0.0; e[0].color = (0.20, 0.03, 0.04, 1); e[1].position = 0.8; e[1].color = (0.70, 0.46, 0.44, 1)
    m2 = cr.color_ramp.elements.new(0.4); m2.color = (0.55, 0.24, 0.25, 1)
    nt.links.new(rr.outputs[0], cr.inputs[0])
    # blood smears
    bn = nt.nodes.new('ShaderNodeTexNoise'); bn.inputs['Scale'].default_value = 1.6; bn.inputs['Detail'].default_value = 4
    nt.links.new(tc.outputs['Object'], bn.inputs['Vector'])
    bm_ = nt.nodes.new('ShaderNodeMapRange'); bm_.inputs[1].default_value = 0.56; bm_.inputs[2].default_value = 0.66
    nt.links.new(bn.outputs['Fac'], bm_.inputs[0])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
    nt.links.new(bm_.outputs[0], mx.inputs['Factor']); nt.links.new(cr.outputs[0], mx.inputs[6])
    mx.inputs[7].default_value = (0.28, 0.015, 0.02, 1)
    nt.links.new(mx.outputs[2], p.inputs['Base Color'])
    b.displacement_method = 'BOTH'
    return b

# ---------- set pieces ----------
def table(m):
    return prim('cube', loc=(0, -0.75, -0.215), scale=(0.42, 1.25, 0.075), m=m['stone'], bevel=0.02, name="Table")

def sheet(m):
    o = prim('cube', loc=(0, -0.98, -0.04), scale=(0.25, 0.92, 0.11), m=m['linen'], bevel=0.09, subsurf=2, name="Sheet")
    d = o.modifiers.new("wr", 'DISPLACE'); t = bpy.data.textures.new("wr", 'CLOUDS'); t.noise_scale = 0.07
    d.texture = t; d.strength = 0.025
    return o

def badge(m, y=-0.42, z=0.075):
    for sx in (-1, 1):
        prim('cube', loc=(0.05 * sx, (y - 0.06) / 2 - 0.03, z), scale=(0.006, abs(y + 0.06) / 2 + 0.02, 0.002), m=m['blue'],
             rot=(0, 0, R(-9 * sx)))
    c = prim('cube', loc=(0, y, z + 0.004), scale=(0.035, 0.05, 0.002), m=m['card'], bevel=0.003, name="Badge")
    for txt, dy, size in (("NORM", 0.012, 0.022), ("ACCOUNTS", -0.016, 0.011)):
        bpy.ops.object.text_add(location=(0, y + dy, z + 0.007))
        t = bpy.context.active_object; t.data.body = txt; t.data.align_x = 'CENTER'; t.data.align_y = 'CENTER'
        t.data.size = size; t.data.extrude = 0.0005; t.data.materials.append(m['ink'])
    return c

def norm_on_table(m, xray=False, wrapped=False):
    h = head(height=0.42, rot=(R(-90), 0, 0))
    if xray:
        sk = h.data.materials[0]; nt = sk.node_tree
        p = nt.nodes['Principled BSDF']; out = nt.nodes['Material Output']
        tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader')
        fr = nt.nodes.new('ShaderNodeLayerWeight'); fr.inputs['Blend'].default_value = 0.35
        nt.links.new(fr.outputs['Facing'], mx.inputs[0])
        nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(p.outputs[0], mx.inputs[2])
        nt.links.new(mx.outputs[0], out.inputs[0])
    if wrapped:
        wm = wrap_mat()
        h.data.materials.clear(); h.data.materials.append(wm)
        sw = h.modifiers.new("s", 'SOLIDIFY'); sw.thickness = 0.01; sw.offset = 1
    return h

def wrap_mat():
    if "Wrap" in bpy.data.materials: return bpy.data.materials["Wrap"]
    wm = mat("Wrap", (0.80, 0.70, 0.52), rough=0.95); nt = wm.node_tree; p = nt.nodes['Principled BSDF']
    wv = nt.nodes.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 14; wv.inputs['Distortion'].default_value = 3
    bm_ = nt.nodes.new('ShaderNodeBump'); bm_.inputs['Strength'].default_value = 0.6
    nt.links.new(wv.outputs['Fac'], bm_.inputs['Height']); nt.links.new(bm_.outputs[0], p.inputs['Normal'])
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (0.62, 0.52, 0.36, 1); cr.color_ramp.elements[1].color = (0.86, 0.78, 0.60, 1)
    nt.links.new(wv.outputs['Fac'], cr.inputs[0]); nt.links.new(cr.outputs[0], p.inputs['Base Color'])
    return wm

def blob(loc, scale, m, seed=0, strength=0.25, size=0.35, name="Blob", subdiv=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdiv, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    t = bpy.data.textures.new(name + "t", 'CLOUDS'); t.noise_scale = size; t.noise_depth = 2
    d = o.modifiers.new("d", 'DISPLACE'); d.texture = t; d.strength = strength; d.texture_coords = 'OBJECT'
    e = bpy.data.objects.new(name + "e", None); bpy.context.collection.objects.link(e); e.location = (seed * 3.1, seed * 1.7, seed)
    d.texture_coords_object = e
    s = o.modifiers.new("s", 'SUBSURF'); s.levels = 1; s.render_levels = 1
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o

def tissue(name, scale, m, seed=0, subdiv=5, crag=0.22, lump=0.25):
    """irregular torn brain chunk; displacement in LOCAL coords so the shape is stable while it moves"""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdiv, radius=1.0)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    t1 = bpy.data.textures.new(name + "c", 'CLOUDS'); t1.noise_scale = 0.9; t1.noise_depth = 2
    d1 = o.modifiers.new("lump", 'DISPLACE'); d1.texture = t1; d1.strength = lump; d1.texture_coords = 'LOCAL'
    d1.mid_level = 0.5
    t2 = bpy.data.textures.new(name + "v", 'VORONOI'); t2.noise_scale = 0.75; t2.distance_metric = 'DISTANCE'
    d2 = o.modifiers.new("crag", 'DISPLACE'); d2.texture = t2; d2.strength = -crag; d2.texture_coords = 'LOCAL'
    for d in (d1, d2):  # per-chunk variation: offset texture space via a hidden empty
        e = bpy.data.objects.new(name + "e", None); bpy.context.collection.objects.link(e)
        e.location = (seed * 3.1, seed * 1.7, seed * 2.3); e.parent = o
        d.texture_coords = 'OBJECT'; d.texture_coords_object = e
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o

def brain(m, loc, s=1.0):
    """two hemispheres with a central fissure, real gyri via displacement"""
    bm = brain_mat(2.4, "BrainWhole")
    a = tissue("Brain", (0.036 * s, 0.085 * s, 0.060 * s), bm, seed=1, crag=0.0, lump=0.08)
    a.location = (loc[0] - 0.038 * s, loc[1], loc[2])
    b = tissue("BrainR", (1, 1, 1), bm, seed=2, crag=0.0, lump=0.08)
    b.parent = a; b.location = (2.1, 0, 0); b.rotation_euler = (0, 0, R(180))
    piv = bpy.data.objects.new("BrainPiv", None); bpy.context.collection.objects.link(piv); piv.location = loc
    bpy.context.view_layer.update(); a.parent = piv; a.matrix_parent_inverse = piv.matrix_world.inverted()
    return piv

def bowl(m, loc, r=0.11):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=48, ring_count=24)
    o = bpy.context.active_object; o.name = "Bowl"
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > r * 0.05], context='VERTS')
    bm.to_mesh(o.data); bm.free()
    o.scale = (1, 1, 0.55)
    so = o.modifiers.new("s", 'SOLIDIFY'); so.thickness = 0.006
    o.data.materials.append(m['bronze']); bpy.ops.object.shade_smooth()
    bl = mat("Blood", (0.12, 0.003, 0.005), rough=0.22, sss=0.1)
    pd = prim('uv_sphere', loc=(loc[0], loc[1], loc[2] - r * 0.55 + 0.010), scale=(0.058, 0.05, 0.006), m=bl, name="Puddle", segments=48)
    dd = pd.modifiers.new("d", 'DISPLACE'); t = bpy.data.textures.new("pd", 'CLOUDS'); t.noise_scale = 0.03; dd.texture = t; dd.strength = 0.004
    pd.parent = o; pd.matrix_parent_inverse = o.matrix_world.inverted()
    return o

def hook(m, name="Hook"):
    rod = prim('cylinder', loc=(0, 0, 0), scale=(0.0028, 0.0028, 0.17), m=m['bronze'], name=name, vertices=16)
    tip = prim('cylinder', loc=(0, 0.012, 0.172), scale=(0.0024, 0.0024, 0.014), rot=(R(-60), 0, 0), m=m['bronze'], vertices=16)
    tip.parent = rod; tip.matrix_parent_inverse = rod.matrix_world.inverted()
    hd = prim('cylinder', loc=(0, 0, -0.17), scale=(0.008, 0.008, 0.04), m=m['bronze'], vertices=16)
    hd.parent = rod; hd.matrix_parent_inverse = rod.matrix_world.inverted()
    return rod

def lathe(profile, m, loc, name="Jar"):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    vs = [bm.verts.new((r, 0, z)) for r, z in profile]
    for a, b in zip(vs, vs[1:]): bm.edges.new((a, b))
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.location = loc
    sc = o.modifiers.new("sc", 'SCREW'); sc.steps = 48; sc.render_steps = 48; sc.use_merge_vertices = True
    so = o.modifiers.new("so", 'SOLIDIFY'); so.thickness = 0.004
    ss = o.modifiers.new("ss", 'SUBSURF'); ss.levels = 2; ss.render_levels = 2
    o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return o

JAR = [(0.0, 0.0), (0.045, 0.0), (0.062, 0.03), (0.07, 0.09), (0.064, 0.15), (0.048, 0.19), (0.044, 0.205), (0.05, 0.212)]

def floor(m):
    return prim('plane', loc=(0, 0, 0), scale=(6, 6, 1), m=m['sand'], name="Floor")

def star(m, loc, r=0.02, name="Star"):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    c = bm.verts.new((0, 0, 0)); ring = []
    for i in range(10):
        rr = r if i % 2 == 0 else r * 0.45; a = R(90 + 36 * i)
        ring.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), 0)))
    for i in range(10): bm.faces.new((c, ring[i], ring[(i + 1) % 10]))
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.location = loc
    so = o.modifiers.new("so", 'SOLIDIFY'); so.thickness = 0.004; o.data.materials.append(m); return o

def text(body, loc, size, m, rot=(0, 0, 0), align='CENTER'):
    bpy.ops.object.text_add(location=loc, rotation=rot)
    t = bpy.context.active_object; t.data.body = body; t.data.align_x = align; t.data.align_y = 'CENTER'
    t.data.size = size; t.data.extrude = 0.0008; t.data.materials.append(m); return t

def camkeys(c, keys):
    """keys: (frame, loc, look[, lens]). Also animates a focus empty at the look point (DoF target)."""
    fo = bpy.data.objects.get("Focus")
    if fo is None:
        fo = bpy.data.objects.new("Focus", None); bpy.context.collection.objects.link(fo)
    for f, loc, look, *lens in keys:
        c.location = loc; aim(c, look); c.keyframe_insert('location', frame=f); c.keyframe_insert('rotation_euler', frame=f)
        fo.location = look; fo.keyframe_insert('location', frame=f)
        if lens: c.data.lens = lens[0]; c.data.keyframe_insert('lens', frame=f)
    f0, loc0, look0, *l0 = keys[0]
    d = (mathutils.Vector(loc0) - mathutils.Vector(look0)).length; fl = (l0[0] if l0 else c.data.lens) / 1000
    c.data.dof.use_dof = True; c.data.dof.focus_object = fo
    c.data.dof.aperture_fstop = max(2.8, 0.15 * fl * fl / (2 * 0.00003 * d))  # depth of field ~15% of distance

def shake(c, f, amp=0.006, n=7):
    bpy.context.scene.frame_set(f)
    base = c.location.copy()
    for i in range(n):
        c.location = base + mathutils.Vector(((amp if i % 2 else -amp) * (1 - i / n), 0, 0))
        c.keyframe_insert('location', frame=f + i)

def scalek(o, f, s):
    o.scale = s; o.keyframe_insert('scale', frame=f)

def lock(o, f, **kw):
    for k, v in kw.items(): setattr(o, k, v); o.keyframe_insert(k, frame=f)

def fcurves(obj):
    ad = obj.animation_data
    if not ad or not ad.action: return []
    a = ad.action
    if hasattr(a, 'fcurves'): return list(a.fcurves)
    out = []  # Blender 5 layered actions
    for layer in a.layers:
        for strip in layer.strips:
            for cb in strip.channelbags: out += list(cb.fcurves)
    return out

def smooth_all2():
    for o in bpy.data.objects:
        for fc in fcurves(o):
            for kp in fc.keyframe_points: kp.interpolation = 'BEZIER'; kp.easing = 'EASE_IN_OUT'

# ---------- shots ----------
def S1():  # 0-129 wake up on table
    sc = reset(); m = M(); lights(); table(m); sheet(m); badge(m); norm_on_table(m)
    for x in (-0.30, 0.30):
        lathe(JAR, m['jar'], (x, 0.36, -0.14))
    c = cam((0.10, -0.16, 0.26), (0, 0.0, 0.07), lens=50)
    camkeys(c, [(0, (0.10, -0.16, 0.26), (0, 0.0, 0.07), 50), (52, (0.72, -1.30, 0.92), (0, -0.40, 0.0), 40),
                (100, (0.42, -0.62, 0.58), (0, -0.08, 0.03), 40), (106, (0.40, -0.58, 0.55), (0, -0.02, 0.04), 40),
                (113, (0.36, -0.50, 0.48), (0, 0.0, 0.05), 62), (129, (0.33, -0.46, 0.45), (0, 0.0, 0.05), 64)])
    smooth_all2(); return sc, (0, 129)

def S2():  # 130-193 hook up the nose
    sc = reset(); m = M(); lights(); table(m); sheet(m); h = norm_on_table(m)
    nt = nose_tip(h); nost = nt + mathutils.Vector((0, -0.018, -0.012))
    hk = hook(m); dirv = mathutils.Vector((0, 0.75, -0.25)).normalized()
    hk.rotation_euler = dirv.to_track_quat('Z', 'Y').to_euler()
    hk.location = nost - dirv * 0.57; hk.keyframe_insert('location', frame=130)
    hk.location = nost - dirv * 0.175; hk.keyframe_insert('location', frame=172)
    hk.location = nost + dirv * 0.03 - dirv * 0.17; hk.keyframe_insert('location', frame=190)
    c = cam(nt + mathutils.Vector((0.30, -0.10, 0.05)), nost, lens=55)
    camkeys(c, [(130, nt + mathutils.Vector((0.30, -0.12, 0.06)), nost, 55),
                (193, nt + mathutils.Vector((0.20, -0.08, 0.03)), nost, 65)])
    smooth_all2(); return sc, (130, 193)

def S3a():  # 194-247 x-ray: bone breaks, brain comes out
    sc = reset(); m = M(); lights(); table(m); sheet(m); h = norm_on_table(m, xray=True)
    b = brain(m, (0, 0.085, 0.0)); s0 = b.scale.copy()
    scalek(b, 205, s0); scalek(b, 247, (s0.x * 0.35, s0.y * 0.35, s0.z * 0.35))
    lock(b, 205, location=(0, 0.085, 0.0)); lock(b, 247, location=(0, 0.03, 0.02))
    nt = nose_tip(h); nost = nt + mathutils.Vector((0, -0.018, -0.012))
    hk = hook(m); dirv = mathutils.Vector((0, 0.75, -0.25)).normalized(); hk.rotation_euler = dirv.to_track_quat('Z', 'Y').to_euler()
    lock(hk, 194, location=nost + dirv * 0.03 - dirv * 0.17); lock(hk, 199, location=nost + dirv * 0.075 - dirv * 0.17)
    for i in range(8):
        p = tissue("P%d" % i, (0.012, 0.009, 0.008), m['brain'], seed=i + 3, subdiv=4)
        f0 = 222 + i * 3
        p.location = (0, 0.06, 0.0); p.scale = (0, 0, 0); p.keyframe_insert('location', frame=f0); p.keyframe_insert('scale', frame=f0)
        scalek(p, f0 + 2, (0.012, 0.009, 0.008))
        lock(p, f0 + 14, location=nost + mathutils.Vector((0.0, -0.06 - 0.01 * i, 0.05)))
    c = cam((0.55, 0.02, 0.12), (0, 0.04, 0.03), lens=60)
    camkeys(c, [(194, (0.55, 0.02, 0.12), (0, 0.04, 0.03)), (247, (0.47, -0.02, 0.14), (0, 0.03, 0.04))])
    smooth_all2(); shake(c, 219, 0.004)
    return sc, (194, 247)

def chunk_set(m, n=9):
    out = []
    for i in range(n):
        a = random.Random(i).uniform(0, 6.28); r = random.Random(i + 9).uniform(0.015, 0.06)
        rr = random.Random(i + 40)
        p = tissue("C%d" % i, (rr.uniform(0.022, 0.03), rr.uniform(0.016, 0.022), rr.uniform(0.012, 0.017)), m['brain'], seed=i + 20)
        out.append((p, (r * math.cos(a), r * math.sin(a), 0.028 + 0.010 * (i // 4)), a))
    return out

def S3b():  # 248-298 pieces fall into a bowl
    sc = reset(); m = M(); lights(); floor(m); bowl(m, (0, 0, 0.06))
    for i, (p, rest, a) in enumerate(chunk_set(m)):
        f0 = 250 + i * 4
        lock(p, f0, location=(rest[0], rest[1], 0.55), rotation_euler=(0, 0, 0))
        lock(p, f0 + 9, location=rest, rotation_euler=(a, a * 0.5, 0))
    c = cam((0.05, -0.45, 0.45), (0, 0, 0.06), lens=50)
    camkeys(c, [(248, (0.05, -0.45, 0.45), (0, 0, 0.06)), (298, (0.02, -0.36, 0.36), (0, 0, 0.05))])
    smooth_all2(); return sc, (248, 298)

def S4():  # 299-375 thrown away, useless
    sc = reset(); m = M(); lights(); floor(m); bw = bowl(m, (0, 0, 0.06))
    piv = bpy.data.objects.new("piv", None); bpy.context.collection.objects.link(piv); piv.location = (0.11, 0, 0.06)
    bw.parent = piv; bw.location = (-0.11, 0, 0)
    for i, (p, rest, a) in enumerate(chunk_set(m)):
        lock(p, 306 + i, location=rest, rotation_euler=(a, a * 0.5, 0))
        land = (0.22 + 0.06 * i + random.Random(i).uniform(-0.03, 0.03), random.Random(i * 7).uniform(-0.12, 0.12), 0.015)
        lock(p, 318 + i, location=((rest[0] + land[0]) / 2 + 0.05, (rest[1] + land[1]) / 2, 0.16))
        lock(p, 326 + i * 2, location=land, rotation_euler=(4 + i, 2, i))
    lock(piv, 304, rotation_euler=(0, 0, 0)); lock(piv, 318, rotation_euler=(0, R(115), 0))
    c = cam((0.15, -0.85, 0.42), (0.15, 0, 0.05), lens=45)
    camkeys(c, [(299, (0.15, -0.85, 0.42), (0.15, 0, 0.05)), (375, (0.45, -0.70, 0.30), (0.5, 0, 0.02))])
    smooth_all2(); return sc, (299, 375)

def S5a():  # 376-424 a cut in your left side
    sc = reset(); m = M(); lights(); table(m); sheet(m); badge(m); norm_on_table(m)
    knife = prim('cube', loc=(0, 0, 0), scale=(0.022, 0.08, 0.0025), m=m['bronze'], bevel=0.003, name="Knife")
    handle = prim('cylinder', loc=(0, -0.09, 0.02), scale=(0.008, 0.008, 0.05), rot=(R(80), 0, 0), m=m['stone'])
    handle.parent = knife; handle.matrix_parent_inverse = knife.matrix_world.inverted()
    knife.rotation_euler = (R(-8), 0, 0)
    x = 0.17; zt = 0.075
    lock(knife, 380, location=(x + 0.05, -0.55, zt + 0.12)); lock(knife, 389, location=(x, -0.60, zt + 0.01))
    lock(knife, 404, location=(x, -0.80, zt)); lock(knife, 416, location=(x + 0.06, -0.85, zt + 0.15))
    cut = prim('cylinder', loc=(x, -0.60, zt + 0.006), scale=(0.004, 0.004, 0.0), rot=(R(90), 0, 0), m=m['red'], name="CutLine")
    lock(cut, 389, scale=(0.004, 0.004, 0.0), location=(x, -0.60, zt + 0.006))
    lock(cut, 404, scale=(0.006, 0.006, 0.1), location=(x, -0.70, zt + 0.006))
    c = cam((0.80, -1.0, 0.5), (0.2, -0.68, 0.0), lens=45)
    camkeys(c, [(376, (0.30, -0.95, 0.60), (0.17, -0.70, 0.07)), (424, (0.27, -0.90, 0.48), (0.17, -0.72, 0.07))])
    for k in range(7):  # dashed 'cut here' guide
        prim('cube', loc=(x, -0.58 - 0.035 * k, zt + 0.004), scale=(0.002, 0.009, 0.001), m=m['ink'])
    text("CUT HERE", (x + 0.045, -0.62, zt + 0.006), 0.016, m['ink'], rot=(0, 0, R(90)))
    smooth_all2(); return sc, (376, 424)

ORG = [  # name, word frame, scale, colour
    ("Liver", 427, (0.055, 0.035, 0.022), (0.32, 0.07, 0.05)),
    ("Lungs", 440, (0.03, 0.045, 0.05), (0.88, 0.48, 0.52)),
    ("Stomach", 462, (0.05, 0.03, 0.03), (0.82, 0.50, 0.42)),
    ("Intestines", 473, (0.045, 0.045, 0.03), (0.78, 0.46, 0.44)),
]
JX = (-0.085, 0.085, -0.085, 0.085)
JY = (0.0, 0.0, 0.19, 0.19)
LIDC = [(0.06, 0.06, 0.07), (0.85, 0.65, 0.2), (0.12, 0.25, 0.6), (0.9, 0.86, 0.76)]

def jars_scene(m):
    floor(m); lids = []
    for i, x in enumerate(JX):
        lathe(JAR, m['jar'], (x, JY[i], 0))
        lm = mat("Lid%d" % i, LIDC[i], rough=0.4, metal=0.8 if i == 1 else 0)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.05, location=(x, JY[i], 0.55))
        l = bpy.context.active_object; l.scale = (1, 1, 0.75); l.data.materials.append(lm); bpy.ops.object.shade_smooth(); lids.append(l)
        for sx in (-1, 1):
            e = prim('cone', loc=(x + 0.025 * sx, JY[i], 0.59), scale=(0.012, 0.012, 0.03), m=lm, vertices=12)
            e.parent = l; e.matrix_parent_inverse = l.matrix_world.inverted()
    return lids

def organ(m, i):
    name, f, s, col = ORG[i]; om = mat(name, col, rough=0.28, sss=0.2)
    if name == "Lungs":
        a = blob((0, 0, 0), s, om, seed=i, strength=0.15, name=name)
        b = blob((0.065, 0, 0), s, om, seed=i + 5, strength=0.15, name=name + "2")
        b.parent = a; b.matrix_parent_inverse = a.matrix_world.inverted()
        return a
    if name == "Intestines":
        bpy.ops.mesh.primitive_torus_add(major_radius=0.03, minor_radius=0.011)
        o = bpy.context.active_object; o.name = name; o.data.materials.append(om); bpy.ops.object.shade_smooth()
        for k in (1, 2):
            bpy.ops.mesh.primitive_torus_add(major_radius=0.026, minor_radius=0.011, location=(0, 0, 0.018 * k), rotation=(0.2 * k, 0, 0))
            t = bpy.context.active_object; t.data.materials.append(om); bpy.ops.object.shade_smooth(); t.parent = o
        return o
    return blob((0, 0, 0), s, om, seed=i, strength=0.12, name=name)

def S5b():  # 425-518 montage: organs into jars, lids
    sc = reset(); m = M(); lights(); lids = jars_scene(m)
    for i in range(4):
        o = organ(m, i); x = JX[i]; y = JY[i]; f0 = ORG[i][1]
        lock(o, f0 - 4, location=(x, y, 0.5), rotation_euler=(0, 0, 0))
        lock(o, f0 + 5, location=(x, y, 0.22))
        lock(o, f0 + 10, location=(x, y, 0.08), rotation_euler=(0.6, 0.3, 1.2))
    for i, l in enumerate(lids):
        lock(l, 493 + i * 2, location=(JX[i], JY[i], 0.6)); lock(l, 499 + i * 2, location=(JX[i], JY[i], 0.235))
    c = cam((0, -0.5, 0.4), (0, 0, 0.15), lens=50)
    starts = [425, 440, 462, 473]; ends = [439, 461, 472, 489]; ks = []
    for i in range(4):
        x = JX[i]; side = 1 if i % 2 else -1; y = JY[i]
        for f, d in ((starts[i], 0.0), (ends[i], 1.0)):
            ks.append((f, (x + side * (0.10 - 0.035 * d), y - 0.34 + 0.07 * d, 0.34 - 0.05 * d), (x, y, 0.18 - 0.03 * d), 50))
    ks += [(490, (0, -0.66, 0.66), (0, 0.09, 0.14), 45), (518, (0, -0.50, 0.53), (0, 0.09, 0.15), 45)]
    camkeys(c, ks)
    smooth_all2()
    for fc in fcurves(c) + fcurves_data(c):
        for kp in fc.keyframe_points:
            if int(round(kp.co.x)) in ends: kp.interpolation = 'CONSTANT'
            else: kp.interpolation = 'CUBIC'; kp.easing = 'EASE_OUT'
    return sc, (425, 518)

def fcurves_data(c):
    ad = c.data.animation_data
    if not ad or not ad.action: return []
    a = ad.action
    if hasattr(a, 'fcurves'): return list(a.fcurves)
    out = []
    for layer in a.layers:
        for strip in layer.strips:
            for cb in strip.channelbags: out += list(cb.fcurves)
    return out

def heart(m):
    hm = mat("Heart", (0.36, 0.01, 0.02), rough=0.18, sss=0.15, emit=(1.0, 0.05, 0.04), emit_str=0.25)
    me = bpy.data.meshes.new("H"); bm = bmesh.new(); pts = []
    for k in range(64):
        t = 2 * math.pi * k / 64
        x = 16 * math.sin(t) ** 3; z = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        pts.append(bm.verts.new((x * 0.0042, 0, z * 0.0042)))
    f = bm.faces.new(pts)
    ex = bmesh.ops.extrude_face_region(bm, geom=[f]); vs = [g for g in ex['geom'] if isinstance(g, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=vs, vec=(0, 0.05, 0))
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new("Heart", me); bpy.context.collection.objects.link(o)
    bv = o.modifiers.new("b", 'BEVEL'); bv.width = 0.022; bv.segments = 6; bv.limit_method = 'NONE'
    ss = o.modifiers.new("s", 'SUBSURF'); ss.levels = 2; ss.render_levels = 2
    o.data.materials.append(hm)
    for p in o.data.polygons: p.use_smooth = True
    return o

def heart_old(m):
    hm = mat("Heart", (0.42, 0.02, 0.03), rough=0.22, sss=0.2, emit=(1.0, 0.08, 0.06), emit_str=0.35)
    mb = bpy.data.metaballs.new("H"); o = bpy.data.objects.new("Heart", mb); bpy.context.collection.objects.link(o)
    mb.resolution = 0.004; mb.render_resolution = 0.003
    mb.threshold = 0.6
    for x in (-0.026, 0.026):
        e = mb.elements.new(); e.co = (x, 0, 0.018); e.radius = 0.034
    for z, r, sx in ((-0.012, 0.034, 1.4), (-0.040, 0.026, 1.0), (-0.062, 0.016, 1.0), (-0.078, 0.008, 1.0)):
        e = mb.elements.new(); e.type = 'ELLIPSOID'; e.co = (0, 0, z); e.radius = r; e.size_x = sx; e.size_y = 0.55; e.size_z = 0.8
    mb.materials.append(hm); return o

def S6():  # 519-581 heart stays, thinking
    sc = reset(); m = M(); lights(); table(m); sheet(m); badge(m); norm_on_table(m)
    hr = heart(m); hr.location = (0, -0.445, 0.22)
    light('POINT', (0, -0.42, 0.3), 8, color=(1, 0.3, 0.25), name="HeartGlow")
    for f in range(519, 582, 12):
        scalek(hr, f, (1, 1, 1)); scalek(hr, f + 3, (1.12, 1.12, 1.12)); scalek(hr, f + 6, (1, 1, 1))
    lock(hr, 519, rotation_euler=(0, 0, R(-20))); lock(hr, 581, rotation_euler=(0, 0, R(25)))
    for k, (dx, dz, r) in enumerate(((0.05, 0.08, 0.008), (0.075, 0.11, 0.012), (0.11, 0.15, 0.03))):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(dx, -0.42, 0.22 + dz)); b = bpy.context.active_object
        b.data.materials.append(m['card']); bpy.ops.object.shade_smooth()
        scalek(b, 572 + k * 2, (0, 0, 0)); scalek(b, 575 + k * 2, (1, 1, 1))
    q = text("?", (0.11, -0.44, 0.37), 0.04, m['ink'], rot=(R(70), 0, 0))
    scalek(q, 578, (0, 0, 0)); scalek(q, 581, (1, 1, 1))
    c = cam((0.42, -0.85, 0.42), (0, -0.42, 0.22), lens=55)
    camkeys(c, [(519, (0.42, -0.85, 0.42), (0, -0.42, 0.22)), (581, (-0.05, -0.80, 0.40), (0.02, -0.42, 0.25))])
    smooth_all2(); return sc, (519, 581)

def S7():  # 582-707 buried in natron, forty days
    sc = reset(); m = M(); lights(); table(m); sheet(m); norm_on_table(m)
    mound = prim('uv_sphere', loc=(0, -1.0, -0.14), scale=(0.34, 1.05, 0.0), m=m['salt'], name="Mound", segments=64, ring_count=32)
    d = mound.modifiers.new("d", 'DISPLACE'); t = bpy.data.textures.new("mt", 'CLOUDS'); t.noise_scale = 0.08; d.texture = t; d.strength = 0.03
    scalek(mound, 600, (0.34, 0.86, 0.001)); scalek(mound, 690, (0.36, 0.88, 0.30))
    grains = mat("G", (0.97, 0.97, 0.95), rough=0.8)
    rnd = random.Random(4)
    for i in range(60):
        x = rnd.uniform(-0.3, 0.3); y = rnd.uniform(-1.8, -0.1); f0 = rnd.randint(590, 690)
        g = prim('ico_sphere', loc=(x, y, 0.9), scale=(0.008,) * 3, m=grains)
        g.keyframe_insert('location', frame=f0); g.location.z = 0.05; g.keyframe_insert('location', frame=f0 + 10)
        scalek(g, f0 + 10, (0.008,) * 3); scalek(g, f0 + 11, (0, 0, 0))
    c = cam((0.05, -0.75, 1.45), (0, -0.62, 0), lens=35)
    camkeys(c, [(582, (0.38, -1.45, 0.62), (0, -0.35, 0.0)), (707, (0.30, -1.10, 0.48), (0, -0.20, 0.03))])
    smooth_all2(); return sc, (582, 707)

def mummy(m):
    table(m)
    wrap = prim('cube', loc=(0, -0.98, -0.05), scale=(0.21, 0.9, 0.09), bevel=0.08, subsurf=2, name="Body")
    norm_on_table(m, wrapped=True); wrap.data.materials.append(wrap_mat())

def S8():  # 708-776 seventy days later, done (mummy, badge still on)
    sc = reset(); m = M(); lights(); mummy(m); badge(m, y=-0.40, z=0.05)
    c = cam((0.22, -0.32, 0.30), (0, -0.15, 0.05), lens=50)
    camkeys(c, [(708, (0.22, -0.32, 0.30), (0, -0.15, 0.05), 50), (776, (0.75, -1.35, 0.95), (0, -0.6, 0.0), 40)])
    smooth_all2(); return sc, (708, 776)

def review_card(m, loc):
    card = prim('cube', loc=loc, scale=(0.16, 0.002, 0.10), m=m['card'], bevel=0.01, name="Review")
    objs = []
    for i in range(5):
        s = star(m['gold'] if i == 0 else m['grey'], (loc[0] - 0.1 + 0.05 * i, loc[1] - 0.004, loc[2] + 0.04), r=0.019)
        s.rotation_euler = (R(90), 0, 0); objs.append(s)
    objs.append(text("Would not die here again.", (loc[0], loc[1] - 0.004, loc[2] - 0.012), 0.017, m['ink'], rot=(R(90), 0, 0)))
    objs.append(text("- Norm, Accounts", (loc[0] + 0.04, loc[1] - 0.004, loc[2] - 0.05), 0.012, m['ink'], rot=(R(90), 0, 0)))
    bpy.context.view_layer.update()
    for o in objs:
        o.parent = card; o.matrix_parent_inverse = card.matrix_world.inverted()
    return card

def S9():  # 777-847 one-star review
    sc = reset(); m = M(); lights(); mummy(m); badge(m, y=-0.40, z=0.05)
    card = review_card(m, (0, -0.5, 0.42))
    pv = bpy.data.objects.new("cardpivot", None); bpy.context.collection.objects.link(pv); pv.location = (0, -0.5, 0.42)
    bpy.context.view_layer.update(); card.parent = pv; card.matrix_parent_inverse = pv.matrix_world.inverted()
    scalek(pv, 795, (0, 0, 0)); scalek(pv, 801, (1.1, 1.1, 1.1)); scalek(pv, 804, (1, 1, 1))
    c = cam((0.05, -1.6, 0.62), (0, -0.5, 0.28), lens=40)
    camkeys(c, [(777, (0.05, -1.6, 0.62), (0, -0.5, 0.28)), (847, (0.02, -1.25, 0.55), (0, -0.5, 0.36))])
    smooth_all2(); return sc, (777, 847)

def S10():  # 848-923 Egypt still hasn't replied
    sc = reset(); m = M(); lights(); mummy(m)
    review_card(m, (0, -0.5, 0.42))
    text("Response from owner:", (-0.15, -0.504, 0.30), 0.014, m['ink'], rot=(R(90), 0, 0), align='LEFT')
    prim('cube', loc=(0, -0.5, 0.30), scale=(0.16, 0.002, 0.03), m=m['card'], bevel=0.008)
    for i in range(3):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.004, location=(0.07 + 0.014 * i, -0.505, 0.30)); d = bpy.context.active_object
        d.data.materials.append(m['grey']); bpy.ops.object.shade_smooth()
        for f in range(848, 924, 18):
            scalek(d, f + i * 3, (1, 1, 1)); scalek(d, f + i * 3 + 4, (1.6, 1.6, 1.6)); scalek(d, f + i * 3 + 8, (1, 1, 1))
    c = cam((0, -0.95, 0.37), (0, -0.5, 0.35), lens=50)
    camkeys(c, [(848, (0.02, -1.42, 0.52), (0, -0.5, 0.34)), (923, (0, -1.22, 0.47), (0, -0.5, 0.34))])
    smooth_all2(); return sc, (848, 923)

def all_fcurves():
    out = []
    for o in bpy.data.objects:
        out += fcurves(o)
        if o.type == 'CAMERA': out += fcurves_data(o)
    return out

def finish(sc, name):
    """v2 camera grammar + retime: cuts land mid-move (ease-out), handheld micro-sway, new voice timing."""
    c = sc.camera
    if name != "S5b":
        for fc in fcurves(c) + fcurves_data(c):
            for kp in fc.keyframe_points: kp.interpolation = 'CUBIC'; kp.easing = 'EASE_OUT'
        fo = bpy.data.objects.get("Focus")
        if fo:
            for fc in fcurves(fo):
                for kp in fc.keyframe_points: kp.interpolation = 'CUBIC'; kp.easing = 'EASE_OUT'
    for fc in all_fcurves():
        for kp in fc.keyframe_points:
            kp.co.x = timemap.frame(kp.co.x)
            kp.handle_left.x = timemap.frame(kp.handle_left.x); kp.handle_right.x = timemap.frame(kp.handle_right.x)
    if not c.animation_data: c.keyframe_insert('rotation_euler', frame=0)
    for fc in fcurves(c):
        if fc.data_path == 'rotation_euler':
            nm = fc.modifiers.new('NOISE'); nm.scale = 38; nm.strength = 0.007; nm.phase = 7.3 * fc.array_index + len(name)
        if fc.data_path == 'location':
            nm = fc.modifiers.new('NOISE'); nm.scale = 55; nm.strength = 0.0025; nm.phase = 3.1 * fc.array_index + len(name)

SHOTS = dict(S1=S1, S2=S2, S3a=S3a, S3b=S3b, S4=S4, S5a=S5a, S5b=S5b, S6=S6, S7=S7, S8=S8, S9=S9, S10=S10)

if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]  # blender.exe -b -P scenes.py -- ...
    names = list(SHOTS) if argv[0] == "all" else argv[0].split(",")
    mode = argv[1] if len(argv) > 1 else "render"
    for n in names:
        random.seed(1)
        sc, (f0, f1) = SHOTS[n]()
        sc.render.fps = 24
        finish(sc, n)
        f0, f1 = int(round(timemap.frame(f0))), int(round(timemap.frame(f1 + 1))) - 1
        if mode == "still":
            sc.render.resolution_percentage = 50; sc.cycles.samples = 12
            for f in (f0 + 2, f0 + (f1 - f0) // 2, f1 - 2):
                still(os.path.join(HERE, "..", "stills", "%s_%04d.png" % (n, f)), f)
        else:
            if len(argv) > 2: sc.cycles.samples = int(argv[2])
            render(os.path.join(OUT, "f_####"), f0, f1)
