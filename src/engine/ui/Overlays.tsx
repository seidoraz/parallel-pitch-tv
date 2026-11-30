import React from 'react';
import {STYLE} from '../style';
import {clamp, ease} from '../util';

export type UiSpec =
	| {type: 'title'; text: string; sub?: string; t?: number; dur?: number; y?: number}
	| {type: 'stamp'; text: string; t?: number; dur?: number; color?: string; x?: number; y?: number}
	| {type: 'stat'; title?: string; rows: [string, string | number][]; t?: number; dur?: number; y?: number; accent?: string}
	| {type: 'score'; home: string; away: string; hs: number; as: number; minute?: string; t?: number; dur?: number; homeColor?: string; awayColor?: string}
	| {type: 'headline'; text: string; kicker?: string; t?: number; dur?: number}
	| {type: 'lowerThird'; text: string; sub?: string; t?: number; dur?: number; color?: string}
	| {type: 'counter'; from?: number; to: number; label: string; t?: number; dur?: number; prefix?: string; suffix?: string; y?: number}
	| {type: 'versus'; left: string; right: string; t?: number; dur?: number; leftColor?: string; rightColor?: string};

type P = {W: number; H: number; t: number; shotDur: number};

const txt = (size: number, fill = '#fff', stroke = STYLE.outline, sw = size * 0.16) => ({
	fontFamily: STYLE.titleFont,
	fontSize: size,
	fill,
	stroke,
	strokeWidth: sw,
	paintOrder: 'stroke' as const,
	strokeLinejoin: 'round' as const,
});

/** 0..1 in, 1 hold, 1..0 out */
const life = (t: number, t0: number, dur: number, inD = 0.35, outD = 0.25) => {
	const k = t - t0;
	if (k < 0 || k > dur) return {on: false, i: 0, o: 0};
	return {on: true, i: clamp(k / inD), o: clamp((dur - k) / outD)};
};

