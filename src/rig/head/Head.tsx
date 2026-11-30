import React from 'react';
import {smooth, type P} from '../geom';
import {Ink, darken, lightDir2, shadowTone, useUid} from '../ink';
import type {Character, Expr, HeadPose, Light} from '../types';
import {Brow, Ear, Eye, Mouth, Nose, SurfLine, faceLines} from './Face';
import {HeadProj, refineSections, silhouette, skullBands, skullSections} from './geo';
import {caricature} from '../base';
import {Beard, HairBack, HairFront, Moustache, beardGeometry, hairGeometry} from './Hair';
import {Cap, Glasses} from './Accessories';

export type HeadProps = {
	ch: Character;
	pose: HeadPose;
	e: Expr;
	look: [number, number];
	talk: number;
	blink: number;
	t: number;
	frame?: number;
	light: Light;
};

const ld0 = (l: Light) => lightDir2(l);

export const Head: React.FC<HeadProps> = ({ch: ch0, pose, e, look, talk, blink, t, frame = 0, light}) => {
	const uid = useUid();
	const f = caricature(ch0.face);
	const ch = {...ch0, face: f};
	const eff = {...e, jawDrop: e.jawDrop + talk * 0.25};
	const S = skullSections(f, eff);
	const proj = new HeadProj(S, pose);
	const sil = silhouette(proj, S);
	const bands = skullBands(proj, refineSections(S, 3));
	const skullD = bands.d;
	const sd = [-ld0(light)[0], -ld0(light)[1]];
	const ld = lightDir2(light);
	const skin = f.skin;
	const shadowC = shadowTone(skin, light.shadow, 0.42);
	const hairG = hairGeometry(proj, S, ch.hair);
	const beardG = beardGeometry(proj, S, ch.beard, f);
	const browC = ch.hair.style === 'bald' && ch.beard.style !== 'none' ? darken(ch.beard.color, 0.15) : darken(ch.hair.color, 0.25);
	const eyeDec = (s: number) => proj.decal(s * f.eyeTh, f.eyeY - 4, 0);

	return (
		<g>
			<defs>
				<clipPath id={`sk${uid}`}>
					<path d={skullD} />
				</clipPath>
				<mask id={`sh${uid}`}>
					<path d={skullD} fill="#fff" />
					<path d={skullD} fill="#000" transform={`translate(${ld[0] * 24},${ld[1] * 24})`} />
				</mask>
				<mask id={`rm${uid}`}>
					<path d={skullD} fill="#fff" />
					<path d={skullD} fill="#000" transform={`translate(${ld[0] * 3},${ld[1] * 3})`} />
				</mask>
				<radialGradient id={`so${uid}`}>
					<stop offset="0" stopColor={shadowTone(skin, light.shadow, 0.8)} stopOpacity="0.45" />
					<stop offset="1" stopColor={shadowTone(skin, light.shadow, 0.8)} stopOpacity="0" />
				</radialGradient>
				<radialGradient id={`bl${uid}`}>
					<stop offset="0" stopColor="#ff5a5a" stopOpacity="0.55" />
					<stop offset="1" stopColor="#ff5a5a" stopOpacity="0" />
				</radialGradient>
			</defs>

			<HairBack g={hairG} h={ch.hair} light={light} />
			<Ear proj={proj} s={-1} f={f} light={light} front={false} />
			<Ear proj={proj} s={1} f={f} light={light} front={false} />

			{/* skull: fat ink underlay, then fill -> outline only on the union boundary */}
			<path d={skullD} fill="none" stroke="#1a110e" strokeWidth={11.5} strokeLinejoin="round" transform={`translate(${sd[0] * 1.4},${sd[1] * 1.4})`} />
			<path d={skullD} fill={skin} stroke={skin} strokeWidth={0.8} />
			<g clipPath={`url(#sk${uid})`}>
				{/* eye sockets & form shadows */}
				{([-1, 1] as const).map((s) => {
					const d = eyeDec(s);
					return d.face > 0 ? (
						<g key={s} transform={d.m}>
							<ellipse cx={0} cy={-6} rx={30} ry={20} fill={`url(#so${uid})`} />
						</g>
					) : null;
				})}
				{proj.facing(0, f.mouthY) > 0.05 && (
					<g transform={proj.decal(0, f.mouthY + 16, 1).m}>
						<ellipse cx={0} cy={0} rx={15} ry={6} fill={`url(#so${uid})`} />
					</g>
				)}
				{/* natural cheek warmth + blush */}
				{([-1, 1] as const).map((s) => {
					const d = proj.decal(s * 0.6, f.eyeY + 28, 1);
					return d.face > 0 ? (
						<g key={s} transform={d.m}>
							<ellipse rx={22} ry={13} fill={`url(#bl${uid})`} opacity={0.07 + (f.flush ?? 0) * 0.7 + e.blush * 0.85} />
						</g>
					) : null;
				})}
				{/* cel shadow */}
				<path d={skullD} fill={shadowC} mask={`url(#sh${uid})`} />
				{/* gloom */}
				{e.gloom > 0.01 && (
					<>
						<defs>
							<linearGradient id={`gl${uid}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={proj.at(0, -110)[1]} y2={proj.at(0, f.eyeY + 14)[1]}>
								<stop offset="0" stopColor="#1d0f33" stopOpacity={0.55 * e.gloom} />
								<stop offset="0.7" stopColor="#1d0f33" stopOpacity={0.3 * e.gloom} />
								<stop offset="1" stopColor="#1d0f33" stopOpacity="0" />
							</linearGradient>
						</defs>
						<rect x={-300} y={-300} width={600} height={320 + proj.at(0, f.eyeY + 14)[1]} fill={`url(#gl${uid})`} />
					</>
				)}
			</g>
			{/* rim light */}
			<path d={skullD} fill={light.rim} opacity={light.rimAlpha * 0.5} mask={`url(#rm${uid})`} transform={`translate(${-ld[0] * 2},${-ld[1] * 2})`} clipPath={`url(#sk${uid})`} />

			{/* face lines */}
			<g clipPath={`url(#sk${uid})`}>
				{faceLines(f, e).map((l, i) => (
					<SurfLine key={i} proj={proj} pts={l.pts} w={l.w} alpha={l.a} />
				))}
				{(f.marks ?? []).flatMap((m, i) => {
					const sides = m.mirror ? [1, -1] : [1];
					return sides.map((sg) => {
						if (m.kind === 'dot') {
							if (proj.facing(m.th * sg, m.y) < 0.1) return null;
							const p = proj.at(m.th * sg, m.y, 1);
							return <circle key={`${i}${sg}`} cx={p[0]} cy={p[1]} r={m.r} fill={m.color ?? darken(skin, 0.45)} />;
						}
						const d = proj.decal(m.th * sg, m.y, 1);
						if (d.face < 0.1) return null;
						return (
							<g key={`${i}${sg}`} transform={d.m}>
								<Ink pts={m.pts.map(([x, y]) => [x * sg, y] as P)} o={{w: m.w ?? 2, taper: 0.9}} alpha={m.alpha ?? 0.5} />
							</g>
						);
					});
				})}
			</g>

			<Eye proj={proj} s={-1} f={f} e={e} look={look} blink={blink} light={light} />
			<Eye proj={proj} s={1} f={f} e={e} look={look} blink={blink} light={light} />
			<Brow proj={proj} s={-1} f={f} e={e} color={browC} />
			<Brow proj={proj} s={1} f={f} e={e} color={browC} />


			<Beard g={beardG} b={ch.beard} skullD={skullD} light={light} />
			<Nose proj={proj} S={S} f={f} light={light} yaw={pose.yaw} />
			<Mouth proj={proj} f={f} e={e} talk={talk} light={light} />
			<Moustache proj={proj} f={f} b={ch.beard} light={light} />

			<HairFront g={hairG} h={ch.hair} f={f} proj={proj} S={S} light={light} frame={frame} skullD={skullD} />
			{ch.acc?.cap && <Cap proj={proj} S={S} h={ch.hair} cap={ch.acc.cap} light={light} />}
			{ch.acc?.glasses && <Glasses proj={proj} f={f} g={ch.acc.glasses} />}
			{(ch.hair.length < 30 || ch.hair.style !== 'cap' || ch.hair.sides < 10) && (
				<>
					<Ear proj={proj} s={-1} f={f} light={light} front />
					<Ear proj={proj} s={1} f={f} light={light} front />
				</>
			)}

			{/* expression extras */}
			{e.tears > 0.01 &&
				([-1, 1] as const).map((s) => {
					const d = proj.decal(s * f.eyeTh, f.eyeY + 8, 1);
					if (d.face < 0.1) return null;
					return (
						<g key={s} transform={d.m} opacity={e.tears}>
							<path d="M -3,0 Q 4,26 -2,58 L 6,58 Q 10,26 5,0 Z" fill="#8fd3ff" opacity={0.85} />
							<circle cx={1} cy={12 + ((t * 70 + s * 20) % 46)} r={4.5} fill="#d8f2ff" stroke="#1a110e" strokeWidth={1.5} />
						</g>
					);
				})}
			{e.sweat > 0.01 && (() => {
				const p = proj.at(0.75, -60 + ((t * 25) % 28), 6);
				return (
					<g transform={`translate(${p[0]},${p[1]})`} opacity={e.sweat}>
						<path d="M 0,-13 Q 9,1 0,8 Q -9,1 0,-13 Z" fill="#b5e6ff" stroke="#1a110e" strokeWidth={2.5} />
						<circle cx={-2} cy={0} r={2} fill="#fff" />
					</g>
				);
			})()}
			{e.vein > 0.01 &&
				(() => {
					const p = proj.at(0.45, -68, 4);
					return (
						<g transform={`translate(${p[0]},${p[1]}) scale(${0.85 + 0.12 * Math.sin(t * 18)})`} opacity={e.vein} stroke="#d8322a" strokeWidth={4.5} fill="none" strokeLinecap="round">
							<path d="M -11,-3 Q -4,-4 -3,-11 M 11,-3 Q 4,-4 3,-11 M -11,3 Q -4,4 -3,11 M 11,3 Q 4,4 3,11" />
						</g>
					);
				})()}
		</g>
	);
};
