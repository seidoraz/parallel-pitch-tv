import React, {useId} from 'react';
import {brush, norm2, type BrushOpts, type P} from './geom';
import type {Light} from './types';

export const INK = '#1a110e';
export const LINE = 6.2;

export const DEFAULT_LIGHT: Light = {
	dir: [-0.55, -0.6, 0.6],
	rim: '#cfe6ff',
	rimAlpha: 0.75,
	shadow: '#2a1530',
	shadowAlpha: 0.32,
};

export const shadowDir = (l: Light): P => norm2([-l.dir[0], -l.dir[1]]);
export const lightDir2 = (l: Light): P => norm2([l.dir[0], l.dir[1]]);

export const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, '');

/** Ink line drawn as a filled variable-width path. */
export const Ink: React.FC<{pts: P[]; o: BrushOpts; color?: string; alpha?: number; light?: Light}> = ({pts, o, color = INK, alpha = 1, light}) => {
	const d = brush(pts, {...o, shadowDir: o.shadowDir ?? (light ? shadowDir(light) : undefined)});
	return <path d={d} fill={color} fillRule={o.closed ? 'evenodd' : 'nonzero'} opacity={alpha} />;
};

/** hex colour helpers */
export const hex = (c: string): [number, number, number] => {
	const h = c.replace('#', '');
	const n = parseInt(h.length === 3 ? h.split('').map((x) => x + x).join('') : h, 16);
	return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (r: number, g: number, b: number) => `#${((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1)}`;
export const tint = (a: string, b: string, t: number) => {
	const x = hex(a);
	const y = hex(b);
	return toHex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
};
/** multiply-style shadow tone that keeps saturation (warmer, redder in shadows like illustrated skin) */
export const shadowTone = (c: string, shadow: string, k = 0.35) => {
	const x = hex(c);
	const y = hex(shadow);
	return toHex(x[0] * (1 - k) + (x[0] * y[0]) / 255 * k * 0.9, x[1] * (1 - k) + (x[1] * y[1]) / 255 * k * 0.8, x[2] * (1 - k) + (x[2] * y[2]) / 255 * k * 0.95);
};
export const lighten = (c: string, k: number) => tint(c, '#ffffff', k);
export const darken = (c: string, k: number) => tint(c, '#000000', k);
