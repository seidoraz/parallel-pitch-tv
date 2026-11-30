import type {Kit} from './character/types';
import type {ExprName} from '../rig/expressions';
import {KITS} from '../cast';
import {pickFlyover, pickPlayerCam, type CamMove, type FlyStyle, type PlayerCam} from '../world/camPaths';
import type {ActorSpec, Shot} from './types';
import type {UiSpec} from './ui/Overlays';

/**
 * Scene macros: one call = one or more finished, directed shots.
 * Every macro accepts `patch` to override any field of the main shot.
 * Coordinates are for the vertical 1080×1920 format.
 */

type K = string | Kit;
type Base = {say?: string; patch?: Partial<Shot>};
const STUDIO = {type: 'studio' as const};

/* 1. Drone flyover / establishing shot over a 3D stadium */
export const flyover = (
	o: Base & {stadium: string; time?: 'day' | 'dusk' | 'night'; crowd?: number; crowdColors?: string[]; move?: CamMove; style?: FlyStyle; seed?: string; dur?: number; title?: string; sub?: string; stamp?: string; place?: string},
): Shot => ({
	dur: o.dur ?? 3.6,
	set: STUDIO,
	arena: {stadium: o.stadium, time: o.time ?? 'day', crowd: o.crowd ?? 0.85, crowdColors: o.crowdColors, cam: o.move ?? pickFlyover(o.style ?? 'auto', o.seed ?? `${o.stadium}|${o.say ?? ''}|${o.title ?? ''}`)},
	ui: [
		...(o.title ? [{type: 'title', text: o.title, sub: o.sub, t: 0.3, y: 260} as UiSpec] : []),
		...(o.stamp ? [{type: 'stamp', text: o.stamp, t: 0.2, y: 1200, x: 760} as UiSpec] : []),
		...(o.place ? [{type: 'lowerThird', text: o.place, t: 0.5, dur: 2.6} as UiSpec] : []),
	],
	say: o.say,
	transition: 'fade',
	fx: ['warm'],
	...o.patch,
});

/* 2. Press conference: speaker behind the table */
export const pressConference = (o: Base & {who: string; kit?: K; expr?: ExprName; color?: string; logo?: string; hold?: ActorSpec['hold']; dur?: number}): Shot => ({
	dur: o.dur ?? 3.4,
	set: {type: 'press', color: o.color ?? '#14264f', logo: o.logo ?? 'PPTV'},
	actors: [{who: o.who, kit: o.kit ?? 'auto', x: 540, hold: o.hold, acts: [{t: 0, pose: 'talk', expr: o.expr ?? 'smug'}, {t: 1.6, pose: 'presenting', expr: o.expr ?? 'happy'}]}],
	camera: [
		{t: 0, frame: 'mcu', on: o.who},
		{t: o.dur ?? 3.4, frame: 'cu', on: o.who},
	],
	say: o.say,
	speaker: o.who,
	fx: [{type: 'flash', t: 0.6, dur: 0.15}, {type: 'flash', t: 1.9, dur: 0.12}],
	transition: 'whip',
	...o.patch,
});

