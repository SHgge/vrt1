// node run.cjs <srcRoot> <outDir> [only]
// Offline render driver (T-009 sound evidence): bundles rt.template.js against <srcRoot>/src/audio with the
// repository's webpack, serves it on 127.0.0.1, runs headless Chrome (CHROME env or the macOS default) under
// tools/shot.sh's lock, and writes the posted WAVs to <outDir>. Run from a scratch folder; the bundle is
// written next to this file in build-<outDir name>/.
const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn, execFileSync } = require('child_process');
const [root, outDir, only] = process.argv.slice(2);
const H = __dirname;
const REPO = process.env.REPO || path.resolve(H, '../../../../../..');
const build = path.join(H, 'build-rt-' + path.basename(outDir));
fs.mkdirSync(build, { recursive: true });
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(build, 'entry.js'), fs.readFileSync(path.join(H, 'rt.template.js'), 'utf8').replaceAll('__ROOT__', root));
execFileSync(path.join(REPO, 'node_modules/.bin/webpack'), ['--mode', 'development', '--devtool', 'false', '--entry', path.join(build, 'entry.js'), '--output-path', build, '--output-filename', 'bundle.js', '--no-stats'], { stdio: 'inherit', cwd: build, env: { ...process.env, NODE_NO_WARNINGS: '1' } });
const lock = path.join(REPO, '.claude/state/shot.lock');
function acquire() {
	for (let i = 0; i < 1200; i++) {
		try { fs.mkdirSync(lock); fs.writeFileSync(lock + '/pid', String(process.pid)); return; } catch (e) {
			let owner = ''; try { owner = fs.readFileSync(lock + '/pid', 'utf8').trim(); } catch (e2) {}
			if (owner) { try { process.kill(+owner, 0); } catch (e3) { fs.rmSync(lock, { recursive: true, force: true }); continue; } }
			execFileSync('sleep', ['2']);
		}
	}
	throw new Error('lock busy');
}
acquire();
const release = () => { try { if (fs.readFileSync(lock + '/pid', 'utf8').trim() === String(process.pid)) fs.rmSync(lock, { recursive: true, force: true }); } catch (e) {} };
let chrome;
const server = http.createServer((req, res) => {
	const u = new URL(req.url, 'http://x');
	if (u.pathname === '/') { res.end('<!doctype html><script src="/bundle.js"></script>'); return; }
	if (u.pathname === '/bundle.js') { res.setHeader('content-type', 'text/javascript'); res.end(fs.readFileSync(path.join(build, 'bundle.js'))); return; }
	const chunks = [];
	req.on('data', (c) => chunks.push(c));
	req.on('end', () => {
		if (u.pathname === '/save') { fs.writeFileSync(path.join(outDir, u.searchParams.get('name') + '.json'), Buffer.concat(chunks)); console.log('saved', u.searchParams.get('name')); }
		res.end('ok');
		if (u.pathname === '/done') { if (u.searchParams.get('err')) console.log('ERROR', u.searchParams.get('err')); finish(); }
	});
});
function finish() { try { chrome.kill('SIGKILL'); } catch (e) {} release(); server.close(); setTimeout(() => process.exit(0), 300); }
server.listen(0, '127.0.0.1', () => {
	const port = server.address().port;
	const prof = path.join(H, 'chrome-prof-' + process.pid);
	chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--no-first-run', '--disable-gpu', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--user-data-dir=' + prof, `http://127.0.0.1:${port}/` + (only ? '?only=' + only : '')], { stdio: 'ignore' });
	setTimeout(() => { console.log("timeout"); finish(); }, 900000);
});
process.on('exit', () => { release(); });
