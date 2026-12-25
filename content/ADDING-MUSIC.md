# Adding songs to Maha's cassette

The cassette has no hardcoded song limit. You do not need to edit the cassette JavaScript or track-count values.

1. In this repository, open [assets/music](../assets/music).
2. Choose **Add file → Upload files**, select your audio file, and commit it to the `main` branch. Supported formats: `.mp3`, `.m4a`, `.ogg`, and `.wav`. Use audio you have permission to share.
3. After the site deploys, reload Habibiii FM and open the cassette. The player reads the public repository music directory and adds newly uploaded files. The **Sync cassette songs** workflow also updates `content/mixtape.json` automatically for a reliable offline/fallback playlist.

The file name becomes the visible song title by default (for example, `New Song.mp3` displays as **New Song**). Existing manually customized titles and artists are preserved when the manifest updates.

**Featured first song:** `Gonna be okay` is featured at the top of the default *Mixtape order*. Visitors may still choose A–Z, Z–A or Shuffle to rearrange playback.

No total number of songs is shown to visitors. GitHub and browser storage/bandwidth limits still apply, but the cassette code does not impose an arbitrary maximum.
