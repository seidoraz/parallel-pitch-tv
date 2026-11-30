import {mm, mv, rx, ry, rz, type M3, type P, type V3} from '../geom';
import type {Expr, FaceDNA, HeadPose} from '../types';

export type Section = {y: number; a: number; b: number; bb: number; c: number};

const L = (a: number, b: number, t: number) => a + (b - a) * t;

/** Horizontal cross-sections of the skull, top to bottom. */
export const skullSections = (f: FaceDNA, e?: Expr): Section[] => {
	const cw = f.craniumW;
	const fl = f.faceLen;
	const drop = (e?.jawDrop ?? 0) * 26 + (e?.open ?? 0) * 10;
	const chin = f.chinW;
	const jaw = f.jawW;
	const chk = f.cheekW;
	const m = L(jaw, chin, 0.5);
	const lp = f.lipUpper * 3;
	const ll = f.lipLower * 3;
	const cf = f.chinFwd;
	const my = f.mouthY;
	return [
		{y: -127, a: 12 * cw, b: 12, bb: 14, c: -10},
		{y: -119, a: 42 * cw, b: 42, bb: 50, c: -12},
		{y: -102, a: 65 * cw, b: 68, bb: 82, c: -12},
		{y: -72, a: 77 * cw, b: 84, bb: 92, c: -10},
		{y: -34, a: 80 * cw, b: 91, bb: 94, c: -8}, // brow ridge
		{y: -14, a: 80 * L(cw, chk, 0.4), b: 87, bb: 90, c: -7}, // eye sockets
		{y: 8, a: 78 * chk, b: 89, bb: 80, c: -5},
		{y: 26 * fl, a: 75 * chk, b: 88, bb: 52, c: -4},
		{y: (my - 6) * fl + drop * 0.1, a: 70 * L(chk, jaw, 0.6), b: 86 + lp, bb: 20, c: -2}, // upper lip
		{y: (my + 6) * fl + drop * 0.5, a: 64 * L(chk, jaw, 0.8), b: 82 + ll - drop * 0.08, bb: 15, c: -1}, // lower lip
		{y: (my + 16) * fl + drop * 0.7, a: 58 * jaw, b: 74, bb: 13, c: 0}, // fold under lip
		{y: (my + 30) * fl + f.chinLen * 0.6 + drop * 0.9, a: 44 * L(jaw, chin, 0.5), b: 72 + cf * 10, bb: 10, c: 1}, // chin bump
		{y: 92 * fl + f.chinLen + drop, a: 26 * chin, b: 60 + cf * 12, bb: 6, c: 2},
		{y: 99 * fl + f.chinLen + drop, a: 11 * chin, b: 50 + cf * 12, bb: 4, c: 2},
	];
};

/** Insert smooth intermediate sections (Catmull-Rom) so silhouettes and shadows have no facets. */
export const refineSections = (S: Section[], k = 3): Section[] => {
	const out: Section[] = [];
	const key: (keyof Section)[] = ['y', 'a', 'b', 'bb', 'c'];
	for (let i = 0; i < S.length - 1; i++) {
		const p0 = S[Math.max(0, i - 1)];
		const p1 = S[i];
		const p2 = S[i + 1];
		const p3 = S[Math.min(S.length - 1, i + 2)];
		for (let j = 0; j < k; j++) {
			const t = j / k;
			const o = {} as Section;
			for (const f of key) {
				const a = p0[f];
				const b = p1[f];
				const c = p2[f];
				const d = p3[f];
				o[f] = 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
			}
			out.push(o);
		}
	}
	out.push(S[S.length - 1]);
	return out;
};

export const sectionAt = (S: Section[], y: number): Section => {
	if (y <= S[0].y) return S[0];
	for (let i = 0; i < S.length - 1; i++) {
		const p = S[i];
		const q = S[i + 1];
		if (y >= p.y && y <= q.y) {
			const t = (y - p.y) / (q.y - p.y);
			return {y, a: L(p.a, q.a, t), b: L(p.b, q.b, t), bb: L(p.bb, q.bb, t), c: L(p.c, q.c, t)};
		}
	}
	return S[S.length - 1];
};

export const headMatrix = (h: HeadPose): M3 => mm(rz(h.roll), mm(rx(h.pitch), ry(h.yaw)));

/** 3D point on the skull surface at angle th (0 = front centre, + = character's left = screen right at yaw 0) and height y, pushed out by `out`. */
export const surf = (S: Section[], th: number, y: number, out = 0): V3 => {
	const s = sectionAt(S, y);
	const b = Math.cos(th) >= 0 ? s.b : s.bb;
	const nx = Math.sin(th) / s.a;
	const nz = Math.cos(th) / b;
	const nl = Math.hypot(nx, nz) || 1;
	return [s.a * Math.sin(th) + (nx / nl) * out, y, s.c + b * Math.cos(th) + (nz / nl) * out];
};

