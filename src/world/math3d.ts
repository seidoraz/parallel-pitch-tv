/** World space: metres. X right, Y UP, Z toward the south stand. Pitch centre at origin, ground y = 0. */
export type V = [number, number, number];

export const vadd = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const vsub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const vmul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const vlen = (a: V) => Math.hypot(a[0], a[1], a[2]);
export const vnorm = (a: V): V => {
	const l = vlen(a) || 1;
	return [a[0] / l, a[1] / l, a[2] / l];
};
export const vlerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export type Cam3 = {pos: V; target: V; fov: number; roll?: number};

export class Projector {
	pos: V;
	r: V;
	u: V;
	f: V;
	focal: number;
	W: number;
	H: number;
	near = 0.6;
	constructor(c: Cam3, W: number, H: number) {
		this.W = W;
		this.H = H;
		this.pos = c.pos;
		this.f = vnorm(vsub(c.target, c.pos));
		let r = vnorm(cross(this.f, [0, 1, 0]));
		let u = cross(r, this.f);
		if (c.roll) {
			const a = (c.roll * Math.PI) / 180;
			const r2 = vadd(vmul(r, Math.cos(a)), vmul(u, Math.sin(a)));
			u = vadd(vmul(u, Math.cos(a)), vmul(r, -Math.sin(a)));
			r = r2;
		}
		this.r = r;
		this.u = u;
		this.focal = Math.min(W, H) / 2 / Math.tan(((c.fov ?? 50) * Math.PI) / 360);
	}
	/** camera-space coords */
	cs(p: V): V {
		const d = vsub(p, this.pos);
		return [dot(d, this.r), dot(d, this.u), dot(d, this.f)];
	}
	toScreen(c: V): [number, number] {
		return [this.W / 2 + (c[0] / c[2]) * this.focal, this.H / 2 - (c[1] / c[2]) * this.focal];
	}
	/** project a world point; null if behind the camera */
	p(p: V): [number, number, number] | null {
		const c = this.cs(p);
		if (c[2] < this.near) return null;
		const s = this.toScreen(c);
		return [s[0], s[1], c[2]];
	}
	/** pixels per metre at camera depth z */
	ppm(z: number) {
		return this.focal / z;
	}
	/** Project a polygon with near-plane clipping. */
	poly(pts: V[]): {s: [number, number][]; z: number} | null {
		const c = pts.map((p) => this.cs(p));
		const out: V[] = [];
		for (let i = 0; i < c.length; i++) {
			const a = c[i];
			const b = c[(i + 1) % c.length];
			const ain = a[2] >= this.near;
			const bin = b[2] >= this.near;
			if (ain) out.push(a);
			if (ain !== bin) {
				const t = (this.near - a[2]) / (b[2] - a[2]);
				out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, this.near]);
			}
		}
		if (out.length < 2) return null;
		let z = 0;
		for (const p of out) z += p[2];
		return {s: out.map((p) => this.toScreen(p)), z: z / out.length};
	}
}
