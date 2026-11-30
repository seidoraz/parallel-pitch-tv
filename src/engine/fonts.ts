import {loadFont as loadLilita} from '@remotion/google-fonts/LilitaOne';

// Loaded once at module import; Remotion waits for the font before rendering.
export const {fontFamily: LILITA} = loadLilita('normal', {weights: ['400'], subsets: ['latin', 'latin-ext']});
