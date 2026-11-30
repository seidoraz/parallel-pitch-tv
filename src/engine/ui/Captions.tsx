import React from 'react';
import {STYLE} from '../style';
import {clamp, ease} from '../util';

export type Word = {w: string; s: number; e: number; /** hard end (shot cut) */ until?: number};

/** Spread a sentence over [start, end] seconds, weighting by word length. */
export const timeWords = (text: string, start: number, end: number): Word[] => {
	const words = text.split(/\s+/).filter(Boolean);
	const weights = words.map((w) => 1 + w.replace(/[^\p{L}\p{N}]/gu, '').length * 0.35 + (/[,.!?…]$/.test(w) ? 1.2 : 0));
	const total = weights.reduce((a, b) => a + b, 0);
	let acc = start;
	return words.map((w, i) => {
		const d = ((end - start) * weights[i]) / total;
		const out = {w, s: acc, e: acc + d};
		acc += d;
		return out;
	});
};

/** Group into on-screen chunks: max N words, break after punctuation. */
export const chunkWords = (words: Word[], max = 3): Word[][] => {
	const chunks: Word[][] = [];
	let cur: Word[] = [];
	for (const w of words) {
		cur.push(w);
		const gap = false;
		if (cur.length >= max || /[,.!?…:]$/.test(w.w) || gap) {
			chunks.push(cur);
			cur = [];
		}
	}
	if (cur.length) chunks.push(cur);
	return chunks;
};

export const Captions: React.FC<{chunks: Word[][]; t: number; W: number; H: number; y?: number; highlight?: string}> = ({
	chunks,
	t,
	W,
	H,
	y,
	highlight = STYLE.accent,
}) => {
	const idx = chunks.findIndex((c, i) => {
		const next = chunks[i + 1];
		const last = c[c.length - 1];
		const end = Math.min(next ? next[0].s : 1e9, last.e + 0.35, last.until ?? 1e9);
		return t >= c[0].s && t < end;
	});
	if (idx < 0) return null;
	const chunk = chunks[idx];
	const s = Math.min(W, H) / 1080;
	const k = ease('back', clamp((t - chunk[0].s) / 0.18));
	const cy = y ?? H * 0.7;
	// Lilita One uppercase is ~0.6em per glyph; shrink long chunks to fit 90% width
	const chars = chunk.reduce((a, w) => a + w.w.length + 1, 0);
	const size = Math.min(104 * s, (W * 0.9) / (chars * 0.6));
	return (
		<g transform={`translate(${W / 2},${cy}) scale(${k})`}>
			<text
				textAnchor="middle"
				fontFamily={STYLE.captionFont}
				fontSize={size}
				fill="#ffffff"
				stroke={STYLE.outline}
				strokeWidth={size * 0.2}
				strokeLinejoin="round"
				paintOrder="stroke"
			>
				{chunk.map((w, i) => {
					const active = t >= w.s && t < w.e + 0.05;
					const wk = active ? ease('back', clamp((t - w.s) / 0.12)) : 0;
					return (
						<tspan key={i} fill={active ? highlight : '#ffffff'} fontSize={size * (1 + 0.14 * wk)} dy={0}>
							{(i ? ' ' : '') + w.w.toUpperCase()}
						</tspan>
					);
				})}
			</text>
		</g>
	);
};
