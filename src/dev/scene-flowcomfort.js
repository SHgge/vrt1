/**
 * @file `?dev=flowcomfort` - device check DC-R4-01, flow comfort (owner:
 * hemodynamics-sim-engineer; T-005 step 1b; UI_RULES A.3 and K.2,
 * S1 C.4, I.3).
 *
 * Dev only: loaded by src/dev/boot.js for `?dev=flowcomfort`, never part of
 * the student build; it sends nothing to the Mac. The text on its small
 * panel is English and for the tester, not student text.
 *
 * What it shows: the still cockpit (src/core) on the still artery wall, the
 * haze, and the blood flowing at the chosen slow-motion factor with the
 * population of the chosen tier (src/sim; the real cells of src/bio, or
 * placeholder discs with `cells=placeholder` or if src/bio fails to load).
 *
 * Rows of the DC-R4-01 table (UI_RULES A.3), switched in the headset:
 *   A or X = next row, B or Y = previous row, grip = pause (calm: cells
 *   hidden, time stopped) and continue. Desktop: keys N / P / space.
 *   1 10,000x   2 5,000x   3 3,000x   4 1,000x   5 5,000x at the shoulder
 *   of the deposit (near-wall speeds x 1.37, UI-16)
 * A bar under the panel text fills in 5 minutes (one row of the check).
 *
 * Options (params.query, all optional):
 *   factor=10000|5000|3000|1000   starting row (default 5000)
 *   shoulder=1                    start on the shoulder row
 *   tier=p100|p50|p25             population tier (default p100)
 *   hull=off                      the fallback of S1 E.7: no hull lift,
 *                                 lanes cut round the eye line (for the
 *                                 "hull on and off" row)
 *   cells=bio|placeholder         cell look (default bio)
 *   look=up|forward               emulator only: head pitched 60 degrees
 *                                 up, or level (screenshots)
 *   seed=<n>                      lane-table seed (24 bits)
 *   audits=1                      run the flow audits into report() also
 *                                 outside shot mode
 *   assist=1                      arm the white-cell search assist of
 *                                 S1-04 (S1 D.5) from the start: one white
 *                                 cell is moved along its own lane, only
 *                                 while unseen, so that it passes in front
 *                                 of the seat; the panel counts the moves
 */
import * as THREE from 'three';

import {
	DEFAULT_SEED,
	DEFAULT_TIER,
	FOG_END,
	FOG_START,
	HEARTBEAT_SECONDS,
	K_DEFAULT,
	SHOULDER_SHEAR_FACTOR,
	TIERS,
	Y_EYE,
	applyFlowMotion,
	auditCockpitUnderHull,
	auditFlowAngularSpeed,
	auditFlowSteady,
	auditHeadKeepout,
	auditPopulation,
	auditWhiteAssist,
	buildFlowGeometry,
	configureFlow,
	createFlowClock,
	createFlowMesh,
	createFlowPopulation,
	createScene1Flow,
	createWhiteAssist,
	flowUniforms,
	laneChecksum,
	updateFlowUniforms,
} from '../sim/index.js';

const ROWS = [
	{ K: 10000, c: 1 },
	{ K: 5000, c: 1 },
	{ K: 3000, c: 1 },
	{ K: 1000, c: 1 },
	{ K: 5000, c: SHOULDER_SHEAR_FACTOR, shoulder: true },
];
const ROW_SECONDS = 300;
/** Blood Haze (ART_BIBLE C.3), used when src/bio does not load. */
const HAZE_FALLBACK = 0x831914;
/** Frames into the session before the wall is put 1.20 m under the eye. */
const PLACE_AFTER_FRAMES = 10;
/** How far the wall may be moved to meet the eye (UI-15: -0.10 to +0.60). */
const PLACE_MIN = -0.4;
const PLACE_MAX = 0.6;
const XR_BUTTON_A = 4;
const XR_BUTTON_B = 5;
const XR_SQUEEZE = 1;

function fmt(n) {
	return Math.round(n).toLocaleString('en-US');
}

