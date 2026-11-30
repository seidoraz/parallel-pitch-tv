import React from 'react';
import {AbsoluteFill} from 'remotion';
import {resolveChar} from '../rig/adapter';
import {getExpr} from '../rig/expressions';
import {Head} from '../rig/head/Head';
import {DEFAULT_LIGHT} from '../rig/ink';

/** Heads at awkward angles (looking down/up, from behind) — catches hair/skull holes. */
export const HeadTilt: React.FC<{keys: string[]}> = ({keys}) => {
	const poses = [
		{yaw: 0, pitch: -30, roll: 0},
		{yaw: 25, pitch: -40, roll: 5},
		{yaw: 160, pitch: -25, roll: 0},
		{yaw: 60, pitch: 25, roll: 0},
	];
	return (
		<AbsoluteFill style={{background: '#3f5f86'}}>
			<svg viewBox="0 0 1440 1080" width="100%" height="100%">
				{keys.map((k, j) =>
					poses.map((p, i) => (
						<g key={`${k}${i}`} transform={`translate(${180 + i * 360},${170 + j * 270}) scale(0.85)`}>
							<Head ch={resolveChar(k)} pose={p} e={getExpr('neutral')} look={[0, 0]} talk={0} blink={0} t={0} light={DEFAULT_LIGHT} />
						</g>
					)),
				)}
			</svg>
		</AbsoluteFill>
	);
};
