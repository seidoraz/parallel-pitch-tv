import React from 'react';
import {random} from 'remotion';
import type {Lighting} from '../style';

export type SetProps = {
	W: number;
	H: number;
	/** seconds since shot start */
	t: number;
	/** global frame, for flicker */
	frame: number;
	opts: Record<string, unknown>;
};

export type SetDef = {
	Back: React.FC<SetProps>;
	/** drawn over the actors (tables, foreground blur, haze) */
	Front?: React.FC<SetProps>;
	light: (opts: Record<string, unknown>) => Lighting;
	/** y (world) where actors' feet naturally stand */
	floor: (H: number) => number;
};

/** Build one SVG path of many circles (fast for crowds / bokeh). */
export const circlesPath = (pts: {x: number; y: number; r: number}[]) =>
	pts.map(({x, y, r}) => `M ${(x - r).toFixed(1)},${y.toFixed(1)} a ${r},${r} 0 1,0 ${2 * r},0 a ${r},${r} 0 1,0 ${-2 * r},0`).join(' ');

export type CrowdOpts = {
	x0: number;
	x1: number;
	y0: number;
	y1: number;
	colors: string[];
	seed: string;
	t: number;
	/** 0..1 how much they jump */
	hype: number;
	size?: number;
	dim?: number;
};

/** Procedural crowd: people silhouettes (shoulders, head, hair, rim light) in team colours. */
export const Crowd: React.FC<CrowdOpts> = ({x0, x1, y0, y1, colors, seed, t, hype, size = 9, dim = 0}) => {
	const stepX = size * 2.05;
	const stepY = size * 2.3;
	const body: Record<string, string> = {};
	const heads: Record<string, string> = {};
	let hair = '';
	let rim = '';
	let arms = '';
	const skin = ['#e8b48f', '#c98d62', '#8d5a3b', '#f1c9a5', '#5e3a26'];
	const hairC = '#1f1712';
	const f = (n: number) => n.toFixed(1);
	let row = 0;
	const rows = Math.max(1, Math.round((y1 - y0) / stepY));
	for (let y = y0; y < y1; y += stepY, row++) {
		const off = (row % 2) * stepX * 0.5;
		const s = size * (0.8 + (row / rows) * 0.4);
		for (let x = x0 + off; x < x1; x += stepX) {
			const r = random(`${seed}${x}|${y}`);
			if (r < 0.05) continue;
			const col = colors[Math.floor(random(`${seed}c${x}|${y}`) * colors.length)];
			const cluster = Math.floor(x / (stepX * 7)) + row * 3;
			const jump = hype * Math.max(0, Math.sin(t * 2 * Math.PI * 1.9 + cluster * 1.3)) * s * 0.7;
			const xx = x + (r - 0.5) * 6;
			const yy = y + (random(`${seed}j${x}`) - 0.5) * 4 - jump;
			const w = s * (1.35 + random(`${seed}w${x}`) * 0.35);
			body[col] = (body[col] ?? '') + `M${f(xx - w)},${f(yy + s * 2.6)}Q${f(xx - w)},${f(yy + s * 0.9)} ${f(xx)},${f(yy + s * 0.85)}Q${f(xx + w)},${f(yy + s * 0.9)} ${f(xx + w)},${f(yy + s * 2.6)}Z`;
			const sk = skin[Math.floor(random(`${seed}s${x}|${y}`) * skin.length)];
			const hr = s * 0.62;
			heads[sk] = (heads[sk] ?? '') + `M${f(xx - hr)},${f(yy)}a${f(hr)},${f(hr)} 0 1,0 ${f(2 * hr)},0a${f(hr)},${f(hr)} 0 1,0 ${f(-2 * hr)},0`;
			if (random(`${seed}h${x}`) < 0.75) hair += `M${f(xx - hr)},${f(yy)}a${f(hr)},${f(hr)} 0 0,1 ${f(2 * hr)},0Q${f(xx)},${f(yy - hr * 0.35)} ${f(xx - hr)},${f(yy)}Z`;
			rim += `M${f(xx - hr * 0.7)},${f(yy - hr * 0.75)}Q${f(xx)},${f(yy - hr * 1.15)} ${f(xx + hr * 0.7)},${f(yy - hr * 0.75)}`;
			if (hype > 0.3 && random(`${seed}a${x}|${y}`) < hype * 0.18) {
				const up = s * (2.4 + jump / s);
				arms += `M${f(xx - w * 0.8)},${f(yy + s)}L${f(xx - w * 1.1)},${f(yy - up)}M${f(xx + w * 0.8)},${f(yy + s)}L${f(xx + w * 1.1)},${f(yy - up)}`;
			}
		}
	}
	return (
		<g opacity={1 - dim}>
			{Object.entries(body).map(([c, d]) => (
				<path key={c} d={d} fill={c} />
			))}
			<path d={arms} stroke="#c98d62" strokeWidth={size * 0.5} strokeLinecap="round" fill="none" />
			{Object.entries(heads).map(([c, d]) => (
				<path key={c} d={d} fill={c} />
			))}
			<path d={hair} fill={hairC} />
			<path d={rim} stroke="#fff6e0" strokeWidth={size * 0.2} fill="none" opacity={0.18} strokeLinecap="round" />
		</g>
	);
};

/** Random camera flashes in the stands. */
export const Flashes: React.FC<{x0: number; x1: number; y0: number; y1: number; frame: number; rate: number; seed: string}> = ({
	x0,
	x1,
	y0,
	y1,
	frame,
	rate,
	seed,
}) => {
	const n = Math.round(rate * 6);
	const pts = Array.from({length: n}, (_, i) => {
		const f = Math.floor(frame / 2);
		return {
			x: x0 + random(`${seed}fx${f}-${i}`) * (x1 - x0),
			y: y0 + random(`${seed}fy${f}-${i}`) * (y1 - y0),
			r: 3 + random(`${seed}fr${f}-${i}`) * 4,
		};
	});
	return (
		<g>
			<path d={circlesPath(pts.map((p) => ({...p, r: p.r * 4})))} fill="#fff" opacity={0.18} />
			<path d={circlesPath(pts)} fill="#fff" />
		</g>
	);
};
