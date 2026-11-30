import React from 'react';
import {add2, mul2, norm2, smooth, sub2, type P} from '../geom';
import {INK, Ink, darken, lighten, lightDir2, shadowDir, shadowTone, tint, useUid} from '../ink';
import type {Expr, FaceDNA, Light} from '../types';
import {hull, surf, type HeadProj, type Section} from './geo';
import {TeethDetails} from './Accessories';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ------------------------------- EYE --------------------------------- */

export const Eye: React.FC<{proj: HeadProj; s: -1 | 1; f: FaceDNA; e: Expr; look: [number, number]; blink: number; light: Light}> = ({
	proj,
	s,
	f,
	e,
	look,
	blink,
	light,
}) => {
	const uid = useUid();
	const dec = proj.decal(s * f.eyeTh, f.eyeY - e.cheek * 2, 1);
	if (dec.face < 0.02) return null;
	const w = f.eyeW;
	const h = f.eyeH;
	const inner = -s * w;
	const outer = s * w;
	const lid = clamp(e.lid + (1 - e.lid) * blink);
	const yLow = h * 0.42 * (1 - e.lidLow * 1.5) - e.cheek * 1.5;
	const yTop0 = -h * (0.95 + e.eyeWide * 0.5) * (1 - f.hooded * 0.22);
	const yTop = lerp(yTop0, yLow - 0.4, lid);
	const tilt = f.eyeTilt;
	const cap = (y: number, lim: number) => Math.min(y, lim);
	const Ci: P = [inner, 1.5];
	const Co: P = [outer, -tilt];
	const U1: P = [inner * 0.45, cap(yTop * 0.84 + e.lidAngle * 0.42 * (1 - lid), yLow * 0.9 - 0.3)];
	const U2: P = [outer * 0.32, cap(yTop * 0.98 - e.lidAngle * 0.1 - tilt * 0.3, yLow - 0.3)];
	const D1: P = [outer * 0.35, yLow - tilt * 0.3];
	const D2: P = [inner * 0.45, yLow * 0.92];
	const open = U2[1] < D1[1] - 1.2;
	const sclera = smooth([Ci, U1, U2, Co, D1, D2], true, 0.55);
	const g: P = [look[0] * w * 0.42, look[1] * h * 0.3 + 1];
	const ir = f.iris;
	const fl = f.lash ?? 0.15;
	const lash: P[] = [Ci, U1, U2, Co, add2(Co, [s * w * 0.14 * fl, (-h * 0.3 - tilt * 0.2) * fl])];
	const crease: P[] = [add2(U1, [0, -5 - (1 - f.hooded) * 4]), add2(U2, [0, -6 - (1 - f.hooded) * 4]), add2(Co, [s * 1, -4])];
	return (
		<g transform={dec.m}>
			{open && (
				<>
					<defs>
						<clipPath id={`e${uid}`}>
							<path d={sclera} />
						</clipPath>
					</defs>
					<path d={sclera} fill="#f6f0e6" />
					<g clipPath={`url(#e${uid})`}>
						<circle cx={g[0]} cy={g[1]} r={ir} fill={f.eyeColor} />
						<circle cx={g[0]} cy={g[1] + ir * 0.35} r={ir * 0.7} fill={lighten(f.eyeColor, 0.25)} opacity={0.5} />
						<circle cx={g[0]} cy={g[1]} r={ir} fill="none" stroke={darken(f.eyeColor, 0.55)} strokeWidth={1.6} />
						<circle cx={g[0]} cy={g[1]} r={ir * 0.48 * e.pupil} fill="#0c0806" />
						<circle cx={g[0] - ir * 0.38} cy={g[1] - ir * 0.42} r={ir * 0.3} fill="#fff" />
						<circle cx={g[0] + ir * 0.35} cy={g[1] + ir * 0.3} r={ir * 0.13} fill="#fff" opacity={0.85} />
						{/* lid shadow on the eyeball */}
						<path d={smooth([add2(Ci, [0, 2]), add2(U1, [0, 3.5]), add2(U2, [0, 3.5]), add2(Co, [0, 2])], false)} fill="none" stroke={shadowTone('#f6f0e6', light.shadow, 0.6)} strokeWidth={5} opacity={0.45} />
					</g>
					<Ink pts={[Co, D1, D2]} o={{w: 2.1, weights: [0.5, 1, 0.3], taper: 0.6}} alpha={0.7} />
				</>
			)}
			<Ink pts={crease} o={{w: 2, taper: 0.9}} alpha={0.45} />
			<Ink pts={lash} o={{w: 3.8, weights: [0.45, 1, 1.1, 0.95, 0.3], taper: 0.4}} />
			{f.bags > 0.05 && <Ink pts={[add2(D2, [0, 6]), add2(D1, [0, 6.5])]} o={{w: 1.7, taper: 0.9}} alpha={0.35 * f.bags} />}
		</g>
	);
};

