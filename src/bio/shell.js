/**
 * @file The true-density step S1-07: the full shell and its picture form
 * (owner: cell-lookdev-artist; the picture is rendered at boot by whoever
 * owns the boot sequence, src/render in the student build).
 *
 * ART_BIBLE E.3, S1 D.7, PERF_BUDGET D.2: FULL shell at P100 and P50,
 * PICTURE at P25; the picture is built at every tier as the fallback.
 * - Shell: still cells from the shipped placement (shell-table.json, made
 *   offline by shell-layout.js), its own instanced meshes with the full
 *   and the medium red-cell geometry and the existing programs, ordered
 *   near to far; the cells nearest E (the front layer) on the full mesh.
 *   Steep depth reddening (the one picture of "red by overlap", F-008):
 *   the first layer pale peach, the gaps already scarlet. Behind the third
 *   layer an opaque backdrop sphere painted with a packed-cell pattern in
 *   Blood Scarlet closes every gap; no transparent volume. Near dissolve
 *   only inside 0.5 m of the live head (E.3, UI-07).
 *   While it shows, the wall and every flowing mesh are NOT submitted (the
 *   caller hides them).
 * - Picture: the band of the shell through the eye line, 140 x 52 degrees,
 *   EQUIRECTANGULAR (equal-angle: a cell's drawn size varies by about 10 %
 *   or less across it), remapped at boot from a cube render at E, 1,024 x
 *   381 (S1 D.7). Returned as a 2D canvas for src/ui to draw into its
 *   figure page together with the foot of UI-31 (scale bar and
 *   magnification, computed here from the cells at the picture centre).
 */
import * as THREE from 'three';

import { PALETTE, linearColor } from './palette.js';
import { proxyReach, proxySpheres } from './shell-layout.js';
import { BIO_SHARED } from './lighting.js';
import { ZONES } from '../core/layout.js';
import { createCellMaterial } from './cell-material.js';
import { createCellMesh } from './cells.js';
import { hiddenByCockpit } from '../core/cockpit-volume.js';
import { seededRandom } from './noise.js';
import table from './shell-table.json';

/** Red cells of the shell on the full mesh (the nearest; ART E.3: 310). */
const FRONT_FULL = 310;
/** Depth reddening of the shell: start, end (metres from the eye), amount. */
const SHELL_REDDEN = [0.78, 0.9, 0.92];
/** Near dissolve of the still shell: only inside 0.5 m of the head. */
const SHELL_NEAR_FADE = [0.5, 0.35];
/** Behind the UI plates (shell 1.25 m; a flat 42-degree plate's corners
 *  reach 1.34 m), so the backdrop never covers a panel, the strip, the bar
 *  or the monitor (bio review B-4). */
const BACKDROP_RADIUS = 1.45;

/**
 * UI zones whose sight cone the shell must leave free during the S1-07
 * hold (bio review B-4: the caption S1-07.cap.2, the label strip, the
 * control bar, the monitor, the slots and the flank). Every zone of
 * src/core/layout.js except the world window W, the wall target WT and the
 * two panel places that lie over the world window (P_FULL, P_UPPER: no
 * full panel and no upper caption stand during the hold). Mirrored zones
 * on BOTH sides (the writing hand is chosen at run time).
 */
const SHELL_UI_ZONES = ['P_CAPTION', 'S', 'M', 'L', 'F', 'C', 'C_TEACHER'];
/** A row is not drawn when its centre is nearer to a zone than this share
 *  of its own angular radius plus the margin (degrees). Taking the whole
 *  radius plus the 3 degrees a head moved 0.15 m needs emptied the lower
 *  world window (A-17 from E 0.58); with these values a cell at the edge
 *  may still lap about a degree over a plate's padding, which the draw
 *  order of the UI (plates over the shell during the hold) covers. */
const SHELL_UI_REACH_SHARE = 0.5;
const SHELL_UI_MARGIN_DEG = 1.5;
const RAD = 180 / Math.PI;

/** Angular rectangles (degrees) of the zones the shell keeps free. */
function shellUiRects() {
	const rects = [];
	for (const key of SHELL_UI_ZONES) {
		const z = ZONES[key];
		rects.push({ key, yaw: z.yaw, elev: z.elev });
		if (z.mirror) rects.push({ key, yaw: [-z.yaw[1], -z.yaw[0]], elev: z.elev });
	}
	return rects;
}

