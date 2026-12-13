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
 *
 * Forms (`createPodHull({ podForm })`, T-010, D-054 (3), V4-DESIGN-SPEC 3;
 * ART_BIBLE V.14.3); xr owns every angle and the gate (adult ride test):
 *   'panorama' (default, route V)  NO side membrane: open glass-free all
 *       round between a level SILL RING at elevation -27.8 (the cell's thick
 *       rim seen from inside, flat-topped 0.11 m deep, its rolled top lip in
 *       RBC Thin) and a BROW at +38 (the sagging dimple); five slim struts
 *       (4 cm) at yaw +-55, +-125 and 180 join them; struts and the brow's
 *       lip matte Capsule Pearl. No glass surface is drawn (R3 rec. 9). Two
 *       draws (`Pod_Membrane` = sill + brow + sill top, `Pod_Lip` = both
 *       lips + struts); no rim line (there is no membrane at the eye line).
 *   'window'  fallback A: the membrane with a wide window (yaw +-62, top
 *       +36, bottom -27.8, corners 8 degrees, thin lip)
 *   'classic' today's pod (yaw +-44, -27.8..+25, corners 12)
 */
import * as THREE from 'three';

const DEG = Math.PI / 180;
const EYE = 1.2;

/** The forms' window boxes (degrees from E) and lips (design; xr's zones). */
export const POD_FORMS = Object.freeze({
	classic: Object.freeze({ windowYaw: 44, windowTop: 25, windowBottom: -27.8, cornerDeg: 12, lipRadius: 0.022 }),
	window: Object.freeze({ windowYaw: 62, windowTop: 36, windowBottom: -27.8, cornerDeg: 8, lipRadius: 0.014 }),
	panorama: Object.freeze({ windowYaw: 180, windowTop: 38, windowBottom: -27.8, cornerDeg: 0, lipRadius: 0.016, sillDepth: 0.11, struts: Object.freeze([55, -55, 125, -125, 180]), strutRadius: 0.02, pearl: 0xe6ded6 }),
});
/** The form being built (createPodHull sets it; the helpers read it). */
let F = POD_FORMS.classic;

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
	const L = F;
	if (L.struts) return Math.min(elevDeg - L.windowBottom, L.windowTop - elevDeg);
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


/** The window outline's point (yaw, elev) on the ray from the window's
 *  centre through (dYaw, dElev) (degrees from the centre), by bisection. */
