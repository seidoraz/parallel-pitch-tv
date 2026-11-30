import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {KITS} from '../cast';
import {CamCtx, Layer} from './camera';
import {RIG_SCALE, resolveChar, toLight} from '../rig/adapter';
import {Body} from '../rig/body/Body';
import {getExpr, lerpExpr} from '../rig/expressions';
import {ACTION_POSES, STRIDE_POSES, getPose3, lerpPose} from '../rig/poses';
import type {Light} from '../rig/types';
import type {Kit} from './character/types';
import './fonts';
import {ScreenFx} from './fx/Fx';
import {PropShape, WorldProp} from './props';
import {SETS} from './sets';
import {ArenaView} from '../world/ArenaView';
import {actorId, actorPos, headInfo, shotCamera} from './sceneMath';
import {LightCtx} from './style';
import type {ActorSpec, Episode, Shot} from './types';
import {Captions, chunkWords, timeWords, type Word} from './ui/Captions';
import {NameTag, Overlay} from './ui/Overlays';
import {clamp, ease, noise1, sampleTrack} from './util';

/* ------------------------------------------------------------------ */
/* actor resolution                                                     */
/* ------------------------------------------------------------------ */

export const resolveKit = (kit: string | Kit, number?: number | string): Kit => {
	const k = typeof kit === 'string' ? KITS[kit] : kit;
	if (!k) throw new Error(`Unknown kit "${kit as string}". Add it to src/cast/index.ts`);
	return number !== undefined ? {...k, number} : k;
};