/* 3. Contract signing: signing at a desk, then the grin */
export const contractSigning = (o: Base & {who: string; kit?: K; witness?: string; witnessKit?: K; year?: string; say2?: string}): Shot[] => [
	{
		dur: 3.0,
		set: {type: 'locker', color: '#2a1d16', shirt: typeof o.kit === 'object' ? o.kit.shirt : (KITS[o.kit ?? 'tracksuit']?.shirt ?? '#7a5a3a'), shirt2: typeof o.kit === 'object' ? o.kit.shirt2 : KITS[o.kit ?? 'tracksuit']?.numberColor},
		actors: [
			{who: o.who, kit: o.kit ?? 'tracksuit', x: 540, hold: 'contract', acts: [{t: 0, pose: 'signContract', expr: 'focused', look: [0.2, 0.6]}, {t: 2.1, pose: 'presenting', expr: 'grin'}]},
			...(o.witness ? [{who: o.witness, kit: o.witnessKit ?? 'auto', x: 860, y: 1600, scale: 1.35, turn: -0.4, acts: [{t: 0, pose: 'hips' as const, expr: 'happy' as const, look: [-0.8, 0.2] as [number, number]}, {t: 2.1, pose: 'handshake' as const, expr: 'joy' as const}]} as ActorSpec] : []),
		],
		camera: o.witness
			? [
					{t: 0, frame: 'two', on: [o.who, o.witness]},
					{t: 3.0, frame: 'two', on: [o.who, o.witness], zoom: 1.0},
				]
			: [
					{t: 0, frame: 'ms', on: o.who},
					{t: 3.0, frame: 'mcu', on: o.who},
				],
		ui: o.year ? [{type: 'stamp', text: o.year, t: 0.2}] : [],
		say: o.say,
		transition: 'whip',
		...o.patch,
	},
	{
		dur: 2.2,
		set: {type: 'bokeh', time: 'night'},
		actors: [{who: o.who, kit: o.kit ?? 'tracksuit', x: 540, acts: [{t: 0, pose: 'confident', expr: 'grin', look: [0, 0]}, {t: 1.0, pose: 'thumbsUp', expr: 'sly'}]}],
		camera: [
			{t: 0, frame: 'mcu', on: o.who},
			{t: 2.2, frame: 'cu', on: o.who},
		],
		fx: [{type: 'flash', t: 0.1, dur: 0.2}],
		say: o.say2,
		transition: 'zoom',
	},
];

/* 4. Goal sequence: 3D follow run → strike → keeper beaten → celebration */
export const goalSequence = (
	o: Base & {
		scorer: string;
		kit: K;
		number?: number | string;
		keeper?: string;
		keeperKit?: K;
		/** defenders' kit */
		oppKit?: K;
		stadium?: string;
		time?: 'day' | 'dusk' | 'night';
		crowdColors?: string[];
		celebrate?: 'kneeSlide' | 'airplane' | 'shush' | 'pointSky' | 'badgeKiss' | 'armsUp' | 'jump' | 'celebrate';
		/** camera for the 3D run: follow | track | frontal | lowChase | orbit | high | goalCam | auto (seeded) */
		runCam?: PlayerCam | 'auto';
		lines?: [string?, string?, string?, string?];
	},
): Shot[] => {
	const L = o.lines ?? [];
	const st = {type: 'stadium' as const, time: o.time === 'day' ? 'day' : o.time === 'dusk' ? 'dusk' : 'night', crowd: o.crowdColors, hype: 1, flashes: 3};
	return [
		{
			dur: 2.6,
			set: STUDIO,
			arena: {
				stadium: o.stadium ?? 'oldtrafford',
				time: o.time ?? 'night',
				crowd: 0.9,
				crowdColors: o.crowdColors,
				cam: pickPlayerCam(o.runCam ?? 'auto', `${o.scorer}|${(o.lines ?? []).join('|')}`),
				players: [
					{who: o.scorer, kit: o.kit, number: o.number, path: [{t: 0, at: [-5, 8]}, {t: 2.6, at: [26, 2]}], pose: 'dribble', expr: 'determined'},
					...lineups({kit: o.kit, formation: '433', shift: 18}, {kit: o.oppKit ?? 'chelsea2005', formation: '442', keeperKit: o.keeperKit ?? 'gkGreen', shift: -2}, [], 2.6)
						.filter((m) => !(m.path[0].at[0] < 2 && Math.abs(m.path[0].at[1] - 8) < 16))
						.map((m) => ({...m, pose: m.who === 'keeper' ? 'gk' : undefined})),
				],
				ball: [
					{t: 0, at: [-4, 0.11, 8]},
					{t: 2.6, at: [27, 0.11, 2]},
				],
			},
			say: L[0],
			transition: 'cut',
		},
		{
			dur: 1.6,
			set: {...st, area: 'box'},
			actors: [{who: o.scorer, kit: o.kit, number: o.number, x: 470, scale: 1.7, acts: [{t: 0, pose: 'shoot', expr: 'shout'}]}],
			props: [
				{
					type: 'ball',
					size: 30,
					path: [
						{t: 0, x: 640, y: 1640},
						{t: 0.4, x: 640, y: 1640},
						{t: 0.75, x: 1500, y: 900, ease: 'out', scale: 0.5, arc: 160},
					],
				},
			],
			camera: [
				{t: 0, frame: 'full', on: o.scorer},
				{t: 0.4, frame: 'ms', on: o.scorer, ease: 'snap'},
				{t: 1.6, frame: 'mcu', on: o.scorer},
			],
			shake: [{t: 0.4, amt: 1.3}],
			fx: [{type: 'speedLines', t: 0.36, dur: 0.8}, {type: 'impact', t: 0.4}],
			speed: 0.8,
			transition: 'cut',
			say: L[1],
		},
		{
			dur: 1.7,
			set: {...st, hype: 0.6, goal: true, netHit: 0.55},
			actors: [{who: o.keeper ?? 'keeper', kit: o.keeperKit ?? 'gkGreen', x: 500, y: 1600, scale: 0.64, acts: [{t: 0, pose: 'gk', expr: 'focused'}, {t: 0.18, pose: 'dive', expr: 'scared'}]}],
			props: [{type: 'ball', size: 46, path: [{t: 0, x: 420, y: 1900, scale: 1.6}, {t: 0.55, x: 1000, y: 1250, ease: 'out', scale: 0.55, arc: 120}, {t: 0.9, x: 990, y: 1540, ease: 'in', scale: 0.5}]}],
			camera: [
				{t: 0, x: 540, y: 1330, zoom: 1.12},
				{t: 1.7, x: 600, y: 1330, zoom: 1.24},
			],
			fx: [],
			shake: [{t: 0.5, amt: 0.8}],
			transition: 'whip',
			say: L[2],
		},
		{
			dur: 2.8,
			set: {type: 'bokeh', time: o.time === 'day' ? 'day' : 'night', crowd: o.crowdColors},
			actors: [{who: o.scorer, kit: o.kit, number: o.number, x: 540, acts: [{t: 0, pose: o.celebrate ?? 'kneeSlide', expr: 'joy', look: [0, -0.4]}, {t: 1.5, expr: 'laugh'}]}],
			camera: [
				{t: 0, x: 540, y: 1180, zoom: 1.3},
				{t: 2.8, x: 540, y: 1200, zoom: 1.5},
			],
			fx: [{type: 'confetti', t: 0, colors: o.crowdColors}],
			ui: [{type: 'title', text: 'GOAL!', t: 0.1, dur: 1.4, y: 210}],
			transition: 'flash',
			say: L[3],
			...o.patch,
		},
	];
};