function outlineAt(dYaw, dElev) {
	const WIN_CY = (F.windowTop + F.windowBottom) / 2;
	// panorama: the band's nearer edge at the same yaw
	if (F.struts) return [dYaw, dElev < 0 ? F.windowBottom : F.windowTop];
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
	const pearl = rgb(POD_FORMS.panorama.pearl);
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
			// rows 0-1 (the skirt's foot, never seen): Capsule Pearl for the
			// panorama's struts and brow lip (the same map, no new texture)
			for (let ch = 0; ch < 3; ch++) data[i + ch] = y < 2 ? pearl[ch] : Math.min(255, (thick[ch] + (thin[ch] - thick[ch]) * f) * k);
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
 * Build the hull. Options: `podForm` 'panorama' (default) | 'window' |
 * 'classic', `segments` around (default 96), `rows` (40).
 * @returns {{ group: THREE.Group, materials: THREE.Material[], texture: THREE.Texture, stats: () => object }}
 */
export function createPodHull(options = {}) {
	const nu = options.segments || 96;
	const nv = options.rows || 40;
	F = POD_FORMS[options.podForm] || POD_FORMS.panorama;
	const pano = !!F.struts;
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
		const q = outlineAt(yaw, elev - (F.windowTop + F.windowBottom) / 2);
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
	// panorama: the sill's flat top (0.11 m deep, level at -27.8 all round):
	// RBC Thick at the membrane, Thin toward its rolled inner lip
	const sill = [];
	if (pano) {
		const v0 = P.length / 3;
		for (let i = 0; i <= nu; i++) {
			const o = surfaceAt((i / nu) * 360, F.windowBottom);
			const h = Math.hypot(o.x, o.z);
			const k = (h - F.sillDepth) / h;
			sill.push(new THREE.Vector3(o.x * k, o.y, o.z * k));
			P.push(o.x, o.y, o.z, o.x * k, o.y, o.z * k);
			N.push(0, 1, 0, 0, 1, 0);
			UV.push(i / nu, 0.42, i / nu, 0.97);
			if (i < nu) {
				const a = v0 + 2 * i;
				I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
			}
		}
		sill.pop();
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

	// the lips (and the panorama's struts): one mesh on the same map; the
	// rows of the map give the colours (thin end; Capsule Pearl rows 0-1)
	const L = F;
	const tubes = [];
	const tube = (pts, closed, radius, v, rep = 6) => {
		const t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed, 'centripetal'), closed ? 200 : 24, radius, 8, closed);
		const uv = t.attributes.uv;
		for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rep, v);
		tubes.push(t);
	};
	const PEARL_V = 0.5 / 256;
	if (pano) {
		// the sill's rolled top lip, the brow's lower lip, five struts
		tube(sill, true, L.lipRadius, 0.97);
		const brow = [];
		for (let k = 0; k < 160; k++) brow.push(surfaceAt((k / 160) * 360, L.windowTop, -0.01));
		tube(brow, true, L.lipRadius, PEARL_V);
		for (const yaw of L.struts) {
			const pts = [];
			for (let k = 0; k <= 12; k++) pts.push(surfaceAt(yaw, L.windowBottom + ((L.windowTop - L.windowBottom) * k) / 12, L.strutRadius));
			tube(pts, false, L.strutRadius, PEARL_V, 1);
		}
	} else {
		// window edge: a lip tube along the rounded window outline, on the membrane
		const lipPts = [];
		for (let k = 0; k < 160; k++) {
			const a = (k / 160) * 2 * Math.PI;
			const [yaw, elev] = outlineAt(L.windowYaw * Math.cos(a), ((L.windowTop - L.windowBottom) / 2) * Math.sin(a));
			const p = surfaceAt(yaw, elev);
			if (p) lipPts.push(p);
		}
		tube(lipPts, true, L.lipRadius, 0.97);
	}
	const lipGeo = mergeTubes(tubes);
	const lipMat = new THREE.MeshStandardMaterial({ name: 'Pod_LipMaterial', map, color: pano ? 0xffffff : POD_LOOK.lipTone, roughness: 0.8, metalness: 0, fog: false });
	const lip = new THREE.Mesh(lipGeo, lipMat);
	lip.name = 'Pod_Lip';
	const parts = [membrane, lip];
	const materials = [mat, lipMat];
	let rimTris = 0;
	if (!pano) {
		// the rim line at the eye line, round the back of the window
		const rimPts = [];
		for (let k = 0; k <= 120; k++) {
			const p = surfaceAt(L.windowYaw + 2 + ((360 - 2 * L.windowYaw - 4) * k) / 120, 0, -0.012);
			if (p) rimPts.push(p);
		}
		const rimGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts, false, 'centripetal'), 120, 0.006, 5, false);
		const ruv = rimGeo.attributes.uv;
		for (let i = 0; i < ruv.count; i++) ruv.setXY(i, ruv.getX(i) * 20, 0.9);
		const rimMat = new THREE.MeshStandardMaterial({ name: 'Pod_RimLineMaterial', map, roughness: 0.8, metalness: 0, fog: false });
		const rim = new THREE.Mesh(rimGeo, rimMat);
		rim.name = 'Pod_RimLine';
		parts.push(rim);
		materials.push(rimMat);
		rimTris = rimGeo.index.count / 3;
	}

	const group = new THREE.Group();
	group.name = 'Pod_Hull';
	group.add(...parts);
	group.userData.exaggeration = ['vehicle', 'stretched'];
	group.userData.source = 'src/bio/pod.js (ART_BIBLE V.4.2, V.14.3)';
	group.userData.podForm = pano ? 'panorama' : F === POD_FORMS.window ? 'window' : 'classic';
	return {
		group,
		form: group.userData.podForm,
		window: F,
		materials,
		texture: map,
		stats: () => ({
			form: group.userData.podForm,
			triangles: g.index.count / 3 + lipGeo.index.count / 3 + rimTris,
			draws: parts.length,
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

/** Tubes (position, normal, uv, index) merged into one geometry. */
function mergeTubes(list) {
	const out = { position: [], normal: [], uv: [] };
	const I = [];
	let base = 0;
	for (const t of list) {
		for (const k in out) out[k].push(...t.attributes[k].array);
		for (const i of t.index.array) I.push(i + base);
		base += t.attributes.position.count;
		t.dispose();
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(out.position, 3));
	g.setAttribute('normal', new THREE.Float32BufferAttribute(out.normal, 3));
	g.setAttribute('uv', new THREE.Float32BufferAttribute(out.uv, 2));
	g.setIndex(I);
	g.computeBoundingSphere();
	return g;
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
