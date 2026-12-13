/**
 * @file `?dev=u02-sim` - the Update 02 simulation on its own (owner:
 * hemodynamics-sim-engineer; T-008 Wave B). Dev only (contract:
 * src/dev/scene-blank.js); the panel text is English for the tester, not
 * student text. Every wall, pod, monitor and column here is a DEV
 * stand-in, not the art.
 *
 * Shows the cell ride (Ride_Root with the sim's neighbours on the existing
 * cell programs, a DEV wall stretch and a DEV pod ring), the ECG trace of
 * the cardiac driver on a DEV monitor, and the in-body LAD's column, plug
 * and overlay values on a DEV panel.
 *
 * Options (params.query):
 *   show=ride|true|ecg|lad   what to frame (default ride; true = the still
 *                   true-density moment at the stop)
 *   ride=1|2|3      the lesson ride (default 1); or vd=<v/d> ramp=<s>
 *                   secs=<s> for a DC-UI-30 row
 *   t=<seconds>     motion time to seek (default 9 = mid-cruise)
 *   run=1           play the ride live from the START pose (cue 1.2 s)
 *   calm=<seconds>  in a live run: press calm this long after the start
 *   tier=p50|p100   population tier (default RIDE_TIER)
 *   heart=a|c       heart state (c: the ECG takes the raised ST)
 *   stairs=1        rate 70 -> 100 (the ECG's complexes stand closer)
 *   ecgt=<seconds>  run the ECG this long before the capture (default 6)
 *   lad=open|blocked|reopened, lt=<seconds into the sequence>, age=<years>
 *   seed=<n>
 * Keys: space start / reset the ride; c calm; t true density; s stairs;
 *   b blocked sequence; o open; 1 2 3 ride.
 */
import * as THREE from 'three';

import {
	DEFAULT_SEED,
	ECG,
	ECG_TRACE_GLSL,
	RIDE,
	createCardiacDriver,
	createEcg,
	createLadStory,
	createRide,
	levelLabels,
	selftestU02,
	streakTable,
} from '../sim/index.js';

const DEG = Math.PI / 180;
const r3 = (v) => Math.round(v * 1000) / 1000;

function createCanvasPanel(name, w, h, cw, ch) {
	const canvas = document.createElement('canvas');
	canvas.width = cw;
	canvas.height = ch;
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false });
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
	mesh.name = name;
	mesh.renderOrder = 200;
	return {
		mesh,
		ctx: canvas.getContext('2d'),
		canvas,
		flush() {
			tex.needsUpdate = true;
		},
		dispose() {
			tex.dispose();
			mat.dispose();
			mesh.geometry.dispose();
		},
	};
}

/** DEV wall stretch: a matte plane at the lining, faint flow-aligned
 *  streaks (along the axis only, UI-147), 60 m long. Child of Ride_Root. */
function createDevWall(ride) {
	const c = document.createElement('canvas');
	c.width = 256;
	c.height = 256;
	const g = c.getContext('2d');
	g.fillStyle = '#d9cbbb';
	g.fillRect(0, 0, 256, 256);
	for (let i = 0; i < 40; i++) {
		g.fillStyle = i % 2 ? 'rgba(160,120,100,0.10)' : 'rgba(255,240,225,0.10)';
		const x = (i * 53) % 256;
		g.fillRect(x, 0, 10 + (i % 5) * 6, 256);
	}
	const tex = new THREE.CanvasTexture(c);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.wrapS = THREE.RepeatWrapping;
	tex.wrapT = THREE.RepeatWrapping;
	tex.repeat.set(6, 4);
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(60, 70), new THREE.MeshLambertMaterial({ map: tex }));
	mesh.name = 'DevU02_Wall';
	mesh.rotation.x = -Math.PI / 2;
	mesh.position.set(0, ride.wallY, -20);
	return { mesh, dispose: () => (tex.dispose(), mesh.material.dispose(), mesh.geometry.dispose()) };
}