/**
 * Is a shell row (centre p relative to E, bounding reach r) seen inside a
 * UI zone's sight cone from E (with the margin)? Returns the zone key or
 * null. Every shell cell is nearer than the plates (0.75-1.25 m), so any
 * cell in the cone would stand between the eye and the plate.
 */
export function hiddenByUi(p, reach, rects = shellUiRects()) {
	const h = Math.hypot(p[0], p[2]);
	const d = Math.hypot(h, p[1]);
	if (d < 1e-6) return null;
	const yaw = Math.atan2(p[0], -p[2]) * RAD;
	const elev = Math.atan2(p[1], h) * RAD;
	const ang =
		SHELL_UI_REACH_SHARE * Math.asin(Math.min(1, reach / d)) * RAD +
		SHELL_UI_MARGIN_DEG;
	const c = Math.cos(elev / RAD);
	for (const r of rects) {
		const dy = Math.max(0, r.yaw[0] - yaw, yaw - r.yaw[1]) * c;
		const de = Math.max(0, r.elev[0] - elev, elev - r.elev[1]);
		if (Math.hypot(dy, de) < ang) return r.key;
	}
	return null;
}

/** The placement table: rows by kind (generator order: rbc, platelet, leuko). */
function tableRows() {
	const { rbc, platelet } = table.counts;
	const rows = table.rows.map((r, i) => ({
		p: [r[0], r[1], r[2]],
		q: [r[3], r[4], r[5], r[6]],
		index: table.index[i],
		kind: i < rbc ? 'rbc' : i < rbc + platelet ? 'platelet' : 'leuko',
	}));
	// Rows inside the cockpit (tub below the sill line, the deck wells beside
	// the seat, touching the rim) are not drawn in the world: the cockpit
	// stands there (src/core/cockpit-volume.js).
	// Rows in the sight cone of a UI zone are not drawn in the world
	// either (bio review B-4): the caption, strip, bar and monitor stay
	// readable during the hold. The boot picture has neither, so it draws
	// every row (`setCockpitCut(false)`).
	const rects = shellUiRects();
	for (const r of rows) {
		const reach = proxyReach(r.kind, r.index);
		r.hidden = hiddenByCockpit(r.p[0], r.p[1], r.p[2], reach);
		if (!r.hidden && hiddenByUi(r.p, reach, rects)) r.hidden = 'ui';
	}
	return rows;
}

/** A 256 x 256 tiling canvas of packed discs in Blood Scarlet tones. */
function createPackedCellTexture(size = 256, seed = 3) {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = size;
	const g = canvas.getContext('2d');
	g.fillStyle = '#5c120e';
	g.fillRect(0, 0, size, size);
	const random = seededRandom(seed);
	for (let i = 0; i < 160; i++) {
		const x = random() * size;
		const y = random() * size;
		const r = 9 + random() * 8;
		const squash = 0.25 + random() * 0.75;
		const angle = random() * Math.PI;
		const light = 0.75 + random() * 0.35;
		for (const ox of [-size, 0, size])
			for (const oy of [-size, 0, size]) {
				g.save();
				g.translate(x + ox, y + oy);
				g.rotate(angle);
				g.scale(1, squash);
				const grad = g.createRadialGradient(0, 0, r * 0.15, 0, 0, r);
				const c = (k) => Math.round(Math.min(255, k * light));
				grad.addColorStop(0, `rgb(${c(140)},${c(30)},${c(24)})`);
				grad.addColorStop(0.7, `rgb(${c(168)},${c(34)},${c(27)})`);
				grad.addColorStop(1, `rgb(${c(112)},${c(22)},${c(17)})`);
				g.fillStyle = grad;
				g.beginPath();
				g.arc(0, 0, r, 0, Math.PI * 2);
				g.fill();
				g.restore();
			}
	}
	const texture = new THREE.CanvasTexture(canvas);
	texture.name = 'Tex_ShellBackdrop';
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
	texture.repeat.set(10, 5);
	texture.anisotropy = 2;
	texture.userData.bytes = Math.round(size * size * 4 * (4 / 3));
	return texture;
}

