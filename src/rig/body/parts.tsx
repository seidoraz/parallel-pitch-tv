import React from 'react';
import {add2, len2, mul2, norm2, smooth, sub2, type P} from '../geom';
import {INK, Ink, darken, lighten, lightDir2, shadowTone, useUid} from '../ink';
import type {Light} from '../types';
import type {HandShape} from './skeleton';

/** Shape with cel shadow (multiply overlay), rim light band and ink outline. */
export const Cel: React.FC<{
	d: string;
	color: string;
	light: Light;
	k?: number;
	children?: React.ReactNode;
	outline?: P[] | null;
	outlineW?: number;
	closedSpline?: boolean;
	noInk?: boolean;
	inkMask?: string;
}> = ({d, color, light, k = 11, children, outline, outlineW = 5.4, noInk, inkMask}) => {
	const id = useUid();
	const ld = lightDir2(light);
	return (
		<g>
			<defs>
				<clipPath id={`c${id}`}>
					<path d={d} />
				</clipPath>
				<mask id={`s${id}`}>
					<path d={d} fill="#fff" />
					<path d={d} fill="#000" transform={`translate(${ld[0] * k},${ld[1] * k})`} />
				</mask>
				<mask id={`r${id}`}>
					<path d={d} fill="#fff" />
					<path d={d} fill="#000" transform={`translate(${ld[0] * 3},${ld[1] * 3})`} />
				</mask>
			</defs>
			<path d={d} fill={color} />
			{children && <g clipPath={`url(#c${id})`}>{children}</g>}
			<path d={d} fill={shadowTone(color, light.shadow, 0.5)} mask={`url(#s${id})`} style={{mixBlendMode: 'multiply'}} opacity={0.55} />
			<path d={d} fill={shadowTone(color, light.shadow, 0.3)} mask={`url(#s${id})`} opacity={0.35} />
			<path d={d} fill={light.rim} mask={`url(#r${id})`} opacity={light.rimAlpha * 0.8} />
			{!noInk && outline && (
				<g mask={inkMask}>
					<Ink pts={outline} o={{closed: true, w: outlineW, lightBias: 0.5}} light={light} />
				</g>
			)}
			{!noInk && !outline && <path d={d} fill="none" stroke={INK} strokeWidth={outlineW} strokeLinejoin="round" />}
		</g>
	);
};

/** Tapered limb outline between A and B with a muscle bulge. */
export const capsule = (A: P, B: P, rA: number, rB: number, bulge = 0, bulgeAt = 0.35, bulgeSide = 0): P[] => {
	const v = sub2(B, A);
	const L = len2(v);
	if (L < 2) {
		const r = Math.max(rA, rB);
		return Array.from({length: 10}, (_, i) => add2(A, [Math.cos((i / 10) * Math.PI * 2) * r, Math.sin((i / 10) * Math.PI * 2) * r]));
	}
	const u = norm2(v);
	const n: P = [-u[1], u[0]];
	const M = add2(A, mul2(v, bulgeAt));
	const rM = (rA + (rB - rA) * bulgeAt) + bulge;
	const bl = bulge * (1 + bulgeSide);
	const br = bulge * (1 - bulgeSide);
	return [
		add2(A, mul2(n, rA)),
		add2(M, mul2(n, rM - bulge + bl)),
		add2(add2(A, mul2(v, 0.78)), mul2(n, rA + (rB - rA) * 0.78)),
		add2(B, mul2(n, rB)),
		add2(B, mul2(u, rB * 0.85)),
		add2(B, mul2(n, -rB)),
		add2(add2(A, mul2(v, 0.78)), mul2(n, -(rA + (rB - rA) * 0.78))),
		add2(M, mul2(n, -(rM - bulge + br))),
		add2(A, mul2(n, -rA)),
		add2(A, mul2(u, -rA * 0.85)),
	];
};

export const Limb: React.FC<{pts: P[]; color: string; light: Light; children?: React.ReactNode; inkMask?: string}> = ({pts, color, light, children, inkMask}) => (
	<Cel d={smooth(pts, true, 0.5)} color={color} light={light} outline={pts} k={9} inkMask={inkMask}>
		{children}
	</Cel>
);

