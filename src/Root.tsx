import React from 'react';
import {Composition, Folder} from 'remotion';
import {EpisodeView, episodeFrames} from './engine/Scene';
import {EPISODES} from './episodes';
import {Test} from './Test';
import {FaceTest} from './dev/FaceTest';
import {ModelSheet} from './dev/ModelSheet';
import {BodyTest} from './dev/BodyTest';
import {ArenaTest} from './dev/ArenaTest';
import {HeadTilt} from './dev/HeadTilt';

export const Root: React.FC = () => (
	<>
		<Folder name="Episodes">
			{EPISODES.map((ep) => {
				const vertical = (ep.format ?? 'vertical') === 'vertical';
				return (
					<Composition
						key={ep.id}
						id={ep.id}
						component={EpisodeView}
						defaultProps={{ep}}
						durationInFrames={episodeFrames(ep)}
						fps={ep.fps ?? 30}
						width={vertical ? 1080 : 1920}
						height={vertical ? 1920 : 1080}
					/>
				);
			})}
		</Folder>
		<Folder name="Dev">
			<Composition
				id="BodyTest"
				component={BodyTest}
				defaultProps={{who: 'messi', kit: 'argentina', items: [{pose: 'idle', yaw: 0, expr: 'happy'}, {pose: 'idle', yaw: 35, expr: 'neutral'}, {pose: 'idle', yaw: 90, expr: 'neutral'}, {pose: 'armsUp', yaw: 0, expr: 'joy'}, {pose: 'crossed', yaw: -25, expr: 'smug'}, {pose: 'run', yaw: 0, expr: 'determined'}]}}
				durationInFrames={60}
				fps={30}
				width={1920}
				height={1080}
			/>
			<Composition id="HeadTilt" component={HeadTilt} defaultProps={{keys: ['ronaldo@2003', 'messi@2021', 'beckham', 'ronaldinho']}} durationInFrames={1} fps={30} width={1440} height={1080} />
			<Composition id="ArenaTest" component={ArenaTest} defaultProps={{stadium: 'oldtrafford', time: 'day' as const, move: {type: 'orbit' as const}, dur: 6, crowd: 0}} durationInFrames={180} fps={30} width={1080} height={1920} />
			<Composition id="ModelSheet" component={ModelSheet} defaultProps={{yaw: 20, expr: 'happy', names: true}} durationInFrames={30} fps={30} width={1440} height={1080} />
			<Composition id="FaceTest" component={FaceTest} durationInFrames={30} fps={30} width={1080} height={1080} />
			<Composition id="RigTest" component={Test} durationInFrames={60} fps={30} width={1080} height={1920} />
		</Folder>
	</>
);