/* 5. Rival reacting badly (close-up, glitch, dark grade) */
export const rivalReaction = (o: Base & {who: string; kit: K; expr?: ExprName; dur?: number}): Shot => ({
	dur: o.dur ?? 2.6,
	set: {type: 'bokeh', time: 'dusk'},
	actors: [{who: o.who, kit: o.kit, x: 540, acts: [{t: 0, pose: 'crossed', expr: o.expr ?? 'angry', look: [-0.5, 0]}, {t: 1.3, pose: 'facepalm', expr: 'dread', look: [0, 0.3]}]}],
	camera: [
		{t: 0, frame: 'cu', on: o.who},
		{t: o.dur ?? 2.6, frame: 'ecu', on: o.who, ease: 'in'},
	],
	fx: ['drama'],
	transition: 'glitch',
	say: o.say,
	...o.patch,
});

/* 6. Trophy lift with team-mates, score bug and confetti */
export const trophyLift = (o: Base & {who: string; kit: K; number?: number | string; mates?: {who: string; number?: number | string}[]; score?: {home: string; away: string; hs: number; as: number; minute?: string; homeColor?: string; awayColor?: string}; crowdColors?: string[]; time?: 'day' | 'dusk' | 'night'; board?: string}): Shot => {
	const mates = o.mates ?? [];
	return {
		dur: 3.4,
		set: {type: 'stadium', time: o.time ?? 'night', crowd: o.crowdColors, hype: 1, flashes: 4, board: o.board},
		actors: [
			...(mates[0] ? [{who: mates[0].who, kit: o.kit, number: mates[0].number, x: 230, y: 1620, scale: 1.3, acts: [{t: 0, pose: 'armsUp' as const, expr: 'joy' as const}]}] : []),
			...(mates[1] ? [{who: mates[1].who, kit: o.kit, number: mates[1].number, x: 850, y: 1620, scale: 1.3, acts: [{t: 0, pose: 'jump' as const, expr: 'laugh' as const}]}] : []),
			{who: o.who, kit: o.kit, number: o.number, x: 540, y: 1720, scale: 1.55, hold: 'trophy', acts: [{t: 0, pose: 'lift', expr: 'laugh', look: [0, -1]}]},
		],
		props: [],
		camera: [
			{t: 0, x: 540, y: 1150, zoom: 1.05},
			{t: 3.4, x: 540, y: 1100, zoom: 1.25},
		],
		ui: o.score ? [{type: 'score', ...o.score, t: 0.2}] : [],
		fx: [{type: 'confetti', t: 0.2, colors: o.crowdColors}],
		transition: 'flash',
		say: o.say,
		...o.patch,
	};
};

