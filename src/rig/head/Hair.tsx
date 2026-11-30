import React from 'react';
import {random} from 'remotion';
import {add2, lerp2, mul2, norm2, polyD, smooth, sub2, type P, type V3} from '../geom';
import {INK, Ink, darken, lighten, lightDir2, shadowTone, useUid} from '../ink';
import type {BeardDNA, FaceDNA, HairDNA, Light} from '../types';
import {hull, resample, surf, type HeadProj, type Section} from './geo';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const TAU = Math.PI * 2;

/** piecewise smooth interpolation through knots [(x, y)] */
const knots = (k: [number, number][], x: number) => {
	if (x <= k[0][0]) return k[0][1];
	for (let i = 0; i < k.length - 1; i++) {
		const [x0, y0] = k[i];
		const [x1, y1] = k[i + 1];
		if (x <= x1) {
			const t = (x - x0) / (x1 - x0);
			const u = (1 - Math.cos(t * Math.PI)) / 2;
			return y0 + (y1 - y0) * u;
		}
	}
	return k[k.length - 1][1];
};

const wrapTh = (th: number) => {
	let a = th % TAU;
	if (a > Math.PI) a -= TAU;
	if (a < -Math.PI) a += TAU;
	return a;
};

export const hairY = (h: HairDNA, th: number) => {
	const A = Math.abs(wrapTh(th));
	const hl = h.hairline;
	// hair reaches the nape at the back unless the style is shaved there
	const back = h.style === 'cap' ? Math.min(Math.max(h.length, 60), 68) : Math.min(Math.max(h.length, 50), 62);
	if (h.length > 60)
		return knots(
			[
				[0, hl + h.peak * 9],
				[0.32, hl - h.peak * 2],
				[0.78, hl - h.recede * 24 + 3],
				[1.12, hl + 20],
				[1.3, 40],
				[1.5, 92],
				[Math.PI, 92],
			],
			A,
		);
	return knots(
		[
			[0, hl + h.peak * 9],
			[0.32, hl - h.peak * 2],
			[0.78, hl - h.recede * 24 + 3],
			[1.12, hl + 12],
			[1.3, -2],
			[1.38, h.fade ? -4 : 6],
			[1.5, -24],
			[1.85, h.fade ? -2 : 6],
			[2.4, back * 0.8],
			[Math.PI, back],
		],
		A,
	);
};

const vol = (h: HairDNA, th: number, y: number) => {
	const c = Math.cos(th);
	const wf = Math.max(0, c) ** 2;
	const wb = Math.max(0, -c) ** 2;
	const ws = Math.sin(th) ** 2;
	let v = (wf * h.front + wb * h.back + ws * h.sides) / (wf + wb + ws);
	const t = clamp((-y - 70) / 45);
	v = v + (h.top - v) * t;
	if (h.fade) v *= 1 - clamp((y + 50) / 30) * Math.min(1, ws * 1.6);
	return Math.max(0.5, v);
};

/** Visible run of a surface curve (th -> y), projected. */
const visibleRun = (proj: HeadProj, fy: (th: number) => number, out: (th: number, y: number) => number, minFace = -0.02) => {
	const N = 90;
	const pts: {p: P; v: boolean; th: number}[] = [];
	for (let i = 0; i < N; i++) {
		const th = -Math.PI + (i / N) * TAU;
		const y = fy(th);
		if (y > 900) {
			pts.push({p: [0, 0], v: false, th});
			continue;
		}
		pts.push({p: proj.at(th, y, out(th, y)), v: proj.facing(th, y) > minFace, th});
	}
	let best: number[] = [];
	for (let st = 0; st < N; st++) {
		if (!pts[st].v || pts[(st - 1 + N) % N].v) continue;
		const run: number[] = [];
		for (let k = st; pts[k % N].v && run.length < N; k++) run.push(k % N);
		if (run.length > best.length) best = run;
	}
	if (!best.length && pts.every((p) => p.v)) best = pts.map((_, i) => i);
	return best.map((i) => pts[i]);
};