/**
 * Builds the full shell round a point (the design eye E, world space).
 * Group `Cell_Shell` with `Cell_Shell_RBC_Full`, `Cell_Shell_RBC_Medium`,
 * `Cell_Shell_Platelet`, `Cell_Shell_Leuko`, `Cell_Shell_Backdrop`.
 *
 * @param {{ textures: { ruffle: THREE.Texture } }} options
 */
export function createTrueDensityShell(options) {
	const t0 = performance.now();
	const rows = tableRows();
	// Per kind: the rows that are drawn (near to far), then the rows inside
	// the cockpit. Each mesh's `count` covers the drawn rows only; the boot
	// picture (no cockpit in it) draws them all (`setCockpitCut(false)`).
	const visible = (k) => rows.filter((r) => r.kind === k && !r.hidden);
	const hidden = (k) => rows.filter((r) => r.kind === k && r.hidden);
	const rbcVisible = visible('rbc');
	const platelets = [...visible('platelet'), ...hidden('platelet')];
	const leukos = [...visible('leuko'), ...hidden('leuko')];
	const group = new THREE.Group();
	group.name = 'Cell_Shell';
	group.userData.exaggeration = 'true-density'; // the one view NOT thinned
	const common = {
		nearFade: true,
		nearFadeRange: SHELL_NEAR_FADE,
		redden: SHELL_REDDEN,
	};
	const m4 = new THREE.Matrix4();
	const pos = new THREE.Vector3();
	const quat = new THREE.Quaternion();
	const one = new THREE.Vector3(1, 1, 1);
	const fill = (mesh, list) => {
		const v = mesh.geometry.attributes.aBioVar;
		list.forEach((r, i) => {
			pos.fromArray(r.p);
			quat.fromArray(r.q);
			m4.compose(pos, quat, one);
			mesh.setMatrixAt(i, m4);
			if (r.kind === 'rbc') v.array[i * 4] = sizeOf(r);
		});
		mesh.instanceMatrix.needsUpdate = true;
		v.needsUpdate = true;
		mesh.count = list.length;
	};
	const sizeOf = (r) => proxyReach('rbc', r.index) / 0.078;
	const make = (name, kind, lod, list, order, types) => {
		const material = createCellMaterial({
			kind,
			lod: 'shell',
			ruffle: options.textures.ruffle,
			...common,
		});
		material.name = `Bio_Cell_${kind}_shell_${lod}`;
		const mesh = createCellMesh({
			kind,
			lod,
			capacity: Math.max(1, list.length),
			material,
			name,
			salt: 50 + order,
			types,
		});
		mesh.renderOrder = order;
		fill(mesh, list);
		group.add(mesh);
		return mesh;
	};
	const meshes = {
		rbcFull: make(
			'Cell_Shell_RBC_Full',
			'rbc',
			'full',
			rbcVisible.slice(0, FRONT_FULL),
			10,
		),
		rbcMedium: make(
			'Cell_Shell_RBC_Medium',
			'rbc',
			'medium',
			[...rbcVisible.slice(FRONT_FULL), ...hidden('rbc')],
			30,
		),
		platelet: make('Cell_Shell_Platelet', 'platelet', 'scan', platelets, 31),
		leuko: make(
			'Cell_Shell_Leuko',
			'leuko',
			'detailed',
			leukos,
			32,
			// the type follows the generator index, as the collision proxy does
			leukos.map((r) => (r.index % 2 ? 'lymphocyte' : 'neutrophil')),
		),
	};
	const drawnCounts = {
		rbcFull: meshes.rbcFull.count,
		rbcMedium: rbcVisible.length - meshes.rbcFull.count,
		platelet: visible('platelet').length,
		leuko: visible('leuko').length,
	};
	const allCounts = {
		rbcFull: meshes.rbcFull.count,
		rbcMedium: meshes.rbcMedium.count,
		platelet: platelets.length,
		leuko: leukos.length,
	};
	/** true: only the rows outside the cockpit (the world); false: all. */
	const setCockpitCut = (cut) => {
		const c = cut ? drawnCounts : allCounts;
		for (const key of Object.keys(c)) meshes[key].count = c[key];
	};
	setCockpitCut(true);
	const backdropTexture = createPackedCellTexture();
	const backdropMaterial = new THREE.MeshBasicMaterial({
		name: 'Bio_ShellBackdrop',
		map: backdropTexture,
		color: new THREE.Color(1, 1, 1),
		side: THREE.BackSide,
		fog: true,
	});
	backdropMaterial.userData.bio = { kind: 'backdrop', lod: 'shell' };
	const backdrop = new THREE.Mesh(
		new THREE.SphereGeometry(BACKDROP_RADIUS, 48, 24),
		backdropMaterial,
	);
	backdrop.name = 'Cell_Shell_Backdrop';
	backdrop.renderOrder = 60;
	group.add(backdrop);
	meshes.backdrop = backdrop;

	const triangles =
		meshes.rbcFull.count * meshes.rbcFull.userData.trianglesPerInstance +
		meshes.rbcMedium.count * meshes.rbcMedium.userData.trianglesPerInstance +
		meshes.platelet.count * meshes.platelet.userData.trianglesPerInstance +
		meshes.leuko.count * meshes.leuko.userData.trianglesPerInstance +
		backdrop.geometry.index.count / 3;
	return {
		group,
		meshes,
		rows,
		/** The rows drawn in the world (outside the cockpit). */
		drawnRows: rows.filter((r) => !r.hidden),
		setCockpitCut,
		textures: [backdropTexture],
		stats: {
			tableCounts: table.counts,
			drawn: { ...drawnCounts },
			hiddenByCockpit: rows.reduce(
				(acc, r) => {
					if (r.hidden) {
						acc.total++;
						acc[r.hidden] = (acc[r.hidden] || 0) + 1;
					}
					return acc;
				},
				{ total: 0 },
			),
			trianglesPerEye: triangles,
			draws: 5,
			layoutStats: table.stats,
			buildMs: Math.round(performance.now() - t0),
		},
	};
}

