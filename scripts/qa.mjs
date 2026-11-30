// Static QA of episode specs (no rendering). Usage: node scripts/qa.mjs [EpisodeId]
// Exit code 1 when there are errors (UI over faces etc.).
import {build} from 'esbuild';
import {execFileSync} from 'node:child_process';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const out = path.join(root, 'out', 'qa.cjs');
await build({
	entryPoints: [path.join(root, 'src', 'qa', 'run.ts')],
	bundle: true,
	platform: 'node',
	format: 'cjs',
	outfile: out,
	logLevel: 'error',
	jsx: 'automatic',
	loader: {'.ttf': 'empty', '.woff2': 'empty'},
});
try {
	execFileSync(process.execPath, [out, ...process.argv.slice(2)], {stdio: 'inherit'});
} catch (e) {
	process.exit(e.status ?? 1);
}
