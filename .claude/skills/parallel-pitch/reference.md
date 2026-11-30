# ParallelPitchTV engine — reference

Source of truth for types: `src/engine/types.ts`. Times are **seconds, shot-local**.
2D world space = the frame at zoom 1 (1080×1920 vertical). 3D arena space = metres, pitch centre at
origin, pitch is x ∈ [-52.5, 52.5] (goals at the ends), z ∈ [-34, 34] (z+ = south / camera side).

## Episode

```ts
export const myEpisode: Episode = {
  id: 'RonaldoBarca2003',            // composition id (letters/digits only)
  title: 'What if …?',
  shots: [ /* Shot objects and/or macro results (spread arrays: ...goalSequence(...)) */ ],
  accent: '#ffd23f',                 // caption highlight (optional)
  audio: {voice: 'vo/ep1.mp3', music: 'music/epic.mp3', musicVolume: 0.2}, // files in public/
  words: [{w: 'What', s: 0.12, e: 0.3}, ...],                               // optional Whisper timings
};
```
Register it in `src/episodes/index.ts`.

## Scene macros (`src/engine/macros.ts`) — use these first

Every macro takes `say` (caption line) and `patch` (override any field of its main shot).

| macro | shots | what it is |
|---|---|---|
| `flyover({stadium, time, crowd, crowdColors, style, seed, move, title, sub, stamp, place, dur})` | 1 | 3D drone shot. `style` (default `'auto'`) picks a varied move from `seed`; `place` adds a location lower-third (`'MANCHESTER · 2003'`) |
| `pressConference({who, kit?, expr, color, logo, hold})` | 1 | talking at a press table, photo flashes |
| `contractSigning({who, kit, witness, witnessKit, year, say2})` | 2 | signing at a desk (two-shot with witness) → grin close-up |
| `goalSequence({scorer, kit, number, keeper, keeperKit, oppKit, stadium, time, crowdColors, celebrate, runCam, lines:[4]})` | 4 | 3D run with full teams (`runCam`: `follow track frontal lowChase orbit high goalCam`, default `auto` = seeded) → strike (slow-mo, impact) → keeper dive in the goal mouth → celebration |
| `rivalReaction({who, kit, expr})` | 1 | glitch cut to a rival, push from CU to ECU, dark grade |
| `trophyLift({who, kit, number, mates:[{who,number}], score, crowdColors, time, board})` | 1 | trophy over the head, team-mates, score bug, confetti |
| `statReveal({who, kit, number, title, rows, color, rim})` | 1 | stat card + reaction in the studio |
| `question({who, kit, number})` | 1 | CTA: points at the viewer, shrugs, fade out |
| `tactics({stadium, home:{kit, formation}, away:{kit, formation}, players:[{who,kit,number,path}], ball})` | 1 | top-down tactics board: full 11 v 11 kit tokens (formations `433 442 4231 352`), named movers take a formation slot |
| `versus({left:{who,kit,number}, right:{…}, leftName, rightName, color})` | 1 | face-off two-shot with VS card |

`celebrate`: `kneeSlide airplane shush pointSky badgeKiss armsUp jump celebrate`.
`kit: 'auto'` (or omitted for press/witness) = the character's own outfit (coaches: coat/suit/jacket).

## Shot (hand-written)

```ts
{
  dur: 3,
  set: {type: 'stadium', time: 'night', crowd: ['#c60b1e','#ffc400'], hype: 0.8},
  actors: [ActorSpec, ...],
  camera: [{t: 0, frame: 'ms', on: 'messi@2021'}, {t: 3, frame: 'cu', on: 'messi@2021'}],
  shake: 0.2 | [{t: 1.0, amt: 1.2, dur: 0.45}],
  handheld: 0.6,
  props: [PropSpec], fx: [FxSpec], ui: [UiSpec],
  say: 'Short punchy line.', speaker: 'messi@2021', sayAt: 0.15,
  transition: 'cut' | 'flash' | 'whip' | 'fade' | 'zoom' | 'glitch',
  sfx: [{t: 1, src: 'sfx/kick.mp3'}],
  speed: 1,        // 0.8 = slight slow motion
  twos: true,      // characters animate on twos (default)
  arena: ArenaSpec // makes it a 3D stadium shot (set/camera/actors ignored)
}
```

### ActorSpec (2D shots)
```ts
{ who: 'ronaldo@2003', kit: 'barca2009' | 'auto' | {inline Kit}, number: 7,
  id?: 'r7',            // defaults to who
  x: 540, y?: 1651,     // feet; y defaults to the set floor
  scale: 1.5,           // 1.5 ≈ full body fills ~40% of the height
  facing?: 1|-1,        // optional: run/walk/dribble face their direction of travel automatically
  turn: 0,              // -1..1 rotates the whole body in 3D (±55°)
  acts: [{t: 0, pose: 'idle', expr: 'neutral', look: [0,0], turn: 0}],
  moves: [{t: 2, x: 800, ease: 'linear'}],
  talk: [[0.2, 1.5]], tag: true | 'NAME', hold: 'trophy'|'ballondor'|'contract'|'phone'|'medal'|'ball',
  enter: {from: 'left'|'right'|'bottom'|'top', at: 0, dur: 0.6}, exit: {to: 'left', at: 2.5} }
```
Placement: one actor `x: 540`; two `330/750` + `turn: 0.4/-0.4` + `look: [±0.8,0]`; three `230/540/850` with the centre one `y: 1720`.
Running: give `moves` and a run/dribble/walk pose — stride is synced to the speed (no foot sliding).

