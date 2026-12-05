/**
 * @file `?dev=u01-sim` - the Update 01 simulation on its own (owner:
 * hemodynamics-sim-engineer; T-007 Wave B1). Dev only (contract:
 * src/dev/scene-blank.js); the panel text is English for the tester, not
 * student text.
 *
 * Shows, in the room's place (cut face at 1.55 m, elevation +3): a DEV
 * stand-in of the cutaway's channel (drawn from the sim's own profile;
 * the real model is src/bio's Model_Cutaway), the model's enlarged cells
 * on the existing cell programs (shared chunk, mode 1), the fragment of
 * S3-12 as a dev sphere, the lens's cells in a dev barrel (mode 2) at the
 * station pressed, and two dev spheres for the hearts squeezing on the
 * cardiac driver's phase.
 *
 * Options (params.query):
 *   state=<name>    MODEL_STATES: age15 age25 age35 age45 age55 today crack
 *                   paleClot redClot blocked fragment healed wire balloon
 *                   stent restored build (default today)
 *   age=<years>     age on the U01 schedule (overrides the state's age)
 *   t=<seconds>     shown model time after the layout (default 20)
 *   lens=<station>  upstream cap throat after downstream clot: open the lens
 *                   (cap = the section view, with a DEV stand-in of the
 *                   art's section patch drawn to LENS_SECTION)
 *   lt=<seconds>    lens time after opening (default 6)
 *   lensx=<m>       model x of the lens spot (default the station's)
 *   lensonly=1      the lens fills the view (closer camera; for captures)
 *   agerun=1        an age run plays (model.setAgeRun: strip time-lapse)
 *   frag=<seconds>  start the fragment (state fragment) and run it
 *   lapse=0|1       fragment lapse off / on (default auto)
 *   true=1          «Бодит цус»: cells hidden
 *   heart=a|c|cr|d  heart state; stairs=1; beat=<k>; tb=<s into the beat>
 *   spots=1         the S3-12 spots on the patient heart
 *   seed=<n>, k=<count scale>
 *   freeze=0        let the clocks run (default: frozen after the seek in
 *                   shot mode, so a capture is reproducible)
 * Keys: space next state; l next lens station; t true blood; c calm;
 * s stairs; h next heart state; f fragment; r run / freeze.
 */
import * as THREE from 'three';

import {
	DEFAULT_SEED,
	LENS,
	LENS_SECTION,
	MODEL_FRAME,
	MODEL_LUMEN_R,
	MODEL_STATES,
	MODEL_STATIONS,
	MODEL_VIEW_DISTANCE,
	Y_EYE,
	createCardiacDriver,
	createCutawayFlow,
	createLensFlow,
	modelSpeeds,
	selftestU01,
	xOfXi,
} from '../sim/index.js';

const STATE_ORDER = Object.keys(MODEL_STATES);
const STATION_ORDER = ['upstream', 'cap', 'throat', 'after', 'downstream', 'clot'];
const HEART_ORDER = ['a', 'c', 'cr', 'd'];
const DEG = Math.PI / 180;

function createPanel() {
	const canvas = document.createElement('canvas');
	canvas.width = 1024;
	canvas.height = 420;
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false });
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.18), mat);
	mesh.name = 'DevU01_Panel';
	mesh.position.set(0, 0.86, -0.75);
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
			ctx.font = '500 32px sans-serif';
			ctx.textBaseline = 'top';
			lines.forEach((l, i) => ctx.fillText(l, 18, 12 + i * 44, canvas.width - 36));
			tex.needsUpdate = true;
		},
		dispose() {
			tex.dispose();
			mat.dispose();
			mesh.geometry.dispose();
		},
	};
}

/** DEV stand-in of the cut model: the inner lumen surface of the far half
 *  and the two wall bands on the cut face, from the sim's profile. */
