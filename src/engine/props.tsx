import React from 'react';
import {STYLE} from './style';
import {ease, sampleTrack, type EaseName} from './util';

export type PathKey = {t: number; x: number; y: number; ease?: EaseName; scale?: number; /** parabola height (px) of the flight that ends at this key */ arc?: number};

export type PropSpec =
	| {type: 'ball'; path: PathKey[]; size?: number; trail?: boolean; spin?: number}
	| {type: 'trophy' | 'ballondor' | 'boot' | 'contract' | 'phone' | 'medal'; x: number; y: number; scale?: number; t?: number; pop?: boolean; float?: boolean; glow?: boolean; color?: string; text?: string};

const O = {stroke: STYLE.outline, strokeWidth: STYLE.outlineWidth, strokeLinejoin: 'round' as const};

export const Ball: React.FC<{r?: number; rot?: number}> = ({r = 26, rot = 0}) => (
	<g>
		<circle r={r} fill="#ffffff" {...O} />
		<g transform={`rotate(${rot})`}>
			<polygon points={pent(0, 0, r * 0.36)} fill="#1d1412" />
			{[0, 72, 144, 216, 288].map((a) => {
				const x = Math.cos(((a - 90) * Math.PI) / 180) * r * 0.86;
				const y = Math.sin(((a - 90) * Math.PI) / 180) * r * 0.86;
				return <polygon key={a} points={pent(x, y, r * 0.26, a + 36)} fill="#1d1412" />;
			})}
		</g>
		<circle r={r} fill="none" {...O} />
		<ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.25} ry={r * 0.14} fill="#fff" opacity={0.9} transform="rotate(-30)" />
	</g>
);

function pent(cx: number, cy: number, r: number, rotDeg = 0) {
	return Array.from({length: 5}, (_, i) => {
		const a = ((i * 72 - 90 + rotDeg) * Math.PI) / 180;
		return `${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`;
	}).join(' ');
}

export const Trophy: React.FC<{color?: string}> = ({color = '#ffc531'}) => (
	<g>
		<path d="M -60,-170 Q -100,-170 -96,-130 Q -90,-96 -50,-90" fill="none" stroke={STYLE.outline} strokeWidth={20} />
		<path d="M -60,-170 Q -100,-170 -96,-130 Q -90,-96 -50,-90" fill="none" stroke={color} strokeWidth={10} />
		<path d="M 60,-170 Q 100,-170 96,-130 Q 90,-96 50,-90" fill="none" stroke={STYLE.outline} strokeWidth={20} />
		<path d="M 60,-170 Q 100,-170 96,-130 Q 90,-96 50,-90" fill="none" stroke={color} strokeWidth={10} />
		<path d="M -66,-180 L 66,-180 Q 64,-90 14,-66 L 14,-34 L 40,-20 L 40,0 L -40,0 L -40,-20 L -14,-34 L -14,-66 Q -64,-90 -66,-180 Z" fill={color} {...O} />
		<path d="M -40,-170 Q -38,-110 -10,-84" fill="none" stroke="#fff6c2" strokeWidth={9} strokeLinecap="round" opacity={0.85} />
		<rect x={-52} y={0} width={104} height={30} rx={4} fill="#3a2a1a" {...O} />
		<rect x={-30} y={7} width={60} height={14} fill={color} opacity={0.8} />
	</g>
);

export const GoldenBall: React.FC = () => (
	<g>
		<rect x={-34} y={-14} width={68} height={40} rx={6} fill="#2b2b2b" {...O} />
		<circle cx={0} cy={-62} r={52} fill="#ffcf3a" {...O} />
		<path d="M -52,-62 Q 0,-30 52,-62 M 0,-114 Q -26,-62 0,-10 M 0,-114 Q 26,-62 0,-10" fill="none" stroke="#c58a12" strokeWidth={4} />
		<ellipse cx={-20} cy={-84} rx={14} ry={8} fill="#fff6c2" transform="rotate(-30 -20 -84)" />
	</g>
);

