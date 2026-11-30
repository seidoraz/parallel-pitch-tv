import {I3, mm, mv, rx, ry, rz, v3add, v3lerp, v3mul, v3sub, type M3, type V3} from '../geom';
import type {BodyDNA} from '../types';

/**
 * 3D pose. Angles in degrees. Sides: `l` = screen-left when the character faces camera (yaw 0).
 * Character faces +z (camera) at yaw 0. y is DOWN.
 */
export type ArmPose = {
	swing: number; // + forward
	raise: number; // + out to the side (abduction), 180 = straight up
	bend: number; // elbow 0..150
	inward: number; // 0..1 elbow bends across the body instead of forward
	twist?: number; // upper-arm twist
	/** IK: where the hand should be, relative to the top of the neck in the chest frame (x screen, y DOWN, z forward) */
	ik?: [number, number, number];
	/** 0..1 blend between FK angles and the IK target (pose transitions) */
	ikW?: number;
};
export type LegPose = {
	swing: number; // + thigh forward
	spread: number; // + outward
	knee: number; // 0..150 bend
	ankle: number; // + toes up
	turn?: number; // foot turn-out (deg)
};
export type HandShape = 'relaxed' | 'fist' | 'open' | 'spread' | 'point' | 'thumbsUp' | 'grip' | 'peace';

export type Pose3 = {
	yaw: number; // body facing
	lean: number; // + forward
	side: number; // + lean to screen-right
	bob: number; // + down
	spineYaw: number; // twist chest vs hips
	spinePitch: number; // + chest forward (hunch)
	spineRoll: number;
	headYaw: number;
	headPitch: number; // + look up
	headRoll: number;
	l: ArmPose;
	r: ArmPose;
	ll: LegPose;
	rl: LegPose;
	lh: HandShape;
	rh: HandShape;
	/** lift off the ground (jumps), px */
	air?: number;
	/** arm length multiplier for overhead reaches (trophy lift) */
	reach?: number;
};

export const DIM = (b: BodyDNA) => {
	const H = b.height;
	return {
		thigh: 232 * H,
		shin: 222 * H,
		ankleH: 22,
		foot: 74 * Math.sqrt(H),
		hipW: 44 * b.build,
		torso: 300 * H,
		shW: 92 * b.build,
		// arms scale only half with height: short players can still reach above their (cartoon-big) heads
		upper: 158 * (0.5 + 0.5 * H),
		fore: 146 * (0.5 + 0.5 * H),
		neck: 46 * b.neck,
		neckR: 36 * b.neck,
	};
};

export type Joint = V3;

export type Skeleton = {
	pelvis: Joint;
	waist: Joint;
	neckBase: Joint;
	neckTop: Joint;
	headC: Joint;
	sh: {l: Joint; r: Joint};
	el: {l: Joint; r: Joint};
	wr: {l: Joint; r: Joint};
	hip: {l: Joint; r: Joint};
	kn: {l: Joint; r: Joint};
	an: {l: Joint; r: Joint};
	toe: {l: Joint; r: Joint};
	heel: {l: Joint; r: Joint};
	/** frames for orientation-dependent drawing */
	Rp: M3; // pelvis
	Rc: M3; // chest
	Rh: M3; // head (world)
	Rf: {l: M3; r: M3}; // forearm
	Rs: {l: M3; r: M3}; // shin
	/** total head yaw/pitch/roll for the Head renderer */
	head: {yaw: number; pitch: number; roll: number};
};