function createStandIn() {
	const NX = 96;
	const NA = 24;
	const lumen = new THREE.BufferGeometry();
	const pos = new Float32Array(NX * (NA + 1) * 3);
	const col = new Float32Array(NX * (NA + 1) * 3);
	const idx = [];
	for (let i = 0; i < NX - 1; i++)
		for (let j = 0; j < NA; j++) {
			const a = i * (NA + 1) + j;
			const b = a + NA + 1;
			idx.push(a, b, a + 1, b, b + 1, a + 1);
		}
	lumen.setIndex(idx);
	lumen.setAttribute('position', new THREE.BufferAttribute(pos, 3));
	lumen.setAttribute('color', new THREE.BufferAttribute(col, 3));
	const lumenMesh = new THREE.Mesh(lumen, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false }));
	lumenMesh.name = 'DevU01_Lumen';
	const face = new THREE.BufferGeometry();
	const fpos = new Float32Array(NX * 4 * 3);
	const fcol = new Float32Array(NX * 4 * 3);
	const fidx = [];
	for (let i = 0; i < NX - 1; i++)
		for (const band of [0, 2]) {
			const a = i * 4 + band;
			const b = a + 4;
			fidx.push(a, b, a + 1, b, b + 1, a + 1);
		}
	face.setIndex(fidx);
	face.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
	face.setAttribute('color', new THREE.BufferAttribute(fcol, 3));
	const faceMesh = new THREE.Mesh(face, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false }));
	faceMesh.name = 'DevU01_CutFace';
	const milk = new THREE.Color(0xede6da);
	const wall = new THREE.Color(0xc98c86);
	const fat = new THREE.Color(0xe6cf96);
	const tmp = new THREE.Color();
	return {
		meshes: [lumenMesh, faceMesh],
		update(model) {
			const wallT = 0.75 * 0.04; // 0.75 mm x 40 (F-031)
			for (let i = 0; i < NX; i++) {
				const x = MODEL_FRAME.xStart + ((MODEL_FRAME.xEnd - MODEL_FRAME.xStart) * i) / (NX - 1);
				const RL = model.lumenAt(x);
				const u = (x - model.profile.xStart) / model.profile.xStep;
				const k0 = Math.max(0, Math.min(63, Math.floor(u)));
				const iel = model.profile.tabIel[k0] * MODEL_LUMEN_R;
				const yc = MODEL_LUMEN_R - RL;
				for (let j = 0; j <= NA; j++) {
					const fi = (Math.PI * j) / NA;
					const o = (i * (NA + 1) + j) * 3;
					pos[o] = x;
					pos[o + 1] = yc + RL * Math.cos(fi);
					pos[o + 2] = -RL * Math.sin(fi);
					const shade = 0.55 + 0.45 * Math.sin(fi * 0.5 + 0.3);
					tmp.copy(milk).multiplyScalar(shade);
					col[o] = tmp.r;
					col[o + 1] = tmp.g;
					col[o + 2] = tmp.b;
				}
				// Cut face: upper wall band; lower band (plaque + wall).
				const f = i * 12;
				const yTopIn = MODEL_LUMEN_R;
				const yLowIn = yc - RL;
				const yLowOut = -iel - wallT;
				const rows = [yTopIn, yTopIn + wallT, yLowOut, yLowIn];
				for (let r = 0; r < 4; r++) {
					fpos[f + 3 * r] = x;
					fpos[f + 3 * r + 1] = rows[r];
					fpos[f + 3 * r + 2] = 0.001;
					const c = r < 2 ? wall : yLowIn - yLowOut > wallT * 1.2 ? fat : wall;
					fcol[f + 3 * r] = c.r;
					fcol[f + 3 * r + 1] = c.g;
					fcol[f + 3 * r + 2] = c.b;
				}
			}
			lumen.attributes.position.needsUpdate = true;
			lumen.attributes.color.needsUpdate = true;
			face.attributes.position.needsUpdate = true;
			face.attributes.color.needsUpdate = true;
			lumen.computeBoundingSphere();
			face.computeBoundingSphere();
		},
		dispose() {
			lumen.dispose();
			face.dispose();
			lumenMesh.material.dispose();
			faceMesh.material.dispose();
		},
	};
}

/** Points of the part of a circle of radius R between heights y0 < y1. */
function circleBand(R, y0, y1, n = 24) {
	const pts = [];
	const a0 = Math.asin(Math.max(-1, Math.min(1, y0 / R)));
	const a1 = Math.asin(Math.max(-1, Math.min(1, y1 / R)));
	for (let i = 0; i <= n; i++) {
		const a = a0 + ((a1 - a0) * i) / n;
		pts.push(new THREE.Vector2(R * Math.cos(a), R * Math.sin(a)));
	}
	for (let i = 0; i <= n; i++) {
		const a = a1 + ((a0 - a1) * i) / n;
		pts.push(new THREE.Vector2(-R * Math.cos(a), R * Math.sin(a)));
	}
	return new THREE.Shape(pts);
}

