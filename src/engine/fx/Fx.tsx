import React from 'react';
import {random} from 'remotion';
import {clamp, ease} from '../util';

export type FxSpec =
	| 'vignette'
	| 'grain'
	| 'letterbox'
	| 'rays'
	| 'warm'
	| 'cool'
	| 'drama'
	| 'sepia'
	| 'novignette'
	| 'nograin'
	| {type: 'flash'; t: number; dur?: number; color?: string}
	| {type: 'impact'; t: number}
	| {type: 'confetti'; t: number; colors?: string[]; count?: number}
	| {type: 'speedLines'; t: number; dur?: number; color?: string}
	| {type: 'rays'; color?: string}
	| {type: 'fadeIn'; dur?: number; color?: string}
	| {type: 'fadeOut'; dur?: number; color?: string};

type P = {W: number; H: number; t: number; dur: number; frame: number};

const Vignette: React.FC<P & {strength?: number}> = ({W, H, strength = 0.55}) => (
	<>
		<defs>
			<radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
				<stop offset="0.55" stopColor="#000" stopOpacity="0" />
				<stop offset="1" stopColor="#000" stopOpacity={strength} />
			</radialGradient>
		</defs>
		<rect width={W} height={H} fill="url(#vig)" />
	</>
);

const Grain: React.FC<P> = ({W, H, frame}) => (
	<>
		<defs>
			<filter id={`grain${frame % 6}`} x="0" y="0" width="100%" height="100%">
				<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 6} stitchTiles="stitch" />
				<feColorMatrix type="saturate" values="0" />
				<feComponentTransfer>
					<feFuncA type="linear" slope="0.07" />
				</feComponentTransfer>
			</filter>
		</defs>
		<rect width={W} height={H} filter={`url(#grain${frame % 6})`} style={{mixBlendMode: 'overlay'}} />
	</>
);

const Grade: React.FC<P & {kind: 'warm' | 'cool' | 'drama' | 'sepia'}> = ({W, H, kind}) => {
	const c = {warm: '#ff9a3c', cool: '#3c7dff', drama: '#2a0f45', sepia: '#a5743a'}[kind];
	const o = {warm: 0.12, cool: 0.12, drama: 0.25, sepia: 0.3}[kind];
	return <rect width={W} height={H} fill={c} opacity={o} style={{mixBlendMode: kind === 'drama' ? 'multiply' : 'soft-light'}} />;
};

const Confetti: React.FC<P & {t0: number; colors: string[]; count: number}> = ({W, H, t, t0, colors, count}) => {
	const lt = t - t0;
	if (lt < 0) return null;
	return (
		<g>
			{Array.from({length: count}, (_, i) => {
				const r = (k: string) => random(`cf${i}${k}`);
				const x0 = r('x') * W;
				const vy = 260 + r('v') * 380;
				const y = -60 - r('y') * H * 0.5 + vy * lt;
				const x = x0 + Math.sin(lt * (2 + r('w') * 3) + i) * 40;
				const rot = lt * (200 + r('r') * 400) * (r('d') > 0.5 ? 1 : -1);
				const sx = Math.cos(lt * (5 + r('f') * 6) + i);
				if (y > H + 40) return null;
				return (
					<rect
						key={i}
						x={-9}
						y={-5}
						width={18}
						height={10}
						fill={colors[i % colors.length]}
						transform={`translate(${x},${y}) rotate(${rot}) scale(${sx},1)`}
					/>
				);
			})}
		</g>
	);
};

