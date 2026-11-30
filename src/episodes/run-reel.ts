import type {Episode, Shot} from '../engine/types';

const run = (style: 'follow' | 'track' | 'frontal' | 'lowChase' | 'orbit' | 'high' | 'goalCam', stadium: string, time: 'day' | 'dusk' | 'night', say: string): Shot => ({
	dur: 2.6,
	set: {type: 'studio'},
	say,
	transition: 'whip',
	arena: {
		stadium,
		time,
		crowd: 0.9,
		crowdColors: ['#a50044', '#004d98', '#edbb00'],
		cam: {type: 'player', style, side: 1},
		players: [
			{who: 'messi@2009', kit: 'barca2009', number: 10, path: [{t: 0, at: [5, 6]}, {t: 2.6, at: [30, 1]}], pose: 'dribble', expr: 'determined'},
			{who: 'extra4', kit: 'real', path: [{t: 0, at: [16, 10]}, {t: 2.6, at: [30, 6]}]},
			{who: 'extra6', kit: 'real', path: [{t: 0, at: [26, -6]}, {t: 2.6, at: [33, -2]}]},
			{who: 'keeper', kit: 'gkYellow', path: [{t: 0, at: [50, 0]}, {t: 2.6, at: [49, 1]}], pose: 'gk'},
		],
		ball: [
			{t: 0, at: [6, 0.11, 6]},
			{t: 2.6, at: [31, 0.11, 1]},
		],
	},
});

/** Showreel of the 7 player cameras for runs. */
export const runReel: Episode = {
	id: 'RunReel',
	title: 'Player camera showreel',
	shots: [
		run('follow', 'campnou', 'night', 'FOLLOW behind'),
		run('track', 'campnou', 'night', 'TRACK from the side'),
		run('frontal', 'oldtrafford', 'day', 'FRONTAL, camera backs away'),
		run('lowChase', 'campnou', 'dusk', 'LOW CHASE at boot level'),
		run('orbit', 'bernabeu2022', 'night', 'ORBIT the dribbler'),
		run('high', 'anfield', 'day', 'HIGH tactical follow'),
		run('goalCam', 'signaliduna', 'night', 'GOAL CAM from behind the net'),
	],
};
