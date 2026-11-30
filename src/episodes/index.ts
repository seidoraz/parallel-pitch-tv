import type {Episode} from '../engine/types';
import {messiSpain} from './messi-spain';
import {messiStays2021} from './messi-stays-2021';
import {ronaldoBarca2003} from './ronaldo-barca-2003';
import {flyoverReel} from './flyover-reel';
import {runReel} from './run-reel';

/** Every episode listed here becomes a composition in Remotion Studio. */
export const EPISODES: Episode[] = [messiStays2021, ronaldoBarca2003, flyoverReel, runReel, messiSpain];