const SpeedLines: React.FC<P & {t0: number; d: number; color: string}> = ({W, H, t, t0, d, frame, color}) => {
	const lt = t - t0;
	if (lt < 0 || lt > d) return null;
	const a = clamp(Math.min(lt / 0.15, (d - lt) / 0.2));
	const cx = W / 2;
	const cy = H * 0.45;
	const R = Math.hypot(W, H);
	const n = 70;
	return (
		<g opacity={a}>
			{Array.from({length: n}, (_, i) => {
				const ang = (i / n) * Math.PI * 2 + random(`sl${i}${Math.floor(frame / 2)}`) * 0.08;
				const inner = R * (0.32 + random(`sli${i}${Math.floor(frame / 2)}`) * 0.18);
				const w = 0.006 + random(`slw${i}`) * 0.012;
				const p = (r: number, da: number) => `${cx + Math.cos(ang + da) * r},${cy + Math.sin(ang + da) * r}`;
				return <polygon key={i} points={`${p(inner, 0)} ${p(R, -w)} ${p(R, w)}`} fill={color} opacity={0.85} />;
			})}
		</g>
	);
};

const Rays: React.FC<P & {color: string}> = ({W, H, t, color}) => (
	<g style={{mixBlendMode: 'screen'}} opacity={0.5}>
		<defs>
			<linearGradient id="rayg" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor={color} stopOpacity="0.55" />
				<stop offset="1" stopColor={color} stopOpacity="0" />
			</linearGradient>
		</defs>
		{Array.from({length: 7}, (_, i) => {
			const x = W * (0.05 + i * 0.16) + Math.sin(t * 0.6 + i) * 30;
			const w = 40 + (i % 3) * 30;
			return <polygon key={i} points={`${x},-20 ${x + w},-20 ${x + w * 3 + 200},${H * 0.9} ${x + 200},${H * 0.9}`} fill="url(#rayg)" opacity={0.35 + 0.25 * Math.sin(t * 1.3 + i * 2)} />;
		})}
	</g>
);

export const ScreenFx: React.FC<P & {fx: FxSpec[]}> = (p) => {
	const {W, H, t, fx, dur} = p;
	const has = (k: string) => fx.some((f) => f === k);
	const out: React.ReactNode[] = [];
	fx.forEach((f, i) => {
		if (typeof f === 'string') {
			if (f === 'warm' || f === 'cool' || f === 'drama' || f === 'sepia') out.push(<Grade key={i} {...p} kind={f} />);
			if (f === 'rays') out.push(<Rays key={i} {...p} color="#ffffff" />);
			return;
		}
		switch (f.type) {
			case 'rays':
				out.push(<Rays key={i} {...p} color={f.color ?? '#fff'} />);
				break;
			case 'confetti':
				out.push(<Confetti key={i} {...p} t0={f.t} colors={f.colors ?? ['#ffd23f', '#ffffff', '#e63946', '#3a86ff']} count={f.count ?? 140} />);
				break;
			case 'speedLines':
				out.push(<SpeedLines key={i} {...p} t0={f.t} d={f.dur ?? 0.8} color={f.color ?? '#ffffff'} />);
				break;
			case 'flash': {
				const d = f.dur ?? 0.35;
				const k = t - f.t;
				if (k >= 0 && k < d) out.push(<rect key={i} width={W} height={H} fill={f.color ?? '#fff'} opacity={1 - ease('out', k / d)} />);
				break;
			}
			case 'impact': {
				const k = t - f.t;
				if (k >= 0 && k < 0.12)
					out.push(<rect key={i} width={W} height={H} fill="#fffaf0" opacity={0.55 * (1 - k / 0.12)} />);
				break;
			}
			case 'fadeIn': {
				const d = f.dur ?? 0.5;
				if (t < d) out.push(<rect key={i} width={W} height={H} fill={f.color ?? '#000'} opacity={1 - ease('out', t / d)} />);
				break;
			}
			case 'fadeOut': {
				const d = f.dur ?? 0.5;
				if (t > dur - d) out.push(<rect key={i} width={W} height={H} fill={f.color ?? '#000'} opacity={ease('in', (t - (dur - d)) / d)} />);
				break;
			}
		}
	});
	return (
		<g>
			{out}
			{!has('novignette') && <Vignette {...p} />}
			{has('letterbox') && (
				<>
					<rect width={W} height={H * 0.09} fill="#000" />
					<rect y={H * 0.91} width={W} height={H * 0.09} fill="#000" />
				</>
			)}
			{!has('nograin') && <Grain {...p} />}
		</g>
	);
};
