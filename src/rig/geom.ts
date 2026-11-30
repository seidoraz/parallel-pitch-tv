/**
 * Geometry core for rig 2.0: Catmull-Rom splines, brush (variable width) lines,
 * and a tiny 3D toolkit for the 2.5D skeleton.
 */

export type P = [number, number];
export type V3 = [number, number, number];

/* ----------------------------- 2D ---------------------------------- */

export const add2 = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
export const sub2 = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
export const mul2 = (a: P, k: number): P => [a[0] * k, a[1] * k];
export const len2 = (a: P) => Math.hypot(a[0], a[1]);
export const norm2 = (a: P): P => {
	const l = len2(a) || 1;
	return [a[0] / l, a[1] / l];
};
export const lerp2 = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const rot2 = (a: P, ang: number): P => {
	const c = Math.cos(ang);
	const s = Math.sin(ang);
	return [a[0] * c - a[1] * s, a[0] * s + a[1] * c];
};
const f = (n: number) => (Math.round(n * 10) / 10).toString();

type Seg = [P, P, P, P];

/** Catmull-Rom through points -> cubic bezier segments. tension 0..1 (0.5 = classic). */
export const spline = (pts: P[], closed: boolean, tension = 0.5): Seg[] => {
	const n = pts.length;
	if (n < 2) return [];
	const segs: Seg[] = [];
	const get = (i: number): P => {
		if (closed) return pts[((i % n) + n) % n];
		if (i < 0) return add2(pts[0], sub2(pts[0], pts[1]));
		if (i >= n) return add2(pts[n - 1], sub2(pts[n - 1], pts[n - 2]));
		return pts[i];
	};
	const k = tension / 3;
	const last = closed ? n : n - 1;
	for (let i = 0; i < last; i++) {
		const p0 = get(i - 1);
		const p1 = get(i);
		const p2 = get(i + 1);
		const p3 = get(i + 2);
		const c1 = add2(p1, mul2(sub2(p2, p0), k));
		const c2 = sub2(p2, mul2(sub2(p3, p1), k));
		segs.push([p1, c1, c2, p2]);
	}
	return segs;
};

export const segsToD = (segs: Seg[], closed: boolean): string => {
	if (!segs.length) return '';
	let d = `M${f(segs[0][0][0])},${f(segs[0][0][1])}`;
	for (const [, c1, c2, p] of segs) d += `C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p[0])},${f(p[1])}`;
	return closed ? d + 'Z' : d;
};

/** Smooth path through points (closed shape or open line). */
export const smooth = (pts: P[], closed = true, tension = 0.5) => segsToD(spline(pts, closed, tension), closed);

export const polyD = (pts: P[], closed = true) =>
	pts.map((p, i) => `${i ? 'L' : 'M'}${f(p[0])},${f(p[1])}`).join('') + (closed ? 'Z' : '');

const bez = (s: Seg, t: number): P => {
	const u = 1 - t;
	const a = u * u * u;
	const b = 3 * u * u * t;
	const c = 3 * u * t * t;
	const d = t * t * t;
	return [a * s[0][0] + b * s[1][0] + c * s[2][0] + d * s[3][0], a * s[0][1] + b * s[1][1] + c * s[2][1] + d * s[3][1]];
};

/** Sample spline; returns points and per-point parameter u in [0, nPts) (point index space). */
export const sampleSpline = (pts: P[], closed: boolean, perSeg = 10, tension = 0.5) => {
	const segs = spline(pts, closed, tension);
	const out: {p: P; u: number}[] = [];
	segs.forEach((s, i) => {
		for (let j = 0; j < perSeg; j++) out.push({p: bez(s, j / perSeg), u: i + j / perSeg});
	});
	if (!closed && segs.length) out.push({p: segs[segs.length - 1][3], u: segs.length});
	return out;
};

export const signedArea = (pts: P[]) => {
	let a = 0;
	for (let i = 0; i < pts.length; i++) {
		const p = pts[i];
		const q = pts[(i + 1) % pts.length];
		a += p[0] * q[1] - q[0] * p[1];
	}
	return a / 2;
};

export type BrushOpts = {
	closed?: boolean;
	/** base width */
	w: number;
	/** per input point width multipliers (interpolated) */
	weights?: number[];
	/** taper the ends of open strokes (0 = blunt, 1 = sharp) */
	taper?: number;
	/** ink is thicker on the side facing away from light: unit vector pointing toward shadow */
	shadowDir?: P;
	/** how strongly light changes thickness, 0..1 */
	lightBias?: number;
	tension?: number;
	perSeg?: number;
};