/* ------------------------------- BROW -------------------------------- */

export const Brow: React.FC<{proj: HeadProj; s: -1 | 1; f: FaceDNA; e: Expr; color: string}> = ({proj, s, f, e, color}) => {
	const th = s * (f.eyeTh + 0.03 + f.browGap * 0.1 - e.browIn * 0.045);
	const dec = proj.decal(th, f.eyeY - f.browY - e.browY - e.cheek * 1.5 - (s === 1 ? (f.browAsym ?? 0) : 0), 2);
	if (dec.face < 0.0) return null;
	const L = f.browLen;
	const inner = -s;
	const outer = s;
	const ang = e.browAngle + f.browAngle;
	const pts: P[] = [
		[inner * L * 0.5, -ang * 0.42 + 2],
		[inner * L * 0.1, -f.browArch - ang * 0.18],
		[outer * L * 0.22, -f.browArch - 1 + ang * 0.02],
		[outer * L * 0.52, 3 + ang * 0.12],
	];
	return (
		<g transform={dec.m}>
			<Ink pts={pts} o={{w: f.browW, weights: [1.05, 1.1, 0.9, 0.35], taper: 0.3}} color={color} />
		</g>
	);
};

/* ------------------------------- NOSE -------------------------------- */

export const Nose: React.FC<{proj: HeadProj; S: Section[]; f: FaceDNA; light: Light; yaw: number}> = ({proj, S, f, light, yaw}) => {
	const uid = useUid();
	if (proj.facing(0, f.eyeY + f.noseLen) < -0.05) return null;
	const top = f.eyeY + 4;
	const tipY = f.eyeY + f.noseLen;
	const pr = f.noseProj;
	const nw = f.noseW;
	const P3 = (th: number, y: number, out: number) => proj.p(surf(S, th, y, out));
	const B = P3(0, top, 1);
	const Bm = P3(0, (top + tipY) / 2 - 2, pr * 0.55 + f.noseHook * 7);
	const T = P3(0, tipY, pr);
	const TL = P3(-0.07 * nw, tipY - 1, pr * 0.8 * f.noseTip);
	const TR = P3(0.07 * nw, tipY - 1, pr * 0.8 * f.noseTip);
	const Tb = P3(0, tipY + 5, pr * 0.72);
	const WL = P3(-0.19 * nw, tipY + 3, pr * 0.22);
	const WR = P3(0.19 * nw, tipY + 3, pr * 0.22);
	const Sb = P3(0, tipY + 9, pr * 0.15);
	const BL = P3(-0.08, top + 6, 2);
	const BR = P3(0.08, top + 6, 2);
	const H = hull([B, Bm, T, TL, TR, Tb, WL, WR, Sb, BL, BR]);
	const d = smooth(H, true, 0.35);
	// outline only on the side facing away (turn side or shadow side)
	const sd = shadowDir(light);
	const side: P = Math.abs(yaw) > 8 ? [Math.sign(yaw), 0.45] : [sd[0] * 0.8, 0.6];
	const n = H.length;
	const keep = H.map((p, i) => {
		const a = H[(i - 1 + n) % n];
		const b = H[(i + 1) % n];
		const t = norm2(sub2(b, a));
		// hull from monotone chain is CCW in y-down => outward normal = (t.y, -t.x)
		const no: P = [t[1], -t[0]];
		return no[0] * side[0] + no[1] * side[1] > 0.1;
	});
	// longest circular run
	let best: number[] = [];
	for (let st = 0; st < n; st++) {
		if (!keep[st] || keep[(st - 1 + n) % n]) continue;
		const run: number[] = [];
		for (let k = st; keep[k % n] && run.length < n; k++) run.push(k % n);
		if (run.length > best.length) best = run;
	}
	if (!best.length && keep.every(Boolean)) best = H.map((_, i) => i);
	const skin = f.skin;
	const ld = lightDir2(light);
	const face = proj.facing(0, tipY);
	const wingVis = (s: number) => proj.facing(s * 0.19 * nw, tipY + 3) > 0.25;
	const wd = (s: number) => proj.decal(s * 0.13 * nw, tipY + 5, pr * 0.2);
	return (
		<g>
			<defs>
				<mask id={`n${uid}`}>
					<path d={d} fill="#fff" />
					<path d={d} fill="#000" transform={`translate(${ld[0] * 7},${ld[1] * 7})`} />
				</mask>
			</defs>
			{/* cast shadow under the nose */}
			<g transform={proj.decal(0, tipY + 11, 2).m}>
				<ellipse cx={-ld[0] * 6} cy={0} rx={13 * nw} ry={4.5} fill={shadowTone(skin, light.shadow, 0.6)} opacity={0.55} />
			</g>
			<path d={d} fill={skin} />
			<path d={d} fill={shadowTone(skin, light.shadow, 0.42)} mask={`url(#n${uid})`} opacity={0.9} />
			<ellipse cx={T[0] + ld[0] * 3} cy={T[1] - 3 + ld[1] * 2} rx={3.4} ry={2.4} fill="#fff" opacity={0.35} />
			{([-1, 1] as const).map((s) =>
				wingVis(s) ? (
					<g key={s} transform={wd(s).m}>
						<ellipse cx={0} cy={0} rx={3.8} ry={2.1} fill={darken(skin, 0.6)} opacity={0.75} />
						<Ink pts={[[s * 6, -7], [s * 9, -2], [s * 6, 2]]} o={{w: 2.2, taper: 0.8}} alpha={0.75} />
					</g>
				) : null,
			)}
			{(() => {
				const midY = (B[1] + T[1]) / 2 + (T[1] - B[1]) * 0.15 * face;
				const run = face > 0.8 ? best.filter((i) => H[i][1] > midY) : best;
				return run.length > 2 ? <Ink pts={run.map((i) => H[i])} o={{w: face > 0.85 ? 3.2 : 4.4, taper: 0.85, tension: 0.4}} /> : null;
			})()}
		</g>
	);
};