const ActorView: React.FC<{a: ActorSpec; t: number; W: number; H: number; floor: number; words: Word[]; light: Light; twos?: boolean}> = ({a, t: tReal, W, H, floor, words, light, twos = true}) => {
	// "on twos": characters update at 15 fps like hand-drawn animation; camera stays smooth
	const t = twos ? Math.floor(tReal * 15) / 15 : tReal;
	const ch = resolveChar(a.who);
	const kit = resolveKit(a.kit === 'auto' ? (ch.acc?.outfit ?? 'suitNavy') : a.kit, a.number);
	const id = actorId(a);
	const pos = actorPos(a, tReal, W, H, floor);
	const acts = [{t: 0, pose: 'idle' as const, expr: 'neutral' as const}, ...(a.acts ?? [])].sort((p, q) => p.t - q.t);

	// pose: blend previous -> current with overshoot + anticipation
	const poseActs = acts.filter((x) => x.pose);
	let pi = 0;
	poseActs.forEach((x, i) => {
		if (x.t <= t) pi = i;
	});
	const cur = poseActs[pi];
	const prev = poseActs[Math.max(0, pi - 1)];
	// stride sync: run/walk cycles advance with distance travelled, so feet don't skate
	let poseT = t - cur.t;
	let autoFacing: 1 | -1 | 0 = 0;
	const freq = STRIDE_POSES[cur.pose!];
	if (freq && a.moves?.length) {
		let dist = 0;
		let dxSum = 0;
		const n = 16;
		let prevX = actorPos(a, cur.t, W, H, floor).x;
		for (let k = 1; k <= n; k++) {
			const x = actorPos(a, cur.t + ((t - cur.t) * k) / n, W, H, floor).x;
			dist += Math.abs(x - prevX);
			dxSum += x - prevX;
			prevX = x;
		}
		const bodyH = headInfo(a.who, pos.scale).up * 1.15;
		if (dist > 2) poseT = dist / (1.5 * bodyH) / freq;
		const ahead = actorPos(a, t + 0.1, W, H, floor).x - actorPos(a, t - 0.1, W, H, floor).x;
		if (Math.abs(ahead) > 1) autoFacing = ahead > 0 ? 1 : -1;
		else if (Math.abs(dxSum) > 1) autoFacing = dxSum > 0 ? 1 : -1;
	}
	let pose = getPose3(cur.pose!, poseT);
	if (pi > 0) {
		const pA = getPose3(prev.pose!, t - prev.t);
		const k = ease('back', clamp((t - cur.t) / 0.34));
		pose = lerpPose(pA, pose, k);
		pose.bob += Math.sin(clamp((t - cur.t) / 0.22) * Math.PI) * 10;
	}

	// expression
	const exActs = acts.filter((x) => x.expr);
	let ei = 0;
	exActs.forEach((x, i) => {
		if (x.t <= t) ei = i;
	});
	let expr = getExpr(exActs[ei].expr!);
	if (ei > 0) expr = lerpExpr(getExpr(exActs[ei - 1].expr!), expr, ease('out', clamp((t - exActs[ei].t) / 0.18)));

	// gaze / turn / facing
	const lookTrack = acts.filter((x) => x.look).map((x) => ({t: x.t, lx: x.look![0], ly: x.look![1]}));
	const lk = sampleTrack(lookTrack as never, t, ['lx', 'ly'], {lx: 0, ly: 0});
	const turnTrack = [{t: -1, v: a.turn ?? 0}, ...acts.filter((x) => x.turn !== undefined).map((x) => ({t: x.t + 0.2, v: x.turn!}))];
	const turn = sampleTrack(turnTrack as never, t, ['v'], {v: 0}).v;
	let facing: 1 | -1 = a.facing ?? 1;
	let explicitFacing = a.facing !== undefined;
	acts.forEach((x) => {
		if (x.facing && x.t <= t) {
			facing = x.facing;
			explicitFacing = true;
		}
	});
	if (!explicitFacing && autoFacing) facing = autoFacing;
	/* micro-acting: saccades, speech nods, weight shift — keeps every actor alive */
	const hsh = (n: number) => {
		const x = Math.sin(n * 127.1 + id.length * 311.7) * 43758.5453;
		return x - Math.floor(x);
	};
	const sacStep = Math.floor(t * 1.6 + hsh(1));
	const sac: [number, number] = [(hsh(sacStep + 2) - 0.5) * 0.22, (hsh(sacStep + 7) - 0.5) * 0.12];
	let nod = 0;
	let browLift = 0;
	words.forEach((w, wi) => {
		const dt = t - w.s;
		if (dt >= 0 && dt < 0.35) {
			const stressed = wi === 0 || /[!?.]$/.test(w.w) || w.w.length > 6;
			if (stressed) {
				nod = Math.max(nod, Math.sin((dt / 0.35) * Math.PI) * 7);
				browLift = Math.max(browLift, Math.sin((dt / 0.35) * Math.PI) * 5);
			}
		}
	});
	const isStatic = !STRIDE_POSES[cur.pose!] && !ACTION_POSES.has(cur.pose!);
	const shift = isStatic ? Math.sin(t * 0.9 + hsh(3) * 6) : 0;
	pose = {
		...pose,
		yaw: pose.yaw * facing + turn * 55,
		headYaw: pose.headYaw + (lk.lx + sac[0]) * 18,
		headPitch: pose.headPitch - (lk.ly + sac[1]) * 10 - nod,
		side: pose.side + shift * 2.2,
		headRoll: pose.headRoll - shift * 1.5,
	};
	if (browLift) expr = {...expr, browY: expr.browY + browLift};

	// blink (also blink on expression change)
	const seed = id.length * 0.37;
	const period = 3.1 + (seed % 1.4);
	const ph = (t + seed) % period;
	let blink = ph < 0.13 ? Math.sin((ph / 0.13) * Math.PI) : 0;
	if (ei > 0) {
		const dt = t - exActs[ei].t;
		if (dt >= 0 && dt < 0.12) blink = Math.max(blink, Math.sin((dt / 0.12) * Math.PI));
	}

	// talk
	let talk = 0;
	for (const w of words) {
		if (t >= w.s && t <= w.e) {
			const syl = Math.max(1, Math.round(w.w.replace(/[^\p{L}]/gu, '').length / 3));
			talk = 0.25 + 0.5 * Math.abs(Math.sin(((t - w.s) / Math.max(0.05, w.e - w.s)) * Math.PI * syl));
		}
	}
	if (ch.acc?.chew && talk === 0) talk = 0.06 + 0.07 * Math.max(0, Math.sin(t * 9));
	for (const [s0, e0] of a.talk ?? []) {
		if (t >= s0 && t <= e0) talk = Math.max(talk, 0.2 + 0.5 * Math.abs(Math.sin(t * 22 + noise1(id, t * 4) * 2)));
	}

	const trail = ACTION_POSES.has(cur.pose!) && t - cur.t < 0.7;
	const ghost = (dt: number, op: number) => {
		const gp = getPose3(cur.pose!, Math.max(0, poseT - dt));
		return (
			<g opacity={op}>
				<Body ch={ch} kit={kit} pose={{...gp, yaw: gp.yaw * facing + turn * 55}} e={expr} look={[lk.lx, lk.ly]} talk={0} blink={0} t={t} light={light} />
			</g>
		);
	};
	return (
		<g transform={`translate(${pos.x},${pos.y}) scale(${pos.scale * RIG_SCALE})`}>
			{trail && ghost(0.07, 0.07)}
			{trail && ghost(0.035, 0.13)}
			<Body
				ch={ch}
				kit={kit}
				pose={pose}
				e={expr}
				look={[lk.lx + sac[0], lk.ly + sac[1]]}
				talk={talk}
				blink={blink}
				t={t}
				light={light}
				hold={a.hold && !(a.hold === 'trophy' && cur.pose === 'lift') ? <g transform="scale(0.8) translate(0,30)"><PropShape kind={a.hold} /></g> : undefined}
				holdBoth={a.hold === 'trophy' && cur.pose === 'lift' ? <PropShape kind="trophy" /> : undefined}
			/>
		</g>
	);
};

