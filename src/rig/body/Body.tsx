import React from 'react';
import {random} from 'remotion';
import type {Kit} from '../../engine/character/types';
import {lerp2, mv, smooth, sub2, v3add, v3lerp, type M3, type P, type V3} from '../geom';
import {INK, Ink, darken, lighten, lightDir2, shadowTone, useUid} from '../ink';
import {Head} from '../head/Head';
import {hull} from '../head/geo';
import type {Character, Expr, Light} from '../types';
import {Boot, Cel, Hand, Limb, capsule, limb3} from './parts';
import {DIM, groundOffset, solve, type Pose3, type Skeleton} from './skeleton';

const P2 = (v: V3): P => [v[0], v[1]];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ------------------------------ torso surface ------------------------------ */

type TS = {t: number; w: number; d: number; c: number};

const torsoSections = (ch: Character, skirt = 0): TS[] => {
	const b = ch.body;
	const d = DIM(b);
	const extra: TS[] =
		skirt > 0.5
			? [
					{t: -0.66, w: d.hipW + 52, d: 60, c: 2},
					{t: -0.36, w: d.hipW + 46, d: 56, c: 2},
				]
			: skirt > 0
				? [{t: -0.2, w: d.hipW + 38, d: 52, c: 2}]
				: [];
	return [
		...extra,
		{t: -0.07, w: d.hipW + 30, d: 46, c: 0},
		{t: 0.1, w: d.hipW + 34, d: 50, c: 2},
		{t: 0.3, w: 74 * b.build, d: 48, c: 2},
		{t: 0.55, w: 82 * b.build, d: 60 * b.chest, c: 6},
		{t: 0.76, w: 90 * b.build, d: 66 * b.chest, c: 8},
		{t: 0.88, w: d.shW - 4, d: 60, c: 4},
		{t: 0.95, w: d.shW - 22, d: 50, c: 0},
		{t: 1.0, w: d.neckR + 24, d: d.neckR + 12, c: -4},
		{t: 1.04, w: d.neckR + 4, d: d.neckR + 2, c: -4},
	];
};

