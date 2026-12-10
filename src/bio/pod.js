/**
 * @file The red-cell pod: the look of the lesson-wide rest frame on the
 * Update 02 route (T-008 Wave B; owner of the look: cell-lookdev-artist;
 * zones and placement: xr-interaction-engineer, UI-149, J.16 ruling 1).
 * ART_BIBLE V.4.2; render V02 addendum B.3 ruling 7 (opaque, the cockpit's
 * stock key with an atlas region, never vertex colours); bio R-7 (the D.1
 * single-cell palette, the same colour as every red neighbour).
 *
 * Seen from inside, three cues make it a red cell without ever showing it
 * from outside:
 *   1. the RIM: the side membrane is the inside of the cell's thick torus
 *      rim, widest at the eye line (radius about 1.0 m round the eye axis,
 *      J.17 ruling 6: outline 2.4 m), with one soft horizontal rim line at
 *      the eye line (UI-149: a world-fixed horizon, >= 0.3 degree);
 *   2. the DIMPLE: over the head the membrane sags toward the centre (the
 *      biconcave form felt from inside), its middle at 1.90 m, the rim's
 *      top at about 2.05 m;
 *   3. the MEMBRANE: one smooth, matte, seamless skin; RBC Thick on the rim,
 *      shading to RBC Thin toward the dimple's middle and on the rolled lip
 *      round the window, a very faint low-frequency undulation baked into
 *      the same small map (no seams, panels, text or grid).
 * The window (UI-149: yaw -44..+44, elevation -27.8..+25 from E) is cut out
 * of the membrane with rounded corners and framed by a rolled lip (radius
 * 5 cm) that catches a soft highlight. Below the window the console and the
 * sill stay xr's (src/core/cockpit.js); the membrane's lower part hides
 * behind them.
 *
 * Seat frame (E = (0, 1.20, 0), -Z forward). Group `Pod_Hull` (meshes
 * `Pod_Membrane`, `Pod_Lip`, `Pod_RimLine`); xr parents it to
 * `Cockpit_Root` and hides the capsule's cheeks and hoop on the u02 route.
 * Materials: `MeshStandardMaterial` with a map (one 128 x 256 RGBA map, made
 * once at load: about 0.17 MiB with mips), `fog: false` (rest frame), opaque;
 * three instances share one program key (render confirms the key in Wave C).
 * Never animated, never pulsing, never emissive.
 */
import * as THREE from 'three';

const DEG = Math.PI / 180;
const EYE = 1.2;

/** Look values (design; xr owns the window and every zone). */
export const POD_LOOK = Object.freeze({
	thin: 0xf0d8c5, // RBC Thin (D.1)
	thick: 0xd4805a, // RBC Thick (D.1)
	windowYaw: 44,
	windowTop: 25,
	windowBottom: -27.8,
	// T-009 ride pass 2: rounder corners, a thinner rolled lip and the
	// membrane thinning (paler) over the last `edgeThinDeg` before the
	// aperture, so the window reads as an opening in a membrane, not a
	// bezel round a screen (xr's window box UI-149 unchanged)
	cornerDeg: 12,
	lipRadius: 0.022,
	edgeThinDeg: 14,
	/** lip colour multiplier (the thin end of the map, toned down) */
	lipTone: 0xc9b2a8,
	roughness: 0.92,
	/** emissive lift of the shadow side (sRGB hex; design) */
	glow: 0x4a2c1e,
});

/** Inner profile of the pod (radius from the eye axis, height), from the
 *  skirt to the dimple's middle: the inside of the rim torus, widest at the
 *  eye line, then the sagging dimple. */
const PROFILE = [
	[0.9, -0.6],
	[0.93, 0.2],
	[0.97, 0.75],
	[1.0, EYE],
	[0.985, 1.55],
	[0.93, 1.82],
	[0.8, 2.02],
	[0.6, 2.04],
	[0.38, 1.97],
	[0.18, 1.92],
	[0.0, 1.9],
];

function profileAt(t) {
	const f = t * (PROFILE.length - 1);
	const i = Math.min(PROFILE.length - 2, Math.floor(f));
	const k = f - i;
	// Catmull-Rom through the profile for a smooth membrane
	const p = (j) => PROFILE[Math.min(PROFILE.length - 1, Math.max(0, j))];
	const a = p(i - 1);
	const b = p(i);
	const c = p(i + 1);
	const d = p(i + 2);
	const cr = (q) => 0.5 * (2 * b[q] + (-a[q] + c[q]) * k + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * k * k + (-a[q] + 3 * b[q] - 3 * c[q] + d[q]) * k * k * k);
	return [cr(0), cr(1)];
}