### ArenaSpec (3D shots)
```ts
arena: {
  stadium: 'oldtrafford', time: 'day'|'dusk'|'night', crowd: 0.85, crowdColors: ['#c8141e','#fff'],
  cam: CamMove,
  players: [{who, kit, number?, path: [{t: 0, at: [x, z]}, {t: 2.6, at: [x, z]}], pose?, expr?}],
  ball: [{t: 0, at: [x, 0.11, z]}, {t: 2, at: [x, y, z]}],
}
```
Players face their direction of travel and pick run/walk/idle from their speed unless `pose` is given.

**Camera moves (`cam`)** — all accept `pace` (`inOut out expoOut whip linear`), `wobble` (drone hand-feel, default 1) and `bank` (roll on turns, default on).
Prefer `flyover({style})` / `pickFlyover(style, seed)` over hand-tuned numbers: it randomises angle, direction, height and easing per seed so every Short gets a different flight.
| type | params | look |
|---|---|---|
| `spiral` | from, turn ±deg, height→heightTo, radius→radiusTo | descending spiral into the bowl |
| `reveal` | angle | starts low behind a stand, rises over the roof, tips into the pitch |
| `skim` | angle | fast low pass over the fans' heads out onto the pitch |
| `swoop` | from, to | banking arc that dips low in the middle |
| `dolly` | angle, height | vertigo: pushes in while the lens widens |
| `rise` | angle | from pitch level up to the sky (zoom-out ending) |
| `orbit` | radius 170, height 95, from -30°, to 25°, heightTo, radiusTo, fov | drone circling the bowl (like a real aerial) |
| `dive` | from (angle) | from the sky down into the stadium to pitch level |
| `crane` | side ±1 | from pitch level up and back to reveal the stadium |
| `flyover` | height 75, angle | straight pass over the stadium |
| `topdown` | height 130, rotate, zoomTo | tactics view |
| `follow` | dist 7.5, height 2.8, side 0.45 | behind the first player, FIFA-style |
| `player` | style: `follow track frontal lowChase orbit high goalCam`, side ±1 | cameras around the first arena player (use `pickPlayerCam('auto', seed)` for variety) |
| `keys` | keys: [{t, pos:[x,y,z], target:[x,y,z], fov, ease}] | anything custom |
| `static` | pos, target, fov | locked shot |

**Stadiums**: `oldtrafford campnou bernabeu bernabeu2022 anfield signaliduna highbury stadedefrance soccercity lusail`
(architecture, seat colours and seat lettering; no crests). Add new ones in `src/world/presets.ts`.

## 2D sets (`set.type`)
`stadium` (time, crowd colours, hype, flashes, board, boardColor, `area: 'box'` = penalty-area markings, `goal: true` = goal mouth with net behind the actors + `netHit: t` net ripple) · `bokeh` (blurred lights behind close-ups) ·
`tunnel` · `locker` (color, shirt, shirt2) · `press` (color, logo, mics) · `studio` (color, rim). Any set: `blur`.

## Characters (`src/rig/roster.ts`, `src/rig/cast.ts`)

