/**
 * @file `?dev=sim3` - the simulation of Scenes 2 and 3 on its own (owner:
 * hemodynamics-sim-engineer; T-006 Wave 3A; S1 F.2, F.2a, F.3).
 *
 * Dev only (contract: src/dev/scene-blank.js); the panel text is English
 * for the tester, not student text. It shows the still cockpit, src/bio's
 * wall and haze, and src/sim's createScene2Flow or createScene3Flow with
 * src/bio's parts (LDL beads, deposit slope, macrophage, cell block); the
 * clot of Scene 3 is still the sim's dev stand-in (world3 draws bio's).
 *
 * Options (params.query):
 *   scene=2|3           which scene (default 2)
 *   tier=p100|p50|p25   population tier (default p100)
 *   seed=<n>            lane-table seed
 *   look=forward|wall|tear|up|block   emulator head direction
 * Scene 2:
 *   mark=0..4           age-dial mark to start at (15, 25, 35, 45, 52)
 *   age=<years>         set the age clock directly (screenshots)
 *   run=1               start a dial run at once (auto-steps through marks
 *                       with auto=1)
 *   mono=roll|arrest|block|stuck   put the S2-04 task in that state
 *   mono=enter|leave    (qa-verifier) stop right after goIn() (the squeeze
 *                       through the lining) or leave() (the followers and
 *                       the division); with ff=<seconds> the capture shows
 *                       that moment: the sim is FROZEN after the fast-
 *                       forward (freeze=0 lets it run on; key f toggles).
 *                       The panel and the report give enterF / followers.
 *   see=1               wall beads drawn over the wall (DEV stand-in for
 *                       src/bio's wall window)
 * Scene 3:
 *   T=<minutes>         clot time (screenshots); press=1 starts the cue
 *   ff=<seconds>        fast-forward the clocks after the start state
 *   auto=1              plays the whole sequence (press, then next() at
 *                       every hold)
 * Keys: space = dial step / press; n = next stretch; g = go in; d = swallow;
 * l = leave; k = skip; c = calm; f = freeze on / off. Headset: A/X = the next action.
 */
import * as THREE from 'three';

import {
	AGE_MARKS,
	DEFAULT_SEED,
	DEFAULT_TIER,
	TIERS,
	Y_EYE,
	auditLesion,
	createScene2Flow,
	createScene3Flow,
	flowUniforms,
} from '../sim/index.js';

const XR_BUTTON_A = 4;

function createPanel() {
	const canvas = document.createElement('canvas');
	canvas.width = 1024;
	canvas.height = 360;
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false });
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.14), mat);
	mesh.name = 'DevSim3_Panel';
	const yaw = (-27 * Math.PI) / 180;
	mesh.position.set(0.85 * Math.sin(yaw), 0.98, -0.85 * Math.cos(yaw));
	mesh.lookAt(0, Y_EYE, 0);
	const ctx = canvas.getContext('2d');
	let last = '';
	return {
		mesh,
		draw(lines) {
			const key = lines.join('|');
			if (key === last) return;
			last = key;
			ctx.fillStyle = '#141a20';
			ctx.fillRect(0, 0, canvas.width, canvas.height);
			ctx.fillStyle = '#e8eef2';
			ctx.font = '500 36px sans-serif';
			ctx.textBaseline = 'top';
			lines.forEach((l, i) => ctx.fillText(l, 20, 14 + i * 48, canvas.width - 40));
			tex.needsUpdate = true;
		},
		dispose() {
			tex.dispose();
			mat.dispose();
		},
	};
}

function lookQuat(yawDeg, pitchDeg) {
	const q = new THREE.Quaternion().setFromEuler(
		new THREE.Euler((pitchDeg * Math.PI) / 180, (yawDeg * Math.PI) / 180, 0, 'YXZ'),
	);
	return q;
}

