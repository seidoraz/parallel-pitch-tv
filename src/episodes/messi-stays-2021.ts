import {contractSigning, flyover, goalSequence, pressConference, question, rivalReaction, tactics, trophyLift} from '../engine/macros';
import type {Episode} from '../engine/types';

const BARCA = ['#a50044', '#004d98', '#edbb00', '#a50044'];

/** Plan: 1 Dec 17:00 — What if Messi never left Barça (2021) */
export const messiStays2021: Episode = {
	id: 'MessiStays2021',
	title: 'What if Messi never left Barça?',
	shots: [
		flyover({stadium: 'campnou', time: 'dusk', crowdColors: BARCA, title: 'WHAT IF...', say: 'What if Messi never left Barça?', style: 'spiral', place: 'BARCELONA · 2021'}),
		pressConference({who: 'laporta', expr: 'joy', color: '#3a0f24', say: 'August 2021. Laporta finds the money.'}),
		...contractSigning({who: 'messi@2021', kit: 'barca2021', witness: 'laporta', year: '2021', say: 'Messi signs. Half the salary.', say2: 'He never leaves home.'}),
		tactics({
			say: 'Messi and Pedri. Every weekend.',
			home: {kit: 'barca2021', formation: '433'},
			away: {kit: 'real2022', formation: '442'},
			players: [
				{who: 'messi@2021', kit: 'barca2021', number: 10, path: [{t: 0, at: [-20, 10]}, {t: 3.4, at: [18, -4]}]},
				{who: 'pedri', kit: 'barca2021', number: 8, path: [{t: 0, at: [-30, -12]}, {t: 3.4, at: [6, -16]}]},
			],
			ball: [
				{t: 0, at: [-29, 0.11, -11]},
				{t: 1.2, at: [-8, 0.11, 6]},
				{t: 3.4, at: [19, 0.11, -3]},
			],
		}),
		...goalSequence({
			scorer: 'messi@2021',
			kit: 'barca2021',
			number: 10,
			keeper: 'keeper',
			keeperKit: 'gkGreen',
			oppKit: 'real2022',
			stadium: 'campnou',
			time: 'night',
			crowdColors: BARCA,
			celebrate: 'pointSky',
			lines: ['One more Clásico.', 'Left foot.', '', 'Like old times.'],
		}),
		rivalReaction({who: 'neymar', kit: 'psg', expr: 'sad', say: 'PSG? Still waiting.'}),
		trophyLift({
			who: 'messi@2021',
			kit: 'barca2021',
			number: 10,
			mates: [{who: 'pedri', number: 8}, {who: 'xavi', number: 6}],
			score: {home: 'BAR', away: 'INT', hs: 2, as: 1, minute: 'FT', homeColor: '#a50044', awayColor: '#0068a8'},
			crowdColors: BARCA,
			board: 'ISTANBUL 2023  •  ',
			say: 'Istanbul 2023. One last Champions League.',
		}),
		question({who: 'messi@2021', kit: 'barca2021', number: 10, say: 'Would Barça be back on top? Comment below.'}),
	],
};