/** DEV stand-in of the art's cap-station section patch (LENS_SECTION):
 *  the cut face at zFace (cap band over the core edge) and the floor (the
 *  cap's lumen surface) back to the barrel's back. */
function createDevSection() {
	const S = LENS_SECTION;
	const R = S.openingR;
	const g = new THREE.Group();
	g.name = 'DevU01_LensSection';
	const capMat = new THREE.MeshBasicMaterial({ color: 0xe8e0d2, fog: false });
	const coreMat = new THREE.MeshBasicMaterial({ color: 0xe2c77e, fog: false });
	const cap = new THREE.Mesh(new THREE.ShapeGeometry(circleBand(R, S.yCapBase, S.ySurface)), capMat);
	const core = new THREE.Mesh(new THREE.ShapeGeometry(circleBand(R, -R + 1e-4, S.yCapBase)), coreMat);
	cap.position.z = S.zFace;
	core.position.z = S.zFace;
	const w = 2 * Math.sqrt(R * R - S.ySurface * S.ySurface);
	const zBack = -LENS.depth;
	const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, S.zFace - zBack), new THREE.MeshBasicMaterial({ color: 0xd8cfbf, fog: false }));
	floor.rotation.x = -Math.PI / 2;
	floor.position.set(0, S.ySurface, (S.zFace + zBack) / 2);
	g.add(cap, core, floor);
	return g;
}

/** DEV barrel of the lens: back disc (the wall patch), tube, rim. */
function createDevBarrel() {
	const g = new THREE.Group();
	g.name = 'DevU01_Barrel';
	const R = LENS.openingR;
	const back = new THREE.Mesh(new THREE.CircleGeometry(R, 48), new THREE.MeshBasicMaterial({ color: 0xd9cfc2, fog: false }));
	back.position.z = LENS.wallZ - 0.0005;
	const tube = new THREE.Mesh(
		new THREE.CylinderGeometry(R, R, LENS.depth, 48, 1, true),
		new THREE.MeshBasicMaterial({ color: 0x5a110e, side: THREE.BackSide, fog: false }),
	);
	tube.rotation.x = Math.PI / 2;
	tube.position.z = -LENS.depth / 2;
	const rim = new THREE.Mesh(new THREE.RingGeometry(R, R + 0.012, 48), new THREE.MeshBasicMaterial({ color: 0x9aa0a6, fog: false }));
	g.add(back, tube, rim);
	g.userData.back = back;
	return g;
}

