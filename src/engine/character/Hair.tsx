import React from 'react';
import {STYLE} from '../style';
import {shade} from '../util';
import type {BeardStyle, Look} from './types';

const O = {stroke: STYLE.outline, strokeWidth: STYLE.outlineWidth, strokeLinejoin: 'round' as const};

const FRONT: Record<string, string> = {
	short:
		'M -81,-6 C -90,-72 -50,-110 0,-110 C 52,-110 92,-72 81,-6 C 76,-34 66,-50 50,-56 C 36,-46 18,-58 2,-52 C -14,-62 -36,-50 -52,-48 C -68,-40 -77,-26 -81,-6 Z',
	quiff:
		'M -81,-4 C -92,-70 -64,-110 -18,-114 C 0,-146 74,-142 80,-104 C 94,-80 90,-40 81,-4 C 76,-38 62,-58 34,-64 C 12,-60 -18,-62 -40,-55 C -62,-46 -76,-30 -81,-4 Z',
	buzz: 'M -79,-14 C -85,-74 -46,-101 0,-101 C 46,-101 85,-74 79,-14 C 73,-48 50,-66 0,-69 C -50,-66 -73,-48 -79,-14 Z',
	slick:
		'M -81,-4 C -93,-78 -40,-112 10,-110 C 62,-108 94,-72 81,-4 C 77,-40 66,-58 50,-64 C 20,-76 -10,-72 -30,-62 C -60,-52 -75,-32 -81,-4 Z',
	messy:
		'M -82,-6 C -96,-50 -84,-80 -70,-92 L -76,-118 L -46,-104 L -34,-132 L -12,-110 L 8,-138 L 22,-110 L 50,-128 L 52,-100 L 84,-104 L 76,-78 C 92,-56 90,-30 82,-6 C 74,-36 60,-52 40,-56 L 30,-44 L 18,-58 L 2,-46 L -10,-60 L -28,-48 L -40,-58 C -60,-46 -76,-28 -82,-6 Z',
	long: 'M -83,0 C -92,-80 -44,-112 0,-106 C 44,-112 92,-80 83,0 C 80,-36 46,-70 8,-84 L 0,-72 L -8,-84 C -46,-70 -80,-36 -83,0 Z',
	bun: 'M -79,-12 C -86,-76 -44,-104 0,-104 C 44,-104 86,-76 79,-12 C 72,-48 46,-70 0,-72 C -46,-70 -72,-48 -79,-12 Z',
	mohawk: 'M -79,-14 C -85,-74 -46,-101 0,-101 C 46,-101 85,-74 79,-14 C 73,-48 50,-66 0,-69 C -50,-66 -73,-48 -79,-14 Z',
};

const HIGHLIGHT: Record<string, string> = {
	short: 'M -40,-92 Q -10,-104 26,-96',
	quiff: 'M -10,-118 Q 26,-136 60,-118',
	slick: 'M -30,-98 Q 10,-108 50,-94',
	long: 'M -50,-84 Q -24,-100 -6,-96',
	messy: 'M -40,-88 Q -10,-100 30,-90',
	bun: 'M -36,-88 Q 0,-98 36,-88',
};

export const HairBack: React.FC<{look: Look; turn: number}> = ({look, turn}) => {
	const c = look.hairColor;
	const dx = -turn * 6;
	if (look.hair === 'long') {
		return (
			<path
				transform={`translate(${dx},0)`}
				d="M -86,-20 C -100,-104 100,-104 86,-20 L 100,118 Q 70,140 44,112 L -44,112 Q -70,140 -100,118 Z"
				fill={shade(c, -0.25)}
				{...O}
			/>
		);
	}
	if (look.hair === 'afro') {
		const bumps = Array.from({length: 16}, (_, i) => {
			const a = (i / 16) * Math.PI * 2;
			return [Math.cos(a) * 118, -50 + Math.sin(a) * 108] as const;
		});
		return (
			<g transform={`translate(${dx},0)`}>
				{bumps.map(([x, y], i) => (
					<circle key={i} cx={x} cy={y} r={34} fill={c} {...O} />
				))}
				<ellipse cx={0} cy={-50} rx={120} ry={110} fill={c} />
			</g>
		);
	}
	if (look.hair === 'bun') {
		return <circle transform={`translate(${dx},0)`} cx={0} cy={-114} r={26} fill={c} {...O} />;
	}
	if (look.hair === 'curly') {
		return <ellipse transform={`translate(${dx},0)`} cx={0} cy={-40} rx={92} ry={74} fill={shade(c, -0.2)} {...O} />;
	}
	return null;
};