export const normalAt = (S: Section[], th: number, y: number): V3 => {
	const s = sectionAt(S, y);
	const b = Math.cos(th) >= 0 ? s.b : s.bb;
	const nx = Math.sin(th) / s.a;
	const nz = Math.cos(th) / b;
	const nl = Math.hypot(nx, nz) || 1;
	return [nx / nl, 0, nz / nl];
};

export class HeadProj {
	M: M3;
	S: Section[];
	constructor(S: Section[], pose: HeadPose) {
		this.S = S;
		this.M = headMatrix(pose);
	}
	p3(v: V3): V3 {
		return mv(this.M, v);
	}
	p(v: V3): P {
		const r = mv(this.M, v);
		return [r[0], r[1]];
	}
	at(th: number, y: number, out = 0): P {
		return this.p(surf(this.S, th, y, out));
	}
	/** how much the surface at (th, y) faces the camera, -1..1 */
	facing(th: number, y: number): number {
		return mv(this.M, normalAt(this.S, th, y))[2];
	}
	/** Affine matrix mapping local decal units (x = arc length, y = down) to screen. */
	decal(th: number, y: number, out = 0): {m: string; o: P; ex: P; ey: P; face: number} {
		const s = sectionAt(this.S, y);
		const d = 0.06;
		const a = this.at(th - d, y, out);
		const b = this.at(th + d, y, out);
		const arc = 2 * d * Math.max(10, Math.hypot(s.a * Math.cos(th), (Math.cos(th) >= 0 ? s.b : s.bb) * Math.sin(th)));
		const ex: P = [(b[0] - a[0]) / arc, (b[1] - a[1]) / arc];
		const c = this.at(th, y - 3, out);
		const e = this.at(th, y + 3, out);
		const ey: P = [(e[0] - c[0]) / 6, (e[1] - c[1]) / 6];
		const o = this.at(th, y, out);
		const r = (n: number) => Math.round(n * 1000) / 1000;
		return {m: `matrix(${r(ex[0])},${r(ex[1])},${r(ey[0])},${r(ey[1])},${r(o[0])},${r(o[1])})`, o, ex, ey, face: this.facing(th, y)};
	}
}

/* ----------------------------- hull ---------------------------------- */

export const hull = (pts: P[]): P[] => {
	const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
	if (p.length < 3) return p;
	const cross = (o: P, a: P, b: P) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
	const lower: P[] = [];
	for (const q of p) {
		while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
		lower.push(q);
	}
	const upper: P[] = [];
	for (let i = p.length - 1; i >= 0; i--) {
		const q = p[i];
		while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
		upper.push(q);
	}
	upper.pop();
	lower.pop();
	return lower.concat(upper);
};

/** Resample a closed polygon to n points evenly spaced by arc length. */
export const resample = (poly: P[], n: number): P[] => {
	const seg: number[] = [];
	let total = 0;
	for (let i = 0; i < poly.length; i++) {
		const a = poly[i];
		const b = poly[(i + 1) % poly.length];
		const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
		seg.push(l);
		total += l;
	}
	const out: P[] = [];
	let i = 0;
	let acc = 0;
	for (let k = 0; k < n; k++) {
		const target = (k / n) * total;
		while (acc + seg[i] < target && i < poly.length - 1) {
			acc += seg[i];
			i++;
		}
		const t = seg[i] ? (target - acc) / seg[i] : 0;
		const a = poly[i];
		const b = poly[(i + 1) % poly.length];
		out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
	}
	return out;
};

/** Silhouette of a set of sections (optionally expanded outward), projected. */
export const silhouette = (proj: HeadProj, S: Section[], expand: (y: number, th: number) => number = () => 0, n = 56, yMin = -Infinity, yMax = Infinity): P[] => {
	const pts: P[] = [];
	for (const s of S) {
		if (s.y < yMin || s.y > yMax) continue;
		for (let k = 0; k < 28; k++) {
			const th = (k / 28) * Math.PI * 2;
			pts.push(proj.p(surf(S, th, s.y, expand(s.y, th))));
		}
	}
	return resample(hull(pts), n);
};

/** Union of convex bands between consecutive sections -> concave-capable silhouette (one path, nonzero). */
export const skullBands = (proj: HeadProj, S: Section[]): {d: string; pts: P[]} => {
	let d = '';
	const all: P[] = [];
	const ring = (s: Section) => {
		const r: P[] = [];
		for (let k = 0; k < 44; k++) r.push(proj.p(surf(S, (k / 44) * Math.PI * 2, s.y)));
		return r;
	};
	let prev = ring(S[0]);
	for (let i = 1; i < S.length; i++) {
		const cur = ring(S[i]);
		const h = hull([...prev, ...cur]);
		all.push(...h);
		d += h.map((p, j) => `${j ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('') + 'Z';
		prev = cur;
	}
	return {d, pts: all};
};