/**
 * Sight-line check of E.3 / audit A-17 on the collision proxies: from
 * `origin` (relative to E), the share of directions inside the band that
 * end on a cell within the shell. `band` is { yaw, pitch } (symmetric)
 * or { yaw, pitchMin, pitchMax } in degrees. Returns { share, rays,
 * meanFirstHit, meanHitCellCentre }.
 */
export function shellSightLines(
	rows,
	origin = [0, 0, 0],
	band = { yaw: 70, pitch: 26 },
	steps = [56, 22],
) {
	const cells = rows.map((r) => ({
		r,
		reach: proxyReach(r.kind, r.index),
		spheres: null,
	}));
	let hits = 0;
	let rays = 0;
	let sum = 0;
	let sumCentre = 0;
	const raySphere = (o, d, c, rad) => {
		const lx = c[0] - o[0];
		const ly = c[1] - o[1];
		const lz = c[2] - o[2];
		const tc = lx * d[0] + ly * d[1] + lz * d[2];
		if (tc < 0) return Infinity;
		const d2 = lx * lx + ly * ly + lz * lz - tc * tc;
		if (d2 > rad * rad) return Infinity;
		return tc - Math.sqrt(rad * rad - d2);
	};
	for (let j = 0; j < steps[1]; j++)
		for (let i = 0; i < steps[0]; i++) {
			const yaw = (((i + 0.5) / steps[0]) * 2 - 1) * band.yaw * (Math.PI / 180);
			const p0 = band.pitchMin !== undefined ? band.pitchMin : -band.pitch;
			const p1 = band.pitchMax !== undefined ? band.pitchMax : band.pitch;
			const pitch = (p0 + ((j + 0.5) / steps[1]) * (p1 - p0)) * (Math.PI / 180);
			const d = [
				Math.sin(yaw) * Math.cos(pitch),
				Math.sin(pitch),
				-Math.cos(yaw) * Math.cos(pitch),
			];
			let best = Infinity;
			let bestCell = null;
			for (const c of cells) {
				if (raySphere(origin, d, c.r.p, c.reach) === Infinity) continue;
				if (!c.spheres)
					c.spheres = proxySpheres(c.r.kind, c.r.index, c.r.p, c.r.q);
				for (const s of c.spheres) {
					const t = raySphere(origin, d, s, s[3]);
					if (t < best) {
						best = t;
						bestCell = c;
					}
				}
			}
			rays++;
			if (best < 1.25) {
				hits++;
				sum += best;
				const p = bestCell.r.p;
				sumCentre += Math.hypot(
					p[0] - origin[0],
					p[1] - origin[1],
					p[2] - origin[2],
				);
			}
		}
	return {
		share: +(hits / rays).toFixed(4),
		rays,
		meanFirstHit: hits ? +(sum / hits).toFixed(3) : null,
		meanHitCellCentre: hits ? +(sumCentre / hits).toFixed(3) : null,
	};
}

