import type {Expr} from './types';

export const E0: Expr = {
	browY: 0,
	browAngle: 0,
	browIn: 0,
	lid: 0.08,
	lidAngle: 0,
	lidLow: 0,
	eyeWide: 0,
	pupil: 1,
	mouthW: 1,
	open: 0,
	curve: 0.12,
	asym: 0,
	teeth: 0,
	lowerTeeth: 0,
	jawDrop: 0,
	cheek: 0,
	sneer: 0,
	blush: 0,
	sweat: 0,
	tears: 0,
	vein: 0,
	gloom: 0,
};
const x = (o: Partial<Expr>): Expr => ({...E0, ...o});

export const EXPR = {
	neutral: E0,
	calm: x({lid: 0.25, curve: 0.2}),
	happy: x({curve: 0.75, mouthW: 1.1, lidLow: 0.25, cheek: 0.5, browY: 3}),
	joy: x({curve: 1, open: 0.5, mouthW: 1.35, teeth: 1, lidLow: 0.45, cheek: 1, browY: 8, blush: 0.5}),
	laugh: x({curve: 1, open: 0.85, jawDrop: 0.5, mouthW: 1.4, teeth: 1, lowerTeeth: 0.6, lid: 0.85, lidLow: 0.6, cheek: 1, browY: 10, browAngle: 6, blush: 0.6}),
	grin: x({curve: 1, open: 0.18, mouthW: 1.45, teeth: 1, lidLow: 0.3, cheek: 0.9, browY: 2}),
	smug: x({curve: 0.45, asym: 0.9, mouthW: 1.0, lid: 0.45, lidAngle: 4, browY: -1, browAngle: -4, cheek: 0.3}),
	sly: x({curve: 0.8, asym: 0.6, mouthW: 1.25, teeth: 0.8, open: 0.1, lid: 0.42, lidAngle: 8, browAngle: -12, browY: -2, cheek: 0.6}),
	angry: x({browY: -9, browAngle: -26, browIn: 1, lid: 0.25, lidAngle: 18, curve: -0.6, open: 0.28, teeth: 1, lowerTeeth: 1, mouthW: 1.15, vein: 1, sneer: 0.5}),
	furious: x({browY: -11, browAngle: -32, browIn: 1, lid: 0.15, lidAngle: 22, eyeWide: 0.2, curve: -0.35, open: 0.95, jawDrop: 0.6, teeth: 1, lowerTeeth: 1, mouthW: 1.4, vein: 1, pupil: 0.6, sneer: 0.6}),
	shock: x({browY: 16, browAngle: 10, lid: 0, eyeWide: 1, pupil: 0.45, open: 0.8, jawDrop: 0.8, mouthW: 0.8, curve: -0.25}),
	scared: x({browY: 12, browAngle: 24, browIn: 0.6, lid: 0, eyeWide: 0.8, pupil: 0.5, open: 0.35, mouthW: 1.2, curve: -0.75, teeth: 1, lowerTeeth: 1, sweat: 1}),
	sad: x({browY: 4, browAngle: 22, browIn: 0.5, lid: 0.38, lidAngle: -10, curve: -0.7, mouthW: 0.85}),
	cry: x({browY: 6, browAngle: 26, browIn: 0.8, lid: 0.6, lidAngle: -12, curve: -0.85, open: 0.45, mouthW: 1.2, teeth: 0.6, tears: 1, cheek: 0.4}),
	worried: x({browY: 7, browAngle: 20, browIn: 0.6, lid: 0.1, curve: -0.35, mouthW: 0.85, sweat: 1, asym: -0.3}),
	determined: x({browY: -6, browAngle: -14, browIn: 0.6, lid: 0.3, lidAngle: 8, curve: -0.15, mouthW: 0.85}),
	focused: x({browY: -5, browAngle: -9, browIn: 0.5, lid: 0.38, lidAngle: 5, curve: 0, mouthW: 0.8}),
	confused: x({browY: 5, browAngle: 0, lid: 0.2, curve: -0.2, asym: -0.8, mouthW: 0.85}),
	thinking: x({browY: 3, browAngle: -4, lid: 0.32, curve: 0, asym: 0.7, mouthW: 0.8}),
	dread: x({browY: 3, browAngle: 18, browIn: 0.5, lid: 0.02, eyeWide: 0.4, pupil: 0.4, curve: -0.5, mouthW: 0.8, gloom: 1, sweat: 1}),
	bored: x({lid: 0.6, browY: -2, curve: -0.2, mouthW: 0.85}),
	shout: x({browY: -4, browAngle: -20, browIn: 0.7, lid: 0.2, lidAngle: 8, open: 1, jawDrop: 0.9, curve: 0.05, mouthW: 1.4, teeth: 1, lowerTeeth: 1, cheek: 0.4}),
	love: x({curve: 0.9, mouthW: 1.05, lid: 0.35, lidLow: 0.35, cheek: 0.7, browY: 6, browAngle: 10, blush: 1}),
	embarrassed: x({curve: 0.3, asym: -0.4, mouthW: 0.9, browAngle: 14, browY: 4, blush: 1, sweat: 1, lid: 0.25}),
	disgust: x({browY: -4, browAngle: -10, lid: 0.35, lidLow: 0.3, curve: -0.5, asym: 0.5, sneer: 1, mouthW: 1.0, teeth: 0.4, open: 0.08}),
	smirk: x({curve: 0.35, asym: 1, mouthW: 0.95, lid: 0.3, browY: 2, browAngle: -6, cheek: 0.25}),
} satisfies Record<string, Expr>;

export type ExprName = keyof typeof EXPR;

export const getExpr = (n: string): Expr => {
	const e = (EXPR as Record<string, Expr>)[n];
	if (!e) throw new Error(`Unknown expression "${n}". Known: ${Object.keys(EXPR).join(', ')}`);
	return e;
};

export const lerpExpr = (a: Expr, b: Expr, t: number): Expr => {
	const o = {...b};
	for (const k of Object.keys(a) as (keyof Expr)[]) o[k] = a[k] + (b[k] - a[k]) * t;
	return o;
};