/* ---------------- placeholder look (no src/bio) ---------------- */

/** Biconcave red-cell profile (Evans-Fung shape), nominal 7.8 um = 0.156 m. */
function rbcProfile(points) {
	const R = 0.078;
	const half = (rho) => {
		const r2 = rho * rho;
		return (
			0.5 *
			0.156 *
			Math.sqrt(Math.max(0, 1 - r2)) *
			(0.0518 + 2.0026 * r2 - 4.491 * r2 * r2)
		);
	};
	const rhos = [];
	const n = points / 2;
	for (let i = 0; i < n; i++)
		rhos.push(Math.sin((Math.PI / 2) * (i / (n - 1))) * 0.985);
	const out = [];
	for (let i = 0; i < n; i++)
		out.push(new THREE.Vector2(rhos[i] * R, -Math.max(0.004, half(rhos[i]))));
	for (let i = n - 1; i >= 0; i--)
		out.push(new THREE.Vector2(rhos[i] * R, Math.max(0.004, half(rhos[i]))));
	out[0].x = 0;
	out[out.length - 1].x = 0;
	return out;
}

/** 12-triangle flat hexagonal bicone. */
function lowDisc(radius, halfThick) {
	const pos = [0, halfThick, 0, 0, -halfThick, 0];
	for (let i = 0; i < 6; i++) {
		const a = (i / 6) * Math.PI * 2;
		pos.push(Math.cos(a) * radius, 0, Math.sin(a) * radius);
	}
	const idx = [];
	for (let i = 0; i < 6; i++) {
		const a = 2 + i;
		const b = 2 + ((i + 1) % 6);
		idx.push(0, b, a, 1, a, b);
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setIndex(idx);
	g.computeVertexNormals();
	return g;
}

function placeholderGeometry(group) {
	if (group.kind === 'red') {
		if (group.level === 'full')
			return new THREE.LatheGeometry(rbcProfile(10), 16);
		if (group.level === 'medium')
			return new THREE.LatheGeometry(rbcProfile(6), 10);
		return lowDisc(0.078, 0.025);
	}
	if (group.kind === 'platelet') {
		if (group.level === 'detailed') {
			const pts = [];
			for (let i = 0; i <= 3; i++) {
				const t = -Math.PI / 2 + (Math.PI * i) / 3;
				pts.push(
					new THREE.Vector2(
						Math.max(1e-4, Math.cos(t) * 0.036),
						Math.sin(t) * 0.01,
					),
				);
			}
			return new THREE.LatheGeometry(pts, 8);
		}
		const g = new THREE.OctahedronGeometry(1, 0);
		g.scale(0.036, 0.01, 0.036);
		return g;
	}
	return new THREE.IcosahedronGeometry(0.083, 2);
}

const PLACEHOLDER_COLORS = {
	red: 0xd98b6a,
	platelet: 0xbdb9b0,
	white: 0xdad9d2,
};

function placeholderMaterial(group) {
	const m = new THREE.MeshLambertMaterial({
		color: PLACEHOLDER_COLORS[group.kind],
	});
	m.name = `DevFlow_${group.kind}_${group.level}`;
	return m;
}

/** Still placeholder wall: the inside of the 60 m tube, paved. */
function placeholderWall() {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 512;
	const ctx = canvas.getContext('2d');
	ctx.fillStyle = '#d9cfc0';
	ctx.fillRect(0, 0, 512, 512);
	ctx.strokeStyle = '#a99c8e';
	ctx.lineWidth = 6;
	// Lining cells elongated along the flow: canvas v runs along the axis.
	for (let col = 0; col < 8; col++)
		for (let row = 0; row < 3; row++) {
			const x = (col + 0.5) * 64;
			const y = ((row + (col % 2) * 0.5) / 3) * 512;
			ctx.beginPath();
			ctx.ellipse(x, y, 26, 76, 0, 0, Math.PI * 2);
			ctx.stroke();
		}
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
	tex.anisotropy = 4;
	tex.repeat.set((2 * Math.PI * 30) / 4, 48 / 4);
	const R = 30 / Math.cos(Math.PI / 128);
	const geo = new THREE.CylinderGeometry(R, R, 48, 128, 1, true);
	geo.rotateZ(Math.PI / 2);
	const mat = new THREE.MeshLambertMaterial({ map: tex, side: THREE.BackSide });
	mat.name = 'DevFlow_WallMaterial';
	const mesh = new THREE.Mesh(geo, mat);
	mesh.name = 'Artery_Wall_Placeholder';
	mesh.position.y = 30;
	return mesh;
}

/* ---------------- src/bio look ---------------- */

async function loadBio() {
	const [haze, lighting, wall] = await Promise.all([
		import('../bio/haze.js'),
		import('../bio/lighting.js'),
		import('../bio/wall.js'),
	]);
	return { haze, lighting, wall };
}

/* ---------------- tester panel ---------------- */

function createPanel() {
	const canvas = document.createElement('canvas');
	canvas.width = 1024;
	canvas.height = 400;
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	const mat = new THREE.MeshBasicMaterial({
		map: tex,
		toneMapped: false,
		fog: false,
	});
	mat.name = 'DevFlow_PanelMaterial';
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.156), mat);
	mesh.name = 'DevFlow_Panel';
	// Lower left of the view, 0.85 m from E, inside the hull ridge.
	const yaw = (-27 * Math.PI) / 180;
	mesh.position.set(0.85 * Math.sin(yaw), 1.0, -0.85 * Math.cos(yaw));
	mesh.lookAt(0, Y_EYE, 0);
	const barGeo = new THREE.PlaneGeometry(0.36, 0.008);
	barGeo.translate(0.18, 0, 0);
	const barMat = new THREE.MeshBasicMaterial({
		color: 0x62d6e8,
		toneMapped: false,
		fog: false,
	});
	const bar = new THREE.Mesh(barGeo, barMat);
	bar.name = 'DevFlow_PanelBar';
	bar.position.set(-0.18, -0.066, 0.001);
	bar.scale.x = 0.0001;
	mesh.add(bar);
	const ctx = canvas.getContext('2d');
	return {
		mesh,
		bar,
		barMat,
		draw(lines) {
			ctx.fillStyle = '#141a20';
			ctx.fillRect(0, 0, canvas.width, canvas.height);
			ctx.fillStyle = '#e8eef2';
			ctx.font = '500 40px sans-serif';
			ctx.textBaseline = 'top';
			lines.forEach((line, i) =>
				ctx.fillText(line, 24, 16 + i * 52, canvas.width - 48),
			);
			tex.needsUpdate = true;
		},
		dispose() {
			tex.dispose();
			mat.dispose();
			barMat.dispose();
		},
	};
}