/* ------------------------------- MOUTH ------------------------------- */

export const Mouth: React.FC<{proj: HeadProj; f: FaceDNA; e: Expr; talk: number; light: Light}> = ({proj, f, e, talk, light}) => {
	const uid = useUid();
	const o = clamp(Math.max(e.open, talk));
	const dec = proj.decal(e.asym * 0.04, f.mouthY + (e.jawDrop * 6 + o * 3), 1);
	if (dec.face < -0.05) return null;
	const W = 21 * f.mouthW * e.mouthW * (1 + talk * 0.05);
	const c = (e.curve + f.smileBase) * (1 - talk * 0.35);
	const a = e.asym;
	const Lc: P = [-W, -c * 7.5 - a * 5];
	const Rc: P = [W, -c * 7.5 + a * 5];
	const up = c * 6.5 - o * 3 - e.sneer * 3;
	const sneerL = e.sneer * (a >= 0 ? 0.4 : 1);
	const sneerR = e.sneer * (a >= 0 ? 1 : 0.4);
	const U: P[] = [Lc, [-W * 0.5, up - sneerL * 4], [0, up - 1], [W * 0.5, up - sneerR * 4], Rc];
	const skin = f.skin;
	const lipC = tint(shadowTone(skin, light.shadow, 0.35), '#b8564a', 0.35);
	if (o < 0.06) {
		const lowY = 8 + f.lipLower * 5 - c * 1.5;
		return (
			<g transform={dec.m}>
				<ellipse cx={0} cy={lowY - 2} rx={W * 0.5} ry={3 + f.lipLower * 3} fill={lipC} opacity={0.35} />
				<Ink pts={U} o={{w: 4, weights: [0.35, 1, 1.1, 1, 0.35], taper: 0.5}} />
				{Math.abs(c) > 0.3 && (
					<>
						<Ink pts={[add2(Lc, [-3, 3 * Math.sign(c)]), add2(Lc, [1.5, -1.5 * Math.sign(c)])]} o={{w: 2.4, taper: 0.8}} alpha={0.8} />
						<Ink pts={[add2(Rc, [3, 3 * Math.sign(c)]), add2(Rc, [-1.5, -1.5 * Math.sign(c)])]} o={{w: 2.4, taper: 0.8}} alpha={0.8} />
					</>
				)}
				<Ink pts={[[-W * 0.32, lowY], [0, lowY + 1.6], [W * 0.32, lowY]]} o={{w: 2.4, taper: 0.9}} alpha={0.45} />
			</g>
		);
	}
	const lowY = up + 5 + o * 40 * (0.55 + e.jawDrop * 0.6) + Math.max(0, c) * 6;
	const Lo: P[] = [Rc, [W * 0.55, lowY * 0.86 + c * 2], [0, lowY], [-W * 0.55, lowY * 0.86 + c * 2]];
	const shape = smooth([...U, ...Lo.slice(1)], true, 0.45);
	const th = (6.5 + o * 3) * e.teeth * f.teethSize;
	const teeth = smooth([add2(U[0], [2, -2]), add2(U[1], [0, -3]), add2(U[2], [0, -3]), add2(U[3], [0, -3]), add2(U[4], [-2, -2]), add2(U[4], [-3, th * 0.6]), [W * 0.5, U[3][1] + th], [0, up + th + 0.5], [-W * 0.5, U[1][1] + th], add2(U[0], [3, th * 0.6])], true, 0.4);
	const lt = 6 * e.lowerTeeth * f.teethSize;
	const lowTeeth = smooth([[-W * 0.55, lowY * 0.86 + 3], [-W * 0.45, lowY * 0.86 - lt], [0, lowY - lt - 1], [W * 0.45, lowY * 0.86 - lt], [W * 0.55, lowY * 0.86 + 3], [0, lowY + 4]], true, 0.4);
	return (
		<g transform={dec.m}>
			<defs>
				<clipPath id={`m${uid}`}>
					<path d={shape} />
				</clipPath>
			</defs>
			<path d={shape} fill="#3b1114" />
			<g clipPath={`url(#m${uid})`}>
				<ellipse cx={0} cy={lowY - 2} rx={W * 0.6} ry={7 + o * 7} fill="#c94b4f" />
				<ellipse cx={-W * 0.15} cy={lowY - 5} rx={W * 0.2} ry={3} fill="#e0767a" opacity={0.6} />
				{e.teeth > 0.05 && <path d={teeth} fill="#fbf5ea" />}
				{e.teeth > 0.05 && <line x1={0} x2={0} y1={up - 2} y2={up + th * 0.8} stroke="#d9cfc2" strokeWidth={1} />}
				{e.teeth > 0.05 && (f.gap || f.braces) && <TeethDetails W={W} up={up} th={th} gap={f.gap} braces={f.braces} />}
				{e.lowerTeeth > 0.05 && o > 0.3 && <path d={lowTeeth} fill="#f1ebdf" />}
			</g>
			<Ink pts={[...U, ...Lo.slice(1)]} o={{closed: true, w: 3.6, tension: 0.45}} light={light} />
			<Ink pts={[[-W * 0.35, lowY + 6], [0, lowY + 8], [W * 0.35, lowY + 6]]} o={{w: 2.4, taper: 0.9}} alpha={0.4} />
		</g>
	);
};

