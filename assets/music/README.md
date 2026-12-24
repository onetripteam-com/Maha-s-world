# Maha's World — Habibiii FM

The 46 uploaded MP3s retain their **original filenames**. No renaming is required.

The cassette reads its playlist from `content/mixtape.json`. Each `src` points to the exact filename in `assets/music/`, and the visible `title` is that filename without `.mp3`. Spaces, punctuation, and apostrophes are supported.

When adding songs later, upload the original MP3 into this folder and add a corresponding `tracks` entry in `content/mixtape.json`. The player provides play/pause, previous/next, shuffle, repeat-one, seek, volume and a scrollable tracklist. It never autoplays.

**Public hosting note:** GitHub Pages serves these files publicly. Only host music you have permission to distribute.