/**
 * @param {object} globals
 * @param {Array<(delta: number) => void>} frameHooks
 * @param {{ params: object }} options
 */
export async function startDevScene(globals, frameHooks, options) {
	const { scene, camera, renderer, controllers } = globals;
	const q = (options.params && options.params.query) || {};
	const started = performance.now();
	const notes = [];
	const tier = TIERS[q.tier] ? q.tier : DEFAULT_TIER;
	const hull = q.hull !== 'off';
	const seed =
		Number.isFinite(Number(q.seed)) && q.seed !== undefined
			? Number(q.seed)
			: DEFAULT_SEED;
	let rowIndex = ROWS.findIndex((r) => !r.shoulder && r.K === Number(q.factor));
	if (rowIndex < 0)
		rowIndex = ROWS.findIndex((r) => r.K === K_DEFAULT && !r.shoulder);
	if (q.shoulder === '1') rowIndex = ROWS.length - 1;
	const shotMode = !!(options.params && options.params.shot);

	// Population and clock (src/sim): built below, with the look.
	const startK = ROWS[rowIndex].K / ROWS[rowIndex].c;
	let pop;
	let clock;
	let assist;

	// Hide what does not belong in this check (dev only, nothing removed).
	const launchPanel = scene.getObjectByName('UI_LaunchPanel');
	if (launchPanel) launchPanel.visible = false;

	const root = new THREE.Group();
	root.name = 'DevFlow_Root';
	scene.add(root);

	// Cells and wall: src/bio if it loads, else placeholders.
	let bio = null;
	if (q.cells !== 'placeholder') {
		try {
			bio = await loadBio();
		} catch (err) {
			notes.push(
				`src/bio did not load, placeholders used: ${err && err.message}`,
			);
		}
	}
	const meshes = [];
	let wallStats = null;
	if (bio) {
		if (bio.haze.installHazeChunks) bio.haze.installHazeChunks();
		scene.fog = bio.haze.createHazeFog();
		scene.background = scene.fog.color.clone();
		const wall = bio.wall.createWall();
		root.add(wall.group);
		wallStats = wall.stats;
		// The same helper the lesson's Scene 1 uses (src/sim/scene1-flow.js).
		const flow = createScene1Flow({ tier, seed, hull, K: startK });
		pop = flow.population;
		clock = flow.clock;
		assist = flow.assist;
		root.add(flow.group);
		meshes.push(...flow.meshes);
	} else {
		pop = createFlowPopulation({ tier, scene: 1, seed, hull });
		configureFlow({ seed: pop.seed, hull, nearFade: true, uiKeepout: true });
		clock = createFlowClock({ K: startK });
		assist = createWhiteAssist(pop, clock);
		scene.fog = new THREE.Fog(HAZE_FALLBACK, FOG_START, FOG_END);
		scene.background = new THREE.Color(HAZE_FALLBACK);
		notes.push(
			'placeholder look: stock depth fog, not the radial haze of src/bio',
		);
		root.add(placeholderWall());
		for (const group of pop.groups) {
			const material = placeholderMaterial(group);
			const size = group.level === 'lymphocyte' ? 6.5 / 8.3 : 1;
			applyFlowMotion(material, { kind: group.kind, size, deform: true });
			const mesh = createFlowMesh(
				buildFlowGeometry(placeholderGeometry(group), group),
				material,
				group,
			);
			root.add(mesh);
			meshes.push(mesh);
		}
	}
	configureFlow({ shoulder: ROWS[rowIndex].c });
	const bioShared = bio && bio.lighting.BIO_SHARED;

	// Tester panel.
	const panel = createPanel();
	scene.add(panel.mesh);
	let paused = false;
	let rowSeconds = 0;
	function redraw() {
		const row = ROWS[rowIndex];
		const beatMin = Math.round((HEARTBEAT_SECONDS * row.K) / 60);
		panel.draw([
			'DC-R4-01 flow comfort (dev check)',
			`Row ${rowIndex + 1} of ${ROWS.length}: time ${fmt(row.K)}x slower${row.shoulder ? ', shoulder x1.37' : ''}`,
			`Red cells: 1 of about ${fmt(pop.labels.Nlabel)} shown (${tier.toUpperCase()})`,
			`One heartbeat = ${beatMin} min here. Hull ${hull ? 'on' : 'OFF'}.`,
			paused
				? 'PAUSED - press grip to continue'
				: 'A/X next row   B/Y back   grip pause',
			q.assist === '1'
				? `White-cell assist ON: ${assist.state.hops} moves (${assist.state.last})`
				: 'Last minute of each row: look UP.',
		]);
	}
	function setRow(i) {
		rowIndex = (i + ROWS.length) % ROWS.length;
		const row = ROWS[rowIndex];
		// Speed changes are ramped over 1 s (S1 G.4); the shoulder factor
		// scales the near-wall speed exactly like a lower K (C.7).
		clock.setK(row.K / row.c);
		configureFlow({ shoulder: row.c });
		rowSeconds = 0;
		redraw();
	}
	function setPaused(on) {
		paused = on;
		clock.setRunning(!on);
		for (const m of meshes) m.visible = !on;
		redraw();
	}
	if (q.assist === '1') assist.arm(true);
	redraw();

	// Desktop keys (dev convenience).
	const onKey = (e) => {
		if (e.key === 'n' || e.key === 'N') setRow(rowIndex + 1);
		else if (e.key === 'p' || e.key === 'P') setRow(rowIndex - 1);
		else if (e.key === ' ') setPaused(!paused);
	};
	window.addEventListener('keydown', onKey);

	// Emulator head direction for screenshots.
	const dev = window.xrdevice;
	if (dev && dev.quaternion && typeof dev.quaternion.set === 'function') {
		if (q.look === 'up') dev.quaternion.set(0.5, 0, 0, 0.8660254);
		else if (q.look === 'forward') dev.quaternion.set(0, 0, 0, 1);
	}

	// Per-frame work: clock, two uniforms, input; no allocation.
	const head = new THREE.Vector3();
	const headLocal = new THREE.Vector3();
	const gaze = new THREE.Vector3();
	let assistHops = 0;
	const times = new Float32Array(256);
	let timeCount = 0;
	let presentFrames = 0;
	let placed = false;
	let placedOffset = null;
	let barTick = 0;
	function pressed(hand, index) {
		const c = controllers[hand];
		return !!(c && c.gamepad && c.gamepad.getButtonClickByIndex(index));
	}
	frameHooks.push((delta) => {
		const t0 = performance.now();
		if (renderer.xr.isPresenting && !placed) {
			presentFrames++;
			if (presentFrames >= PLACE_AFTER_FRAMES) {
				camera.getWorldPosition(head);
				const off = Math.min(PLACE_MAX, Math.max(PLACE_MIN, head.y - Y_EYE));
				root.position.y = off;
				root.updateMatrixWorld(true);
				placedOffset = off;
				placed = true;
			}
		}
		const G = clock.update(delta);
		camera.getWorldPosition(head);
		headLocal.copy(head).sub(root.position);
		updateFlowUniforms(G, headLocal);
		if (assist.state.armed) {
			camera.getWorldDirection(gaze);
			assist.update(delta, headLocal, gaze);
			if (assist.state.hops !== assistHops) {
				assistHops = assist.state.hops;
				redraw();
			}
		}
		if (bioShared) bioShared.uHeadPos.value.copy(head);
		if (pressed('left', XR_BUTTON_A) || pressed('right', XR_BUTTON_A))
			setRow(rowIndex + 1);
		if (pressed('left', XR_BUTTON_B) || pressed('right', XR_BUTTON_B))
			setRow(rowIndex - 1);
		if (pressed('left', XR_SQUEEZE) || pressed('right', XR_SQUEEZE))
			setPaused(!paused);
		if (!paused) rowSeconds += Math.min(delta, 0.1);
		barTick += delta;
		if (barTick >= 1) {
			barTick = 0;
			const f = Math.min(1, rowSeconds / ROW_SECONDS);
			panel.bar.scale.x = Math.max(0.0001, f);
			panel.barMat.color.setHex(f >= 1 ? 0x7ad67a : 0x62d6e8);
		}
		times[timeCount % times.length] = performance.now() - t0;
		timeCount++;
	});

	// Compile every program now: nothing compiles in the headset.
	const shaderErrors = [];
	const previousOnError = renderer.debug.onShaderError;
	renderer.debug.onShaderError = (gl, program, vs, fs) => {
		shaderErrors.push(
			`${gl.getProgramInfoLog(program) || ''} ${gl.getShaderInfoLog(vs) || ''} ${gl.getShaderInfoLog(fs) || ''}`.slice(
				0,
				600,
			),
		);
		console.error(
			'[PAGE_ERROR] flowcomfort shader error',
			shaderErrors[shaderErrors.length - 1],
		);
	};
	let compiled = true;
	try {
		await renderer.compileAsync(scene, camera);
	} catch (err) {
		compiled = false;
		notes.push(`compile failed: ${err && err.message}`);
	}
	renderer.debug.onShaderError = previousOnError;
	const buildMs = Math.round(performance.now() - started);

	function cockpitParts() {
		const parts = [];
		const cockpit = scene.getObjectByName('Cockpit_Root');
		if (!cockpit) return parts;
		cockpit.updateMatrixWorld(true);
		const v = new THREE.Vector3();
		cockpit.traverse((obj) => {
			if (!obj.isMesh || !obj.visible || obj.userData.uiShell) return;
			let shown = true;
			for (let p = obj.parent; p; p = p.parent)
				if (!p.visible || p.userData.uiShell) shown = false;
			if (!shown) return;
			const pos = obj.geometry.attributes.position;
			const out = new Float32Array(pos.count * 3);
			for (let i = 0; i < pos.count; i++) {
				v.fromBufferAttribute(pos, i)
					.applyMatrix4(obj.matrixWorld)
					.sub(root.position);
				out[3 * i] = v.x;
				out[3 * i + 1] = v.y;
				out[3 * i + 2] = v.z;
			}
			parts.push({ name: obj.name, positions: out });
		});
		return parts;
	}

	function timing() {
		const n = Math.min(timeCount, times.length);
		const a = Array.from(times.slice(0, n)).sort((x, y) => x - y);
		const at = (p) =>
			n
				? Math.round(a[Math.min(n - 1, Math.floor(p * n))] * 1000) / 1000
				: null;
		return { frames: timeCount, p50Ms: at(0.5), p95Ms: at(0.95) };
	}

	return {
		ready: Promise.resolve(compiled && shaderErrors.length === 0),
		report: () => {
			const row = ROWS[rowIndex];
			const out = {
				name: 'flowcomfort',
				look: bio ? 'bio' : 'placeholder',
				tier,
				hull,
				seed: pop.seed,
				row: rowIndex + 1,
				K: row.K,
				shoulder: !!row.shoulder,
				G: Math.round(clock.state.G * 1000) / 1000,
				N: Math.round(pop.labels.N * 10) / 10,
				Nlabel: pop.labels.Nlabel,
				classAArea: Math.round(pop.labels.classAArea * 1000) / 1000,
				instances: Object.fromEntries(pop.groups.map((g) => [g.name, g.count])),
				lanes: {
					red: pop.table.counts.red,
					platelets: pop.table.counts.platelets,
					whites: pop.table.counts.whites,
				},
				laneStats: pop.table.stats,
				checksum: laneChecksum(pop),
				buildMs,
				laneBuildMs: Math.round(pop.buildMs * 10) / 10,
				wall: wallStats,
				placedOffset,
				simUpdate: timing(),
				whiteAssist: {
					armed: assist.state.armed,
					hops: assist.state.hops,
					last: assist.state.last,
					laneId: assist.state.laneId,
					sIn: assist.state.sIn,
					sOut: assist.state.sOut,
					sNominal: assist.state.sNominal,
					timetable: assist.timetable(row.K / row.c),
				},
				uniformsHead: flowUniforms.flowHead.value
					.toArray()
					.map((x) => Math.round(x * 1000) / 1000),
				shaderErrors,
				sinceStartMs: Math.round(performance.now() - started),
			};
			if (notes.length) out.notes = notes;
			if (shotMode || q.audits === '1') {
				const t = performance.now();
				out.audits = {
					population: auditPopulation(pop),
					flowAngularSpeed: auditFlowAngularSpeed(pop, { K: row.K, c: row.c }),
					flowSteady: auditFlowSteady(pop, { K: row.K, c: row.c }),
					headKeepout: auditHeadKeepout(pop, {}),
					cockpitUnderHull: auditCockpitUnderHull(cockpitParts()),
					whiteAssist: auditWhiteAssist(pop, { K: row.K / row.c }),
				};
				out.auditMs = Math.round(performance.now() - t);
			}
			return out;
		},
		dispose() {
			window.removeEventListener('keydown', onKey);
			panel.dispose();
		},
	};
}