/** Signed "inside the window" measure in degrees (> 0 inside), rounded corners. */
function windowInside(yawDeg, elevDeg) {
	const L = POD_LOOK;
	const cx = 0;
	const cy = (L.windowTop + L.windowBottom) / 2;
	const hx = L.windowYaw;
	const hy = (L.windowTop - L.windowBottom) / 2;
	const r = L.cornerDeg;
	const qx = Math.abs(yawDeg - cx) - (hx - r);
	const qy = Math.abs(elevDeg - cy) - (hy - r);
	const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
	return -outside;
}

const WIN_CY = (POD_LOOK.windowTop + POD_LOOK.windowBottom) / 2;

/** The window outline's point (yaw, elev) on the ray from the window's
 *  centre through (dYaw, dElev) (degrees from the centre), by bisection. */
function outlineAt(dYaw, dElev) {
	let lo = 0;
	let hi = 4;
	for (let k = 0; k < 28; k++) {
		const m = (lo + hi) / 2;
		if (windowInside(dYaw * m, WIN_CY + dElev * m) > 0) lo = m;
		else hi = m;
	}
	return [dYaw * lo, WIN_CY + dElev * lo];
}

/** The membrane's map: u around the yaw, v up the profile. RBC Thick on the
 *  rim, Thin toward the dimple's middle and toward the window's edge (the
 *  membrane thins into the rolled lip); faint low-frequency undulation. */
function membraneMap() {
	const W = 128;
	const H = 256;
	const data = new Uint8Array(W * H * 4);
	// the map holds sRGB bytes: lerp in sRGB from the hex values (a
	// THREE.Color would hand back linear values)
	const rgb = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
	const thin = rgb(POD_LOOK.thin);
	const thick = rgb(POD_LOOK.thick);
	for (let y = 0; y < H; y++) {
		const v = y / (H - 1);
		// thickness: thickest round the eye line (the rim), thinning toward
		// the dimple's middle (v 1) and a little toward the skirt
		const rimV = 0.42;
		const thinness = v > rimV ? Math.pow((v - rimV) / (1 - rimV), 1.4) : 0.18 * ((rimV - v) / rimV);
		const [pr, py] = profileAt(v);
		const elev = Math.atan2(py - EYE, pr) / DEG;
		for (let x = 0; x < W; x++) {
			const u = x / W;
			// periodic, very low amplitude undulation (period about 0.4 m)
			const und = 0.025 * Math.sin(2 * Math.PI * (u * 15 + 0.3 * Math.sin(2 * Math.PI * v * 3))) * Math.sin(2 * Math.PI * v * 9 + 1.7);
			// the texel's direction from E (u = yaw / 360, wrapped to +-180)
			const yaw = ((u + 0.5) % 1) * 360 - 180;
			const out = -windowInside(yaw, elev);
			const edge = out > 0 ? 1 - Math.min(1, out / POD_LOOK.edgeThinDeg) : 0;
			const f = Math.min(1, Math.max(0, thinness, 0.8 * edge * edge * (3 - 2 * edge)));
			const k = 1 + und;
			const i = (y * W + x) * 4;
			for (let ch = 0; ch < 3; ch++) data[i + ch] = Math.min(255, (thick[ch] + (thin[ch] - thick[ch]) * f) * k);
			data[i + 3] = 255;
		}
	}
	const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
	t.colorSpace = THREE.SRGBColorSpace;
	t.wrapS = THREE.RepeatWrapping;
	t.wrapT = THREE.ClampToEdgeWrapping;
	t.generateMipmaps = true;
	t.minFilter = THREE.LinearMipmapLinearFilter;
	t.magFilter = THREE.LinearFilter;
	t.name = 'Pod_MembraneMap';
	t.needsUpdate = true;
	return t;
}

/**
 * Build the hull. Options: `segments` around (default 96), `rows` (40).
 * @returns {{ group: THREE.Group, materials: THREE.Material[], texture: THREE.Texture, stats: () => object }}
 */
