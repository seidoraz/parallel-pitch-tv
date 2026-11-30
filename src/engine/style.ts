import {createContext, useContext} from 'react';

/** Global look of the channel. Change here = change every episode. */
export const STYLE = {
	outline: '#1d1412',
	outlineWidth: 6,
	mouthDark: '#3b1311',
	tongue: '#d9534f',
	teeth: '#fbf6ee',
	eyeWhite: '#fbf8f1',
	shadowAlpha: 0.22,
	captionFont: 'Lilita One',
	titleFont: 'Lilita One',
	accent: '#ffd23f',
};

/**
 * Lighting of the current set. Characters read it so that the cel-shadow
 * side, rim light colour and ambient tint always match the background.
 */
export type Lighting = {
	/** -1 = key light from left, 1 = from right */
	keyDir: number;
	/** colour of the thin rim light on the shadow side */
	rim: string;
	rimAlpha: number;
	/** colour multiplied over characters (very low alpha) */
	ambient: string;
	ambientAlpha: number;
	shadowAlpha: number;
};

export const DEFAULT_LIGHT: Lighting = {
	keyDir: -1,
	rim: '#bfe3ff',
	rimAlpha: 0.7,
	ambient: '#1a2a6c',
	ambientAlpha: 0.08,
	shadowAlpha: STYLE.shadowAlpha,
};

export const LightCtx = createContext<Lighting>(DEFAULT_LIGHT);
export const useLight = () => useContext(LightCtx);
