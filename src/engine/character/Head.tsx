import React, {useId} from 'react';
import {STYLE, useLight} from '../style';
import {shade} from '../util';
import type {Expression, Look} from './types';
import {HairBack, HairFront, Beard, Moustache} from './Hair';

export type HeadState = {
	expr: Expression;
	/** -1..1, head turn (fakes 3/4 view) */
	turn: number;
	lookX: number;
	lookY: number;
	/** 0..1 extra mouth opening from speech */
	talk: number;
	/** 0..1 eyelids closing (blink) */
	blink: number;
	/** seconds, used for sweat/tear animation */
	time: number;
};

export const headPath = (jaw = 0.4) => {
	const jx = 50 + 16 * jaw;
	const jy = 58 - 6 * jaw;
	const cw = 14 + 14 * jaw;
	return [
		'M -76,0',
		'C -78,-62 -44,-92 0,-92',
		'C 44,-92 78,-62 76,0',
		`C 76,28 ${jx + 8},${jy - 12} ${jx},${jy}`,
		`C ${jx - 12},${jy + 18} ${cw + 8},90 0,90`,
		`C ${-cw - 8},90 ${-jx + 12},${jy + 18} ${-jx},${jy}`,
		`C ${-jx - 8},${jy - 12} -76,28 -76,0 Z`,
	].join(' ');
};

const useSafeId = () => useId().replace(/[^a-zA-Z0-9_-]/g, '');

const Eye: React.FC<{
	side: -1 | 1;
	cx: number;
	e: Expression;
	look: [number, number];
	blink: number;
	skin: string;
	iris: string;
}> = ({side, cx, e, look, blink, skin, iris}) => {
	const id = useSafeId();
	const rx = 19;
	const ry = 22;
	const lid = Math.min(1, e.lidTop + (1 - e.lidTop) * blink);
	// side -1 = screen-left eye. Its inner corner is at +x.
	const lidRot = -side * e.lidAngle;
	const lidEdge = -ry + 2 * ry * lid;
	const lowTop = ry * 0.95 - e.lidBottom * ry * 2;
	const pr = 11 * (0.75 + 0.25 * e.pupil);
	return (
		<g transform={`translate(${cx},-6)`}>
			<defs>
				<clipPath id={`eye${id}`}>
					<ellipse rx={rx} ry={ry} />
				</clipPath>
			</defs>
			<ellipse rx={rx} ry={ry} fill={STYLE.eyeWhite} />
			<g clipPath={`url(#eye${id})`}>
				<g transform={`translate(${look[0] * 7},${look[1] * 7 + 2})`}>
					<circle r={pr} fill={iris} />
					<circle r={pr * 0.55 * e.pupil} fill="#0d0907" />
					<circle cx={-4} cy={-5} r={3.6} fill="#fff" />
					<circle cx={4} cy={4} r={1.6} fill="#fff" opacity={0.8} />
				</g>
				{/* lower lid (smiling eyes) */}
				<ellipse cx={0} cy={lowTop + ry * 0.95} rx={rx * 1.5} ry={ry * 0.95} fill={skin} />
				{e.lidBottom > 0.05 && (
					<ellipse
						cx={0}
						cy={lowTop + ry * 0.95}
						rx={rx * 1.5}
						ry={ry * 0.95}
						fill="none"
						stroke={STYLE.outline}
						strokeWidth={4}
					/>
				)}
				{/* upper lid */}
				<g transform={`rotate(${lidRot})`}>
					<rect x={-rx * 2} y={-ry * 3} width={rx * 4} height={ry * 3 + lidEdge} fill={skin} />
					<line x1={-rx * 2} x2={rx * 2} y1={lidEdge} y2={lidEdge} stroke={STYLE.outline} strokeWidth={6} />
				</g>
			</g>
			<ellipse rx={rx} ry={ry} fill="none" stroke={STYLE.outline} strokeWidth={3.5} />
		</g>
	);
};

const Brow: React.FC<{side: -1 | 1; cx: number; e: Expression; color: string; thick: number}> = ({
	side,
	cx,
	e,
	color,
	thick,
}) => {
	const rot = side * e.browAngle * -1;
	return (
		<g transform={`translate(${cx},${-40 - e.browY}) rotate(${-rot})`}>
			<path d="M -22,4 Q 0,-7 22,0" fill="none" stroke={STYLE.outline} strokeWidth={13 * thick} strokeLinecap="round" />
			<path d="M -22,4 Q 0,-7 22,0" fill="none" stroke={color} strokeWidth={8 * thick} strokeLinecap="round" />
		</g>
	);
};