/** One continuous limb through three joints (shoulder→elbow→wrist / hip→knee→ankle) with muscle bulges. */
export const limb3 = (A: P, B: P, C: P, rA: number, rB: number, rC: number, b1 = 5, b2 = 4): P[] => {
	const n = (u: P): P => {
		const l = len2(u) || 1;
		return [-u[1] / l, u[0] / l];
	};
	const u1 = sub2(B, A);
	const u2 = sub2(C, B);
	const n1 = n(u1);
	const n2 = n(u2);
	let nb: P = [n1[0] + n2[0], n1[1] + n2[1]];
	const lb = len2(nb);
	nb = lb < 0.2 ? n1 : [nb[0] / lb, nb[1] / lb];
	const at = (p: P, v: P, t: number): P => add2(p, mul2(v, t));
	const m1 = at(A, u1, 0.38);
	const m2 = at(B, u2, 0.3);
	const r1 = rA + (rB - rA) * 0.38 + b1;
	const r2 = rB + (rC - rB) * 0.3 + b2;
	const dir2 = norm2(len2(u2) > 1 ? u2 : u1);
	const dir1 = norm2(len2(u1) > 1 ? u1 : u2);
	return [
		add2(A, mul2(n1, rA)),
		add2(m1, mul2(n1, r1)),
		add2(B, mul2(nb, rB)),
		add2(m2, mul2(n2, r2)),
		add2(C, mul2(n2, rC)),
		add2(C, mul2(dir2, rC * 0.8)),
		add2(C, mul2(n2, -rC)),
		add2(m2, mul2(n2, -r2 + b2 * 0.6)),
		add2(B, mul2(nb, -rB)),
		add2(m1, mul2(n1, -r1 + b1 * 0.5)),
		add2(A, mul2(n1, -rA)),
		add2(A, mul2(dir1, -rA * 0.8)),
	];
};

/* ------------------------------- HANDS ------------------------------- */

const finger = (x: number, y: number, len: number, w: number, ang: number): P[] => {
	const a = (ang * Math.PI) / 180;
	const d: P = [Math.sin(a), Math.cos(a)];
	return [
		[x - w / 2, y],
		[x - w / 2 + d[0] * len, y + d[1] * len],
		[x + d[0] * (len + w * 0.4), y + d[1] * (len + w * 0.4)],
		[x + w / 2 + d[0] * len, y + d[1] * len],
		[x + w / 2, y],
	];
};

/** Hand glyph. Local frame: wrist at origin, fingers toward +y. side 1 = screen-left hand (thumb toward +x). */
export const Hand: React.FC<{shape: HandShape; at: P; dir: P; side: 1 | -1; color: string; light: Light; scale?: number; glove?: boolean}> = ({
	shape,
	at,
	dir,
	side,
	color,
	light,
	scale = 1,
}) => {
	const ang = (Math.atan2(-dir[0], dir[1]) * 180) / Math.PI;
	const fill = color;
	const shade = shadowTone(color, light.shadow, 0.5);
	const parts: {pts: P[]; ink?: boolean}[] = [];
	const palm: P[] = [
		[-15, 0],
		[-19, 18],
		[-17, 36],
		[0, 40],
		[17, 36],
		[19, 16],
		[15, 0],
	];
	let lines: P[][] = [];
	switch (shape) {
		case 'fist':
			parts.push({pts: [[-17, 0], [-21, 16], [-19, 36], [-6, 44], [10, 44], [21, 34], [21, 14], [15, 0]]});
			lines = [
				[[-14, 26], [-2, 28]],
				[[-12, 36], [2, 38]],
				[[-6, 44], [-4, 30], [2, 22]],
			];
			parts.push({pts: [[14, 10], [24, 18], [22, 30], [12, 30], [8, 20]]});
			break;
		case 'point':
			parts.push({pts: [[-17, 0], [-21, 16], [-19, 34], [-4, 40], [12, 38], [20, 28], [21, 12], [15, 0]]});
			parts.push({pts: finger(-10, 34, 34, 11, -4)});
			lines = [[[-2, 32], [10, 34]]];
			parts.push({pts: [[14, 10], [24, 18], [22, 30], [12, 28], [8, 20]]});
			break;
		case 'thumbsUp':
			parts.push({pts: [[-17, 0], [-21, 16], [-19, 36], [-6, 42], [10, 42], [21, 32], [21, 12], [15, 0]]});
			lines = [
				[[-14, 24], [0, 26]],
				[[-12, 34], [4, 36]],
			];
			parts.push({pts: finger(16, 12, 26, 12, -110)});
			break;
		case 'open':
		case 'spread': {
			parts.push({pts: palm});
			const sp = shape === 'spread' ? 9 : 2;
			[-12, -4, 4, 12].forEach((x, i) => parts.push({pts: finger(x, 34, [24, 28, 27, 22][i], 9, (i - 1.5) * sp)}));
			parts.push({pts: finger(17, 12, 22, 10, -(shape === 'spread' ? 70 : 45))});
			break;
		}
		case 'peace':
			parts.push({pts: [[-17, 0], [-21, 16], [-19, 34], [-4, 40], [12, 38], [20, 28], [21, 12], [15, 0]]});
			parts.push({pts: finger(-11, 34, 32, 10, 10)});
			parts.push({pts: finger(-1, 36, 32, 10, -8)});
			parts.push({pts: [[14, 10], [24, 18], [22, 30], [12, 28], [8, 20]]});
			break;
		case 'grip':
			parts.push({pts: [[-17, 0], [-21, 18], [-16, 38], [-2, 46], [14, 42], [21, 26], [19, 8], [14, 0]]});
			lines = [[[-12, 30], [8, 32]]];
			break;
		default: {
			// relaxed: fingers together, slightly curled
			parts.push({pts: [[-16, 0], [-20, 20], [-18, 44], [-8, 54], [6, 54], [16, 44], [19, 22], [15, 0]]});
			lines = [
				[[-8, 34], [-7, 52]],
				[[2, 34], [2, 53]],
			];
			parts.push({pts: [[14, 8], [24, 20], [22, 34], [14, 32], [10, 20]]});
		}
	}
	return (
		<g transform={`translate(${at[0]},${at[1]}) rotate(${ang}) scale(${side * scale},${scale})`}>
			{parts.map((p, i) => (
				<g key={i}>
					<path d={smooth(p.pts, true, 0.5)} fill={fill} />
					<path d={smooth(p.pts, true, 0.5)} fill={shade} opacity={0.35} transform="translate(-3,3)" clipPath="none" />
					<path d={smooth(p.pts, true, 0.5)} fill="none" stroke={INK} strokeWidth={4.2} strokeLinejoin="round" />
				</g>
			))}
			{lines.map((l, i) => (
				<Ink key={i} pts={l} o={{w: 2.2, taper: 0.8}} alpha={0.75} />
			))}
		</g>
	);
};

