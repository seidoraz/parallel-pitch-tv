import {EPISODES} from '../episodes';
import {analyze} from './analyze';

const id = process.argv[2];
const eps = id ? EPISODES.filter((e) => e.id === id) : EPISODES;
if (!eps.length) {
	console.error(`No episode "${id}". Known: ${EPISODES.map((e) => e.id).join(', ')}`);
	process.exit(2);
}
let errors = 0;
for (const ep of eps) {
	const issues = analyze(ep);
	console.log(`\n${ep.id}: ${issues.length ? issues.length + ' issue(s)' : 'clean'}`);
	for (const it of issues) {
		if (it.level === 'error') errors++;
		console.log(`  [${it.level.toUpperCase()}] shot ${it.shot}${it.t !== undefined ? ` @${it.t}s` : ''} ${it.code}: ${it.msg}`);
	}
}
process.exit(errors ? 1 : 0);
