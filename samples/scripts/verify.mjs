// Builds and tests the sample projects of one chapter.
//
//   node samples/scripts/verify.mjs state-management            all five stacks
//   node samples/scripts/verify.mjs state-management ios kmp    only these
//   node samples/scripts/verify.mjs state-management --tests    unit tests, no app builds
//
// iOS builds need a Mac. Set IOS_SIMULATOR to use a device other than "iPhone 17".
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, openSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const simulator = process.env.IOS_SIMULATOR ?? 'iPhone 17';
const destination = `platform=iOS Simulator,name=${simulator}`;
const derived = (chapter, stack) => join(tmpdir(), 'sample-builds', `${chapter}-${stack}`);
const gradle = (...tasks) => ['./gradlew', ...tasks, '--console=plain'];

// `test` steps are light and run together. `build` steps are heavy and run two at a time.
const stacks = {
	android: () => ({
		test: [gradle('testDebugUnitTest')],
		build: [gradle('assembleDebug')],
	}),
	ios: (chapter) => ({
		// Builds the app too, because the tests run inside it.
		build: [['xcodebuild', 'test', '-scheme', schemeOf(chapter), '-destination', destination, '-derivedDataPath', derived(chapter, 'ios')]],
	}),
	'react-native': () => ({
		prepare: [['npm', 'ci', '--no-audit', '--no-fund']],
		test: [['npm', 'run', 'typecheck'], ['npm', 'test']],
		// Bundles the JavaScript for both platforms. `npx expo run:ios` builds the native app.
		build: [['npx', 'expo', 'export', '--platform', 'ios', '--platform', 'android', '--output-dir', '.expo/verify']],
	}),
	flutter: () => ({
		prepare: [['flutter', 'pub', 'get']],
		test: [['flutter', 'analyze'], ['flutter', 'test']],
		build: [['flutter', 'build', 'apk', '--debug'], ['flutter', 'build', 'ios', '--simulator', '--debug']],
	}),
	kmp: (chapter) => ({
		test: [gradle(':shared:testAndroidHostTest')],
		build: [
			gradle(':androidApp:assembleDebug', ':shared:iosSimulatorArm64Test'),
			['xcodebuild', 'build', '-project', 'iosApp/iosApp.xcodeproj', '-scheme', 'iosApp', '-destination', destination, '-derivedDataPath', derived(chapter, 'kmp')],
		],
	}),
};

const schemeOf = (chapter) => {
	const spec = readFileSync(join(root, chapter, 'ios/project.yml'), 'utf8');
	return spec.match(/^name:\s*(\S+)/m)[1];
};

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const testsOnly = args.includes('--tests');
const [chapter, ...picked] = args.filter((arg) => !arg.startsWith('--'));
const names = picked.length > 0 ? picked : Object.keys(stacks);

if (!chapter || !existsSync(join(root, chapter)) || names.some((name) => !stacks[name])) {
	console.error(`Usage: node samples/scripts/verify.mjs <chapter> [${Object.keys(stacks).join('|')}]... [--tests]`);
	process.exit(2);
}

const logs = join(tmpdir(), 'sample-builds', 'logs');
mkdirSync(logs, { recursive: true });

function run(name, step, command) {
	const log = join(logs, `${chapter}-${name}-${step}.log`);
	const file = openSync(log, 'a');
	const started = Date.now();
	return new Promise((done) => {
		const finish = (ok) => {
			const seconds = Math.round((Date.now() - started) / 1000);
			console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${command.slice(0, 3).join(' ')} (${seconds} s)${ok ? '' : `\n     log: ${log}`}`);
			done(ok);
		};
		const child = spawn(command[0], command.slice(1), {
			cwd: join(root, chapter, name),
			env: { ...process.env, CI: '1' },
			stdio: ['ignore', file, file],
		});
		child.on('error', () => finish(false));
		child.on('close', (code) => finish(code === 0));
	});
}

const runAll = async (name, step, commands = []) => {
	for (const command of commands) if (!(await run(name, step, command))) return false;
	return true;
};

const jobs = names.map((name) => ({ name, steps: stacks[name](chapter), ok: true }));

await Promise.all(
	jobs.map(async (job) => {
		job.ok = (await runAll(job.name, 'prepare', job.steps.prepare)) && (await runAll(job.name, 'test', job.steps.test));
	}),
);

if (!testsOnly) {
	const queue = jobs.filter((job) => job.ok);
	const worker = async () => {
		for (let job = queue.shift(); job; job = queue.shift()) {
			job.ok = await runAll(job.name, 'build', job.steps.build);
		}
	};
	await Promise.all([worker(), worker()]);
}

const failed = jobs.filter((job) => !job.ok).map((job) => job.name);
if (testsOnly && names.includes('ios')) console.log('note ios: its tests need a build, so --tests skipped them');
console.log(failed.length > 0 ? `\nFailed: ${failed.join(', ')}` : '\nAll passed');
process.exit(failed.length > 0 ? 1 : 0);
