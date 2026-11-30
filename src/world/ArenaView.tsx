import React from 'react';
import {KITS} from '../cast';
import type {ArenaSpec} from '../engine/types';
import {camAt} from './camPaths';
import type {V} from './math3d';
import {World3D, type ArenaPlayer} from './World3D';

const along = (path: {t: number; at: [number, number]}[], t: number): {p: [number, number]; v: [number, number]} => {
	if (path.length === 1 || t <= path[0].t) return {p: path[0].at, v: path.length > 1 ? [path[1].at[0] - path[0].at[0], path[1].at[1] - path[0].at[1]] : [0, 0]};
	for (let i = 0; i < path.length - 1; i++) {
		const a = path[i];
		const b = path[i + 1];
		if (t <= b.t) {
			const k = (t - a.t) / (b.t - a.t);
			return {p: [a.at[0] + (b.at[0] - a.at[0]) * k, a.at[1] + (b.at[1] - a.at[1]) * k], v: [(b.at[0] - a.at[0]) / (b.t - a.t), (b.at[1] - a.at[1]) / (b.t - a.t)]};
		}
	}
	return {p: path[path.length - 1].at, v: [0, 0]};
};

export const ArenaView: React.FC<{a: ArenaSpec; t: number; dur: number; W: number; H: number}> = ({a, t, dur, W, H}) => {
	const players: ArenaPlayer[] = (a.players ?? []).map((pl) => {
		const s = along(pl.path, t);
		const speed = Math.hypot(s.v[0], s.v[1]);
		const kit = typeof pl.kit === 'string' ? KITS[pl.kit] : pl.kit;
		if (!kit) throw new Error(`Unknown kit "${pl.kit as string}"`);
		const pathDir = pl.path.length > 1 ? along(pl.path, Math.max(pl.path[0].t + 0.01, t)).v : [1, 0];
		return {
			who: pl.who,
			kit: pl.number !== undefined ? {...kit, number: pl.number} : kit,
			at: s.p,
			heading: (Math.atan2(pathDir[1], pathDir[0]) * 180) / Math.PI,
			pose: pl.pose ?? (speed > 4 ? 'run' : speed > 0.5 ? 'walk' : 'idle'),
			expr: pl.expr,
			poseT: Math.floor(t * 15) / 15,
		};
	});
	let ball: V | undefined;
	if (a.ball?.length) {
		const b = a.ball;
		if (t <= b[0].t) ball = b[0].at;
		else {
			ball = b[b.length - 1].at;
			for (let i = 0; i < b.length - 1; i++)
				if (t <= b[i + 1].t) {
					const k = (t - b[i].t) / (b[i + 1].t - b[i].t);
					const arc = Math.sin(k * Math.PI) * Math.max(0, Math.hypot(b[i + 1].at[0] - b[i].at[0], b[i + 1].at[2] - b[i].at[2]) * 0.0);
					ball = [b[i].at[0] + (b[i + 1].at[0] - b[i].at[0]) * k, b[i].at[1] + (b[i + 1].at[1] - b[i].at[1]) * k + arc, b[i].at[2] + (b[i + 1].at[2] - b[i].at[2]) * k];
					break;
				}
		}
	}
	// dribbling: the ball stays at the lead player's feet
	const lead = players[0];
	if (lead && a.ball?.length && (lead.pose === 'dribble' || lead.pose === 'run') && a.ballAtFeet !== false) {
		const hr = (lead.heading * Math.PI) / 180;
		const touch = Math.abs(Math.sin(t * Math.PI * 2.0));
		const ahead = 0.45 + touch * 0.35;
		ball = [lead.at[0] + Math.cos(hr) * ahead, 0.11 + touch * 0.08, lead.at[1] + Math.sin(hr) * ahead];
	}
	const f = players[0];
	const cam = camAt(a.cam, t, dur, f ? {pos: [f.at[0], 0, f.at[1]], heading: f.heading} : undefined);
	return <World3D stadium={a.stadium} time={a.time} crowd={a.crowd} crowdColors={a.crowdColors} cam={cam} W={W} H={H} t={t} players={players} ball={ball} />;
};