const Mouth: React.FC<{e: Expression; talk: number; beard: boolean}> = ({e, talk, beard}) => {
	const id = useSafeId();
	const o = Math.min(1, Math.max(e.mouthOpen, talk));
	const w = Math.max(e.mouthW, talk > 0.05 ? 30 : 0);
	const c = e.mouthCurve * (1 - talk * 0.4);
	const s = e.mouthAsym;
	const Lx = -w / 2;
	const Rx = w / 2;
	const Ly = -c * 9 - s * 7;
	const Ry = -c * 9 + s * 7;
	const up = c * 11 - o * 8 * (1 - Math.max(c, 0)) + (Ly + Ry) / 2 * 0.2;
	const low = up + 4 + o * 62;
	const upper = `M ${Lx},${Ly} Q ${s * 6},${up} ${Rx},${Ry}`;
	if (o < 0.05) {
		return (
			<g>
				<path d={upper} fill="none" stroke={STYLE.outline} strokeWidth={5.5} strokeLinecap="round" />
				{!beard && Math.abs(c) > 0.4 && (
					<>
						<path d={`M ${Lx - 4},${Ly + 3 * Math.sign(c)} q 3,${-4 * Math.sign(c)} 6,${-6 * Math.sign(c)}`} fill="none" stroke={STYLE.outline} strokeWidth={3} strokeLinecap="round" />
						<path d={`M ${Rx + 4},${Ry + 3 * Math.sign(c)} q -3,${-4 * Math.sign(c)} -6,${-6 * Math.sign(c)}`} fill="none" stroke={STYLE.outline} strokeWidth={3} strokeLinecap="round" />
					</>
				)}
			</g>
		);
	}
	const shape = `${upper} Q ${s * 4},${low} ${Lx},${Ly} Z`;
	const th = (10 + o * 6) * e.teeth;
	const teeth = `M ${Lx},${Ly - 4} Q ${s * 6},${up - 4} ${Rx},${Ry - 4} L ${Rx},${Ry + th} Q ${s * 6},${up + th} ${Lx},${Ly + th} Z`;
	const lowTeeth = `M ${Lx},${Ly + 40} L ${Rx},${Ry + 40} L ${Rx},${low * 0.5 + (Ry) * 0.5 - th * 0.3} Q ${s * 4},${low - th * 0.6} ${Lx},${low * 0.5 + Ly * 0.5 - th * 0.3} Z`;
	return (
		<g>
			<defs>
				<clipPath id={`m${id}`}>
					<path d={shape} />
				</clipPath>
			</defs>
			<path d={shape} fill={STYLE.mouthDark} />
			<g clipPath={`url(#m${id})`}>
				<ellipse cx={s * 4} cy={(up + low) / 2 + o * 22} rx={w * 0.32} ry={10 + o * 8} fill={STYLE.tongue} />
				{e.teeth > 0.05 && <path d={teeth} fill={STYLE.teeth} />}
				{e.teeth > 0.05 && o > 0.6 && <path d={lowTeeth} fill={STYLE.teeth} opacity={0.9} />}
			</g>
			<path d={shape} fill="none" stroke={STYLE.outline} strokeWidth={5} strokeLinejoin="round" />
		</g>
	);
};