export const Overlay: React.FC<P & {u: UiSpec}> = ({W, H, t, shotDur, u}) => {
	const t0 = u.t ?? 0;
	const dur = u.dur ?? shotDur - t0;
	const L = life(t, t0, dur);
	if (!L.on) return null;
	const s = Math.min(W, H) / 1080;
	const vis = Math.min(1, L.o);

	switch (u.type) {
		case 'title': {
			const k = ease('back', L.i);
			const y = u.y ?? H * 0.2;
			return (
				<g opacity={vis} transform={`translate(${W / 2},${y}) scale(${k}) rotate(${-3 + 3 * k})`}>
					<text textAnchor="middle" {...txt(150 * s, STYLE.accent)} strokeWidth={26 * s}>
						{u.text}
					</text>
					{u.sub && (
						<text y={100 * s} textAnchor="middle" {...txt(70 * s)} strokeWidth={14 * s}>
							{u.sub}
						</text>
					)}
				</g>
			);
		}
		case 'stamp': {
			const k = ease('snap', L.i);
			const sc = 2.2 - 1.2 * k;
			const c = u.color ?? '#e63946';
			return (
				<g opacity={vis * Math.min(1, k * 2)} transform={`translate(${u.x ?? W * 0.7},${u.y ?? H * 0.12}) rotate(-12) scale(${sc})`}>
					<rect x={-180 * s} y={-62 * s} width={360 * s} height={110 * s} rx={10 * s} fill="none" stroke={c} strokeWidth={10 * s} />
					<text textAnchor="middle" y={22 * s} {...txt(78 * s, c, 'none', 0)}>
						{u.text}
					</text>
				</g>
			);
		}
		case 'stat': {
			const acc = u.accent ?? STYLE.accent;
			const w = W * 0.78;
			const x = (W - w) / 2;
			const y = u.y ?? H * 0.1;
			const rowH = 86 * s;
			const slide = (1 - ease('out', L.i)) * -W;
			return (
				<g opacity={vis} transform={`translate(${x + slide},${y})`}>
					<rect width={w} height={(u.title ? 100 : 20) * s + u.rows.length * rowH} rx={26 * s} fill="#0e1224" opacity={0.88} stroke={STYLE.outline} strokeWidth={6} />
					{u.title && (
						<text x={w / 2} y={72 * s} textAnchor="middle" {...txt(58 * s, acc)}>
							{u.title}
						</text>
					)}
					{u.rows.map(([a, b], i) => {
						const ri = clamp((t - t0 - 0.25 - i * 0.18) / 0.3);
						const ry = (u.title ? 100 : 20) * s + i * rowH + rowH * 0.68;
						return (
							<g key={i} opacity={ri} transform={`translate(${(1 - ri) * 40},0)`}>
								<text x={40 * s} y={ry} {...txt(48 * s, '#fff', 'none', 0)}>
									{a}
								</text>
								<text x={w - 40 * s} y={ry} textAnchor="end" {...txt(56 * s, acc, 'none', 0)}>
									{b}
								</text>
							</g>
						);
					})}
				</g>
			);
		}
		case 'score': {
			const y = H * 0.07;
			const w = W * 0.84;
			const k = ease('back', L.i);
			const hc = u.homeColor ?? '#c60b1e';
			const ac = u.awayColor ?? '#ffffff';
			return (
				<g opacity={vis} transform={`translate(${W / 2},${y}) scale(${k},1)`}>
					<rect x={-w / 2} y={0} width={w} height={110 * s} rx={20 * s} fill="#0e1224" stroke={STYLE.outline} strokeWidth={6} />
					<rect x={-w / 2} y={0} width={24 * s} height={110 * s} fill={hc} />
					<rect x={w / 2 - 24 * s} y={0} width={24 * s} height={110 * s} fill={ac} />
					<text x={-w / 4} y={76 * s} textAnchor="middle" {...txt(54 * s, '#fff', 'none', 0)}>
						{u.home}
					</text>
					<text x={w / 4} y={76 * s} textAnchor="middle" {...txt(54 * s, '#fff', 'none', 0)}>
						{u.away}
					</text>
					<rect x={-80 * s} y={10 * s} width={160 * s} height={90 * s} rx={12 * s} fill="#fff" />
					<text x={0} y={78 * s} textAnchor="middle" {...txt(66 * s, '#0e1224', 'none', 0)}>
						{u.hs} - {u.as}
					</text>
					{u.minute && (
						<g>
							<rect x={-60 * s} y={112 * s} width={120 * s} height={52 * s} rx={10 * s} fill={STYLE.accent} stroke={STYLE.outline} strokeWidth={4} />
							<text x={0} y={152 * s} textAnchor="middle" {...txt(40 * s, '#0e1224', 'none', 0)}>
								{u.minute}
							</text>
						</g>
					)}
				</g>
			);
		}
		case 'headline': {
			const k = ease('out', L.i);
			const w = W * 0.9;
			const y = H * 0.08;
			return (
				<g opacity={vis} transform={`translate(${W / 2},${y}) rotate(${-4 + 4 * k}) scale(${0.6 + 0.4 * k})`}>
					<rect x={-w / 2} y={0} width={w} height={300 * s} fill="#f5efe0" stroke={STYLE.outline} strokeWidth={6} />
					<text x={0} y={52 * s} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={36 * s} fill="#1d1412">
						{u.kicker ?? 'THE DAILY PITCH'}
					</text>
					<line x1={-w / 2 + 20} x2={w / 2 - 20} y1={70 * s} y2={70 * s} stroke="#1d1412" strokeWidth={4} />
					{wrap(u.text, 18).map((line, i) => (
						<text key={i} x={0} y={(150 + i * 80) * s} textAnchor="middle" fontFamily={STYLE.titleFont} fontSize={72 * s} fill="#1d1412">
							{line}
						</text>
					))}
				</g>
			);
		}
		case 'lowerThird': {
			const k = ease('out', L.i);
			const c = u.color ?? STYLE.accent;
			const y = H * 0.6;
			return (
				<g opacity={vis} transform={`translate(${-W * (1 - k)},${y})`}>
					<rect x={0} y={0} width={W * 0.72} height={96 * s} fill={c} stroke={STYLE.outline} strokeWidth={6} />
					<text x={40 * s} y={70 * s} {...txt(62 * s, '#0e1224', 'none', 0)}>
						{u.text}
					</text>
					{u.sub && (
						<>
							<rect x={0} y={96 * s} width={W * 0.55} height={64 * s} fill="#0e1224" stroke={STYLE.outline} strokeWidth={6} />
							<text x={40 * s} y={142 * s} {...txt(40 * s, '#fff', 'none', 0)}>
								{u.sub}
							</text>
						</>
					)}
				</g>
			);
		}
		case 'counter': {
			const from = u.from ?? 0;
			const k = ease('out', clamp((t - t0) / Math.min(1.6, dur * 0.7)));
			const v = Math.round(from + (u.to - from) * k);
			const pop = 1 + 0.08 * Math.sin(clamp((t - t0) / 0.3) * Math.PI);
			return (
				<g opacity={vis} transform={`translate(${W / 2},${u.y ?? H * 0.2}) scale(${pop})`}>
					<text textAnchor="middle" {...txt(190 * s, STYLE.accent)} strokeWidth={30 * s}>
						{(u.prefix ?? '') + v + (u.suffix ?? '')}
					</text>
					<text y={90 * s} textAnchor="middle" {...txt(66 * s)}>
						{u.label}
					</text>
				</g>
			);
		}
		case 'versus': {
			const k = ease('back', L.i);
			const y = H * 0.18;
			return (
				<g opacity={vis}>
					<text x={W * 0.27 - (1 - k) * W} y={y} textAnchor="middle" {...txt(96 * s, u.leftColor ?? '#fff')}>
						{u.left}
					</text>
					<text x={W * 0.73 + (1 - k) * W} y={y} textAnchor="middle" {...txt(96 * s, u.rightColor ?? '#fff')}>
						{u.right}
					</text>
					<g transform={`translate(${W / 2},${y - 30 * s}) scale(${k}) rotate(-8)`}>
						<text textAnchor="middle" y={30 * s} {...txt(120 * s, STYLE.accent)}>
							VS
						</text>
					</g>
				</g>
			);
		}
	}
};

