import type {Expression, Pose} from './types';

const base: Pose = {
	lUpper: 9,
	lFore: 5,
	rUpper: 9,
	rFore: 5,
	lThigh: 5,
	lShin: 3,
	rThigh: 5,
	rShin: 3,
	lean: 0,
	tilt: 0,
	bob: 0,
};

const p = (o: Partial<Pose>): Pose => ({...base, ...o});
const S = Math.sin;
const TAU = Math.PI * 2;

/** Static poses. */
export const POSES = {
	idle: base,
	armsUp: p({lUpper: 155, lFore: 168, rUpper: 155, rFore: 168, tilt: -4}),
	armsOut: p({lUpper: 75, lFore: 80, rUpper: 75, rFore: 80, lThigh: 14, rThigh: 14}),
	fistPump: p({rUpper: 150, rFore: 178, lUpper: 20, lFore: -40, lean: 4}),
	point: p({rUpper: 95, rFore: 92}),
	pointUp: p({rUpper: 165, rFore: 178, tilt: -6}),
	pointViewer: p({rUpper: 40, rFore: 75, lean: -3}),
	shrug: p({lUpper: 28, lFore: 115, rUpper: 28, rFore: 115, tilt: 9}),
	crossed: p({lUpper: 14, lFore: -108, rUpper: 14, rFore: -100}),
	hips: p({lUpper: 38, lFore: -38, rUpper: 38, rFore: -38, lThigh: 9, rThigh: 9}),
	handsOnHead: p({lUpper: 140, lFore: -150, rUpper: 140, rFore: -150, tilt: 3}),
	facepalm: p({rUpper: 110, rFore: -122, tilt: 12, lean: -3}),
	thinking: p({rUpper: 20, rFore: -150, lUpper: 14, lFore: -95, tilt: -7}),
	heart: p({rUpper: 15, rFore: -130}),
	slump: p({lUpper: 3, lFore: 0, rUpper: 3, rFore: 0, tilt: 14, bob: 12}),
	kick: p({rThigh: 72, rShin: 45, lThigh: -4, lean: -12, lUpper: 55, lFore: 70, rUpper: 30, rFore: 20}),
	gk: p({lUpper: 50, lFore: 25, rUpper: 50, rFore: 25, lThigh: 20, rThigh: 20, lShin: 6, rShin: 6, bob: 22}),
	lift: p({lUpper: 150, lFore: -175, rUpper: 150, rFore: -175, tilt: -6}),
	presenting: p({rUpper: 55, rFore: 75, lUpper: 14, lFore: -95}),
	defiant: p({lUpper: 38, lFore: -38, rUpper: 38, rFore: -38, lThigh: 14, rThigh: 14, tilt: -5}),
} satisfies Record<string, Pose>;

type DynamicPose = (t: number) => Pose;

/** Procedural (looping) poses. t = seconds since the pose started. */
export const DYNAMIC: Record<string, DynamicPose> = {
	run: (t) => {
		const c = S(t * TAU * 2.6);
		return p({
			lThigh: 35 * c,
			lShin: 35 * c - 30,
			rThigh: -35 * c,
			rShin: -35 * c - 30,
			lUpper: -35 * c + 10,
			lFore: -35 * c + 80,
			rUpper: 35 * c + 10,
			rFore: 35 * c + 80,
			lean: 0,
			bob: -Math.abs(S(t * TAU * 2.6)) * 18 + 6,
			tilt: -4,
		});
	},
	walk: (t) => {
		const c = S(t * TAU * 1.4);
		return p({
			lThigh: 16 * c,
			lShin: 16 * c - 6,
			rThigh: -16 * c,
			rShin: -16 * c - 6,
			lUpper: -14 * c + 8,
			lFore: -14 * c + 14,
			rUpper: 14 * c + 8,
			rFore: 14 * c + 14,
			bob: -Math.abs(S(t * TAU * 1.4)) * 6,
		});
	},
	wave: (t) => p({rUpper: 125, rFore: 160 + 18 * S(t * TAU * 2.2), tilt: -4}),
	jump: (t) => {
		const ph = (t * 1.6) % 1;
		const h = Math.sin(ph * Math.PI);
		return p({
			lUpper: 150 + 10 * h,
			lFore: 165,
			rUpper: 150 + 10 * h,
			rFore: 165,
			lThigh: 12 + 18 * h,
			rThigh: 12 + 18 * h,
			lShin: -20 * h,
			rShin: -20 * h,
			bob: -140 * h + (h < 0.15 ? 16 : 0),
			tilt: -6,
		});
	},
	talk: (t) => {
		const a = S(t * 2.1) * 0.5 + S(t * 3.7 + 1) * 0.5;
		return p({
			rUpper: 30 + 12 * a,
			rFore: 70 + 25 * a,
			lUpper: 18 - 6 * a,
			lFore: 40 + 15 * S(t * 2.9),
			tilt: 3 * S(t * 1.3),
		});
	},
	angryTalk: (t) => {
		const a = S(t * 5.5);
		return p({
			rUpper: 60 + 25 * a,
			rFore: 110 + 30 * a,
			lUpper: 38,
			lFore: -38,
			lean: 3 * a,
			tilt: -4 + 3 * a,
		});
	},
	cry: (t) => p({...POSES.slump, rUpper: 110, rFore: -122, tilt: 14 + 3 * S(t * 9), bob: 12 + 3 * S(t * 9)}),
	laugh: (t) => p({lUpper: 20, lFore: -80, rUpper: 20, rFore: -80, tilt: -10 + 4 * S(t * 14), bob: 5 * S(t * 14), lean: 2 * S(t * 7)}),
	breathe: (t) => p({bob: 2 * S(t * 2.4)}),
	spin: (t) => p({...POSES.armsOut, lean: 10 * S(t * 6)}),
};

