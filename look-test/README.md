# Look-Test: Blender vs. three.js + Remotion (5 s, 1080×1920)

Gleiche Szene (Makro-Fahrt durch eine Blutbahn), gleiche Daten: `shared/scene.json` (erzeugt mit `node shared/gen_scene.mjs`).

| Ordner | Inhalt |
|---|---|
| `blender/render_blood.py` | Blender (Cycles/Eevee) per Python, rendert PNG-Frames |
| `threejs-remotion/` | Remotion-Projekt: `BloodFlow` (three.js) und `BlenderWithText` (Blender-Video + gleiche Textebene) |

## Rendern

```bash
# Blender (Blender 4.2+ / 5.x, oder `pip install bpy`)
python blender/render_blood.py --engine CYCLES --device OPTIX --samples 64 --out frames/
ffmpeg -framerate 30 -i frames/f_%04d.png -c:v libx264 -crf 18 -pix_fmt yuv420p threejs-remotion/public/blender-raw.mp4

# three.js + Remotion
cd threejs-remotion && npm install
npx remotion render src/index.ts BloodFlow out/threejs-remotion.mp4
npx remotion render src/index.ts BlenderWithText out/blender.mp4
```

## GPU freigeben

**three.js/Remotion** rendert in headless Chrome über WebGL. Ob die GPU genutzt wird, entscheidet `--gl`:

| System | Einstellung |
|---|---|
| Windows / macOS | `--gl=angle` (in `remotion.config.ts` schon gesetzt) |
| Linux + NVIDIA | `--gl=angle-egl` oder `--gl=vulkan`, aktueller Treiber nötig |
| Ohne GPU (Cloud, Docker, Lambda) | `--gl=swangle`, Software-Rendering auf der CPU, langsam |

Prüfen: `npx remotion gpu` zeigt, ob Chrome Hardware-Beschleunigung hat. Unter Docker zusätzlich `--gpus all` (NVIDIA Container Toolkit).

**Blender**: Einstellungen → System → Cycles Render Devices → OptiX (NVIDIA RTX), CUDA, HIP (AMD) oder Metal (Mac) aktivieren, in der Szene *Device: GPU Compute* wählen. Im Skript: `--device OPTIX`.
