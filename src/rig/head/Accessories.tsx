import React from 'react';
import {smooth, type P, type V3} from '../geom';
import {INK, Ink, darken, lighten, lightDir2, shadowTone} from '../ink';
import type {Accessories, FaceDNA, HairDNA, Light} from '../types';
import {surf, type HeadProj, type Section} from './geo';
import {surfMesh} from './Hair';

/* ------------------------------- GLASSES ------------------------------ */

export const Glasses: React.FC<{proj: HeadProj; f: FaceDNA; g: NonNullable<Accessories['glasses']>}> = ({proj, f, g}) => {
	const c = g.color ?? '#1b1b1f';
	const w = f.eyeW * 1.32;
	const h = f.eyeH * (g.style === 'thin' ? 1.25 : 1.45);
	const rx = g.style === 'round' ? w : g.style === 'rect' ? 5 : 9;
	const lw = g.style === 'thin' ? 2.6 : 4.2;
	const bridge = [proj.at(-0.2, f.eyeY - 5, 7), proj.at(0, f.eyeY - 7, 9), proj.at(0.2, f.eyeY - 5, 7)];
	return (
		<g>
			{([-1, 1] as const).map((s) => {
				const dec = proj.decal(s * f.eyeTh, f.eyeY - 1, 6);
				const armVis = proj.facing(s * 1.2, f.eyeY) > -0.35;
				const arm = [proj.at(s * (f.eyeTh + 0.34), f.eyeY - 4, 6), proj.at(s * 0.95, f.eyeY - 4, 5), proj.at(s * 1.5, f.eyeY + 2, 3)];
				return (
					<g key={s}>
						{armVis && <Ink pts={arm} o={{w: lw * 0.9, taper: 0.3}} color={c} />}
						{dec.face > 0.05 && (
							<g transform={dec.m}>
								<rect x={-w} y={-h} width={w * 2} height={h * 2} rx={Math.min(rx, w)} fill="#dff2ff" opacity={g.tint ? 0.85 : 0.12} />
								{g.tint && <rect x={-w} y={-h} width={w * 2} height={h * 2} rx={Math.min(rx, w)} fill={g.tint} opacity={0.75} />}
								<path d={`M ${-w * 0.6},${h * 0.2} L ${-w * 0.1},${-h * 0.6}`} stroke="#fff" strokeWidth={3} opacity={0.55} strokeLinecap="round" />
								<rect x={-w} y={-h} width={w * 2} height={h * 2} rx={Math.min(rx, w)} fill="none" stroke={c} strokeWidth={lw} />
							</g>
						)}
					</g>
				);
			})}
			{proj.facing(0, f.eyeY) > 0.1 && <Ink pts={bridge} o={{w: lw * 0.9, taper: 0.2}} color={c} />}
		</g>
	);
};

/* --------------------------------- CAP -------------------------------- */

export const Cap: React.FC<{proj: HeadProj; S: Section[]; h: HairDNA; cap: NonNullable<Accessories['cap']>; light: Light}> = ({proj, S, h, cap, light}) => {
	const out = Math.max(3, h.top * 0.5) + 4;
	const lineY = (th: number) => -64 + (1 - Math.cos(th)) * 12;
	const dome = surfMesh(proj, S, () => -132, lineY, () => out, 48, 6, -0.02);
	const back = cap.backwards ? Math.PI : 0;
	const base: V3[] = [];
	const tip: V3[] = [];
	for (let k = -6; k <= 6; k++) {
		const th = back + (k / 6) * 0.95;
		const b = surf(S, th, lineY(th) - 2, out);
		base.push(b);
		const L = 62 * Math.cos((k / 6) * 1.0);
		tip.push([b[0] + Math.sin(th) * L * 0.95, b[1] + 6, b[2] + Math.cos(th) * L * 0.95]);
	}
	const poly: P[] = [...base.map((v) => proj.p(v)), ...tip.reverse().map((v) => proj.p(v))];
	const below = proj.p3(tip[6])[1] > proj.p3(base[6])[1];
	const brimD = smooth(poly, true, 0.2);
	const ld = lightDir2(light);
	const brim = (
		<g>
			<path d={brimD} fill={darken(cap.color, below ? 0.05 : 0.3)} />
			<path d={brimD} fill="none" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
		</g>
	);
	const top = proj.at(0, -128, out);
	return (
		<g>
			{!below && brim}
			<path d={dome.d} fill={cap.color} stroke={cap.color} strokeWidth={1.2} />
			<path d={dome.d} fill={shadowTone(cap.color, light.shadow, 0.6)} opacity={0.5} transform={`translate(${-ld[0] * 14},${-ld[1] * 14})`} />
			{cap.text && proj.facing(back, -95) > 0.2 && (
				<g transform={proj.decal(back, -96, out + 1).m}>
					<text textAnchor="middle" y={8} fontFamily="Lilita One" fontSize={22} fill={cap.textColor ?? '#fff'}>
						{cap.text}
					</text>
				</g>
			)}
			<circle cx={top[0]} cy={top[1]} r={5} fill={lighten(cap.color, 0.2)} stroke={INK} strokeWidth={2.5} />
			{below && brim}
		</g>
	);
};

/* ------------------------- teeth details helper ------------------------ */

export const TeethDetails: React.FC<{W: number; up: number; th: number; gap?: number; braces?: boolean}> = ({W, up, th, gap, braces}) => (
	<g>
		{gap ? <rect x={-gap * 1.6} y={up - 3} width={gap * 3.2} height={th + 2} fill="#3b1114" /> : null}
		{braces && (
			<g>
				<line x1={-W * 0.8} x2={W * 0.8} y1={up + th * 0.45} y2={up + th * 0.45} stroke="#9aa3ad" strokeWidth={2} />
				{[-0.6, -0.3, 0, 0.3, 0.6].map((k) => (
					<rect key={k} x={W * k - 2.2} y={up + th * 0.45 - 2.2} width={4.4} height={4.4} fill="#c7ced6" stroke="#6c737b" strokeWidth={0.8} />
				))}
			</g>
		)}
	</g>
);
