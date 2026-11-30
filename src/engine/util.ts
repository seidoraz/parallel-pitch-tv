import {random} from 'remotion';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const deg = (d: number) => (d * Math.PI) / 180;

export type EaseName = 'linear' | 'in' | 'out' | 'inOut' | 'back' | 'elastic' | 'snap';

export const ease = (name: EaseName = 'inOut', t: number): number => {
	t = clamp(t);
	switch (name) {
		case 'linear':
			return t;
		case 'in':
			return t * t * t;
		case 'out':
			return 1 - Math.pow(1 - t, 3);
		case 'inOut':
			return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
		case 'back': {
			const c1 = 1.70158;
			const c3 = c1 + 1;
			return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
		}
		case 'elastic': {
			if (t === 0 || t === 1) return t;
			return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
		}
		case 'snap':
			return 1 - Math.pow(1 - t, 6);
	}
};

/** Smooth 1D value noise in [-1, 1]. Deterministic per seed. */
export const noise1 = (seed: string | number, x: number): number => {
	const i = Math.floor(x);
	const f = x - i;
	const a = random(`${seed}-${i}`) * 2 - 1;
	const b = random(`${seed}-${i + 1}`) * 2 - 1;
	const u = f * f * (3 - 2 * f);
	return a + (b - a) * u;
};

/** Generic numeric keyframe track. Keys must be sorted by t. */
export type Key<T> = {t: number; ease?: EaseName} & T;

export const sampleTrack = <T extends Record<string, unknown>>(
	keys: Key<T>[],
	t: number,
	fields: (keyof T)[],
	defaults: Record<string, number>,
): Record<string, number> => {
	const out: Record<string, number> = {...defaults};
	for (const f of fields) {
		const k = f as string;
		// find last key <= t having field, and next key > t having field
		let prev: Key<T> | undefined;
		let next: Key<T> | undefined;
		for (const key of keys) {
			if (key[k] === undefined) continue;
			if (key.t <= t) prev = key;
			else if (!next) next = key;
		}
		if (!prev && next) out[k] = next[k] as number;
		else if (prev && !next) out[k] = prev[k] as number;
		else if (prev && next) {
			const p = (t - prev.t) / Math.max(1e-6, next.t - prev.t);
			out[k] = lerp(prev[k] as number, next[k] as number, ease(next.ease ?? 'inOut', p));
		}
	}
	return out;
};

export const shade = (hex: string, amt: number): string => {
	// amt -1..1 : darken / lighten
	const h = hex.replace('#', '');
	const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
	let r = (n >> 16) & 255;
	let g = (n >> 8) & 255;
	let b = n & 255;
	if (amt < 0) {
		r = Math.round(r * (1 + amt));
		g = Math.round(g * (1 + amt));
		b = Math.round(b * (1 + amt));
	} else {
		r = Math.round(r + (255 - r) * amt);
		g = Math.round(g + (255 - g) * amt);
		b = Math.round(b + (255 - b) * amt);
	}
	return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
};

export const mix = (a: string, b: string, t: number): string => {
	const pa = parseInt(a.replace('#', ''), 16);
	const pb = parseInt(b.replace('#', ''), 16);
	const c = (s: number) => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, t));
	return `#${((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1)}`;
};
