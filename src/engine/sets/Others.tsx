import React from 'react';
import {random} from 'remotion';
import {Layer} from '../camera';
import {STYLE} from '../style';
import {shade} from '../util';
import {circlesPath, type SetDef, type SetProps} from './common';
import {SKY, type TimeOfDay} from './Stadium';

/* ---------------- BOKEH: blurred stadium lights behind close-ups ---------------- */

const BokehBack: React.FC<SetProps> = ({W, H, t, opts}) => {
	const P = SKY[((opts.time as TimeOfDay) ?? 'night')];
	const tint = (opts.tint as string) ?? P.haze;
	const colors = (opts.crowd as string[]) ?? [tint, '#ffffff', '#ffd27a'];
	const M = W;
	const dots = Array.from({length: 46}, (_, i) => ({
		x: -M * 0.5 + random(`bk${i}`) * (W + M) + Math.sin(t * 0.5 + i) * 10,
		y: H * 0.1 + random(`bky${i}`) * H * 0.62,
		r: 18 + random(`bkr${i}`) * 70,
		c: colors[i % colors.length],
		o: 0.18 + random(`bko${i}`) * 0.45,
	}));
	return (
		<Layer depth={0.15}>
			<defs>
				<linearGradient id="bkbg" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={P.sky[0]} />
					<stop offset="0.55" stopColor={shade(P.stand, 0.15)} />
					<stop offset="0.75" stopColor={shade(P.pitch, -0.35)} />
					<stop offset="1" stopColor={shade(P.pitch, -0.2)} />
				</linearGradient>
				<filter id="bkblur" x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation="9" />
				</filter>
			</defs>
			<rect x={-M} y={-H} width={W + 2 * M} height={H * 3} fill="url(#bkbg)" />
			<g filter="url(#bkblur)">
				{dots.map((d, i) => (
					<g key={i} opacity={d.o}>
						<circle cx={d.x} cy={d.y} r={d.r} fill={d.c} />
						<circle cx={d.x} cy={d.y} r={d.r} fill="none" stroke="#fff" strokeWidth={4} opacity={0.5} />
					</g>
				))}
			</g>
		</Layer>
	);
};

/* ---------------- TUNNEL: players' tunnel, bright exit behind ---------------- */

