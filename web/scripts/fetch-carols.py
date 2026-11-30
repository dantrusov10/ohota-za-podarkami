"""Download public-domain / free Christmas instrumental carols for the daily playlist."""
from __future__ import annotations

import json
import ssl
import urllib.request
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "public" / "audio" / "playlist"
OUT.mkdir(parents=True, exist_ok=True)

# Internet Archive — Christmas Organ & Chimes (instrumental, holiday LP)
IA_BASE = "https://archive.org/download/lp_christmas-organ-chimes_the-magic-fingers-of-merlin-jonathan-wi"
IA_META = "https://archive.org/metadata/lp_christmas-organ-chimes_the-magic-fingers-of-merlin-jonathan-wi"

# Friendly numbered names for the playlist
RENAME = {
    "Oh Come All Ye Faithful": "05-come-all-ye-faithful.mp3",
    "We Three Kings": "06-we-three-kings.mp3",
    "Oh Holy Night": "07-o-holy-night.mp3",
    "Hark! The Herald Angels Sing": "08-hark-herald.mp3",
    "Deck The Halls": "09-deck-the-halls.mp3",
    "God Rest Ye Merry Gentlemen": "10-god-rest-ye.mp3",
    "Silent Night": "11-silent-night.mp3",
    "What Child Is This": "12-what-child.mp3",
    "Away In A Manger": "13-away-in-manger.mp3",
    "O Little Town Of Bethlehem": "14-little-town.mp3",
    "Good King Wenceslas": "15-good-king.mp3",
    "It Came Upon A Midnight Clear": "16-midnight-clear.mp3",
    "The First Noel": "17-first-noel.mp3",
}

# Extra PD Silent Night cathedral variant
EXTRA = [
    (
        "https://archive.org/download/140folksongsrote00unse.054.omr/140folksongsrote00unse.054.mp3",
        "18-silent-night-cathedral.mp3",
    ),
]


def main() -> None:
    ctx = ssl.create_default_context()
    print("Fetching IA metadata…")
    with urllib.request.urlopen(IA_META, context=ctx, timeout=60) as r:
        meta = json.load(r)
    files = meta.get("files", [])
    chosen: list[tuple[str, str]] = []
    for f in files:
        name = f.get("name", "")
        if not name.endswith(".mp3"):
            continue
        if "sample" in name.lower():
            continue
        # Full track names look like "Oh Come All Ye Faithful.mp3" or with prefixes
        stem = Path(name).stem
        for key, out_name in RENAME.items():
            if key.lower() in stem.lower():
                chosen.append((name, out_name))
                break

    # Deduplicate by out_name
    by_out: dict[str, str] = {}
    for src, out_name in chosen:
        by_out.setdefault(out_name, src)

    print(f"Matched {len(by_out)} Merlin tracks")
    for out_name, src in sorted(by_out.items()):
        dest = OUT / out_name
        if dest.exists() and dest.stat().st_size > 100_000:
            print(f"skip {out_name}")
            continue
        url = f"{IA_BASE}/{urllib.request.quote(src)}"
        print(f"GET {out_name} ← {src}")
        try:
            urllib.request.urlretrieve(url, dest)
            print(f"  ok {dest.stat().st_size // 1024} KB")
        except Exception as e:
            print(f"  FAIL {e}")
            if dest.exists():
                dest.unlink()

    for url, out_name in EXTRA:
        dest = OUT / out_name
        if dest.exists() and dest.stat().st_size > 50_000:
            print(f"skip {out_name}")
            continue
        print(f"GET {out_name}")
        try:
            urllib.request.urlretrieve(url, dest)
            print(f"  ok {dest.stat().st_size // 1024} KB")
        except Exception as e:
            print(f"  FAIL {e}")

    # Also copy existing warm/festive into playlist slots if present
    root = OUT.parent
    extras_local = [
        ("music-festive.mp3", "19-festive-bed.mp3"),
        ("music-warm.mp3", "20-warm-bed.mp3"),
    ]
    import shutil

    for src_name, out_name in extras_local:
        src = root / src_name
        dest = OUT / out_name
        if src.exists() and not dest.exists():
            shutil.copy2(src, dest)
            print(f"copied {out_name}")

    print("Done. Files:")
    for p in sorted(OUT.glob("*.mp3")):
        print(f"  {p.name} ({p.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
