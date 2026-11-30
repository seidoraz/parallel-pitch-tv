import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import '../engine/fonts';
import {KITS} from '../cast';
import {Body} from '../rig/body/Body';
import {resolveChar} from '../rig/adapter';
import {getExpr} from '../rig/expressions';
import {DEFAULT_LIGHT} from '../rig/ink';
import {getPose3} from '../rig/poses';

export type BodyTestProps = {who: string; kit: string; items: {pose: string; yaw: number; expr: string}[]};

export const BodyTest: React.FC<BodyTestProps> = ({who, kit, items}) => {
	const f = useCurrentFrame();
	const t = f / 30;
	return (
		<AbsoluteFill style={{background: '#3f5f86'}}>
			<svg viewBox="0 0 1920 1080" width="100%" height="100%">
				<rect y={900} width={1920} height={180} fill="#3c7a3a" />
				{items.map((it, i) => {
					const pose = getPose3(it.pose, t);
					const P = {...pose, yaw: pose.yaw + it.yaw};
					return (
						<g key={i} transform={`translate(${160 + i * (1600 / Math.max(1, items.length - 1))},${960}) scale(0.62)`}>
							<Body ch={resolveChar(who)} kit={{...KITS[kit], number: 10}} pose={P} e={getExpr(it.expr)} look={[0, 0]} talk={0} blink={0} t={t} light={DEFAULT_LIGHT} />
						</g>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};
