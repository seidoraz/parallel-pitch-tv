import {contractSigning, flyover, goalSequence, question, rivalReaction, statReveal, trophyLift} from '../engine/macros';
import type {Episode} from '../engine/types';

const BARCA = ['#a50044', '#004d98', '#edbb00', '#a50044'];

/** Plan: 1 Dec 23:00 — What if Ronaldo signed for Barça, not United (2003) */
export const ronaldoBarca2003: Episode = {
	id: 'RonaldoBarca2003',
	title: 'What if Ronaldo signed for Barça, not United?',
	shots: [
		flyover({stadium: 'campnou', time: 'day', crowdColors: BARCA, place: 'BARCELONA · 2003', title: 'WHAT IF...', say: 'What if Ronaldo chose Barça over United?'}),
		...contractSigning({who: 'ronaldo@2003', kit: 'barca2009', witness: 'rijkaard', year: '2003', say: 'Summer 2003. Ronaldo picks Barcelona.', say2: 'Eighteen. Braces. Pure talent.'}),
		rivalReaction({who: 'ferguson', kit: 'coatBlack', say: 'Sir Alex is not amused.'}),
		{
			dur: 3.2,
			transition: 'whip',
			set: {type: 'locker', color: '#2a1d3a', shirt: '#a50044', shirt2: '#edbb00'},
			actors: [
				{who: 'ronaldinho', kit: 'barca2009', number: 10, x: 330, y: 1680, turn: 0.4, tag: true, acts: [{t: 0, pose: 'talk', expr: 'grin', look: [0.8, 0]}, {t: 1.6, pose: 'laugh', expr: 'laugh'}]},
				{who: 'ronaldo@2003', kit: 'barca2009', number: 7, x: 760, y: 1700, turn: -0.4, tag: 'RONALDO', acts: [{t: 0, pose: 'hips', expr: 'happy', look: [-0.8, 0]}, {t: 1.6, pose: 'thumbsUp', expr: 'joy'}]},
			],
			camera: [
				{t: 0, frame: 'two', on: ['ronaldinho', 'ronaldo@2003'], zoom: 0.85},
				{t: 3.2, frame: 'two', on: ['ronaldinho', 'ronaldo@2003'], zoom: 0.95},
			],
			say: 'Ronaldinho teaches him everything.',
		},
		...goalSequence({
			scorer: 'ronaldo@2003',
			kit: 'barca2009',
			number: 7,
			keeper: 'casillas',
			keeperKit: 'gkYellow',
			oppKit: 'real',
			stadium: 'campnou',
			time: 'night',
			crowdColors: BARCA,
			celebrate: 'jump',
			lines: ['El Clásico. Ronaldo runs.', 'Bang.', '', 'The Camp Nou explodes.'],
		}),
		trophyLift({
			who: 'ronaldo@2009',
			kit: 'barca2009',
			number: 7,
			mates: [{who: 'messi@2009', number: 19}, {who: 'ronaldinho', number: 10}],
			score: {home: 'BAR', away: 'MUN', hs: 2, as: 0, minute: "FT", homeColor: '#a50044', awayColor: '#d8121b'},
			crowdColors: BARCA,
			board: 'ROME 2009  •  ',
			say: '2009 final. Against United.',
		}),
		statReveal({who: 'ronaldo@2009', kit: 'barca2009', number: 7, color: '#2a1d3a', rows: [['Ballon d’Or', 7], ['Champions Leagues', 6], ['Goals with Messi', 612]], say: 'Ronaldo AND Messi. One dressing room.'}),
		question({who: 'ronaldo@2009', kit: 'barca2009', number: 7, say: 'Unbeatable forever? Tell me below.'}),
	],
};
