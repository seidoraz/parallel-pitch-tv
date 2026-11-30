import React, {useMemo} from 'react';
import {random} from 'remotion';
import type {Kit} from '../engine/character/types';
import {resolveChar} from '../rig/adapter';
import {Body} from '../rig/body/Body';
import {getExpr} from '../rig/expressions';
import {getPose3} from '../rig/poses';
import type {Light} from '../rig/types';
import {Projector, cross, dot, vnorm, vsub, type Cam3, type V} from './math3d';
import {STADIUMS} from './presets';
import {buildStadium, type Poly} from './stadium';

export type TimeOfDay3 = 'day' | 'dusk' | 'night';

export type ArenaPlayer = {
	who: string;
	kit: Kit;
	at: [number, number];
	/** world heading in degrees (0 = +x / east, 90 = +z / south) */
	heading: number;
	pose: string;
	expr?: string;
	poseT: number;
	/** height in metres (default 1.85) */
	h?: number;
};

const SKY: Record<TimeOfDay3, {top: string; mid: string; hor: string; fog: string; sun: V; night: boolean; light: Light}> = {
	day: {top: '#4f93d8', mid: '#8cc0ec', hor: '#dcebf5', fog: '#cfdfeb', sun: vnorm([0.55, 0.62, -0.55]), night: false, light: {dir: [-0.55, -0.6, 0.6], rim: '#fff6dc', rimAlpha: 0.5, shadow: '#2a1530', shadowAlpha: 0.25}},
	dusk: {top: '#2a1b4d', mid: '#b4506a', hor: '#f6b26b', fog: '#e8a27c', sun: vnorm([0.7, 0.25, -0.4]), night: false, light: {dir: [0.6, -0.4, 0.5], rim: '#ffb46b', rimAlpha: 0.85, shadow: '#3a1530', shadowAlpha: 0.3}},
	night: {top: '#050821', mid: '#121b45', hor: '#2a3570', fog: '#1b2550', sun: vnorm([-0.2, 0.9, 0.3]), night: true, light: {dir: [-0.5, -0.65, 0.6], rim: '#cfe6ff', rimAlpha: 0.8, shadow: '#1a1530', shadowAlpha: 0.32}},
};

const hexN = (h: string) => parseInt(h.slice(1), 16);
const mixHex = (a: string, b: string, t: number) => {
	const x = hexN(a);
	const y = hexN(b);
	const c = (s: number) => Math.round(((x >> s) & 255) + ((((y >> s) & 255) - ((x >> s) & 255)) * t));
	return `#${((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1)}`;
};
const shade = (h: string, k: number) => (k < 0 ? mixHex(h, '#000000', -k) : mixHex(h, '#ffffff', k));

const cache = new Map<string, Poly[]>();
const getPolys = (stadium: string, time: TimeOfDay3, crowd: number, colors: string[]) => {
	const key = `${stadium}|${time}|${crowd}|${colors.join(',')}`;
	let p = cache.get(key);
	if (!p) {
		const pre = STADIUMS[stadium];
		if (!pre) throw new Error(`Unknown stadium "${stadium}". Known: ${Object.keys(STADIUMS).join(', ')}`);
		p = buildStadium(pre, {crowd, crowdColors: colors, night: time === 'night', sun: SKY[time].sun});
		cache.set(key, p);
	}
	return p;
};

export type World3DProps = {
	stadium: string;
	time?: TimeOfDay3;
	crowd?: number;
	crowdColors?: string[];
	cam: Cam3;
	W: number;
	H: number;
	t: number;
	players?: ArenaPlayer[];
	ball?: V;
};

