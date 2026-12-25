#!/usr/bin/env python3
"""Synchronize the cassette manifest from every supported audio file in assets/music.

Existing metadata is retained; uploading a new file is sufficient to register it.
There is no app-imposed song-count limit.
"""
import json
import re
import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MUSIC = ROOT / "assets" / "music"
MANIFEST = ROOT / "content" / "mixtape.json"
EXTENSIONS = {".mp3", ".m4a", ".ogg", ".wav"}

def main():
    existing = json.loads(MANIFEST.read_text(encoding="utf-8")) if MANIFEST.exists() else {}
    previous = {track.get("src"): track for track in existing.get("tracks", [])}
    tracks = []
    for file in MUSIC.iterdir():
        if not file.is_file() or file.suffix.lower() not in EXTENSIONS:
            continue
        src = "./assets/music/" + file.name
        saved = previous.get(src, {})
        name = file.stem
        is_featured = bool(saved.get("featured")) or name.casefold() == "gonna be okay"
        track = {
            "id": saved.get("id") or "track-" + hashlib.sha1(file.name.encode("utf-8")).hexdigest()[:12],
            "title": saved.get("title") or name,
            "artist": saved.get("artist") or "Maha's mixtape",
            "src": src,
        }
        if is_featured:
            track["featured"] = True
        tracks.append(track)
    tracks.sort(key=lambda track: (not track.get("featured", False), track["title"].casefold()))
    manifest = {
        "version": 3,
        "note": "Generated from assets/music. Add an audio file to that folder to include it automatically.",
        "tracks": tracks,
    }
    result = json.dumps(manifest, ensure_ascii=False, indent=2) + "\n"
    if not MANIFEST.exists() or MANIFEST.read_text(encoding="utf-8") != result:
        MANIFEST.parent.mkdir(parents=True, exist_ok=True)
        MANIFEST.write_text(result, encoding="utf-8")
        print(f"Updated mixtape manifest from {len(tracks)} audio files.")
    else:
        print("Mixtape manifest is already current.")

if __name__ == "__main__":
    main()
