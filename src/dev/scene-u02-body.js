/**
 * @file `?dev=u02-body` - experiment E-004 (T-008, D-039, D-041; owner:
 * cell-lookdev-artist): the transparent body shell built by
 * tools/blender/body.py from the MakeHuman hm08 CC0 base mesh
 * (assets/models/body-u02.glb, mesh `Body_Shell`), standing life size at
 * D 2.0 m on the 0.13 m plinth (UI_RULES V.3, UI-151) in front of the
 * Powder backdrop (D-038), with the E-003 heart at true size (1/3 of the
 * 3x model) placed in the chest per F-201 for reference. Dev only
 * (contract: src/dev/scene-blank.js); inert without the URL parameter.
 *
 * The shell material here is a DEV stand-in for `Bio_GlassShell` (ART_BIBLE
 * V.2.2: Body Frost, Fresnel alpha about 0.05 facing -> 0.5 grazing, a soft
 * key term, one broad weak highlight, depth write off, back faces culled);
 * quest-render-engineer owns the real program (D-037 (1)).
 *
 * Options (`params.query`; any key passes through tools/shot.sh with dev=):
 *   look=   seat (default: forward view from E) | tq (three-quarter, 2.2 m) |
 *           side | head | groin | chest (close, the heart in the chest) |
 *           hand
 *   shell=  glass (default) | opaque (matte grey: shape critique) | 0 (hidden)
 *   heart=0 no heart
 *   hx= hy= apex target in the body frame (m; default 0.07, 1.205: the 5th
 *           intercostal space, just left of the sternum, F-201)
 *   hgap=   heart front to chest skin (m, default 0.025)
 *   hyaw=   extra heart yaw in degrees (default 0: the E-003 upright pose)
 *   beat=1  heart beats at 70 per minute
 * `report()`: shell triangles, vertices, bytes, programs, draws, the heart's
 * fit in the chest (apex, base, centre, gaps, clearance rays, elevation
 * from E).
 */
import * as THREE from 'three';

import { HEART_E003_URL, createHeartModelsGLB } from '../bio/heart-glb.js';
import { HEART_LAYOUT, HEART_PHASE, heartBeatAmounts } from '../bio/heart-model.js';
import { applyRoomStockLights, setBioLightPreset } from '../bio/lighting.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const DEG = Math.PI / 180;
const E = new THREE.Vector3(0, 1.2, 0);
const BODY_URL = 'assets/models/body-u02.glb';
const D = 2.0;
const PLINTH_H = 0.13;
const POWDER = 0xaebfcc;
const FLOOR_ASH = 0xd3cdc4;
const PLINTH_CHALK = 0xe2ddd5;
const BODY_FROST = 0xf2efea;

/** Dev stand-in for Bio_GlassShell (ART_BIBLE V.2.2). */
function createGlassShellMaterial() {
	return new THREE.ShaderMaterial({
		name: 'Dev_GlassShell',
		transparent: true,
		depthWrite: false,
		side: THREE.FrontSide,
		uniforms: {
			uColor: { value: new THREE.Color(BODY_FROST) },
			uA0: { value: 0.05 },
			uA1: { value: 0.5 },
			uPow: { value: 2.7 },
			uKey: { value: new THREE.Vector3(0.35, 0.85, 0.4).normalize() },
		},
		vertexShader: /* glsl */ `
			varying vec3 vN;
			varying vec3 vP;
			void main() {
				vec4 wp = modelMatrix * vec4(position, 1.0);
				vP = wp.xyz;
				vN = normalize(mat3(modelMatrix) * normal);
				gl_Position = projectionMatrix * viewMatrix * wp;
			}`,
		fragmentShader: /* glsl */ `
			uniform vec3 uColor;
			uniform float uA0;
			uniform float uA1;
			uniform float uPow;
			uniform vec3 uKey;
			varying vec3 vN;
			varying vec3 vP;
			void main() {
				vec3 n = normalize(vN);
				vec3 v = normalize(cameraPosition - vP);
				float f = pow(1.0 - clamp(abs(dot(n, v)), 0.0, 1.0), uPow);
				float key = 0.88 + 0.14 * max(n.y, 0.0);
				float spec = 0.15 * pow(max(dot(reflect(-v, n), uKey), 0.0), 10.0);
				gl_FragColor = vec4(uColor * key + spec, mix(uA0, uA1, f));
				#include <tonemapping_fragment>
				#include <colorspace_fragment>
			}`,
	});
}

function loadBody() {
	let bytes = 0;
	return fetch(BODY_URL)
		.then((r) => {
			if (!r.ok) throw new Error(`${BODY_URL}: HTTP ${r.status}`);
			return r.arrayBuffer();
		})
		.then(
			(buf) =>
				new Promise((resolve, reject) => {
					bytes = buf.byteLength;
					new GLTFLoader().parse(buf, '', (gltf) => resolve({ gltf, bytes }), reject);
				}),
		);
}

