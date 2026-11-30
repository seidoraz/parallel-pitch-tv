// Render a few frames per shot of an episode and tile them into one image.
// Usage: node scripts/contact-sheet.mjs <CompositionId> [--per-shot 2] [--scale 0.3] [--shots 1,4,5]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const id = args[0];
if (!id) {
	console.error('Usage: node scripts/contact-sheet.mjs <CompositionId> [--per-shot 2] [--scale 0.3] [--shots 1,4]');
	process.exit(1);
}
const opt = (name, def) => {
	const i = args.indexOf(`--${name}`);
	return i >= 0 ? args[i + 1] : def;
};
const perShot = Number(opt('per-shot', 2));
const scale = Number(opt('scale', 0.3));
const only = opt('shots', null)?.split(',').map((n) => Number(n));

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const outDir = path.join(root, 'out', `${id}-frames`);
fs.rmSync(outDir, {recursive: true, force: true});
fs.mkdirSync(outDir, {recursive: true});

const serveUrl = await bundle({entryPoint: path.join(root, 'src', 'index.ts')});
const comp = await selectComposition({serveUrl, id});
const ep = comp.props.ep;
const fps = comp.fps;

const frames = [];
let start = 0;
ep.shots.forEach((s, i) => {
	const d = Math.max(1, Math.round(s.dur * fps));
	if (!only || only.includes(i + 1)) {
		for (let k = 0; k < perShot; k++) {
			const f = start + Math.round(((k + 1) / (perShot + 1)) * d);
			frames.push({shot: i + 1, frame: Math.min(start + d - 1, f)});
		}
	}
	start += d;
});

let n = 0;
for (const {shot, frame} of frames) {
	const file = path.join(outDir, `${String(n).padStart(3, '0')}.jpg`);
	await renderStill({composition: comp, serveUrl, output: file, frame, scale, imageFormat: 'jpeg', jpegQuality: 85});
	console.log(`shot ${shot} frame ${frame} -> ${path.basename(file)}`);
	n++;
}

const cols = Math.min(n, perShot * 3 > 6 ? 6 : perShot * 3);
const rows = Math.ceil(n / cols);
const sheet = path.join(root, 'out', `${id}-sheet.jpg`);
execFileSync('ffmpeg', [
	'-y',
	'-loglevel',
	'error',
	'-framerate',
	'1',
	'-i',
	path.join(outDir, '%03d.jpg'),
	'-vf',
	`tile=${cols}x${rows}:padding=6:color=white`,
	'-frames:v',
	'1',
	sheet,
]);
console.log(`\nContact sheet: ${sheet}`);