class TorsoSurf {
	S: TS[];
	sk: Skeleton;
	T: number;
	constructor(ch: Character, sk: Skeleton, skirt = 0) {
		this.S = torsoSections(ch, skirt);
		this.sk = sk;
		this.T = DIM(ch.body).torso;
	}
	sec(t: number): TS {
		const S = this.S;
		if (t <= S[0].t) return S[0];
		for (let i = 0; i < S.length - 1; i++) {
			if (t <= S[i + 1].t) {
				const k = (t - S[i].t) / (S[i + 1].t - S[i].t);
				return {t, w: S[i].w + (S[i + 1].w - S[i].w) * k, d: S[i].d + (S[i + 1].d - S[i].d) * k, c: S[i].c + (S[i + 1].c - S[i].c) * k};
			}
		}
		return S[S.length - 1];
	}
	frame(t: number): {o: V3; R: M3} {
		const sk = this.sk;
		if (t <= 0.3) return {o: v3add(sk.pelvis, mv(sk.Rp, [0, -this.T * t, 0])), R: sk.Rp};
		return {o: v3add(sk.waist, mv(sk.Rc, [0, -this.T * (t - 0.3), 0])), R: sk.Rc};
	}
	pt(th: number, t: number, out = 0): V3 {
		const s = this.sec(t);
		const {o, R} = this.frame(t);
		const dd = Math.cos(th) >= 0 ? s.d : s.d * 0.92;
		const nx = Math.sin(th) / s.w;
		const nz = Math.cos(th) / dd;
		const nl = Math.hypot(nx, nz) || 1;
		return v3add(o, mv(R, [s.w * Math.sin(th) + (nx / nl) * out, 0, s.c + dd * Math.cos(th) + (nz / nl) * out]));
	}
	facing(th: number, t: number): number {
		const s = this.sec(t);
		const {R} = this.frame(t);
		const dd = Math.cos(th) >= 0 ? s.d : s.d * 0.92;
		const n = [Math.sin(th) / s.w, 0, Math.cos(th) / dd] as V3;
		const l = Math.hypot(n[0], n[2]);
		return mv(R, [n[0] / l, 0, n[2] / l])[2];
	}
	bands(t0 = -0.07, t1 = 1.04): string[] {
		const ts = this.S.map((s) => s.t).filter((t) => t >= t0 && t <= t1);
		const ring = (t: number) => Array.from({length: 28}, (_, k) => P2(this.pt((k / 28) * Math.PI * 2, t)));
		const out: string[] = [];
		for (let i = 1; i < ts.length; i++) {
			const h = hull([...ring(ts[i - 1]), ...ring(ts[i])]);
			out.push(h.map((p, j) => `${j ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('') + 'Z');
		}
		return out;
	}
	mesh(th0: number, th1: number, t0: number, t1: number, cols = 6, rows = 8, skew = 0): string {
		let d = '';
		for (let i = 0; i < cols; i++)
			for (let j = 0; j < rows; j++) {
				const a0 = th0 + ((th1 - th0) * i) / cols;
				const a1 = th0 + ((th1 - th0) * (i + 1)) / cols;
				const b0 = t0 + ((t1 - t0) * j) / rows;
				const b1 = t0 + ((t1 - t0) * (j + 1)) / rows;
				const sk0 = skew * b0;
				const sk1 = skew * b1;
				if (this.facing((a0 + a1) / 2 + (sk0 + sk1) / 2, (b0 + b1) / 2) < -0.02) continue;
				const q = [P2(this.pt(a0 + sk0, b0, 0.5)), P2(this.pt(a1 + sk0, b0, 0.5)), P2(this.pt(a1 + sk1, b1, 0.5)), P2(this.pt(a0 + sk1, b1, 0.5))];
				d += q.map((p, k) => `${k ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('') + 'Z';
			}
		return d;
	}
	decal(th: number, t: number): {m: string; face: number} {
		const o = P2(this.pt(th, t, 1));
		const s = this.sec(t);
		const dth = 0.05;
		const a = P2(this.pt(th - dth, t, 1));
		const b = P2(this.pt(th + dth, t, 1));
		const arc = 2 * dth * Math.max(10, Math.hypot(s.w * Math.cos(th), s.d * Math.sin(th)));
		const ex = [(b[0] - a[0]) / arc, (b[1] - a[1]) / arc];
		const c = P2(this.pt(th, t - 0.02, 1));
		const e = P2(this.pt(th, t + 0.02, 1));
		const ey = [(c[0] - e[0]) / (0.04 * this.T), (c[1] - e[1]) / (0.04 * this.T)];
		const r = (n: number) => Math.round(n * 1000) / 1000;
		return {m: `matrix(${r(ex[0])},${r(ex[1])},${r(ey[0])},${r(ey[1])},${r(o[0])},${r(o[1])})`, face: this.facing(th, t)};
	}
}

/* ------------------------------ union shading ------------------------------ */

const UnionCel: React.FC<{ds: string[]; color: string; light: Light; children?: React.ReactNode; w?: number}> = ({ds, color, light, children, w = 11}) => {
	const id = useUid();
	const ld = lightDir2(light);
	const sd: P = [-ld[0], -ld[1]];
	const all = ds.join('');
	return (
		<g>
			<defs>
				<clipPath id={`u${id}`}>
					{ds.map((d, i) => (
						<path key={i} d={d} />
					))}
				</clipPath>
				<mask id={`m${id}`}>
					{ds.map((d, i) => (
						<path key={i} d={d} fill="#fff" />
					))}
					{ds.map((d, i) => (
						<path key={`b${i}`} d={d} fill="#000" transform={`translate(${ld[0] * 14},${ld[1] * 14})`} />
					))}
				</mask>
				<mask id={`r${id}`}>
					{ds.map((d, i) => (
						<path key={i} d={d} fill="#fff" />
					))}
					{ds.map((d, i) => (
						<path key={`b${i}`} d={d} fill="#000" transform={`translate(${ld[0] * 2.2},${ld[1] * 2.2})`} />
					))}
				</mask>
			</defs>
			{ds.map((d, i) => (
				<path key={i} d={d} fill="none" stroke={INK} strokeWidth={w} strokeLinejoin="round" transform={`translate(${sd[0] * 1.3},${sd[1] * 1.3})`} />
			))}
			<path d={all} fill={color} stroke={color} strokeWidth={1.2} />
			{children && <g clipPath={`url(#u${id})`}>{children}</g>}
			<path d={all} fill={shadowTone(color, light.shadow, 0.55)} mask={`url(#m${id})`} opacity={0.62} />
			<path d={all} fill={light.rim} mask={`url(#r${id})`} opacity={light.rimAlpha * 0.55} />
		</g>
	);
};

/* ----------------------------------- body ---------------------------------- */

export type BodyProps = {
	ch: Character;
	kit: Kit;
	pose: Pose3;
	e: Expr;
	look: [number, number];
	talk: number;
	blink: number;
	t: number;
	light: Light;
	/** object drawn in the right (screen-right) hand */
	hold?: React.ReactNode;
	holdLeft?: React.ReactNode;
	/** object held with both hands (drawn between the wrists, on top) */
	holdBoth?: React.ReactNode;
};

type Part = {z: number; el: React.ReactNode; key: string};

export const Body: React.FC<BodyProps> = ({ch, kit, pose, e, look, talk, blink, t, light, hold, holdLeft, holdBoth}) => {
	const uidT = useUid();
	const sk = solve(pose, ch.body);
	const lift = -groundOffset(sk) - (pose.air ?? 0);
	const d = DIM(ch.body);
	const skin = ch.face.skin;
	const style = kit.style ?? 'kit';
	const longSleeve = style !== 'kit' || !!kit.longSleeves;
	const longLegs = style !== 'kit';
	const sleeveColor = kit.pattern === 'sleeves' ? (kit.shirt2 ?? '#fff') : kit.shirt;
	const skirt = style === 'coat' ? 1 : style === 'suit' ? 0.3 : 0;
	const torso = new TorsoSurf(ch, sk, skirt);
	const A = ch.body.arm;
	const Lg = ch.body.leg;
	const parts: Part[] = [];
	const z = (...vs: V3[]) => vs.reduce((a, v) => a + v[2], 0) / vs.length;
	const torsoZ = z(sk.pelvis, sk.neckBase);

	/* legs */
	(['l', 'r'] as const).forEach((s) => {
		const H = P2(sk.hip[s]);
		const K = P2(sk.kn[s]);
		const An = P2(sk.an[s]);
		const thigh = capsule(H, K, 48 * Lg, 31 * Lg, 8, 0.3);
		const shin = capsule(K, An, 30 * Lg, 18 * Lg, 6, 0.27);
		const legColor = longLegs ? kit.shorts : skin;
		const sockTop = lerp2(K, An, 0.2);
		const zl = z(sk.hip[s], sk.kn[s], sk.an[s]);
		parts.push({
			key: `leg${s}`,
			z: Math.min(zl, torsoZ - 1) - (zl < torsoZ ? 0 : -0.5),
			el: (
				<g>
					<Limb pts={limb3(H, K, An, 48 * Lg, 30 * Lg, 18 * Lg, 6, 6)} color={legColor} light={light} />
					{!longLegs && (
						<>
							<Limb pts={capsule(sockTop, An, 31 * Lg, 20 * Lg, 4, 0.2)} color={kit.socks} light={light} />
							{(() => {
								const a0 = lerp2(sockTop, An, 0.03);
								const a1 = lerp2(sockTop, An, 0.11);
								const u = sub2(An, sockTop);
								const L = Math.hypot(u[0], u[1]) || 1;
								const n: P = [(-u[1] / L) * 31 * Lg, (u[0] / L) * 31 * Lg];
								const q: P[] = [[a0[0] + n[0], a0[1] + n[1]], [a1[0] + n[0] * 0.97, a1[1] + n[1] * 0.97], [a1[0] - n[0] * 0.97, a1[1] - n[1] * 0.97], [a0[0] - n[0], a0[1] - n[1]]];
								return <path d={`M${q.map((p) => p.join(',')).join('L')}Z`} fill={kit.trim ?? lighten(kit.socks, 0.4)} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />;
							})()}
						</>
					)}
					{!longLegs && <Limb pts={capsule(H, lerp2(H, K, 0.46), 55 * Lg, 46 * Lg, 2, 0.5)} color={kit.shorts} light={light} />}
					<Boot ankle={An} toe={P2(sk.toe[s])} heel={P2(sk.heel[s])} color={kit.boots ?? (style === 'suit' ? '#16120f' : '#1f1f22')} light={light} sole={style === 'suit' ? '#3a2a20' : '#f0f0f0'} trim={style === 'suit' ? undefined : (kit.trim ?? '#e33')} />
				</g>
			),
		});
	});

	/* shorts / pelvis block */
	parts.push({
		key: 'pelvis',
		z: torsoZ - 0.5,
		el: <UnionCel ds={torso.bands(-0.07, 0.1)} color={kit.shorts} light={light} />,
	});

	/* torso */
	const bands = torso.bands(skirt > 0.5 ? -0.66 : skirt > 0 ? -0.2 : 0.03, 1.04);
	const c2 = kit.shirt2 ?? darken(kit.shirt, 0.3);
	const pattern: React.ReactNode[] = [];
	if (style === 'kit') {
		if (kit.pattern === 'stripes') for (let k = -4; k <= 4; k++) pattern.push(<path key={`s${k}`} d={torso.mesh(k * 0.44 - 0.11, k * 0.44 + 0.11, 0, 1.0, 2, 8)} fill={c2} stroke={c2} strokeWidth={0.6} />);
		if (kit.pattern === 'hoops') for (const t0 of [0.12, 0.38, 0.64]) pattern.push(<path key={`h${t0}`} d={torso.mesh(-Math.PI, Math.PI, t0, t0 + 0.12, 24, 2)} fill={c2} stroke={c2} strokeWidth={0.6} />);
		if (kit.pattern === 'center') {
			pattern.push(<path key="cw" d={torso.mesh(-0.34, 0.34, 0, 1.0, 4, 8)} fill="#ffffff" stroke="#ffffff" strokeWidth={0.6} />);
			pattern.push(<path key="cr" d={torso.mesh(-0.27, 0.27, 0, 1.0, 4, 8)} fill={c2} stroke={c2} strokeWidth={0.6} />);
		}
		if (kit.pattern === 'halves') pattern.push(<path key="hv" d={torso.mesh(0, Math.PI, 0, 1.0, 8, 8)} fill={c2} stroke={c2} strokeWidth={0.6} />);
		if (kit.pattern === 'sash') pattern.push(<path key="sa" d={torso.mesh(-1.5, -0.9, 0, 1.0, 3, 10, 2.4)} fill={c2} stroke={c2} strokeWidth={0.6} />);
	}
	if (style === 'coat' || style === 'suit' || style === 'jacket') {
		const t0 = skirt > 0.5 ? -0.66 : skirt > 0 ? -0.2 : 0.03;
		pattern.push(<path key="open" d={torso.mesh(-0.025, 0.025, t0, 0.7, 1, 12)} fill={INK} opacity={0.85} />);
		for (const bt of [0.12, 0.3, 0.48]) {
			const bd = torso.decal(0.08, bt);
			if (bd.face > 0.2) pattern.push(<g key={`b${bt}`} transform={bd.m}><circle r={4} fill={darken(kit.shirt, 0.45)} stroke={INK} strokeWidth={1.5} /></g>);
		}
		if (style === 'coat') {
			const v = torso.decal(0, 0.9);
			pattern.push(
				<g key="coat" transform={v.m}>
					<path d="M -30,-34 L 0,22 L 30,-34 Z" fill={kit.shirt2 ?? '#3a3f4a'} />
					<path d="M -46,-40 L -6,30 L -30,-6 L -40,10 Z M 46,-40 L 6,30 L 30,-6 L 40,10 Z" fill={darken(kit.shirt, 0.2)} stroke={INK} strokeWidth={2.5} />
				</g>,
			);
		}
		if (style === 'jacket') pattern.push(<path key="jz" d={torso.mesh(-0.02, 0.02, 0.05, 0.99, 1, 10)} fill={kit.trim ?? '#fff'} />);
	}
	if (style === 'suit') {
		const v = torso.decal(0, 0.86);
		pattern.push(
			<g key="suit" transform={v.m}>
				<path d="M -34,-40 L 0,40 L 34,-40 Z" fill={kit.shirt2 ?? '#f4f4f4'} />
				<path d="M -8,-36 L 8,-36 L 10,34 L 0,48 L -10,34 Z" fill={kit.trim ?? '#8b1c1c'} stroke={INK} strokeWidth={2.5} />
				<path d="M -34,-40 L -6,34 M 34,-40 L 6,34" stroke={INK} strokeWidth={3.5} fill="none" />
				<path d="M -38,-42 L -12,20 L -26,-6 Z M 38,-42 L 12,20 L 26,-6 Z" fill={darken(kit.shirt, 0.25)} stroke={INK} strokeWidth={2.5} />
			</g>,
		);
	}
	if (style === 'tracksuit') pattern.push(<path key="zip" d={torso.mesh(-0.03, 0.03, 0.05, 0.99, 1, 10)} fill={kit.trim ?? '#fff'} />);
	// fabric folds
	const folds: P[][] = [];
	for (const s of [-1, 1]) {
		if (torso.facing(s * 0.6, 0.3) > 0.2)
			folds.push([P2(torso.pt(s * 0.75, 0.42, 1)), P2(torso.pt(s * 0.55, 0.3, 1)), P2(torso.pt(s * 0.62, 0.2, 1))]);
	}
	const numDec = torso.decal(0.36, 0.76);
	const crestDec = torso.decal(-0.36, 0.78);
	const backDec = torso.decal(Math.PI, 0.6);
	const collarPts: P[] = [];
	for (let k = -10; k <= 10; k++) {
		const th = (k / 10) * 0.85;
		if (torso.facing(th, 0.99) > 0.05) collarPts.push(P2(torso.pt(th, 0.995, 1)));
	}
	parts.push({
		key: 'torso',
		z: torsoZ,
		el: (
			<g>
				<UnionCel ds={bands} color={kit.shirt} light={light}>
					{pattern}
					{folds.map((f, i) => (
						<Ink key={i} pts={f} o={{w: 2.6, taper: 0.9}} alpha={0.4} />
					))}
				</UnionCel>
				{style === 'kit' && kit.number !== undefined && numDec.face > 0.15 && (
					<g transform={numDec.m}>
						<text y={12} textAnchor="middle" fontFamily="Lilita One" fontSize={34} fill={kit.numberColor ?? '#fff'} stroke={INK} strokeWidth={3} paintOrder="stroke">
							{kit.number}
						</text>
					</g>
				)}
				{style === 'kit' && crestDec.face > 0.15 && (
					<g transform={crestDec.m}>
						<path d="M -11,-13 L 11,-13 L 11,2 Q 11,10 0,15 Q -11,10 -11,2 Z" fill={kit.trim ?? '#ffd23f'} stroke={INK} strokeWidth={2.5} />
					</g>
				)}
				{style === 'kit' && kit.number !== undefined && backDec.face > 0.2 && (
					<g transform={backDec.m}>
						<text y={40} textAnchor="middle" fontFamily="Lilita One" fontSize={120} fill={kit.numberColor ?? '#fff'} stroke={INK} strokeWidth={5} paintOrder="stroke">
							{kit.number}
						</text>
					</g>
				)}
				{collarPts.length > 2 && style !== 'suit' && (
					<>
						<Ink pts={collarPts} o={{w: 11, taper: 0.2}} color={kit.trim ?? darken(kit.shirt, 0.3)} />
						<Ink pts={collarPts.map((p) => [p[0], p[1] + 5] as P)} o={{w: 2.4, taper: 0.5}} />
					</>
				)}
			</g>
		),
	});

	/* neck */
	const neckRing = (c: V3, R: M3, r: number) => Array.from({length: 20}, (_, k) => P2(v3add(c, mv(R, [Math.sin((k / 20) * 6.283) * r, 0, Math.cos((k / 20) * 6.283) * r * 0.95]))));
	const nb = v3lerp(sk.neckBase, sk.neckTop, -0.15);
	const neckD = (() => {
		const h = hull([...neckRing(nb, sk.Rc, d.neckR * 1.22), ...neckRing(v3lerp(sk.neckBase, sk.neckTop, 0.5), sk.Rc, d.neckR * 0.95), ...neckRing(sk.neckTop, sk.Rh, d.neckR * 0.84)]);
		return h.map((p, j) => `${j ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('') + 'Z';
	})();
	parts.push({
		key: 'neck',
		z: torsoZ + 0.2,
		el: (
			<UnionCel ds={[neckD]} color={skin} light={light} w={10}>
				<path d={neckD} fill={shadowTone(skin, light.shadow, 0.7)} opacity={0.55} transform={`translate(0,${-d.neck * 0.55})`} />
			</UnionCel>
		),
	});

	/* head */
	const hc = P2(sk.headC);
	parts.push({
		key: 'head',
		z: torsoZ + 0.4,
		el: (
			<g transform={`translate(${hc[0]},${hc[1]}) scale(${ch.body.headScale ?? 1.15})`}>
				<Head ch={ch} pose={sk.head} e={e} look={look} talk={talk} blink={blink} t={t} light={light} />
			</g>
		),
	});

	/* arms */
	(['l', 'r'] as const).forEach((s) => {
		const side = s === 'l' ? 1 : -1;
		const S = P2(sk.sh[s]);
		const S0 = lerp2(S, P2(sk.neckBase), 0.16);
		const E = P2(sk.el[s]);
		const W = P2(sk.wr[s]);
		const upper = capsule(S0, E, 29 * A, 21 * A, 5, 0.4);
		const fore = capsule(E, W, 22 * A, 15 * A, 4, 0.25);
		const za = z(sk.sh[s], sk.el[s], sk.wr[s]);
		const behind = za < torsoZ - 18;
		const tattoo = ch.body.tattoo && (ch.body.tattoo === 'both' || (ch.body.tattoo === 'sleeveL' && s === 'r') || (ch.body.tattoo === 'sleeveR' && s === 'l'));
		const tat = tattoo ? (
			<g opacity={0.55}>
				{Array.from({length: 7}, (_, i) => {
					const a = lerp2(E, W, 0.1 + i * 0.12);
					const r = 6 + random(`tt${i}`) * 8;
					return <path key={i} d={`M ${a[0] - r},${a[1]} q ${r},${-r} ${r * 2},0 t ${r},${r}`} fill="none" stroke="#1d2433" strokeWidth={3} />;
				})}
				<path d={smooth([lerp2(E, W, 0.15), lerp2(E, W, 0.5), lerp2(E, W, 0.85)], false)} stroke="#1d2433" strokeWidth={9} opacity={0.4} fill="none" />
			</g>
		) : null;
		const hand = pose[s === 'l' ? 'lh' : 'rh'];
		const dir = sub2(W, E);
		const handEl = (
			<Hand shape={hand} at={W} dir={Math.hypot(dir[0], dir[1]) > 8 ? dir : [0, 1]} side={side as 1 | -1} color={kit.gloves ?? skin} light={light} scale={1.3 * A} />
		);
		parts.push({
			key: `arm${s}`,
			z: behind ? za : Math.max(za, torsoZ + 0.6 + (za - torsoZ) * 0.01),
			el: (
				<g>
					<Limb pts={limb3(lerp2(S, E, -0.06), E, W, 28 * A, 21 * A, 15 * A, 5, 4)} color={skin} light={light} inkMask={`url(#tm${uidT})`}>
						{tat}
					</Limb>
					{longSleeve ? (
						<>
							<Limb pts={limb3(lerp2(S, E, -0.08), E, lerp2(E, W, 0.88), 30 * A, 25 * A, 20 * A, 3, 2)} color={sleeveColor} light={light} inkMask={`url(#tm${uidT})`} />
						</>
					) : (
						<Limb pts={capsule(lerp2(S, E, -0.08), lerp2(S, E, 0.58), 30 * A, 26 * A, 2, 0.4)} color={sleeveColor} light={light} inkMask={`url(#tm${uidT})`} />
					)}
					{handEl}
					{s === 'r' && hold && <g transform={`translate(${W[0]},${W[1]})`}>{hold}</g>}
					{s === 'l' && holdLeft && <g transform={`translate(${W[0]},${W[1]})`}>{holdLeft}</g>}
				</g>
			),
		});
	});

	parts.sort((a, b) => a.z - b.z);
	// mask that hides sleeve ink where the sleeve overlaps the torso -> sleeves read as part of the shirt
	const torsoMask = (
		<mask id={`tm${uidT}`}>
			<rect x={-3000} y={-3000} width={6000} height={6000} fill="#fff" />
			{bands.map((d0, i) => (
				<path key={i} d={d0} fill="#000" />
			))}
		</mask>
	);
	const pel = P2(sk.pelvis);
	const air = pose.air ?? 0;
	return (
		<g>
			<ellipse cx={pel[0]} cy={4} rx={110 * (1 - clamp(air / 500) * 0.5)} ry={20 * (1 - clamp(air / 500) * 0.5)} fill="#000" opacity={0.3 * (1 - clamp(air / 400) * 0.6)} />
			<defs>{torsoMask}</defs>
			<g transform={`translate(0,${lift})`}>
				{parts.map((p) => (
					<React.Fragment key={p.key}>{p.el}</React.Fragment>
				))}
				{holdBoth &&
					(() => {
						const a = P2(sk.wr.l);
						const b = P2(sk.wr.r);
						// gripped by the base: scale so the base spans the two fists, base centred between them
						// gripped by the base: the base spans the two fists and sits exactly between them
						const dx = Math.abs(a[0] - b[0]);
						const s = Math.max(0.8, Math.min(1.5, (dx + 34) / 104));
						return <g transform={`translate(${(a[0] + b[0]) / 2},${(a[1] + b[1]) / 2}) scale(${s}) translate(0,-16)`}>{holdBoth}</g>;
					})()}
			</g>
		</g>
	);
};
