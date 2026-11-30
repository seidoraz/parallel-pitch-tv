import type {Kit, Look} from './character/types';
import type {ExprName as ExpressionName} from '../rig/expressions';
import type {PoseName3 as PoseName} from '../rig/poses';
import type {FxSpec} from './fx/Fx';
import type {PropSpec} from './props';
import type {SetName} from './sets';
import type {UiSpec} from './ui/Overlays';
import type {EaseName} from './util';
import type {CamMove} from '../world/camPaths';

/** A change of pose / expression / gaze at time t (seconds, shot-local). */
export type Act = {
	t: number;
	pose?: PoseName;
	expr?: ExpressionName;
	/** gaze, -1..1 each */
	look?: [number, number];
	/** head turn -1..1 (fake 3/4 view) */
	turn?: number;
	facing?: 1 | -1;
};

export type Move = {t: number; x?: number; y?: number; scale?: number; ease?: EaseName};

export type ActorSpec = {
	/** id used by camera `on`, `speaker`, etc. Defaults to `who` if it's a string. */
	id?: string;
	/** key in CAST or an inline Look */
	who: string | Look;
	/** key in KITS or an inline Kit; number can be overridden with `number` */
	kit: string | Kit;
	number?: number | string;
	x: number;
	/** feet position; defaults to the set's floor */
	y?: number;
	/** default 1.5 */
	scale?: number;
	facing?: 1 | -1;
	turn?: number;
	moves?: Move[];
	acts?: Act[];
	/** time ranges (s) when the mouth moves. `speaker` on the shot fills this automatically. */
	talk?: [number, number][];
	/** name tag above the head; true = cast name */
	tag?: boolean | string;
	tagColor?: string;
	/** object in the right hand */
	hold?: 'trophy' | 'ballondor' | 'contract' | 'phone' | 'medal' | 'ball';
	/** slide in from off-screen */
	enter?: {from: 'left' | 'right' | 'bottom' | 'top'; at?: number; dur?: number};
	exit?: {to: 'left' | 'right' | 'bottom'; at: number; dur?: number};
};

export type Framing = 'wide' | 'full' | 'ms' | 'mcu' | 'cu' | 'ecu' | 'two';

export type CamKey = {
	t: number;
	/** framing preset relative to actor `on` (or two actors for 'two') */
	frame?: Framing;
	on?: string | [string, string];
	x?: number;
	y?: number;
	zoom?: number;
	rot?: number;
	ease?: EaseName;
};

export type ShakeKey = {t: number; amt: number; dur?: number};

export type ArenaSpec = {
	stadium: string;
	time?: 'day' | 'dusk' | 'night';
	/** 0..1 seats filled */
	crowd?: number;
	crowdColors?: string[];
	cam: CamMove;
	players?: {who: string; kit: string | Kit; number?: number | string; path: {t: number; at: [number, number]}[]; pose?: string; expr?: string}[];
	ball?: {t: number; at: [number, number, number]}[];
	/** keep the ball at the lead dribbler's feet (default true when the first player dribbles/runs) */
	ballAtFeet?: boolean;
};

export type Shot = {
	/** seconds */
	dur: number;
	/** 2D set (ignored when `arena` is given) */
	set: {type: SetName; [k: string]: unknown};
	/** 3D stadium shot with a flying camera (drone orbit, dive, flyover, top-down, follow) */
	arena?: ArenaSpec;
	actors?: ActorSpec[];
	camera?: CamKey[];
	/** constant shake amount, or timed hits */
	shake?: number | ShakeKey[];
	/** subtle always-on camera drift (0 = locked off). Default 0.6 */
	handheld?: number;
	props?: PropSpec[];
	fx?: FxSpec[];
	ui?: UiSpec[];
	/** caption / voice line for this shot */
	say?: string;
	/** actor id whose mouth moves while `say` is spoken */
	speaker?: string;
	/** when `say` starts inside the shot (s). Default 0.15 */
	sayAt?: number;
	/** how this shot appears */
	transition?: 'cut' | 'flash' | 'whip' | 'fade' | 'zoom' | 'glitch';
	sfx?: {t: number; src: string; volume?: number}[];
	/** characters animate on twos (15 fps, hand-drawn feel). Default true */
	twos?: boolean;
	/** time-warp: 0.5 = slow motion for the whole shot */
	speed?: number;
};

export type Episode = {
	id: string;
	title: string;
	format?: 'vertical' | 'horizontal';
	fps?: number;
	shots: Shot[];
	/** caption highlight colour */
	accent?: string;
	captions?: boolean;
	/** optional real voiceover + word timings (seconds, episode-global) */
	audio?: {voice?: string; music?: string; musicVolume?: number};
	words?: {w: string; s: number; e: number}[];
};
