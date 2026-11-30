import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import '../engine/fonts';
import {resolveChar} from '../rig/adapter';
import {TOP12} from '../rig/cast';
import {getExpr} from '../rig/expressions';
import {Head} from '../rig/head/Head';
import {DEFAULT_LIGHT} from '../rig/ink';
import {GROUPS} from '../rig/roster';

export type SheetProps = {yaw: number; expr: string; names: boolean; keys?: string[]; group?: string};

export const ModelSheet: React.FC<SheetProps> = ({yaw, expr, names, keys, group}) => {
	const f = useCurrentFrame();
	const list = keys ?? (group ? GROUPS[group] : TOP12);
	const n = list.length;
	const cols = Math.max(4, Math.ceil(Math.sqrt(n * 1.4)));
	const rows = Math.ceil(n / cols);
	const cw = 1440 / cols;
	const rh = 1080 / rows;
	const sc = Math.min(cw / 300, rh / 330) * 1.05;
	return (
		<AbsoluteFill style={{background: '#3f5f86'}}>
			<svg viewBox="0 0 1440 1080" width="100%" height="100%">
				{list.map((k, i) => {
					const x = cw * (i % cols) + cw / 2;
					const y = rh * Math.floor(i / cols) + rh * 0.45;
					const ch = resolveChar(k);
					return (
						<g key={k}>
							<g transform={`translate(${x},${y}) scale(${sc})`}>
								<Head ch={ch} pose={{yaw, pitch: 0, roll: 0}} e={getExpr(expr)} look={[yaw / 120, 0]} talk={0} blink={0} t={f / 30} light={DEFAULT_LIGHT} />
							</g>
							{names && (
								<text x={x} y={y + 150 * sc} textAnchor="middle" fontFamily="Lilita One" fontSize={Math.max(16, 30 * sc)} fill="#fff">
									{k.includes('@') ? `${ch.name} ${k.split('@')[1]}` : ch.name}
								</text>
							)}
						</g>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};
