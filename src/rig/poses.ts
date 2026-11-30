import type {ArmPose, HandShape, LegPose, Pose3} from './body/skeleton';

const arm = (o: Partial<ArmPose> = {}): ArmPose => ({swing: 0, raise: 9, bend: 14, inward: 0.25, ...o});
const leg = (o: Partial<LegPose> = {}): LegPose => ({swing: 0, spread: 4, knee: 3, ankle: 0, ...o});

export const P0: Pose3 = {
	yaw: 0,
	lean: 0,
	side: 0,
	bob: 0,
	spineYaw: 0,
	spinePitch: 0,
	spineRoll: 0,
	headYaw: 0,
	headPitch: 0,
	headRoll: 0,
	l: arm(),
	r: arm(),
	ll: leg(),
	rl: leg(),
	lh: 'relaxed',
	rh: 'relaxed',
	air: 0,
};

type PP = Partial<Omit<Pose3, 'l' | 'r' | 'll' | 'rl'>> & {l?: Partial<ArmPose>; r?: Partial<ArmPose>; ll?: Partial<LegPose>; rl?: Partial<LegPose>};
const p = (o: PP): Pose3 => ({
	...P0,
	...o,
	l: arm(o.l),
	r: arm(o.r),
	ll: leg(o.ll),
	rl: leg(o.rl),
	lh: (o.lh ?? 'relaxed') as HandShape,
	rh: (o.rh ?? 'relaxed') as HandShape,
});

const S = Math.sin;
const TAU = Math.PI * 2;

