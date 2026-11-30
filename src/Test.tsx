import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import './engine/fonts';
import {Character} from './engine/character/Character';
import {EXPRESSIONS, getPose} from './engine/character/library';

const look = {name: 'Test', skin: '#e9b48f', hair: 'short' as const, hairColor: '#4a2d1c', beard: 'full' as const, jaw: 0.4, height: 0.94};
const kit = {shirt: '#c60b1e', shorts: '#1f2a6b', socks: '#1f2a6b', trim: '#ffc400', number: 10, numberColor: '#ffc400'};

export const Test: React.FC = () => {
	const f = useCurrentFrame();
	const names = ['neutral', 'joy', 'angry', 'shock', 'sad', 'smug'] as const;
	return (
		<AbsoluteFill style={{background: '#3a6ea5'}}>
			<svg viewBox="0 0 1080 1920" width="100%" height="100%">
				{names.map((n, i) => (
					<g key={n} transform={`translate(${180 + (i % 3) * 360},${(i < 3 ? 880 : 1820)}) scale(1.25)`}>
						<Character
							look={look}
							kit={kit}
							pose={getPose(['idle', 'armsUp', 'hips', 'handsOnHead', 'slump', 'crossed'][i], f / 30)}
							head={{expr: EXPRESSIONS[n], turn: [0, 0.3, -0.3, 0, 0.2, 0.5][i], lookX: 0, lookY: 0, talk: 0, blink: 0, time: f / 30}}
						/>
					</g>
				))}
			</svg>
		</AbsoluteFill>
	);
};
