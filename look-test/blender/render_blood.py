"""Blender-Version des 5-s-Looks. Nutzung:
python render_blood.py --engine CYCLES|EEVEE --out <ordner> [--frames 1-150] [--scale 100] [--samples 32] [--device CPU|OPTIX|CUDA|HIP|METAL]
Liest ../shared/scene.json (three.js-Koordinaten, wird hier nach Z-oben umgerechnet).
"""
import argparse, json, math, os, sys
import bpy
from mathutils import Vector, Quaternion

ap = argparse.ArgumentParser()
ap.add_argument('--engine', default='CYCLES')
ap.add_argument('--out', required=True)
ap.add_argument('--frames', default='1-150')
ap.add_argument('--scale', type=int, default=100)
ap.add_argument('--samples', type=int, default=32)
ap.add_argument('--device', default='CPU')
ap.add_argument('--step', type=int, default=1)
args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])

HERE = os.path.dirname(os.path.abspath(__file__))
S = json.load(open(os.path.join(HERE, '..', 'shared', 'scene.json')))
FPS, FRAMES = S['fps'], S['frames']


def b(v):  # three.js (x, y, z) -> Blender (x, -z, y)
    return Vector((v[0], -v[2], v[1]))


def hexcol(h, a=1.0):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*c, a)


bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = FPS
sc.render.resolution_x, sc.render.resolution_y = S['width'], S['height']
sc.render.resolution_percentage = args.scale
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'

if args.engine == 'CYCLES':
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'GPU' if args.device != 'CPU' else 'CPU'
    if args.device != 'CPU':
        prefs = bpy.context.preferences.addons['cycles'].preferences
        prefs.compute_device_type = args.device
        prefs.get_devices()
        for d in prefs.devices:
            d.use = True
    sc.cycles.samples = args.samples
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 4
else:
    sc.render.engine = 'BLENDER_EEVEE'
    sc.eevee.taa_render_samples = args.samples
sc.render.use_motion_blur = True
sc.render.motion_blur_shutter = 0.5

world = bpy.data.worlds.new('W')
sc.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = hexcol(S['colors']['fog'])
world.node_tree.nodes['Background'].inputs[1].default_value = 0.3