/* -------------------------------- EAR -------------------------------- */

export const Ear: React.FC<{proj: HeadProj; s: -1 | 1; f: FaceDNA; light: Light; front: boolean}> = ({proj, s, f, light, front}) => {
	const th = s * 1.62;
	const y = f.eyeY + 12;
	const face = proj.facing(th, y);
	const isFront = face >= 0.22;
	if (isFront !== front) return null;
	if (face < -0.55) return null;
	const pos = proj.at(th, y, -2);
	const k = f.earSize;
	// in front-ish views the ear is seen edge-on: narrow it, push it outward
	const side = proj.p([s * 100, 0, 0])[0] >= proj.p([0, 0, 0])[0] ? 1 : -1;
	const narrow = 0.78 + 0.22 * Math.abs(face);
	const push = -(1 - Math.abs(face)) * 3 + (f.earOut - 1) * 3;
	const skin = f.skin;
	const outline: P[] = [
		[-7, -20],
		[4, -27],
		[16, -24],
		[21, -9],
		[18, 8],
		[9, 25],
		[-4, 22],
	].map(([x, yy]) => [x * narrow * side * k * 1.1, yy * k * 1.1] as P);
	const innerC: P[] = [
		[4, -16],
		[13, -12],
		[13, 4],
		[6, 13],
	].map(([x, yy]) => [x * narrow * side * k * 1.1, yy * k * 1.1] as P);
	return (
		<g transform={`translate(${pos[0] + side * push},${pos[1]})`}>
			<path d={smooth(outline, true)} fill={skin} />
			<path d={smooth(outline, true)} fill={shadowTone(skin, light.shadow, 0.45)} opacity={0.35} />
			<Ink pts={innerC} o={{w: 2.4, taper: 0.8}} color={darken(skin, 0.45)} />
			<Ink pts={outline} o={{closed: true, w: 4.5}} light={light} />
		</g>
	);
};