export async function startDevScene(globals, frameHooks, options) {
	const { scene, camera, renderer, controllers } = globals;
	const q = (options.params && options.params.query) || {};
	const shotMode = !!(options.params && options.params.shot);
	const started = performance.now();
	const notes = [];
	const which = q.scene === '3' ? 3 : 2;
	const tier = TIERS[q.tier] ? q.tier : DEFAULT_TIER;
	const seed = q.seed !== undefined && Number.isFinite(Number(q.seed)) ? Number(q.seed) : DEFAULT_SEED;
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;

	const root = new THREE.Group();
	root.name = 'DevSim3_Root';
	scene.add(root);
	let bioShared = null;
	let look;
	try {
		const [haze, lighting, wall, tissue, plaque] = await Promise.all([
			import('../bio/haze.js'),
			import('../bio/lighting.js'),
			import('../bio/wall.js'),
			import('../bio/tissue-textures.js'),
			import('../bio/plaque.js'),
		]);
		if (haze.installHazeChunks) haze.installHazeChunks();
		scene.fog = haze.createHazeFog();
		scene.background = scene.fog.color.clone();
		const w = wall.createWall();
		root.add(w.group);
		bioShared = lighting.BIO_SHARED;
		// The world's textures, as world2 / world3 pass them.
		look = {
			textures: tissue.getTissueTextures(),
			paving: w.textures[0],
			pavingDisordered: plaque.createDisorderedPavingTexture(),
		};
	} catch (err) {
		notes.push(`src/bio wall/haze did not load: ${err && err.message}`);
	}

	const sim =
		which === 2
			? createScene2Flow({
					tier,
					seed,
					mark: Number(q.mark) || 0,
					ldlSeeThrough: q.see === '1',
					look,
				})
			: createScene3Flow({ tier, seed, look });
	root.add(sim.group);

	// Starting state from the URL.
	if (which === 2) {
		if (q.age !== undefined) {
			sim.age.setAge(Number(q.age));
			sim.update(1e-3, null);
			sim.commitRelief();
		}
		if (q.run === '1') sim.age.step();
		const mono = sim.monocyte;
		if (q.mono) {
			mono.start();
			const until = (st) => {
				for (let i = 0; i < 3000 && mono.state.state !== st; i++) mono.update(1 / 90);
			};
			if (q.mono === 'roll') for (let i = 0; i < 300; i++) mono.update(1 / 90);
			if (q.mono !== 'roll') until('ARRESTED');
			if (q.mono === 'enter') mono.goIn();
			if (q.mono === 'block' || q.mono === 'stuck' || q.mono === 'leave') {
				mono.goIn();
				until('MACROPHAGE');
			}
			if (q.mono === 'leave') {
				for (let k = 0; k < 4; k++) {
					mono.swallow(k);
					until(k < 3 ? 'MACROPHAGE' : 'STUCK_WAIT');
				}
				mono.leave();
			}
			if (q.mono === 'block') {
				mono.swallow(0);
				for (let i = 0; i < 200; i++) mono.update(1 / 90);
			}
			if (q.mono === 'stuck') {
				for (let k = 0; k < 4; k++) {
					mono.swallow(k);
					until(k < 3 ? 'MACROPHAGE' : 'STUCK_WAIT');
				}
				mono.leave();
				for (let i = 0; i < 700; i++) mono.update(1 / 90);
			}
		}
	} else {
		if (q.T !== undefined) sim.setClotTime(Number(q.T));
		if (q.go === '1' || q.auto === '1') sim.stages.press();
	}
	// ff=<seconds>: fast-forward the scene's clocks (screenshots of moments).
	const ff = Number(q.ff) || 0;
	for (let i = 0; i < Math.min(ff, 120) * 90; i++) sim.update(1 / 90, null);
	// mono=enter|leave: hold the moment for the capture (qa-verifier).
	let frozen = which === 2 && (q.mono === 'enter' || q.mono === 'leave') && q.freeze !== '0';
	if (frozen) sim.update(1e-4, null);
	const monoMoment = () => {
		const st = sim.monocyte.state;
		return {
			state: st.state,
			enterF: Math.round(st.enterF * 1000) / 1000,
			followers: Array.from(st.followers, (v) => Math.round(v * 1000) / 1000),
			division: Math.round(st.division * 1000) / 1000,
			inBlock: sim.monocyte.inBlock ? sim.monocyte.inBlock() : null,
			frozen,
		};
	};

	const dev = window.xrdevice;
	const looks = {
		forward: [0, 0],
		wall: [0, -9],
		up: [0, 60],
		block: [0, -4],
		tear: [-12, 6],
	};
	const lk = looks[q.look] || (which === 3 ? looks.tear : looks.wall);
	if (dev && dev.quaternion && typeof dev.quaternion.set === 'function') {
		const qq = lookQuat(lk[0], lk[1]);
		dev.quaternion.set(qq.x, qq.y, qq.z, qq.w);
	}

	const panel = createPanel();
	scene.add(panel.mesh);
	function lines() {
		const L = sim.labels;
		if (which === 2) {
			const p = sim.plaque;
			return [
				`Scene 2 sim (dev)  age ${p.age.toFixed(1)}  stage ${p.stage}`,
				`burden ${p.burden.toFixed(2)} lumen ${p.lumenShare.toFixed(2)} station x${p.stationFactor.toFixed(2)}`,
				`time label: ${L.clockKey}  (1 s = ${L.monthsPerSecond.toFixed(0)} months while the dial runs)`,
				`monocyte: ${sim.monocyte.state.state}  swallowed ${sim.monocyte.state.swallowed}  enterF ${sim.monocyte.state.enterF.toFixed(2)}  div ${sim.monocyte.state.division.toFixed(2)}${frozen ? '  FROZEN' : ''}`,
				`red cells 1 of about ${L.Nlabel}; LDL drawn ${L.ldlDrawFactor.toFixed(0)}x`,
				'space dial  g go-in  d swallow  l leave  k skip',
			];
		}
		const st = sim.stages.state;
		return [
			`Scene 3 sim (dev)  stage ${st.stage}  T ${st.T.toFixed(2)} min`,
			`flow q ${st.q.toFixed(2)}  closed ${(st.curves.o * 100).toFixed(0)}%  caught ${st.caught}`,
			`time label: ${st.labelKey}  replay ${L.replayFactor.toFixed(1)}x  K ${L.K}`,
			`station x${L.stationFactor.toFixed(2)}  red 1 of about ${L.Nlabel}`,
			st.nextLive ? 'quiet over: next live' : sim.stages.waiting ? 'waiting: n = next stretch' : ' ',
			'space press  n next  c calm',
		];
	}

	let auto = q.auto === '1';
	let calm = false;
	function action() {
		if (which === 2) {
			const m = sim.monocyte;
			if (m.state.state === 'ARRESTED') m.goIn();
			else if (m.state.state === 'MACROPHAGE') m.swallow(-1);
			else if (m.state.state === 'STUCK_WAIT') m.leave();
			else if (!sim.age.step() && m.state.state === 'FLOWING') m.start();
		} else if (!sim.stages.press()) sim.stages.next();
	}
	const onKey = (e) => {
		const k = e.key.toLowerCase();
		if (k === ' ') action();
		else if (k === 'n' && which === 3) sim.stages.next();
		else if (k === 'g' && which === 2) sim.monocyte.goIn();
		else if (k === 'd' && which === 2) sim.monocyte.swallow(-1);
		else if (k === 'l' && which === 2) sim.monocyte.leave();
		else if (k === 'k' && which === 2) sim.monocyte.skip();
		else if (k === 'f') frozen = !frozen;
		else if (k === 'c') {
			calm = !calm;
			sim.setCalm(calm);
		}
	};
	window.addEventListener('keydown', onKey);

	const head = new THREE.Vector3();
	const headLocal = new THREE.Vector3();
	const times = new Float32Array(256);
	let nTimes = 0;
	let lastA = false;
	let panelTick = 0;
	frameHooks.push((delta) => {
		const t0 = performance.now();
		camera.getWorldPosition(head);
		headLocal.copy(head).sub(root.position);
		if (auto) {
			if (which === 3 && sim.stages.waiting) sim.stages.next();
			if (which === 2 && !sim.age.state.running && sim.age.state.mark < AGE_MARKS.length - 1) sim.age.step();
		}
		if (!frozen) sim.update(delta, headLocal);
		if (bioShared) bioShared.uHeadPos.value.copy(head);
		const c = controllers && (controllers.right || controllers.left);
		const a = !!(c && c.gamepad && c.gamepad.getButtonClickByIndex && c.gamepad.getButtonClickByIndex(XR_BUTTON_A));
		if (a && !lastA) action();
		lastA = a;
		panelTick += delta;
		if (panelTick > 0.25) {
			panelTick = 0;
			panel.draw(lines());
		}
		times[nTimes++ % times.length] = performance.now() - t0;
	});
	panel.draw(lines());

	const shaderErrors = [];
	const prev = renderer.debug.onShaderError;
	renderer.debug.onShaderError = (gl, program, vs, fs) => {
		shaderErrors.push(`${gl.getProgramInfoLog(program) || ''} ${gl.getShaderInfoLog(vs) || ''} ${gl.getShaderInfoLog(fs) || ''}`.slice(0, 600));
		console.error('[PAGE_ERROR] sim3 shader error', shaderErrors[shaderErrors.length - 1]);
	};
	let compiled = true;
	try {
		await renderer.compileAsync(scene, camera);
	} catch (err) {
		compiled = false;
		notes.push(`compile failed: ${err && err.message}`);
	}
	renderer.debug.onShaderError = prev;

	function timing() {
		const n = Math.min(nTimes, times.length);
		const a = Array.from(times.slice(0, n)).sort((x, y) => x - y);
		return n ? { frames: nTimes, p50Ms: a[n >> 1], p95Ms: a[Math.floor(0.95 * (n - 1))] } : null;
	}
	return {
		ready: Promise.resolve(compiled && shaderErrors.length === 0),
		report: () => {
			const out = {
				name: 'sim3',
				scene: which,
				tier,
				seed: sim.population.seed,
				labels: sim.labels,
				counts: Object.fromEntries(
					sim.group.children
						.flatMap((o) => (o.isMesh ? [o] : o.children.filter((c) => c.isMesh)))
						.map((o) => [o.name, o.isInstancedMesh ? o.count : o.geometry.instanceCount !== undefined && o.geometry.isInstancedBufferGeometry ? o.geometry.instanceCount : 1]),
				),
				flowDep: flowUniforms.flowDep.value.toArray(),
				simUpdate: timing(),
				shaderErrors,
				sinceStartMs: Math.round(performance.now() - started),
			};
			if (which === 2) {
				out.plaque = Object.assign({}, sim.plaque);
				out.monocyte = sim.monocyte.state.state;
				out.monoMoment = monoMoment();
				out.ldlEntered = sim.ldlSchedule.entered(sim.age.state.age);
			} else {
				const st = sim.stages.state;
				out.stage = st.stage;
				out.T = st.T;
				out.q = st.q;
				out.curves = Object.assign({}, st.curves);
				out.stageLog = st.log;
			}
			if (shotMode || q.audits === '1') {
				const t = performance.now();
				out.audits = auditLesion({ scene: which, sim, tier });
				out.auditMs = Math.round(performance.now() - t);
			}
			if (notes.length) out.notes = notes;
			return out;
		},
		dispose() {
			window.removeEventListener('keydown', onKey);
			panel.dispose();
			sim.dispose();
		},
	};
}
