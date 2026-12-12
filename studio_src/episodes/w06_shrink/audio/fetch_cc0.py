"""fetch_cc0.py -- download the CC0 source clips used by sfxlib.py (run once; results are kept in src/; existing wavs are skipped).

    python3 fetch_cc0.py        -> dl/<id>.mp3 (raw previews), src/<name>.wav (48 kHz stereo 16 bit), src/manifest.json

All clips are CC0 1.0 on Freesound (found via the Openverse API, license=cc0). The HQ previews are used.
heartbeat.wav / gulp_a.wav / gulp_b.wav are copied from ../../w03_sound/audio/src (CC0, see credits there).
"""
import json
import os
import shutil
import subprocess
import time

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "src"); DL = os.path.join(HERE, "dl")

# name: (freesound id, preview path, title, author)
CLIPS = {
    "groan":      (103072, "103/103072_1045209", "groans.wav", "muses212"),
    "strain":     (675804, "675/675804_2524442", "S03-31 Man grunts.wav", "craigsmith"),
    "gasp":       (401333, "401/401333_6652552", "Man gasp of breath", "ckvoiceover"),
    "sigh":       (449477, "449/449477_9288532", "MendozaaSigh_mixdown.wav", "alex6100"),
    "cough":      (457972, "457/457972_2841496", "Cough", "Fabrizio84"),
    "bed_creak":  (444389, "444/444389_7231443", "Bed creak.wav", "MootMcnoodles"),
    "wood_creak": (502505, "502/502505_4921277", "Wood Creak Single V1", "Rudmer_Rotteveel"),
    "knuckles":   (475965, "475/475965_10146737", "knuckles cracking", "borq1"),
    "chalk":      (619018, "619/619018_781461", "Chalk writing on board.mp3", "mrrap4food"),
    "door":       (398750, "398/398750_5923045", "door - open 01.wav", "Anthousai"),
    "cardboard":  (459425, "459/459425_5324256", "08 Cardboard Box Opening .mp3", "Coral_Island_Studios"),
    "debris":     (569739, "569/569739_3248005", "Gravel Stone Dirt Debris Falling Small 1 6", "Sheyvan"),
    "street":     (384474, "384/384474_627541", "Cologne City, Street traffic and people talking", "Pfannkuchn"),
    "pour":       (151895, "151/151895_2094213", "Water pouring into glass.aif", "carroll27"),
    # --- added for W05 "10x Gravity II"
    "splash":     (243519, "243/243519_1146698", "water splash", "audiosmedia"),
    "pigeons":    (528250, "528/528250_1147184", "pigeons_fly away_ wing flaps_CsG", "csaszi"),
    "birds_a":    (182503, "182/182503_854782", "Birds Chirping 01 - Down small park lane", "swiftoid"),
    "birds_b":    (154824, "154/154824_2592501", "Bird Chirp City Park.wav", "pawsound"),
    "wind_gust":  (146932, "146/146932_1274078", "Wind Gust", "crashoverride6"),
    "wind_gust2": (471854, "471/471854_9930452", "Wind gust", "wintuh"),
    "scratch":    (431777, "431/431777_817038", "Record Scratch #4", "musicvision31"),
    "sip":        (360475, "360/360475_1738686", "Coffee sip", "giddster"),
    "fridge":     (458403, "458/458403_9159316", "Fridge Humming", "Breviceps"),
    "squeak_toy": (483922, "483/483922_9159316", "Squeaky Toy #4", "Breviceps"),
    "crowd":      (32260, "32/32260_43834", "smallcrowd.wav", "sagetyrtle"),
}
W03 = {"heartbeat": "heartbeat-120bpm.wav by loudernoises - https://freesound.org/people/loudernoises/sounds/332806",
       "gulp_a": "Gulp (2) by OwlStorm - https://freesound.org/people/OwlStorm/sounds/151233",
       "gulp_b": "Gulp (1) by OwlStorm - https://freesound.org/people/OwlStorm/sounds/151234"}


def main():
    os.makedirs(SRC, exist_ok=True); os.makedirs(DL, exist_ok=True)
    man = {}
    for name, (fid, pv, title, author) in CLIPS.items():
        mp3 = os.path.join(DL, f"{fid}.mp3"); wav = os.path.join(SRC, name + ".wav")
        if os.path.exists(wav) and not os.path.exists(mp3):      # already converted (e.g. copied from W04)
            pass
        elif not os.path.exists(mp3):
            url = f"https://cdn.freesound.org/previews/{pv}-hq.mp3"
            for _ in range(4):
                if subprocess.run(["curl", "-sSfL", "-m", "400", "-o", mp3, url]).returncode == 0: break
                time.sleep(5)
        if not os.path.exists(wav): subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-ar", "48000", "-ac", "2", "-sample_fmt", "s16", wav], check=True)
        man[name] = {"title": title, "author": author, "license": "CC0 1.0",
                     "url": f"https://freesound.org/s/{fid}/", "file": f"src/{name}.wav"}
    w03 = os.path.abspath(os.path.join(HERE, "../../w03_sound/audio/src"))
    for name, cred in W03.items():
        if not os.path.exists(os.path.join(SRC, name + ".wav")): shutil.copy(os.path.join(w03, name + ".wav"), os.path.join(SRC, name + ".wav"))
        man[name] = {"title": cred, "author": "", "license": "CC0 1.0", "url": "", "file": f"src/{name}.wav"}
    with open(os.path.join(SRC, "manifest.json"), "w") as f:
        json.dump(man, f, indent=1)
    print("ok", len(man), "clips")


if __name__ == "__main__":
    main()