/** Static poses (yaw is added by the actor's facing). */
export const POSES3 = {
	idle: p({}),
	confident: p({l: {raise: 14, bend: 8}, r: {raise: 14, bend: 8}, ll: {spread: 9}, rl: {spread: 9}, headPitch: 4}),
	armsUp: p({l: {raise: 160, bend: 12, inward: 0}, r: {raise: 160, bend: 12, inward: 0}, lh: 'fist', rh: 'fist', headPitch: 12, ll: {spread: 7}, rl: {spread: 7}}),
	armsOut: p({l: {raise: 82, bend: 8, inward: 0}, r: {raise: 82, bend: 8, inward: 0}, lh: 'open', rh: 'open', ll: {spread: 12}, rl: {spread: 12}, headPitch: 10}),
	fistPump: p({r: {raise: 150, bend: 25, inward: 0}, rh: 'fist', l: {swing: 10, raise: 12, bend: 95, inward: 0.6}, lh: 'fist', spineRoll: -4, headPitch: 6}),
	point: p({r: {swing: 80, raise: 25, bend: 4, inward: 0}, rh: 'point', spineYaw: 10}),
	pointViewer: p({r: {swing: 70, raise: 8, bend: 15, inward: 0}, rh: 'point', lean: 3}),
	pointUp: p({r: {raise: 168, bend: 4, inward: 0}, rh: 'point', headPitch: 18}),
	shrug: p({l: {raise: 20, bend: 105, inward: -0.4}, r: {raise: 20, bend: 105, inward: -0.4}, lh: 'open', rh: 'open', headRoll: 8, spinePitch: -3}),
	crossed: p({l: {swing: 15, raise: 12, bend: 112, inward: 1}, r: {swing: 22, raise: 12, bend: 104, inward: 1}, lh: 'fist', rh: 'fist', headPitch: 3}),
	hips: p({l: {raise: 38, bend: 100, inward: 0.85, swing: -10}, r: {raise: 38, bend: 100, inward: 0.85, swing: -10}, lh: 'fist', rh: 'fist', ll: {spread: 10}, rl: {spread: 10}, headPitch: 4}),
	handsOnHead: p({l: {raise: 140, bend: 90, inward: 1, ik: [-78, -205, 18]}, r: {raise: 140, bend: 90, inward: 1, ik: [78, -205, 18]}, lh: 'open', rh: 'open', headPitch: 8}),
	facepalm: p({r: {swing: 60, raise: 25, bend: 120, inward: 0.6, ik: [12, -112, 118]}, rh: 'open', headPitch: -14, headRoll: -6, spinePitch: 6}),
	thinking: p({r: {swing: 30, raise: 10, bend: 145, inward: 0.55, ik: [18, -30, 105]}, rh: 'fist', l: {swing: 15, raise: 10, bend: 100, inward: 1}, lh: 'relaxed', headRoll: -6, headYaw: -8}),
	heart: p({r: {swing: 30, raise: 8, bend: 120, inward: 1}, rh: 'open', headPitch: 6}),
	slump: p({l: {raise: 4, bend: 4}, r: {raise: 4, bend: 4}, spinePitch: 14, headPitch: -22, bob: 8}),
	kick: p({yaw: 60, rl: {swing: 70, knee: 20, ankle: -25, spread: 6}, ll: {swing: -12, knee: 12}, lean: -10, l: {raise: 55, swing: -20, bend: 30, inward: 0}, r: {raise: 40, swing: 30, bend: 25, inward: 0}, spineYaw: -12, lh: 'open', rh: 'open'}),
	gk: p({l: {raise: 48, swing: 30, bend: 40, inward: 0}, r: {raise: 48, swing: 30, bend: 40, inward: 0}, lh: 'spread', rh: 'spread', ll: {spread: 18, knee: 30, swing: 14}, rl: {spread: 18, knee: 30, swing: 14}, lean: 14, bob: 0}),
	lift: p({reach: 1.12, l: {raise: 175, swing: 6, bend: 8, inward: 0, ik: [-52, -345, 12]}, r: {raise: 175, swing: 6, bend: 8, inward: 0, ik: [52, -345, 12]}, lh: 'grip', rh: 'grip', headPitch: 16, ll: {spread: 8}, rl: {spread: 8}}),
	presenting: p({r: {swing: 45, raise: 30, bend: 50, inward: 0}, rh: 'open', l: {raise: 10, bend: 20}}),
	thumbsUp: p({r: {swing: 35, raise: 10, bend: 100, inward: 0.1}, rh: 'thumbsUp', headRoll: 5}),
	kneel: p({ll: {swing: 90, knee: 90, spread: 5}, rl: {swing: -5, knee: 115, spread: 5, ankle: 20}, l: {raise: 140, bend: 20, inward: 0}, r: {raise: 140, bend: 20, inward: 0}, lh: 'fist', rh: 'fist', headPitch: 30, lean: -8}),
	pray: p({l: {swing: 40, raise: 5, bend: 120, inward: 1}, r: {swing: 40, raise: 5, bend: 120, inward: 1}, lh: 'open', rh: 'open', headPitch: -10}),
	salute: p({r: {raise: 80, swing: 30, bend: 135, inward: 0.7}, rh: 'open'}),
	shush: p({r: {swing: 35, raise: 6, bend: 150, inward: 0.55, ik: [6, -52, 120]}, rh: 'point', headPitch: 4, headRoll: -4}),
	pointSky: p({l: {raise: 165, bend: 5, inward: 0}, r: {raise: 165, bend: 5, inward: 0}, lh: 'point', rh: 'point', headPitch: 26}),
	badgeKiss: p({r: {swing: 35, raise: 6, bend: 140, inward: 1}, rh: 'grip', headPitch: -18, spinePitch: 6}),
	handshake: p({r: {swing: 62, raise: 6, bend: 25, inward: 0.1}, rh: 'open', lean: 4, headPitch: 2}),
	hug: p({l: {swing: 70, raise: 30, bend: 70, inward: 1}, r: {swing: 70, raise: 30, bend: 70, inward: 1}, lh: 'open', rh: 'open', lean: 6}),
	sign: p({r: {swing: 55, raise: 12, bend: 70, inward: 0.6}, rh: 'grip', l: {swing: 40, raise: 15, bend: 60, inward: 0.8}, lh: 'open', lean: 14, spinePitch: 10, headPitch: -26}),
	airplane: p({l: {raise: 88, bend: 2, inward: 0}, r: {raise: 88, bend: 2, inward: 0}, lh: 'open', rh: 'open', side: 14, lean: 8, ll: {swing: 20, knee: 30}, rl: {swing: -25, knee: 40}, headPitch: 10}),
	kneeSlide: p({ll: {swing: 70, knee: 120, spread: 10, ankle: 30}, rl: {swing: 70, knee: 120, spread: 10, ankle: 30}, l: {raise: 120, swing: 20, bend: 20, inward: 0}, r: {raise: 120, swing: 20, bend: 20, inward: 0}, lh: 'fist', rh: 'fist', lean: -22, headPitch: 28, bob: 0}),
	slide: p({yaw: 90, ll: {swing: 85, knee: 5, ankle: -10}, rl: {swing: 20, knee: 95}, l: {raise: 60, swing: -60, bend: 10, inward: 0}, r: {raise: 40, swing: 40, bend: 30, inward: 0}, lh: 'open', rh: 'open', lean: -40, bob: 0}),
	bicycle: p({yaw: 90, lean: -150, ll: {swing: 110, knee: 10, ankle: -10}, rl: {swing: 40, knee: 60}, l: {raise: 70, swing: 0, bend: 10, inward: 0}, r: {raise: 70, swing: 20, bend: 10, inward: 0}, lh: 'open', rh: 'open', air: 260, headPitch: -20}),
	defiant: p({l: {raise: 38, bend: 100, inward: 0.85, swing: -10}, r: {raise: 38, bend: 100, inward: 0.85, swing: -10}, lh: 'fist', rh: 'fist', ll: {spread: 13}, rl: {spread: 13}, headPitch: 12}),
} satisfies Record<string, Pose3>;