const Contract: React.FC<{text?: string}> = ({text = 'CONTRACT'}) => (
	<g transform="rotate(-6)">
		<rect x={-60} y={-80} width={120} height={160} fill="#fbf6e9" {...O} />
		<text x={0} y={-50} textAnchor="middle" fontFamily={STYLE.titleFont} fontSize={18} fill="#1d1412">
			{text}
		</text>
		{[-24, -8, 8, 24, 40].map((y) => (
			<line key={y} x1={-42} x2={42} y1={y} y2={y} stroke="#9b9b9b" strokeWidth={4} />
		))}
		<path d="M -40,62 q 10,-14 20,0 t 20,0 t 20,-4" fill="none" stroke="#1f4fd1" strokeWidth={4} />
	</g>
);

const Phone: React.FC = () => (
	<g>
		<rect x={-30} y={-56} width={60} height={112} rx={10} fill="#1b1b1f" {...O} />
		<rect x={-22} y={-44} width={44} height={84} rx={4} fill="#5aa9ff" />
	</g>
);

const Medal: React.FC<{color?: string}> = ({color = '#ffcf3a'}) => (
	<g>
		<path d="M -20,-90 L -6,-30 L 6,-30 L 20,-90" fill="#e63946" {...O} strokeWidth={4} />
		<circle cx={0} cy={0} r={32} fill={color} {...O} />
		<circle cx={0} cy={0} r={20} fill="none" stroke="#fff6c2" strokeWidth={4} opacity={0.7} />
	</g>
);

export const PropShape: React.FC<{kind: string; color?: string; text?: string}> = ({kind, color, text}) => {
	switch (kind) {
		case 'trophy':
			return <Trophy color={color} />;
		case 'ballondor':
			return <GoldenBall />;
		case 'contract':
			return <Contract text={text} />;
		case 'phone':
			return <Phone />;
		case 'medal':
			return <Medal color={color} />;
		case 'ball':
			return <Ball />;
		default:
			return null;
	}
};

export const WorldProp: React.FC<{p: PropSpec; t: number}> = ({p, t}) => {
	if (p.type === 'ball') {
		const at = (tt: number) => {
			const q = sampleTrack(p.path, tt, ['x', 'y', 'scale'], {x: 0, y: 0, scale: 1});
			for (let i = 1; i < p.path.length; i++) {
				const a = p.path[i - 1];
				const b = p.path[i];
				if (b.arc && tt > a.t && tt < b.t) {
					const k = (tt - a.t) / (b.t - a.t);
					q.y -= b.arc * 4 * k * (1 - k);
				}
			}
			return q;
		};
		const s = at(t);
		const r = (p.size ?? 26) * s.scale;
		const trail = p.trail !== false;
		const pts = trail ? [0.03, 0.06, 0.09, 0.12].map((d) => at(Math.max(0, t - d))) : [];
		return (
			<g>
				{pts.map((q, i) => (
					<circle key={i} cx={q.x} cy={q.y} r={r * (1 - i * 0.18)} fill="#ffffff" opacity={0.25 - i * 0.05} />
				))}
				<g transform={`translate(${s.x},${s.y})`}>
					<Ball r={r} rot={t * (p.spin ?? 720)} />
				</g>
			</g>
		);
	}
	const t0 = p.t ?? 0;
	if (t < t0) return null;
	const k = p.pop ? ease('back', (t - t0) / 0.4) : 1;
	const fy = p.float ? Math.sin((t - t0) * 2.2) * 12 : 0;
	return (
		<g transform={`translate(${p.x},${p.y + fy}) scale(${(p.scale ?? 1) * k})`}>
			{p.glow && <circle cx={0} cy={-90} r={200} fill="#fff3b0" opacity={0.25 + 0.1 * Math.sin(t * 4)} />}
			<PropShape kind={p.type} color={p.color} text={p.text} />
		</g>
	);
};
