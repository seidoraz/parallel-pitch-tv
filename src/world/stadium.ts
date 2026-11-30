import {random} from 'remotion';
import {textMask} from './font5';
import {vadd, vmul, type V} from './math3d';

export type Poly =
	| {kind: 'fill'; pts: V[]; color: string; layer: number; ink?: boolean; flat?: boolean; lit?: boolean; alpha?: number; beam?: boolean; seat?: boolean}
	| {kind: 'line'; pts: V[]; color: string; layer: number; w: number}
	| {kind: 'blob'; c: V; r: number; color: string; layer: number}
	| {kind: 'glow'; c: V; r: number; color: string; layer: number};

export type Tier = {d0: number; d1: number; h0: number; h1: number; rows?: number};
export type Profile = {tiers: Tier[]; top: number; outer: number; roof?: {d0: number; d1: number; h0: number; h1: number}};
export type Side = 'N' | 'S' | 'E' | 'W' | 'C';

export type StadiumPreset = {
	name: string;
	a: number;
	b: number;
	n: number;
	segments?: number;
	profile: (side: Side, ang: number) => Profile;
	seat: string;
	seat2?: string;
	/** seat pattern: alternating colour every k segments */
	seatStripe?: number;
	letters?: {side: Side; text: string; color: string; tier?: number}[];
	concrete: string;
	facade: string;
	facade2?: string;
	facadeStyle?: 'brick' | 'bands' | 'mosaic' | 'triangles' | 'deco' | 'plain';
	roof?: string;
	truss?: string;
	pylons?: string;
	ground: string;
	apron: string;
	grass: [string, string];
	city: {density: number; palette: string[]; parking?: boolean; trees?: number};
};

/* ------------------------------ helpers ------------------------------ */

const ring = (p: StadiumPreset, th: number): {P: V; N: V} => {
	const sp = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 2 / p.n);
	const pt = (t: number): V => [p.a * sp(Math.cos(t)), 0, p.b * sp(Math.sin(t))];
	const P = pt(th);
	const e = 0.001;
	const a = pt(th - e);
	const b = pt(th + e);
	const tx = b[0] - a[0];
	const tz = b[2] - a[2];
	const l = Math.hypot(tx, tz) || 1;
	return {P, N: [tz / l, 0, -tx / l]};
};

export const sideOf = (th: number, p: StadiumPreset): Side => {
	const {P} = ring(p, th);
	const ux = Math.abs(P[0]) / p.a;
	const uz = Math.abs(P[2]) / p.b;
	if (p.n > 3 && ux > 0.82 && uz > 0.82) return 'C';
	if (ux > uz) return P[0] > 0 ? 'E' : 'W';
	return P[2] > 0 ? 'S' : 'N';
};

const mixHex = (a: string, b: string, t: number) => {
	const x = parseInt(a.slice(1), 16);
	const y = parseInt(b.slice(1), 16);
	const c = (s: number) => Math.round(((x >> s) & 255) + ((((y >> s) & 255) - ((x >> s) & 255)) * t));
	return `#${((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1)}`;
};

const shadeHex = (hex: string, k: number) => {
	const n = parseInt(hex.slice(1), 16);
	const f = (v: number) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
	return `#${((1 << 24) | (f((n >> 16) & 255) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1)}`;
};

/* ------------------------------ builder ------------------------------ */

export type BuildOpts = {crowd: number; crowdColors: string[]; night: boolean; sun?: V};