export function createPodHull(options = {}) {
	const nu = options.segments || 96;
	const nv = options.rows || 40;
	const map = membraneMap();
	// a dim warm emissive lifts the membrane's shadow side: the "light seen
	// through a thin membrane" of V.4.2, faked on an opaque surface (a
	// uniform, not a key change); never pulsing
	const mat = new THREE.MeshStandardMaterial({ name: 'Pod_MembraneMaterial', map, roughness: POD_LOOK.roughness, metalness: 0, emissive: POD_LOOK.glow, fog: false, side: THREE.FrontSide });
	const P = [];
	const N = [];
	const UV = [];
	const keep = [];
	const pt = (u, t) => {
		const [r, y] = profileAt(t);
		const a = u * 2 * Math.PI;
		return new THREE.Vector3(r * Math.sin(a), y, -r * Math.cos(a));
	};
	for (let j = 0; j <= nv; j++) {
		const t = j / nv;
		for (let i = 0; i <= nu; i++) {
			const u = i / nu;
			const p = pt(u, t);
			// inward normal (towards the eye axis / down from the dimple), by
			// finite differences
			const du = pt(u + 1e-3, t).sub(p);
			const dt = pt(u, Math.min(1, t + 1e-3)).sub(pt(u, Math.max(0, t - 1e-3)));
			const n = new THREE.Vector3().crossVectors(dt, du).normalize();
			const toAxis = new THREE.Vector3(-p.x, EYE - p.y, -p.z);
			if (n.dot(toAxis) < 0) n.negate();
			P.push(p.x, p.y, p.z);
			N.push(n.x, n.y, n.z);
			UV.push(u, t);
			const yaw = Math.atan2(p.x, -p.z) / DEG;
			const elev = Math.atan2(p.y - EYE, Math.hypot(p.x, p.z)) / DEG;
			keep.push(windowInside(yaw, elev));
		}
	}
	const I = [];
	const row = nu + 1;
	for (let j = 0; j < nv; j++)
		for (let i = 0; i < nu; i++) {
			const a = j * row + i;
			const b = a + 1;
			const c = a + row;
			const d = c + 1;
			// drop quads inside the window (all four corners inside)
			if (Math.min(keep[a], keep[b], keep[c], keep[d]) > 0) continue;
			I.push(a, c, b, b, c, d);
		}
	// T-009 pass 2: the kept quads' corners that lie inside the window are
	// moved out onto the window's outline (from its centre), so the cut is
	// one clean rounded line for the thin lip (no stair steps at corners)
	const moved = new Uint8Array(keep.length);
	for (const v of I) {
		if (moved[v] || !(keep[v] > 0)) continue;
		moved[v] = 1;
		const yaw = Math.atan2(P[3 * v], -P[3 * v + 2]) / DEG;
		const elev = Math.atan2(P[3 * v + 1] - EYE, Math.hypot(P[3 * v], P[3 * v + 2])) / DEG;
		const q = outlineAt(yaw, elev - WIN_CY);
		const hit = surfaceAt(q[0], q[1]);
		if (!hit) continue;
		P[3 * v] = hit.x;
		P[3 * v + 1] = hit.y;
		P[3 * v + 2] = hit.z;
		const u0 = UV[2 * v];
		const u1 = (((q[0] / 360) % 1) + 1) % 1;
		UV[2 * v] = Math.abs(u1 - u0) > 0.5 ? u1 + Math.sign(u0 - u1) : u1;
		UV[2 * v + 1] = hit.t;
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
	g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
	g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
	g.setIndex(I);
	// face the inside (the student): wind by the inward normals
	orient(g);
	g.computeBoundingSphere();
	const membrane = new THREE.Mesh(g, mat);
	membrane.name = 'Pod_Membrane';

	// window edge: snap the membrane's cut to the rounded window by a lip
	// tube along the window outline, on the membrane surface
	const lipPts = [];
	const L = POD_LOOK;
	const loop = 160;
	for (let k = 0; k < loop; k++) {
		const a = (k / loop) * 2 * Math.PI;
		// the window's own outline (the membrane's cut, outlineAt)
		const [yaw, elev] = outlineAt(L.windowYaw * Math.cos(a), ((L.windowTop - L.windowBottom) / 2) * Math.sin(a));
		// the point of the membrane in that direction (search the profile)
		const p = surfaceAt(yaw, elev);
		if (p) lipPts.push(p);
	}
	const lipCurve = new THREE.CatmullRomCurve3(lipPts, true, 'centripetal');
	const lipGeo = new THREE.TubeGeometry(lipCurve, 200, L.lipRadius, 8, true);
	const lipMap = map;
	const lipMat = new THREE.MeshStandardMaterial({ name: 'Pod_LipMaterial', map: lipMap, color: POD_LOOK.lipTone, roughness: 0.8, metalness: 0, fog: false });
	// the lip samples the thin end of the map
	const luv = lipGeo.attributes.uv;
	for (let i = 0; i < luv.count; i++) luv.setXY(i, luv.getX(i) * 6, 0.97);
	const lip = new THREE.Mesh(lipGeo, lipMat);
	lip.name = 'Pod_Lip';

	// the rim line at the eye line, round the back from yaw +44 to -44
	const rimPts = [];
	for (let k = 0; k <= 120; k++) {
		const yaw = L.windowYaw + 2 + ((360 - 2 * L.windowYaw - 4) * k) / 120;
		const p = surfaceAt(yaw, 0, -0.012);
		if (p) rimPts.push(p);
	}
	const rimGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts, false, 'centripetal'), 120, 0.006, 5, false);
	const ruv = rimGeo.attributes.uv;
	for (let i = 0; i < ruv.count; i++) ruv.setXY(i, ruv.getX(i) * 20, 0.9);
	const rimMat = new THREE.MeshStandardMaterial({ name: 'Pod_RimLineMaterial', map, roughness: 0.8, metalness: 0, fog: false });
	const rim = new THREE.Mesh(rimGeo, rimMat);
	rim.name = 'Pod_RimLine';

	const group = new THREE.Group();
	group.name = 'Pod_Hull';
	group.add(membrane, lip, rim);
	group.userData.exaggeration = ['vehicle', 'stretched'];
	group.userData.source = 'src/bio/pod.js (ART_BIBLE V.4.2)';
	return {
		group,
		materials: [mat, lipMat, rimMat],
		texture: map,
		stats: () => ({
			triangles: g.index.count / 3 + lipGeo.index.count / 3 + rimGeo.index.count / 3,
			draws: 3,
			textureMiB: +((128 * 256 * 4 * 4) / 3 / 1048576).toFixed(3),
		}),
	};
}