export type PoseName = keyof typeof POSES | keyof typeof DYNAMIC;

export const getPose = (name: string, t: number): Pose => {
	const d = DYNAMIC[name];
	if (d) return d(t);
	const s = (POSES as Record<string, Pose>)[name];
	if (!s) throw new Error(`Unknown pose "${name}". Known: ${[...Object.keys(POSES), ...Object.keys(DYNAMIC)].join(', ')}`);
	// tiny idle breathing so a static pose is never dead
	return {...s, bob: s.bob + 2 * Math.sin(t * 2.4)};
};

const e0: Expression = {
	browY: 0,
	browAngle: 0,
	lidTop: 0.12,
	lidAngle: 0,
	lidBottom: 0,
	pupil: 1,
	mouthW: 34,
	mouthOpen: 0,
	mouthCurve: 0.15,
	mouthAsym: 0,
	teeth: 0,
	blush: 0,
	sweat: 0,
	tears: 0,
	vein: 0,
	gloom: 0,
};
const x = (o: Partial<Expression>): Expression => ({...e0, ...o});

export const EXPRESSIONS = {
	neutral: e0,
	happy: x({mouthCurve: 0.8, mouthW: 40, lidBottom: 0.15, browY: 3}),
	joy: x({mouthCurve: 1, mouthOpen: 0.55, mouthW: 52, teeth: 1, lidBottom: 0.4, browY: 8, blush: 0.6}),
	laugh: x({mouthCurve: 1, mouthOpen: 0.85, mouthW: 56, teeth: 1, lidTop: 0.55, lidBottom: 0.45, browY: 10, blush: 0.7}),
	smug: x({mouthCurve: 0.5, mouthAsym: 0.9, mouthW: 36, lidTop: 0.42, lidAngle: 6, browY: -2, browAngle: -6}),
	sly: x({mouthCurve: 0.7, mouthAsym: 0.6, mouthW: 44, teeth: 0.6, mouthOpen: 0.12, lidTop: 0.45, lidAngle: 10, browAngle: -14}),
	angry: x({browY: -8, browAngle: -24, lidTop: 0.32, lidAngle: 16, mouthCurve: -0.6, mouthOpen: 0.3, teeth: 1, mouthW: 44, vein: 1}),
	furious: x({browY: -10, browAngle: -30, lidTop: 0.3, lidAngle: 20, mouthCurve: -0.4, mouthOpen: 0.9, teeth: 1, mouthW: 56, vein: 1, pupil: 0.7}),
	shock: x({browY: 16, browAngle: 8, lidTop: 0, pupil: 0.55, mouthOpen: 0.85, mouthW: 30, mouthCurve: -0.2}),
	scared: x({browY: 12, browAngle: 20, lidTop: 0, pupil: 0.6, mouthOpen: 0.35, mouthW: 40, mouthCurve: -0.7, teeth: 1, sweat: 1}),
	sad: x({browY: 4, browAngle: 20, lidTop: 0.35, lidAngle: -10, mouthCurve: -0.7, mouthW: 30}),
	cry: x({browY: 6, browAngle: 24, lidTop: 0.55, lidAngle: -12, mouthCurve: -0.8, mouthOpen: 0.45, mouthW: 40, teeth: 0.5, tears: 1}),
	worried: x({browY: 6, browAngle: 18, lidTop: 0.12, mouthCurve: -0.35, mouthW: 30, sweat: 1}),
	determined: x({browY: -6, browAngle: -14, lidTop: 0.3, lidAngle: 8, mouthCurve: -0.15, mouthW: 30}),
	focused: x({browY: -4, browAngle: -8, lidTop: 0.38, lidAngle: 4, mouthCurve: 0, mouthW: 26}),
	confused: x({browY: 4, browAngle: 0, lidTop: 0.2, mouthCurve: -0.2, mouthAsym: -0.8, mouthW: 30}),
	thinking: x({browY: 2, browAngle: -4, lidTop: 0.3, mouthCurve: 0, mouthAsym: 0.7, mouthW: 26}),
	dread: x({browY: 2, browAngle: 16, lidTop: 0.05, pupil: 0.5, mouthCurve: -0.5, mouthW: 26, gloom: 1, sweat: 1}),
	bored: x({lidTop: 0.6, browY: -2, mouthCurve: -0.2, mouthW: 28}),
	shout: x({browY: -4, browAngle: -18, lidTop: 0.2, lidAngle: 8, mouthOpen: 1, mouthCurve: 0.1, mouthW: 58, teeth: 1}),
	love: x({mouthCurve: 0.9, mouthW: 40, lidTop: 0.35, lidBottom: 0.3, browY: 6, browAngle: 10, blush: 1}),
	embarrassed: x({mouthCurve: 0.3, mouthAsym: -0.4, mouthW: 30, browAngle: 14, browY: 4, blush: 1, sweat: 1, lidTop: 0.25}),
} satisfies Record<string, Expression>;

export type ExpressionName = keyof typeof EXPRESSIONS;

export const getExpression = (name: string): Expression => {
	const e = (EXPRESSIONS as Record<string, Expression>)[name];
	if (!e) throw new Error(`Unknown expression "${name}". Known: ${Object.keys(EXPRESSIONS).join(', ')}`);
	return e;
};