/** DEV pod ring round the eye (the rim of a 2.4 m red-cell outline). */
function createDevPod(ride) {
	const g = new THREE.Group();
	g.name = 'DevU02_Pod';
	const mat = new THREE.MeshLambertMaterial({ color: 0xd4805a });
	const rim = new THREE.Mesh(new THREE.TorusGeometry(RIDE.podDiameterM / 2 - 0.3, 0.3, 12, 48), mat);
	rim.rotation.x = Math.PI / 2;
	rim.position.set(ride.eye.x, ride.eye.y - RIDE.eyeAboveFloorM + 0.35, ride.eye.z);
	g.add(rim);
	return { group: g, dispose: () => (mat.dispose(), rim.geometry.dispose()) };
}

export async function startDevScene(globals, frameHooks, options) {
	const { scene, camera, renderer } = globals;
	const q = (options.params && options.params.query) || {};
	const shotMode = !!(options.params && options.params.shot);
	const started = performance.now();
	const notes = [];
	const seed = q.seed !== undefined && Number.isFinite(Number(q.seed)) ? Number(q.seed) : DEFAULT_SEED;
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;
	const view = q.show || 'ride';
	// Ride haze (B.2 / UI-147 values for the dev look: 3 -> 20 m).
	scene.background = new THREE.Color(0x5a1a16);
	scene.fog = new THREE.Fog(0x5a1a16, 3, 20);
	const root = new THREE.Group();
	root.name = 'DevU02_Root';
	scene.add(root);
	const hemi = new THREE.HemisphereLight(0xffeedd, 0x553322, 1.2);
	root.add(hemi);

	const ride = createRide({ seed, tier: q.tier });
	root.add(ride.root);
	const wall = createDevWall(ride);
	ride.root.add(wall.mesh);
	const pod = createDevPod(ride);
	root.add(pod.group);

	const rideOpt = q.vd ? { vd: Number(q.vd), rampSeconds: Number(q.ramp) || 3, seconds: Number(q.secs) || 18 } : Number(q.ride) || 1;
	ride.prepare(rideOpt);
	const live = q.run === '1';
	let clock = 0;
	if (!live) {
		const t = q.t !== undefined ? Number(q.t) : 9;
		ride.seek(t);
		if (view === 'true') {
			ride.seekEnd();
			ride.setTrueDensity(true);
		}
	}

	// Heart, ECG, LAD.
	const cardiac = createCardiacDriver({ ownClock: true });
	const ecg = createEcg({ cardiac });
	const lad = createLadStory({ age: q.age !== undefined ? Number(q.age) : 65 });
	lad.setLevel('L2');
	if (q.heart === 'c') cardiac.setHeartState('c');
	if (q.stairs === '1') cardiac.setStairs(true);
	const ladState = ['open', 'blocked', 'reopened'].includes(q.lad) ? q.lad : q.heart === 'c' ? 'blocked' : 'open';
	lad.setState(ladState, { animate: q.lt !== undefined });
	if (q.lt !== undefined) lad.seek(Number(q.lt));
	const ecgT = q.ecgt !== undefined ? Number(q.ecgt) : 6;
	for (let s = 0; s < ecgT; s += 1 / 90) {
		cardiac.update(1 / 90, null);
		ecg.setSt(q.heart === 'c' ? Math.max(lad.stLevel, ladState === 'blocked' && q.lt === undefined ? 1 : 0) : 0);
		ecg.update(1 / 90);
	}

	// DEV monitor (ECG) and DEV panel (labels, LAD values).
	const mon = createCanvasPanel('DevU02_Monitor', 0.42, 0.18, 840, 360);
	const info = createCanvasPanel('DevU02_Panel', 0.62, 0.34, 1240, 680);
	const eye = ride.eye;
	const place = (m, yaw, el, dist) => {
		m.position.set(eye.x + dist * Math.cos(el * DEG) * Math.sin(yaw * DEG), eye.y + dist * Math.sin(el * DEG), eye.z - dist * Math.cos(el * DEG) * Math.cos(yaw * DEG));
		m.lookAt(eye);
	};
	if (view === 'ecg' || view === 'lad') {
		place(mon.mesh, 0, 8, 0.75);
		place(info.mesh, 0, -14, 0.8);
	} else {
		place(mon.mesh, 26, 2, 1.1);
		place(info.mesh, -2, -18, 1.0);
	}
	root.add(mon.mesh, info.mesh);
	const trace = new Float32Array(420);
	// The GPU form of the trace (ECG_TRACE_GLSL on ecg.uniforms; dev proof
	// that it compiles and matches the canvas): amber points over the
	// lower half of the monitor.
	const NP = 600;
	const gpuGeo = new THREE.BufferGeometry();
	const xs = new Float32Array(NP * 3);
	for (let i = 0; i < NP; i++) xs[3 * i] = i / NP;
	gpuGeo.setAttribute('position', new THREE.BufferAttribute(xs, 3));
	const gpuMat = new THREE.ShaderMaterial({
		uniforms: ecg.uniforms,
		vertexShader: `${ECG_TRACE_GLSL}
void main() {
	float v = ecgTraceAt( position.x );
	vec3 p = vec3( ( position.x - 0.5 ) * 0.38, -0.06 + 0.035 * v, 0.002 );
	gl_Position = v < -100.0 ? vec4( 2.0, 2.0, 2.0, 1.0 ) : projectionMatrix * modelViewMatrix * vec4( p, 1.0 );
	gl_PointSize = 3.0;
}`,
		fragmentShader: 'void main() { gl_FragColor = vec4( 1.0, 0.7, 0.2, 1.0 ); }',
		fog: false,
	});
	const gpuTrace = new THREE.Points(gpuGeo, gpuMat);
	gpuTrace.name = 'DevU02_EcgGpu';
	gpuTrace.frustumCulled = false;
	gpuTrace.renderOrder = 201;
	mon.mesh.add(gpuTrace);

	function drawMonitor() {
		const g = mon.ctx;
		g.fillStyle = '#10161b';
		g.fillRect(0, 0, 840, 360);
		ecg.fill(trace);
		g.strokeStyle = ecg.state.frozen ? '#3B7884' : '#62D6E8';
		g.lineWidth = 4;
		g.beginPath();
		let pen = false;
		for (let i = 0; i < trace.length; i++) {
			const v = trace[i];
			const x = 20 + (800 * i) / trace.length;
			const y = 360 * 0.6 - v * 180;
			if (Number.isNaN(v)) {
				pen = false;
				continue;
			}
			if (!pen) g.moveTo(x, y);
			else g.lineTo(x, y);
			pen = true;
		}
		g.stroke();
		g.fillStyle = '#e8eef2';
		g.beginPath();
		g.arc(20 + 800 * ecg.state.x, 360 * 0.6 - ecg.state.y * 180, 7, 0, 2 * Math.PI);
		g.fill();
		mon.flush();
	}

	let selftest = null;
	try {
		selftest = selftestU02({ seed });
	} catch (err) {
		notes.push(`selftest threw: ${err && err.message}`);
	}
	const table = streakTable();

	function lines() {
		const s = ride.state;
		const L = ride.labels;
		const P = s.profile;
		const ls = lad.state;
		return [
			`U02 sim (dev)  ride ${s.ride || 'row'}  phase ${s.phase}  tau ${s.tau.toFixed(2)} s  f ${s.f.toFixed(2)}  v ${s.speed.toFixed(2)} m/s  travel ${s.travel.toFixed(2)} m`,
			`M ${L.magnificationLabel}x  K ${L.Klabel}  v/d ${P.vd.toFixed(3)}/s  v ${P.v.toFixed(3)}  ramp ${P.rampSeconds} s  ${P.seconds} s  1/${L.Nlabel}  tier ${s.tier}  time ${L.timeMode}`,
			`lane ${L.laneUm.toFixed(1)} um over the lining, ${L.realMmPerS.toFixed(1)} mm/s real; ride ${P.realMicrometres.toFixed(0)} um real; beat = ${L.heartbeatMinutes.toFixed(0)} min at K`,
			`cells drawn ${ride.meshes.map((m) => m.geometry.instanceCount).join('/')}  true-density ${s.trueDensity ? 'ON' : 'off'} (${ride.stillLanes.red} red, share ${(ride.stillLanes.share * 100).toFixed(0)} %)`,
			`ECG ${cardiac.state.rate.toFixed(0)}/min  x ${ecg.state.x.toFixed(2)}  ST ${(ecg.state.stHeight * 100).toFixed(0)} % of R  trace ${ecg.state.traceIndex}${ecg.state.frozen ? '  FROZEN' : ''}`,
			`LAD ${ls.name} t ${ls.t.toFixed(2)}: narrow ${(ls.narrowing * 100).toFixed(0)} %  plug ${ls.plug.toFixed(2)}  up ${ls.upstream.toFixed(2)}  beyond ${ls.beyond.toFixed(2)}  outline ${ls.outline.toFixed(2)}  hatch ${ls.hatch.toFixed(2)}  contract ${ls.contract.toFixed(2)}  ${lad.labels.timeMode}`,
			`streaks: L0 x${table.L0.factor}  L1 x${table.L1.factor}${table.L1.note15 ? ' (note15, ' + table.L1.limitedBy + ')' : ''}  L2 x${table.L2.factor}${table.L2.note15 ? ' (note15, ' + table.L2.limitedBy + ')' : ''}`,
			selftest ? `selftest ${selftest.results.filter((r) => r.pass).length}/${selftest.results.length}${selftest.failed.length ? ' FAIL ' + selftest.failed.join(',') : ''}` : 'selftest n/a',
			'space start/reset  c calm  t true  s stairs  b blocked  o open  1 2 3 ride',
		];
	}
	function drawInfo() {
		const g = info.ctx;
		g.fillStyle = '#141a20';
		g.fillRect(0, 0, 1240, 680);
		g.fillStyle = '#e8eef2';
		g.font = '500 30px sans-serif';
		g.textBaseline = 'top';
		lines().forEach((l, i) => g.fillText(l, 20, 16 + i * 46, 1200));
		// The LAD column profile (DEV): width along the plaque, plug, flow.
		const ls = lad.state;
		const x0 = 20;
		const y0 = 470;
		for (let i = 0; i < 300; i++) {
			const xi = (i / 300) * 18 - 4; // mm, plaque at 0..10
			let shape = 0;
			if (xi > 0 && xi < 10) shape = xi < 4 ? Math.sin((Math.PI / 2) * (xi / 4)) ** 2 : Math.cos((Math.PI / 2) * ((xi - 4) / 6)) ** 2;
			const r = 60 * (1 - ls.narrowing * shape);
			const beyond = xi > 4;
			g.fillStyle = Math.abs(xi - 4) < 1.2 && ls.plug > 0.01 ? `rgba(90,20,20,${ls.plug})` : beyond ? `rgba(200,60,50,${0.4 + 0.6 * ls.beyond})` : `rgba(200,60,50,${0.4 + 0.6 * ls.upstream})`;
			g.fillRect(x0 + i * 4, y0 + 80 - r, 4, 2 * r);
		}
		info.flush();
	}

	let calmAt = live && q.calm !== undefined ? Number(q.calm) : -1;
	if (live) ride.start(0);
	const onKey = (e) => {
		const k = e.key.toLowerCase();
		if (k === ' ') {
			if (ride.state.phase === 'ready') ride.start(clock);
			else if (ride.state.stopped) {
				ride.reset();
			}
		} else if (k === 'c') {
			ride.calm(clock);
			ecg.setFrozen(!ecg.state.frozen);
			cardiac.setFrozen(ecg.state.frozen);
			lad.setFrozen(ecg.state.frozen);
		} else if (k === 't') ride.setTrueDensity(!ride.state.trueDensity);
		else if (k === 's') cardiac.setStairs(!cardiac.state.stairs);
		else if (k === 'b') lad.setState('blocked', { animate: true });
		else if (k === 'o') lad.setState('open');
		else if (k === '1' || k === '2' || k === '3') ride.prepare(Number(k));
	};
	window.addEventListener('keydown', onKey);
	const headTmp = new THREE.Vector3();
	const frozen = shotMode && !live;
	let tick = 0;
	const times = new Float32Array(256);
	let nTimes = 0;
	frameHooks.push((delta) => {
		const t0 = performance.now();
		if (!frozen) {
			clock += delta;
			if (calmAt >= 0 && clock >= calmAt) {
				ride.calm(clock);
				calmAt = -1;
			}
			camera.getWorldPosition(headTmp);
			ride.update(clock, headTmp);
			cardiac.update(delta, null);
			ecg.setSt(lad.state.name === 'blocked' ? lad.stLevel : 0);
			ecg.update(delta);
			lad.update(delta);
		}
		times[nTimes++ % times.length] = performance.now() - t0;
		tick += delta;
		if (tick > 0.1) {
			tick = 0;
			drawMonitor();
			drawInfo();
		}
	});
	drawMonitor();
	drawInfo();

	const shaderErrors = [];
	const prev = renderer.debug.onShaderError;
	renderer.debug.onShaderError = (gl, program, vs, fs2) => {
		shaderErrors.push(`${gl.getProgramInfoLog(program) || ''} ${gl.getShaderInfoLog(vs) || ''} ${gl.getShaderInfoLog(fs2) || ''}`.slice(0, 800));
		console.error('[PAGE_ERROR] u02-sim shader error', shaderErrors[shaderErrors.length - 1]);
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
		report: () => ({
			name: 'u02-sim',
			seed,
			view,
			ride: {
				phase: ride.state.phase,
				tau: r3(ride.state.tau),
				f: r3(ride.state.f),
				speed: r3(ride.state.speed),
				travel: r3(ride.state.travel),
				G: r3(ride.state.G),
				rootZ: r3(ride.root.position.z),
				profile: Object.assign({}, ride.state.profile, { warnings: ride.state.profile.warnings.slice() }),
				tier: ride.state.tier,
				labels: {
					M: ride.labels.magnificationLabel,
					K: ride.labels.Klabel,
					N: ride.labels.Nlabel,
					timeMode: ride.labels.timeMode,
					laneUm: r3(ride.labels.laneUm),
					realMmPerS: r3(ride.labels.realMmPerS),
					heartbeatMinutes: r3(ride.labels.heartbeatMinutes),
				},
				counts: Object.fromEntries(ride.meshes.map((m) => [m.name, m.visible ? m.geometry.instanceCount : 0])),
				lanes: { red: ride.lanes.red, platelets: ride.lanes.platelets, trueRed: r3(ride.lanes.trueRed) },
				still: { red: ride.stillLanes.red, platelets: ride.stillLanes.platelets, share: r3(ride.stillLanes.share) },
				sound: ride.getSound({}),
			},
			ecg: { x: r3(ecg.state.x), y: r3(ecg.state.y), rate: r3(cardiac.state.rate), st: r3(ecg.state.stHeight), traceIndex: ecg.state.traceIndex, sweep: r3(ECG.sweepSeconds), frozen: ecg.state.frozen },
			lad: Object.fromEntries(Object.entries(lad.state).map(([k2, v]) => [k2, typeof v === 'number' ? r3(v) : v])),
			levels: { L0: levelLabels('L0', { table }), L1: levelLabels('L1', { table }), L2: levelLabels('L2', { table }) },
			streaks: Object.fromEntries(Object.entries(table).map(([l, T]) => [l, { factor: T.factor, note15: T.note15, limitedBy: T.limitedBy, peakDegS: Object.fromEntries(Object.entries(T.rows).map(([c, r]) => [c, [r3(r.baseDegS), r3(r.meanDegS), r3(r.peakDegS)]])) }])),
			selftest: selftest ? { pass: selftest.pass, failed: selftest.failed, ms: selftest.ms, results: selftest.results.map((r) => `${r.pass ? 'PASS' : 'FAIL'} ${r.id}`) } : null,
			simUpdate: timing(),
			shaderErrors,
			notes,
			sinceStartMs: Math.round(performance.now() - started),
		}),
		dispose() {
			window.removeEventListener('keydown', onKey);
			mon.dispose();
			gpuGeo.dispose();
			gpuMat.dispose();
			info.dispose();
			wall.dispose();
			pod.dispose();
			ride.dispose();
			root.removeFromParent();
		},
	};
}