/** Region polygon above (dir=-1) or below (dir=1) a visible run. */
const regionFrom = (run: {p: P}[], dir: -1 | 1): string => {
	if (run.length < 2) return '';
	let r = run.map((x) => x.p);
	if (r[0][0] > r[r.length - 1][0]) r = [...r].reverse();
	const a = r[0];
	const b = r[r.length - 1];
	const far = dir * 4000;
	return polyD([[a[0] - 800, a[1]], ...r, [b[0] + 800, b[1]], [b[0] + 800, far], [a[0] - 800, far]]);
};

const scallop = (poly: P[], amt: number, sharp = false): P[] => {
	const out: P[] = [];
	const n = poly.length;
	let cx = 0;
	let cy = 0;
	for (const p of poly) {
		cx += p[0] / n;
		cy += p[1] / n;
	}
	for (let i = 0; i < n; i++) {
		const a = poly[i];
		const b = poly[(i + 1) % n];
		const m = lerp2(a, b, 0.5);
		const o = norm2(sub2(m, [cx, cy]));
		out.push(a);
		out.push(add2(m, mul2(o, amt * (sharp ? 1.6 : 1))));
	}
	return out;
};


/** Union of front-facing surface quads between yTop(th) and yBot(th): exact projected region on the head. */
export const surfMesh = (
	proj: HeadProj,
	S: Section[],
	yTop: (th: number) => number,
	yBot: (th: number) => number,
	out: (th: number, y: number) => number,
	cols = 56,
	rows = 7,
	minFace = -0.04,
): {d: string; pts: P[]} => {
	let d = '';
	const pts: P[] = [];
	const f1 = (n: number) => (Math.round(n * 10) / 10).toString();
	for (let i = 0; i < cols; i++) {
		const t0 = -Math.PI + (i / cols) * TAU;
		const t1 = -Math.PI + ((i + 1) / cols) * TAU;
		const a0 = yTop(t0);
		const b0 = yBot(t0);
		const a1 = yTop(t1);
		const b1 = yBot(t1);
		if (a0 > 900 || a1 > 900 || b0 <= a0 || b1 <= a1) continue;
		for (let j = 0; j < rows; j++) {
			const v0 = j / rows;
			const v1 = (j + 1) / rows;
			const y00 = a0 + (b0 - a0) * v0;
			const y01 = a0 + (b0 - a0) * v1;
			const y10 = a1 + (b1 - a1) * v0;
			const y11 = a1 + (b1 - a1) * v1;
			let q: P[] = [proj.at(t0, y00, out(t0, y00)), proj.at(t1, y10, out(t1, y10)), proj.at(t1, y11, out(t1, y11)), proj.at(t0, y01, out(t0, y01))];
			let area = 0;
			for (let k = 0; k < 4; k++) area += q[k][0] * q[(k + 1) % 4][1] - q[(k + 1) % 4][0] * q[k][1];
			// exact back-face test: quads are wound left→right, top→bottom on the surface,
			// so a front-facing quad has positive screen area. Works for tilted / top views.
			if (area < -0.5 && minFace > -1) continue;
			if (area < 0) q = q.reverse();
			pts.push(...q);
			d += `M${f1(q[0][0])},${f1(q[0][1])}L${f1(q[1][0])},${f1(q[1][1])}L${f1(q[2][0])},${f1(q[2][1])}L${f1(q[3][0])},${f1(q[3][1])}Z`;
		}
	}
	return {d, pts};
};

export type HairGeo = {
	hullPts: P[];
	hullD: string;
	capRegion: string;
	cap: string;
	run: {p: P; th: number}[];
	bun?: {p: P; z: number; r: number};
};