/* 7. Stat card reveal */
export const statReveal = (o: Base & {who: string; kit: K; number?: number | string; title?: string; rows: [string, string | number][]; color?: string; rim?: string}): Shot => ({
	dur: 3.2,
	set: {type: 'studio', color: o.color ?? '#3b1f6e', rim: o.rim ?? '#ffd23f'},
	actors: [{who: o.who, kit: o.kit, number: o.number, x: 540, scale: 1.8, acts: [{t: 0, pose: 'hips', expr: 'smug', look: [0, -0.4]}, {t: 1.6, pose: 'thumbsUp', expr: 'grin', look: [0, 0]}]}],
	camera: [
		{t: 0, x: 540, y: 1040, zoom: 1.0},
		{t: 3.2, x: 540, y: 1060, zoom: 1.06},
	],
	ui: [{type: 'stat', title: o.title ?? 'ALT TIMELINE', rows: o.rows, t: 0.15, y: 150}],
	transition: 'whip',
	say: o.say,
	...o.patch,
});

/* 8. Question to the viewer (outro) */
export const question = (o: Base & {who: string; kit: K; number?: number | string; dur?: number}): Shot => ({
	dur: o.dur ?? 3.6,
	set: {type: 'bokeh', time: 'night'},
	actors: [{who: o.who, kit: o.kit, number: o.number, x: 540, acts: [{t: 0, pose: 'pointViewer', expr: 'sly', look: [0, 0.1]}, {t: 2.2, pose: 'shrug', expr: 'happy'}]}],
	camera: [
		{t: 0, frame: 'ms', on: o.who},
		{t: o.dur ?? 3.6, frame: 'mcu', on: o.who},
	],
	say: o.say,
	speaker: o.who,
	transition: 'zoom',
	fx: [{type: 'fadeOut', dur: 0.4}],
	...o.patch,
});

/* Formations: [x, z] for a team attacking toward +x (own goal at x = -52.5). */
export const FORMATIONS: Record<string, [number, number][]> = {
	'433': [[-48, 0], [-34, -24], [-36, -8], [-36, 8], [-34, 24], [-18, -14], [-20, 0], [-18, 14], [-4, -22], [-2, 0], [-4, 22]],
	'442': [[-48, 0], [-34, -24], [-36, -8], [-36, 8], [-34, 24], [-18, -24], [-20, -8], [-20, 8], [-18, 24], [-4, -8], [-4, 8]],
	'4231': [[-48, 0], [-34, -24], [-36, -8], [-36, 8], [-34, 24], [-24, -8], [-24, 8], [-10, -20], [-10, 0], [-10, 20], [-2, 0]],
	'352': [[-48, 0], [-36, -14], [-38, 0], [-36, 14], [-20, -28], [-22, -10], [-24, 0], [-22, 10], [-20, 28], [-4, -8], [-4, 8]],
};
const EXTRAS = ['extra1', 'extra2', 'extra3', 'extra4', 'extra5', 'extra6', 'extra7', 'extra8'];

type TeamSpec = {kit: K; formation?: keyof typeof FORMATIONS | string; keeperKit?: K; shift?: number};
type Mover = {who: string; kit: K; number?: number | string; path: {t: number; at: [number, number]}[]};

