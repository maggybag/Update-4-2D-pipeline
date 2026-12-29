---
name: cinematic-story-movie-pipeline
description: Reusable skill for turning HTML character rigs, environment reference images, a story script, and voiceover/SFX audio into an engaging, film-directed 2D animated movie in React + TypeScript + HTML5 Canvas. Built for pure storytelling (not tutorials or slideshows).
---

# Cinematic 2D Story Movie Pipeline (AI Director Skill)

Use this skill whenever the user provides:
- **Pre-rigged HTML/SVG/Canvas character files**
- **Environment reference images** (screenshots, Pinterest boards, illustrations, or descriptions)
- **A story script** (with optional recorded voiceover audio `.wav`/`.mp3` and real SFX files)

Your job is to act as a **film director, animator, editor, and sound designer** — not a slideshow generator. Every scene must feel alive, emotionally clear, and edited like a real animated movie.

> **Mode: PURE STORY**
> Do **not** add tutorial UI, checklists, habit badges, numbered tip cards, recap grids, or narrator lesson cards unless the user explicitly asks for them. Tell the story visually through acting, framing, atmosphere, cutaways, and dialogue.

---

## 1. Required Modular Architecture

Keep the app cleanly separated in `src/video/` (1280×720 logical canvas scaled smoothly to HD/1080p export):

| File | Responsibility |
|---|---|
| `types.ts` | Strongly typed IDs (`SpeakerId`, `Expression`, `ActionPose`, `CharProp`, `BackgroundId`, `ForegroundId`, `TransitionType`, `SfxId`, `Shot`, `SubtitleCue`, `ClipSpec`). |
| `characters.ts` | All characters ported from the user's HTML rigs, shared facial expression system, lip-sync, blinking, breathing, props, outfits, and walk/run/sit cycles. |
| `backgrounds.ts` | Layered environments built from the user's reference images, animated ambient life (`drawBackgroundLife`), foreground occlusion layers (`drawForeground`), lighting veils, and vignettes. |
| `broll.ts` | Fast animated visual cutaways (flashbacks, daydreams, funny/dramatic metaphors) that match specific spoken lines — never a static looping frame. |
| `storyboard.ts` | Scene-by-scene `CLIPS` timeline: exact shot `start`/`end` timings, camera moves, character blocking/acting, transitions, dialogue bubbles, b-roll cutaways, and timed SFX cues. |
| `renderer.ts` | Pure deterministic frame renderer (`renderVideoFrame(ctx, clip, offsetSec, globalTimeSec)`): camera transforms, character layering, depth blur, transitions, above-head speech bubbles, and mood lighting. |
| `soundEngine.ts` | Lightweight Web Audio background score with scene-dynamic edits (`MusicEditCue`: energy, low-pass filter sweep, drop/silence moments) + reliable SFX playback (supports real uploaded `.mp3`/`.wav` files). |
| `exporter.ts` | Frame-accurate 1080p video export synced with rendered audio. |
| `App.tsx` | Minimal, responsive story player with play/pause, clip/chapter jumping, scrubber, audio toggles, and export control. |

**Rule:** Never dump characters, backgrounds, audio, and storyboard into one huge file.

---

## 2. Porting Existing HTML Character Rigs

When the user attaches HTML character rig files, preserve their **exact visual identity** across every single scene:

1. **Extract exact proportions, palette, hair silhouette, accessories, and outfit details** from each HTML rig into `characters.ts`.
2. **Unify the art style across the cast:** Every character (including side characters, love interests, or new extras) must share the **same eye/brow/mouth rendering system and line weight** so nobody looks like they came from a different show.
3. **Never let canvas styles leak between parts:**
   - **CRITICAL:** Wrap *every* localized fill, stroke, lineWidth, clip, transform, emblem, highlight, or accessory drawing in `ctx.save()` / `ctx.restore()`.
   - A single missing `ctx.save()`/`ctx.restore()` on a shirt emblem or highlight will leak its stroke color onto hair outlines, eyebrows, nose, or lips in that outfit only!
4. **Keep wardrobe & hair uniform per scene/continuity:**
   - If a character wears Outfit A in the bedroom and Outfit B at school, their **hair shape, hair highlight tone, skin tone, and lip shade** must stay identical unless the script explicitly changes them.
   - Do not invent unscripted characters or swap named friends around between shots.
5. **Expose directing controls on every `CharacterPlacement`:**
   - Position & blocking: `x`, `y`, `endX`, `endY` (smooth walking/exiting interpolation), `scale`, `flipX`, `seated`.
   - Acting: `expr` (12+ emotions: `neutral`, `thoughtful`, `worried`, `sweet`, `shock`, `laugh`, `sideeye`, `smirk`, `stung`, `unimpressed`, `confident`, `glare`, `shy-smile`, `flustered`, `eyeroll`, etc.), `pose`, `prop`, `talking` (lip-sync), `headTilt` (radians), `lookX`/`lookY` (world-space gaze `-1..1`), `glanceSweep`.
   - Secondary emotion cues: `sweatDrops`, `blushGlow`, `floatingStars`, `motionLines`.

