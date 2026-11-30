import {HEAD_W, RIG_SCALE, headHeight, resolveChar} from '../rig/adapter';
import type {Cam} from './camera';
import type {Look} from './character/types';
import type {ActorSpec, CamKey, Shot} from './types';
import {clamp, ease, noise1, sampleTrack} from './util';

/* Pure (React-free) scene math, shared by the renderer and the QA script. */

export const actorId = (a: ActorSpec) => a.id ?? (typeof a.who === 'string' ? a.who : a.who.name);

/** world position of an actor at shot time t */
export const actorPos = (a: ActorSpec, t: number, W: number, H: number, floor: number) => {
	const scale0 = a.scale ?? 1.5;
	const keys = [{t: -1, x: a.x, y: a.y ?? floor, scale: scale0}, ...(a.moves ?? [])];
	const s = sampleTrack(keys as never, t, ['x', 'y', 'scale'], {x: a.x, y: a.y ?? floor, scale: scale0});
	let {x, y} = s;
	if (a.enter) {
		const at = a.enter.at ?? 0;
		const d = a.enter.dur ?? 0.6;
		const k = 1 - ease('out', clamp((t - at) / d));
		if (a.enter.from === 'left') x -= k * W * 0.9;
		if (a.enter.from === 'right') x += k * W * 0.9;
		if (a.enter.from === 'bottom') y += k * H * 0.8;
		if (a.enter.from === 'top') y -= k * H * 1.2;
	}
	if (a.exit) {
		const d = a.exit.dur ?? 0.6;
		const k = ease('in', clamp((t - a.exit.at) / d));
		if (a.exit.to === 'left') x -= k * W * 0.9;
		if (a.exit.to === 'right') x += k * W * 0.9;
		if (a.exit.to === 'bottom') y += k * H * 0.8;
	}
	return {x, y, scale: s.scale};
};

/** head geometry of an actor in world units */
export const headInfo = (who: string | Look, scale: number) => {
	const ch = resolveChar(who);
	const k = RIG_SCALE * scale;
	return {ch, up: headHeight(ch) * k, hw: HEAD_W * k, fh: 0.66 * scale};
};

/* ------------------------------------------------------------------ */
/* camera                                                               */
/* ------------------------------------------------------------------ */

export const frameKey = (k: CamKey, shot: Shot, W: number, H: number, floor: number): {t: number; x: number; y: number; zoom: number; rot: number; ease?: CamKey['ease']} => {
	const base = {t: k.t, x: W / 2, y: H / 2, zoom: 1, rot: k.rot ?? 0, ease: k.ease};
	const find = (id: string) => {
		const a = (shot.actors ?? []).find((x) => actorId(x) === id);
		if (!a) throw new Error(`Camera 'on' references unknown actor "${id}"`);
		const p = actorPos({...a, enter: undefined, exit: undefined}, k.t, W, H, floor);
		const hi = headInfo(a.who, p.scale);
		return {...p, hy: p.y - hi.up, h: hi.up + 90 * p.scale * 0.66, hw: hi.hw, fh: hi.fh};
	};
	const ref = Math.min(W, H);
	let r = {...base};
	if (k.frame && k.frame !== 'wide') {
		if (k.frame === 'two') {
			const ids = Array.isArray(k.on) ? k.on : [k.on!, k.on!];
			const A = find(ids[0]);
			const B = find(ids[1]);
			const span = Math.abs(A.x - B.x) + A.hw * 2.6;
			const zoom = Math.min((W * 0.95) / span, (H * 0.5) / (A.h * 0.6));
			r = {...base, x: (A.x + B.x) / 2, y: (A.hy + B.hy) / 2 + 190 * A.fh, zoom};
		} else {
			const A = find(Array.isArray(k.on) ? k.on[0] : k.on!);
			const hw = A.hw;
			const P = {
				ecu: {z: (0.95 * ref) / hw, dy: 10},
				cu: {z: (0.62 * ref) / hw, dy: 70},
				mcu: {z: (0.44 * ref) / hw, dy: 140},
				ms: {z: (0.3 * ref) / hw, dy: 220},
				full: {z: (0.7 * H) / A.h, dy: 0},
			}[k.frame];
			r = {...base, x: A.x, y: k.frame === 'full' ? A.y - A.h / 2 : A.hy + P.dy * A.fh, zoom: P.z};
		}
	}
	return {
		...r,
		x: k.x ?? r.x,
		y: k.y ?? r.y,
		zoom: k.zoom ?? r.zoom,
	};
};

export const shotCamera = (shot: Shot, t: number, W: number, H: number, floor: number): Cam => {
	const keys = (shot.camera?.length ? shot.camera : [{t: 0, zoom: 1}, {t: shot.dur, zoom: 1.05, ease: 'linear' as const}]).map((k) =>
		frameKey(k, shot, W, H, floor),
	);
	const c = sampleTrack(keys as never, t, ['x', 'y', 'zoom', 'rot'], {x: W / 2, y: H / 2, zoom: 1, rot: 0});
	// shake
	let amt = 0;
	if (typeof shot.shake === 'number') amt = shot.shake;
	else
		for (const s of shot.shake ?? []) {
			const d = s.dur ?? 0.45;
			if (t >= s.t && t < s.t + d) amt = Math.max(amt, s.amt * (1 - (t - s.t) / d));
		}
	const hh = shot.handheld ?? 0.6;
	const z = c.zoom;
	return {
		x: c.x + (noise1('hx', t * 0.6) * 7 * hh + noise1('sx', t * 30) * 26 * amt) / z,
		y: c.y + (noise1('hy', t * 0.5) * 6 * hh + noise1('sy', t * 30) * 26 * amt) / z,
		zoom: z * (1 + noise1('hz', t * 0.3) * 0.004 * hh),
		rot: c.rot + noise1('hr', t * 0.4) * 0.35 * hh + noise1('sr', t * 25) * 1.6 * amt,
	};
};

