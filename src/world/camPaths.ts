import {vlerp, type Cam3, type V} from './math3d';

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
type EaseN = 'linear' | 'inOut' | 'out' | 'in' | 'expoOut' | 'whip';
const ease = (t: number, e: EaseN = 'inOut') => {
	const x = clamp01(t);
	switch (e) {
		case 'linear':
			return x;
		case 'out':
			return 1 - Math.pow(1 - x, 3);
		case 'in':
			return x * x * x;
		case 'expoOut':
			return x === 1 ? 1 : 1 - Math.pow(2, -9 * x);
		case 'whip':
			return 1 - Math.pow(1 - x, 4.5);
		default:
			return x * x * (3 - 2 * x);
	}
};
const D = Math.PI / 180;
const smoothNoise = (seed: number, t: number) => Math.sin(t * 1.3 + seed) * 0.5 + Math.sin(t * 2.7 + seed * 2.1) * 0.3 + Math.sin(t * 5.1 + seed * 3.3) * 0.2;

/**
 * Camera moves for 3D arena shots. Distances in metres, angles in degrees
 * (0° = camera on the +z / south side looking north). Every move accepts:
 *  - `pace`: easing ('inOut' | 'out' | 'expoOut' | 'whip' | 'linear')
 *  - `wobble`: drone hand-feel 0..2 (default 1), `bank`: roll on turns (default on)
 */
type Common = {fov?: number; pace?: EaseN; wobble?: number; bank?: boolean};
export type CamMove = Common &
	(
		| {type: 'orbit'; radius?: number; height?: number; from?: number; to?: number; target?: V; heightTo?: number; radiusTo?: number}
		| {type: 'dive'; from?: number}
		| {type: 'crane'; side?: number}
		| {type: 'flyover'; height?: number; angle?: number}
		| {type: 'topdown'; height?: number; rotate?: number; zoomTo?: number}
		| {type: 'follow'; who?: string; dist?: number; height?: number; side?: number}
		| {type: 'player'; style: PlayerCam; side?: number}
		| {type: 'spiral'; from?: number; turn?: number; height?: number; heightTo?: number; radius?: number; radiusTo?: number}
		| {type: 'reveal'; angle?: number}
		| {type: 'skim'; angle?: number}
		| {type: 'rise'; angle?: number}
		| {type: 'dolly'; angle?: number; height?: number}
		| {type: 'swoop'; from?: number; to?: number}
		| {type: 'keys'; keys: {t: number; pos: V; target: V; fov?: number; ease?: EaseN}[]}
		| {type: 'static'; pos: V; target: V}
	);

export type PlayerCam = 'follow' | 'track' | 'frontal' | 'lowChase' | 'orbit' | 'high' | 'goalCam';

const around = (a: number, r: number, h: number): V => [Math.sin(a * D) * r, h, Math.cos(a * D) * r];

