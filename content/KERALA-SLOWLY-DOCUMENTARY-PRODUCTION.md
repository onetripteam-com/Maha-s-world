# Through Maha's Lens — Episode 01: Kerala, Slowly

## Creative direction
A quiet cinematic travel documentary, not a fictional film or a conventional vlog with loud transitions. We follow the feeling of walking through Kerala: water, streets, tea gardens, rain, and sunset. Camera perspective is a respectful traveler's point of view, never falsely implying footage was shot by Maha. Aim for a 60–90 second final edit, five to ten shots, natural location sound, subtle transitions, and 16:9 landscape framing.

## Master prompt — paste into Gemini before each shot
"Generate ORIGINAL photorealistic documentary B-roll of Kerala, India, filmed as a thoughtful slow-travel vlog. Cinematic but grounded and geographically believable; documentary realism, authentic local details, natural lighting, atmospheric depth, subtle handheld or stabilized walking camera, restrained movement, 24 fps cinematic motion, landscape 16:9, high detail, 8–12 seconds. No narration, captions, logos, text overlays, watermark, artificial film borders, time-lapse, hyperlapse, drones flying unrealistically, fantasy architecture, or exaggerated colors. No recognizable real person impersonation. Avoid visible faces where possible. Keep the same warm natural grade, gentle pace, and realistic ambient sound across shots."

## Five core prompts
Generate each as a SEPARATE video. Prepend the master prompt to each:

1. **01-backwaters.mp4 — The morning begins (Alappuzha)**
   "Early morning on the Alappuzha backwaters, Kerala. Camera glides gently at eye level from the edge of a small wooden boat, calm reflective canal, coconut palms and authentic Kerala houses along the water, faint mist lifting, ripples from a passing local canoe. Golden soft dawn light, quiet birds and water, peaceful observational travel documentary, no tourist crowds."

2. **02-fort-kochi.mp4 — Walking through old streets (Fort Kochi)**
   "A slow forward walking shot through a believable old street in Fort Kochi, Kerala, with colonial-era facades, leafy trees, warm plaster textures, weathered doors and subtle everyday life in the distance. Then a gentle look toward the waterfront and Chinese fishing nets, authentic geography and architecture. Natural afternoon light, soft footsteps and sea breeze, no fabricated landmark details."

3. **03-munnar.mp4 — Into the mist (Munnar)**
   "A slow stabilized walking perspective on a path overlooking rolling tea plantations near Munnar, Kerala. Layers of lush green hills recede into light morning mist, delicate leaves move in a breeze, low cloud drifts naturally across the hills. The camera pauses to notice dew on tea leaves. Authentic South Indian Western Ghats scenery, cool gentle daylight, realistic atmospheric sound."

4. **04-monsoon.mp4 — When it rains**
   "Intimate observational close-ups of a gentle Kerala monsoon: raindrops falling from banana leaves, small ripples in a courtyard puddle, a shaded veranda overlooking wet tropical greenery, slow camera pan toward rain-softened trees. No violent storm, lightning, flood or dramatic sound. Detailed natural rain ambience and cozy reflective mood."

5. **05-sunset.mp4 — One last look**
   "A quiet sunset by a Kerala coastline, camera at standing eye height watching gentle waves on a broad sandy shore, warm peach-gold sky with realistic clouds, a few distant silhouettes but no identifiable faces, slow natural camera movement, lingering final composition as evening light fades. Reflective ending to a travel documentary, natural sea sound, no title card."

## Optional bridge shots
- Close-up of a steaming cup of chai near a rain-speckled window, believable Kerala setting.
- The slow sway of coconut palms beside a canal at blue hour.
- An old church facade in Fort Kochi at golden hour, historically plausible and not misidentified as a specific landmark.
- A clear starry sky above a quiet Kerala hillside only if astronomically and meteorologically plausible; avoid an unrealistically bright Milky Way over a lit city.

## Editing plan
Arrange 01 → 02 → 03 → 04 → 05. Add 1–2 seconds of natural overlap or simple cuts; keep transitions understated. Use low-level original ambience and optionally licensed instrumental music, with no spoken narration by default. The opening title can be added in the website UI: "Kerala, Slowly · Through Maha's Lens". End quietly, not with a call to subscribe.

## GitHub upload workflow
1. Open https://github.com/onetripteam-com/Maha-s-world/tree/main/assets/video
2. Create the folder `assets/video/kerala-slowly/` if it doesn't exist, and upload the five clips with the exact filenames above. GitHub's web interface generally limits individual uploads to 25 MB.
3. Send a message: **"Kerala clips uploaded to GitHub."** I can then review the clip names, plan the final cut, and update the player to use the finished documentary. For best playback, export one assembled film as `assets/video/kerala-slowly.mp4` (H.264 video, AAC audio, 16:9, 1080p). A browser-compatible MP4 is preferable to large raw generation files.
4. Until a finished video is uploaded and linked in `content/movies.json`, the Kerala episode remains an **illustrated preview**. No finished footage has been invented or uploaded.

## Future episodes
Each new documentary gets a new entry in `content/movies.json` with an ID, title, tag, poster colors, shots, and a `video` path pointing to its final MP4. The library renders from that manifest; adding an episode does not require redesigning the UI. Raw clips can live in their own folders under `assets/video/`. The player does not automatically discover raw clips as finished documentaries.