export const hairGeometry = (proj: HeadProj, S: Section[], h: HairDNA): HairGeo | null => {
	if (h.style === 'bald') return null;
	const pts: P[] = [];
	const buzz = h.style === 'buzz';
	for (const s of S) {
		if (s.y > 62) continue;
		for (let k = 0; k < 36; k++) {
			const th = -Math.PI + (k / 36) * TAU;
			if (s.y > hairY(h, th) + 1 || (h.baldTop !== undefined && s.y < h.baldTop)) continue;
			pts.push(proj.p(surf(S, th, s.y, buzz ? 1.2 : vol(h, th, s.y))));
		}
	}
	if (h.quiff) {
		const q = h.quiff;
		const qd = h.quiffDir ?? 0;
		for (let x = -42; x <= 42; x += 7) {
			const k = 1 - (x / 46) ** 2;
			pts.push(proj.p([x + qd * 14, -118 - q * k, 44 + q * 0.25 * k] as V3));
			pts.push(proj.p([x + qd * 8, -100 - q * 0.6 * k, 66 + q * 0.2 * k] as V3));
		}
	}
	if (h.length > 62) {
		for (let k = 0; k < 24; k++) {
			const th = -Math.PI + (k / 24) * TAU;
			if (Math.abs(wrapTh(th)) < 1.15) continue;
			const b = surf(S, th, 40, vol(h, th, 40) + 4);
			pts.push(proj.p([b[0] * 1.05, h.length, b[2] * 0.85] as V3));
			pts.push(proj.p([b[0] * 1.08, (h.length + 40) / 2, b[2] * 0.92] as V3));
		}
	}
	if (pts.length < 3) return null;
	let hp = resample(hull(pts), 64);
	if (h.texture === 'curly') hp = scallop(resample(hp, 30), 5);
	if (h.texture === 'spiky') {
		const top = hp.reduce((m, q) => Math.min(m, q[1]), 1e9);
		hp = resample(hp, 26);
		const sp = scallop(hp, 0, true);
		let cx = 0;
		for (const q of hp) cx += q[0] / hp.length;
		hp = sp.map((p, i) => {
			if (i % 2 === 0 || p[1] > top + 55) return p;
			const d = Math.hypot(p[0] - cx, p[1] - (top + 80)) || 1;
			const k = 13 * (1 - (p[1] - top) / 60);
			return [p[0] + ((p[0] - cx) / d) * k, p[1] + ((p[1] - (top + 80)) / d) * k] as P;
		});
	}
	if (h.length > 60) {
		const maxY = hp.reduce((m, q) => Math.max(m, q[1]), -1e9);
		hp = hp.map((p, i) => (p[1] > maxY - 25 ? ([p[0], p[1] + (i % 2 ? 10 : -4)] as P) : p));
	}
	const run = visibleRun(proj, (th) => (h.baldTop !== undefined && hairY(h, th) < h.baldTop + 4 ? 999 : hairY(h, th)), (th, y) => (buzz ? 1 : Math.min(2, vol(h, th, y))));
	let bun: HairGeo['bun'];
	if (h.bun) {
		const r3 = proj.p3([0, h.bun.y, h.bun.z]);
		bun = {p: [r3[0], r3[1]], z: r3[2], r: h.bun.r};
	}
	let cap = surfMesh(proj, S, () => h.baldTop ?? -128, (th) => hairY(h, th), (th, y) => (buzz ? 1.2 : vol(h, th, y))).d;
	if (h.baldTop === undefined) {
		// close the hole at the very top of the skull (pole of the mesh)
		const ring: P[] = [];
		for (let k = 0; k < 24; k++) {
			const th = (k / 24) * TAU;
			ring.push(proj.p(surf(S, th, -124, buzz ? 1.2 : vol(h, th, -124))));
		}
		const top = proj.p3([0, -128 - (buzz ? 1 : h.top), -10]);
		ring.push([top[0], top[1]]);
		cap += polyD(resample(hull(ring), 24));
	}
	return {hullPts: hp, hullD: smooth(hp, true, h.texture === 'spiky' ? 0.15 : 0.5), capRegion: regionFrom(run, -1), cap, run, bun};
};

const Bun: React.FC<{g: NonNullable<HairGeo['bun']>; h: HairDNA; light: Light}> = ({g, h, light}) => (
	<g transform={`translate(${g.p[0]},${g.p[1]})`}>
		<circle r={g.r} fill={h.color} />
		<circle r={g.r} fill={shadowTone(h.color, light.shadow, 0.5)} opacity={0.5} transform={`translate(${-lightDir2(light)[0] * 8},${-lightDir2(light)[1] * 8})`} clipPath="none" />
		<path d={`M ${-g.r * 0.6},${-g.r * 0.2} Q 0,${-g.r * 0.9} ${g.r * 0.6},${-g.r * 0.3}`} fill="none" stroke={lighten(h.color, 0.3)} strokeWidth={3} opacity={0.6} />
		<circle r={g.r} fill="none" stroke={INK} strokeWidth={5} />
		<rect x={-g.r * 0.5} y={g.r * 0.65} width={g.r} height={6} rx={3} fill="#222" />
	</g>
);

