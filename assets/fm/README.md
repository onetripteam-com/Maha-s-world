# Habibiii FM — relaxation recordings

Upload the five MP3 recordings to this directory on the **main** branch using GitHub's **Add file → Upload files** option.

- `morning-nature.mp3` — 7.1 FM Morning Nature
- `beach-waves.mp3` — 7.2 FM Beach Waves
- `late-night.mp3` — 7.3 FM Late Night
- `birdsong.mp3` — 7.4 FM Birdsong
- `gentle-drizzle.mp3` — 7.5 FM Gentle Drizzle

The FM station definitions in `content/radio.json` reference these filenames. If a recording is missing or cannot play, the browser falls back to the built-in synthesized ambience.

**Adding songs to the cassette is separate:** upload any supported MP3/M4A/OGG/WAV song to `assets/music/`. The cassette discovers new files and the repository's playlist-sync workflow keeps the saved manifest up to date. No fixed song-count limit is imposed.

Keep sound filenames simple, lowercase, and hyphenated. GitHub's web interface supports individual files up to 25 MB.
