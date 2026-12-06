"""Baut ein einfaches Haus in Blender und rendert es.

Aufruf:  blender -b -P haus.py   oder   python haus.py (mit pip-Paket bpy)
"""
import math
import os
import bpy
import bmesh

OUT = os.path.dirname(os.path.abspath(__file__))

# Szene leeren
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def mat(name, color, rough=0.6, metal=0.0, alpha=1.0, transmission=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Transmission Weight"].default_value = transmission
    bsdf.inputs["Alpha"].default_value = alpha
    return m


M = {
    "wand": mat("Wand", (0.92, 0.85, 0.70)),
    "dach": mat("Dach", (0.55, 0.12, 0.08), rough=0.5),
    "tuer": mat("Tuer", (0.30, 0.17, 0.08)),
    "rahmen": mat("Rahmen", (0.95, 0.95, 0.95), rough=0.4),
    "glas": mat("Glas", (0.6, 0.8, 0.95), rough=0.05, transmission=0.9),
    "kamin": mat("Kamin", (0.45, 0.20, 0.15), rough=0.9),
    "sockel": mat("Sockel", (0.4, 0.4, 0.42), rough=0.9),
    "gras": mat("Gras", (0.15, 0.45, 0.12), rough=1.0),
    "weg": mat("Weg", (0.6, 0.55, 0.5), rough=0.9),
    "stamm": mat("Stamm", (0.25, 0.15, 0.07), rough=1.0),
    "laub": mat("Laub", (0.10, 0.38, 0.10), rough=0.9),
    "klinke": mat("Klinke", (0.8, 0.7, 0.3), rough=0.2, metal=1.0),
}


def box(name, size, loc, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(material)
    return o


# Maße des Hauses
B, T, H = 8.0, 6.0, 3.0      # Breite (x), Tiefe (y), Wandhöhe
FIRST = 2.2                  # Höhe des Dachfirsts über Wandkante
UEB = 0.4                    # Dachüberstand

# Boden + Weg
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0))
bpy.context.object.name = "Wiese"
bpy.context.object.data.materials.append(M["gras"])
box("Weg", (1.4, 6, 0.04), (0, -T / 2 - 3, 0.02), M["weg"])

# Sockel und Wände
box("Sockel", (B + 0.2, T + 0.2, 0.3), (0, 0, 0.15), M["sockel"])
box("Waende", (B, T, H), (0, 0, 0.3 + H / 2), M["wand"])

# Giebel (Dreiecksprismen an den Seiten -> Haus als ein Körper)
top = 0.3 + H
mesh = bpy.data.meshes.new("Giebel")
bm = bmesh.new()
verts = [bm.verts.new(v) for v in [
    (-B / 2, -T / 2, top), (-B / 2, T / 2, top), (-B / 2, 0, top + FIRST),
    (B / 2, -T / 2, top), (B / 2, T / 2, top), (B / 2, 0, top + FIRST),
]]
bm.faces.new([verts[0], verts[1], verts[2]])
bm.faces.new([verts[5], verts[4], verts[3]])
bm.faces.new([verts[0], verts[3], verts[4], verts[1]])
bm.faces.new([verts[0], verts[2], verts[5], verts[3]])
bm.faces.new([verts[1], verts[4], verts[5], verts[2]])
bm.to_mesh(mesh)
bm.free()
giebel = bpy.data.objects.new("Giebel", mesh)
scene.collection.objects.link(giebel)
mesh.materials.append(M["wand"])

# Satteldach: zwei geneigte Platten
winkel = math.atan2(FIRST, T / 2)
laenge = math.hypot(FIRST, T / 2) + UEB
d = 0.15
for seite in (-1, 1):
    mitte_y = seite * (laenge / 2) * math.cos(winkel) - seite * 0.0
    mitte_z = top + FIRST - (laenge / 2) * math.sin(winkel)
    # leicht nach außen/oben versetzen, damit das Dach auf den Giebeln liegt
    nx, nz = seite * math.sin(winkel), math.cos(winkel)
    box(f"Dach_{'S' if seite < 0 else 'N'}", (B + 2 * UEB, laenge, d),
        (0, mitte_y + nx * d / 2, mitte_z + nz * d / 2), M["dach"],
        rot=(-seite * winkel, 0, 0))
box("First", (B + 2 * UEB, 0.25, 0.25), (0, 0, top + FIRST + 0.12), M["dach"],
    rot=(math.radians(45), 0, 0))

