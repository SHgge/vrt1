/**
 * @file A scan over a few named world points (owner: lesson-designer):
 * the aim cone of UI-63 (src/core interactions `registerScan`) for the
 * small world objects of Scenes 2-3 that are not flow cells - the stuck
 * white cell and its droplets (S2-04), the caught platelets and the clot
 * (S3-03, S3-04). The world adapter fills the points each frame it is
 * armed (no allocation: the point objects are preallocated) and draws ONE
 * candidate ring (cyan, facing the eye; the shape is the cue, UI-33).
 *
 *   const ps = createPointScan({ interactions, id, parent, onPress });
 *   ps.arm(kind, count)    kind string or null (off); count points
 *   ps.point(i)            the THREE.Vector3 of point i (write into it)
 *   ps.setLive(i, on)      a point may be offered or not
 *   ps.update(camera)      ring placement, once per frame
 */
import * as THREE from 'three';

const DEG = Math.PI / 180;
/** UI-63: cone half-angle and offered distances. */
const CONE_DEG = 3;
const MIN_M = 0.6;
const MAX_M = 10;
const MAX_POINTS = 16;

/**
 * @param {{ interactions: object, id: string, parent: THREE.Object3D,
 *   onPress: (c: { kind: string, index: number }) => void,
 *   radius?: number }} o
 */
export function createPointScan({ interactions, id, parent, onPress, radius = 0.12 }) {
	const points = [];
	const live = new Uint8Array(MAX_POINTS);
	for (let i = 0; i < MAX_POINTS; i++) points.push(new THREE.Vector3());
	const cands = [];
	for (let i = 0; i < MAX_POINTS; i++) cands.push({ kind: '', index: i, dist: 0 });
	let kind = null;
	let count = 0;
	let candidate = null;

	const mat = new THREE.MeshBasicMaterial({ color: 0x62d6e8, toneMapped: false, fog: false, transparent: true, depthTest: false });
	mat.name = `UI_${id}_RingMaterial`;
	const ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40), mat);
	ring.name = `UI_${id}_Candidate`;
	ring.visible = false;
	ring.renderOrder = 60;
	ring.userData.cpuDriven = true;
	parent.add(ring);

	const tmp = new THREE.Vector3();
	interactions.registerScan({
		id,
		enabled: () => kind !== null && count > 0,
		same: (a, b) => !!a && !!b && a.kind === b.kind && a.index === b.index,
		pick(origin, dir) {
			let best = null;
			let bestA = CONE_DEG * DEG;
			for (let i = 0; i < count; i++) {
				if (!live[i]) continue;
				tmp.subVectors(points[i], origin);
				const d = tmp.length();
				if (d < MIN_M || d > MAX_M) continue;
				const c = tmp.dot(dir) / d;
				if (c <= 0) continue;
				const a = Math.acos(Math.min(1, c));
				if (a >= bestA) continue;
				bestA = a;
				best = cands[i];
				best.kind = kind;
				best.dist = d;
			}
			return best;
		},
		onCandidate: (c) => {
			candidate = c;
			ring.visible = !!c;
		},
		onPress: (c) => onPress(c),
	});

	const camPos = new THREE.Vector3();
	return {
		ring,
		get kind() {
			return kind;
		},
		get count() {
			return count;
		},
		get candidate() {
			return candidate;
		},
		arm(k, n = 0) {
			kind = k || null;
			count = kind ? Math.min(MAX_POINTS, n) : 0;
			for (let i = 0; i < MAX_POINTS; i++) live[i] = i < count ? 1 : 0;
			if (!kind) {
				candidate = null;
				ring.visible = false;
			}
		},
		point(i) {
			return points[i];
		},
		setLive(i, on) {
			live[i] = on ? 1 : 0;
		},
		isLive(i) {
			return live[i] === 1;
		},
		update(camera) {
			if (!ring.visible || !candidate || !kind) {
				ring.visible = false;
				return;
			}
			camera.getWorldPosition(camPos);
			ring.position.copy(points[candidate.index]);
			const d = ring.position.distanceTo(camPos);
			ring.scale.setScalar(Math.max(radius, d * Math.tan(1.4 * DEG)));
			ring.lookAt(camPos);
		},
	};
}