export const World3D: React.FC<World3DProps> = ({stadium, time = 'day', crowd = 0.85, crowdColors = ['#c8141e', '#ffffff', '#1d2433', '#c8141e'], cam, W, H, t, players = [], ball}) => {
	const S = SKY[time];
	const polys = useMemo(() => getPolys(stadium, time, crowd, crowdColors), [stadium, time, crowd, crowdColors]);
	const P = new Projector(cam, W, H);
	type Item = {z: number; layer: number; el: React.ReactNode};
	const items: Item[] = [];
	const inView = (s: [number, number][]) => {
		let x0 = 1e9;
		let x1 = -1e9;
		let y0 = 1e9;
		let y1 = -1e9;
		for (const p of s) {
			x0 = Math.min(x0, p[0]);
			x1 = Math.max(x1, p[0]);
			y0 = Math.min(y0, p[1]);
			y1 = Math.max(y1, p[1]);
		}
		return x1 > -50 && x0 < W + 50 && y1 > -50 && y0 < H + 50;
	};
	/* crowd marks anchored to the seat geometry (world space) — they move with the stand, never swim */
	const crowdMarks = (pts: V[], i: number, z: number) => {
		const ppm = P.ppm(z);
		const op = fogK(z);
		const near = ppm > 6;
		const n = near ? 5 : 6;
		const dots: React.ReactNode[] = [];
		for (let k = 0; k < n; k++) {
			const u = (k + 0.2 + random(`mu${i}-${k}`) * 0.6) / n;
			const v = 0.25 + random(`mv${i}-${k}`) * 0.5;
			const a = [pts[0][0] + (pts[1][0] - pts[0][0]) * u, pts[0][1] + (pts[1][1] - pts[0][1]) * u, pts[0][2] + (pts[1][2] - pts[0][2]) * u];
			const b = [pts[3][0] + (pts[2][0] - pts[3][0]) * u, pts[3][1] + (pts[2][1] - pts[3][1]) * u, pts[3][2] + (pts[2][2] - pts[3][2]) * u];
			const cluster = Math.floor(i / 6);
			const bounce = near ? Math.max(0, Math.sin(t * Math.PI * 2 * 1.8 + cluster * 1.7)) * 0.12 : 0;
			const w: V = [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v + 0.45 + bounce, a[2] + (b[2] - a[2]) * v];
			const q = P.p(w);
			if (!q) continue;
			const r = 0.2 * P.ppm(q[2]);
			if (r < 0.8) continue;
			const tone = random(`mt${i}-${k}`);
			if (near) {
				dots.push(
					<g key={k} opacity={op}>
						<ellipse cx={q[0]} cy={q[1] + r * 1.9} rx={r * 1.7} ry={r * 1.1} fill="#000" opacity={0.14} />
						<circle cx={q[0]} cy={q[1]} r={r} fill={tone < 0.3 ? '#f3e6d8' : '#fff'} opacity={tone < 0.3 ? 0.32 : 0.17} />
					</g>,
				);
			} else dots.push(<circle key={k} cx={q[0]} cy={q[1]} r={r} fill={tone < 0.45 ? '#000' : '#fff'} opacity={(tone < 0.45 ? 0.16 : tone < 0.9 ? 0.14 : 0.3) * op} />);
		}
		return dots;
	};
	const fogK = (z: number) => 1 - Math.min(0.8, Math.max(0, (z - 140) / 800));
	const fog = (c: string, z: number) => mixHex(c, S.fog, Math.min(0.8, Math.max(0, (z - 140) / 800)));
	const night = (c: string, lit?: boolean) => (S.night && !lit ? shade(c, -0.55) : c);
	polys.forEach((p, i) => {
		if (p.kind === 'fill') {
			const pr = P.poly(p.pts);
			if (!pr || !inView(pr.s)) return;
			let c = p.color;
			if (!p.flat) {
				const n = vnorm(cross(vsub(p.pts[1], p.pts[0]), vsub(p.pts[2], p.pts[0])));
				const l = Math.abs(dot(n, S.sun));
				c = l > 0.6 ? shade(c, 0.07) : l > 0.28 ? c : shade(c, -0.2);
			}
			const isPitch = p.layer === 2 || p.layer === 1;
			c = S.night ? (isPitch ? shade(c, -0.12) : p.seat ? shade(c, -0.2) : night(c, p.lit)) : c;
			c = fog(c, pr.z);
			const d = pr.s.map((q, k) => `${k ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join('') + 'Z';
			items.push({
				z: pr.z,
				layer: p.layer,
				el: p.beam ? (
					<path key={i} d={d} fill="url(#w3beam)" style={{mixBlendMode: 'screen'}} />
				) : p.seat && crowd > 0.05 && P.ppm(pr.z) > 2.2 ? (
					<g key={i}>
						<path d={d} fill={c} stroke={c} strokeWidth={0.5} />
						{crowdMarks(p.pts, i, pr.z)}
					</g>
				) : p.alpha !== undefined ? (
					<path key={i} d={d} fill={p.color} opacity={p.alpha} />
				) : (
					<path key={i} d={d} fill={c} stroke={p.ink === false || p.flat ? c : shade(c, -0.35)} strokeWidth={p.flat ? 0.6 : p.ink === false ? 0.5 : 0.9} strokeLinejoin="round" />
				),
			});
		} else if (p.kind === 'line') {
			const pts = p.pts.map((v) => P.p(v));
			if (pts.some((q) => !q)) return;
			const qs = pts as [number, number, number][];
			const z = qs.reduce((a, q) => a + q[2], 0) / qs.length;
			if (!inView(qs.map((q) => [q[0], q[1]] as [number, number]))) return;
			const w = Math.max(0.5, p.w * P.ppm(z));
			items.push({
				z,
				layer: p.layer,
				el: <polyline key={i} points={qs.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ')} fill="none" stroke={fog(night(p.color, p.layer === 3 || p.layer === 5), z)} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />,
			});
		} else if (p.kind === 'blob') {
			const q = P.p(p.c);
			if (!q) return;
			const r = p.r * P.ppm(q[2]);
			if (q[0] < -r || q[0] > W + r || q[1] < -r || q[1] > H + r) return;
			const c = fog(night(p.color), q[2]);
			items.push({z: q[2], layer: p.layer, el: <circle key={i} cx={q[0]} cy={q[1]} r={r} fill={c} stroke={shade(c, -0.4)} strokeWidth={Math.max(0.6, r * 0.08)} />});
		} else if (p.kind === 'glow') {
			const q = P.p(p.c);
			if (!q) return;
			const r = p.r * P.ppm(q[2]);
			items.push({
				z: q[2] - 1000,
				layer: 99,
				el: (
					<g key={i}>
						<circle cx={q[0]} cy={q[1]} r={r * 2.2} fill="url(#w3glow)" />
						<circle cx={q[0]} cy={q[1]} r={Math.max(1, r * 0.3)} fill="#fffdf2" />
					</g>
				),
			});
		}
	});

	/* players */
	const camFlat = vnorm([cam.pos[0] - cam.target[0], 0, cam.pos[2] - cam.target[2]]);
	const topView = P.f[1] < -0.8;
	players.forEach((pl, i) => {
		const feet = P.p([pl.at[0], 0, pl.at[1]]);
		if (!feet) return;
		if (i > 0 && feet[2] < 5) return; // never let an extra block the lens
		const ch = resolveChar(pl.who);
		const ppm = P.ppm(feet[2]);
		if (topView) {
			const r = Math.max(30, 2.4 * ppm);
			items.push({
				z: feet[2],
				layer: 50,
				el: (
					<g key={`tk${i}`} transform={`translate(${feet[0]},${feet[1]})`}>
						<ellipse cx={3} cy={4} rx={r} ry={r} fill="#000" opacity={0.3} />
						<circle r={r} fill={pl.kit.shirt} stroke="#1a110e" strokeWidth={r * 0.18} />
						{pl.kit.shirt2 && <circle r={r * 0.55} fill={pl.kit.shirt2} />}
						<text y={r * 0.38} textAnchor="middle" fontFamily="Lilita One" fontSize={r * 1.05} fill={pl.kit.numberColor ?? '#fff'} stroke="#1a110e" strokeWidth={r * 0.1} paintOrder="stroke">
							{pl.kit.number ?? ''}
						</text>
						{ch.name !== 'PLAYER' && ch.name !== 'KEEPER' && (
							<text y={-r * 1.35} textAnchor="middle" fontFamily="Lilita One" fontSize={r * 0.8} fill="#fff" stroke="#1a110e" strokeWidth={r * 0.14} paintOrder="stroke">
								{ch.name}
							</text>
						)}
					</g>
				),
			});
			return;
		}
		const sc = (ppm * (pl.h ?? 1.85)) / 1000;
		if (sc * 1000 < 6) return;
		const hd: V = [Math.cos((pl.heading * Math.PI) / 180), 0, Math.sin((pl.heading * Math.PI) / 180)];
		const toCam = vnorm([cam.pos[0] - pl.at[0], 0, cam.pos[2] - pl.at[1]]);
		const yaw = (Math.atan2(dot(hd, P.r), dot(hd, toCam)) * 180) / Math.PI;
		const pose = getPose3(pl.pose, pl.poseT);
		const base = pose.yaw; // dynamic poses carry a side-on yaw (90) meaning "moving forward"
		items.push({
			z: feet[2],
			layer: 50,
			el: (
				<g key={`pl${i}`} transform={`translate(${feet[0]},${feet[1]}) scale(${sc})`}>
					<Body ch={ch} kit={pl.kit} pose={{...pose, yaw: base === 90 ? yaw : yaw + base}} e={getExpr(pl.expr ?? 'focused')} look={[0, 0]} talk={0} blink={0} t={pl.poseT} light={S.light} />
				</g>
			),
		});
	});
	if (ball) {
		const q = P.p(ball);
		const g = P.p([ball[0], 0.02, ball[2]]);
		if (q && g) {
			const r = Math.max(topView ? 7 : 2, 0.12 * P.ppm(q[2]));
			items.push({
				z: q[2] - 0.5,
				layer: 50,
				el: (
					<g key="ball">
						<ellipse cx={g[0]} cy={g[1]} rx={r * 1.2} ry={r * 0.5} fill="#000" opacity={0.3} />
						<circle cx={q[0]} cy={q[1]} r={r} fill="#fff" stroke="#1a110e" strokeWidth={Math.max(1, r * 0.18)} />
						<circle cx={q[0]} cy={q[1]} r={r * 0.35} fill="#1a110e" />
					</g>
				),
			});
		}
	}

	/* volumetric-looking clouds in the world: the drone flies past / through them */
	if (!S.night)
		for (let i = 0; i < 26; i++) {
			const a = random(`cw${stadium}${i}`) * Math.PI * 2;
			const d = 120 + random(`cwd${i}`) * 380;
			const c: V = [Math.cos(a) * d, 95 + random(`cwh${i}`) * 140, Math.sin(a) * d];
			const q = P.p(c);
			if (!q || q[2] < 8) continue;
			const r = (30 + random(`cwr${i}`) * 40) * P.ppm(q[2]);
			if (q[0] < -r || q[0] > W + r || q[1] < -r || q[1] > H + r) continue;
			const near = Math.min(1, Math.max(0, (q[2] - 8) / 60));
			items.push({
				z: q[2],
				layer: 40,
				el: (
					<g key={`cl${i}`} opacity={0.8 * near}>
						<ellipse cx={q[0]} cy={q[1]} rx={r * 1.6} ry={r * 0.55} fill="url(#w3cloud)" />
						<ellipse cx={q[0] - r * 0.5} cy={q[1] - r * 0.2} rx={r * 0.9} ry={r * 0.45} fill="url(#w3cloud)" />
					</g>
				),
			});
		}

	// flat ground layers first in fixed order, then everything else back-to-front
	const flat = items.filter((x) => x.layer < 4).sort((a, b) => a.layer - b.layer || b.z - a.z);
	const solid = items.filter((x) => x.layer >= 4 && x.layer < 99).sort((a, b) => b.z - a.z);
	const playerZs = items.filter((x) => x.layer === 50).map((x) => x.z);
	const lowCam = cam.pos[1] < 14 && playerZs.length > 0;
	const farZ = lowCam ? Math.min(...playerZs) + 22 : Infinity;
	const farItems = solid.filter((x) => x.z > farZ && x.layer !== 50);
	const nearItems = solid.filter((x) => !(x.z > farZ && x.layer !== 50));
	const glows = items.filter((x) => x.layer === 99);
	const stars = S.night
		? Array.from({length: 90}, (_, i) => <circle key={i} cx={random(`s${i}`) * W} cy={random(`sy${i}`) * H * 0.5} r={0.8 + random(`sr${i}`) * 1.6} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)
		: null;
	return (
		<svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{display: 'block'}}>
			<defs>
				<linearGradient id="w3sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={S.top} />
					<stop offset="0.55" stopColor={S.mid} />
					<stop offset="1" stopColor={S.hor} />
				</linearGradient>
				<linearGradient id="w3beam" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#fff8dc" stopOpacity="0.16" />
					<stop offset="1" stopColor="#fff8dc" stopOpacity="0.02" />
				</linearGradient>
				<radialGradient id="w3dome">
					<stop offset="0" stopColor="#ffe9b0" stopOpacity="0.45" />
					<stop offset="1" stopColor="#ffe9b0" stopOpacity="0" />
				</radialGradient>
				<radialGradient id="w3sun">
					<stop offset="0" stopColor="#fffbe8" stopOpacity="1" />
					<stop offset="0.12" stopColor="#fff3c4" stopOpacity="0.9" />
					<stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
				</radialGradient>
				<linearGradient id="w3haze" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={S.fog} stopOpacity="0" />
					<stop offset="1" stopColor={S.fog} stopOpacity="0.55" />
				</linearGradient>
				<filter id="crowdSoft" x="-10%" y="-10%" width="120%" height="120%">
					<feGaussianBlur stdDeviation="0.9" />
				</filter>
				<filter id="farSoft" x="-5%" y="-5%" width="110%" height="110%">
					<feGaussianBlur stdDeviation="1.8" />
					<feColorMatrix type="saturate" values={S.night ? '0.95' : '0.8'} />
					<feComponentTransfer>
						<feFuncR type="linear" slope={S.night ? 1.05 : 0.9} intercept={S.night ? 0.03 : 0.05} />
						<feFuncG type="linear" slope={S.night ? 0.98 : 0.9} intercept={S.night ? 0.02 : 0.06} />
						<feFuncB type="linear" slope={S.night ? 0.92 : 0.9} intercept={S.night ? 0.02 : 0.07} />
					</feComponentTransfer>
				</filter>
				<radialGradient id="w3cloud">
					<stop offset="0" stopColor={time === 'dusk' ? '#ffd8c2' : '#ffffff'} stopOpacity="0.95" />
					<stop offset="0.6" stopColor={time === 'dusk' ? '#f2b8a0' : '#f2f7fb'} stopOpacity="0.6" />
					<stop offset="1" stopColor="#ffffff" stopOpacity="0" />
				</radialGradient>
				<radialGradient id="w3glow">
					<stop offset="0" stopColor="#fffbe6" stopOpacity="0.9" />
					<stop offset="0.3" stopColor="#fff3c4" stopOpacity="0.35" />
					<stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
				</radialGradient>
			</defs>
			<rect width={W} height={H} fill="url(#w3sky)" />
			{stars}
			{!S.night &&
				Array.from({length: 7}, (_, i) => {
					// clouds belong to the sky dome: they slide with camera yaw/pitch
					const yawDeg = (Math.atan2(P.f[0], P.f[2]) * 180) / Math.PI;
					const span = W * 3.2;
					const x = ((((random(`cl${i}`) * span - yawDeg * (W / 55) + t * 6 * (1 + i * 0.2)) % span) + span) % span) - W * 1.1;
					const y = H * (0.05 + random(`cly${i}`) * 0.18) + P.f[1] * H * 0.9;
					const w = W * (0.18 + random(`clw${i}`) * 0.2);
					return (
						<g key={`c${i}`} opacity={time === 'dusk' ? 0.55 : 0.85}>
							<ellipse cx={x} cy={y} rx={w} ry={w * 0.16} fill={time === 'dusk' ? '#f7c3a0' : '#ffffff'} />
							<ellipse cx={x - w * 0.3} cy={y - w * 0.08} rx={w * 0.45} ry={w * 0.16} fill={time === 'dusk' ? '#f7c3a0' : '#ffffff'} />
							<ellipse cx={x + w * 0.25} cy={y + w * 0.05} rx={w * 0.6} ry={w * 0.1} fill={time === 'dusk' ? '#d98a7a' : '#e4eef6'} />
						</g>
					);
				})}
			{(() => {
				const sp = P.p([cam.pos[0] + S.sun[0] * 3000, cam.pos[1] + S.sun[1] * 3000, cam.pos[2] + S.sun[2] * 3000]);
				const hz0 = P.p([cam.pos[0] + P.f[0] * 2000, 0, cam.pos[2] + P.f[2] * 2000]);
				return !S.night && sp && (!hz0 || sp[1] < hz0[1] - 40) ? <circle cx={sp[0]} cy={sp[1]} r={W * 0.22} fill="url(#w3sun)" opacity={time === 'dusk' ? 0.8 : 0.4} /> : null;
			})()}
			{(() => {
				const hz = P.p([cam.pos[0] + P.f[0] * 2000, 0, cam.pos[2] + P.f[2] * 2000]);
				return hz ? <rect x={0} y={hz[1] - H * 0.12} width={W} height={H * 0.14} fill="url(#w3haze)" /> : null;
			})()}
			{flat.map((x) => x.el)}
			{farItems.length > 0 && <g filter="url(#farSoft)">{farItems.map((x) => x.el)}</g>}
			{nearItems.map((x) => x.el)}
			{S.night &&
				(() => {
					const c = P.p([0, 45, 0]);
					return c ? <ellipse cx={c[0]} cy={c[1]} rx={P.ppm(c[2]) * 140} ry={P.ppm(c[2]) * 80} fill="url(#w3dome)" style={{mixBlendMode: 'screen'}} /> : null;
				})()}
			<g style={{mixBlendMode: 'screen'}}>{glows.map((x) => x.el)}</g>
			{!S.night &&
				(() => {
					// a small flock crossing the frame
					const n = 7;
					const ph = (t * 0.09 + random(`fl${stadium}`)) % 1.4;
					return Array.from({length: n}, (_, i) => {
						const x = (ph - 0.2) * W * 1.1 + (i % 3) * 28 - i * 14;
						const y = H * 0.18 + i * 13 + Math.sin(t * 3 + i) * 6;
						const w = 11 + (i % 3) * 3;
						const flap = Math.sin(t * 14 + i) * 4;
						return <path key={`b${i}`} d={`M ${x - w},${y - flap} Q ${x - w / 2},${y - 5} ${x},${y} Q ${x + w / 2},${y - 5} ${x + w},${y - flap}`} fill="none" stroke="#2a2f3a" strokeWidth={2.2} strokeLinecap="round" opacity={0.75} />;
					});
				})()}
			{(() => {
				// lens flare when the sun is in frame
				if (S.night) return null;
				const sp = P.p([cam.pos[0] + S.sun[0] * 3000, cam.pos[1] + S.sun[1] * 3000, cam.pos[2] + S.sun[2] * 3000]);
				if (!sp || sp[0] < -100 || sp[0] > W + 100 || sp[1] < -100 || sp[1] > H + 100) return null;
				const cx = W / 2;
				const cy = H / 2;
				return [0.35, 0.6, 0.85, 1.25].map((k, i) => (
					<circle key={`fl${i}`} cx={sp[0] + (cx - sp[0]) * k * 2} cy={sp[1] + (cy - sp[1]) * k * 2} r={[60, 26, 90, 40][i]} fill={['#fff3c4', '#cfe8ff', '#ffd9a0', '#ffffff'][i]} opacity={0.12} style={{mixBlendMode: 'screen'}} />
				));
			})()}
		</svg>
	);
};