export const buildStadium = (p: StadiumPreset, o: BuildOpts): Poly[] => {
	const out: Poly[] = [];
	const SEG = p.segments ?? 168;
	const at = (r: {P: V; N: V}, d: number, h: number): V => [r.P[0] + r.N[0] * d, h, r.P[2] + r.N[2] * d];

	/* ground, apron, pitch */
	const R = Math.max(p.a, p.b) * 5;
	out.push({kind: 'fill', pts: [[-R, 0, -R], [R, 0, -R], [R, 0, R], [-R, 0, R]], color: p.ground, layer: 0, flat: true});
	const apron: V[] = [];
	for (let i = 0; i < 48; i++) apron.push(at(ring(p, (i / 48) * Math.PI * 2), 0.5, 0.02));
	out.push({kind: 'fill', pts: apron, color: p.apron, layer: 1, flat: true});
	const PW = 52.5;
	const PH = 34;
	for (let k = 0; k < 14; k++) {
		const x0 = -PW - 3 + (k * (2 * PW + 6)) / 14;
		const x1 = -PW - 3 + ((k + 1) * (2 * PW + 6)) / 14;
		out.push({kind: 'fill', pts: [[x0, 0.04, -PH - 3], [x1, 0.04, -PH - 3], [x1, 0.04, PH + 3], [x0, 0.04, PH + 3]], color: k % 2 ? p.grass[0] : p.grass[1], layer: 2, flat: true});
	}
	for (let k = 0; k < 6; k++) {
		const z0 = -PH - 3 + (k * (2 * PH + 6)) / 6;
		const z1 = z0 + (2 * PH + 6) / 6;
		if (k % 2) out.push({kind: 'fill', pts: [[-PW - 3, 0.045, z0], [PW + 3, 0.045, z0], [PW + 3, 0.045, z1], [-PW - 3, 0.045, z1]], color: '#ffffff', layer: 2.1, flat: true, alpha: 0.05});
	}
	for (const sg of [-1, 1]) out.push({kind: 'fill', pts: [[sg * PW, 0.05, -6], [sg * (PW - 6), 0.05, -5], [sg * (PW - 6), 0.05, 5], [sg * PW, 0.05, 6]], color: '#8a7a4a', layer: 2.2, flat: true, alpha: 0.35});
	const L = (pts: V[], w = 0.14) => out.push({kind: 'line', pts, color: '#f4fbf2', layer: 3, w});
	const y = 0.06;
	L([[-PW, y, -PH], [PW, y, -PH], [PW, y, PH], [-PW, y, PH], [-PW, y, -PH]]);
	L([[0, y, -PH], [0, y, PH]]);
	const circ = (cx: number, r: number, a0 = 0, a1 = Math.PI * 2): V[] => Array.from({length: 33}, (_, i) => [cx + Math.cos(a0 + ((a1 - a0) * i) / 32) * r, y, Math.sin(a0 + ((a1 - a0) * i) / 32) * r]);
	L(circ(0, 9.15));
	for (const s of [-1, 1]) {
		const gx = s * PW;
		L([[gx, y, -20.16], [gx - s * 16.5, y, -20.16], [gx - s * 16.5, y, 20.16], [gx, y, 20.16]]);
		L([[gx, y, -9.16], [gx - s * 5.5, y, -9.16], [gx - s * 5.5, y, 9.16], [gx, y, 9.16]]);
		L(circ(gx - s * 11, 9.15, s > 0 ? Math.PI * 0.705 : -Math.PI * 0.295, s > 0 ? Math.PI * 1.295 : Math.PI * 0.295));
		// goal
		const g: V[] = [[gx, 0, -3.66], [gx, 2.44, -3.66], [gx, 2.44, 3.66], [gx, 0, 3.66]];
		out.push({kind: 'line', pts: g, color: '#ffffff', layer: 5, w: 0.16});
		out.push({kind: 'fill', pts: [[gx, 2.44, -3.66], [gx + s * 2, 1.6, -3.66], [gx + s * 2, 1.6, 3.66], [gx, 2.44, 3.66]], color: '#e9eef2', layer: 5, ink: false, alpha: 0.35});
		out.push({kind: 'fill', pts: [[gx + s * 2, 0, -3.66], [gx + s * 2, 1.6, -3.66], [gx + s * 2, 1.6, 3.66], [gx + s * 2, 0, 3.66]], color: '#cfd6dc', layer: 5, ink: false, alpha: 0.12});
		// net mesh
		for (let k = 0; k <= 10; k++) {
			const z = -3.66 + (7.32 * k) / 10;
			out.push({kind: 'line', pts: [[gx, 2.44, z], [gx + s * 2, 1.6, z], [gx + s * 2, 0, z]], color: '#e9eef2', layer: 5, w: 0.03});
		}
		for (let k = 1; k <= 4; k++) {
			const hgt = (1.6 * k) / 5;
			out.push({kind: 'line', pts: [[gx + s * 2, hgt, -3.66], [gx + s * 2, hgt, 3.66]], color: '#e9eef2', layer: 5, w: 0.03});
		}
		for (const z of [-3.66, 3.66]) out.push({kind: 'line', pts: [[gx, 0, z], [gx, 2.44, z], [gx + s * 2, 1.6, z], [gx + s * 2, 0, z], [gx, 0, z]], color: '#e9eef2', layer: 5, w: 0.035});
	}
	// LED boards
	for (const [x0, z0, x1, z1] of [
		[-PW + 4, -PH - 4, PW - 4, -PH - 4],
		[-PW + 4, PH + 4, PW - 4, PH + 4],
		[-PW - 4, -PH + 4, -PW - 4, -9],
		[-PW - 4, 9, -PW - 4, PH - 4],
		[PW + 4, -PH + 4, PW + 4, -9],
		[PW + 4, 9, PW + 4, PH - 4],
	] as const)
		out.push({kind: 'fill', pts: [[x0, 0, z0], [x1, 0, z1], [x1, 0.9, z1], [x0, 0.9, z0]], color: o.night ? '#ffd23f' : '#1d2433', layer: 6, lit: o.night});

	/* stands */
	const letterFns = (p.letters ?? []).map((l) => {
		const segs: number[] = [];
		for (let i = 0; i < SEG; i++) if (sideOf(((i + 0.5) / SEG) * Math.PI * 2, p) === l.side) segs.push(i);
		// keep the side's contiguous block in angular order
		segs.sort((x, z) => x - z);
		if (segs.length && segs[segs.length - 1] - segs[0] > SEG / 2) {
			const hi = segs.filter((s) => s > SEG / 2);
			const lo = segs.filter((s) => s <= SEG / 2);
			segs.splice(0, segs.length, ...hi, ...lo);
		}
		const mask = textMask(l.text, segs.length);
		// text reads left→right for a viewer standing on the pitch facing that stand
		const order = segs;
		return {l, idx: new Map(order.map((s, k) => [s, k])), mask};
	});

	// tifo: middle half of the south (home) end, lower tier
	const southSegs: number[] = [];
	for (let i = 0; i < SEG; i++) if (sideOf(((i + 0.5) / SEG) * Math.PI * 2, p) === 'S') southSegs.push(i);
	const tifo = new Set(southSegs.slice(Math.floor(southSegs.length * 0.25), Math.ceil(southSegs.length * 0.75)));

	for (let i = 0; i < SEG; i++) {
		const t0 = (i / SEG) * Math.PI * 2;
		const t1 = ((i + 1) / SEG) * Math.PI * 2;
		const r0 = ring(p, t0);
		const r1 = ring(p, t1);
		const side = sideOf((t0 + t1) / 2, p);
		const pr = p.profile(side, (t0 + t1) / 2);
		const quad = (d0: number, h0: number, d1: number, h1: number, color: string, layer = 10, extra: Partial<Poly> = {}) =>
			out.push({kind: 'fill', pts: [at(r0, d0, h0), at(r1, d0, h0), at(r1, d1, h1), at(r0, d1, h1)], color, layer, ...(extra as object)} as Poly);
		// pitch-side wall
		const first = pr.tiers[0];
		quad(first.d0, 0, first.d0, first.h0, p.concrete);
		pr.tiers.forEach((tr, ti) => {
			const rows = tr.rows ?? 5;
			for (let r = 0; r < rows; r++) {
				const a = r / rows;
				const b = (r + 1) / rows;
				// one value mass per tier: club colour, desaturated and darker than the pitch,
				// shifted toward the haze per tier, ±4% per sector, lighter at the front lip
				const seatBase = p.seat2 && p.seatStripe && Math.floor(i / (p.seatStripe * 2)) % 2 ? p.seat2 : p.seat;
				const home = o.crowd > 0 ? mixHex(seatBase, o.crowdColors[0], 0.3) : seatBase;
				let tierBase = shadeHex(mixHex(home, '#7d8590', 0.14), -0.07);
				tierBase = mixHex(tierBase, o.night ? '#1b2550' : '#c9d6e3', 0.1 * ti);
				const sector = Math.floor(i / Math.max(8, Math.round(SEG / 14)));
				tierBase = shadeHex(tierBase, (random(`sec${sector}-${ti}`) - 0.5) * 0.08);
				let col = shadeHex(tierBase, 0.06 - (r / Math.max(1, rows - 1)) * 0.13);
				if (o.crowd > 0.5 && ti === 0 && tifo.has(i)) col = shadeHex(r % 2 ? o.crowdColors[0] : (o.crowdColors[1] ?? '#ffffff'), -0.08);
				for (const lf of letterFns) {
					if ((lf.l.tier ?? 0) !== ti || o.crowd > 0.5) continue;
					const k = lf.idx.get(i);
					if (k !== undefined && lf.mask(k, rows - 1 - r)) col = lf.l.color;
				}
				// roof shadow on the seats: follow the sun ray up to roof height, see if it hits the roof span
				if (!o.night && o.sun && pr.roof) {
					const dm = tr.d0 + (tr.d1 - tr.d0) * ((a + b) / 2);
					const hm = tr.h0 + (tr.h1 - tr.h0) * ((a + b) / 2);
					const rise = pr.roof.h1 - hm;
					const su = o.sun;
					const reach = rise > 0 ? (rise / su[1]) * (su[0] * r0.N[0] + su[2] * r0.N[2]) : 0;
					const dd = dm + reach;
					if (rise > 0 && dd >= Math.min(pr.roof.d0, pr.roof.d1) && dd <= Math.max(pr.roof.d0, pr.roof.d1)) col = shadeHex(col, -0.38);
				}
				quad(tr.d0 + (tr.d1 - tr.d0) * a, tr.h0 + (tr.h1 - tr.h0) * a, tr.d0 + (tr.d1 - tr.d0) * b, tr.h0 + (tr.h1 - tr.h0) * b, col, 10, {ink: false, seat: true});
			}
			// structure: light tier lip + thin aisle lines (not row lines)
			out.push({kind: 'line', pts: [at(r0, tr.d0, tr.h0 + 0.05), at(r1, tr.d0, tr.h0 + 0.05)], color: o.night ? '#9a8c6c' : '#f1efe9', layer: 10.5, w: 0.32});
			if (i % Math.max(8, Math.round(SEG / 14)) === 0)
				out.push({kind: 'line', pts: [at(r0, tr.d0, tr.h0 + 0.1), at(r0, tr.d1, tr.h1 + 0.1)], color: shadeHex(p.concrete, -0.35), layer: 10.5, w: 0.22});
			const next = pr.tiers[ti + 1];
			if (next) {
				quad(tr.d1, tr.h1, next.d0, tr.h1 + 0.4, p.concrete);
				quad(next.d0, tr.h1 + 0.4, next.d0, next.h0, shadeHex(p.concrete, o.night ? -0.7 : -0.35), 10, {lit: false});
			}
		});
		const last = pr.tiers[pr.tiers.length - 1];
		quad(last.d1, last.h1, pr.outer, pr.top, p.concrete);
		// outer facade
		let fc = p.facade;
		if (p.facadeStyle === 'brick' && i % 4 === 0) fc = shadeHex(p.facade, -0.2);
		if (p.facadeStyle === 'mosaic') fc = [p.facade, p.facade2 ?? shadeHex(p.facade, 0.2), shadeHex(p.facade, -0.25)][Math.floor(random(`mo${i}`) * 3)];
		if (p.facadeStyle === 'deco' && i % 6 === 0) fc = p.facade2 ?? '#ffffff';
		quad(pr.outer, pr.top, pr.outer, 0, fc, 10);
		if (p.facadeStyle === 'bands' || p.facadeStyle === 'brick')
			for (const hh of [pr.top * 0.35, pr.top * 0.7])
				out.push({kind: 'line', pts: [at(r0, pr.outer + 0.2, hh), at(r1, pr.outer + 0.2, hh)], color: p.facade2 ?? shadeHex(p.facade, 0.35), layer: 11, w: p.facadeStyle === 'bands' ? 1.6 : 0.6});
		if (p.facadeStyle === 'triangles') {
			const up = i % 2 ? 0 : pr.top;
			out.push({kind: 'line', pts: [at(r0, pr.outer + 0.2, up), at(r1, pr.outer + 0.2, pr.top - up)], color: p.facade2 ?? '#fff1c4', layer: 11, w: 0.5});
		}
		if (o.night && !pr.roof && i % 3 === 0) out.push({kind: 'glow', c: at(r0, pr.outer - 1, pr.top + 2), r: 2.4, color: '#fff8dc', layer: 14});
		if (i % 4 === 0) out.push({kind: 'line', pts: [at(r0, pr.outer + 0.25, 0), at(r0, pr.outer + 0.25, pr.top)], color: shadeHex(fc, -0.3), layer: 11, w: 0.7});
		if (p.facadeStyle !== 'mosaic' && p.facadeStyle !== 'triangles')
			out.push({kind: 'fill', pts: [at(r0, pr.outer + 0.2, pr.top * 0.52), at(r1, pr.outer + 0.2, pr.top * 0.52), at(r1, pr.outer + 0.2, pr.top * 0.62), at(r0, pr.outer + 0.2, pr.top * 0.62)], color: o.night ? '#ffe4a0' : '#5d6f80', layer: 11, lit: o.night, ink: false});
		// roof + truss
		if (pr.roof && p.roof) {
			const rf = pr.roof;
			quad(rf.d0, rf.h0, rf.d1, rf.h1, p.roof, 12, {ink: true});
			if (!o.night && o.sun) {
				const su = o.sun;
				const sh = (v: V): V => [v[0] - (su[0] / su[1]) * v[1], 0.08, v[2] - (su[2] / su[1]) * v[1]];
				out.push({kind: 'fill', pts: [sh(at(r0, rf.d0, rf.h0)), sh(at(r1, rf.d0, rf.h0)), sh(at(r1, rf.d1, rf.h1)), sh(at(r0, rf.d1, rf.h1))], color: '#0b1020', layer: 2.6, flat: true, alpha: 0.22});
			}
			if (p.truss && i % 5 === 0)
				out.push({kind: 'line', pts: [at(r0, rf.d0, rf.h0 + 0.3), at(r0, rf.d0 * 0.6 + rf.d1 * 0.4, rf.h0 + 3.2), at(r0, rf.d1 + 1, rf.h1 + 0.3)], color: p.truss, layer: 13, w: 0.35});
			if (p.truss) out.push({kind: 'line', pts: [at(r0, rf.d0 * 0.6 + rf.d1 * 0.4, rf.h0 + 3.2), at(r1, rf.d0 * 0.6 + rf.d1 * 0.4, rf.h0 + 3.2)], color: p.truss, layer: 13, w: 0.3});
			if (o.night && i % 2 === 0) out.push({kind: 'glow', c: at(r0, rf.d1 + 1, rf.h1 - 1), r: 2.2, color: '#fff8dc', layer: 14});
		}
	}

	/* night: light beams from the roof edge onto the pitch */
	if (o.night)
		for (let k = 0; k < 8; k++) {
			const th = (k / 8) * Math.PI * 2 + 0.2;
			const r = ring(p, th);
			const pr = p.profile(sideOf(th, p), th);
			const src = at(r, pr.roof ? pr.roof.d1 + 1 : pr.outer - 2, (pr.roof ? pr.roof.h1 : pr.top + 16) - 1);
			const tx = r.P[0] * 0.35;
			const tz = r.P[2] * 0.35;
			out.push({kind: 'fill', pts: [src, [tx - 9, 0.1, tz - 6], [tx + 9, 0.1, tz + 6]], color: '#fff6d0', layer: 60, alpha: 0.06, beam: true, ink: false, lit: true});
		}

	/* pylons (Dortmund-style masts) */
	if (p.pylons)
		for (const th of [0.35, 1.2, 1.95, 2.8, 3.5, 4.35, 5.1, 5.95]) {
			const r = ring(p, th);
			const pr = p.profile(sideOf(th, p), th);
			const base = at(r, pr.outer + 8, 0);
			const top = at(r, pr.outer + 2, pr.top + 22);
			out.push({kind: 'line', pts: [base, top], color: p.pylons, layer: 15, w: 1.6});
			out.push({kind: 'line', pts: [top, at(r, pr.roof ? pr.roof.d1 + 6 : 10, pr.top + 4)], color: p.pylons, layer: 15, w: 0.5});
		}
	if (!p.roof && o.night)
		for (const th of [0.6, 2.55, 3.75, 5.7]) {
			const r = ring(p, th);
			const pr = p.profile(sideOf(th, p), th);
			const top = at(r, pr.outer - 2, pr.top + 18);
			out.push({kind: 'line', pts: [at(r, pr.outer - 2, pr.top), top], color: '#555c66', layer: 15, w: 1.2});
			out.push({kind: 'glow', c: top, r: 6, color: '#fffbe6', layer: 16});
		}

	/* surroundings */
	const pr0 = p.profile('N', Math.PI * 1.5);
	const clear = Math.max(p.a, p.b) + pr0.outer + 14;
	const plaza: V[] = [];
	for (let i = 0; i < 64; i++) plaza.push(at(ring(p, (i / 64) * Math.PI * 2), pr0.outer + 18, 0.015));
	out.push({kind: 'fill', pts: plaza, color: '#b9b6ae', layer: 0.5, flat: true});
	const rnd = (k: string) => random(`city-${p.name}-${k}`);
	for (let k = 0; k < 6; k++) {
		const ang = (k / 6) * Math.PI * 2 + 0.3;
		const r0 = clear + 10;
		const r1 = clear + 240;
		const nx = Math.cos(ang);
		const nz = Math.sin(ang);
		const px = -nz * 4;
		const pz = nx * 4;
		out.push({kind: 'fill', pts: [[nx * r0 + px, 0.03, nz * r0 + pz], [nx * r1 + px, 0.03, nz * r1 + pz], [nx * r1 - px, 0.03, nz * r1 - pz], [nx * r0 - px, 0.03, nz * r0 - pz]], color: '#4a4f57', layer: 1, flat: true});
	}
	if (p.city.parking)
		for (const [cx, cz] of [
			[clear + 30, -30],
			[-clear - 30, 25],
			[10, clear + 25],
		] as const) {
			out.push({kind: 'fill', pts: [[cx - 22, 0.02, cz - 14], [cx + 22, 0.02, cz - 14], [cx + 22, 0.02, cz + 14], [cx - 22, 0.02, cz + 14]], color: '#7d8188', layer: 1, flat: true});
			for (let c = 0; c < 40; c++) {
				if (rnd(`car${cx}${c}`) < 0.35) continue;
				const x = cx - 20 + (c % 10) * 4.4;
				const z = cz - 11 + Math.floor(c / 10) * 6.5;
				const col = ['#c8102e', '#f2f2f2', '#1d2433', '#4b6fa8', '#9aa1a8', '#2b2b2b'][Math.floor(rnd(`cc${cx}${c}`) * 6)];
				out.push({kind: 'fill', pts: [[x, 0.05, z], [x + 1.8, 0.05, z], [x + 1.8, 0.05, z + 4.2], [x, 0.05, z + 4.2]], color: col, layer: 1, flat: true});
			}
		}
	const box = (x: number, z: number, w: number, d: number, h: number, col: string, key: string) => {
		const c: V[] = [
			[x - w, 0, z - d],
			[x + w, 0, z - d],
			[x + w, 0, z + d],
			[x - w, 0, z + d],
		];
		const tp = c.map((v) => vadd(v, [0, h, 0]) as V);
		for (let s = 0; s < 4; s++) out.push({kind: 'fill', pts: [c[s], c[(s + 1) % 4], tp[(s + 1) % 4], tp[s]], color: col, layer: 10});
		out.push({kind: 'fill', pts: tp, color: shadeHex(col, 0.15), layer: 10});
		for (let s = 0; s < 4; s++)
				for (let fl = 1; fl < h / 3.5; fl++)
					if (o.night ? rnd(`w${key}${s}${fl}`) < 0.45 : true) {
						const a = c[s];
						const b = c[(s + 1) % 4];
						const m = vadd(vmul(a, 0.5), vmul(b, 0.5));
						out.push({kind: 'line', pts: [vadd(vmul(a, 0.8), vmul(m, 0.2)).map((v, ii) => (ii === 1 ? fl * 3.5 : v)) as V, vadd(vmul(b, 0.8), vmul(m, 0.2)).map((v, ii) => (ii === 1 ? fl * 3.5 : v)) as V], color: o.night ? '#ffd98a' : shadeHex(col, -0.28), layer: 11, w: o.night ? 0.8 : 0.9});
					}
	};
	for (let k = 0; k < 26; k++) {
		const ang = rnd(`g${k}`) * Math.PI * 2;
		const dist = clear + 30 + rnd(`gd${k}`) * 300;
		const cx = Math.cos(ang) * dist;
		const cz = Math.sin(ang) * dist;
		const w = 18 + rnd(`gw${k}`) * 40;
		const d = 18 + rnd(`gh${k}`) * 40;
		const col = ['#7f9a5e', '#6f8a52', '#a3a094', '#8e8a7e', '#9bb26e'][k % 5];
		out.push({kind: 'fill', pts: [[cx - w, 0.01, cz - d], [cx + w, 0.01, cz - d], [cx + w, 0.01, cz + d], [cx - w, 0.01, cz + d]], color: col, layer: 0.3, flat: true});
	}
	const nB = Math.round(110 * p.city.density);
	for (let k = 0; k < nB; k++) {
		const ang = rnd(`a${k}`) * Math.PI * 2;
		const dist = clear + 30 + Math.pow(rnd(`d${k}`), 0.8) * 280;
		const x = Math.cos(ang) * dist;
		const z = Math.sin(ang) * dist;
		const h = 6 + rnd(`h${k}`) * 26 * (0.5 + p.city.density);
		box(x, z, 6 + rnd(`w${k}`) * 10, 6 + rnd(`dd${k}`) * 10, h, p.city.palette[Math.floor(rnd(`c${k}`) * p.city.palette.length)], `${k}`);
	}
	const nT = p.city.trees ?? 40;
	for (let k = 0; k < nT; k++) {
		const ang = rnd(`ta${k}`) * Math.PI * 2;
		const dist = clear + 6 + rnd(`td${k}`) * 70;
		const tx = Math.cos(ang) * dist;
		const tz = Math.sin(ang) * dist;
		const tr = 3 + rnd(`tr${k}`) * 2;
		for (let q = 0; q < 3; q++)
			out.push({kind: 'blob', c: [tx + (q - 1) * tr * 0.9, 3 + (q % 2) * 1.6, tz + ((q * 7) % 3 - 1) * tr * 0.6], r: tr * (q === 1 ? 1.1 : 0.85), color: ['#3f7a3a', '#4f8a3f', '#2f6a35'][(k + q) % 3], layer: 10});
	}
	return out;
};
