import bpy, math, mathutils, os
HERE=os.path.dirname(os.path.abspath(__file__))
A=lambda f: os.path.join(HERE,"..","assets",f)

def use_gpu():
    """TMJ (RTX 3060): OptiX, else CUDA; falls back to CPU (cloud container). Set after read_factory_settings."""
    if os.environ.get("NF_CPU"): return False
    try:
        cp=bpy.context.preferences.addons['cycles'].preferences
    except KeyError:
        return False
    for t in ('OPTIX','CUDA'):
        try:
            cp.compute_device_type=t; cp.get_devices()
        except TypeError:
            continue
        gpus=[d for d in cp.devices if d.type==t]
        if gpus:
            for d in cp.devices: d.use=(d.type==t)
            return True
    return False

def reset(fps=30):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    sc.render.engine='CYCLES'
    sc.cycles.device='GPU' if use_gpu() else 'CPU'
    sc.cycles.samples=24
    sc.cycles.use_denoising=True
    sc.cycles.max_bounces=4
    sc.render.use_persistent_data=True
    sc.cycles.use_adaptive_sampling=True
    sc.render.resolution_x=720; sc.render.resolution_y=1280
    sc.render.fps=fps
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Punchy'
    sc.render.use_motion_blur=True; sc.render.motion_blur_shutter=0.5
    world(sc)
    return sc

BG_TOP=(0.010,0.060,0.075); BG_MID=(0.060,0.330,0.360); BG_BOT=(0.004,0.030,0.040)

def world(sc, strength=1.0):
    """v2: deep teal studio void (complementary to warm skin/organs): dark top, bright glow behind
    the subject (~55% height), dark floor end, radial vignette. Camera rays only; cool fill otherwise."""
    w=bpy.data.worlds.new("W"); sc.world=w; w.use_nodes=True
    nt=w.node_tree; n=nt.nodes; l=nt.links; n.clear()
    out=n.new('ShaderNodeOutputWorld'); bg=n.new('ShaderNodeBackground')
    tc=n.new('ShaderNodeTexCoord'); sep=n.new('ShaderNodeSeparateXYZ'); ramp=n.new('ShaderNodeValToRGB')
    l.new(tc.outputs['Window'], sep.inputs[0]); l.new(sep.outputs['Y'], ramp.inputs[0])
    cr=ramp.color_ramp; cr.interpolation='EASE'
    cr.elements[0].position=0.0; cr.elements[0].color=(*BG_BOT,1)
    cr.elements[1].position=1.0; cr.elements[1].color=(*BG_TOP,1)
    e=cr.elements.new(0.55); e.color=(*BG_MID,1)
    # radial vignette: distance of window coord from (0.5,0.55)
    vx=n.new('ShaderNodeMath'); vx.operation='SUBTRACT'; vx.inputs[1].default_value=0.5
    vy=n.new('ShaderNodeMath'); vy.operation='SUBTRACT'; vy.inputs[1].default_value=0.55
    l.new(sep.outputs['X'], vx.inputs[0]); l.new(sep.outputs['Y'], vy.inputs[0])
    cmb=n.new('ShaderNodeCombineXYZ'); l.new(vx.outputs[0], cmb.inputs[0]); l.new(vy.outputs[0], cmb.inputs[1])
    ln=n.new('ShaderNodeVectorMath'); ln.operation='LENGTH'; l.new(cmb.outputs[0], ln.inputs[0])
    vr=n.new('ShaderNodeMapRange'); vr.inputs[1].default_value=0.25; vr.inputs[2].default_value=0.75
    vr.inputs[3].default_value=1.0; vr.inputs[4].default_value=0.35; l.new(ln.outputs['Value'], vr.inputs[0])
    vm=n.new('ShaderNodeMixRGB'); vm.blend_type='MULTIPLY'; vm.inputs[0].default_value=1.0
    l.new(ramp.outputs[0], vm.inputs[1]); l.new(vr.outputs[0], vm.inputs[2])
    lp=n.new('ShaderNodeLightPath'); mix=n.new('ShaderNodeMixRGB')
    l.new(lp.outputs['Is Camera Ray'], mix.inputs[0])
    mix.inputs[1].default_value=(0.10,0.17,0.19,1)   # cool teal ambient for lighting/reflections
    l.new(vm.outputs[0], mix.inputs[2])
    l.new(mix.outputs[0], bg.inputs[0]); bg.inputs[1].default_value=strength
    l.new(bg.outputs[0], out.inputs[0])

