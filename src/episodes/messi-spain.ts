import type {Episode} from '../engine/types';

const SPAIN_CROWD = ['#c60b1e', '#ffc400', '#c60b1e', '#ffffff'];

export const messiSpain: Episode = {
	id: 'MessiSpain',
	title: 'What if Messi Played for Spain?',
	format: 'vertical',
	shots: [
		// 1 — hook
		{
			dur: 3.2,
			set: {type: 'studio', color: '#5a1220', rim: '#ffc400'},
			actors: [
				{
					who: 'messi',
					kit: 'spain',
					number: 10,
					x: 540,
					enter: {from: 'bottom', dur: 0.5},
					acts: [
						{t: 0, pose: 'idle', expr: 'neutral', look: [0, 0]},
						{t: 0.9, pose: 'shrug', expr: 'sly', turn: 0.2},
					],
				},
			],
			camera: [
				{t: 0, frame: 'full', on: 'messi'},
				{t: 3.2, frame: 'ms', on: 'messi', ease: 'inOut'},
			],
			ui: [{type: 'title', text: 'WHAT IF...', t: 0.2, dur: 2.8, y: 210}],
			say: 'What if Messi had played for Spain?',
			speaker: 'messi',
			fx: ['rays', 'warm'],
		},
		// 2 — the call
		{
			dur: 3.2,
			transition: 'whip',
			set: {type: 'press', color: '#7a0d1a', logo: 'RFEF?'},
			actors: [
				{
					who: 'messi',
					kit: 'tracksuit',
					x: 540,
					hold: 'contract',
					acts: [
						{t: 0, pose: 'presenting', expr: 'happy'},
						{t: 1.4, pose: 'fistPump', expr: 'joy'},
					],
				},
			],
			camera: [
				{t: 0, frame: 'ms', on: 'messi'},
				{t: 3.2, frame: 'mcu', on: 'messi'},
			],
			ui: [{type: 'stamp', text: '2004', t: 0.1, dur: 3}],
			fx: ['warm'],
			say: '2004. Spain calls. Messi says yes.',
		},
		// 3 — the midfield
		{
			dur: 3.4,
			transition: 'flash',
			set: {type: 'locker', color: '#7a0d1a', shirt: '#c60b1e', shirt2: '#ffc400'},
			actors: [
				{who: 'xavi', kit: 'spain', number: 8, x: 250, tag: true, turn: 0.35, acts: [{t: 0, pose: 'hips', expr: 'happy', look: [0.8, 0]}, {t: 1.8, pose: 'armsOut', expr: 'joy'}]},
				{who: 'messi', kit: 'spain', number: 10, x: 540, y: 1700, tag: true, acts: [{t: 0, pose: 'wave', expr: 'joy'}, {t: 1.8, pose: 'armsUp', expr: 'laugh'}]},
				{who: 'iniesta', kit: 'spain', number: 6, x: 830, tag: true, turn: -0.35, acts: [{t: 0, pose: 'crossed', expr: 'smug', look: [-0.8, 0]}, {t: 1.8, pose: 'fistPump', expr: 'joy'}]},
			],
			camera: [
				{t: 0, x: 540, y: 1150, zoom: 1.15},
				{t: 3.4, x: 540, y: 1180, zoom: 1.0},
			],
			say: 'Xavi. Iniesta. And now Messi.',
		},
		// 4 — tiki-taka run
		{
			dur: 2.6,
			transition: 'cut',
			set: {type: 'stadium', time: 'night', crowd: SPAIN_CROWD, hype: 0.8},
			actors: [
				{who: 'xavi', kit: 'spain', number: 8, x: 260, y: 1600, scale: 1.2, acts: [{t: 0, pose: 'run', expr: 'focused'}], moves: [{t: 2.6, x: 520, ease: 'linear'}]},
				{who: 'messi', kit: 'spain', number: 10, x: 540, y: 1720, scale: 1.4, acts: [{t: 0, pose: 'run', expr: 'determined'}], moves: [{t: 2.6, x: 820, ease: 'linear'}]},
				{who: 'iniesta', kit: 'spain', number: 6, x: 60, y: 1660, scale: 1.3, acts: [{t: 0, pose: 'run', expr: 'focused'}], moves: [{t: 2.6, x: 330, ease: 'linear'}]},
			],
			props: [
				{type: 'ball', path: [{t: 0, x: 300, y: 1560}, {t: 0.8, x: 640, y: 1440, ease: 'out'}, {t: 1.4, x: 420, y: 1500}, {t: 2.6, x: 900, y: 1680, ease: 'linear'}]},
			],
			camera: [
				{t: 0, x: 430, y: 1300, zoom: 1.6},
				{t: 2.6, x: 720, y: 1300, zoom: 1.6, ease: 'linear'},
			],
			shake: 0.12,
			say: 'Tiki-taka becomes unstoppable.',
		},
		// 5 — the strike
		{
			dur: 2.4,
			transition: 'cut',
			set: {type: 'stadium', time: 'night', crowd: SPAIN_CROWD, hype: 1, flashes: 3},
			actors: [{who: 'messi', kit: 'spain', number: 10, x: 470, scale: 1.7, acts: [{t: 0, pose: 'idle', expr: 'focused', look: [0.6, 0.2]}, {t: 0.55, pose: 'kick', expr: 'shout'}]}],
			props: [
				{
					type: 'ball',
					size: 30,
					path: [
						{t: 0, x: 640, y: 1640},
						{t: 0.6, x: 640, y: 1640},
						{t: 1.0, x: 1500, y: 900, ease: 'out', scale: 0.5},
					],
				},
			],
			camera: [
				{t: 0, frame: 'full', on: 'messi'},
				{t: 0.55, frame: 'ms', on: 'messi', ease: 'snap'},
				{t: 2.4, frame: 'mcu', on: 'messi'},
			],
			shake: [{t: 0.6, amt: 1.2}],
			fx: [{type: 'speedLines', t: 0.55, dur: 0.9}, {type: 'impact', t: 0.6}, {type: 'flash', t: 1.0, dur: 0.3}],
			say: 'GOAL!',
			sayAt: 1.0,
		},
		// 6 — Euro 2008
		{
			dur: 2.8,
			transition: 'zoom',
			set: {type: 'bokeh', time: 'night', crowd: ['#c60b1e', '#ffc400', '#ffffff']},
			actors: [{who: 'messi', kit: 'spain', number: 10, x: 540, acts: [{t: 0, pose: 'armsUp', expr: 'laugh', look: [0, -0.6]}, {t: 1.3, pose: 'celebrate', expr: 'joy'}]}],
			camera: [
				{t: 0, frame: 'full', on: 'messi', y: 1000},
				{t: 2.8, frame: 'full', on: 'messi', y: 1060, zoom: 1.55},
			],
			ui: [{type: 'title', text: 'EURO 2008', sub: 'CHAMPIONS', t: 0.2, y: 260}],
			fx: [{type: 'confetti', t: 0, colors: ['#c60b1e', '#ffc400', '#ffffff']}],
			say: 'Euro 2008. Champions.',
		},
		// 7 — meanwhile Ronaldo
		{
			dur: 2.6,
			transition: 'glitch',
			set: {type: 'bokeh', time: 'dusk'},
			actors: [{who: 'ronaldo', kit: 'portugal', number: 7, x: 540, acts: [{t: 0, pose: 'crossed', expr: 'angry', look: [-0.5, 0]}, {t: 1.3, expr: 'dread', look: [0, 0.3]}]}],
			camera: [
				{t: 0, frame: 'cu', on: 'ronaldo'},
				{t: 2.6, frame: 'ecu', on: 'ronaldo', ease: 'in'},
			],
			fx: ['drama'],
			say: 'Meanwhile, Ronaldo is not happy.',
		},
		// 8 — World Cup 2010
		{
			dur: 3.4,
			transition: 'flash',
			set: {type: 'stadium', time: 'night', crowd: SPAIN_CROWD, hype: 1, flashes: 4, board: 'WORLD CUP 2010  •  CAMPEONES  •  '},
			actors: [
				{who: 'xavi', kit: 'spain', number: 8, x: 230, y: 1620, scale: 1.3, acts: [{t: 0, pose: 'armsUp', expr: 'joy'}]},
				{who: 'iniesta', kit: 'spain', number: 6, x: 850, y: 1620, scale: 1.3, acts: [{t: 0, pose: 'jump', expr: 'laugh'}]},
				{who: 'messi', kit: 'spain', number: 10, x: 540, y: 1720, scale: 1.55, acts: [{t: 0, pose: 'lift', expr: 'laugh', look: [0, -1]}]},
			],
			props: [{type: 'trophy', x: 540, y: 1720 - 1010, scale: 0.75, glow: true, float: false}],
			camera: [
				{t: 0, x: 540, y: 1150, zoom: 1.05},
				{t: 3.4, x: 540, y: 1100, zoom: 1.25},
			],
			ui: [{type: 'score', home: 'ESP', away: 'NED', hs: 1, as: 0, minute: "116'", t: 0.2, homeColor: '#c60b1e', awayColor: '#ff7a00'}],
			fx: [{type: 'confetti', t: 0.2, colors: ['#c60b1e', '#ffc400', '#ffffff']}, 'rays'],
			say: '2010. Messi lifts the World Cup.',
		},
		// 9 — the numbers
		{
			dur: 3.2,
			transition: 'whip',
			set: {type: 'studio', color: '#5a1220', rim: '#ffc400'},
			actors: [{who: 'messi', kit: 'spain', number: 10, x: 540, scale: 1.8, acts: [{t: 0, pose: 'hips', expr: 'smug', look: [0, -0.4]}, {t: 1.6, pose: 'thumbsUp', expr: 'grin', look: [0, 0]}]}],
			camera: [{t: 0, x: 540, y: 1080, zoom: 1.12}, {t: 3.2, x: 540, y: 1100, zoom: 1.2}],
			ui: [
				{
					type: 'stat',
					title: 'ALT TIMELINE',
					rows: [
						['World Cups', 2],
						['Euros', 3],
						['Ballon d’Or', 9],
					],
					t: 0.15,
					y: 150,
				},
			],
			say: 'Two World Cups. Three Euros.',
		},
		// 10 — the question
		{
			dur: 3.8,
			transition: 'zoom',
			set: {type: 'bokeh', time: 'night', crowd: ['#c60b1e', '#ffc400', '#ffffff']},
			actors: [{who: 'messi', kit: 'spain', number: 10, x: 540, acts: [{t: 0, pose: 'pointViewer', expr: 'sly', look: [0, 0.1]}, {t: 2.3, pose: 'shrug', expr: 'happy'}]}],
			camera: [
				{t: 0, frame: 'ms', on: 'messi'},
				{t: 3.8, frame: 'cu', on: 'messi'},
			],
			say: 'Greatest team ever? Tell me below.',
			speaker: 'messi',
			fx: [{type: 'fadeOut', dur: 0.4}],
		},
	],
};
