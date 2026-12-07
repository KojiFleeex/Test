#!/usr/bin/env python3
"""SFX workflow: Openverse (search) -> earshot (rate) -> ffmpeg (place in video).

Cue file (JSON), one entry per sound in the video:
    [
      {"time": 2.5, "query": "ceramic jar shatter", "volume": 0.7},
      {"time": 8.0, "query": "thunder rumble", "volume": 0.5, "max_seconds": 6}
    ]

Usage:
    python sfx_workflow.py run VIDEO.mp4 CUES.json [-o OUT.mp4] [--candidates 6]
    python sfx_workflow.py search "door slam" [--candidates 6]   # step 1 only
    python sfx_workflow.py rank "door slam" FILES...              # step 2 only
"""
import argparse
import json
import os
import re
import subprocess
import sys
import urllib.parse
import urllib.request
from pathlib import Path

API = "https://api.openverse.org/v1/audio/"
UA = {"User-Agent": "sfx-workflow/1.0"}
# Licences usable in monetised videos. "by" needs a credit line (written to credits.txt).
OK_LICENSES = {"cc0", "pdm", "by"}
WORK = Path(__file__).resolve().parent / "work"
_LOCAL = Path.home() / ".earshot/venv/bin/earshot"  # installed by the environment's setup script
EARSHOT = os.environ.get("EARSHOT_BIN") or (str(_LOCAL) if _LOCAL.exists() else "earshot")


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:40]


# ---------- 1. Openverse: search + download ----------
def _query(q):
    # anonymous Openverse allows page_size <= 20
    params = {"q": q, "page_size": 20, "license_type": "commercial"}
    req = urllib.request.Request(API + "?" + urllib.parse.urlencode(params), headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)["results"]


def search(query, candidates=6, max_seconds=15):
    # Openverse wants every word to match, so shorten the query until enough turns up:
    # "ceramic pot shatter" -> "pot shatter" -> "shatter"
    words = query.split()
    picked, seen = [], set()
    for start in range(len(words)):
        q = " ".join(words[start:])
        for x in _query(q):
            dur = (x.get("duration") or 0) / 1000
            if x["id"] in seen or x["license"] not in OK_LICENSES or not (0.2 <= dur <= max_seconds):
                continue
            seen.add(x["id"])
            picked.append(x)
        if len(picked) >= candidates:
            break
    picked = picked[:candidates]

    out_dir = WORK / slug(query)
    out_dir.mkdir(parents=True, exist_ok=True)
    files = []
    for x in picked:
        ext = Path(urllib.parse.urlparse(x["url"]).path).suffix or ".mp3"
        path = out_dir / f"{x['id']}{ext}"
        if not path.exists():
            try:
                req = urllib.request.Request(x["url"], headers=UA)
                with urllib.request.urlopen(req, timeout=60) as r:
                    path.write_bytes(r.read())
            except Exception as e:  # host not allowed, dead link, ...
                print(f"  skip {x['title']!r}: {e}", file=sys.stderr)
                continue
        meta = {k: x.get(k) for k in ("id", "title", "creator", "license",
                                      "license_version", "foreign_landing_url", "url")}
        meta["file"] = str(path)
        meta["seconds"] = (x.get("duration") or 0) / 1000
        (path.with_suffix(".json")).write_text(json.dumps(meta, indent=2))
        files.append(meta)
        print(f"  [{x['license']}] {x['title']} ({meta['seconds']:.1f}s)")
    return files


# ---------- 2. earshot: rate ----------
def rank(query, paths):
    """Returns paths sorted best-first, with earshot's score."""
    cmd = [EARSHOT, "rank", query, *map(str, paths), "--json"]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        sys.exit(f"earshot rank failed:\n{res.stderr}")
    data = json.loads(res.stdout)
    rows = data.get("ranked") or data.get("results") or data
    out = []
    for row in rows:
        p = row.get("path") or row.get("file")
        out.append((p, row))
    return out


# ---------- 3. place into video ----------
def place(video, placed, out):
    """placed: list of (file, time, volume). Mixes all over the existing audio."""
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", str(video)]
    for f, _, _ in placed:
        cmd += ["-i", str(f)]
    parts, labels = [], ["[0:a]"]
    for i, (_, t, vol) in enumerate(placed, start=1):
        ms = int(t * 1000)
        parts.append(f"[{i}:a]volume={vol},adelay={ms}|{ms}[s{i}]")
        labels.append(f"[s{i}]")
    parts.append(f"{''.join(labels)}amix=inputs={len(labels)}:duration=first:normalize=0[a]")
    cmd += ["-filter_complex", ";".join(parts), "-map", "0:v", "-map", "[a]",
            "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", str(out)]
    subprocess.run(cmd, check=True)


def run(video, cues_file, out, candidates):
    cues = json.loads(Path(cues_file).read_text())
    placed, credits = [], []
    for cue in cues:
        q = cue["query"]
        print(f"\n== {cue['time']}s  '{q}'")
        files = search(q, candidates, cue.get("max_seconds", 15))
        if not files:
            print("  nothing usable found, cue skipped")
            continue
        ranked = rank(q, [f["file"] for f in files])
        best_path, info = ranked[0]
        meta = json.loads(Path(best_path).with_suffix(".json").read_text())
        print(f"  BEST: {meta['title']}  earshot: {json.dumps(info)[:160]}")
        placed.append((best_path, cue["time"], cue.get("volume", 0.7)))
        if meta["license"] == "by":
            credits.append(f"\"{meta['title']}\" by {meta['creator']} "
                           f"(CC BY {meta['license_version']}) {meta['foreign_landing_url']}")

    if not placed:
        sys.exit("no sounds placed")
    place(video, placed, out)
    Path(out).with_suffix(".credits.txt").write_text("\n".join(credits) + "\n")
    print(f"\nwritten: {out}\ncredits: {Path(out).with_suffix('.credits.txt')}")


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("search"); s.add_argument("query"); s.add_argument("--candidates", type=int, default=6)
    r = sub.add_parser("rank"); r.add_argument("query"); r.add_argument("files", nargs="+")
    u = sub.add_parser("run"); u.add_argument("video"); u.add_argument("cues")
    u.add_argument("-o", "--out"); u.add_argument("--candidates", type=int, default=6)
    a = ap.parse_args()
    if a.cmd == "search":
        search(a.query, a.candidates)
    elif a.cmd == "rank":
        for p, info in rank(a.query, a.files):
            print(p, json.dumps(info)[:200])
    else:
        out = a.out or str(Path(a.video).with_name(Path(a.video).stem + " (sfx).mp4"))
        run(a.video, a.cues, out, a.candidates)


if __name__ == "__main__":
    main()
