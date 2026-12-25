# Mini Days with Maha — Cinema production guide

**Series name:** Mini Days with Maha ♡. Sometimes a title card can say "Mini Vlogs with Maha" for variety, but the Cinema collection name stays "Mini Days with Maha". **No episode numbers.** Each vlog stands alone.

## Production standard
- One self-contained 30-second travel or food vlog per location; landscape 16:9, H.264 MP4, AAC audio, 1080p.
- 5 scenes, around 6 seconds each. Cinematic documentary realism, gentle walking-camera movements, authentic locations, no invented landmark details.
- Each vlog gets **different captions** and **original instrumental background music**. Keep environmental sound underneath and mix the music quietly.
- Do not depict Maha's likeness or claim that AI-generated footage was personally recorded by her. Respect worshippers and visitors: no intrusive closeups inside churches, temples, or other sacred places.
- Generate the captions as a separate editable layer during editing when possible; AI-generated in-video lettering is often unreliable.
- Target **under 25 MB** per MP4 for GitHub browser uploads. For a 30-second video, H.264 1080p video at ~3.5–4.5 Mbps plus AAC audio typically fits. Use a video compressor/exporter if Gemini's output is too large.

## Master Gemini instruction
"Create original photorealistic cinematic travel-vlog footage, 16:9 landscape, 1080p, natural camera movement, authentic geography and architecture, warm restrained color grading, five scenes, 30 seconds total if supported. The series is Mini Days with Maha, but do NOT show an episode number. Add gentle original instrumental background music matching the destination and low-level realistic location ambience. Use accurate, readable, brief English captions in safe margins. No copyrighted music, voice impersonation, fake personal appearances, fabricated landmarks, logos, watermarks, fast transitions or oversaturated effects. If you cannot generate a continuous 30-second video, generate each 6-second shot separately and combine them afterward."

## Vlog briefs

### Kerala — God's Own Country
**Focus:** Chengannur near Alappuzha; authentic Christian church heritage and Alappuzha backwaters, not generic tropical scenery. If depicting a named church, use accurate architecture and do not invent the building. Suggested church: **St. Mary's Orthodox Syrian Cathedral, Puthencavu, Chengannur area**, subject to reference verification. Do not present a generated church as real documentary footage without disclosure.
**Shots:** 0–6s dawn near Chengannur, 6–12s respectful church exterior and bells, 12–18s Alappuzha backwaters and canoe, 18–24s village road and coconut trees, 24–30s golden water at sunset.
**Captions:** "Kerala, God's Own Country ♡" / "A quiet morning near Chengannur" / "A little peace, a little prayer" / "Backwaters of Alappuzha" / "Some places always feel like home."
**BGM:** Original gentle piano, warm acoustic strings, light flute, natural water and birds. No dramatic choir or worship music unless intentionally licensed.

### Bangalore — Little City Walks
**Shots:** St. Mark's Cathedral exterior; Church Street bookstores and walking scene; Jayanagar tree-lined streets; filter coffee; city at dusk.
**Captions:** "Hello, Namma Bengaluru" / "A quiet moment at St. Mark's" / "A walk down Church Street" / "Jayanagar mornings" / "Some cities feel like a little story."
**BGM:** Original mellow indie-acoustic guitar, warm Rhodes keyboard and subtle street/café ambience.

### Bangalore — One More Bite
**Shots:** South Indian breakfast counter; crisp dosa; filter coffee being poured; neighborhood bakery; friendly final food-table shot. No fabricated shop signage.
**Captions:** "A tiny Bangalore food walk" / "First, something crispy" / "Filter coffee, obviously" / "One sweet stop" / "Okay, maybe one more bite."
**BGM:** Playful original soft jazz, light brushed percussion, gentle guitar; realistic sizzling and café sounds.

### Kuwait — Golden Evenings
**Shots:** Kuwait Towers; Arabian Gulf waterfront; Souq Al-Mubarakiya market details; desert at sunset; city lights at blue hour.
**Captions:** "Hello, Kuwait" / "A city by the Gulf" / "Stories inside the souq" / "Golden desert light" / "Kuwait looks lovely after dark."
**BGM:** Original gentle oud-inspired plucks, warm cinematic pads and light modern percussion, respectful and non-stereotyped.

### Ladakh — Under the Stars
**Shots:** winding mountain road; Pangong Lake; mountain sunset; plausible clear dark sky with stars; still dawn horizon.
**Captions:** "A little closer to the sky" / "The road to nowhere in a hurry" / "Pangong, in all its blue" / "Wait for the stars" / "Some silences are beautiful."
**BGM:** Original airy ambient textures, sparse piano, soft wind; no exaggerated fantasy night sky.

### Manali — Mountain Mornings
**Shots:** valley sunrise; pine forest path; flowing Beas River; mountain-road walk; warm lights at dusk.
**Captions:** "Good morning, Manali" / "Into the pines" / "Let the river do the talking" / "One more mountain road" / "Can we stay a little longer?"
**BGM:** Original soft fingerpicked acoustic guitar, subtle piano, river ambience.

### Nepal — Somewhere Peaceful
**Shots:** Kathmandu morning street; Boudhanath Stupa from a respectful public viewpoint; prayer flags; mountain landscape; soft evening skyline.
**Captions:** "Namaste, Nepal" / "A quieter Kathmandu morning" / "Little colors in the breeze" / "Mountains beyond the clouds" / "Somewhere peaceful, somewhere beautiful."
**BGM:** Original gentle acoustic and flute textures, quiet city/wind ambience. Avoid using sacred chants as decorative background music.

## Upload workflow
1. Export each **finished** vlog as one MP4 under 25 MB.
2. Open the GitHub repository at `assets/video/`. Create `mini-days-with-maha/` and upload files: `kerala.mp4`, `bangalore.mp4`, `bangalore-food.mp4`, `kuwait.mp4`, `ladakh.mp4`, `manali.mp4`, `nepal.mp4`.
3. Commit to `main`. Then request a connection check. The film entries in `content/movies.json` already have a `suggestedVideo` field; their `video` field stays `null` until an actual uploaded MP4 is verified.
4. To add future vlogs, add another entry in `content/movies.json` and upload its MP4. The Cinema renders the library from the manifest; there is no episode numbering.

**Important:** Generated footage is a cinematic interpretation, not authentic documentary evidence of a real visit. Use actual location reference images when possible and avoid misleading claims about exact buildings.
