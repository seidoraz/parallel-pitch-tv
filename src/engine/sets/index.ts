import type {SetDef} from './common';
import {Bokeh, Locker, Press, Studio, Tunnel} from './Others';
import {Stadium} from './Stadium';

export const SETS = {
	stadium: Stadium,
	bokeh: Bokeh,
	tunnel: Tunnel,
	locker: Locker,
	press: Press,
	studio: Studio,
} satisfies Record<string, SetDef>;

export type SetName = keyof typeof SETS;