/**
 * Variable-width ink stroke along a spline, returned as a filled path.
 * Closed strokes produce a ring (use fillRule="evenodd").
 */
export const brush = (pts: P[], o: BrushOpts): string => {
	if (pts.length < 2) return '';
	const closed = !!o.closed;
	const S = sampleSpline(pts, closed, o.perSeg ?? 8, o.tension ?? 0.5);
	const n = S.length;
	const ccw = closed ? signedArea(S.map((s) => s.p)) > 0 : true;
	const L: P[] = [];
	const R: P[] = [];
	const total = closed ? pts.length : pts.length - 1;
	for (let i = 0; i < n; i++) {
		const prev = S[closed ? (i - 1 + n) % n : Math.max(0, i - 1)].p;
		const next = S[closed ? (i + 1) % n : Math.min(n - 1, i + 1)].p;
		const tan = norm2(sub2(next, prev));
		// outward normal for closed shapes
		let nrm: P = [tan[1], -tan[0]];
		if (closed && ccw) nrm = [-nrm[0], -nrm[1]];
		let w = o.w;
		if (o.weights) {
			const u = S[i].u;
			const a = Math.floor(u) % o.weights.length;
			const b = (a + 1) % o.weights.length;
			const t = u - Math.floor(u);
			w *= o.weights[a] + (o.weights[closed ? b : Math.min(b, o.weights.length - 1)] - o.weights[a]) * t;
		}
		if (!closed && o.taper) {
			const g = S[i].u / total;
			const e = Math.min(g, 1 - g) * 2; // 0 at ends, 1 in middle
			w *= 1 - o.taper + o.taper * Math.sqrt(Math.min(1, e * 2.2));
		}
		if (o.shadowDir && o.lightBias) {
			const d = nrm[0] * o.shadowDir[0] + nrm[1] * o.shadowDir[1];
			w *= 1 + o.lightBias * d;
		}
		w = Math.max(0.3, w);
		L.push(add2(S[i].p, mul2(nrm, w / 2)));
		R.push(sub2(S[i].p, mul2(nrm, w / 2)));
	}
	if (closed) return polyD(L) + polyD(R.reverse());
	return polyD([...L, ...R.reverse()]);
};

/* ----------------------------- 3D ---------------------------------- */

export const v3add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const v3sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const v3mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const v3lerp = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export type M3 = [number, number, number, number, number, number, number, number, number];
export const I3: M3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
export const mm = (a: M3, b: M3): M3 => [
	a[0] * b[0] + a[1] * b[3] + a[2] * b[6],
	a[0] * b[1] + a[1] * b[4] + a[2] * b[7],
	a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
	a[3] * b[0] + a[4] * b[3] + a[5] * b[6],
	a[3] * b[1] + a[4] * b[4] + a[5] * b[7],
	a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
	a[6] * b[0] + a[7] * b[3] + a[8] * b[6],
	a[6] * b[1] + a[7] * b[4] + a[8] * b[7],
	a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
];
export const mv = (m: M3, v: V3): V3 => [
	m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
	m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
	m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
];
const D = Math.PI / 180;
/** pitch: rotate around X (positive tips +y toward +z). Our y points DOWN, z toward camera. */
export const rx = (deg: number): M3 => {
	const c = Math.cos(deg * D);
	const s = Math.sin(deg * D);
	return [1, 0, 0, 0, c, -s, 0, s, c];
};
/** yaw around vertical axis */
export const ry = (deg: number): M3 => {
	const c = Math.cos(deg * D);
	const s = Math.sin(deg * D);
	return [c, 0, s, 0, 1, 0, -s, 0, c];
};
/** roll around Z (in screen plane) */
export const rz = (deg: number): M3 => {
	const c = Math.cos(deg * D);
	const s = Math.sin(deg * D);
	return [c, -s, 0, s, c, 0, 0, 0, 1];
};

/** Projected extent of an ellipse (half-axes a along x, b along z, centre forward offset c) under yaw. */
export const ellipseExtent = (a: number, b: number, c: number, yawDeg: number): [number, number] => {
	const s = Math.sin(yawDeg * D);
	const co = Math.cos(yawDeg * D);
	const cx = c * s;
	const r = Math.sqrt(a * a * co * co + b * b * s * s);
	return [cx - r, cx + r];
};
