import bpy, math, mathutils, os
HERE=os.path.dirname(os.path.abspath(__file__))
A=lambda f: os.path.join(HERE,"..","assets",f)

def reset(fps=30):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    sc.render.engine='CYCLES'
    sc.cycles.device='CPU'
    sc.cycles.samples=24
    sc.cycles.use_denoising=True
    sc.cycles.max_bounces=4
    sc.render.use_persistent_data=True
    sc.cycles.use_adaptive_sampling=True
    sc.render.resolution_x=720; sc.render.resolution_y=1280
    sc.render.fps=fps
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Punchy'
    world(sc)
    return sc

def world(sc, top=(1.0,0.72,0.38), bot=(0.78,0.38,0.11), strength=1.0):
    w=bpy.data.worlds.new("W"); sc.world=w; w.use_nodes=True
    nt=w.node_tree; n=nt.nodes; l=nt.links; n.clear()
    out=n.new('ShaderNodeOutputWorld'); bg=n.new('ShaderNodeBackground')
    tc=n.new('ShaderNodeTexCoord'); sep=n.new('ShaderNodeSeparateXYZ'); ramp=n.new('ShaderNodeValToRGB')
    mp=n.new('ShaderNodeMapRange'); mp.inputs[1].default_value=-0.6; mp.inputs[2].default_value=0.8
    l.new(tc.outputs['Generated'] if False else tc.outputs['Window'], sep.inputs[0])
    l.new(sep.outputs['Y'], ramp.inputs[0])
    ramp.color_ramp.elements[0].color=(*bot,1); ramp.color_ramp.elements[1].color=(*top,1)
    # camera-ray: use lightpath to show gradient only to camera, neutral warm light otherwise
    lp=n.new('ShaderNodeLightPath'); mix=n.new('ShaderNodeMixRGB')
    mix.inputs[2].default_value=(0.85,0.75,0.62,1)
    l.new(lp.outputs['Is Camera Ray'], mix.inputs[0])
    l.new(ramp.outputs[0], mix.inputs[2]); mix.inputs[1].default_value=(0.20,0.17,0.14,1)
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