/** Full 11 v 11 with drifting positions; named movers replace the nearest slot of their team. */
export const lineups = (home: TeamSpec, away: TeamSpec | undefined, movers: Mover[], dur: number): Mover[] => {
	const out: Mover[] = [...movers];
	const team = (T: TeamSpec, side: 1 | -1, seed: number) => {
		const pos = (FORMATIONS[T.formation ?? '433'] ?? FORMATIONS['433']).map(([x, z]) => [(x + (T.shift ?? 0)) * side, z * side] as [number, number]);
		const taken = new Set<number>();
		for (const m of movers) {
			if (m.kit !== T.kit) continue;
			const s0 = m.path[0].at;
			let best = -1;
			let bd = 1e9;
			pos.forEach((p, i) => {
				const d = Math.hypot(p[0] - s0[0], p[1] - s0[1]);
				if (!taken.has(i) && i > 0 && d < bd) {
					bd = d;
					best = i;
				}
			});
			if (best >= 0) taken.add(best);
		}
		const used = new Set(movers.filter((m) => m.kit === T.kit).map((m) => String(m.number)));
		let nextNo = 2;
		const near = (q: [number, number]) => movers.some((m) => m.path.some((k) => Math.hypot(k.at[0] - q[0], k.at[1] - q[1]) < 7));
		pos.forEach((p0, i) => {
			let p = p0;
			if (taken.has(i)) return;
			// keep generated players clear of the named movers' runs (no overlapping tokens)
			for (let tries = 0; tries < 4 && near(p); tries++) p = [p[0] - side * 5, p[1] + (p[1] >= 0 ? 6 : -6)];
			let no = 1;
			if (i > 0) {
				while (used.has(String(nextNo))) nextNo++;
				no = nextNo++;
			}
			const dx = Math.sin(seed + i * 1.7) * 3 + side * 4;
			const dz = Math.cos(seed + i * 2.3) * 2;
			out.push({
				who: i === 0 ? 'keeper' : EXTRAS[(i + seed) % EXTRAS.length],
				kit: i === 0 ? (T.keeperKit ?? (side > 0 ? 'gkYellow' : 'gkGreen')) : T.kit,
				number: no,
				path: [
					{t: 0, at: p},
					{t: dur, at: [p[0] + dx, p[1] + dz]},
				],
			});
		});
	};
	team(home, 1, 1);
	if (away) team(away, -1, 4);
	return out;
};

/* 9. Tactics board: top-down 3D pitch, full teams as kit tokens, named movers + ball */
export const tactics = (
	o: Base & {stadium?: string; home?: TeamSpec; away?: TeamSpec; players: Mover[]; ball?: {t: number; at: [number, number, number]}[]; dur?: number},
): Shot => {
	const d = o.dur ?? 3.4;
	const all = o.home ? lineups(o.home, o.away, o.players, d) : o.players;
	return {
		dur: d,
		set: STUDIO,
		arena: {stadium: o.stadium ?? 'campnou', time: 'day', crowd: 0.7, cam: {type: 'topdown', height: 82, zoomTo: 0.88}, players: all, ball: o.ball},
		transition: 'zoom',
		say: o.say,
		...o.patch,
	};
};

/* 10. Versus card: two players face off */
export const versus = (o: Base & {left: {who: string; kit: K; number?: number | string}; right: {who: string; kit: K; number?: number | string}; leftName?: string; rightName?: string; color?: string}): Shot => ({
	dur: 3.0,
	set: {type: 'studio', color: o.color ?? '#5a1220', rim: '#ffd23f'},
	actors: [
		{id: 'L', who: o.left.who, kit: o.left.kit, number: o.left.number, x: 300, y: 1700, turn: 0.45, acts: [{t: 0, pose: 'crossed', expr: 'smug', look: [0.8, 0]}, {t: 1.5, pose: 'pointViewer', expr: 'sly'}]},
		{id: 'R', who: o.right.who, kit: o.right.kit, number: o.right.number, x: 780, y: 1700, turn: -0.45, acts: [{t: 0, pose: 'hips', expr: 'determined', look: [-0.8, 0]}, {t: 1.5, pose: 'defiant', expr: 'angry'}]},
	],
	camera: [
		{t: 0, x: 540, y: 1180, zoom: 1.0},
		{t: 3, x: 540, y: 1200, zoom: 1.08},
	],
	ui: [{type: 'versus', left: o.leftName ?? '', right: o.rightName ?? '', t: 0.1}],
	transition: 'flash',
	say: o.say,
	...o.patch,
});
