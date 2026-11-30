import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {makeChar, HAIR2} from '../rig/base';
import {getExpr} from '../rig/expressions';
import {Head} from '../rig/head/Head';
import {DEFAULT_LIGHT} from '../rig/ink';

const test = makeChar('t', 'TEST', {hair: {color: HAIR2.brown}, beard: {style: 'short', thick: 7, moustache: 0.6}});

export const FaceTest: React.FC = () => {
	const f = useCurrentFrame();
	const yaws = [0, 25, 50, 80];
	const rows: {e: string; pitch: number}[] = [
		{e: 'neutral', pitch: 0},
		{e: 'joy', pitch: 5},
		{e: 'angry', pitch: -6},
	];
	return (
		<AbsoluteFill style={{background: '#41618c'}}>
			<svg viewBox="0 0 1080 1080" width="100%" height="100%">
				{rows.map((r, j) =>
					yaws.map((y, i) => (
						<g key={`${i}-${j}`} transform={`translate(${140 + i * 270},${200 + j * 340}) scale(1.05)`}>
							<Head ch={test} pose={{yaw: y, pitch: r.pitch, roll: 0}} e={getExpr(r.e)} look={[y / 90, 0]} talk={0} blink={0} t={f / 30} light={DEFAULT_LIGHT} />
						</g>
					)),
				)}
			</svg>
		</AbsoluteFill>
	);
};
