import React, {useId} from 'react';
import {STYLE, useLight} from '../style';
import {deg, shade} from '../util';
import {Head, type HeadState} from './Head';
import type {Kit, Look, Pose} from './types';

type V = [number, number];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const rot = (v: V, a: number): V => {
	const c = Math.cos(deg(a));
	const s = Math.sin(deg(a));
	return [v[0] * c - v[1] * s, v[0] * s + v[1] * c];
};
/** side -1 = screen-left limb. angle from straight down, + = outward */
const limbDir = (side: -1 | 1, a: number, len: number): V => [side * Math.sin(deg(a)) * len, Math.cos(deg(a)) * len];

const Limb: React.FC<{pts: V[]; w: number; color: string; outline?: boolean; cap?: 'round' | 'butt'}> = ({pts, w, color, outline = true, cap = 'round'}) => {
	const d = pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
	return (
		<>
			{outline && (
				<path d={d} fill="none" stroke={STYLE.outline} strokeWidth={w + STYLE.outlineWidth * 2} strokeLinecap="round" strokeLinejoin="round" />
			)}
			<path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap={cap} strokeLinejoin="round" />
		</>
	);
};

const useSafeId = () => useId().replace(/[^a-zA-Z0-9_-]/g, '');

/** Filled shape with cel shadow + rim light + outline. */
export const CelShape: React.FC<{d: string; fill: string; children?: React.ReactNode; shadowX?: number}> = ({d, fill, children, shadowX = 0}) => {
	const light = useLight();
	const id = useSafeId();
	const side = -light.keyDir;
	return (
		<g>
			<defs>
				<clipPath id={`c${id}`}>
					<path d={d} />
				</clipPath>
				<mask id={`r${id}`}>
					<rect x={-2000} y={-2000} width={4000} height={4000} fill="#fff" />
					<path d={d} fill="#000" transform={`translate(${-side * 9},3)`} />
				</mask>
			</defs>
			<path d={d} fill={fill} />
			<g clipPath={`url(#c${id})`}>
				{children}
				<ellipse cx={side * 120 + shadowX} cy={-60} rx={95} ry={260} fill={shade(fill, -0.45)} opacity={light.shadowAlpha * 1.6} />
			</g>
			<path d={d} fill={light.rim} opacity={light.rimAlpha * 0.8} mask={`url(#r${id})`} />
			<path d={d} fill="none" stroke={STYLE.outline} strokeWidth={STYLE.outlineWidth} strokeLinejoin="round" />
		</g>
	);
};

const Pattern: React.FC<{kit: Kit}> = ({kit}) => {
	const c2 = kit.shirt2 ?? shade(kit.shirt, -0.3);
	switch (kit.pattern) {
		case 'stripes':
			return (
				<>
					{[-72, -24, 24, 72].map((x) => (
						<rect key={x} x={x - 11} y={-260} width={22} height={300} fill={c2} />
					))}
				</>
			);
		case 'hoops':
			return (
				<>
					{[-40, -88, -136].map((y) => (
						<rect key={y} x={-100} y={y - 12} width={200} height={24} fill={c2} />
					))}
				</>
			);
		case 'sash':
			return <rect x={-120} y={-100} width={260} height={32} fill={c2} transform="rotate(-38)" />;
		case 'halves':
			return <rect x={0} y={-260} width={120} height={300} fill={c2} />;
		default:
			return null;
	}
};

export type CharacterProps = {
	look: Look;
	kit: Kit;
	pose: Pose;
	head: HeadState;
	/** 1 = default, -1 = mirrored */
	facing?: 1 | -1;
	/** draw a soft ground shadow */
	groundShadow?: boolean;
	/** rendered in the right hand (local coords, already rotated) */
	handProp?: React.ReactNode;
};