---

## 3. Building Environments From Reference Images

For every environment reference image the user provides:

1. **Analyze the reference first:** Note camera perspective/vanishing point, dominant warm/cool color palette, key light source (window, neon sign, sunset, overhead lamp), signature furniture/props, and floor/wall textures.
2. **Build 5 depth layers in `backgrounds.ts`:**
   - **Far layer:** Sky, distant windows, cityscape, rain/stars, wall texture.
   - **Mid layer:** Doors, booths, desks, shelves, counters, signage matching the reference image.
   - **Ambient life layer (`drawBackgroundLife`):** Subtle moving background extras (patrons, students, passersby, barista, waiter), drifting dust motes, steam, rain streaks, flickering neon, swaying trees — **at varied timing offsets** so the world feels lived-in.
   - **Action plane:** Main characters + props with grounded contact shadows.
   - **Foreground occlusion layer (`drawForeground`):** Table edges, booth backs, counter tops, doorway frames, or stair railings that characters sit *behind* or walk *past* for real cinema depth.
3. **Create at least 2 framing angles for major locations** (e.g., wide establishing room + reverse angle or desk close-up) so dialogue scenes don't stare at one flat wall.
4. **Match lighting & atmosphere (`vignette` + `drawAtmosphereVeil`):** Warm amber/pink glow for intimate/sunset scenes, cool desaturated blue-slate for flashbacks or tense beats, dramatic contrast for confrontation peaks.
5. **Preserve room continuity:** When returning to the same bedroom, café, or hallway later in the story, **reuse the exact same background layout** — only adjust lighting/time-of-day (day → sunset → night).

---

## 4. Movie Directing & Pacing Rules

Never let one camera angle sit still while someone talks for 10 seconds.

1. **Cut rhythm:** Change shot, angle, or cutaway every **1.5–4.0 seconds** during dialogue or fast narration. Hold slightly longer (4–6s) *only* for deliberate dramatic pauses or slow emotional reveals.
2. **Mix shot sizes intentionally:**
   - `wide` — Establish location, public crowd, who is sitting/standing where, and full walkouts.
   - `medium` — Conversations, two-shots, physical interactions, seated reactions.
   - `closeup` — Quiet emotional hits, subtle smirks, hurt blinks, eye-rolls, key spoken lines.
   - `extreme` — Micro-inserts (hand gripping a strap, phone screen, cup/plate, pen writing, door latch).
3. **Camera motion on almost every shot:**
   - Slow push-in (`zoom: 1.0 → 1.08`) during tension or reveals.
   - Slow pull-out (`zoom: 1.12 → 1.0`) to show isolation (e.g., someone left sitting alone in a wide public room).
   - Subtle horizontal/vertical pan across reaction rows.
   - Brief damped `shake` on slams, shocks, or emotional jolts.
4. **Purposeful transitions:**
   - Default to crisp `cut` on dialogue/action beats.
   - Use `fade`, `iris`, `wave-wipe`, `flash`, `push-left`/`push-right`, or `zoom` strictly for time jumps, flashbacks, or scene shifts.
5. **Show what the voiceover describes:**
   - If the narrator mentions a *public place*, show a wide shot with other patrons/extras reacting.
   - If someone says *"she checked everyone's faces"*, animate the eyes sweeping toward specific characters.
   - If characters are *leaving*, animate the **actual exit in the exact scripted order** (leader first, then followers, optional hesitation/glance back on the last friend, cut back to the character left alone).
   - If a line mentions a vivid metaphor, memory, or joke, cut briefly (2–3.5s) to an animated visual cutaway (`broll.ts`) — **never** park one generic looping b-roll clip over multiple sentences.

---

## 5. Hollywood Acting Sheet Rules

Direct every character in *every* shot — including background characters:

1. **Movement order:** **Eyes move first**, head follows **+0.10s** later, torso/shoulders follow **+0.15s** after that.
2. **Staggered reactions (never robotic unison):** When something shocking or funny happens, offset reaction start times across the group (e.g., best friend `+0.20s`, second friend `+0.35s`, hesitant friend `+0.60s`, background extras `+0.40s to +0.90s`).
3. **Independent idle life:** Every character blinks every `2.5–4.5s` (`0.12s` blink) and breathes on a `3.5–4.5s` cycle using a **unique phase offset per character**.
4. **Acting with props & pauses:**
   - While eating/drinking, animate mouth chewing/sipping and prop progression at staggered offsets per person.
   - When a tense or insulting line hits, **pause eating/sipping mid-motion** — silence and stillness sell drama better than constant waving.