/* ------------------------------- BOOTS ------------------------------- */

export const Boot: React.FC<{ankle: P; toe: P; heel: P; color: string; light: Light; sole?: string; trim?: string}> = ({ankle, toe, heel, color, light, sole = '#f2f2f2', trim}) => {
	const v = sub2(toe, heel);
	const L = len2(v);
	const u = L > 4 ? norm2(v) : ([1, 0] as P);
	const n: P = [-u[1], u[0]];
	const up: P = n[1] < 0 ? n : mul2(n, -1);
	const w = 15;
	const pts: P[] =
		L > 26
			? [add2(heel, mul2(up, -6)), add2(heel, mul2(up, w + 6)), add2(ankle, mul2(up, 18)), add2(add2(heel, mul2(v, 0.7)), mul2(up, w)), add2(toe, mul2(up, 10)), add2(toe, mul2(u, 10)), add2(toe, mul2(up, -6)), add2(add2(heel, mul2(v, 0.5)), mul2(up, -8))]
			: // foreshortened (seen from front / back)
				[add2(ankle, [-20, -4]), add2(ankle, [-22, 22]), add2(toe, [-18, 12]), add2(toe, [0, 18]), add2(toe, [18, 12]), add2(ankle, [22, 22]), add2(ankle, [20, -4])];
	const d = smooth(pts, true, 0.45);
	const soleLine = L > 26 ? [add2(heel, mul2(up, -4)), add2(add2(heel, mul2(v, 0.5)), mul2(up, -6)), add2(toe, mul2(up, -3))] : [add2(toe, [-18, 12]), add2(toe, [0, 17]), add2(toe, [18, 12])];
	return (
		<g>
			<Cel d={d} color={color} light={light} outline={pts} k={6} outlineW={5}>
				{trim && L > 26 && <path d={smooth([add2(ankle, mul2(up, 6)), add2(add2(heel, mul2(v, 0.62)), mul2(up, 4)), add2(add2(heel, mul2(v, 0.4)), mul2(up, -2))], false)} fill="none" stroke={trim} strokeWidth={5} strokeLinecap="round" />}
			</Cel>
			<Ink pts={soleLine} o={{w: 5, taper: 0.4}} color={sole} />
			<Ink pts={soleLine.map((p) => add2(p, mul2(up, -3)))} o={{w: 2.5, taper: 0.4}} />
		</g>
	);
};

export {darken, lighten};