const base = (m: CamMove, t: number, d: number, f?: {pos: V; heading: number}): Cam3 & {yawSpeed?: number} => {
	const k = t / Math.max(0.01, d);
	switch (m.type) {
		case 'orbit': {
			const e = ease(k, m.pace ?? 'inOut');
			const a0 = m.from ?? -30;
			const a1 = m.to ?? 25;
			const a = a0 + (a1 - a0) * e;
			const r = (m.radius ?? 170) + ((m.radiusTo ?? m.radius ?? 170) - (m.radius ?? 170)) * e;
			const h = (m.height ?? 95) + ((m.heightTo ?? m.height ?? 95) - (m.height ?? 95)) * e;
			const tg = m.target ?? [0, 0, 0];
			const pos: V = [tg[0] + Math.sin(a * D) * r, h, tg[2] + Math.cos(a * D) * r];
			const look: V = [tg[0] - Math.sin(a * D) * 28, 0, tg[2] - Math.cos(a * D) * 28];
			const de = ease(k + 0.01, m.pace ?? 'inOut') - e;
			return {pos, target: look, fov: m.fov ?? 48, yawSpeed: ((a1 - a0) * de) / 0.01 / Math.max(1, d)};
		}
		case 'spiral': {
			const e = ease(k, m.pace ?? 'inOut');
			const a = (m.from ?? 40) + (m.turn ?? 200) * e;
			const r = (m.radius ?? 230) + ((m.radiusTo ?? 95) - (m.radius ?? 230)) * e;
			const h = (m.height ?? 190) + ((m.heightTo ?? 34) - (m.height ?? 190)) * e;
			return {pos: around(a, r, h), target: around(a + 180, 25 * (1 - e), 0), fov: m.fov ?? 50, yawSpeed: (m.turn ?? 200) / Math.max(1, d)};
		}
		case 'dive': {
			const a = (m.from ?? 20) * D;
			const e = ease(k, m.pace ?? 'inOut');
			const p0: V = [Math.sin(a) * 260, 240, Math.cos(a) * 260];
			const p1: V = [Math.sin(a) * 40, 6, Math.cos(a) * 40];
			return {pos: vlerp(p0, p1, e), target: vlerp([0, 0, 0], [-Math.sin(a) * 20, 3, -Math.cos(a) * 20], e), fov: m.fov ?? 50};
		}
		case 'reveal': {
			const a = m.angle ?? 10;
			const e = ease(k, m.pace ?? 'out');
			const pos = around(a, 150 - 30 * e, 22 + 70 * e);
			const tgt = vlerp(around(a, 60, 34), [0, 0, 0], ease(k * 1.2, 'inOut'));
			return {pos, target: tgt, fov: m.fov ?? 52};
		}
		case 'skim': {
			const a = m.angle ?? -15;
			const e = ease(k, m.pace ?? 'whip');
			const pos = vlerp(around(a, 105, 30), around(a, 25, 9), e);
			return {pos, target: vlerp(around(a, 20, 0), around(a + 180, 40, 1), e), fov: m.fov ?? 62};
		}
		case 'rise': {
			const a = m.angle ?? 0;
			const e = ease(k, m.pace ?? 'expoOut');
			return {pos: vlerp(around(a, 22, 2), around(a, 150, 240), e), target: vlerp([0, 1, 0], [0, 0, -20], e), fov: m.fov ?? 55};
		}
		case 'dolly': {
			const a = m.angle ?? 0;
			const e = ease(k, m.pace ?? 'inOut');
			const dist = 300 - 130 * e;
			const fov = (2 * Math.atan(Math.tan((30 * D) / 2) * (300 / dist))) / D;
			return {pos: around(a, dist, (m.height ?? 110) * (dist / 360) + 60), target: [0, 0, 0], fov};
		}
		case 'swoop': {
			const e = ease(k, m.pace ?? 'inOut');
			const a0 = m.from ?? -70;
			const a1 = m.to ?? 70;
			const a = a0 + (a1 - a0) * e;
			const h = 150 - 65 * Math.sin(e * Math.PI);
			const r = 205 - 45 * Math.sin(e * Math.PI);
			return {pos: around(a, r, h), target: [0, 0, 0], fov: m.fov ?? 50, yawSpeed: (a1 - a0) / Math.max(1, d)};
		}
		case 'crane': {
			const s = m.side ?? 1;
			const e = ease(k, m.pace ?? 'inOut');
			// rises inside the bowl: from pitch level up over the lower tier, stands stay in frame
			return {pos: [0, 1.7 + 34 * e, s * (30 + 26 * e)], target: [0, 1.5 + 4 * e, -s * 18 * e], fov: m.fov ?? 58};
		}
		case 'flyover': {
			const a = (m.angle ?? 0) * D;
			const x = -220 + 440 * ease(k, m.pace ?? 'linear');
			const h = m.height ?? 75;
			const dir: V = [Math.cos(a), 0, Math.sin(a)];
			return {pos: [dir[0] * x, h, dir[2] * x + 30], target: [dir[0] * (x + 120), 0, dir[2] * (x + 120)], fov: m.fov ?? 55};
		}
		case 'topdown': {
			const h = (m.height ?? 80) * (1 + ((m.zoomTo ?? 1) - 1) * ease(k));
			const r = (m.rotate ?? 0) * D * k + Math.PI / 2;
			return {pos: [Math.sin(r) * 0.01, h, Math.cos(r) * 0.01], target: [0, 0, 0], fov: m.fov ?? 50};
		}
		case 'follow': {
			const ft = f ?? {pos: [0, 0, 0] as V, heading: 0};
			const dist = m.dist ?? 7.5;
			const hh = m.height ?? 2.8;
			const side = m.side ?? 0.45;
			const hx = Math.cos(ft.heading * D);
			const hz = Math.sin(ft.heading * D);
			return {pos: [ft.pos[0] - hx * dist - hz * dist * side, hh, ft.pos[2] - hz * dist + hx * dist * side], target: [ft.pos[0] + hx * 4, 1.0, ft.pos[2] + hz * 4], fov: m.fov ?? 46};
		}
		case 'player': {
			// cameras built around the first arena player (position + heading)
			const ft = f ?? {pos: [0, 0, 0] as V, heading: 0};
			const hx = Math.cos(ft.heading * D);
			const hz = Math.sin(ft.heading * D);
			const sd = m.side ?? 1;
			const P = ft.pos;
			const ahead = (dd: number, lat: number, h: number): V => [P[0] + hx * dd - hz * lat, h, P[2] + hz * dd + hx * lat];
			switch (m.style) {
				case 'track':
					return {pos: ahead(-0.5 + 1.2 * k, 6.2 * sd, 1.5), target: ahead(0.4, 0, 0.85), fov: m.fov ?? 42};
				case 'frontal':
					return {pos: ahead(6 - 1.2 * k, 1.0 * sd, 1.6), target: ahead(0, 0, 0.85), fov: m.fov ?? 42};
				case 'lowChase':
					return {pos: ahead(-4.2, 1.0 * sd, 0.75), target: ahead(0.8, 0, 0.75), fov: m.fov ?? 60};
				case 'orbit': {
					const a = (-150 + 130 * ease(k)) * D * sd;
					const c = Math.cos(a);
					const sn = Math.sin(a);
					return {pos: [P[0] + (hx * c - hz * sn) * 5.6, 1.9, P[2] + (hz * c + hx * sn) * 5.6], target: ahead(0.2, 0, 0.85), fov: m.fov ?? 44, yawSpeed: 130 * sd};
				}
				case 'high':
					return {pos: ahead(-6.5, 2.5 * sd, 5.2), target: ahead(0.5, 0, 0.6), fov: m.fov ?? 44};
				case 'goalCam': {
					const gx = Math.sign(hx || 1) * 61;
					return {pos: [gx + Math.sign(gx) * 3, 5.5, -P[2] * 0.15 + 2], target: [Math.sign(gx) * 46, 0.4, P[2] * 0.3], fov: m.fov ?? 44};
				}
				default: {
					return {pos: ahead(-5.2, -2.4 * sd, 1.9), target: ahead(0.6, 0, 0.85), fov: m.fov ?? 42};
				}
			}
		}
		case 'keys': {
			const ks = m.keys;
			if (t <= ks[0].t) return {pos: ks[0].pos, target: ks[0].target, fov: ks[0].fov ?? 50};
			for (let i = 0; i < ks.length - 1; i++)
				if (t <= ks[i + 1].t) {
					const e = ease((t - ks[i].t) / (ks[i + 1].t - ks[i].t), ks[i + 1].ease ?? 'inOut');
					return {pos: vlerp(ks[i].pos, ks[i + 1].pos, e), target: vlerp(ks[i].target, ks[i + 1].target, e), fov: (ks[i].fov ?? 50) + ((ks[i + 1].fov ?? 50) - (ks[i].fov ?? 50)) * e};
				}
			const l = ks[ks.length - 1];
			return {pos: l.pos, target: l.target, fov: l.fov ?? 50};
		}
		case 'static':
			return {pos: m.pos, target: m.target, fov: m.fov ?? 50};
	}
};