const TunnelBack: React.FC<SetProps> = ({W, H, t}) => {
	const vx = W / 2;
	const vy = H * 0.5;
	const ew = W * 0.3;
	const eh = H * 0.24;
	const M = W;
	const ex0 = vx - ew / 2;
	const ex1 = vx + ew / 2;
	const ey0 = vy - eh / 2;
	const ey1 = vy + eh / 2;
	return (
		<>
			<defs>
				<radialGradient id="tnglow">
					<stop offset="0" stopColor="#ffffff" stopOpacity="1" />
					<stop offset="0.35" stopColor="#dff0ff" stopOpacity="0.6" />
					<stop offset="1" stopColor="#9fc4ff" stopOpacity="0" />
				</radialGradient>
				<linearGradient id="tnwallL" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#141821" />
					<stop offset="1" stopColor="#4a5568" />
				</linearGradient>
				<linearGradient id="tnwallR" x1="1" y1="0" x2="0" y2="0">
					<stop offset="0" stopColor="#141821" />
					<stop offset="1" stopColor="#4a5568" />
				</linearGradient>
			</defs>
			<Layer depth={0.35}>
				<rect x={-M} y={-H} width={W + 2 * M} height={H * 3} fill="#0d1018" />
				<rect x={ex0} y={ey0} width={ew} height={eh} fill="#f2f8ff" />
				<rect x={ex0} y={ey0 + eh * 0.62} width={ew} height={eh * 0.38} fill="#7ed37a" />
				<circle cx={vx} cy={vy} r={W * 0.6} fill="url(#tnglow)" opacity={0.85 + 0.05 * Math.sin(t * 3)} />
			</Layer>
			<Layer depth={0.75}>
				{/* walls / ceiling / floor converge to exit */}
				<path d={`M ${-M},${-H} L ${ex0},${ey0} L ${ex0},${ey1} L ${-M},${H * 2} Z`} fill="url(#tnwallL)" />
				<path d={`M ${W + M},${-H} L ${ex1},${ey0} L ${ex1},${ey1} L ${W + M},${H * 2} Z`} fill="url(#tnwallR)" />
				<path d={`M ${-M},${-H} L ${W + M},${-H} L ${ex1},${ey0} L ${ex0},${ey0} Z`} fill="#1b202b" />
				<path d={`M ${-M},${H * 2} L ${W + M},${H * 2} L ${ex1},${ey1} L ${ex0},${ey1} Z`} fill="#22262f" />
				{/* ceiling lights */}
				{Array.from({length: 7}, (_, i) => {
					const k = Math.pow(0.68, i);
					const y = ey0 - (ey0 + H) * k + 0 * i;
					const w = ew * 0.25 + (W * 1.4) * k * 0.25;
					return <rect key={i} x={vx - w / 2} y={y} width={w} height={8 + 26 * k} fill="#f6fbff" opacity={0.85} rx={4} />;
				})}
				{/* floor reflection */}
				<path d={`M ${ex0},${ey1} L ${ex1},${ey1} L ${vx + W * 0.5},${H * 1.2} L ${vx - W * 0.5},${H * 1.2} Z`} fill="#ffffff" opacity={0.08} />
				{/* wall stripe in club colour */}
				<path d={`M ${-M},${H * 0.62} L ${ex0},${vy + eh * 0.08} L ${ex0},${vy + eh * 0.14} L ${-M},${H * 0.7} Z`} fill={STYLE.accent} opacity={0.6} />
				<path d={`M ${W + M},${H * 0.62} L ${ex1},${vy + eh * 0.08} L ${ex1},${vy + eh * 0.14} L ${W + M},${H * 0.7} Z`} fill={STYLE.accent} opacity={0.6} />
			</Layer>
		</>
	);
};

/* ---------------- LOCKER ROOM ---------------- */