export const HairBack: React.FC<{g: HairGeo | null; h: HairDNA; light: Light}> = ({g, h, light}) => {
	if (!g) return null;
	const base = darken(h.color, 0.18);
	return (
		<g>
			<path d={g.hullD} fill={h.style === 'buzz' ? 'none' : base} />
			{h.length > 60 && (
				<g opacity={0.5}>
					{g.hullPts
						.filter((p, i) => i % 3 === 0 && p[1] > g.hullPts.reduce((m, q) => Math.min(m, q[1]), 1e9) + 90)
						.map((p, i) => (
							<Ink key={i} pts={[[p[0] * 0.85, p[1] - 70], [p[0] * 0.95, p[1] - 30], p]} o={{w: 2.2, taper: 0.9}} color={darken(h.color, 0.5)} />
						))}
				</g>
			)}
			{h.style !== 'buzz' && <Ink pts={g.hullPts} o={{closed: true, w: 5.6, tension: h.texture === 'spiky' ? 0.15 : 0.5}} light={light} />}
			{g.bun && g.bun.z < 0 && <Bun g={g.bun} h={h} light={light} />}
		</g>
	);
};

export const HairFront: React.FC<{g: HairGeo | null; h: HairDNA; f: FaceDNA; proj: HeadProj; S: Section[]; light: Light; frame: number; skullD?: string}> = ({g, h, f, proj, S, light, skullD}) => {
	const uid = useUid();
	if (!g) return null;
	const ld = lightDir2(light);
	const buzz = h.style === 'buzz';
	const crown = proj.at(0.1, -110, h.top);
	const strands: P[][] = [];
	if (h.texture === 'cornrows') {
		for (let k = -6; k <= 6; k++) {
			const th = k * 0.2;
			const pts: P[] = [];
			for (let y = hairY(h, th) - 2; y > -126; y -= 12) if (proj.facing(th * (0.6 + 0.4 * ((y + 126) / 60)), y) > 0) pts.push(proj.at(th * (0.6 + 0.4 * Math.min(1, (y + 126) / 60)), y, vol(h, th, y) + 0.5));
			if (pts.length > 2) strands.push(pts);
		}
	}
	if (!buzz && h.texture !== 'curly' && h.texture !== 'tight' && h.texture !== 'cornrows') {
		const sweep = h.part !== undefined ? Math.sign(h.part) : (h.quiffDir ?? 0.4);
		for (let i = 1; i < g.run.length - 1; i += 2) {
			const th = g.run[i].th;
			const yh = hairY(h, th);
			for (const [k, dy] of [[0, 40], [1, 78]] as const) {
				const y0 = yh - dy;
				if (y0 < -124 || proj.facing(th, y0) < 0.05) continue;
				const v0 = vol(h, th, y0);
				const a = proj.at(th - sweep * 0.12, y0, v0 * 0.9);
				const m = proj.at(th - sweep * 0.05, y0 + dy * 0.5, vol(h, th, y0 + dy * 0.5) * 0.9);
				const e = proj.at(th + sweep * 0.03 * (k + 1), y0 + dy * 0.9, vol(h, th, y0 + dy * 0.9) * 0.6);
				strands.push([a, m, e]);
			}
		}
	}
	const curls: {p: P; r: number; a: number}[] = [];
	if (h.texture === 'curly' || h.texture === 'tight') {
		for (let i = 0; i < 16; i++) {
			const th = (random(`c${i}`) - 0.5) * 2 * 2.2;
			const y = -125 + random(`cy${i}`) * (hairY(h, th) + 125);
			if (proj.facing(th, y) < 0.05) continue;
			curls.push({p: proj.at(th, y, vol(h, th, y)), r: h.texture === 'tight' ? 3 : 6 + random(`cr${i}`) * 4, a: random(`ca${i}`) * 360});
		}
	}
	const hc = h.color;
	const hairlinePts = g.run.map((r) => r.p);
	return (
		<g>
			<defs>
				<clipPath id={`cr${uid}`}>
					<path d={g.cap} />
				</clipPath>
				{skullD && (
					<mask id={`ns${uid}`}>
						<rect x={-600} y={-600} width={1200} height={1200} fill="#fff" />
						<path d={skullD} fill="#000" />
					</mask>
				)}
				<clipPath id={`ch${uid}`}>
					<path d={g.hullD} />
				</clipPath>
				<linearGradient id={`fd${uid}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={proj.at(0, -70)[1]} y2={proj.at(Math.PI / 2, -25)[1]}>
					<stop offset="0" stopColor={f.skin} stopOpacity="0" />
					<stop offset="1" stopColor={f.skin} stopOpacity="0.7" />
				</linearGradient>
			</defs>
			{/* soft shadow the hair casts on the forehead */}
			{!buzz && hairlinePts.length > 2 && (
				<g opacity={0.22}>
					<Ink pts={hairlinePts.map((p) => add2(p, [0, 6]))} o={{w: 16, taper: 0.6}} color={shadowTone(f.skin, light.shadow, 0.9)} />
				</g>
			)}
			<g clipPath={`url(#cr${uid})`}>
				<path d={g.cap} fill={hc} stroke={hc} strokeWidth={1.2} opacity={buzz ? 0.62 : 1} />
				<g>
					{/* shadow side */}
					<path d={g.hullD} fill={shadowTone(hc, light.shadow, 0.55)} opacity={buzz ? 0.3 : 0.75} transform={`translate(${-ld[0] * 26},${-ld[1] * 26})`} style={{mixBlendMode: 'normal'}} />
					<path d={g.cap} fill={hc} stroke={hc} strokeWidth={1.2} opacity={buzz ? 0 : 1} transform={`translate(${ld[0] * 10},${ld[1] * 10})`} />
					{/* sheen */}
					{!buzz && h.texture !== 'curly' && h.texture !== 'tight' && (
						<Ink
							pts={resample(g.hullPts, 16)
								.filter((p) => p[1] < crown[1] + 40)
								.map((p) => lerp2(p, crown, 0.32))}
							o={{w: 6, taper: 0.95}}
							color={lighten(hc, 0.3)}
							alpha={0.18}
						/>
					)}
					{strands.map((s, i) =>
						h.texture === 'cornrows' ? (
							<g key={i}>
								<Ink pts={s} o={{w: 9, taper: 0.3}} color={darken(hc, 0.35)} />
								<Ink pts={s} o={{w: 3, taper: 0.5}} color={lighten(hc, 0.35)} alpha={0.6} />
							</g>
						) : (
							<Ink key={i} pts={s} o={{w: 2.2, taper: 0.9}} color={darken(hc, 0.45)} alpha={0.5} />
						),
					)}
					{curls.map((c, i) => (
						<path
							key={i}
							d={`M ${-c.r * 1.2},0 A ${c.r * 1.2},${c.r * 1.2} 0 0,1 ${c.r * 1.2},0 A ${c.r * 0.9},${c.r * 0.7} 0 0,0 ${-c.r * 1.2},0 Z`}
							transform={`translate(${c.p[0]},${c.p[1]}) rotate(${c.a})`}
							fill={i % 3 ? darken(hc, 0.35) : lighten(hc, 0.25)}
							stroke="none"
							opacity={0.3}
						/>
					))}
					{h.fade &&
						(() => {
							// faded sides live on the surface (temples/above the ears), never on the crown
							const fm = surfMesh(proj, S, (th) => (Math.abs(Math.sin(th)) > 0.55 && Math.cos(th) > -0.35 ? -52 : 999), (th) => Math.max(-51, hairY(h, th)), (th, y) => vol(h, th, y) * 0.5 + 0.6, 48, 3);
							return <path d={fm.d} fill={f.skin} stroke={f.skin} strokeWidth={1} opacity={0.5} />;
						})()}
				</g>
				{!buzz && (
					<g mask={skullD ? `url(#ns${uid})` : undefined}>
						<Ink pts={g.hullPts} o={{closed: true, w: 11, tension: h.texture === 'spiky' ? 0.15 : 0.5}} light={light} />
					</g>
				)}
			</g>
			{/* hairline edge */}
			{!buzz && hairlinePts.length > 2 && <Ink pts={hairlinePts} o={{w: 3, taper: 0.7}} alpha={0.85} />}
			{(h.locks ?? []).map((l, i) => {
				const y0 = l.y ?? hairY(h, l.th) - 4;
				const dec = proj.decal(l.th, y0, vol(h, l.th, y0) * 0.6 + 1);
				if (dec.face < 0.05) return null;
				const d: P = [Math.sin(l.dir), Math.cos(l.dir)];
				const n: P = [d[1], -d[0]];
				const tip = mul2(d, l.len);
				const pts: P[] = [mul2(n, -l.w / 2), add2(mul2(d, l.len * 0.55), mul2(n, -l.w * 0.4)), tip, add2(mul2(d, l.len * 0.5), mul2(n, l.w * 0.45)), mul2(n, l.w / 2)];
				return (
					<g key={i} transform={dec.m}>
						<path d={smooth(pts, true, 0.5)} fill={hc} />
						<Ink pts={pts.slice(1, 4)} o={{w: 2.6, taper: 0.7}} />
						<Ink pts={[pts[0], pts[1], pts[2]]} o={{w: 2.4, taper: 0.8}} />
					</g>
				);
			})}
			{h.headband &&
				(() => {
					const band = surfMesh(proj, S, () => h.hairline - 20, () => h.hairline - 9, (th, y) => vol(h, th, y) + 2.5, 48, 1);
					return band.d ? (
						<g>
							<path d={band.d} fill={h.headband} stroke={h.headband} strokeWidth={1.2} />
							<path d={band.d} fill="none" stroke={darken(h.headband, 0.35)} strokeWidth={0.8} opacity={0.5} />
						</g>
					) : null;
				})()}
			{g.bun && g.bun.z >= 0 && <Bun g={g.bun} h={h} light={light} />}
			{S && null}
		</g>
	);
};

/* -------------------------------- BEARD ------------------------------ */

export const beardY = (b: BeardDNA, f: FaceDNA, th: number) => {
	const A = Math.abs(wrapTh(th));
	const m = f.mouthY;
	if (b.style === 'goatee') return A > 0.42 ? 999 : knots([[0, m + 7], [0.3, m + 9], [0.42, m + 16]], A);
	if (b.style === 'chin') return A > 0.8 ? 999 : knots([[0, m + 9], [0.5, m + 16], [0.8, m + 34]], A);
	if (A > 2.0) return 999;
	return knots(
		[
			[0, m + 9],
			[0.28, m + 4],
			[0.48, m - 13],
			[0.85, b.top + 18],
			[1.2, b.top + 4],
			[1.42, b.top - 2],
			[1.55, b.top + 30],
			[1.8, 62],
			[2.0, 80],
		],
		A,
	);
};

export type BeardGeo = {hullPts: P[]; hullD: string; mesh: string; run: {p: P; th: number}[]};

export const beardGeometry = (proj: HeadProj, S: Section[], b: BeardDNA, f: FaceDNA): BeardGeo | null => {
	if (b.style === 'none') return null;
	const stub = b.style === 'stubble';
	const bottom = S[S.length - 1].y;
	const out = (th: number, y: number) => (stub ? 0.6 : b.thick * (0.35 + 0.65 * clamp((y - 20) / 60)) * (Math.abs(wrapTh(th)) > 1.5 ? 0.6 : 1));
	const m = surfMesh(proj, S, (th) => beardY(b, f, th), () => bottom + 0.01, out, 64, 6, 0.0);
	if (m.pts.length < 3) return null;
	// chin underside volume
	const extra: P[] = [];
	if (!stub)
		for (let k = -3; k <= 3; k++) {
			const th = k * 0.22;
			const p = surf(S, th, bottom, 0);
			extra.push(proj.p([p[0] * (b.style === 'goatee' ? 0.7 : 1.2), bottom + b.thick * (b.style === 'goatee' ? 0.4 : 0.9), p[2] - 6] as V3));
		}
	const hp = resample(hull([...m.pts, ...extra]), 56);
	const run = visibleRun(proj, (th) => beardY(b, f, th), () => 1, 0.0);
	const chinBlob = extra.length ? smooth(resample(hull([...extra, ...m.pts.filter((p) => p[1] > proj.at(0, bottom - 20)[1])]), 24), true) : '';
	return {hullPts: hp, hullD: smooth(hp, true), mesh: m.d + chinBlob, run};
};

export const Beard: React.FC<{g: BeardGeo | null; b: BeardDNA; skullD: string; light: Light}> = ({g, b, skullD, light}) => {
	const uid = useUid();
	if (!g) return null;
	const ld = lightDir2(light);
	const stub = b.style === 'stubble';
	const maxY = g.hullPts.reduce((mx, q) => Math.max(mx, q[1]), -1e9);
	const bottom = g.hullPts.filter((p, i) => i % 2 === 0 && p[1] > maxY - 50);
	return (
		<g>
			<defs>
				<clipPath id={`bm${uid}`}>
					<path d={g.mesh} />
				</clipPath>
				<clipPath id={`bs${uid}`}>
					<path d={skullD} />
				</clipPath>
			</defs>
			{stub ? (
				<g clipPath={`url(#bs${uid})`}>
					<path d={g.mesh} fill={b.color} stroke={b.color} strokeWidth={1} opacity={0.26} />
				</g>
			) : (
				<>
					<path d={g.mesh} fill={b.color} stroke={b.color} strokeWidth={1.2} />
					<g clipPath={`url(#bm${uid})`}>
						<path d={g.hullD} fill={shadowTone(b.color, light.shadow, 0.6)} opacity={0.75} transform={`translate(${-ld[0] * 22},${-ld[1] * 22})`} />
						<path d={g.mesh} fill={b.color} stroke={b.color} strokeWidth={1.2} transform={`translate(${ld[0] * 8},${ld[1] * 8})`} />
						{bottom.map((p, i) => (
							<Ink key={i} pts={[add2(p, [0, -16]), add2(p, [((i % 3) - 1) * 2, -4])]} o={{w: 2.2, taper: 0.9}} color={darken(b.color, 0.5)} alpha={0.55} />
						))}
						<Ink pts={g.run.map((r) => add2(r.p, [0, 10]))} o={{w: 8, taper: 0.8}} color={lighten(b.color, 0.3)} alpha={0.3} />
						<Ink pts={g.hullPts} o={{closed: true, w: 10}} light={light} />
					</g>
					{g.run.length > 2 && <Ink pts={g.run.map((r) => r.p)} o={{w: 2.2, taper: 0.8}} alpha={0.45} />}
				</>
			)}
		</g>
	);
};

export const Moustache: React.FC<{proj: HeadProj; f: FaceDNA; b: BeardDNA; light: Light}> = ({proj, f, b, light}) => {
	if (b.style === 'none' || b.moustache < 0.05) return null;
	const dec = proj.decal(0, f.mouthY - 9, 2);
	if (dec.face < 0) return null;
	const W = 21 * f.mouthW * 1.15;
	const t = 4 + b.moustache * 6;
	const stub = b.style === 'stubble';
	const pts: P[] = [
		[-W, 8],
		[-W * 0.7, -t * 0.6],
		[0, -t * 0.8],
		[W * 0.7, -t * 0.6],
		[W, 8],
		[W * 0.55, t * 0.35],
		[0, 1],
		[-W * 0.55, t * 0.35],
	];
	return (
		<g transform={dec.m}>
			<path d={smooth(pts, true, 0.5)} fill={b.color} opacity={stub ? 0.3 : 1} />
			{!stub && (
				<>
					<path d={smooth(pts, true, 0.5)} fill={shadowTone(b.color, light.shadow, 0.5)} opacity={0.35} transform="translate(0,3)" />
					<Ink pts={pts} o={{closed: true, w: 3}} light={light} />
				</>
			)}
		</g>
	);
};
