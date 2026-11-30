import {SETS} from '../engine/sets';
import {actorId, actorPos, headInfo, shotCamera} from '../engine/sceneMath';
import type {Episode, Shot} from '../engine/types';
import {timeWords} from '../engine/ui/Captions';

export type Issue = {shot: number; t?: number; level: 'error' | 'warn' | 'info'; code: string; msg: string};
type Box = {x0: number; y0: number; x1: number; y1: number};
const inter = (a: Box, b: Box) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
const area = (a: Box) => Math.max(0, a.x1 - a.x0) * Math.max(0, a.y1 - a.y0);

/** Approximate screen rectangles of UI overlays (and captions) active at time t. */
export const uiBoxes = (s: Shot, t: number, W: number, H: number): {name: string; b: Box}[] => {
	const out: {name: string; b: Box}[] = [];
	const k = Math.min(W, H) / 1080;
	for (const u of s.ui ?? []) {
		const t0 = u.t ?? 0;
		const d = u.dur ?? s.dur - t0;
		if (t < t0 || t > t0 + d) continue;
		switch (u.type) {
			case 'title': {
				const y = u.y ?? H * 0.2;
				out.push({name: 'title', b: {x0: W * 0.05, x1: W * 0.95, y0: y - 150 * k, y1: y + (u.sub ? 120 : 40) * k}});
				break;
			}
			case 'stamp': {
				const x = u.x ?? W * 0.7;
				const y = u.y ?? H * 0.12;
				out.push({name: 'stamp', b: {x0: x - 200 * k, x1: x + 200 * k, y0: y - 110 * k, y1: y + 90 * k}});
				break;
			}
			case 'stat': {
				const y = u.y ?? H * 0.1;
				out.push({name: 'stat', b: {x0: W * 0.11, x1: W * 0.89, y0: y, y1: y + ((u.title ? 100 : 20) + u.rows.length * 86) * k}});
				break;
			}
			case 'score':
				out.push({name: 'score', b: {x0: W * 0.08, x1: W * 0.92, y0: H * 0.07, y1: H * 0.07 + 170 * k}});
				break;
			case 'headline':
				out.push({name: 'headline', b: {x0: W * 0.05, x1: W * 0.95, y0: H * 0.08, y1: H * 0.08 + 300 * k}});
				break;
			case 'lowerThird':
				out.push({name: 'lowerThird', b: {x0: 0, x1: W * 0.72, y0: H * 0.6, y1: H * 0.6 + 160 * k}});
				break;
			case 'counter': {
				const y = u.y ?? H * 0.2;
				out.push({name: 'counter', b: {x0: W * 0.1, x1: W * 0.9, y0: y - 190 * k, y1: y + 110 * k}});
				break;
			}
			case 'versus':
				out.push({name: 'versus', b: {x0: 0, x1: W, y0: H * 0.18 - 130 * k, y1: H * 0.18 + 40 * k}});
				break;
		}
	}
	if (s.say) {
		const at = s.sayAt ?? 0.15;
		const ws = timeWords(s.say, at, Math.max(at + 0.3, s.dur - 0.2));
		if (t >= ws[0].s && t <= ws[ws.length - 1].e + 0.3) out.push({name: 'captions', b: {x0: W * 0.05, x1: W * 0.95, y0: H * 0.7 - 95, y1: H * 0.7 + 35}});
	}
	return out;
};

const framingClass = (r: number) => (r > 0.7 ? 'ecu' : r > 0.42 ? 'cu' : r > 0.28 ? 'mcu' : r > 0.17 ? 'ms' : 'wide');

