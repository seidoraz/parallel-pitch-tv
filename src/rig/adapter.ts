import {CAST} from '../cast';
import type {Look} from '../engine/character/types';
import type {Lighting} from '../engine/style';
import {HAIR2, makeChar} from './base';
import {solve} from './body/skeleton';
import {ROSTER} from './roster';
import {P0} from './poses';
import type {Character, HairDNA, Light} from './types';

/** World-scale of rig 2.0 relative to the old actor `scale` (keeps episodes' numbers meaningful). */
export const RIG_SCALE = 0.5;

const hairFrom = (l: Look): Partial<HairDNA> => {
	const c = l.hairColor;
	switch (l.hair) {
		case 'quiff':
			return {color: c, quiff: 18, quiffDir: 0.5, sides: 2, fade: true};
		case 'buzz':
			return {style: 'buzz', color: c, texture: 'tight'};
		case 'curly':
			return {color: c, texture: 'curly', top: 16, sides: 4};
		case 'long':
			return {color: c, length: 120, sides: 12, back: 14, part: 0};
		case 'mohawk':
			return {color: c, sides: 1, fade: true, quiff: 12, texture: 'spiky'};
		case 'bald':
			return {style: 'bald', color: c};
		case 'slick':
			return {color: c, part: -0.4, top: 9};
		case 'bun':
			return {color: c, top: 5, bun: {y: -116, z: -60, r: 22}};
		case 'afro':
			return {color: c, texture: 'curly', top: 32, sides: 30, back: 32, front: 22, length: 40};
		case 'messy':
			return {color: c, texture: 'spiky', top: 14};
		default:
			return {color: c};
	}
};

/** Approximate a v1 Look as a rig 2.0 Character (used until the player gets real Face DNA). */
export const fromLook = (key: string, l: Look): Character => {
	const beard = l.beard ?? 'none';
	return makeChar(key, l.name, {
		face: {skin: l.skin, jawW: 0.85 + (l.jaw ?? 0.4) * 0.35, chinW: 0.85 + (l.jaw ?? 0.4) * 0.4, eyeColor: l.eyeColor ?? '#4a2c1a'},
		hair: hairFrom(l),
		beard:
			beard === 'none'
				? {style: 'none'}
				: beard === 'moustache'
					? {style: 'stubble', moustache: 1, color: l.beardColor ?? l.hairColor}
					: {style: beard, color: l.beardColor ?? l.hairColor, thick: beard === 'full' ? 6 : 4, moustache: beard === 'stubble' ? 0.3 : 0.7, top: 12},
		body: {height: l.height ?? 1, build: l.build ?? 1},
	});
};

const cache: Record<string, Character> = {};

export const resolveChar = (who: string | Look): Character => {
	if (typeof who !== 'string') return fromLook(who.name, who);
	if (ROSTER[who]) return ROSTER[who];
	const base = who.split('@')[0];
	if (ROSTER[base]) return ROSTER[base];
	if (cache[who]) return cache[who];
	const l = CAST[who] ?? CAST[base];
	if (!l) throw new Error(`Unknown cast member "${who}". Add it to src/rig/cast.ts (or src/cast/index.ts)`);
	cache[who] = fromLook(who, l);
	return cache[who];
};

export const toLight = (l: Lighting): Light => ({
	dir: [l.keyDir * 0.55, -0.6, 0.6],
	rim: l.rim,
	rimAlpha: l.rimAlpha,
	shadow: '#2a1530',
	shadowAlpha: l.shadowAlpha,
});

const hh: Record<string, number> = {};
/** Height of the head centre above the feet (rig units, before RIG_SCALE). */
export const headHeight = (ch: Character) => {
	if (hh[ch.key] === undefined) hh[ch.key] = -solve(P0, ch.body).headC[1];
	return hh[ch.key];
};

export const HEAD_W = 175 * 1.15;

export {HAIR2};