export function wrap(text: string, max: number): string[] {
	const words = text.split(/\s+/);
	const lines: string[] = [];
	let cur = '';
	for (const w of words) {
		if ((cur + ' ' + w).trim().length > max && cur) {
			lines.push(cur);
			cur = w;
		} else cur = (cur + ' ' + w).trim();
	}
	if (cur) lines.push(cur);
	return lines;
}

/** Name label above a character's head, like a game marker. */
export const NameTag: React.FC<{x: number; y: number; text: string; scale: number; t: number; color?: string}> = ({x, y, text, scale, t, color}) => {
	const k = ease('back', clamp(t / 0.4));
	const w = text.length * 30 + 50;
	return (
		<g transform={`translate(${x},${y + Math.sin(t * 3) * 5}) scale(${scale * k})`}>
			<rect x={-w / 2} y={-56} width={w} height={56} rx={14} fill={color ?? '#0e1224'} stroke={STYLE.outline} strokeWidth={5} />
			<path d="M -14,-2 L 0,16 L 14,-2 Z" fill={color ?? '#0e1224'} stroke={STYLE.outline} strokeWidth={5} strokeLinejoin="round" />
			<rect x={-w / 2 + 6} y={-50} width={w - 12} height={4} fill="#fff" opacity={0.12} />
			<text y={-16} textAnchor="middle" {...txt(40, '#fff', 'none', 0)}>
				{text}
			</text>
		</g>
	);
};