export const analyze = (ep: Episode): Issue[] => {
	const vertical = (ep.format ?? 'vertical') === 'vertical';
	const W = vertical ? 1080 : 1920;
	const H = vertical ? 1920 : 1080;
	const issues: Issue[] = [];
	let prevFraming = '';
	ep.shots.forEach((s, i) => {
		const n = i + 1;
		const floor = SETS[s.set.type].floor(H);
		const seen = new Set<string>();
		let maxHeadRatio = 0;
		const reported = new Set<string>();
		const report = (it: Issue) => {
			const key = `${it.code}|${it.msg.replace(/\(\d+%\)/, '')}`;
			if (reported.has(key)) return;
			reported.add(key);
			issues.push(it);
		};
		for (let t = 0.05; t < s.dur; t += 0.2) {
			const cam = shotCamera({...s, handheld: 0, shake: 0}, t, W, H, floor);
			const toS = (x: number, y: number) => [W / 2 + (x - cam.x) * cam.zoom, H / 2 + (y - cam.y) * cam.zoom];
			const heads: {id: string; b: Box}[] = [];
			for (const a of s.actors ?? []) {
				const p = actorPos(a, t, W, H, floor);
				const hi = headInfo(a.who, p.scale);
				const [cx, cy] = toS(p.x, p.y - hi.up);
				const hw = hi.hw * 0.5 * cam.zoom;
				const b = {x0: cx - hw, x1: cx + hw, y0: cy - hw * 1.25, y1: cy + hw * 1.15};
				const vis = inter(b, {x0: 0, y0: 0, x1: W, y1: H}) / Math.max(1, area(b));
				if (vis > 0.05) seen.add(actorId(a));
				if (vis > 0.5) maxHeadRatio = Math.max(maxHeadRatio, (b.x1 - b.x0) / W);
				const entering = a.enter && t < (a.enter.at ?? 0) + (a.enter.dur ?? 0.6);
				const exiting = a.exit && t > a.exit.at;
				if (vis > 0.15 && vis < 0.85 && b.x1 - b.x0 < W * 0.75 && !entering && !exiting)
					report({shot: n, t: +t.toFixed(2), level: 'warn', code: 'FACE_CUT', msg: `${actorId(a)}: face cut by the frame edge`});
				if (vis > 0.5) heads.push({id: actorId(a), b});
			}
			for (const u of uiBoxes(s, t, W, H))
				for (const h of heads) {
					const ov = inter(u.b, h.b) / area(h.b);
					if (ov > 0.12) report({shot: n, t: +t.toFixed(2), level: 'error', code: 'UI_OVER_FACE', msg: `${u.name} covers ${h.id}'s face (${Math.round(ov * 100)}%)`});
				}
			for (let x = 0; x < heads.length; x++)
				for (let y = x + 1; y < heads.length; y++) {
					const ov = inter(heads[x].b, heads[y].b) / Math.min(area(heads[x].b), area(heads[y].b));
					if (ov > 0.25) report({shot: n, t: +t.toFixed(2), level: 'warn', code: 'HEADS_OVERLAP', msg: `${heads[x].id} and ${heads[y].id} overlap`});
				}
		}
		for (const a of s.actors ?? []) if (!seen.has(actorId(a))) report({shot: n, level: 'warn', code: 'OFFSCREEN', msg: `${actorId(a)} is never on screen`});
		const fr = framingClass(maxHeadRatio);
		if (fr === prevFraming && (s.actors ?? []).length) report({shot: n, level: 'warn', code: 'SAME_FRAMING', msg: `same framing (${fr}) as the previous shot`});
		prevFraming = fr;
		if (s.say) {
			const words = s.say.split(/\s+/).length;
			const rate = words / Math.max(0.3, s.dur - (s.sayAt ?? 0.15) - 0.2);
			if (rate > 3.3) report({shot: n, level: 'warn', code: 'FAST_LINE', msg: `${words} words in ${s.dur}s (${rate.toFixed(1)} w/s): lengthen the shot or shorten the line`});
		}
		if (!s.arena && (s.camera?.length ?? 0) < 2) report({shot: n, level: 'info', code: 'STATIC_CAMERA', msg: 'fewer than 2 camera keys'});
		if ((s.actors ?? []).length === 1 && !(s.actors![0].acts ?? []).some((x) => x.t > 0.2)) report({shot: n, level: 'info', code: 'NO_ACTING', msg: 'single actor never changes pose/expression'});
	});
	return issues;
};