export const Character: React.FC<CharacterProps> = ({look, kit, pose, head, facing = 1, groundShadow = true, handProp}) => {
	const h = look.height ?? 1;
	const b = look.build ?? 1;
	const thigh = 92 * h;
	const shin = 90 * h;
	const torso = 168 * h;
	const shW = 60 * b;
	const style = kit.style ?? 'kit';
	const longSleeves = style !== 'kit' || kit.pattern === 'sleeves';
	const longLegs = style !== 'kit';

	const hip: V = [0, -(thigh + shin) + pose.bob];
	const lHip = add(hip, [-24 * b, 0]);
	const rHip = add(hip, [24 * b, 0]);
	const lKnee = add(lHip, limbDir(-1, pose.lThigh, thigh));
	const rKnee = add(rHip, limbDir(1, pose.rThigh, thigh));
	const lFoot = add(lKnee, limbDir(-1, pose.lShin, shin));
	const rFoot = add(rKnee, limbDir(1, pose.rShin, shin));

	const neck = add(hip, rot([0, -torso], pose.lean));
	const lSh = add(neck, rot([-shW, 22], pose.lean));
	const rSh = add(neck, rot([shW, 22], pose.lean));
	const ua = 74 * h;
	const fa = 68 * h;
	const lEl = add(lSh, limbDir(-1, pose.lUpper, ua));
	const rEl = add(rSh, limbDir(1, pose.rUpper, ua));
	const lHand = add(lEl, limbDir(-1, pose.lFore, fa));
	const rHand = add(rEl, limbDir(1, pose.rFore, fa));
	const headPos = add(neck, rot([0, -82], pose.lean));

	const skin = look.skin;
	const sleeveColor = kit.pattern === 'sleeves' ? (kit.shirt2 ?? '#ffffff') : kit.shirt;
	const legColor = longLegs ? kit.shorts : skin;
	const sock = longLegs ? kit.shorts : kit.socks;
	const boot = kit.boots ?? (style === 'suit' ? '#1b1b1b' : '#232323');
	const hand = kit.gloves ?? skin;
	const mid = (a: V, c: V, t: number): V => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t];

	const sy = torso / 168;
	const torsoD = [
		`M -38,-6`,
		`C -44,${-60 * sy} ${-shW - 2},${-118 * sy} ${-shW - 2},${-146 * sy}`,
		`Q ${-shW + 4},${-170 * sy} -26,${-172 * sy}`,
		`L 26,${-172 * sy}`,
		`Q ${shW - 4},${-170 * sy} ${shW + 2},${-146 * sy}`,
		`C ${shW + 2},${-118 * sy} 44,${-60 * sy} 38,-6`,
		`Q 0,6 -38,-6 Z`,
	].join(' ');

	const shortsD = (() => {
		const lo = mid(lHip, lKnee, 0.5);
		const ro = mid(rHip, rKnee, 0.5);
		return [
			`M ${hip[0] - 42 * b},${hip[1] - 14}`,
			`L ${hip[0] + 42 * b},${hip[1] - 14}`,
			`L ${ro[0] + 24},${ro[1] + 4}`,
			`L ${ro[0] - 22},${ro[1] + 8}`,
			`L ${hip[0]},${hip[1] + 22}`,
			`L ${lo[0] + 22},${lo[1] + 8}`,
			`L ${lo[0] - 24},${lo[1] + 4} Z`,
		].join(' ');
	})();

	const bootAt = (foot: V, knee: V, side: -1 | 1) => {
		const a = (Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) * 180) / Math.PI - 90;
		return (
			<g transform={`translate(${foot[0]},${foot[1]}) rotate(${a})`}>
				<path
					d={`M ${-16},-12 Q ${side * 4},-18 ${side * 30},-4 Q ${side * 36},6 ${side * 26},10 L ${-14},10 Q -20,0 -16,-12 Z`}
					fill={boot}
					stroke={STYLE.outline}
					strokeWidth={STYLE.outlineWidth}
					strokeLinejoin="round"
				/>
				<path d={`M ${-8},-4 L ${side * 22},-2`} stroke={shade(boot, 0.5)} strokeWidth={3} strokeLinecap="round" />
			</g>
		);
	};

	const jump = Math.max(0, -pose.bob);
	const flip = facing === -1;

	return (
		<g transform={flip ? 'scale(-1,1)' : undefined}>
			{groundShadow && (
				<ellipse cx={0} cy={6} rx={90 * (1 - jump / 400)} ry={16 * (1 - jump / 400)} fill="#000" opacity={0.32 * (1 - jump / 300)} />
			)}

			{/* legs */}
			<Limb pts={[lHip, lKnee, lFoot]} w={34} color={legColor} />
			<Limb pts={[rHip, rKnee, rFoot]} w={34} color={legColor} />
			<Limb pts={[mid(lKnee, lFoot, 0.25), lFoot]} w={33} color={sock} outline={false} />
			<Limb pts={[mid(rKnee, rFoot, 0.25), rFoot]} w={33} color={sock} outline={false} />
			{!longLegs && kit.trim && (
				<>
					<Limb pts={[mid(lKnee, lFoot, 0.25), mid(lKnee, lFoot, 0.32)]} w={34} color={kit.trim} outline={false} cap="butt" />
					<Limb pts={[mid(rKnee, rFoot, 0.25), mid(rKnee, rFoot, 0.32)]} w={34} color={kit.trim} outline={false} cap="butt" />
				</>
			)}
			{bootAt(lFoot, lKnee, -1)}
			{bootAt(rFoot, rKnee, 1)}

			{/* shorts / trousers top */}
			<CelShape d={shortsD} fill={kit.shorts} />

			{/* torso */}
			<g transform={`translate(${hip[0]},${hip[1]}) rotate(${pose.lean})`}>
				{/* neck */}
				<rect x={-17} y={-torso - 20} width={34} height={40} fill={skin} stroke={STYLE.outline} strokeWidth={STYLE.outlineWidth} />
				<rect x={-14} y={-torso - 4} width={28} height={14} fill={shade(skin, -0.3)} opacity={0.5} />
				<CelShape d={torsoD} fill={kit.shirt}>
					{style === 'kit' && <Pattern kit={kit} />}
					{style === 'suit' && (
						<>
							<path d={`M -24,${-172 * sy} L 0,${-100 * sy} L 24,${-172 * sy} Z`} fill={kit.shirt2 ?? '#f4f4f4'} />
							<path d={`M -7,${-160 * sy} L 7,${-160 * sy} L 9,${-96 * sy} L 0,${-84 * sy} L -9,${-96 * sy} Z`} fill={kit.trim ?? '#9b1c1c'} stroke={STYLE.outline} strokeWidth={3} />
							<path d={`M -24,${-172 * sy} L -6,${-96 * sy} M 24,${-172 * sy} L 6,${-96 * sy}`} stroke={STYLE.outline} strokeWidth={4} fill="none" />
						</>
					)}
					{style === 'tracksuit' && (
						<line x1={0} y1={-172 * sy} x2={0} y2={0} stroke={kit.trim ?? '#fff'} strokeWidth={5} />
					)}
				</CelShape>
				{/* collar */}
				{style === 'kit' && (
					<path
						d={`M -24,${-171 * sy} Q 0,${-146 * sy} 24,${-171 * sy}`}
						fill="none"
						stroke={kit.trim ?? shade(kit.shirt, -0.35)}
						strokeWidth={9}
						strokeLinecap="round"
					/>
				)}
				{/* crest + number (counter-flipped so text never mirrors) */}
				{style === 'kit' && (
					<g transform={flip ? 'scale(-1,1)' : undefined}>
						<path
							d={`M -40,${-136 * sy} l 18,0 l 0,12 q -9,10 -9,10 q 0,0 -9,-10 Z`}
							fill={kit.trim ?? '#ffd23f'}
							stroke={STYLE.outline}
							strokeWidth={3}
							transform={flip ? 'translate(62,0)' : undefined}
						/>
						{kit.number !== undefined && (
							<text
								x={flip ? -30 : 30}
								y={-112 * sy}
								textAnchor="middle"
								fontFamily={STYLE.titleFont}
								fontSize={34}
								fill={kit.numberColor ?? '#ffffff'}
								stroke={STYLE.outline}
								strokeWidth={3}
								paintOrder="stroke"
							>
								{kit.number}
							</text>
						)}
					</g>
				)}
			</g>

			{/* head */}
			<g transform={`translate(${headPos[0]},${headPos[1]}) rotate(${pose.lean + pose.tilt})`}>
				<Head look={look} s={head} />
			</g>

			{/* arms (drawn last so hands can touch the face) */}
			{([
				[lSh, lEl, lHand, -1],
				[rSh, rEl, rHand, 1],
			] as const).map(([sh, el, hd, side]) => (
				<g key={side}>
					<Limb pts={[sh, el, hd]} w={25} color={skin} />
					<Limb pts={longSleeves ? [sh, el, mid(el, hd, 0.86)] : [sh, mid(sh, el, 0.6)]} w={34} color={sleeveColor} />
					{look.captain && side === -1 && (
						<Limb pts={[mid(sh, el, 0.42), mid(sh, el, 0.56)]} w={36} color="#ffd23f" />
					)}
					<circle cx={hd[0]} cy={hd[1]} r={kit.gloves ? 21 : 16} fill={hand} stroke={STYLE.outline} strokeWidth={STYLE.outlineWidth} />
					{side === 1 && handProp && <g transform={`translate(${hd[0]},${hd[1]})`}>{handProp}</g>}
				</g>
			))}
		</g>
	);
};