5. **Keep emotions readable but natural:** Pair subtle `headTilt`, gaze (`lookX`/`lookY`), mouth tightening, or shoulder shifts with expressive eyes instead of cartoonish over-acting during serious scenes.
6. **Dramatic holds ("freeze" beats):** Stop big gestures during shock/pause beats, *but keep subtle breathing* (unless it's a literal freeze-frame cutaway).

---

## 6. Pure Story Dialogue Bubbles (No Subtitle Clutter)

- Render spoken dialogue in **clean comic/animated speech bubbles floating above the *active speaker's head*** (pointing cleanly toward that character via a tail).
- **Color-code the bubble outline** subtly to match the active speaker's outfit/signature accent color (soft white fill, crisp tinted outline, subtle drop shadow).
- Keep narration minimal and cinematic (clean lower-third caption only for voiceover, or omit when visuals tell the line clearly).
- **Small corner location/time badge** only when moving to a new time or place (e.g., `FRIDAY NIGHT`, `CAFETERIA`), fading/popping subtly without blocking faces.

---

## 7. Smooth, Stutter-Free Audio, Music & Real SFX

Poor Web Audio design causes video playback to stutter ("hook"). Follow these exact rules:

1. **Keep the audio graph featherweight:**
   - **Avoid** real-time `ConvolverNode` reverb and oversampled `WaveShaperNode (oversample: '2x')` during live playback — they spike CPU and hitch canvas frames.
   - Use a lightweight slap-delay space bus (`DelayNode` + low-pass filter ~`1950Hz` + soft feedback ~`0.24`) and trim synth chord voices (shared filter, minimal oscillators per beat).
   - Use a **continuous adaptive `setTimeout` scheduler** rather than tearing down/rebuilding `setInterval` loops on every track change.
2. **Edit music like a film composer (`MusicEditCue`):**
   - Switch tracks/moods across acts — never loop one flat beat for the whole movie.
   - Drive **energy** (`0` = silence/beat drop on shock lines, `0.3` = sparse warm keys during quiet hurt, `0.65` = chill bed, `1.0` = emotional/triumph peak) and **low-pass filter cutoff** (muffle music to ~`600–900Hz` during close-up inner thoughts or flashbacks).
3. **Real uploaded SFX (laughs, doors, footsteps, ambience) MUST actually play:**
   - **Critical gotcha:** Browsers keep `AudioContext` `null`/suspended until the user presses Play. Prefetch raw audio bytes (`ArrayBuffer`) **on page mount before `AudioContext` exists**, then decode into `AudioBuffer` as soon as `AudioContext` is created (and `await` decoding if a cue fires early).
   - Never silently swap a missing real SFX file for tiny quiet sine beeps — boost real SFX clearly against the music bed (e.g., duck music slightly on big reaction/laugh beats).
   - Sync both live playback **and** offline export (`renderClipAudioPcm16`) to the exact same SFX cues and buffers.
4. **Stay faithful to recorded voiceover:** Match shot durations and subtitle timings to the real WAV/MP3 timestamps. Never alter spoken lines in subtitles unless the user re-records the audio.

---

## 8. Recommended Build Workflow (Run in Order)

When the user asks you to build their story movie, execute in these exact stages:

1. **Plan the Cast & Acting Sheet first:** List every character rig (with outfit/hair continuity rules), every location (mapped to the user's reference images), and a shot-by-shot breakdown with framing (`wide`/`medium`/`closeup`/`extreme`), camera move, acting beats, walkout order, music energy shifts, and timed SFX.
2. **Port the HTML character rigs** into `src/video/characters.ts` with verified unified eye/face rendering and `save()`/`restore()` isolation.
3. **Build all layered environments** in `src/video/backgrounds.ts` directly matching the reference images, plus background extras and foreground occlusion layers.
4. **Build story-specific animated cutaways** in `src/video/broll.ts` for any flashback, daydream, or visual metaphor beats.
5. **Wire `storyboard.ts` + `renderer.ts` + `soundEngine.ts`** with tight shot pacing, above-head color-coded speech bubbles, dynamic music edits, and preloaded real SFX.
6. **Verify thoroughly:** Compile & type-check, confirm zero unscripted characters, confirm outfit/hair/eye consistency across scenes, confirm smooth playback with zero audio stutter, and confirm every uploaded SFX cue actually plays at the right beat.

---

## 9. Copy-Paste Starter Prompt for Another Creator

Send this prompt alongside `CINEMATIC_STORY_SKILL.md`, your **HTML character rigs**, your **environment reference images**, and your **story script (+ optional voiceover/SFX files)**:

> Read `CINEMATIC_STORY_SKILL.md` completely and follow it as your directing and engineering blueprint.
>
> I am creating a **pure cinematic animated story** (NOT a tutorial — do not add tip cards, checklists, habit badges, or recap slides).
>
> **Attached assets:**
> 1. **Character rigs (HTML):** [list each character's HTML file & name]
> 2. **Environment references (images):** [list each location image & scene name]
> 3. **Story script / dialogue:** [paste script or attach doc]
> 4. **Voiceover / SFX audio (optional):** [attach .wav/.mp3 files]
>
> First, write a concise **shot-by-shot acting & camera sheet** covering framing, cuts every 2–4 seconds, staggered character reactions, prop interactions, background extras, music mood shifts, and SFX cues. Keep my characters' exact designs and outfits consistent across every shot, unify the cast's face/eye style, and match every location's layout, palette, and lighting directly to my reference images. Then build the modular movie app in `src/video/` with above-head speaker-colored speech bubbles, smooth lag-free audio, and 1080p export.