def fog_material(name, build, density=0.085):
    """Shader + distanzbasierter Nebel (wie three.js FogExp2), läuft in Cycles und Eevee."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    shader = build(nt)
    cam = nt.nodes.new('ShaderNodeCameraData')
    def math_node(op, b_=None):
        n = nt.nodes.new('ShaderNodeMath'); n.operation = op
        if b_ is not None: n.inputs[1].default_value = b_
        return n
    mul, sq, neg, ex = math_node('MULTIPLY', density), math_node('POWER', 2.0), math_node('MULTIPLY', -1.0), math_node('EXPONENT')
    inv = math_node('SUBTRACT'); inv.inputs[0].default_value = 1.0
    nt.links.new(cam.outputs['View Distance'], mul.inputs[0])
    nt.links.new(mul.outputs[0], sq.inputs[0])
    nt.links.new(sq.outputs[0], neg.inputs[0])
    nt.links.new(neg.outputs[0], ex.inputs[0])
    nt.links.new(ex.outputs[0], inv.inputs[1])
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs[0].default_value = hexcol(S['colors']['fog'])
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(inv.outputs[0], mix.inputs[0])
    nt.links.new(shader.outputs[0], mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs[0])
    return m


def principled(color, rough, coat, sss, bump_scale=None, bump_strength=0.0):
    def build(nt):
        p = nt.nodes.new('ShaderNodeBsdfPrincipled')
        p.inputs['Base Color'].default_value = hexcol(color)
        p.inputs['Roughness'].default_value = rough
        p.inputs['Coat Weight'].default_value = coat
        p.inputs['Coat Roughness'].default_value = 0.08
        p.inputs['Subsurface Weight'].default_value = sss
        p.inputs['Subsurface Radius'].default_value = (1.0, 0.15, 0.08)
        p.inputs['Subsurface Scale'].default_value = 0.15
        p.inputs['Sheen Weight'].default_value = 0.3
        p.inputs['Sheen Tint'].default_value = hexcol('#ff8080')
        if bump_scale:
            n = nt.nodes.new('ShaderNodeTexNoise')
            n.inputs['Scale'].default_value = bump_scale
            n.inputs['Detail'].default_value = 6
            bp = nt.nodes.new('ShaderNodeBump')
            bp.inputs['Strength'].default_value = bump_strength
            nt.links.new(n.outputs['Fac'], bp.inputs['Height'])
            nt.links.new(bp.outputs['Normal'], p.inputs['Normal'])
            nt.links.new(bp.outputs['Normal'], p.inputs['Coat Normal'])
        return p
    return build


# ---- Blutgefäß (Innenwand) ----
T = S['tube']
length = T['zStart'] - T['zEnd']
bpy.ops.mesh.primitive_cylinder_add(vertices=128, radius=T['radius'], depth=length, end_fill_type='NOTHING',
                                    location=b((0, 0, (T['zStart'] + T['zEnd']) / 2)), rotation=(math.pi / 2, 0, 0))
tube = bpy.context.object
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.subdivide(number_cuts=60)
bpy.ops.mesh.flip_normals()
bpy.ops.object.mode_set(mode='OBJECT')
tex = bpy.data.textures.new('wobble', 'CLOUDS'); tex.noise_scale = 1.2
disp = tube.modifiers.new('disp', 'DISPLACE'); disp.texture = tex; disp.strength = 0.22; disp.mid_level = 0.5
bpy.ops.object.shade_smooth()
tube.data.materials.append(fog_material('Wall', principled(S['colors']['wall'], 0.3, 0.8, 0.4, 6.0, 0.35)))

# ---- Rote Blutkörperchen (bikonkav, Evans-Fung) ----
R = S['rbc']
def rbc_mesh(seg=64, steps=40):
    prof = []
    for i in range(steps + 1):
        rho = math.sin(i / steps * math.pi / 2)
        h = 0.5 * math.sqrt(max(0.0, 1 - rho * rho)) * (R['c0'] + R['c2'] * rho ** 2 + R['c4'] * rho ** 4)
        prof.append((rho, max(h, 0.004)))
    ring = prof + [(r, -h) for r, h in reversed(prof[:-1])]
    verts, faces, n = [], [], len(ring)
    for s in range(seg):
        a = s / seg * 2 * math.pi
        verts += [(r * math.cos(a), r * math.sin(a), z) for r, z in ring]
    for s in range(seg):
        s2 = (s + 1) % seg
        for i in range(n - 1):
            faces.append((s * n + i, s2 * n + i, s2 * n + i + 1, s * n + i + 1))
    me = bpy.data.meshes.new('rbc')
    me.from_pydata(verts, [], faces)
    me.validate()
    me.shade_smooth()
    return me

mesh = rbc_mesh()
mesh.materials.append(fog_material('Cell', principled(S['colors']['cell'], 0.32, 0.6, 0.5, 30.0, 0.05)))

for idx, c in enumerate(S['cells']):
    ob = bpy.data.objects.new(f'cell{idx}', mesh)
    sc.collection.objects.link(ob)
    ob.scale = (c['scale'],) * 3
    ob.rotation_mode = 'QUATERNION'
    p0, n0, ax = Vector(c['pos']), Vector(c['normal']).normalized(), Vector(c['axis']).normalized()
    for f in range(1, FRAMES + 1):
        t = (f - 1) / FPS
        ob.location = b(p0 + Vector((0, 0, c['speed'] * t)))
        n = Quaternion(ax, c['spin'] * t) @ n0
        ob.rotation_quaternion = b(n).normalized().to_track_quat('Z', 'Y')
        ob.keyframe_insert('location', frame=f)
        ob.keyframe_insert('rotation_quaternion', frame=f)

# ---- Kamera + Licht (gleiche Kurven wie three.js) ----
C = S['camera']
cam_data = bpy.data.cameras.new('Cam')
cam_data.sensor_fit = 'VERTICAL'
cam_data.angle_y = math.radians(C['fovY'])
cam_data.clip_start = 0.05
cam_data.dof.use_dof = True
cam_data.dof.aperture_fstop = 0.9
cam = bpy.data.objects.new('Cam', cam_data)
sc.collection.objects.link(cam)
sc.camera = cam

key = bpy.data.lights.new('Key', 'POINT'); key.energy = 320; key.color = hexcol(S['colors']['key'])[:3]
key.shadow_soft_size = 0.4
key_ob = bpy.data.objects.new('Key', key); sc.collection.objects.link(key_ob)
back = bpy.data.lights.new('Back', 'POINT'); back.energy = 2200; back.color = hexcol(S['colors']['back'])[:3]
back.shadow_soft_size = 1.5
back_ob = bpy.data.objects.new('Back', back); sc.collection.objects.link(back_ob)
back_ob.location = b((0, 0, -26))

smooth = lambda x: x * x * (3 - 2 * x)
h = S['cells'][0]
for f in range(1, FRAMES + 1):
    t = (f - 1) / FPS
    z = C['z0'] + (C['z1'] - C['z0']) * smooth(t / (FRAMES / FPS))
    x, y = C['swayX'] * math.sin(t * 1.2), 0.08 * math.sin(t * 0.9)
    cam.location = b((x, y, z))
    cam.rotation_euler = (math.pi / 2, 0, -C['roll'] * math.sin(t * 0.8))
    cam_data.dof.focus_distance = max(0.2, z - (h['pos'][2] + h['speed'] * t))
    key_ob.location = b((x + 0.6, y + 0.9, z - 0.3))
    cam.keyframe_insert('location', frame=f)
    cam.keyframe_insert('rotation_euler', frame=f)
    key_ob.keyframe_insert('location', frame=f)
    cam_data.dof.keyframe_insert('focus_distance', frame=f)

os.makedirs(args.out, exist_ok=True)
sc.render.filepath = os.path.join(args.out, 'f_')
sc.render.image_settings.file_format = 'PNG'
fs, fe = (int(v) for v in args.frames.split('-'))
sc.frame_start, sc.frame_end = fs, fe
sc.frame_step = args.step
bpy.ops.render.render(animation=True)
print('DONE', args.engine)