type Dyn = (t: number) => Pose3;

export const DYN3: Record<string, Dyn> = {
	run: (t) => {
		const c = S(t * TAU * 2.4);
		const b = Math.abs(S(t * TAU * 2.4));
		return p({
			yaw: 90,
			lean: 12,
			ll: {swing: 42 * c, knee: c > 0 ? 20 + 40 * c : 20 + 75 * -c * 0.75, ankle: 5},
			rl: {swing: -42 * c, knee: -c > 0 ? 20 + 40 * -c : 20 + 75 * c * 0.75, ankle: 5},
			l: {swing: -45 * c, raise: 8, bend: 85, inward: 0},
			r: {swing: 45 * c, raise: 8, bend: 85, inward: 0},
			lh: 'fist',
			rh: 'fist',
			spineYaw: 8 * c,
			air: b * 26,
			headPitch: -2,
		});
	},
	walk: (t) => {
		const c = S(t * TAU * 1.1);
		return p({
			yaw: 90,
			ll: {swing: 22 * c, knee: c < 0 ? 22 * -c : 4},
			rl: {swing: -22 * c, knee: c > 0 ? 22 * c : 4},
			l: {swing: -22 * c, raise: 6, bend: 18, inward: 0},
			r: {swing: 22 * c, raise: 6, bend: 18, inward: 0},
			spineYaw: 4 * c,
			bob: -Math.abs(c) * 6,
		});
	},
	wave: (t) => p({r: {raise: 135, bend: 30 + 25 * S(t * TAU * 1.8), inward: 0.1, swing: 10}, rh: 'open', headRoll: 4}),
	jump: (t) => {
		const ph = (t * 1.5) % 1;
		const h = Math.sin(ph * Math.PI);
		return p({
			l: {raise: 150 + 10 * h, bend: 15, inward: 0},
			r: {raise: 150 + 10 * h, bend: 15, inward: 0},
			lh: 'fist',
			rh: 'fist',
			ll: {knee: 15 + 40 * h, swing: 10 * h, spread: 8},
			rl: {knee: 15 + 40 * h, swing: 10 * h, spread: 8},
			air: 170 * h,
			headPitch: 14,
		});
	},
	talk: (t) => {
		const a = S(t * 2.1) * 0.5 + S(t * 3.7 + 1) * 0.5;
		return p({
			r: {swing: 30 + 12 * a, raise: 18, bend: 70 + 22 * a, inward: 0.2},
			l: {raise: 12, bend: 30 + 15 * S(t * 2.9), swing: 10},
			rh: 'open',
			headRoll: 3 * S(t * 1.3),
			headYaw: 4 * S(t * 0.9),
		});
	},
	angryTalk: (t) => {
		const a = S(t * 5.5);
		return p({
			r: {swing: 50 + 20 * a, raise: 25, bend: 80 + 25 * a, inward: 0},
			rh: 'point',
			l: {raise: 38, bend: 100, inward: 0.85, swing: -10},
			lh: 'fist',
			lean: 5 + 3 * a,
			headPitch: -4 + 3 * a,
		});
	},
	laugh: (t) => p({l: {swing: 20, raise: 15, bend: 90, inward: 1}, r: {swing: 20, raise: 15, bend: 90, inward: 1}, headPitch: 12 + 4 * S(t * 14), bob: 4 * S(t * 14), spinePitch: -4 + 3 * S(t * 7)}),
	cry: (t) => p({...POSES3.slump, r: {swing: 40, raise: 28, bend: 140, inward: 0.85}, rh: 'open', headRoll: 3 * S(t * 9), bob: 8 + 3 * S(t * 9)}),
	breathe: (t) => p({bob: 2 * S(t * 2.4)}),
	celebrate: (t) => {
		const c = S(t * TAU * 1.6);
		return p({l: {raise: 140 + 12 * c, bend: 20, inward: 0}, r: {raise: 140 - 12 * c, bend: 20, inward: 0}, lh: 'fist', rh: 'fist', headPitch: 18, spineRoll: 5 * c, ll: {spread: 9}, rl: {spread: 9}});
	},
	dribble: (t) => {
		const c = S(t * TAU * 2.0);
		return p({
			yaw: 90,
			lean: 14,
			ll: {swing: 32 * c, knee: c > 0 ? 20 + 40 * c : 20 + 50 * -c * 0.7},
			rl: {swing: -32 * c, knee: -c > 0 ? 20 + 40 * -c : 20 + 50 * c * 0.7},
			l: {swing: -30 * c, raise: 30, bend: 50, inward: 0},
			r: {swing: 30 * c, raise: 30, bend: 50, inward: 0},
			lh: 'open',
			rh: 'open',
			air: Math.abs(c) * 12,
			headPitch: -12,
		});
	},
};