const LockerBack: React.FC<SetProps> = ({W, H, opts}) => {
	const wall = (opts.color as string) ?? '#1d3c78';
	const shirt = (opts.shirt as string) ?? '#c60b1e';
	const shirt2 = (opts.shirt2 as string) ?? '#ffc400';
	const M = W * 0.8;
	const u = H / 1920;
	const lockerTop = H * 0.28;
	const lockerBot = H * 0.74;
	const lw = 190 * u;
	const n = Math.ceil((W + 2 * M) / lw);
	const nums = [1, 4, 5, 6, 7, 8, 9, 10, 11, 14, 17, 19, 21, 22, 23];
	return (
		<>
			<Layer depth={0.55}>
				<rect x={-M} y={-H} width={W + 2 * M} height={H * 3} fill={shade(wall, -0.45)} />
				<rect x={-M} y={lockerTop - 60 * u} width={W + 2 * M} height={40 * u} fill={shade(wall, -0.2)} />
				{Array.from({length: n}, (_, i) => {
					const x = -M + i * lw;
					const num = nums[i % nums.length];
					return (
						<g key={i}>
							<rect x={x + 6} y={lockerTop} width={lw - 12} height={lockerBot - lockerTop} fill={wall} stroke={STYLE.outline} strokeWidth={5} />
							<rect x={x + 6} y={lockerTop} width={lw - 12} height={28 * u} fill={shade(wall, 0.25)} />
							<text x={x + lw / 2} y={lockerTop + 22 * u} textAnchor="middle" fontFamily={STYLE.titleFont} fontSize={22 * u} fill="#fff" opacity={0.8}>
								{num}
							</text>
							{/* hanging shirt */}
							<g transform={`translate(${x + lw / 2},${lockerTop + 70 * u}) scale(${u})`}>
								<path
									d="M -60,10 L -30,-10 Q 0,6 30,-10 L 60,10 L 50,44 L 38,40 L 40,150 L -40,150 L -38,40 L -50,44 Z"
									fill={shirt}
									stroke={STYLE.outline}
									strokeWidth={5}
									strokeLinejoin="round"
								/>
								<text x={0} y={100} textAnchor="middle" fontFamily={STYLE.titleFont} fontSize={56} fill={shirt2} stroke={STYLE.outline} strokeWidth={3} paintOrder="stroke">
									{num}
								</text>
							</g>
						</g>
					);
				})}
				{/* warm ceiling light pools */}
				<defs>
					<radialGradient id="lkpool">
						<stop offset="0" stopColor="#ffe2b0" stopOpacity="0.22" />
						<stop offset="0.55" stopColor="#ffe2b0" stopOpacity="0.08" />
						<stop offset="1" stopColor="#ffe2b0" stopOpacity="0" />
					</radialGradient>
				</defs>
				{Array.from({length: 5}, (_, i) => (
					<ellipse key={i} cx={-M + (i + 0.5) * ((W + 2 * M) / 5)} cy={lockerTop + 120 * u} rx={300 * u} ry={420 * u} fill="url(#lkpool)" />
				))}
			</Layer>
			<Layer depth={0.8}>
				{/* bench */}
				<rect x={-M} y={lockerBot - 10 * u} width={W + 2 * M} height={40 * u} fill="#8a5a33" stroke={STYLE.outline} strokeWidth={5} />
				<rect x={-M} y={lockerBot + 30 * u} width={W + 2 * M} height={60 * u} fill="#2b1d13" opacity={0.6} />
			</Layer>
			<Layer depth={1}>
				<rect x={-M * 2} y={lockerBot + 90 * u} width={W + 4 * M} height={H} fill="#5d6470" />
				{Array.from({length: 40}, (_, i) => (
					<line key={i} x1={-M * 2 + i * 120} y1={lockerBot + 90 * u} x2={-M * 2 + i * 120 - 300 + (i * 120 - M) * 0.4} y2={H * 1.3} stroke="#4a505b" strokeWidth={4} />
				))}
			</Layer>
		</>
	);
};

/* ---------------- PRESS CONFERENCE ---------------- */

const PressBack: React.FC<SetProps> = ({W, H, opts}) => {
	const wall = (opts.color as string) ?? '#0f2350';
	const logo = (opts.logo as string) ?? 'PPTV';
	const M = W * 0.8;
	const u = H / 1920;
	const cells: React.ReactNode[] = [];
	for (let r = 0; r < 14; r++)
		for (let c = 0; c < 12; c++) {
			const x = -M + c * 230 * u + (r % 2) * 115 * u;
			const y = 120 * u + r * 130 * u;
			cells.push(
				<text key={`${r}-${c}`} x={x} y={y} fontFamily={STYLE.titleFont} fontSize={44 * u} fill="#fff" opacity={(r + c) % 2 ? 0.16 : 0.28}>
					{(r + c) % 2 ? 'WHAT IF?' : logo}
				</text>,
			);
		}
	return (
		<Layer depth={0.5}>
			<rect x={-M} y={-H} width={W + 2 * M} height={H * 3} fill={wall} />
			{cells}
			<ellipse cx={W / 2} cy={H * 0.45} rx={W * 0.7} ry={H * 0.4} fill="#ffffff" opacity={0.06} />
		</Layer>
	);
};