Keys: `name` = current look, `name@YEAR` = era look (falls back to `name` if the era doesn't exist).

- **Main / eras**: `messi messi@2009 messi@2021 messi@2022 ronaldo ronaldo@2003 ronaldo@2009 ronaldinho r9 lewandowski lewandowski@2010 mbappe mbappe@2017 mbappe@2022 robben haaland haaland@2020 haaland@2022 ibra ibra@2000 gerrard kolomuani emimartinez beckham beckham@2003 neymar yamal maradona zidane zidane@1998 benzema benzema@2022 modric modric@2022`
- **Coaches / execs** (own outfits via `kit: 'auto'`): `ferguson ferguson@2003 pep pep@2009 rijkaard koeman laporta pellegrini allardyce klopp solskjaer wenger mourinho mourinho@2005 ancelotti`
- **Players**: `pedri vannistelrooy scholes giggs robertocarlos rivaldo barthez xavi xavi@2009 iniesta iniesta@2009 iniesta@2010 kaka salah salah@2017 firmino mane casillas sneijder bruno rashford henry henry@2000 bergkamp lampard drogba terry vinicius vinicius@2022`
- **Generic**: `extra1…extra8 keeper referee linesman journalist journalist2 agent president`

Model sheets: `npx remotion still src/index.ts ModelSheet out/s.png --props='{"yaw":22,"expr":"happy","names":true,"group":"coaches"}'`
(groups: `main coaches players extras`, or `"keys":[...]`; use `"yaw":75` for profile).

### Adding / tuning a character
`makeChar(key, NAME, {face, hair, beard, body, acc})` or `variant(base, 'key@YEAR', {...changes})`.
Faces are exaggerated automatically (`CARICATURE = 1.8` in `src/rig/base.ts`): set real-ish
proportions, the engine pushes them into caricature. Likeness levers, in order of impact:
skull (`craniumW cheekW jawW chinW chinLen chinFwd faceLen`) → nose (`noseLen noseW noseProj noseTip noseHook`) →
eyes (`eyeW eyeH eyeTilt hooded iris eyeColor`) → brows (`browW browArch browAngle browY browAsym`) →
mouth (`mouthW lipUpper lipLower teethSize smileBase gap braces`) → marks (`cheekbones nasolabial age bags flush chinCleft marks`) → ears.
Hair: `style cap|buzz|bald`, `hairline recede peak top front sides back length quiff quiffDir part fade texture(smooth|wavy|curly|tight|spiky|cornrows) locks bun headband baldTop color color2`.
Beard: `style none|stubble|short|full|goatee|chin, thick, top, moustache`.
Body: `height build chest neck arm leg tattoo(sleeveL|sleeveR|both) headScale`.
Accessories `acc`: `glasses {style round|rect|thin, color, tint}`, `cap {color, backwards, text}`, `chew`, `outfit` (default kit).

## Kits (`src/cast/index.ts`, colours/patterns only — never crests or sponsors)
Clubs/eras: `barca barca2009 barca2021 real real2022 united united2003 arsenal arsenal2000 chelsea chelsea2005 liverpool liverpool2017 city psg psg2003 bayern juventus milan inter napoli dortmund blackburn sporting2003 monaco2017 miami nassr`
Nations: `spain spain2010 argentina argentina2022 portugal brazil brazil1998 france france1998 france2022 england croatia netherlands poland`
Keepers (long sleeves, gloves): `gk gkArg gkGreen gkYellow gkGrey gkBlack gkPurple` · Officials: `ref`
Outfits: `suit suitGrey suitNavy suitTie coatBlack coatGrey jacketBlack jacketRed tracksuit hoodie`
Kit fields: `shirt shirt2 pattern(plain|stripes|hoops|sash|halves|sleeves) shorts socks trim number numberColor boots gloves longSleeves style(kit|suit|coat|jacket|tracksuit|hoodie)`.

## Poses (`acts[].pose`, `src/rig/poses.ts`)
Static: `idle confident armsUp armsOut fistPump point pointViewer pointUp shrug crossed hips handsOnHead facepalm thinking heart slump kick gk lift presenting thumbsUp kneel pray salute shush pointSky badgeKiss handshake hug sign airplane kneeSlide slide bicycle defiant`
Looping: `run walk dribble celebrateRun wave jump celebrate spin talk angryTalk laugh cry breathe`
One-shot actions (start them at the beat, they get motion trails): `shoot header dive signContract`
Pose changes blend with overshoot + anticipation dip; a blink fires on every expression change.
Contact poses use arm IK (`ik: [x, y, z]` on an arm = hand target relative to the top of the neck, chest frame,
y down, z forward): `facepalm handsOnHead thinking shush lift` always land the hand on the face/head/chin/lips
or above the head, whatever the character's height. Use the same field for new contact poses.
`lift` + `hold: 'trophy'` = trophy gripped by its base between both fists above the head.

## Expressions (`acts[].expr`)
`neutral calm happy joy laugh grin smug sly smirk angry furious shock scared sad cry worried determined focused confused thinking dread bored shout love embarrassed disgust`

## Camera (2D shots)
Keys interpolate (`ease`: `linear in out inOut back elastic snap`). Framing presets on an actor:
`wide full ms mcu cu ecu two` (`two` needs `on: [a, b]`). Explicit `x y zoom rot` override the preset.

## Props, FX, UI
Props: `{type:'ball', path:[{t,x,y,scale?,arc?}], size, spin, trail}` (`arc` = parabola height in px for that flight) ·
`{type:'trophy'|'ballondor'|'contract'|'phone'|'medal'|'boot', x, y, scale, t, pop, float, glow}`
FX: `rays warm cool drama sepia letterbox novignette nograin` · `{type:'flash'|'impact'|'confetti'|'speedLines'|'fadeIn'|'fadeOut', t, dur, colors}`
UI: `title stamp stat score headline lowerThird counter versus` (see `src/engine/ui/Overlays.tsx`).

## Tools
- `node scripts/qa.mjs [Id]` — static QA (seconds): UI/captions over faces = ERROR; cut faces, overlapping heads, same framing twice, fast lines = WARN.
- `node scripts/contact-sheet.mjs Id --per-shot 2 --scale 0.3 [--shots 3,5]` → `out/Id-sheet.jpg`.
- `npx remotion render src/index.ts Id out/Id.mp4` · `npm run studio` for live preview.