/* ----------------------------- FACE MARKS ---------------------------- */

export const SurfLine: React.FC<{proj: HeadProj; pts: [number, number][]; w: number; alpha: number; color?: string}> = ({proj, pts, w, alpha, color = INK}) => {
	const mid = pts[Math.floor(pts.length / 2)];
	const fc = proj.facing(mid[0], mid[1]);
	if (fc < 0.08 || alpha < 0.02) return null;
	const sp = pts.map(([th, y]) => proj.at(th, y, 1));
	return <Ink pts={sp} o={{w: w * (0.5 + 0.5 * fc), taper: 0.9}} alpha={alpha * clamp(fc * 2)} color={color} />;
};

export const faceLines = (f: FaceDNA, e: Expr): {pts: [number, number][]; w: number; a: number}[] => {
	const out: {pts: [number, number][]; w: number; a: number}[] = [];
	const tipY = f.eyeY + f.noseLen;
	const nl = clamp(f.nasolabial + e.cheek * 0.5 + Math.max(0, e.curve) * 0.25 + e.sneer * 0.4);
	for (const s of [-1, 1]) {
		if (nl > 0.05)
			out.push({
				pts: [
					[s * 0.28 * f.noseW, tipY + 2],
					[s * (0.36 + e.cheek * 0.03), f.mouthY - 4],
					[s * 0.38, f.mouthY + 8],
				],
				w: 2.6,
				a: 0.55 * nl,
			});
		if (f.cheekbones > 0.05)
			out.push({
				pts: [
					[s * 0.95, f.eyeY + 26],
					[s * 0.72, f.eyeY + 38],
				],
				w: 2.4,
				a: 0.45 * f.cheekbones,
			});
		if (f.age > 0.05) {
			for (let k = 0; k < 3; k++)
				out.push({
					pts: [
						[s * (f.eyeTh + 0.24), f.eyeY - 4 + k * 6],
						[s * (f.eyeTh + 0.33), f.eyeY - 7 + k * 8],
					],
					w: 1.6,
					a: 0.4 * f.age,
				});
		}
	}
	if (f.age > 0.05)
		for (const y of [-78, -68])
			out.push({
				pts: [
					[-0.3, y + 1],
					[0, y],
					[0.3, y + 1],
				],
				w: 1.8,
				a: 0.35 * f.age + Math.max(0, e.browY) * 0.03,
			});
	if (e.browAngle < -10 || e.browIn > 0.5)
		for (const s of [-1, 1])
			out.push({
				pts: [
					[s * 0.06, f.eyeY - f.browY - 2],
					[s * 0.05, f.eyeY - f.browY - 12],
				],
				w: 1.8,
				a: 0.45,
			});
	if (f.chinCleft)
		out.push({
			pts: [
				[0, 84 * f.faceLen + f.chinLen],
				[0, 92 * f.faceLen + f.chinLen],
			],
			w: 1.8,
			a: 0.5,
		});
	return out;
};

export {mul2};