const PressFront: React.FC<SetProps> = ({W, H, opts}) => {
	const u = H / 1920;
	const top = H * 0.86;
	const M = W;
	const mics = (opts.mics as number) ?? 4;
	return (
		<Layer depth={1}>
			{Array.from({length: mics}, (_, i) => {
				const x = W / 2 + (i - (mics - 1) / 2) * 70 * u;
				const colors = ['#e63946', '#1d3557', '#f1faee', '#ffb703', '#2a9d8f'];
				return (
					<g key={i}>
						<line x1={x} y1={top} x2={x + (i - 1.5) * 18 * u} y2={top - 130 * u} stroke="#222" strokeWidth={7 * u} />
						<rect x={x + (i - 1.5) * 18 * u - 16 * u} y={top - 170 * u} width={32 * u} height={48 * u} rx={14 * u} fill="#333" stroke={STYLE.outline} strokeWidth={4} />
						<rect x={x + (i - 1.5) * 18 * u - 20 * u} y={top - 128 * u} width={40 * u} height={26 * u} fill={colors[i % colors.length]} stroke={STYLE.outline} strokeWidth={3} />
					</g>
				);
			})}
			<rect x={-M} y={top} width={W + 2 * M} height={H} fill="#1a1f2e" stroke={STYLE.outline} strokeWidth={6} />
			<rect x={-M} y={top} width={W + 2 * M} height={18 * u} fill="#ffffff" opacity={0.15} />
		</Layer>
	);
};

/* ---------------- STUDIO / VOID with spotlight ---------------- */

const StudioBack: React.FC<SetProps> = ({W, H, t, opts}) => {
	const c = (opts.color as string) ?? '#3b1f6e';
	const M = W;
	const fl = H * 0.86;
	const dust = Array.from({length: 40}, (_, i) => ({
		x: W * 0.2 + random(`d${i}`) * W * 0.6,
		y: ((random(`dy${i}`) * H - t * 20 * (0.5 + random(`ds${i}`))) % H + H) % H,
		r: 1.5 + random(`dr${i}`) * 3,
	}));
	return (
		<Layer depth={0.3}>
			<defs>
				<radialGradient id="stdbg" cx="0.5" cy="0.45" r="0.7">
					<stop offset="0" stopColor={shade(c, 0.25)} />
					<stop offset="0.6" stopColor={shade(c, -0.45)} />
					<stop offset="1" stopColor={shade(c, -0.8)} />
				</radialGradient>
				<linearGradient id="stdcone" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#fff" stopOpacity="0.35" />
					<stop offset="1" stopColor="#fff" stopOpacity="0.04" />
				</linearGradient>
			</defs>
			<rect x={-M} y={-H} width={W + 2 * M} height={H * 3} fill="url(#stdbg)" />
			<path d={`M ${W / 2 - 60},-50 L ${W / 2 + 60},-50 L ${W / 2 + W * 0.42},${fl} L ${W / 2 - W * 0.42},${fl} Z`} fill="url(#stdcone)" />
			<ellipse cx={W / 2} cy={fl} rx={W * 0.45} ry={70} fill="#fff" opacity={0.18} />
			<path d={circlesPath(dust)} fill="#fff" opacity={0.35} />
		</Layer>
	);
};

export const Bokeh: SetDef = {
	Back: BokehBack,
	light: (o) => SKY[((o.time as TimeOfDay) ?? 'night')].light,
	floor: (H) => H * 0.86,
};

export const Tunnel: SetDef = {
	Back: TunnelBack,
	light: () => ({keyDir: -1, rim: '#ffffff', rimAlpha: 0.95, ambient: '#0a1030', ambientAlpha: 0.18, shadowAlpha: 0.34}),
	floor: (H) => H * 0.86,
};

export const Locker: SetDef = {
	Back: LockerBack,
	light: () => ({keyDir: -1, rim: '#ffe2b0', rimAlpha: 0.6, ambient: '#3a2a10', ambientAlpha: 0.06, shadowAlpha: 0.22}),
	floor: (H) => H * 0.88,
};

export const Press: SetDef = {
	Back: PressBack,
	Front: PressFront,
	light: () => ({keyDir: 1, rim: '#d7e6ff', rimAlpha: 0.5, ambient: '#0f2350', ambientAlpha: 0.05, shadowAlpha: 0.2}),
	floor: (H) => H * 0.97,
};

export const Studio: SetDef = {
	Back: StudioBack,
	light: (o) => ({keyDir: -1, rim: (o.rim as string) ?? '#c9a8ff', rimAlpha: 0.9, ambient: '#1a0a3a', ambientAlpha: 0.12, shadowAlpha: 0.3}),
	floor: (H) => H * 0.86,
};