DYN3.spin = DYN3.celebrate;

/** One-shot actions (t = seconds since the action started). They hold their last frame. */
const seg = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
DYN3.shoot = (t) => {
	// wind-up 0–0.3s, strike 0.3–0.42s, follow-through to 0.8s
	const w = seg(t, 0, 0.3);
	const s = seg(t, 0.3, 0.42);
	const f = seg(t, 0.42, 0.8);
	return p({
		yaw: 60,
		lean: -6 * w + 4 * s - 8 * f,
		spineYaw: -18 * w + 30 * s,
		rl: {swing: -45 * w + 125 * s - 20 * f, knee: 70 * w - 60 * s, ankle: -30 * s, spread: 6},
		ll: {swing: -8, knee: 15 + 10 * w, spread: 4},
		l: {raise: 40 + 30 * w, swing: 30 * w - 50 * s, bend: 30, inward: 0},
		r: {raise: 20 + 40 * s, swing: -20 * w + 40 * s, bend: 25, inward: 0},
		lh: 'open',
		rh: 'open',
		air: 14 * s * (1 - f),
		headPitch: -10,
	});
};
DYN3.header = (t) => {
	const up = Math.sin(Math.min(1, t / 0.7) * Math.PI);
	const nod = seg(t, 0.28, 0.4);
	return p({
		yaw: 30,
		air: 150 * up,
		lean: 6 - 14 * nod,
		headPitch: 18 - 40 * nod,
		l: {raise: 60, swing: 30, bend: 70, inward: 0},
		r: {raise: 60, swing: 30, bend: 70, inward: 0},
		ll: {knee: 40 * up, swing: 10 * up},
		rl: {knee: 70 * up, swing: -10 * up},
		lh: 'fist',
		rh: 'fist',
	});
};
DYN3.dive = (t) => {
	const k = seg(t, 0, 0.35);
	return p({
		yaw: 0,
		side: 78 * k,
		air: 140 * Math.sin(Math.min(1, t / 0.7) * Math.PI),
		l: {raise: 40 + 120 * k, bend: 10, inward: 0},
		r: {raise: 40 + 120 * k, bend: 10, inward: 0},
		lh: 'spread',
		rh: 'spread',
		ll: {spread: 15, knee: 20},
		rl: {spread: 25, knee: 10},
		headRoll: -20 * k,
	});
};
DYN3.signContract = (t) => {
	const w = Math.sin(t * 14) * 4;
	return {...POSES3.sign, r: {...POSES3.sign.r, swing: POSES3.sign.r.swing + w, raise: POSES3.sign.r.raise + Math.cos(t * 9) * 3}};
};
DYN3.celebrateRun = (t) => {
	const r = DYN3.run(t);
	return {...r, l: {raise: 85, swing: 0, bend: 5, inward: 0}, r: {raise: 85, swing: 0, bend: 5, inward: 0}, lh: 'open', rh: 'open', side: 10 * Math.sin(t * 3), headPitch: 12};
};

