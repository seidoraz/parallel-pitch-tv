import {flyover} from '../engine/macros';
import type {Episode} from '../engine/types';

/** Showreel of the drone moves across stadiums and times of day (no story). */
export const flyoverReel: Episode = {
	id: 'FlyoverReel',
	title: 'Flyover showreel',
	shots: [
		flyover({stadium: 'oldtrafford', time: 'day', style: 'reveal', seed: 'a', dur: 3.2, say: 'REVEAL over the roof', place: 'MANCHESTER · 2003', crowd: 0}),
		flyover({stadium: 'campnou', time: 'dusk', style: 'spiral', seed: 'b', dur: 3.4, say: 'SPIRAL down', place: 'BARCELONA · 2009', crowdColors: ['#a50044', '#004d98', '#edbb00']}),
		flyover({stadium: 'signaliduna', time: 'night', style: 'skim', seed: 'c', dur: 2.8, say: 'SKIM over the Yellow Wall', crowdColors: ['#fde100', '#111111', '#fde100']}),
		flyover({stadium: 'bernabeu2022', time: 'night', style: 'reveal', seed: 'd2', dur: 3.2, say: 'REVEAL at night', crowdColors: ['#ffffff', '#1b2a6b', '#ffffff']}),
		flyover({stadium: 'anfield', time: 'day', style: 'swoop', seed: 'e', dur: 3.2, say: 'SWOOP and bank', crowdColors: ['#c8102e', '#ffffff', '#c8102e']}),
		flyover({stadium: 'lusail', time: 'dusk', style: 'dive', seed: 'f', dur: 3.2, say: 'DIVE into Lusail', place: 'LUSAIL · 2022', crowdColors: ['#75aadb', '#ffffff', '#1b2a6b']}),
		flyover({stadium: 'soccercity', time: 'day', style: 'orbit', seed: 'g', dur: 3.2, say: 'ORBIT, Soccer City', crowdColors: ['#ff7a00', '#c60b1e', '#f1bf00']}),
		flyover({stadium: 'stadedefrance', time: 'night', style: 'rise', seed: 'h', dur: 3.2, say: 'RISE to the sky', crowdColors: ['#1f3a8a', '#ffffff', '#d71920']}),
		flyover({stadium: 'highbury', time: 'day', style: 'crane', seed: 'i', dur: 3.0, say: 'CRANE up at Highbury', crowdColors: ['#e3050c', '#ffffff']}),
	],
};