def mat(name, color, rough=0.5, metal=0.0, sss=0.0, emit=None, emit_str=0, alpha=1.0, trans=0.0, bump=0.0, bumpscale=40):
    m=bpy.data.materials.new(name); m.use_nodes=True
    nt=m.node_tree; p=nt.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal
    if sss: p.inputs['Subsurface Weight'].default_value=sss; p.inputs['Subsurface Radius'].default_value=(1,0.3,0.2)
    if emit: p.inputs['Emission Color'].default_value=(*emit,1); p.inputs['Emission Strength'].default_value=emit_str
    if trans: p.inputs['Transmission Weight'].default_value=trans
    if alpha<1: p.inputs['Alpha'].default_value=alpha
    if bump:
        nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=bumpscale; nz.inputs['Detail'].default_value=8
        b=nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=bump
        nt.links.new(nz.outputs['Fac'], b.inputs['Height']); nt.links.new(b.outputs['Normal'], p.inputs['Normal'])
    return m

def head(loc=(0,0,0), rot=(0,0,0), height=0.24, name="Head"):
    bpy.ops.import_scene.gltf(filepath=A("LeePerrySmith.glb"))
    o=[x for x in bpy.context.selected_objects if x.type=='MESH'][0]; o.name=name
    for x in list(bpy.context.scene.objects):
        if x.type=='EMPTY': bpy.data.objects.remove(x)
    s=height/7.945; o.scale=(s,s,s); o.location=loc; o.rotation_mode='XYZ'; o.rotation_euler=rot
    m=bpy.data.materials.new("Skin"); m.use_nodes=True; nt=m.node_tree; p=nt.nodes['Principled BSDF']
    tx=nt.nodes.new('ShaderNodeTexImage'); tx.image=bpy.data.images.load(A("Map-COL.jpg"))
    nx=nt.nodes.new('ShaderNodeTexImage'); nx.image=bpy.data.images.load(A("Infinite-Level_02_Tangent_SmoothUV.jpg")); nx.image.colorspace_settings.name='Non-Color'
    nm=nt.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value=0.8
    uv=nt.nodes.new('ShaderNodeUVMap'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,-1,1); mp.inputs['Location'].default_value=(0,1,0)
    nt.links.new(uv.outputs[0], mp.inputs[0]); nt.links.new(mp.outputs[0], tx.inputs[0]); nt.links.new(mp.outputs[0], nx.inputs[0])
    nt.links.new(tx.outputs[0], p.inputs['Base Color']); nt.links.new(nx.outputs[0], nm.inputs['Color']); nt.links.new(nm.outputs[0], p.inputs['Normal'])
    p.inputs['Roughness'].default_value=0.5; p.inputs['Subsurface Weight'].default_value=0.15
    p.inputs['Subsurface Radius'].default_value=(1.0,0.35,0.2); p.inputs['Subsurface Scale'].default_value=0.01
    o.data.materials.clear(); o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    return o

def cam(loc, look, lens=50, name="Cam"):
    c=bpy.data.cameras.new(name); c.lens=lens; c.sensor_width=36; c.sensor_fit='VERTICAL' if False else 'AUTO'
    o=bpy.data.objects.new(name,c); bpy.context.collection.objects.link(o)
    o.location=loc; aim(o,look); bpy.context.scene.camera=o; return o

def aim(o, look):
    d=mathutils.Vector(look)-o.location
    o.rotation_euler=d.to_track_quat('-Z','Y').to_euler()

def light(kind, loc, energy, size=1.0, color=(1,0.95,0.88), look=(0,0,0), name="L"):
    d=bpy.data.lights.new(name,kind); d.energy=energy; d.color=color
    if kind=='AREA': d.size=size
    if kind=='SUN': d.angle=math.radians(size)
    o=bpy.data.objects.new(name,d); bpy.context.collection.objects.link(o); o.location=loc; aim(o,look); return o

def prim(kind, loc=(0,0,0), scale=(1,1,1), rot=(0,0,0), m=None, name=None, bevel=0, subsurf=0, **kw):
    getattr(bpy.ops.mesh, "primitive_%s_add"%kind)(location=loc, rotation=rot, **kw)
    o=bpy.context.active_object; o.scale=scale
    if name: o.name=name
    if bevel: md=o.modifiers.new("b",'BEVEL'); md.width=bevel; md.segments=4
    if subsurf: md=o.modifiers.new("s",'SUBSURF'); md.levels=subsurf; md.render_levels=subsurf
    if m: o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    return o

def key(o, f, **props):
    for k,v in props.items():
        setattr(o,k,v); o.keyframe_insert(k, frame=f)

def smooth_all():
    for a in bpy.data.actions:
        for fc in getattr(a,'fcurves',[]):
            for kp in fc.keyframe_points: kp.interpolation='BEZIER'; kp.easing='EASE_IN_OUT'

def render(path, f0, f1):
    sc=bpy.context.scene; sc.frame_start=f0; sc.frame_end=f1
    sc.render.filepath=path; sc.render.image_settings.file_format='PNG'
    bpy.ops.render.render(animation=True)

def still(path, f):
    sc=bpy.context.scene; sc.frame_set(f); sc.render.filepath=path
    bpy.ops.render.render(write_still=True)