/** Camera at shot time t, with drone wobble and banking on turns. */
export const camAt = (m: CamMove, t: number, d: number, followTarget?: {pos: V; heading: number}): Cam3 => {
	const c = base(m, t, d, followTarget);
	const w = m.wobble ?? (m.type === 'topdown' || m.type === 'static' ? 0 : 1);
	const amp = w * (0.25 + Math.min(1.6, c.pos[1] / 90));
	const pos: V = [c.pos[0] + smoothNoise(1, t) * amp, c.pos[1] + smoothNoise(2, t * 0.8) * amp * 0.6, c.pos[2] + smoothNoise(3, t) * amp];
	const bank = m.bank === false ? 0 : Math.max(-9, Math.min(9, -(c.yawSpeed ?? 0) * 0.08));
	return {pos, target: c.target, fov: c.fov, roll: bank + smoothNoise(4, t * 0.6) * 0.9 * w};
};

/* ------------------------- variety: seeded presets ------------------------- */

const hash = (s: string) => {
	let h = 2166136261;
	for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
	return (h >>> 0) / 4294967295;
};

/** Seeded choice of a player camera for runs / dribbles. */
export const pickPlayerCam = (style: PlayerCam | 'auto', seed: string): CamMove => {
	const all: PlayerCam[] = ['follow', 'track', 'frontal', 'lowChase', 'orbit', 'high', 'goalCam'];
	const s = style === 'auto' ? all[Math.floor(hash(`${seed}pc`) * all.length)] : style;
	return {type: 'player', style: s, side: hash(`${seed}sd`) > 0.5 ? 1 : -1};
};