/** Forward kinematics. Returns joints in character space (feet on y=0 when standing straight). */
export const solve = (p: Pose3, b: BodyDNA): Skeleton => {
	const d = DIM(b);
	const legLen = d.thigh + d.shin + d.ankleH;
	const Rb = mm(ry(p.yaw), mm(rz(p.side), rx(-p.lean)));
	const pelvis: V3 = [0, -legLen + p.bob, 0];
	const Rp = Rb;
	const Rc = mm(Rp, mm(ry(p.spineYaw), mm(rz(p.spineRoll), rx(-p.spinePitch))));
	const at = (R: M3, o: V3, v: V3): V3 => v3add(o, mv(R, v));
	const waist = at(Rp, pelvis, [0, -d.torso * 0.3, 0]);
	const neckBase = at(Rc, waist, [0, -d.torso * 0.7, 0]);
	const Rn = mm(Rc, rx(-p.headPitch * 0.3));
	const neckTop = at(Rn, neckBase, [0, -d.neck, 4]);
	const neckTop0 = at(Rc, neckBase, [0, -d.neck, 4]);
	const Rh = mm(Rn, mm(ry(p.headYaw), mm(rz(p.headRoll), rx(p.headPitch * 0.7))));
	const headC = at(Rh, neckTop, [0, -84 * (b.headScale ?? 1.15), -8]);

	const arm = (side: 1 | -1, a: ArmPose) => {
		// side 1 = screen-left (x negative)
		const S = at(Rc, neckBase, [-side * d.shW, 26, -4]);
		const fk = armFK(side, a, S);
		const w = a.ik ? (a.ikW ?? 1) : 0;
		if (!a.ik || w <= 0) return fk;
		// two-bone IK with a pole that keeps the elbow out and down
		const L1 = d.upper * (p.reach ?? 1);
		const L2 = d.fore * (p.reach ?? 1);
		const T = at(Rc, neckTop0, a.ik);
		const v = v3sub(T, S);
		const dist = Math.max(1, Math.min(L1 + L2 - 1, Math.hypot(v[0], v[1], v[2])));
		const dir: V3 = v3mul(v, 1 / Math.max(1e-6, Math.hypot(v[0], v[1], v[2])));
		const ca = (L1 * L1 + dist * dist - L2 * L2) / (2 * dist);
		const hh = Math.sqrt(Math.max(0, L1 * L1 - ca * ca));
		let pole = mv(Rc, [-side * 1, 0.7, -0.35]);
		const pd = pole[0] * dir[0] + pole[1] * dir[1] + pole[2] * dir[2];
		pole = v3add(pole, v3mul(dir, -pd));
		const pl = Math.hypot(pole[0], pole[1], pole[2]) || 1;
		pole = v3mul(pole, 1 / pl);
		const Eik = v3add(S, v3add(v3mul(dir, ca), v3mul(pole, hh)));
		const Wik = v3add(S, v3mul(dir, dist));
		return {S, E: v3lerp(fk.E, Eik, w), W: v3lerp(fk.W, Wik, w), Rf: fk.Rf};
	};
	const armFK = (side: 1 | -1, a: ArmPose, S: V3) => {
		const Ra = mm(Rc, mm(rz(side * a.raise), mm(rx(a.swing), ry(a.twist ?? 0))));
		const E = at(Ra, S, [0, d.upper * (p.reach ?? 1), 0]);
		const Rf = mm(Ra, mm(ry(side * a.inward * 90), rx(a.bend)));
		const W = at(Rf, E, [0, d.fore * (p.reach ?? 1), 0]);
		return {S, E, W, Rf};
	};
	const leg = (side: 1 | -1, l: LegPose) => {
		const Hp = at(Rp, pelvis, [-side * d.hipW, 12, 0]);
		const Rl = mm(Rp, mm(rz(side * l.spread), mm(rx(l.swing), ry(-side * (l.turn ?? 8)))));
		const K = at(Rl, Hp, [0, d.thigh, 0]);
		const Rs = mm(Rl, rx(-l.knee));
		const A = at(Rs, K, [0, d.shin, 0]);
		const Rft = mm(Rs, rx(-l.ankle));
		const T = at(Rft, A, [0, d.ankleH, d.foot]);
		const Hl = at(Rft, A, [0, d.ankleH, -18]);
		return {Hp, K, A, T, Hl, Rs: Rft};
	};
	const L = arm(1, p.l);
	const R = arm(-1, p.r);
	const LL = leg(1, p.ll);
	const RL = leg(-1, p.rl);

	// head angles for the 2.5D head renderer (approximate decomposition)
	const fwd = mv(Rh, [0, 0, 1]);
	const yaw = (Math.atan2(fwd[0], fwd[2]) * 180) / Math.PI;
	const pitch = (Math.asin(Math.max(-1, Math.min(1, -fwd[1]))) * 180) / Math.PI;
	const up = mv(Rh, [0, -1, 0]);
	const roll = (Math.atan2(up[0], -up[1]) * 180) / Math.PI;

	return {
		pelvis,
		waist,
		neckBase,
		neckTop,
		headC,
		sh: {l: L.S, r: R.S},
		el: {l: L.E, r: R.E},
		wr: {l: L.W, r: R.W},
		hip: {l: LL.Hp, r: RL.Hp},
		kn: {l: LL.K, r: RL.K},
		an: {l: LL.A, r: RL.A},
		toe: {l: LL.T, r: RL.T},
		heel: {l: LL.Hl, r: RL.Hl},
		Rp,
		Rc,
		Rh,
		Rf: {l: L.Rf, r: R.Rf},
		Rs: {l: LL.Rs, r: RL.Rs},
		head: {yaw, pitch, roll},
	};
};

/** Lowest foot point y — used to plant feet on the ground. */
export const groundOffset = (s: Skeleton) => {
	const ys = [s.toe.l[1], s.toe.r[1], s.heel.l[1], s.heel.r[1], s.an.l[1] + 18, s.an.r[1] + 18, s.headC[1] + 130, s.wr.l[1] + 30, s.wr.r[1] + 30, s.pelvis[1] + 60];
	return Math.max(...ys);
};

export {I3};