export const HairFront: React.FC<{look: Look; turn: number}> = ({look, turn}) => {
	const c = look.hairColor;
	const hi = shade(c, 0.35);
	const dx = turn * 5;
	const style = look.hair;
	if (style === 'bald') {
		return <ellipse cx={-26 + dx * 2} cy={-64} rx={22} ry={10} fill="#fff" opacity={0.28} transform="rotate(-18)" />;
	}
	if (style === 'curly' || style === 'afro') {
		const n = style === 'afro' ? 9 : 8;
		return (
			<g transform={`translate(${dx},0)`}>
				{Array.from({length: n}, (_, i) => {
					const a = Math.PI + (i / (n - 1)) * Math.PI;
					const x = Math.cos(a) * 70;
					const y = -40 + Math.sin(a) * 58;
					return <circle key={i} cx={x} cy={y} r={style === 'afro' ? 26 : 22} fill={c} {...O} />;
				})}
				<ellipse cx={0} cy={-72} rx={60} ry={28} fill={c} />
				<path d="M -30,-90 Q -10,-100 14,-94" stroke={hi} strokeWidth={6} fill="none" strokeLinecap="round" />
			</g>
		);
	}
	const d = FRONT[style] ?? FRONT.short;
	const isBuzz = style === 'buzz' || style === 'mohawk';
	return (
		<g transform={`translate(${dx},0)`}>
			<path d={d} fill={c} opacity={isBuzz ? (style === 'mohawk' ? 0.55 : 0.9) : 1} {...O} strokeWidth={isBuzz ? 3 : STYLE.outlineWidth} />
			{style === 'mohawk' && (
				<path d="M -24,-84 Q -22,-150 8,-150 Q 34,-146 26,-84 Q 0,-96 -24,-84 Z" fill={c} {...O} />
			)}
			{style === 'slick' && <path d="M -30,-106 Q -24,-88 -34,-64" fill="none" stroke={shade(c, -0.4)} strokeWidth={4} strokeLinecap="round" />}
			{style === 'long' && (
				<>
					<path d="M -80,-4 Q -86,50 -70,100 L -56,98 Q -66,40 -62,-20 Z" fill={c} {...O} />
					<path d="M 80,-4 Q 86,50 70,100 L 56,98 Q 66,40 62,-20 Z" fill={c} {...O} />
				</>
			)}
			{HIGHLIGHT[style] && (
				<path d={HIGHLIGHT[style]} fill="none" stroke={hi} strokeWidth={7} strokeLinecap="round" opacity={0.85} />
			)}
		</g>
	);
};

export const Beard: React.FC<{style: BeardStyle; color: string; jaw: number; fx: number}> = ({style, color, jaw, fx}) => {
	const w = 76;
	const full = `M ${-w},14 C ${-w},50 ${-52 - jaw * 6},100 0,104 C ${52 + jaw * 6},100 ${w},44 ${w},14 C 70,30 56,38 38,38 C 22,32 -22,32 -38,38 C -56,38 -70,30 ${-w},14 Z`;
	const shortB = `M ${-w + 4},10 C ${-w + 2},50 -46,94 0,96 C 46,94 ${w - 2},50 ${w - 4},10 C 66,30 54,40 36,40 C 20,34 -20,34 -36,40 C -54,40 -66,30 ${-w + 4},10 Z`;
	const g = `M -22,64 Q 0,60 22,64 Q 20,100 0,104 Q -20,100 -22,64 Z`;
	if (style === 'stubble')
		return <path d={full} fill={color} opacity={0.26} transform={`translate(${fx * 0.4},0)`} />;
	if (style === 'goatee') return <path d={g} fill={color} {...O} strokeWidth={4} transform={`translate(${fx},0)`} />;
	if (style === 'moustache') return null;
	return (
		<g transform={`translate(${fx * 0.4},0)`}>
			<path d={style === 'full' ? full : shortB} fill={color} {...O} />
			<path d="M -40,70 Q -20,86 0,86" fill="none" stroke={shade(color, 0.3)} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
		</g>
	);
};

export const Moustache: React.FC<{color: string; fx: number; style: BeardStyle}> = ({color, fx, style}) => {
	if (style === 'none') return null;
	return (
		<path
			transform={`translate(${fx * 1.1},38)`}
			d="M -30,6 Q -16,-8 0,0 Q 16,-8 30,6 Q 16,2 0,6 Q -16,2 -30,6 Z"
			fill={color}
			{...O}
			strokeWidth={4}
		/>
	);
};