export type FlyStyle = 'auto' | 'orbit' | 'dive' | 'spiral' | 'reveal' | 'skim' | 'rise' | 'dolly' | 'swoop' | 'crane' | 'flyover';

/** Pick a varied establishing move from a seed (e.g. the line of the shot). */
export const pickFlyover = (style: FlyStyle, seed: string): CamMove => {
	const r = (k: number) => hash(`${seed}#${k}`);
	const styles: FlyStyle[] = ['orbit', 'spiral', 'reveal', 'dive', 'swoop', 'skim', 'orbit', 'spiral'];
	const s = style === 'auto' ? styles[Math.floor(r(0) * styles.length)] : style;
	const ang = Math.round(r(1) * 360) - 180;
	const dir = r(2) > 0.5 ? 1 : -1;
	switch (s) {
		case 'orbit':
			return {type: 'orbit', from: ang, to: ang + dir * (40 + r(3) * 40), height: 125 + r(4) * 40, heightTo: 100 + r(5) * 25, radius: 175 + r(6) * 30, radiusTo: 150 + r(7) * 20, pace: r(8) > 0.5 ? 'inOut' : 'out'};
		case 'spiral':
			return {type: 'spiral', from: ang, turn: dir * (150 + r(3) * 120), height: 170 + r(4) * 80, heightTo: 30 + r(5) * 25};
		case 'reveal':
			return {type: 'reveal', angle: ang};
		case 'dive':
			return {type: 'dive', from: ang, pace: r(3) > 0.5 ? 'inOut' : 'expoOut'};
		case 'swoop':
			return {type: 'swoop', from: ang - dir * 70, to: ang + dir * 70};
		case 'dolly':
			return {type: 'dolly', angle: ang, height: 45 + r(3) * 40};
		case 'skim':
			return {type: 'skim', angle: ang};
		case 'rise':
			return {type: 'rise', angle: ang};
		case 'crane':
			return {type: 'crane', side: dir};
		case 'flyover':
			return {type: 'flyover', angle: ang, height: 60 + r(3) * 40};
		default:
			return {type: 'orbit'};
	}
};