export function startDevScene(globals, frameHooks, options) {
	const started = performance.now();
	const { scene, camera, renderer, controls } = globals;
	const query = (options.params && options.params.query) || {};
	const notes = [];
	const look = query.look || 'seat';

	scene.background = new THREE.Color(POWDER);
	if (scene.fog) {
		scene.fog.near = 60;
		scene.fog.far = 120;
		scene.fog.color.setHex(POWDER);
	}
	applyRoomStockLights(scene.getObjectByName('Light_Key'), scene.getObjectByName('Light_Hemisphere'));
	setBioLightPreset('room');
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;

	const root = new THREE.Group();
	root.name = 'Dev_U02Body';
	scene.add(root);
	const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshStandardMaterial({ color: FLOOR_ASH, roughness: 0.95 }));
	floor.name = 'Dev_Floor';
	floor.rotation.x = -Math.PI / 2;
	root.add(floor);
	const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, PLINTH_H, 48), new THREE.MeshStandardMaterial({ color: PLINTH_CHALK, roughness: 0.9 }));
	plinth.name = 'Dev_Plinth';
	plinth.position.set(0, PLINTH_H / 2, -D);
	root.add(plinth);

	// body frame: soles at y 0, +Z the body's front (faces E), +X its left,
	// z 0 = the chest's mid-depth at the heart level (body.py)
	const body = new THREE.Group();
	body.name = 'Body_Root';
	body.position.set(0, PLINTH_H, -D);
	root.add(body);

	const fit = {};
	let shell = null;
	let heart = null;
	let bytes = 0;
	let landmarks = null;
	const phase = Number(query.phase);
	HEART_PHASE.value.set(Number.isFinite(phase) ? phase : 0, 0);
	let t = 0;
	frameHooks.push((delta) => {
		if (query.beat !== '1') return;
		t += delta;
		heartBeatAmounts(t, 60 / 70, HEART_PHASE.value);
	});

	function placeHeart(h) {
		const num = (k, d) => (Number.isFinite(Number(query[k])) && query[k] !== undefined ? Number(query[k]) : d);
		const g = h.group;
		g.parent.remove(g);
		body.add(g);
		g.scale.setScalar(1 / 3);
		g.position.set(0, 0, 0);
		h.pose.rotation.set(-(h.pitch || 0) * DEG, num('hyaw', 0) * DEG, HEART_LAYOUT.tilt * DEG, 'YXZ');
		body.updateMatrixWorld(true);
		const apexOf = () => body.worldToLocal(h.mesh.localToWorld(new THREE.Vector3(0, 0, 0)));
		const target = new THREE.Vector3(num('hx', 0.07), num('hy', 1.205), 0);
		const a0 = apexOf();
		g.position.x += target.x - a0.x;
		g.position.y += target.y - a0.y;
		body.updateMatrixWorld(true);
		const box = new THREE.Box3();
		const inBody = () => {
			box.setFromObject(h.mesh, true);
			const m = new THREE.Matrix4().copy(body.matrixWorld).invert();
			return box.applyMatrix4(m);
		};
		const gap = num('hgap', 0.025);
		const front = landmarks ? landmarks.chestFrontZ : 0.1;
		g.position.z += front - gap - inBody().max.z;
		body.updateMatrixWorld(true);
		const b = inBody();
		const apex = apexOf();
		const centre = b.getCenter(new THREE.Vector3());
		const centreW = body.localToWorld(centre.clone());
		const r = (v) => +v.toFixed(3);
		fit.apex = apex.toArray().map(r);
		fit.box = { min: b.min.toArray().map(r), max: b.max.toArray().map(r) };
		fit.centre = centre.toArray().map(r);
		fit.apexLeftOfCentreM = r(apex.x - centre.x);
		fit.massLeftOfMidline = r((b.max.x - 0) / (b.max.x - b.min.x));
		fit.frontGapM = r(front - b.max.z);
		fit.backGapM = landmarks ? r(b.min.z - landmarks.chestBackZ) : null;
		fit.centreElevationFromEdeg = r(Math.atan2(centreW.y - E.y, Math.hypot(centreW.x - E.x, centreW.z - E.z)) / DEG);
		fit.centreAboveFloorM = r(centreW.y);
		fit.distanceFromEm = r(Math.hypot(centreW.x - E.x, centreW.z - E.z));
	}

	/** Shell clearance around the heart: rays from the heart's box centre
	 *  in six directions; and how many sampled heart vertices lie outside
	 *  the shell (odd/even hit count along +Z). */
	function clearance() {
		if (!shell || !heart) return;
		const ray = new THREE.Raycaster();
		const side = shell.material.side;
		shell.material.side = THREE.DoubleSide;
		const c = body.localToWorld(new THREE.Vector3(...fit.centre));
		const dirs = { left: [1, 0, 0], right: [-1, 0, 0], front: [0, 0, 1], back: [0, 0, -1], up: [0, 1, 0], down: [0, -1, 0] };
		fit.shellDistanceFromCentreM = {};
		for (const [k, d] of Object.entries(dirs)) {
			ray.set(c, new THREE.Vector3(...d));
			const hit = ray.intersectObject(shell, false)[0];
			fit.shellDistanceFromCentreM[k] = hit ? +hit.distance.toFixed(3) : null;
		}
		const pos = heart.mesh.geometry.attributes.position;
		const p = new THREE.Vector3();
		let outside = 0;
		let n = 0;
		for (let i = 0; i < pos.count; i += 40) {
			p.fromBufferAttribute(pos, i);
			heart.mesh.localToWorld(p);
			ray.set(p, new THREE.Vector3(0, 0, 1));
			if (ray.intersectObject(shell, false).length % 2 === 0) outside++;
			n++;
		}
		fit.heartVerticesOutsideShell = `${outside} of ${n} sampled`;
		shell.material.side = side;
	}

	const wantHeart = query.heart !== '0';
	const ready = Promise.all([loadBody(), wantHeart ? createHeartModelsGLB(HEART_E003_URL) : Promise.resolve(null)])
		.then(([b, hs]) => {
			bytes = b.bytes;
			landmarks = b.gltf.scene.userData.landmarks || null;
			b.gltf.scene.traverse((o) => {
				if (o.isMesh && (o.name === 'Body_Shell' || o.name === 'Body_Skin')) shell = o;
			});
			if (!shell) throw new Error('Body_Skin / Body_Shell not found in the GLB');
			const mode = query.shell || 'glass';
			if (mode === 'opaque') shell.material = new THREE.MeshStandardMaterial({ name: 'Dev_ShellOpaque', color: 0xb9b6b0, roughness: 0.75 });
			else shell.material = createGlassShellMaterial();
			shell.renderOrder = 10;
			shell.userData.source = 'tools/blender/body.py (E-004, MakeHuman hm08 CC0)';
			if (mode === '0') shell.visible = false;
			body.add(b.gltf.scene);
			if (hs) {
				hs.patient.group.visible = false;
				heart = hs.healthy;
				placeHeart(heart);
			}
			body.updateMatrixWorld(true);
			clearance();
			setView();
			return true;
		})
		.catch((err) => {
			notes.push(`load failed: ${err.message}`);
			console.error(err);
			return false;
		});

	function setView() {
		const B = (x, y, z) => new THREE.Vector3(x, y + PLINTH_H, z - D);
		const views = {
			seat: { pos: E, target: B(0, 1.05, 0), fov: 70 },
			tq: { pos: B(1.55, 1.3, 1.55), target: B(0, 0.95, 0), fov: 52 },
			side: { pos: B(2.4, 1.0, 0), target: B(0, 0.9, 0), fov: 50 },
			head: { pos: B(0.12, 1.6, 0.6), target: B(0, 1.58, 0), fov: 30 },
			groin: { pos: B(0.1, 0.85, 0.8), target: B(0, 0.85, 0), fov: 34 },
			chest: { pos: B(0.25, 1.32, 0.75), target: B(0.02, 1.26, 0), fov: 34 },
			hand: { pos: B(0.75, 0.85, 0.75), target: B(0.33, 0.85, 0), fov: 30 },
		};
		if (!views[look]) notes.push(`unknown look "${look}" (known: ${Object.keys(views).join(', ')})`);
		const v = views[look] || views.seat;
		camera.position.copy(v.pos);
		camera.fov = v.fov;
		camera.near = 0.02;
		camera.updateProjectionMatrix();
		camera.lookAt(v.target);
		if (controls && controls.target) {
			controls.target.copy(v.target);
			controls.update();
		}
	}
	setView();

	return {
		ready,
		report: () => {
			const info = renderer.info;
			const programs = (info.programs || []).map((p) => p.name);
			const g = shell ? shell.geometry : null;
			return {
				name: 'u02-body',
				look,
				shell: g ? { triangles: g.index.count / 3, vertices: g.attributes.position.count, bytes, material: shell.material.name } : null,
				landmarks,
				heart: heart ? fit : null,
				lastFrame: { calls: info.render.calls, triangles: info.render.triangles, textures: info.memory.textures },
				programs: { total: programs.length, list: programs },
				buildMs: Math.round(performance.now() - started),
				notes,
			};
		},
	};
}