/** Membrane point in the direction (yaw, elev) from E, optionally pulled
 *  inward by `inset` metres. */
function surfaceAt(yawDeg, elevDeg, inset = 0) {
	const dir = new THREE.Vector3(Math.sin(yawDeg * DEG) * Math.cos(elevDeg * DEG), Math.sin(elevDeg * DEG), -Math.cos(yawDeg * DEG) * Math.cos(elevDeg * DEG));
	// march the profile: find t where the ray from E meets the surface
	let prev = null;
	for (let k = 0; k <= 400; k++) {
		const t = k / 400;
		const [r, y] = profileAt(t);
		// the ray's height at horizontal distance r
		const h = Math.hypot(dir.x, dir.z);
		const yr = EYE + (h > 1e-6 ? (dir.y / h) * r : 0);
		const diff = y - yr;
		if (prev !== null && Math.sign(diff) !== Math.sign(prev.diff)) {
			const f = prev.diff / (prev.diff - diff);
			const rr = prev.r + (r - prev.r) * f;
			const yy = prev.y + (y - prev.y) * f;
			const out = new THREE.Vector3(dir.x / Math.max(h, 1e-6) * rr, yy, (dir.z / Math.max(h, 1e-6)) * rr);
			out.t = (k - 1 + f) / 400;
			if (inset) out.addScaledVector(new THREE.Vector3(-out.x, EYE - out.y, -out.z).normalize(), inset);
			return out;
		}
		prev = { diff, r, y };
	}
	return null;
}

function orient(g) {
	const p = g.attributes.position;
	const n = g.attributes.normal;
	const idx = g.index.array;
	const a = new THREE.Vector3();
	const b = new THREE.Vector3();
	const c = new THREE.Vector3();
	const m = new THREE.Vector3();
	for (let i = 0; i < idx.length; i += 3) {
		a.fromBufferAttribute(p, idx[i]);
		b.fromBufferAttribute(p, idx[i + 1]).sub(a);
		c.fromBufferAttribute(p, idx[i + 2]).sub(a);
		m.fromBufferAttribute(n, idx[i]);
		if (b.cross(c).dot(m) < 0) {
			const t = idx[i + 1];
			idx[i + 1] = idx[i + 2];
			idx[i + 2] = t;
		}
	}
}