/** poses whose cycle should be synced to how fast the actor actually moves */
export const STRIDE_POSES: Record<string, number> = {run: 2.4, walk: 1.1, dribble: 2.0, celebrateRun: 2.4};
/** one-shot actions get motion trails */
export const ACTION_POSES = new Set(['shoot', 'header', 'dive', 'bicycle', 'slide', 'kneeSlide', 'jump']);

export type PoseName3 = keyof typeof POSES3 | keyof typeof DYN3;

export const getPose3 = (name: string, t: number): Pose3 => {
	const d = DYN3[name];
	if (d) return d(t);
	const s = (POSES3 as Record<string, Pose3>)[name];
	if (!s) throw new Error(`Unknown pose "${name}". Known: ${[...Object.keys(POSES3), ...Object.keys(DYN3)].join(', ')}`);
	return {...s, bob: s.bob + 2 * Math.sin(t * 2.4), headRoll: s.headRoll + 0.8 * Math.sin(t * 1.3)};
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpArm = (a: ArmPose, b: ArmPose, t: number): ArmPose => {
	const wa = a.ik ? (a.ikW ?? 1) : 0;
	const wb = b.ik ? (b.ikW ?? 1) : 0;
	const ik = a.ik && b.ik ? ([0, 1, 2].map((i) => a.ik![i] + (b.ik![i] - a.ik![i]) * t) as [number, number, number]) : (b.ik ?? a.ik);
	return {swing: lerp(a.swing, b.swing, t), raise: lerp(a.raise, b.raise, t), bend: lerp(a.bend, b.bend, t), inward: lerp(a.inward, b.inward, t), twist: lerp(a.twist ?? 0, b.twist ?? 0, t), ik, ikW: lerp(wa, wb, Math.max(0, Math.min(1, t)))};
};
const lerpLeg = (a: LegPose, b: LegPose, t: number): LegPose => ({swing: lerp(a.swing, b.swing, t), spread: lerp(a.spread, b.spread, t), knee: lerp(a.knee, b.knee, t), ankle: lerp(a.ankle, b.ankle, t), turn: lerp(a.turn ?? 8, b.turn ?? 8, t)});

export const lerpPose = (a: Pose3, b: Pose3, t: number): Pose3 => ({
	yaw: lerp(a.yaw, b.yaw, t),
	lean: lerp(a.lean, b.lean, t),
	side: lerp(a.side, b.side, t),
	bob: lerp(a.bob, b.bob, t),
	spineYaw: lerp(a.spineYaw, b.spineYaw, t),
	spinePitch: lerp(a.spinePitch, b.spinePitch, t),
	spineRoll: lerp(a.spineRoll, b.spineRoll, t),
	headYaw: lerp(a.headYaw, b.headYaw, t),
	headPitch: lerp(a.headPitch, b.headPitch, t),
	headRoll: lerp(a.headRoll, b.headRoll, t),
	l: lerpArm(a.l, b.l, t),
	r: lerpArm(a.r, b.r, t),
	ll: lerpLeg(a.ll, b.ll, t),
	rl: lerpLeg(a.rl, b.rl, t),
	lh: t < 0.5 ? a.lh : b.lh,
	rh: t < 0.5 ? a.rh : b.rh,
	air: lerp(a.air ?? 0, b.air ?? 0, t),
	reach: lerp(a.reach ?? 1, b.reach ?? 1, t),
});