export const Head: React.FC<{look: Look; s: HeadState}> = ({look, s}) => {
	const light = useLight();
	const id = useSafeId();
	const e = s.expr;
	const fx = s.turn * 18;
	const path = headPath(look.jaw ?? 0.4);
	const skinShadow = shade(look.skin, -0.28);
	const shadowSide = -light.keyDir; // shadow is opposite to key light
	const beard = look.beard && look.beard !== 'none' ? look.beard : null;
	const beardColor = look.beardColor ?? look.hairColor;
	const earL = -74 + Math.max(0, s.turn) * 26;
	const earR = 74 + Math.min(0, s.turn) * 26;
	const browColor = look.hairColor;
	const t = s.time;

	return (
		<g>
			<defs>
				<clipPath id={`h${id}`}>
					<path d={path} />
				</clipPath>
			</defs>

			<HairBack look={look} turn={s.turn} />

			{/* ears */}
			{[earL, earR].map((x, i) => {
				const hidden = (i === 0 && s.turn < -0.55) || (i === 1 && s.turn > 0.55);
				if (hidden) return null;
				return (
					<g key={i} transform={`translate(${x},6)`}>
						<ellipse rx={14} ry={21} fill={look.skin} stroke={STYLE.outline} strokeWidth={STYLE.outlineWidth} />
						<path d={i === 0 ? 'M 4,-10 Q -6,0 3,10' : 'M -4,-10 Q 6,0 -3,10'} fill="none" stroke={skinShadow} strokeWidth={4} strokeLinecap="round" />
					</g>
				);
			})}

			{/* skull */}
			<path d={path} fill={look.skin} />
			<g clipPath={`url(#h${id})`}>
				{/* cel shadow */}
				<ellipse cx={shadowSide * 112 + fx * 0.6} cy={14} rx={74} ry={130} fill={skinShadow} opacity={light.shadowAlpha * 2.2} />
				{/* under-jaw shadow */}
				<ellipse cx={fx * 0.3} cy={118} rx={80} ry={34} fill={skinShadow} opacity={0.35} />
			</g>
			{/* rim light: head shape minus itself shifted toward the key light */}
			<mask id={`rim${id}`}>
				<rect x={-200} y={-200} width={400} height={400} fill="#fff" />
				<path d={path} fill="#000" transform={`translate(${-shadowSide * 10},4)`} />
			</mask>
			<path d={path} fill={light.rim} opacity={light.rimAlpha} mask={`url(#rim${id})`} />

			{beard && <Beard style={beard} color={beardColor} jaw={look.jaw ?? 0.4} fx={fx} />}

			{/* gloom (dread) */}
			{e.gloom > 0.01 && (
				<g clipPath={`url(#h${id})`}>
					<rect x={-100} y={-100} width={200} height={100} fill="#24123a" opacity={0.42 * e.gloom} />
					{[-50, -36, -22, 22, 36, 50].map((x) => (
						<line key={x} x1={x + fx} x2={x + fx} y1={-80} y2={-40} stroke="#24123a" strokeWidth={4} opacity={0.6 * e.gloom} />
					))}
				</g>
			)}

			{/* face features */}
			<g>
				{e.blush > 0.01 && (
					<>
						<ellipse cx={-44 + fx} cy={26} rx={17} ry={8} fill="#ff6b6b" opacity={0.42 * e.blush} />
						<ellipse cx={44 + fx} cy={26} rx={17} ry={8} fill="#ff6b6b" opacity={0.42 * e.blush} />
					</>
				)}
				<Eye side={-1} cx={-30 + fx} e={e} look={[s.lookX, s.lookY]} blink={s.blink} skin={look.skin} iris={look.eyeColor ?? '#4a2c1a'} />
				<Eye side={1} cx={30 + fx} e={e} look={[s.lookX, s.lookY]} blink={s.blink} skin={look.skin} iris={look.eyeColor ?? '#4a2c1a'} />
				<Brow side={-1} cx={-30 + fx} e={e} color={browColor} thick={look.brow ?? 1} />
				<Brow side={1} cx={30 + fx} e={e} color={browColor} thick={look.brow ?? 1} />
				{/* nose */}
				<g transform={`translate(${fx * 1.25},16)`}>
					<path d="M 2,-12 Q 12,10 -4,16" fill="none" stroke={STYLE.outline} strokeWidth={4.5} strokeLinecap="round" />
					<ellipse cx={-2} cy={14} rx={9} ry={4} fill={skinShadow} opacity={0.35} />
				</g>
				<g transform={`translate(${fx * 1.1},50)`}>
					<Mouth e={e} talk={s.talk} beard={!!beard} />
				</g>
				{beard && beard !== 'stubble' && <Moustache color={beardColor} fx={fx} style={beard} />}

				{e.tears > 0.01 &&
					[-30, 30].map((x) => (
						<g key={x} opacity={e.tears}>
							<path d={`M ${x + fx},14 Q ${x + fx + 4},60 ${x + fx - 2},96`} fill="none" stroke="#8fd3ff" strokeWidth={9} strokeLinecap="round" opacity={0.85} />
							<circle cx={x + fx - 2} cy={30 + ((t * 120 + x) % 70)} r={6} fill="#bfe7ff" stroke={STYLE.outline} strokeWidth={2} />
						</g>
					))}
				{e.vein > 0.01 && (
					<g transform={`translate(${46 + fx},-62) scale(${0.9 + 0.12 * Math.sin(t * 18)})`} opacity={e.vein} stroke="#e0352b" strokeWidth={5} fill="none" strokeLinecap="round">
						<path d="M -12,-3 Q -4,-4 -3,-12" />
						<path d="M 12,-3 Q 4,-4 3,-12" />
						<path d="M -12,3 Q -4,4 -3,12" />
						<path d="M 12,3 Q 4,4 3,12" />
					</g>
				)}
			</g>

			<HairFront look={look} turn={s.turn} />

			{look.headband && (
				<g clipPath={`url(#h${id})`}>
					<rect x={-90} y={-70} width={180} height={18} fill={look.headband} stroke={STYLE.outline} strokeWidth={4} />
				</g>
			)}

			{/* outline last so everything is framed */}
			<path d={path} fill="none" stroke={STYLE.outline} strokeWidth={STYLE.outlineWidth} strokeLinejoin="round" />

			{e.sweat > 0.01 && (
				<g transform={`translate(${66 + fx},${-50 + ((t * 30) % 30)})`} opacity={e.sweat}>
					<path d="M 0,-14 Q 9,0 0,8 Q -9,0 0,-14 Z" fill="#a9e1ff" stroke={STYLE.outline} strokeWidth={3} />
					<circle cx={-2} cy={0} r={2} fill="#fff" />
				</g>
			)}
		</g>
	);
};
