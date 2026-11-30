---
name: parallel-pitch
description: Make ParallelPitchTV "What if…?" football Shorts with the in-repo code-only animation engine (Remotion + 2.5D SVG rig + 3D stadiums). Use for any request to script, storyboard, build, fix, preview or render a ParallelPitchTV episode, add a player/coach/era/kit/stadium, or improve the engine's look.
---

# ParallelPitchTV animator

Code-only engine (no AI images): Remotion renders a **2.5D SVG rig** (3D skeleton + skull
cross-sections projected to 2D, brush ink, cel shading, caricature-exaggerated Face DNA) and a
**3D stadium world** (perspective drone flyovers over 10 stadium presets). An episode is one
TypeScript file of **shots**; output is a 1080×1920 30 fps Short with word-highlight captions.

**Read `reference.md` (next to this file) before writing shots.** It lists every macro, character
key, era, kit, stadium, camera move, pose, expression and UI element. Never invent names: unknown
names throw at render time.

## Workflow

1. **Idea → script.** Format: alternate football history. 25–40 s, 9–14 shots:
   - Hook (≤3.6 s): a `flyover` of the stadium + `title: 'WHAT IF...'` + `place: 'CITY · YEAR'` + the question as `say`.
     Use a different `style` (or `seed`) per episode — never the same flight twice in a row across Shorts.
   - Setup: the moment history changes (`contractSigning`, `pressConference`, a year `stamp`).
   - 3–5 escalation beats: team-mates, a `goalSequence`, a `rivalReaction`, a `tactics` board.
   - Payoff: `trophyLift` and/or `statReveal`.
   - CTA: `question` ("…? Tell me below.").
   Lines: ≤ 8 words, ~2.7 words/s. Show the user the numbered shot list (line · macro/set · who ·
   framing · emotion) and get a yes before coding — unless they said "just do it".

2. **Cast check.** Use era keys that match the story year (`ronaldo@2003`, `messi@2009`,
   `ferguson@2003`…); an unknown era falls back to the base look. Kits by era (`barca2009`,
   `united2003`, `spain2010`…). Coaches use `kit: 'auto'` (their coat/suit/jacket). Missing
   person → add with `makeChar`/`variant` in `src/rig/roster.ts`, then check a `ModelSheet` at
   yaw 22 **and** 75. Missing kit → colours only in `src/cast/index.ts`. **No real crests, sponsor
   or competition logos.**

3. **Write** `src/episodes/<slug>.ts` (export an `Episode`), add it to `src/episodes/index.ts`.
   Build mostly from macros (`src/engine/macros.ts`), hand-write the special shots.
   Reference episodes: `ronaldo-barca-2003.ts`, `messi-stays-2021.ts` (macros + 3D), `messi-spain.ts` (hand-written 2D).

4. **Check** — always, in this order:
   ```
   npx tsc --noEmit
   node scripts/qa.mjs <EpisodeId>
   node scripts/contact-sheet.mjs <EpisodeId> --per-shot 1 --scale 0.25
   ```
   Fix every QA ERROR and most WARNs. Then open the sheet (Read the jpg) and look for: faces
   cut or covered, hands through faces, props not in hands, characters too small, empty frames,
   flat acting. Re-check only changed shots with `--shots 3,5`.

5. **Render** when the sheet is clean: `npx remotion render src/index.ts <EpisodeId> out/<EpisodeId>.mp4`
   (3D arena shots are slower; ~3–6 min per Short).

## Direction rules

- Camera always moves (≥2 keys or an arena move). Vary framing: wide → ms → cu → ecu; never the same twice in a row.
- Emotion = close-up on `bokeh`. Act on the beat: change pose/expression when the line lands.
- Two-shots: actors look at each other (`turn ±0.4`, `look [±0.8,0]`). CTA looks at camera.
- Impacts: one-shot actions (`shoot header dive`) + `shake` + `impact`/`flash` + `speedLines`.
- Transitions: `fade` into a flyover, `whip` for time jumps, `flash` for big moments, `zoom` into close-ups, `glitch` for rivals.
- Safe areas: faces between 12% and 65% of the height; captions live at 70%; top UI in the top 25%.

## Speech & sound
`say` = auto-timed caption for the shot; `speaker` flaps that actor's mouth per syllable.
Real voiceover: mp3 in `public/`, `audio.voice` + Whisper word timings in `words`. Music `audio.music`
(+`musicVolume` 0.15–0.3); SFX per shot `sfx: [{t, src}]` with files in `public/sfx/`.

## Engine map
Rig: `src/rig/` (head/ = Face, Hair, Accessories, geo; body/ = skeleton, Body, parts; poses, expressions, roster, base).
World: `src/world/` (stadium builder, presets, camPaths, World3D). 2D sets/FX/UI: `src/engine/`.
After engine changes render `ModelSheet`, `BodyTest`, `ArenaTest` and a reference episode sheet to catch regressions.
