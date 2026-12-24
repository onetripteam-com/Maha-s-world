# MAHA — A Little Escape

A handcrafted interactive world with letters, flowers, a cozy room, travel postcards, music, cinema, an arcade, and small moments worth keeping.

This is the **new home** for MAHA. This repository begins with a fresh history and does not reuse the previous project's Git commits or URLs.

## Website

Once the repository has been reviewed and made public, enable **Settings → Pages → Build and deployment → Deploy from a branch**, choosing **main** and **/(root)**.

The expected URL will be:

https://onetripteam-com.github.io/Maha-s-world/

Image source attribution: [CREDITS.md](CREDITS.md).

## Development

The project is a static website. Keep only one branch, **main**, for day-to-day development.

```bash
npm run dev
```

This starts a private local preview at http://127.0.0.1:4173/. The authoring workspace is at `/studio.html`.

```bash
npm test
```

Content Studio edits browser-local drafts and exports JSON; it does not automatically publish changes.

## Privacy

Everything committed to a **public** GitHub repository can be viewed, copied, and archived by anyone, even if the webpage hides or locks certain letters. Review all letters, names, images, file metadata, links, and content before making this repository public.

The former private repository remains unchanged and is not a deployment source.


### Editing letters and the first-visit introduction

Open [Content Atelier](./studio.html) on the deployed GitHub Pages site or through `npm run dev` locally. Select **Letters**, click an envelope and edit each of its seven separate notes, individual headings and P.S. The **Export selected letter** button produces a single-letter JSON file suitable for AI-assisted rewriting; **Import rewritten letter** verifies its original ID, structure and unlocks, importing only approved text. Finally use **Export full JSON** to download `letters.json` and replace `content/letters.json` in the repository.

Select **First-visit greeting** for the nickname prompt (`content/welcome.json`) or **Opening letter** for the envelope/hug (`content/hug.json`). Other sections remain available, including Travel. No login or token is needed for drafting. **The studio does not publish edits**; they are browser-local until you export and commit the JSON. The Studio URL itself is publicly accessible: do not store secrets in drafts on shared devices. The nickname gate is only a playful welcome, not real access control; all files served by GitHub Pages are publicly retrievable.


### Time-aware daily notes

The `content/today.json` file uses schemaVersion 2, with `morning` (05:00–11:59), `afternoon` (12:00–16:59), `evening` (17:00–20:59), `night` (21:00–04:59), and `anytime` arrays. All times use `Asia/Kuwait`, never the visitor's computer time zone. The same message is shown throughout each date/time period, rotating by Kuwait calendar date. The original 40 notes are preserved in `anytime`; the four periods have starter text you can rewrite in Studio. Studio exports a validated `today.json` that can be committed to `content/today.json`.

### Context-aware return visits

The daily notes JSON now uses schemaVersion 3 and `anytimeTags`, a parallel 40-entry array classifying each original Anytime note as `morning`, `afternoon`, `evening`, `night`, or `universal`. The first room visit in each Kuwait-time period shows a primary time-specific note. Returning at least 15 minutes later in that same period shows an appropriately tagged Anytime note, prioritizing time-specific extras then universal extras, without repeating extras within the Kuwait day until the pool is exhausted. Refreshes and quick re-entries within 15 minutes keep the same note. A new time period resets the primary-note slot; a new Kuwait date resets the extras history. The Studio allows editing every message and filtering extras by their assigned time tags. Classification metadata is protected from text-only edits.
