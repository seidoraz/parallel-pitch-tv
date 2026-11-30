import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {camAt, type CamMove} from '../world/camPaths';
import {World3D, type TimeOfDay3} from '../world/World3D';

export type ArenaTestProps = {stadium: string; time: TimeOfDay3; move: CamMove; dur: number; crowd: number};

export const ArenaTest: React.FC<ArenaTestProps> = ({stadium, time, move, dur, crowd}) => {
	const f = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const t = f / fps;
	return (
		<AbsoluteFill>
			<World3D stadium={stadium} time={time} crowd={crowd} cam={camAt(move, t, dur)} W={width} H={height} t={t} />
		</AbsoluteFill>
	);
};