/* ------------------------------------------------------------------ */
/* shot                                                                 */
/* ------------------------------------------------------------------ */

export const ShotView: React.FC<{shot: Shot; words: Word[]; first?: boolean}> = ({shot, words, first}) => {
	const frame = useCurrentFrame();
	const {width: W, height: H, fps} = useVideoConfig();
	const t = (frame / fps) * (shot.speed ?? 1);
	const set = SETS[shot.set.type];
	if (!set) throw new Error(`Unknown set "${shot.set.type}"`);
	const floor = set.floor(H);
	const cam = shotCamera(shot, t, W, H, floor);
	const light = set.light(shot.set);
	const rigLight = toLight(light);
	const actors = [...(shot.actors ?? [])].sort((a, b) => actorPos(a, t, W, H, floor).y - actorPos(b, t, W, H, floor).y);
	const blur = (shot.set.blur as number) ?? 0;
	const setProps = {W, H, t, frame, opts: shot.set};

	// transition in
	const tr = first && (shot.transition === 'fade' || shot.transition === 'whip' || shot.transition === 'zoom') ? 'cut' : (shot.transition ?? 'cut');
	const k = clamp(frame / (fps * 0.3));
	let wrapStyle: React.CSSProperties = {};
	// whip: overscaled so the frame edge never shows; zoom: light blur only
	if (tr === 'whip') wrapStyle = {transform: `scale(${1 + (1 - k) * 0.35}) translateX(${(1 - ease('out', k)) * W * 0.12}px)`, filter: k < 1 ? `blur(${(1 - k) * 18}px)` : undefined};
	if (tr === 'zoom') wrapStyle = {transform: `scale(${1 + (1 - ease('out', k)) * 0.25})`, filter: k < 0.8 ? `blur(${(1 - k) * 6}px)` : undefined};
	if (tr === 'glitch' && frame < 6) wrapStyle = {transform: `translate(${(frame % 2 ? -1 : 1) * 30}px, ${(frame % 3) * 8}px)`, filter: 'hue-rotate(90deg) saturate(3)'};

	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			<AbsoluteFill style={wrapStyle}>
				{shot.arena && <AbsoluteFill><ArenaView a={shot.arena} t={t} dur={shot.dur} W={W} H={H} /></AbsoluteFill>}
				<svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{display: 'block', position: 'absolute'}}>
					{!shot.arena && <CamCtx.Provider value={{cam, W, H}}>
						<LightCtx.Provider value={light}>
							<defs>
								<filter id="dof" x="-10%" y="-10%" width="120%" height="120%">
									<feGaussianBlur stdDeviation={blur} />
								</filter>
							</defs>
							<g filter={blur ? 'url(#dof)' : undefined}>
								<set.Back {...setProps} />
							</g>
							<Layer depth={1}>
								{(shot.props ?? []).filter((p) => p.type !== 'ball').map((p, i) => (
									<WorldProp key={i} p={p} t={t} />
								))}
								{actors.map((a) => (
									<ActorView key={actorId(a)} a={a} t={t} W={W} H={H} floor={floor} words={shot.speaker === actorId(a) ? words : []} light={rigLight} twos={shot.twos ?? true} />
								))}
								{(shot.props ?? []).filter((p) => p.type === 'ball').map((p, i) => (
									<WorldProp key={i} p={p} t={t} />
								))}
								{actors
									.filter((a) => a.tag)
									.map((a) => {
										const p = actorPos(a, t, W, H, floor);
										const hi = headInfo(a.who, p.scale);
										return (
											<NameTag
												key={actorId(a)}
												x={p.x}
												y={p.y - hi.up - 120 * hi.fh}
												scale={p.scale * 0.75}
												t={t}
												text={typeof a.tag === 'string' ? a.tag : hi.ch.name}
												color={a.tagColor}
											/>
										);
									})}
							</Layer>
							{set.Front && <set.Front {...setProps} />}
						</LightCtx.Provider>
					</CamCtx.Provider>}
					<ScreenFx W={W} H={H} t={t} dur={shot.dur} frame={frame} fx={shot.fx ?? []} />
					{(shot.ui ?? []).map((u, i) => (
						<Overlay key={i} W={W} H={H} t={t} shotDur={shot.dur} u={u} />
					))}
				</svg>
			</AbsoluteFill>
			{tr === 'flash' && k < 1 && <AbsoluteFill style={{background: '#fff', opacity: 1 - ease('out', k)}} />}
			{tr === 'fade' && k < 1 && <AbsoluteFill style={{background: '#000', opacity: 1 - ease('inOut', k)}} />}
			{(shot.sfx ?? []).map((s, i) => (
				<Sequence key={i} from={Math.round(s.t * fps)} layout="none">
					<Audio src={staticFile(s.src)} volume={s.volume ?? 1} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* episode                                                              */
/* ------------------------------------------------------------------ */

export const shotFrames = (s: Shot, fps: number) => Math.max(1, Math.round(s.dur * fps));
export const episodeFrames = (ep: Episode) => ep.shots.reduce((a, s) => a + shotFrames(s, ep.fps ?? 30), 0);

/** All caption words (episode-global seconds) + which shot each belongs to. */
export const episodeWords = (ep: Episode): {words: Word[]; perShot: Word[][]} => {
	const fps = ep.fps ?? 30;
	const perShot: Word[][] = [];
	let start = 0;
	const all: Word[] = [];
	for (const s of ep.shots) {
		const d = shotFrames(s, fps) / fps;
		if (ep.words) {
			perShot.push(ep.words.filter((w) => w.s >= start && w.s < start + d).map((w) => ({...w, s: w.s - start, e: w.e - start})));
		} else if (s.say) {
			const at = s.sayAt ?? 0.15;
			const ws = timeWords(s.say, at, Math.max(at + 0.3, d - 0.2));
			perShot.push(ws);
			all.push(...ws.map((w) => ({...w, s: w.s + start, e: w.e + start})));
		} else perShot.push([]);
		start += d;
	}
	return {words: ep.words ?? all, perShot};
};

export const EpisodeView: React.FC<{ep: Episode}> = ({ep}) => {
	const frame = useCurrentFrame();
	const {fps, width: W, height: H} = useVideoConfig();
	const {words, perShot} = episodeWords(ep);
	// chunk inside each shot only, so a caption never mixes the end of one line with the next
	const chunks = (() => {
		if (ep.words) return chunkWords(words, 3);
		const out: Word[][] = [];
		let start = 0;
		ep.shots.forEach((s, i) => {
			const d = shotFrames(s, fps) / fps;
			for (const c of chunkWords(perShot[i], 3)) out.push(c.map((w) => ({...w, s: w.s + start, e: w.e + start, until: start + d - 0.03})));
			start += d;
		});
		return out;
	})();
	let from = 0;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{ep.shots.map((s, i) => {
				const d = shotFrames(s, fps);
				const el = (
					<Sequence key={i} from={from} durationInFrames={d}>
						<ShotView shot={s} words={perShot[i]} first={i === 0} />
					</Sequence>
				);
				from += d;
				return el;
			})}
			{ep.captions !== false && (
				<AbsoluteFill>
					<svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
						<Captions chunks={chunks} t={frame / fps} W={W} H={H} highlight={ep.accent} />
					</svg>
				</AbsoluteFill>
			)}
			{ep.audio?.voice && <Audio src={staticFile(ep.audio.voice)} />}
			{ep.audio?.music && <Audio src={staticFile(ep.audio.music)} volume={ep.audio.musicVolume ?? 0.25} />}
		</AbsoluteFill>
	);
};