# Kamin
box("Kamin", (0.7, 0.7, 2.2), (2.2, 1.2, top + FIRST - 0.2), M["kamin"])
box("Kaminkopf", (0.85, 0.85, 0.15), (2.2, 1.2, top + FIRST + 0.95), M["sockel"])

# Tür (Vorderseite = -y)
front = -T / 2
box("Tuerrahmen", (1.3, 0.12, 2.3), (0, front - 0.03, 0.3 + 1.15), M["rahmen"])
box("Tuer", (1.1, 0.14, 2.15), (0, front - 0.04, 0.3 + 1.075), M["tuer"])
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.06, location=(0.4, front - 0.14, 1.4))
bpy.context.object.data.materials.append(M["klinke"])
box("Vordach", (1.8, 0.9, 0.1), (0, front - 0.45, 0.3 + 2.55), M["dach"],
    rot=(math.radians(-10), 0, 0))
box("Stufe", (1.8, 0.6, 0.15), (0, front - 0.35, 0.075), M["sockel"])


def fenster(name, x, y, z, w, h, ausrichtung):
    """ausrichtung: 'y' = Wand vorne/hinten, 'x' = Wand links/rechts"""
    if ausrichtung == "y":
        box(name + "_Rahmen", (w + 0.16, 0.12, h + 0.16), (x, y, z), M["rahmen"])
        box(name + "_Glas", (w, 0.14, h), (x, y, z), M["glas"])
        box(name + "_Sprosse_v", (0.06, 0.16, h), (x, y, z), M["rahmen"])
        box(name + "_Sprosse_h", (w, 0.16, 0.06), (x, y, z), M["rahmen"])
        box(name + "_Bank", (w + 0.3, 0.25, 0.06), (x, y - 0.08 * (1 if y < 0 else -1), z - h / 2 - 0.1), M["sockel"])
    else:
        box(name + "_Rahmen", (0.12, w + 0.16, h + 0.16), (x, y, z), M["rahmen"])
        box(name + "_Glas", (0.14, w, h), (x, y, z), M["glas"])
        box(name + "_Sprosse_v", (0.16, 0.06, h), (x, y, z), M["rahmen"])
        box(name + "_Sprosse_h", (0.16, w, 0.06), (x, y, z), M["rahmen"])


zf = 0.3 + 1.7
for i, x in enumerate((-2.6, 2.6)):
    fenster(f"Fenster_vorne_{i}", x, front - 0.02, zf, 1.4, 1.2, "y")
    fenster(f"Fenster_hinten_{i}", x, T / 2 + 0.02, zf, 1.4, 1.2, "y")
for i, sx in enumerate((-1, 1)):
    fenster(f"Fenster_seite_{i}", sx * (B / 2 + 0.02), 0, zf, 1.2, 1.2, "x")
    fenster(f"Giebelfenster_{i}", sx * (B / 2 + 0.02), 0, top + 0.8, 0.7, 0.7, "x")

# Bäume
for i, (x, y, s) in enumerate([(-7, -2, 1.0), (7.5, 3, 1.3), (-6, 5, 0.8)]):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.2 * s, depth=2 * s, location=(x, y, s))
    bpy.context.object.data.materials.append(M["stamm"])
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1.3 * s, location=(x, y, 2.6 * s))
    bpy.context.object.data.materials.append(M["laub"])
    bpy.ops.object.shade_smooth()

# Licht, Himmel, Kamera
bpy.ops.object.light_add(type="SUN", rotation=(math.radians(50), math.radians(10), math.radians(-35)))
bpy.context.object.data.energy = 4.0
world = bpy.data.worlds.new("Himmel")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.55, 0.75, 1.0, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.8

bpy.ops.object.camera_add(location=(13, -16, 7))
cam = bpy.context.object
scene.camera = cam
ziel = bpy.data.objects.new("Ziel", None)
ziel.location = (0, 0, 2.6)
scene.collection.objects.link(ziel)
c = cam.constraints.new("TRACK_TO")
c.target = ziel
cam.data.lens = 40

# Rendern
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 64
scene.cycles.use_denoising = True
scene.render.resolution_x = 1280
scene.render.resolution_y = 800
scene.render.filepath = os.path.join(OUT, "haus.png")

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "haus.blend"))
bpy.ops.render.render(write_still=True)
print("Fertig:", scene.render.filepath)