export async function startDevScene(globals, frameHooks, options) {
	const { scene, camera, renderer } = globals;
	const q = (options.params && options.params.query) || {};
	const shotMode = !!(options.params && options.params.shot);
	const started = performance.now();
	const notes = [];
	const seed = q.seed !== undefined && Number.isFinite(Number(q.seed)) ? Number(q.seed) : DEFAULT_SEED;
	const k = Number(q.k) > 0 ? Number(q.k) : 1;
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;
	scene.background = new THREE.Color(0x2c2a2e);
	scene.fog = new THREE.Fog(0x2c2a2e, 60, 120);

	const root = new THREE.Group();
	root.name = 'DevU01_Root';
	scene.add(root);
	const eye = new THREE.Vector3(0, Y_EYE, 0);

	const model = createCutawayFlow({ seed, k });
	model.placeInRoom(eye);
	root.add(model.group);
	const standIn = createStandIn();
	for (const m of standIn.meshes) model.group.add(m);
	const fragMesh = new THREE.Mesh(
		new THREE.IcosahedronGeometry(1, 1),
		new THREE.MeshBasicMaterial({ color: 0xbdb5a8, fog: false }),
	);
	fragMesh.name = 'DevU01_Fragment';
	model.group.add(fragMesh);

	const lens = createLensFlow({ cutaway: model, seed, k });
	const lensNode = new THREE.Group();
	lensNode.name = 'DevU01_LensNode';
	const devSection = createDevSection();
	const devBarrel = createDevBarrel();
	lensNode.add(devBarrel, devSection, lens.group);
	root.add(lensNode);

	const heart = createCardiacDriver({ ownClock: true });
	const hearts = [-16.5, 16.5].map((yaw, i) => {
		const m = new THREE.Mesh(
			new THREE.SphereGeometry(0.13, 32, 16),
			new THREE.MeshBasicMaterial({ color: i ? 0x8e3a2f : 0x9a4436, fog: false }),
		);
		m.name = i ? 'DevU01_HeartPatient' : 'DevU01_HeartHealthy';
		m.position.set(1.8 * Math.sin(yaw * DEG), Y_EYE + 0.05, -1.8 * Math.cos(yaw * DEG));
		root.add(m);
		return m;
	});

	// Starting state from the URL.
	let stateName = MODEL_STATES[q.state] ? q.state : 'today';
	const t = q.t !== undefined ? Number(q.t) : 20;
	model.seek(stateName, { t, age: q.age !== undefined ? Number(q.age) : undefined });
	if (q.true === '1') model.setTrueBlood(true);
	if (q.agerun === '1') model.setAgeRun(true);
	if (q.frag !== undefined) {
		if (stateName !== 'fragment') {
			stateName = 'fragment';
			model.seek('fragment', { t });
		}
		const lapse = q.lapse === '1' ? true : q.lapse === '0' ? false : 'auto';
		model.fragment.start({ lapse });
		const secs = Number(q.frag) || 0;
		for (let s = 0; s < secs; s += 1 / 90) model.update(Math.min(1 / 90, secs - s));
	}
	let stationIdx = STATION_ORDER.indexOf(q.lens);
	function placeLens() {
		if (stationIdx < 0) {
			lens.close();
			lensNode.visible = false;
			return;
		}
		const name = STATION_ORDER[stationIdx];
		const p = model.stationPoint(name, {});
		const yaw = Math.max(-5, Math.min(5, Math.atan2(p.x, MODEL_VIEW_DISTANCE) / DEG));
		const el = 3.5 * DEG;
		lensNode.position.set(
			eye.x + LENS.distance * Math.cos(el) * Math.sin(yaw * DEG),
			eye.y + LENS.distance * Math.sin(el),
			eye.z - LENS.distance * Math.cos(el) * Math.cos(yaw * DEG),
		);
		lensNode.lookAt(eye);
		lensNode.visible = true;
		lens.open(name, { x: q.lensx !== undefined ? Number(q.lensx) : undefined });
		lens.seek(q.lt !== undefined ? Number(q.lt) : 6);
		devSection.visible = lens.state.section;
		// The en face wall patch stand-in; in section the lumen's back is
		// the barrel's Blood Haze (the art's housing).
		devBarrel.userData.back.visible = !lens.state.section;
	}
	placeLens();
	let heartIdx = Math.max(0, HEART_ORDER.indexOf(q.heart));
	heart.setHeartState(HEART_ORDER[heartIdx]);
	if (q.spots === '1') heart.setSpots(true);
	if (q.stairs === '1') heart.setStairs(true);
	heart.seekBeat(Number(q.beat) || (q.stairs === '1' ? 12 : 0), q.tb !== undefined ? Number(q.tb) : 0.16);
	standIn.update(model);

	const dev = window.xrdevice;
	if (dev && dev.quaternion && typeof dev.quaternion.set === 'function') {
		const qq = new THREE.Quaternion().setFromEuler(new THREE.Euler(2 * DEG, 0, 0, 'YXZ'));
		dev.quaternion.set(qq.x, qq.y, qq.z, qq.w);
	}
	if (q.lensonly === '1' && stationIdx >= 0) {
		// Capture aid: the camera on the lens axis, 0.55 m from the rim
		// (the lens is drawn as from E, only larger in the frame).
		const p = lensNode.position.clone();
		const dir = eye.clone().sub(p).normalize();
		camera.position.copy(p).addScaledVector(dir, 0.55);
		camera.lookAt(p);
		camera.updateMatrixWorld(true);
	}

	const panel = createPanel();
	scene.add(panel.mesh);
	let selftest = null;
	try {
		// Its own objects (materials off): the scene's state is untouched.
		selftest = selftestU01({ seed });
	} catch (err) {
		notes.push(`selftest threw: ${err && err.message}`);
	}
	function lines() {
		const st = model.state;
		const sp = modelSpeeds(model);
		const L = model.labels;
		const hs = heart.state;
		const ls = lens.state;
		return [
			`U01 sim (dev)  state ${st.name}  age ${model.params.age}  q ${st.q.toFixed(2)}  K ${L.Klabel}  key ${L.key}`,
			`model 40x  N ${L.CN} (cells drawn ${L.drawnRedMm.toFixed(1)} mm)  narrowing ${(sp.narrowing * 100).toFixed(0)} %`,
			`centre ${sp.healthyCentreMmS.toFixed(1)} mm/s, throat x${sp.throatRatio.toFixed(1)} = ${sp.throatCentreDegS.toFixed(1)} deg/s`,
			ls.open
				? `lens ${ls.station} (${ls.section ? 'section' : 'en face'}): ${lens.labels.magnificationLabel}x  K ${lens.labels.Klabel}  1/${lens.labels.Nlabel}  ratio ${ls.ratio.toFixed(2)}${ls.eddy ? '  turns back' : ''}`
				: 'lens closed',
			`strip time: ${L.timeMode}${L.timeMode === 'ageLapse' ? ` (${L.ageLapse.monthsPerSecond.toFixed(0)} months / s)` : L.timeMode === 'slow' ? ` (${L.Klabel}x slower)` : ''}`,
			`fragment ${model.fragment.state.phase}  x ${model.fragment.state.s.toFixed(3)}  white in view ${st.whiteInView ? 1 : 0}`,
			`heart (${hs.heartState}${hs.stairs ? '+stairs' : ''}) ${hs.rate.toFixed(0)}/min beat ${hs.beatIndex} squeeze ${hs.ventricular.toFixed(2)} LAD ${heart.hearts.patient.uniforms.uContract.value.x.toFixed(2)}`,
			selftest ? `selftest ${selftest.results.filter((r) => r.pass).length}/${selftest.results.length}${selftest.failed.length ? ' FAIL ' + selftest.failed.join(',') : ''}` : 'selftest n/a',
			'space state  l lens  t true  c calm  s stairs  h heart  f frag  r run',
		];
	}

	let frozen = q.freeze === '1' || (shotMode && q.freeze !== '0');
	let calm = false;
	let lastKey = '';
	const onKey = (e) => {
		const key = e.key.toLowerCase();
		if (key === ' ') {
			stateName = STATE_ORDER[(STATE_ORDER.indexOf(stateName) + 1) % STATE_ORDER.length];
			model.seek(stateName, { t: 5 });
			standIn.update(model);
		} else if (key === 'l') {
			stationIdx = stationIdx + 1 >= STATION_ORDER.length ? -1 : stationIdx + 1;
			placeLens();
		} else if (key === 't') model.setTrueBlood(!model.state.trueBlood);
		else if (key === 'c') {
			calm = !calm;
			model.setCalm(calm);
			lens.setCalm(calm);
			heart.setFrozen(calm);
		} else if (key === 's') heart.setStairs(!heart.state.stairs);
		else if (key === 'h') {
			heartIdx = (heartIdx + 1) % HEART_ORDER.length;
			heart.setHeartState(HEART_ORDER[heartIdx]);
		} else if (key === 'f') {
			if (stateName !== 'fragment') {
				stateName = 'fragment';
				model.seek('fragment', { t: 5 });
				standIn.update(model);
			}
			model.fragment.start();
		} else if (key === 'r') frozen = !frozen;
	};
	window.addEventListener('keydown', onKey);

	const times = new Float32Array(256);
	let nTimes = 0;
	let panelTick = 0;
	const fs = model.fragment.state;
	function syncFragment() {
		const on = fs.phase === 'breaking' || fs.phase === 'carried';
		fragMesh.visible = on && fs.scale > 0;
		fragMesh.position.set(fs.pos[0], fs.pos[1], fs.pos[2]);
		fragMesh.quaternion.set(fs.quat[0], fs.quat[1], fs.quat[2], fs.quat[3]);
		fragMesh.scale.setScalar(Math.max(1e-4, fs.radius * fs.scale));
	}
	function syncHearts() {
		const v = heart.state.ventricular;
		for (let i = 0; i < 2; i++) {
			const h = i ? heart.hearts.patient : heart.hearts.healthy;
			// Dev picture only: outer radius in by 3 % at full squeeze (F-194).
			hearts[i].scale.setScalar(1 - 0.03 * v * h.uniforms.uContract.value.x);
			hearts[i].material.color.setHex(i && h.uniforms.uSupply.value.x > 0.5 ? 0x6e5560 : i ? 0x8e3a2f : 0x9a4436);
		}
	}
	syncFragment();
	syncHearts();
	frameHooks.push((delta) => {
		const t0 = performance.now();
		if (!frozen) {
			model.update(delta);
			lens.update(delta);
			heart.update(delta, null);
		}
		syncFragment();
		syncHearts();
		const key = `${stateName}|${model.params.age}|${model.params.stent}|${model.params.clot}`;
		if (key !== lastKey) {
			lastKey = key;
			standIn.update(model);
		}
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
	renderer.debug.onShaderError = (gl, program, vs, fs2) => {
		shaderErrors.push(`${gl.getProgramInfoLog(program) || ''} ${gl.getShaderInfoLog(vs) || ''} ${gl.getShaderInfoLog(fs2) || ''}`.slice(0, 800));
		console.error('[PAGE_ERROR] u01-sim shader error', shaderErrors[shaderErrors.length - 1]);
	};
	let compiled = true;
	try {
		// The lens meshes have count 0 while closed; compile them all.
		const was = lens.group.visible;
		lens.group.visible = true;
		await renderer.compileAsync(scene, camera);
		lens.group.visible = was;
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
	const r3 = (v) => Math.round(v * 1000) / 1000;
	return {
		ready: Promise.resolve(compiled && shaderErrors.length === 0),
		report: () => ({
			name: 'u01-sim',
			seed,
			k,
			state: model.state.name,
			params: Object.assign({}, model.params),
			model: {
				q: r3(model.state.q),
				K: model.labels.K,
				labelKey: model.labels.key,
				timeMode: model.labels.timeMode,
				drawn: model.groups.map((g) => g.drawn),
				N: r3(model.labels.N),
				CN: model.labels.CN,
				drawnRedMm: r3(model.labels.drawnRedMm),
				mmPerMetre: model.labels.mmPerMetre,
				speeds: modelSpeeds(model),
				counts: Object.fromEntries(model.meshes.map((m) => [m.name, m.visible ? m.geometry.instanceCount : 0])),
				sound: model.getSound({}),
				whiteInView: model.state.whiteInView,
				jumps: model.state.jumps,
			},
			lens: lens.state.open
				? {
						station: lens.state.station,
						magnification: lens.labels.magnificationLabel,
						K: lens.labels.K,
						N: lens.labels.Nlabel,
						ratio: r3(lens.state.ratio),
						eddy: lens.state.eddy,
						content: lens.describe({}),
						sound: lens.getSound({}),
						counts: Object.fromEntries(lens.meshes.map((m) => [m.name, m.geometry.instanceCount])),
					}
				: { open: false, counts: Object.fromEntries(lens.meshes.map((m) => [m.name, m.geometry.instanceCount])) },
			fragment: { phase: fs.phase, x: r3(fs.s), scale: r3(fs.scale), lapse: fs.lapse, lapseK: r3(fs.lapseK) },
			heart: {
				state: heart.state.heartState,
				stairs: heart.state.stairs,
				rate: r3(heart.state.rate),
				beat: heart.state.beatIndex,
				sinceBeat: r3(heart.state.sinceBeat),
				dub: r3(heart.state.dub),
				squeeze: r3(heart.state.ventricular),
				atrial: r3(heart.state.atrial),
				patientContract: heart.hearts.patient.uniforms.uContract.value.toArray().map(r3),
				patientScar: heart.hearts.patient.uniforms.uScar.value.toArray(),
				patientSupply: heart.hearts.patient.uniforms.uSupply.value.toArray().map(r3),
				gaugeMl: { healthy: r3(heart.hearts.healthy.gauge.ml), patient: r3(heart.hearts.patient.gauge.ml) },
			},
			stations: Object.fromEntries(Object.keys(MODEL_STATIONS).map((n) => [n, r3(xOfXi(MODEL_STATIONS[n]))])),
			selftest: selftest ? { pass: selftest.pass, failed: selftest.failed, numbers: selftest.numbers, results: selftest.results.map((r) => `${r.pass ? 'PASS' : 'FAIL'} ${r.id} ${JSON.stringify(r.value)}`) } : null,
			simUpdate: timing(),
			shaderErrors,
			notes,
			sinceStartMs: Math.round(performance.now() - started),
		}),
		dispose() {
			window.removeEventListener('keydown', onKey);
			panel.dispose();
			standIn.dispose();
			model.dispose();
			lens.dispose();
			root.removeFromParent();
		},
	};
}
