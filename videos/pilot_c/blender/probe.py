import bpy, time
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath="../assets/LeePerrySmith.glb")
for o in bpy.context.scene.objects:
    print(o.name, o.type, tuple(round(v,3) for v in o.dimensions), tuple(round(v,3) for v in o.location), tuple(round(v,3) for v in o.rotation_euler))
    if o.type=='MESH':
        me=o.data; print(" verts",len(me.vertices),"uv",len(me.uv_layers),"mats",[m.name for m in me.materials])
        import mathutils
        bb=[o.matrix_world@mathutils.Vector(c) for c in o.bound_box]
        print(" min",[round(min(v[i] for v in bb),3) for i in range(3)],"max",[round(max(v[i] for v in bb),3) for i in range(3)])
print([e for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items.keys()])