/**
 * The foot of the picture (UI-31): drawn size over real size at the
 * picture centre, and the 10 um scale bar, for a picture `pictureWidthDeg`
 * wide drawn on the UI shell of radius `pageRadius` (UI_RULES: 40 degrees,
 * 1.25 m). `centreDepth` = mean distance of the cells hit at the centre.
 */
export function shellPictureFoot(
	centreDepth,
	pictureWidthDeg = 40,
	pageRadius = 1.25,
	fieldDeg = 140,
) {
	const squeeze = pictureWidthDeg / fieldDeg;
	const realUm = 7.8;
	const angle = 2 * Math.atan(0.078 / centreDepth); // a nominal cell, radians
	const drawnM = angle * squeeze * pageRadius;
	const magnification = drawnM / (realUm * 1e-6);
	const barM = 10e-6 * magnification;
	return {
		magnification: Math.round(magnification),
		scaleBar10umM: +barM.toFixed(4),
		scaleBar10umDeg: +((barM / pageRadius) * (180 / Math.PI)).toFixed(2),
		centreDepth: +centreDepth.toFixed(3),
		pictureWidthDeg,
		pageRadius,
	};
}

const REMAP_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
	vUv = uv;
	gl_Position = vec4( position.xy, 0.0, 1.0 );
}
`;
const REMAP_FRAGMENT = /* glsl */ `
uniform samplerCube uCube;
uniform vec2 uField;
uniform vec2 uTexel;
varying vec2 vUv;
vec3 dirAt( vec2 uv ) {
	float yaw = ( uv.x - 0.5 ) * uField.x;
	float pitch = ( uv.y - 0.5 ) * uField.y;
	return vec3( sin( yaw ) * cos( pitch ), sin( pitch ), - cos( yaw ) * cos( pitch ) );
}
void main() {
	vec3 c = vec3( 0.0 );
	c += textureCube( uCube, dirAt( vUv + uTexel * vec2( -0.25, -0.25 ) ) ).rgb;
	c += textureCube( uCube, dirAt( vUv + uTexel * vec2( 0.25, -0.25 ) ) ).rgb;
	c += textureCube( uCube, dirAt( vUv + uTexel * vec2( -0.25, 0.25 ) ) ).rgb;
	c += textureCube( uCube, dirAt( vUv + uTexel * vec2( 0.25, 0.25 ) ) ).rgb;
	gl_FragColor = vec4( c * 0.25, 1.0 );
}
`;

/**
 * Renders the picture form ONCE (boot, outside the XR session): a cube
 * render of the shell at E, remapped to an equal-angle band of 140 x 52
 * degrees, 1,024 x 381, read back into a 2D canvas. The shell group is
 * re-parented into a temporary scene for the render and put back; it is
 * drawn with disposable clones of its materials, so the bake-only
 * programs (render-target keys) are released afterwards.
 *
 * @param {THREE.WebGLRenderer} renderer
 * @param {object} shell  result of createTrueDensityShell
 * @param {THREE.Vector3} eye  world position of E (the shell is placed there)
 * @param {object} [o]  { width, height, fieldDeg: [h, v], cubeSize, fog }
 */
export function renderShellPicture(renderer, shell, eye, o = {}) {
	if (renderer.xr.isPresenting)
		throw new Error('renderShellPicture: render at boot, not in the session');
	const t0 = performance.now();
	const width = o.width || 1024;
	const height = o.height || 381;
	const field = o.fieldDeg || [140, 52];
	const cubeSize = o.cubeSize || 1024;
	const tmp = new THREE.Scene();
	tmp.background = linearColor(PALETTE.bloodScarlet);
	if (o.fog) tmp.fog = o.fog;
	const parent = shell.group.parent;
	const wasVisible = shell.group.visible;
	tmp.add(shell.group);
	shell.group.visible = true;
	// The picture has no cockpit in it: draw every row of the table.
	if (shell.setCockpitCut) shell.setCockpitCut(false);
	const head = BIO_SHARED.uHeadPos.value.clone();
	BIO_SHARED.uHeadPos.value.copy(eye);
	// Bake-only materials: a render target compiles another program per
	// material (no tone mapping in the key), so the bake draws CLONES and
	// disposes them afterwards - their programs are released and never
	// count against the lesson's 40 (PB E.3; T-006 program pass). Clones
	// share the uniform objects (same values, shared rig, shared textures).
	const swapped = [];
	shell.group.traverse((o) => {
		if (!o.isMesh || !o.material) return;
		const original = o.material;
		const bake = original.clone();
		if (original.uniforms) bake.uniforms = original.uniforms;
		bake.name = `${original.name}_bake`;
		o.material = bake;
		swapped.push([o, original, bake]);
	});

	const cubeTarget = new THREE.WebGLCubeRenderTarget(cubeSize, {
		generateMipmaps: true,
		minFilter: THREE.LinearMipmapLinearFilter,
		colorSpace: THREE.SRGBColorSpace,
	});
	const cubeCamera = new THREE.CubeCamera(0.05, 10, cubeTarget);
	cubeCamera.position.copy(eye);
	tmp.add(cubeCamera);
	cubeCamera.update(renderer, tmp);

	const target = new THREE.WebGLRenderTarget(width, height, {
		colorSpace: THREE.SRGBColorSpace,
		depthBuffer: false,
	});
	const quadMaterial = new THREE.ShaderMaterial({
		uniforms: {
			uCube: { value: cubeTarget.texture },
			uField: {
				value: new THREE.Vector2(
					(field[0] * Math.PI) / 180,
					(field[1] * Math.PI) / 180,
				),
			},
			uTexel: { value: new THREE.Vector2(1 / width, 1 / height) },
		},
		vertexShader: REMAP_VERTEX,
		fragmentShader: REMAP_FRAGMENT,
		depthTest: false,
		depthWrite: false,
	});
	const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), quadMaterial);
	quad.frustumCulled = false;
	const quadScene = new THREE.Scene();
	quadScene.add(quad);
	const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
	const previousTarget = renderer.getRenderTarget();
	renderer.setRenderTarget(target);
	renderer.render(quadScene, quadCamera);
	const pixels = new Uint8Array(width * height * 4);
	renderer.readRenderTargetPixels(target, 0, 0, width, height, pixels);
	renderer.setRenderTarget(previousTarget);

	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	const g = canvas.getContext('2d');
	const image = g.createImageData(width, height);
	for (let y = 0; y < height; y++) {
		const src = (height - 1 - y) * width * 4;
		image.data.set(pixels.subarray(src, src + width * 4), y * width * 4);
	}
	g.putImageData(image, 0, 0);

	// Put everything back; free the GPU objects.
	tmp.remove(cubeCamera);
	if (parent) parent.add(shell.group);
	else tmp.remove(shell.group);
	shell.group.visible = wasVisible;
	if (shell.setCockpitCut) shell.setCockpitCut(true);
	BIO_SHARED.uHeadPos.value.copy(head);
	for (const [o, original, bake] of swapped) {
		o.material = original;
		bake.dispose();
	}
	cubeTarget.dispose();
	target.dispose();
	quad.geometry.dispose();
	quadMaterial.dispose();

	// Foot: the cells at the picture centre (within 3 degrees).
	const centre = shellSightLines(
		shell.rows,
		[0, 0, 0],
		{ yaw: 3, pitch: 3 },
		[9, 9],
	);
	const foot = shellPictureFoot(centre.meanHitCellCentre);
	return {
		canvas,
		width,
		height,
		fieldDeg: field,
		projection: 'equirectangular',
		foot,
		bytesResidentIfTexture: Math.round(width * height * 4 * (4 / 3)),
		ms: Math.round(performance.now() - t0),
	};
}
