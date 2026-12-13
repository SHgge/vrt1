/**
 * @file `?dev=u02-art` - the Update 02 art set for the side-by-side sheet
 * (T-008 Wave B; owner: cell-lookdev-artist): the transparent body with its
 * vessel tree, lungs, kidneys and rib arcs (src/bio/body.js), the flow
 * streaks and the pulse light (src/bio/body-flow.js), the red-cell pod
 * (src/bio/pod.js) and the ride's wall (src/bio/wall.js createRideWall).
 * Dev only (contract: src/dev/scene-blank.js); inert without the URL
 * parameter. Placements of the levels: the design values of xr's solver
 * (src/core/u02-layout.js) for the in-body heart's numbers.
 *
 * Options (`params.query`):
 *   art=    L0 (default: the body in the bright room) | L1 (chest in situ) |
 *           L2 (the LAD on the in-body heart) | pod (the pod's inside with the
 *           body room beyond) | ride (the pod over the ride wall in the haze)
 *   look=   seat (default, from E) | close (a closer camera for detail
 *           critique: the heart at L0, the LAD at L2)
 *   lad=    healthy | age45 | today (default at L2) | blocked
 *   t=      fixed time after the first sound (s): a still frame of the
 *           beat, the surge and the pulse light (e.g. t=0.12)
 *   calm=1  calm view: streaks frozen, pulse light out
 *   pod=0   no pod in the L0 / L1 / L2 views (default: none; art=pod shows it)
 *   roomrig=v4|day  the room mood (lighting.js setRoomMood) on the section / close-up
 *   podform=  panorama (default) | window | classic (src/bio/pod.js POD_FORMS)
 *   twigs=0 the tree without its seeded twigs
 *   shell=0 skin hidden
 *   room=xr the body in xr's real u02 room (src/core/u02-room.js: its floor,
 *           plinth, logo, xr's level placement, the environment's own
 *           background) instead of the dev stand-in; for the Room Mist
 *           measurement (V.9.4.4) and the look in the shipped setting
 *   bg=     backdrop option sheet (T-009, D-046 (2)): now | slate | teal |
 *           charcoal | lightcove (BACKDROPS below; clear + fog colour, a
 *           floor pool fading into the clear colour or a darker cove);
 *           best with room=xr
 *   glassrim=<hex> / glassedge=<x>  dev override of the skin's rim colour
 *           and grazing-alpha factor (a rim per backdrop)
 *   veins=lift  the plum rows a step lighter (dark backdrops)
 *   light=  room | inside | ride: the bio rig preset (default ride at
 *           art=ride, room elsewhere)
 *   vessels=0  only the glass skin (tree and heart hidden; contrast probe)
 *   cockpit=0  hide the dev capsule (D-045: none in the room at L0-L3)
 *   sky=<hex>,<power>,<rise>,<zenith>,<strength>  ride haze tuning (lighting.js BIO_RIDE_HAZE / RIDE)
 *   rig=<lamp>,<sky>,<ground>,<hazeBack>  ride rig tuning (multipliers)
 *   plt=1   art=ride: one still stand-in platelet 2.5 m ahead (look check)
 *   edge=1  art=ride: one still stand-in red cell exactly edge-on 3 m ahead
 *           (look=edge aims at it: the waist, bio R2-2); tilt=<deg> turns it
 *   packed=1  art=ride: the true-density packed view (setTrueDensity)
 *   cells=0 the ride without the sim's neighbours (art=ride); rt=<s> ride
 *           time to seek (default 9 = cruise)
 *   art=section  route V's lengthwise section (V3.1, T-009 wave 2): the
 *           cutaway at src/sim SECTION_SCALE (M 110 since D-051, src/bio/cutaway.js sectionLayoutV31, the
 *           shorter SECTION_PIECE) on the
 *           slate (D-048), the room's daylight, the sim's flowing cells at
 *           the section scale; story keys:
 *     st=   healthy (15) | narrowed (65, default) | torn (tear 1, clot 0.5)
 *           | blocked (clot 1) | wire | balloon | stent | restored
 *     age= / tear= / fill= / tools=  override (tear, fill 0..1 and tools
 *           0..3 through the sim's section story); after=<s> plays the
 *           after-stent timeline (deflate, withdraw) for s seconds
 *     ring=1  the ring section on its arm (hidden on V3.1)
 *     sscale=<s>  the section drawn at another scale (M = 40 s; D-051 trade-off
 *             sheets only: the sim's lanes keep their own ends)
 *     look=   seat (default, from E) | close (the tear and the clot head)
 *             | blockclose (the clot's red tail on the downstream shoulder)
 *             | wide (from behind the seat)
 *     simst=  the sim's cutaway state (default by st)
 *     lookpass=0  without the V3.1 look pass (ART_BIBLE V.12.4)
 *     placed at xr's D-049/D-051 place (src/core/u02-layout.js SECTION_V31:
 *     slant 1.30 m, elevation +13.1, pitched to E + tilt 15, yaw -2.6),
 *     overrides:
 *     stilt=<deg> the tilt towards the student (0 = square to E; negative =
 *     the top turned away) | place=155 the old art place (1.55 m, elevation
 *     0, face vertical, no yaw; before / after sheets) | seye=<m> eye height
 *   art=wall  route V's W4 wall close-up (D-052, src/bio/wall-closeup.js,
 *           M 3,000) at the D-049 section place (yaw 0) on the slate; age=
 *           15..25 (default 15); ctilt=<deg> the tilt towards the student
 *           (default xr's 15); ldl=0 without the dev stand-ins (6 still
 *           particles at 0.3 degree; no blood cells, F-217 (7)); look=close
 *           (cx=<m> along the front edge) the lining's cut edge nearer;
 *           V4 (T-010): lining=<0..1> step 1's state (hint=<0..1> the
 *           hint's lift at 0); wc=<t>,<engulf>[,<x um>] the step-3 white
 *           cell at the seam nearest x (default the patch's middle), t 0 on
 *           the lining .. 1 through it, engulf 0..1; look=cell aims at it
 *   art=v4pics  the V4 pictures (src/bio/v4-pictures.js) on a card-coloured
 *           board 1.2 m ahead: the icon atlas over the W6-02 embolus picture
 *   art=handskit  the hands kit (src/bio/hands-kit.js, T-011, ART_BIBLE V.15)
 *           on a dev tray in front of the seat, on Dusk Blue: four gloves
 *           (left open and palm up with the hand heart, right pointing,
 *           right pinching a token, left fist holding the inflator), three
 *           wire handles (advance 0 / 0.5 / 1), three inflators (pressure 0
 *           / in the band / over; the one dial that ships), all 14 tokens,
 *           four hand hearts, each with its own uniforms (glow; half
 *           pinched; shut with the supply overlay and motion 0.3; the one
 *           on the palm, shut) and the glass body 2 m away, whose own heart
 *           shows nothing of them;
 *     look=  seat (default: the sheet from above the seat) | wire | tools |
 *            vise (the pin vise, close) | gauge | tokens (all 14, no hand
 *            in front) | chips (the twin lab's five) | risk (the near
 *            row: the seven risk chips smoke .. diet) | heart | link (the
 *            body's own heart, from the
 *            seat) | g<i>[s|o|f|t|b] glove i (0-3) from behind and above,
 *            from one side, the other, the front, the top, straight behind
 *            | mark<i> the pinch place on unlinked heart i, close
 *     hearts=<n>,<s>,<m>,<g>  the THIRD unlinked heart's values (default
 *            1,1,0.3,0: shut, overlay, motion 0.3)
 *     kit=0  nothing of the kit (program count without it); kit=heart the
 *            hand hearts alone (program count of the unlinked copy); pod=1
 *            adds the pod (its lip shares the gloves' program); body=0
 *            hides the body
 *     hand=<narrowing>,<supply>,<motion>,<glow>  the palm copy's values;
 *            link=1 the palm copy LINKED (dev only: it never ships, bio
 *            build review 4); bodyglow=1 its glow on the body's heart too
 *     wslide=<0..1>  the third wire handle's vise at its own place on the
 *            rail (0: slid back over the fully advanced wire)
 *     dial=demo  the second tray inflator with another scale and band: a
 *            PARAMETER DEMONSTRATION, never a lesson dial (bio review 13)
 *   art=handskit2  the hands kit, part 2 (src/bio/hands-kit2.js, T-012,
 *           ART_BIBLE V.16), each piece at three settings on the dev tray,
 *           on Dusk Blue, the route's room mood (roomrig=day for daylight):
 *           three wall blocks, each with its white cell and droplets (the
 *           cell on the lining between two junctions | squeezing through a
 *           junction | inside the wall, full, its call ring out, a called
 *           cell on its way in); three time wheels
 *           (ages 25, 38, 52); three platelet chips (active 0 / 0.5 / 1)
 *           and one in a glove's pinch; three measure-mark sets on a dev
 *           board (bio's table 2.3 as a stand-in: 3,0 / 1,8 / 0,8);
 *     look=  seat (default: the sheet) | block<i> (block i as the student
 *            has it on the tray) | cell<i> (its white cell, close) | top<i>
 *            (the lining from above) | wheels | wheel<i> | chips | pinch |
 *            marks
 *     wc=<x>,<y>,<squeeze>,<fill>[,<call>]  the SECOND block's cell
 *            (block metres; x may be s0 | s1 | s2 for a junction, y may be
 *            above | mid | below for the pass heights; call 1 = the still
 *            ring, 0..1 = how far it has spread)
 *     active=<0..1>  the second chip; age=<n>  the second wheel
 *     kit2test=1  report().handsKit2.selfTest: the white cell swept through
 *            the lining (no NaN, small silhouette steps, no vertex write
 *            for a free cell that moves or rolls)
 * `report()`: programs, draws, triangles, the body's stats (skin parts and
 * draw ranges, tree tiers and twigs, table bytes), the flow's speeds and
 * caps for the level, the heart numbers and xr's level rows.
 */
import * as THREE from 'three';

import { BIO_SHARED, applyRoomStockLights, setBioLightPreset, setRoomMood } from '../bio/lighting.js';
import { CUTAWAY_LAYOUT, STATES as CUT_STATES, SECTION_PIECE, createCutawayCellMaterials, createCutawayModel, cutawaySection, sectionLayoutV31 } from '../bio/cutaway.js';
import { DROPLET, createDroplets, createHandWhiteCell, createMeasureMarks, createPlateletChip, createTimeWheel, createWallBlock } from '../bio/hands-kit2.js';
import { HEART_PHASE, heartBeatAmounts } from '../bio/heart-model.js';
import { LAD_STATES, createBody } from '../bio/body.js';
import { LEVEL_ENVIRONMENT, applyEnvironment } from '../render/environment.js';
import { TOKEN_ICONS, createGlove, createHabitToken, createHandHeart, createInflator, createWireHandle, handsKitMaterials, seatIn } from '../bio/hands-kit.js';
import { WALL_CENTRE_Y, WALL_CLOSEUP, WALL_K, WALL_MAGNIFICATION, createCloseupWhiteCell, createWallCloseUp, wallCloseUpAge } from '../bio/wall-closeup.js';
import { createLeukoRuffleTexture, createPlateletGeometry } from '../bio/small-cells.js';
import { createV4IconAtlas, embolusPicture } from '../bio/v4-pictures.js';
import { SECTION_SCALE } from '../sim/params-v31.js';
import { SECTION_V31 } from '../core/u02-layout.js';
import { createBodyFlow } from '../bio/body-flow.js';
import { createCellMaterial } from '../bio/cell-material.js';
import { createCutawayFlow } from '../sim/cutaway.js';
import { createPodHull } from '../bio/pod.js';
import { createRbcGeometry } from '../bio/rbc-geometry.js';
import { createRide } from '../sim/ride.js';
import { createRideWall } from '../bio/wall.js';
import { createSectionStory } from '../sim/section-v31.js';
import { createU02Room } from '../core/u02-room.js';

const DEG = Math.PI / 180;
/** The level placements (design values of xr's solver, src/core/u02-layout.js
 *  solveBodyLevels, J.17 rulings 2-4, re-derived here so the art set builds
 *  alone): L0 the body on its 0.06 m plinth at D 2.0; L1 / L2 the whole body
 *  world `factor` times larger, the heart centre at (yaw of L0, elev, D). */
const BODY = Object.freeze({ D: 2.0, plinthM: 0.06, plinthRadiusM: 0.36 });
const LEVEL_PLACE = Object.freeze({
	L1: { factor: 2.5, elev: 5.6, D: 2.0 },
	L2: { factor: 5, elev: 5.65, D: 2.8 },
});

function placeLevels(heart) {
	const c = heart.centre;
	const L0 = { factor: 1, position: [0, BODY.plinthM, -BODY.D] };
	const h0 = [L0.position[0] + c[0], L0.position[1] + c[1], L0.position[2] + c[2]];
	const yaw = Math.atan2(h0[0], -h0[2]);
	const out = { L0 };
	for (const [k, v] of Object.entries(LEVEL_PLACE)) {
		const t = [v.D * Math.sin(yaw), E.y + v.D * Math.tan(v.elev * DEG), -v.D * Math.cos(yaw)];
		out[k] = { factor: v.factor, position: [t[0] - v.factor * c[0], t[1] - v.factor * c[1], t[2] - v.factor * c[2]] };
	}
	const elev = (p) => Math.atan2(p[1] - E.y, Math.hypot(p[0], p[2])) / DEG;
	return { ok: true, levels: out, rows: { L0: { heartElev: +elev(h0).toFixed(2) } } };
}
const E = new THREE.Vector3(0, 1.2, 0);
const POWDER = 0xaebfcc;
const WARM_WHITE = 0xeeeae4;
const FLOOR_ASH = 0xd3cdc4;
const PLINTH_CHALK = 0xe2ddd5;

/** Backdrop options (T-009, D-046 (2); sRGB). `bg` = clear colour and fog
 *  colour; `pool` = a soft floor pool under the body that fades into `bg`
 *  (one opaque disc, MeshBasic + map: the logo's key, so 0 new programs);
 *  `cove` = a darker curved panel behind the body (same key) on a light
 *  room; `floor` = keep xr's flat Lambert floor in this colour. */
const BACKDROPS = Object.freeze({
	now: { bg: 0xdad6ce, floor: 0xd3cdc4 },
	slate: { bg: 0x1d2733, pool: 0x3b4756 },
	teal: { bg: 0x203538, pool: 0x3b5457 },
	charcoal: { bg: 0x34373c, pool: 0x5b5e63 },
	lightcove: { bg: 0xe4e1dc, floor: 0xd8d3cb, cove: 0x6d7a85 },
	// the recommendation: slate with a subtler, smaller pool, a slate
	// plinth (Plinth Chalk would be the brightest thing in view) and the
	// plum rows lifted one step (veins=lift is implied)
	rec: { bg: 0x1d2733, pool: 0x313d4b, poolR: 3.2, plinth: 0x5c6773, veins: 'lift' },
});

/** A radial or vertical gradient map from `inner` to `outer` (sRGB). */
function gradientTexture(inner, outer, kind) {
	const c = document.createElement('canvas');
	c.width = c.height = 128;
	const g = c.getContext('2d');
	const hex = (h) => `#${h.toString(16).padStart(6, '0')}`;
	let grad;
	if (kind === 'radial') {
		grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
		grad.addColorStop(0, hex(inner));
		grad.addColorStop(0.35, hex(inner));
		grad.addColorStop(1, hex(outer));
	} else {
		grad = g.createLinearGradient(0, 0, 128, 0);
		grad.addColorStop(0, hex(outer));
		grad.addColorStop(0.3, hex(inner));
		grad.addColorStop(0.7, hex(inner));
		grad.addColorStop(1, hex(outer));
	}
	g.fillStyle = grad;
	g.fillRect(0, 0, 128, 128);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
}

/** The backdrop option: pool disc or cove panel (dev only). */
function backdropMeshes(opt) {
	const g = new THREE.Group();
	g.name = 'Dev_Backdrop';
	if (opt.pool) {
		const m = new THREE.Mesh(new THREE.CircleGeometry(opt.poolR || 4.2, 64), new THREE.MeshBasicMaterial({ map: gradientTexture(opt.pool, opt.bg, 'radial'), fog: true, toneMapped: false }));
		m.rotation.x = -Math.PI / 2;
		m.position.set(0, 0.001, -2);
		m.name = 'Dev_FloorPool';
		g.add(m);
	}
	if (opt.cove) {
		const m = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 7, 64, 1, true, Math.PI - 0.8, 1.6), new THREE.MeshBasicMaterial({ map: gradientTexture(opt.cove, opt.bg, 'linear'), fog: true, toneMapped: false, side: THREE.BackSide }));
		m.position.set(0, 2.5, 0);
		m.name = 'Dev_Cove';
		g.add(m);
	}
	return g;
}

/** Dev stand-in of the bright room (the u02 room is xr's / the room art):
 *  floor, a curved Powder cove behind the body, warm white elsewhere. */
function devRoom() {
	const g = new THREE.Group();
	g.name = 'Dev_U02Room';
	// unlit stand-ins at the palette's LIT target values (ART_BIBLE V.1.4),
	// so the sheet shows the planned backdrop, not this dev rig's light
	const flat = (color) => new THREE.MeshBasicMaterial({ color });
	const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), flat(FLOOR_ASH));
	floor.rotation.x = -Math.PI / 2;
	floor.name = 'Dev_Floor';
	g.add(floor);
	const cove = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 6, 64, 1, true, Math.PI - 0.95, 1.9), Object.assign(flat(POWDER), { side: THREE.BackSide }));
	cove.position.set(0, 3, 0);
	cove.name = 'Dev_Cove';
	g.add(cove);
	const walls = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 6, 64, 1, true), Object.assign(flat(WARM_WHITE), { side: THREE.BackSide }));
	walls.position.set(0, 3, 0);
	g.add(walls);
	return g;
}

/** Story states of the section sheet (T-009 wave 2): the bio state, the
 *  sim's state for the flowing cells, then the sim story's own drive
 *  (tear 0..1, clot fill 0..1 of its 17 min, tools progress 0..3). */
const SECTION_STORY = Object.freeze({
	healthy: { bio: 'healthy15', sim: 'age15' },
	narrowed: { bio: 'today', sim: 'today' },
	torn: { bio: 'today', sim: 'paleClot', tear: 1, fill: 0.5 },
	blocked: { bio: 'today', sim: 'blocked', tear: 1, fill: 1 },
	wire: { bio: 'today', sim: 'blocked', tear: 1, fill: 1, tools: 1 },
	balloon: { bio: 'today', sim: 'blocked', tear: 1, fill: 1, tools: 1.8 },
	stent: { bio: 'today', sim: 'blocked', tear: 1, fill: 1, tools: 2.6 },
	// after the stent: the balloon empties and leaves (the sim's 3 s), the
	// struts stay in the wall
	restored: { bio: 'today', sim: 'blocked', tear: 1, fill: 1, tools: 3, after: 4 },
});

/** The section's scale: src/sim SECTION_SCALE, or `sscale=` (D-051 sheets). */
function sectionScale(q) {
	const s = Number(q.sscale);
	return s > 0 ? s : SECTION_SCALE;
}

/** xr's section place (D-049) with the sheet's overrides (stilt, place=155). */
function sectionPlace(q) {
	if (q.place === '155') return { R: 1.55, elev: 0, yaw: 0, tilt: 0 };
	const V = SECTION_V31;
	return { R: V.R, elev: V.elev, yaw: V.yaw, tilt: q.stilt !== undefined ? Number(q.stilt) : V.tilt };
}

/** Route V's lengthwise section on the slate (art=section), driven the
 *  way route V drives it: the sim's section story pushes the art numbers
 *  (onArt -> cutaway.setParams). */
function buildSection(q, notes) {
	const g = new THREE.Group();
	g.name = 'Dev_Section';
	const story = SECTION_STORY[q.st || 'narrowed'] || SECTION_STORY.narrowed;
	const model = createCutawayModel({ layout: 'v31', scale: sectionScale(q), ring: q.ring === '1', sectionPlace: sectionPlace(q) });
	g.add(model.group);
	model.setState(story.bio);
	if (q.age !== undefined) model.setAge(Number(q.age));
	// lookpass=0: the section without the V3.1 look pass (before / after)
	if (q.lookpass === '0') model.material.uniforms.uShow.value.w = 0;
	let flow = null;
	let sim = null;
	try {
		const ruffle = createLeukoRuffleTexture();
		// as route V (u02-world): the cells run and fade at the faces of the
		// shorter piece (D-051), and the sim's frame (lumen axis at y 0) is
		// lifted out of Model_Frame's face-centre offset
		flow = createCutawayFlow({ scale: sectionScale(q), ruffle, cellMaterials: createCutawayCellMaterials({ ruffle }), art: { section: cutawaySection, states: CUT_STATES }, ends: [SECTION_PIECE.xMin, SECTION_PIECE.xMax] });
		model.anchors.frame.add(flow.group);
		flow.group.position.y = -CUTAWAY_LAYOUT.faceCentreLocalY;
		flow.seek(q.simst || story.sim, { t: 20 });
		sim = createSectionStory(flow, { materials: createCutawayCellMaterials({ ruffle }), onArt: (p) => model.setParams(p) });
		const tear = q.tear !== undefined ? Number(q.tear) : story.tear;
		const fill = q.fill !== undefined ? Number(q.fill) : story.fill;
		const tools = q.tools !== undefined ? Number(q.tools) : story.tools;
		if (tear !== undefined) sim.setTear(tear);
		if (fill !== undefined) sim.setClot(fill, { live: false });
		if (tools !== undefined) sim.tools.set(tools);
		const after = q.after !== undefined ? Number(q.after) : story.after;
		if (after !== undefined) for (let i = 0; i < 60; i++) sim.update(after / 60);
		flow.group.visible = q.cells !== '0';
	} catch (e) {
		notes.push(`section sim: ${e.message}`);
		console.error(e);
	}
	return { group: g, model, flow, sim };
}

/** Angular sizes of the close-up at a slant distance (m; report, V.13). */
function wallCloseUpLayout(R) {
	const C = WALL_CLOSEUP;
	const deg = (um) => +((2 * Math.atan((um * WALL_K) / 2 / R) * 180) / Math.PI).toFixed(2);
	return {
		magnification: WALL_MAGNIFICATION,
		widthDeg: deg(C.widthUm),
		windowDeg: deg(C.windowUm),
		cellDeg: [deg(C.cellUm[0]), deg(C.cellUm[1])],
		nucleusDeg: [deg(2 * C.nucleusUm[0]), deg(2 * C.nucleusUm[1])],
		riseDeg: deg(C.riseUm),
		liningDeg: deg(C.liningUm),
		intimaDeg: { age15: deg(wallCloseUpAge(15).T), age25: deg(wallCloseUpAge(25).T) },
		ielDeg: deg(C.ielUm),
		pxPerUm: +((((WALL_K / R) * 180) / Math.PI) * 15.2).toFixed(2),
		faceCentreLocalY: WALL_CENTRE_Y,
	};
}

/** Route V's W4 wall close-up (art=wall, D-052; src/bio/wall-closeup.js)
 *  at the D-049 section place (yaw 0 here; xr places it on the route),
 *  with dev STAND-INS (the sim drives the real ones): cholesterol-carrying
 *  particles on their way, on a cell, inside it, under the lining and
 *  deep in the inner layer. */
function buildWall(q, notes) {
	const cu = createWallCloseUp({ age: q.age !== undefined ? Number(q.age) : 15 });
	if (q.lining !== undefined || q.hint !== undefined) cu.setLining(Number(q.lining) || 0, Number(q.hint) || 0);
	let wc = null;
	if (q.wc) {
		const [t, e, xu] = q.wc.split(',').map(Number);
		const x0 = (xu || 0) * WALL_K;
		const seam = cu.zones.seams.reduce((a, b) => (Math.abs(b - x0) < Math.abs(a - x0) ? b : a));
		wc = createCloseupWhiteCell(cu, { pose: { x: seam, z: 0, t: t || 0, engulf: e || 0 } });
		wc.setVisible(true);
		notes.push(`wc: seam ${(seam / WALL_K).toFixed(1)} um, t ${t || 0}, engulf ${e || 0}`);
	}
	const P = sectionPlace(q);
	const tilt = q.ctilt !== undefined ? Number(q.ctilt) : P.tilt;
	const pivot = new THREE.Group();
	pivot.name = 'Dev_WallCU_Pivot';
	pivot.position.set(0, E.y + P.R * Math.sin(P.elev * DEG), -P.R * Math.cos(P.elev * DEG));
	pivot.rotation.x = (P.elev + tilt) * DEG;
	const L = wallCloseUpLayout(P.R);
	cu.group.position.y = -L.faceCentreLocalY;
	pivot.add(cu.group);
	const Z = cu.zones;
	if (q.ldl !== '0') {
		// 0.3 degree: the legibility floor, under 0.6 of the drawn lining
		// (zones.maxParticleM, F-217 (3)); LDL Gold (X-07)
		const r = Math.min(P.R * Math.tan(0.15 * DEG), Z.maxParticleM / 2);
		const geo = new THREE.IcosahedronGeometry(r, 2);
		const mat = new THREE.MeshBasicMaterial({ color: 0xf4cb4e });
		const c = Z.crossings;
		const lay = cu.layers(cu.stats().age);
		const at = (i) => c[Math.min(i, c.length - 1)].x;
		const spots = [
			[-0.45, (Z.channel.y0 + Z.channel.y1) / 2, -0.12],
			[at(2), r, -r * 1.1],
			[at(4), Z.lining.bottomY / 2, r * 1.05],
			[at(6), lay.restY0 - r, r * 1.05],
			[at(8), (lay.deepY0 + lay.restY1) / 2, r * 1.05],
			[at(8) + 0.05, lay.restY1 + 2 * r, r * 1.05],
		];
		spots.forEach(([x, y, z], i) => {
			const m = new THREE.Mesh(geo, mat);
			m.name = `Dev_StandInParticle_${i}`;
			m.position.set(x, y, z);
			cu.anchors.particles.add(m);
		});
		notes.push(`ldl: 6 still stand-in particles, ${((2 * Math.atan(r / P.R)) / DEG).toFixed(2)} degree (dev)`);
	}
	return { group: pivot, cu, wc, layout: L };
}

/** The hands kit sheet (art=handskit): everything of src/bio/hands-kit.js
 *  on a dev tray 0.34 m under the eye; `addHearts(body)` when the body is in.
 *  kit=heart: the hand hearts alone (the program count of the unlinked copy). */
function buildHandsKit(q, notes) {
	const g = new THREE.Group();
	g.name = 'Dev_HandsKit';
	const kit = { group: g, all: {}, gloves: [], hearts: [], inflators: [], palmHeart: null };
	const count = (key, item) => (kit.all[key] = item);
	/** Draws and triangles of everything on the sheet (read at report time). */
	kit.stats = () => {
		const out = { draws: 0, triangles: 0, items: {} };
		for (const [key, item] of Object.entries(kit.all)) {
			const st = item.stats();
			out.draws += st.draws;
			out.triangles += st.triangles;
			out.items[key] = st;
		}
		return out;
	};
	const heartsOnly = q.kit === 'heart';
	if (!heartsOnly) {
		const tray = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.86), new THREE.MeshBasicMaterial({ color: 0x3e5267 }));
		tray.name = 'Dev_Tray';
		tray.rotation.x = -Math.PI / 2;
		tray.position.set(0, 0.86, -0.6);
		g.add(tray);
		// gloves as the student sees them: the hand frame's axes are the world's
		// (the first one turned palm up for the heart)
		[
			['left', 0, 0, 90],
			['right', 1, 0, 0],
			['right', 0, 1, 0],
			['left', 1, 1, 0],
		].forEach(([side, grip, pinch, roll], i) => {
			const glove = count(`glove${i}_${side}_g${grip}_p${pinch}`, createGlove(side));
			glove.setPose(grip, pinch);
			const holder = new THREE.Group();
			holder.name = `Dev_GloveHolder_${i}`;
			holder.position.set(-0.42 + 0.28 * i, 0.98, -0.22);
			holder.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), roll * DEG).multiply(glove.pose.quaternion.clone().invert());
			holder.add(glove.group);
			g.add(holder);
			kit.gloves.push(glove);
		});
		seatIn(count('token_in_pinch', createHabitToken('fruit')), kit.gloves[2].anchors.pinch);
		const held = count('inflator_in_fist', createInflator());
		held.setPressure(0.68);
		held.setSqueeze(0.7);
		seatIn(held, kit.gloves[3].anchors.hold);
		kit.inflators.push(held);
		// wire handles: advance 0 / 0.5 / 1, the rail towards +X
		[0, 0.5, 1].forEach((a, i) => {
			const w = count(`wire_advance_${a}`, createWireHandle());
			w.setAdvance(a);
			w.setTwist(i * 0.5);
			// wslide=<0..1>: the third vise's own place on the rail (0 = slid fully
			// back over the fully advanced wire: the least wire behind it)
			if (i === 2 && q.wslide !== undefined) w.setSlide(Number(q.wslide));
			w.group.rotation.y = -Math.PI / 2;
			w.group.position.set(-0.6, 0.86, -0.7 - 0.1 * i);
			g.add(w.group);
		});
		// inflators on the tray, both with the ONE dial that ships (0-20, band
		// 10-16): at rest; over the band. dial=demo: the second one shows the
		// factory's scale and band PARAMETERS instead (0-16, another band): a
		// parameter demonstration, never a lesson dial (bio build review 13)
		[
			[{}, 0, 0],
			[q.dial === 'demo' ? { max: 16, major: 4, zone: [0.4, 0.62] } : {}, 1, 1],
		].forEach(([o, pressure, squeeze], i) => {
			const f = count(`inflator_p${pressure}`, createInflator(o));
			f.setPressure(pressure);
			f.setSqueeze(squeeze);
			f.group.position.set(0.42 + 0.18 * i, 0.922, -0.74);
			f.group.rotation.y = (i ? -1 : 1) * 0.2;
			g.add(f.group);
			kit.inflators.push(f);
		});
		if (q.dial === 'demo') {
			notes.push('dial=demo: PARAMETER DEMONSTRATION on the second tray inflator (0-16); only 0-20 with the band 10-16 ships');
			// said IN the frame too: a card on the tray in front of it (dev text)
			const cv = document.createElement('canvas');
			cv.width = 640;
			cv.height = 160;
			const ctx = cv.getContext('2d');
			ctx.fillStyle = '#E4E0D8';
			ctx.fillRect(0, 0, 640, 160);
			ctx.fillStyle = '#1B2530';
			ctx.textAlign = 'center';
			ctx.font = 'bold 44px sans-serif';
			ctx.fillText('PARAMETER DEMO', 320, 62);
			ctx.font = '26px sans-serif';
			ctx.fillText('never a lesson dial: only 0-20, band 10-16 ships', 320, 114);
			const tex = new THREE.CanvasTexture(cv);
			tex.colorSpace = THREE.SRGBColorSpace;
			const card = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.05), new THREE.MeshBasicMaterial({ map: tex, fog: false }));
			card.name = 'Dev_DialDemoCard';
			card.position.set(0.6, 0.888, -0.6);
			card.rotation.x = -55 * DEG;
			g.add(card);
		}
		// all tokens, tilted to the eye
		TOKEN_ICONS.forEach((name, i) => {
			const t = count(`token_${name}`, createHabitToken(name));
			t.group.position.set(-0.255 + 0.085 * (i % 7), 0.9, -0.44 - 0.1 * Math.floor(i / 7));
			t.group.rotation.x = -40 * DEG;
			g.add(t.group);
		});
	}
	kit.addHearts = (body) => {
		const states = [
			['glow', [0, 0, 1, 1]],
			['half', [0.5, 0, 1, 0]],
			['shut', q.hearts ? q.hearts.split(',').map(Number) : [1, 1, 0.3, 0]],
		];
		states.forEach(([key, v], i) => {
			const h = count(`heart_${key}`, createHandHeart(body.heart));
			h.setNarrowing(v[0]);
			h.setSupply(v[1]);
			h.setMotion(v[2]);
			h.setCoronaryGlow(v[3]);
			h.setMarked(i > 0);
			h.group.position.set(-0.13 + 0.17 * i, 1.0, -0.78);
			g.add(h.group);
			kit.hearts.push(h);
		});
		// the copy on the open left palm, shut: UNLINKED as it ships (the body's
		// own heart shows nothing of it); link=1: the linked form (dev only)
		const v = (q.hand || '1,1,0.3,0').split(',').map(Number);
		const palmHeart = count('heart_on_palm', createHandHeart(body.heart, { linked: q.link === '1' }));
		palmHeart.setNarrowing(v[0]);
		palmHeart.setSupply(v[1]);
		palmHeart.setMotion(v[2]);
		palmHeart.setCoronaryGlow(v[3] || 0, q.bodyglow === '1');
		palmHeart.setMarked(true);
		if (kit.gloves[0]) seatIn(palmHeart, kit.gloves[0].palm);
		else {
			palmHeart.group.position.set(-0.42, 1.0, -0.4);
			g.add(palmHeart.group);
		}
		kit.palmHeart = palmHeart;
		kit.bodyHeart = body.heart;
		notes.push(`handskit: palm copy ${palmHeart.linked ? 'LINKED (dev only)' : 'unlinked'} hand=${v.join(',')}`);
	};
	return kit;
}

/** The second kit sheet (art=handskit2): every piece of src/bio/hands-kit2.js
 *  at three settings on the dev tray. The measure plates carry bio's table
 *  2.3 as a stand-in (the lesson computes its values, never types them). */
function buildHandsKit2(q, notes) {
	const g = new THREE.Group();
	g.name = 'Dev_HandsKit2';
	const kit = { group: g, all: {}, blocks: [], wheels: [], chips: [], marks: [], glove: null };
	const count = (key, item) => (kit.all[key] = item);
	kit.stats = () => {
		const out = { draws: 0, triangles: 0, items: {} };
		for (const [key, item] of Object.entries(kit.all)) {
			const st = item.stats();
			out.draws += st.draws;
			out.triangles += st.triangles;
			out.items[key] = st;
		}
		return out;
	};
	const tray = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.86), new THREE.MeshBasicMaterial({ color: 0x3e5267 }));
	tray.name = 'Dev_Tray';
	tray.rotation.x = -Math.PI / 2;
	tray.position.set(0, 0.86, -0.6);
	g.add(tray);
	// three wall blocks, leaning back 25 degrees to the eye
	for (let i = 0; i < 3; i++) {
		const block = count(`block${i}`, createWallBlock());
		block.group.position.set(-0.36 + 0.36 * i, 0.86, -0.52);
		block.group.rotation.x = -25 * DEG;
		g.add(block.group);
		const F = block.frame;
		const cell = count(`cell${i}`, createHandWhiteCell(block));
		const drops = count(`droplets${i}`, createDroplets(24, block));
		const pass = cell.passY();
		// droplets: a fixed scatter in the inner layer, more of them deep
		const spots = [];
		for (let d = 0; d < 24; d++) {
			const h1 = Math.abs(Math.sin(d * 12.9898 + 4.1) * 43758.5453) % 1;
			const h2 = Math.abs(Math.sin(d * 78.233 + 1.7) * 43758.5453) % 1;
			spots.push([F.x0 + 0.02 + (F.x1 - F.x0 - 0.04) * h1, F.sheetY + 0.006 + (F.restY0 - F.sheetY - 0.012) * h2 * h2]);
		}
		let pose;
		let fill = 0;
		let calling = false;
		let shown = 7;
		if (i === 0) pose = { x: block.seams[1] - 0.04, y: pass.above, squeeze: 0 };
		else if (i === 1) {
			pose = { x: block.seams[1], y: (pass.above + pass.below) / 2, squeeze: 1 };
			shown = 10;
			if (q.wc) {
				const [x, y, sq, fl, call] = q.wc.split(',');
				fill = Number(fl) || 0;
				cell.setFill(fill);
				const py = cell.passY();
				const sx = /^s\d$/.test(x) ? block.seams[Number(x[1])] : Number(x) || 0;
				const sy = y === 'above' ? py.above : y === 'below' ? py.below : y === 'mid' ? (py.above + py.below) / 2 : Number(y);
				pose = { x: sx, y: Number.isFinite(sy) ? sy : py.above, squeeze: Number(sq) || 0 };
				calling = call === undefined ? false : call === '1' ? true : Number(call);
				notes.push(`wc: x ${pose.x.toFixed(4)} y ${pose.y.toFixed(4)} squeeze ${pose.squeeze} fill ${fill}`);
			}
		} else {
			// full (L = 5), resting in the inner layer, the call's ring; one
			// called cell on its way in from the blood at the first junction
			fill = 1;
			cell.setFill(1);
			pose = { x: 0.062, y: (F.sheetY + F.liningBottomY) / 2 - 0.004, squeeze: 0 };
			calling = true;
			shown = 12;
			const called = count('called2', createHandWhiteCell(block));
			const cp = called.passY();
			called.setPose({ x: block.seams[0], y: cp.above + (cp.below - cp.above) * 0.55, squeeze: 1 });
		}
		cell.setFill(fill);
		cell.setPose(pose);
		cell.setCalling(calling);
		const R = cell.radius();
		let n = 0;
		for (let d = 0; d < 24 && n < shown; d++) {
			const [x, y] = spots[d];
			// none where a cell is (the sim's rule; here: a dev scatter)
			if (pose.y < F.liningY + 0.01 && Math.hypot(x - pose.x, y - pose.y) < R + 0.012) continue;
			if (i === 2 && Math.hypot(x - block.seams[0], y - F.restY0) < 0.03) continue;
			drops.setDroplet(d, x, y, DROPLET.free);
			n++;
		}
		if (i === 2) {
			// one on its way in (shrinking, in front of the cell's section) and
			// the small pale dot the cell hands on, drifting to the deep side
			drops.setDroplet(22, pose.x - R * 0.9, pose.y - R * 0.2, DROPLET.swallowed, 0.6);
			drops.setDroplet(23, pose.x + R * 0.3, F.sheetY + 0.004, 'free', 0.5);
		}
		kit.blocks.push({ block, cell, drops });
	}
	// three time wheels: ages 25, 38, 52 from 25 at angle 0
	[25, q.age !== undefined ? Number(q.age) : 38, 52].forEach((age, i) => {
		const w = count(`wheel${i}_age${age}`, createTimeWheel());
		w.setAngle(w.angleOfAge(age, 25));
		w.setAge(age);
		w.group.position.set(-0.2 + 0.2 * i, 0.86, -0.25);
		g.add(w.group);
		kit.wheels.push(w);
	});
	// three platelet chips, tilted to the eye, and one in a pinch
	[0, q.active !== undefined ? Number(q.active) : 0.5, 1].forEach((a, i) => {
		const c = count(`platelet${i}_active${a}`, createPlateletChip());
		c.setActive(a);
		c.group.position.set(0.42 + 0.07 * i, 0.895, -0.25);
		c.group.rotation.x = -50 * DEG;
		g.add(c.group);
		kit.chips.push(c);
	});
	const glove = count('glove_pinch', createGlove('right'));
	glove.setPose(0, 1);
	const holder = new THREE.Group();
	holder.name = 'Dev_GloveHolder_0';
	holder.position.set(-0.52, 0.98, -0.2);
	holder.quaternion.copy(glove.pose.quaternion).invert();
	holder.add(glove.group);
	g.add(holder);
	seatIn(count('platelet_in_pinch', createPlateletChip()), glove.anchors.pinch);
	kit.glove = glove;
	// measure marks on a dev board: three spans of bio's table 2.3 (inner
	// width at the throat at 45, 55 and 65: 43.5, 26.3 and 10.9 cm at M 145),
	// each on a dark band of its own height (a stand-in for the channel)
	const board = new THREE.Group();
	board.name = 'Dev_MeasureBoard';
	board.position.set(0, 1.2, -1.3);
	board.add(new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.62), new THREE.MeshBasicMaterial({ color: 0xd8c3b4 })));
	[
		[-0.5, 0.435, '3,0'],
		[0, 0.263, '1,8'],
		[0.5, 0.109, '0,8'],
	].forEach(([x, span, text], i) => {
		const band = new THREE.Mesh(new THREE.PlaneGeometry(0.44, span), new THREE.MeshBasicMaterial({ color: 0x8c5a52 }));
		band.position.set(x, 0, 0.001);
		board.add(band);
		const mm = count(`marks${i}`, createMeasureMarks());
		mm.group.position.set(x - 0.08, 0, 0.004);
		mm.setSpan(0, span / 2, 0, -span / 2);
		mm.setValue(text);
		board.add(mm.group);
		kit.marks.push(mm);
	});
	g.add(board);
	notes.push('handskit2: the measure plates show bio table 2.3 (3,0 / 1,8 / 0,8) as a dev stand-in; the lesson computes them');
	return kit;
}

/** kit2test=1: the hand white cell swept through the lining on a scratch
 *  block (never drawn): no NaN, a silhouette that changes a little a step,
 *  and no vertex write for a free cell that only moves or rolls. */
function selfTestKit2() {
	const block = createWallBlock();
	const cell = createHandWhiteCell(block);
	const P = cell.mesh.geometry.attributes.position.array;
	const nb = cell.stats().bodyVertices;
	const rings = cell.stats().rings;
	const cols = nb / rings;
	const out = { nan: 0, steps: 0, maxAreaStepMm2: 0, worst: '', areaMm2: {}, freeWrites: 0, wallWrites: 0, passWrites: 0 };
	// the body's silhouette area in the cut plane (the lathe's profile)
	const area = () => {
		let a = 0;
		for (let v = 0; v < nb; v++) if (!Number.isFinite(P[3 * v]) || !Number.isFinite(P[3 * v + 1]) || !Number.isFinite(P[3 * v + 2])) out.nan++;
		for (let j = 0; j + 1 < rings; j++) a += (Math.abs(P[3 * j * cols]) + Math.abs(P[3 * (j + 1) * cols])) * Math.abs(P[3 * (j + 1) * cols + 1] - P[3 * j * cols + 1]);
		return a * 1e6;
	};
	for (const fill of [0, 0.4, 1])
		for (const sq of [0, 1]) {
			cell.setFill(fill);
			const py = cell.passY({});
			const N = 600;
			const w0 = cell.stats().writes;
			let before = 0;
			let lo = Infinity;
			let hi = 0;
			for (let k = 0; k <= N; k++) {
				const y = py.above + 0.01 - (k / N) * (py.above - py.below + 0.02);
				cell.setPose({ x: block.seams[1] + 0.004, y, squeeze: sq, roll: 0 });
				const now = area();
				lo = Math.min(lo, now);
				hi = Math.max(hi, now);
				if (k && Math.abs(now - before) > out.maxAreaStepMm2) {
					out.maxAreaStepMm2 = +Math.abs(now - before).toFixed(2);
					out.worst = `fill ${fill} squeeze ${sq} step ${k} of ${N}`;
				}
				before = now;
				out.steps++;
			}
			out.areaMm2[`fill${fill}_squeeze${sq}`] = [Math.round(lo), Math.round(hi)];
			out.passWrites += cell.stats().writes - w0;
		}
	cell.setFill(0.4);
	const py = cell.passY({});
	cell.setPose({ x: 0, y: py.above + 0.02, squeeze: 0, roll: 0 });
	let w = cell.stats().writes;
	for (let k = 0; k < 100; k++) cell.setPose({ x: -0.1 + 0.002 * k, y: py.above + 0.02 - 0.0001 * k, roll: 0.07 * k });
	out.freeWrites = cell.stats().writes - w;
	cell.setPose({ x: 0, y: py.below - 0.02, roll: 0 });
	w = cell.stats().writes;
	for (let k = 0; k < 100; k++) cell.setPose({ x: -0.1 + 0.002 * k, y: py.below - 0.02 - 0.0001 * k });
	out.wallWrites = cell.stats().writes - w;
	cell.dispose();
	block.dispose();
	return out;
}

export function startDevScene(globals, frameHooks, options) {
	const started = performance.now();
	const { scene, camera, renderer, controls } = globals;
	const q = (options.params && options.params.query) || {};
	const art = q.art || 'L0';
	const look = q.look || 'seat';
	const notes = [];
	const launch = scene.getObjectByName('UI_LaunchPanel');
	if (launch) launch.visible = false;
	applyRoomStockLights(scene.getObjectByName('Light_Key'), scene.getObjectByName('Light_Hemisphere'));
	const ride = art === 'ride';
	const section = art === 'section';
	const wallView = art === 'wall';
	// light=room reproduces the route before T-009 (its ride kept the room
	// rig); light=inside the Scene 1-3 lamp; default for the ride: 'ride'
	setBioLightPreset(q.light || (ride ? 'ride' : 'room'));
	// rig tuning (dev): rig=<lamp>,<sky>,<ground>,<hazeBack> multipliers
	if (q.rig) {
		const [a, b, c, d] = q.rig.split(',').map(Number);
		if (a) BIO_SHARED.uLampColor.value.multiplyScalar(a);
		if (b) BIO_SHARED.uSkyColor.value.multiplyScalar(b);
		if (c) BIO_SHARED.uGroundColor.value.multiplyScalar(c);
		if (d !== undefined && !Number.isNaN(d)) BIO_SHARED.uHazeBack.value = d;
	}
	// roomrig=v4 / day: the room mood (lighting.js setRoomMood; route V's body
	// sets 'v4' itself) on the section / close-up views, which build no body:
	// the before / after pair of the tissue dE2000 check (T-010 art item 5)
	if (q.roomrig || art === 'handskit2') {
		// the second kit sheet shows tissue as on route V: its mood by default
		setRoomMood(q.roomrig || 'v4');
		notes.push(`roomrig: ${q.roomrig || 'v4'}`);
	}
	// dev boot may have no fog; the route always has the one THREE.Fog (render)
	if (!scene.fog) {
		scene.fog = new THREE.Fog(0xffffff, 60, 120);
		notes.push('dev: THREE.Fog created');
	}
	try {
		applyEnvironment(scene, LEVEL_ENVIRONMENT[ride ? 'L4' : (section || wallView) && LEVEL_ENVIRONMENT.L3 ? 'L3' : art === 'L1' ? 'L1' : art === 'L2' ? 'L2' : 'L0']);
	} catch (e) {
		notes.push(`environment: ${e.message}`);
	}
	const xrRoom = q.room === 'xr';
	if (!ride && !xrRoom && !section && !wallView) scene.background = new THREE.Color(WARM_WHITE);
	const backdrop = !ride && q.bg ? BACKDROPS[q.bg] || null : null;
	if (q.bg && !backdrop && !ride) notes.push(`bg: unknown option ${q.bg}`);
	function applyBackdrop() {
		if (!backdrop) return;
		if (!scene.background || !scene.background.isColor) scene.background = new THREE.Color();
		scene.background.setHex(backdrop.bg);
		if (scene.fog) scene.fog.color.setHex(backdrop.bg);
		const floor = scene.getObjectByName('Room_U02_Floor') || scene.getObjectByName('Dev_Floor');
		if (floor) {
			if (backdrop.floor) floor.material.color.setHex(backdrop.floor);
			else floor.visible = false;
		}
		const plinth = scene.getObjectByName('Room_Plinth') || scene.getObjectByName('Dev_Plinth');
		if (plinth && backdrop.plinth) plinth.material.color.setHex(backdrop.plinth);
		const devCove = scene.getObjectByName('Dev_Cove');
		if (devCove && devCove.parent && devCove.parent.name === 'Dev_U02Room') devCove.visible = false;
		const walls = scene.getObjectByName('Dev_U02Room');
		if (walls) walls.visible = false;
		const extra = backdropMeshes(backdrop);
		// L1 / L2: no floor pool (the cove only, V.3.3); the cove stays
		if (art === 'L1' || art === 'L2') extra.children.forEach((c) => (c.visible = c.name === 'Dev_Cove'));
		root.add(extra);
		notes.push(`bg: ${q.bg} clear #${backdrop.bg.toString(16)}`);
	}
	function applyGlassOverrides(b) {
		b.group.traverse((o) => {
			const u = o.material && o.material.uniforms;
			if (!u) return;
			if (u.uRegCol && q.glassrim) u.uRegCol.value[0].setHex(parseInt(q.glassrim, 16), THREE.SRGBColorSpace);
			if (u.uRegA && q.glassedge) u.uRegA.value[0].y *= Number(q.glassedge);
			if (u.uTreeCol && (q.veins === 'lift' || (backdrop && backdrop.veins === 'lift'))) {
				// plum rows a step lighter (F-010: hue 338-352, B/R <= 0.65)
				[0x7a3447, 0x8a3d52, 0x96475c].forEach((h, i) => {
					const c = new THREE.Color().setHex(h, THREE.SRGBColorSpace);
					const ref = new THREE.Color().setHex(0xfff6ea, THREE.SRGBColorSpace);
					u.uTreeCol.value[1 + 2 * i].setRGB(c.r / ref.r, c.g / ref.g, c.b / ref.b);
				});
			}
		});
	}

	const root = new THREE.Group();
	root.name = 'Dev_U02Art';
	scene.add(root);
	const cockpit = scene.getObjectByName('Cockpit_Root');
	// the pod replaces the capsule's cheeks and hoop on the u02 route (xr)
	const showPod = art === 'pod' || ride || q.pod === '1';
	if (cockpit) {
		const frame = cockpit.getObjectByName('Cockpit_Frame');
		if (frame && showPod) frame.visible = false;
		if (!showPod && art !== 'L0') cockpit.visible = q.cockpit === '1';
		// D-045: no capsule in the room at L0-L3 (the backdrop sheet hides it)
		if (q.cockpit === '0') cockpit.visible = false;
	}
	let pod = null;
	if (showPod) {
		pod = createPodHull({ podForm: q.podform });
		root.add(pod.group);
	}

	const flow = createBodyFlow();
	const fixedT = q.t !== undefined && Number.isFinite(Number(q.t)) ? Number(q.t) : null;
	const period = 60 / 70;
	let t = fixedT === null ? 0 : fixedT;
	const state = { sinceBeat: 0, period, frozen: q.calm === '1' };
	frameHooks.push((delta) => {
		if (fixedT === null) t += delta;
		state.sinceBeat = ((t % period) + period) % period;
		if (!state.frozen) heartBeatAmounts(state.sinceBeat, period, HEART_PHASE.value);
		flow.update(fixedT === null ? delta : 0.0001, state);
	});

	let body = null;
	let wall = null;
	let levels = null;
	let heartNum = null;
	let simRide = null;
	if (ride) {
		// the route's composition (src/scenes/u02-world.js): the sim's ride
		// root with its neighbours, the art's wall at the ride depth
		if (q.cells !== '0') {
			// the ride's smooth platelet lens (small-cells.js PLATELET_LODS.ride)
			simRide = createRide({ seed: 1, geometries: { platelet: createPlateletGeometry('ride') } });
			root.add(simRide.root);
			simRide.prepare(1);
			simRide.seek(q.rt !== undefined ? Number(q.rt) : 9);
			// packed=1: the «Бодит цус» packed view (bio lesson D-6 check)
			if (q.packed === '1') simRide.setTrueDensity(true);
		}
		wall = createRideWall(simRide ? { depth: simRide.labels.d } : {});
		// sky tuning (dev): sky=<glowhex>,<power>,<rise>,<zenith>,<strength>
		if (q.sky) {
			const [hex, ...v] = q.sky.split(',');
			if (hex) BIO_SHARED.uRideGlow.value.setHex(parseInt(hex, 16), THREE.LinearSRGBColorSpace);
			const sh = BIO_SHARED.uRideSky.value;
			['x', 'y', 'z', 'w'].forEach((k, i) => v[i] !== undefined && v[i] !== '' && (sh[k] = Number(v[i])));
		}
		(simRide ? simRide.root : root).add(wall.group);
		// plt=1: one STAND-IN platelet 2.5 m ahead (the ride's smooth lens
		// geometry and the platelet cell material, still) for the look sheet
		// when no sim platelet is in the window (bio 2026-12-10 ride density)
		if (q.plt === '1') {
			const m = new THREE.Mesh(createPlateletGeometry('ride'), createCellMaterial({ kind: 'platelet', lod: 'detailed' }));
			m.name = 'Dev_StandInPlatelet';
			m.position.set(-0.55, 1.05, -2.5);
			m.rotation.set(0.5, 0.3, 0.35);
			m.scale.setScalar(310000 / 20000); // the cell geometry is at 20,000x; the ride is at 310,000x
			root.add(m);
			notes.push('plt=1: stand-in platelet (dev)');
		}
		// edge=1: one STAND-IN red cell exactly edge-on 3 m ahead at eye height
		// (the ride's near 'scan' geometry; look=edge aims at it) to show the
		// waist (centre 0.55 of the rim, F-003; bio round 2 R2-2)
		if (q.edge === '1') {
			const m = new THREE.Mesh(createRbcGeometry('scan'), createCellMaterial({ kind: 'rbc', lod: 'full' }));
			m.name = 'Dev_StandInRedCellEdgeOn';
			m.position.set(0, E.y, -3);
			// tilt=<deg>: turned that far toward the eye (the dimple then shows)
			m.rotation.x = ((Number(q.tilt) || 0) * Math.PI) / 180;
			m.scale.setScalar(310000 / 20000);
			root.add(m);
			notes.push('edge=1: stand-in red cell edge-on (dev)');
		}
	} else if (!xrRoom && !section && !wallView && art !== 'handskit2') {
		const room = devRoom();
		root.add(room);
		if (art !== 'L0' && art !== 'pod') {
			// L1 / L2: the studio cove only (the room falls away), V.3.3; the
			// fog colour = the backdrop, as on the route (the far tree fades
			// into the fog colour, heart-model.js band 7)
			room.children.forEach((c) => (c.visible = c.name === 'Dev_Cove'));
			scene.background = new THREE.Color(POWDER);
			if (scene.fog) scene.fog.color.setHex(POWDER);
		}
	}
	const plinth = new THREE.Mesh(new THREE.CylinderGeometry(BODY.plinthRadiusM, BODY.plinthRadiusM, BODY.plinthM, 48), new THREE.MeshStandardMaterial({ color: PLINTH_CHALK, roughness: 0.9 }));
	plinth.name = 'Dev_Plinth';

	let sec = null;
	if (section) {
		// D-048: the slate clear and fog colour at L0-L3
		scene.background = new THREE.Color(0x1d2733);
		if (scene.fog) {
			scene.fog.color.setHex(0x1d2733);
			scene.fog.near = 60;
			scene.fog.far = 120;
		}
		sec = buildSection(q, notes);
		root.add(sec.group);
		// L3 on route V: no capsule (D-045) and nothing of the boot scene's
		// room behind the section (lights stay)
		for (const c of scene.children) if (c !== root && !c.isLight && !c.isCamera) c.visible = false;
		if (cockpit) cockpit.visible = false;
		frameHooks.push((delta) => {
			if (sec.flow && sec.flow.update) sec.flow.update(Math.min(delta, 0.05));
			if (sec.sim && sec.sim.update) sec.sim.update(0);
		});
	}
	let wcu = null;
	if (wallView) {
		// the slate stage of L3 (D-048), nothing of the boot room
		scene.background = new THREE.Color(0x1d2733);
		if (scene.fog) {
			scene.fog.color.setHex(0x1d2733);
			scene.fog.near = 60;
			scene.fog.far = 120;
		}
		wcu = buildWall(q, notes);
		root.add(wcu.group);
		for (const c of scene.children) if (c !== root && !c.isLight && !c.isCamera) c.visible = false;
		if (cockpit) cockpit.visible = false;
	}
	if (art === 'v4pics') {
		// dev board: the atlas (8 x 4 cells) over the embolus picture, on the
		// V4 card colour; the pictures' own canvases, nothing else
		const cv = document.createElement('canvas');
		cv.width = 1024;
		cv.height = 1024;
		const ctx = cv.getContext('2d');
		ctx.fillStyle = '#E4E0D8';
		ctx.fillRect(0, 0, 1024, 1024);
		const atlas = createV4IconAtlas(96);
		ctx.drawImage(atlas.canvas, 128, 16);
		const pic = embolusPicture();
		const rect = { x: 32, y: 440, w: 960, h: 560 };
		pic.draw(ctx, rect, null);
		const sl = pic.labelSlot(rect);
		ctx.strokeStyle = '#0E6E7A';
		ctx.setLineDash([8, 8]);
		ctx.strokeRect(sl.x, sl.y, sl.w, sl.h);
		const tex = new THREE.CanvasTexture(cv);
		tex.colorSpace = THREE.SRGBColorSpace;
		const board = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, fog: false }));
		board.name = 'Dev_V4Pictures';
		board.position.set(0, E.y, -1.2);
		root.add(board);
		scene.background = new THREE.Color(0x2a3b4e);
		for (const c of scene.children) if (c !== root && !c.isLight && !c.isCamera) c.visible = false;
		if (cockpit) cockpit.visible = false;
		notes.push(`v4pics: atlas ${atlas.canvas.width}x${atlas.canvas.height}, ${Object.keys(atlas.cells).length} cells`);
	}
	let hk = null;
	if (art === 'handskit') {
		// Dusk Blue (D-054), nothing of the boot room; the kit unless kit=0
		scene.background = new THREE.Color(0x2a3b4e);
		if (scene.fog) scene.fog.color.setHex(0x2a3b4e);
		// (the stock lights' group stays: the kit is drawn by stock materials)
		for (const c of scene.children) if (c !== root && c.name !== 'Lights' && !c.isLight && !c.isCamera) c.visible = false;
		if (cockpit) cockpit.visible = false;
		if (q.kit !== '0') {
			hk = buildHandsKit(q, notes);
			root.add(hk.group);
		}
	}
	let hk2 = null;
	if (art === 'handskit2') {
		scene.background = new THREE.Color(0x2a3b4e);
		if (scene.fog) scene.fog.color.setHex(0x2a3b4e);
		for (const c of scene.children) if (c !== root && c.name !== 'Lights' && !c.isLight && !c.isCamera) c.visible = false;
		if (cockpit) cockpit.visible = false;
		hk2 = buildHandsKit2(q, notes);
		root.add(hk2.group);
	}
	const ready = art === 'v4pics' || art === 'handskit2' || ride || section || wallView
		? Promise.resolve(true).then(() => (setView(), true))
		: createBody({ twigs: q.twigs !== '0' })
				.then((b) => {
					body = b;
					heartNum = b.heartNumbers();
					levels = placeLevels(heartNum);
					const lvName = art === 'L1' || art === 'L2' ? art : 'L0';
					const tr = levels.levels[lvName];
					if (xrRoom) {
						// xr's room places Body_Root by its own solver and calls the
						// body's level hook (no interactions on the art sheet)
						const room = createU02Room({ interactions: { registerTarget() {}, unregisterTarget() {} }, cockpit: null, body: b.group, heart: heartNum });
						root.add(room.root);
						room.setLevel(lvName);
						notes.push(`room=xr: xr placement ok ${room.solved.ok}`);
					} else {
						b.group.position.fromArray(tr.position);
						b.group.scale.setScalar(tr.factor);
						root.add(b.group);
					}
					b.setLevel(lvName);
					applyBackdrop();
					applyGlassOverrides(b);
					if (q.shell === '0') b.skin.visible = false;
					// vessels=0: the glass alone (the contrast measurement of T-009)
					if (q.vessels === '0') b.group.children.forEach((c) => (c.visible = c === b.skin));
					if (lvName === 'L0' && !xrRoom) {
						plinth.position.set(0, BODY.plinthM / 2, -BODY.D);
						root.add(plinth);
					}
					if (art === 'handskit') {
						// the room's stand-ins away; the body stays 2 m off (body=0 hides it)
						const room = root.getObjectByName('Dev_U02Room');
						if (room) room.visible = false;
						plinth.material.color.setHex(0x6e7b89);
						scene.background = new THREE.Color(0x2a3b4e);
						if (scene.fog) scene.fog.color.setHex(0x2a3b4e);
						if (hk) hk.addHearts(b);
						if (q.body === '0') b.group.visible = plinth.visible = false;
					}
					const ladState = LAD_STATES[q.lad || (lvName === 'L2' ? 'today' : 'healthy')] || LAD_STATES.healthy;
					b.setLad({ narrowing: ladState.narrowing, plug: ladState.plug, beyond: ladState.plug ? 0 : 1 });
					flow.setLevel(lvName);
					setView();
					return true;
				})
				.catch((err) => {
					notes.push(`load failed: ${err.message}`);
					console.error(err);
					return false;
				});

	function setView() {
		let target = new THREE.Vector3(0, 1.0, -2);
		let fov = 72;
		let pos = E.clone();
		if (body && heartNum) {
			body.group.updateWorldMatrix(true, false);
			const h = body.group.localToWorld(new THREE.Vector3().fromArray(heartNum.centre));
			if (art === 'L0') {
				target = new THREE.Vector3(0, E.y - Math.tan(5 * DEG) * 2, -2);
				fov = 74;
				if (look === 'close') {
					pos = h.clone().add(new THREE.Vector3(0, 0.02, 0.55));
					target = h;
					fov = 30;
				}
			} else if (art === 'L1') {
				target = h.clone().add(new THREE.Vector3(0, -0.15, 0));
				fov = 70;
			} else if (art === 'L2') {
				target = h;
				fov = 56;
				if (look === 'close') {
					const s = body.group.localToWorld(new THREE.Vector3().fromArray(heartNum.spot));
					pos = s.clone().add(new THREE.Vector3(0.0, 0.05, 0.9));
					target = s;
					fov = 34;
				}
			} else if (art === 'pod') {
				target = new THREE.Vector3(0, 1.2, -2);
				fov = 96;
			}
		}
		if (ride) {
			target = new THREE.Vector3(0, 0.6, -4);
			fov = 96;
			if (look === 'edge') {
				target = new THREE.Vector3(0, E.y, -3);
				fov = 40;
			}
		}
		if (section && sec) {
			// points on the cut face in the model's own metres, the camera
			// on the face's normal (follows xr's place, tilt and yaw)
			const mg = sec.model.group;
			mg.updateWorldMatrix(true, false);
			const at = (x, y) => mg.localToWorld(new THREE.Vector3(x, y, 0));
			const nrm = new THREE.Vector3(0, 0, 1).applyQuaternion(mg.quaternion);
			const up = new THREE.Vector3(0, 1, 0).applyQuaternion(mg.quaternion);
			target = at(0, CUTAWAY_LAYOUT.faceCentreLocalY);
			fov = 60;
			// seye=<m>: the eye height (a taller or standing student)
			if (q.seye) pos.y = Number(q.seye);
			if (look === 'close') {
				// the tear (crack x) and the clot head, closer
				target = at(-0.074, -0.0555);
				pos = target.clone().addScaledVector(nrm, 0.6).addScaledVector(up, 0.05);
				fov = 34;
			} else if (look === 'wide') {
				pos = new THREE.Vector3(0, 1.3, 0.9);
				fov = 70;
			} else if (look === 'blockclose') {
				// the clot's red tail on the downstream shoulder (bio R2-3)
				target = at(0, -0.0475);
				pos = target.clone().addScaledVector(nrm, 0.7).addScaledVector(up, 0.03);
				fov = 34;
			}
		}
		if (art === 'v4pics') {
			target = new THREE.Vector3(0, E.y, -1.2);
			fov = 46;
		}
		if (art === 'handskit') {
			const views = {
				// the sheet from above the seat; then each group as the student
				// holds it (0.3-0.45 m from the eye)
				seat: [[0, 1.5, 0.42], [0, 0.93, -0.5], 47],
				gloves: [[0, 1.3, 0.34], [0, 0.98, -0.22], 50],
				palm: [[-0.42, 1.28, 0.06], [-0.42, 1.0, -0.24], 40],
				pinch: [[0.2, 1.2, 0.1], [0.16, 1.0, -0.24], 34],
				wire: [[-0.5, 1.2, -0.36], [-0.5, 0.88, -0.78], 46],
				// the pin vise at advance 0, close: ridges, blunt ends, the wire through it
				vise: [[-0.495, 1.07, -0.44], [-0.52, 0.89, -0.71], 24],
				tools: [[0.5, 1.22, -0.3], [0.5, 0.96, -0.74], 44],
				gauge: [[0.42, 1.16, -0.5], [0.42, 1.035, -0.712], 30],
				tokens: [[0, 1.26, -0.06], [0, 0.9, -0.49], 50],
				// the twin lab's five: age, heredity (fixed) | moves, away from smoke, fruit
				chips: [[0, 1.17, -0.218], [0, 0.9, -0.54], 38],
				// the near row alone: the seven risk chips smoke .. diet (bio build
				// review 18: the 'little movement' chip, unhidden)
				risk: [[0, 1.17, -0.118], [0, 0.9, -0.44], 52],
				heart: [[0.04, 1.1, -0.36], [0.04, 1.0, -0.78], 44],
				link: [[0, 1.2, 0], [0.03, 1.32, -2], 7],
			};
			const [p, t, f] = views[look] || views.seat;
			pos = new THREE.Vector3(...p);
			target = new THREE.Vector3(...t);
			fov = f;
			// g<i>[s|o|f|t]: glove i from behind and above (the student's own
			// view), from its palm side / other side, from the front, from above
			const gm = /^g(\d)([softb]?)$/.exec(look);
			if (gm) {
				const x = -0.42 + 0.28 * Number(gm[1]);
				target = new THREE.Vector3(x, 0.985, -0.27);
				const off = { '': [0, 0.2, 0.34], s: [-0.36, 0.04, 0], o: [0.36, 0.04, 0], f: [0, 0.06, -0.38], t: [0, 0.4, 0.01], b: [0, 0.02, 0.4] }[gm[2]];
				pos = target.clone().add(new THREE.Vector3(...off));
				fov = 30;
				// alone on the tray (what it holds stays with it)
				if (hk) for (const c of hk.group.children) c.visible = c.name === 'Dev_Tray' || c.name === `Dev_GloveHolder_${gm[1]}`;
			}
			// the chips unhidden: no hand in front of them
			if (hk && (look === 'tokens' || look === 'chips' || look === 'risk')) for (const c of hk.group.children) if (c.name.startsWith('Dev_GloveHolder_')) c.visible = false;
			if (hk && look === 'chips') for (const c of hk.group.children) if (c.name.startsWith('Token_')) c.visible = ['age', 'family', 'move', 'noSmoke', 'fruit'].includes(c.userData.token.icon);
			if (hk && look === 'risk') for (const c of hk.group.children) if (c.name.startsWith('Token_')) c.visible = TOKEN_ICONS.indexOf(c.userData.token.icon) < 7;
			if (look === 'link' && body && heartNum) target = body.group.localToWorld(new THREE.Vector3().fromArray(heartNum.centre));
			// mark<i>: the pinch place on unlinked heart i (0 glow, 1 half, 2 shut)
			const mm = /^mark(\d)$/.exec(look);
			if (mm && hk && hk.hearts[Number(mm[1])]) {
				hk.group.updateMatrixWorld(true);
				target = hk.hearts[Number(mm[1])].mark.getWorldPosition(new THREE.Vector3());
				pos = target.clone().add(new THREE.Vector3(0.05, 0.02, 0.15));
				fov = 24;
			}
		}
		if (hk2) {
			hk2.group.updateMatrixWorld(true);
			const views = {
				seat: [[0, 1.5, 0.42], [0, 0.93, -0.5], 47],
				wheels: [[0, 1.2, 0.1], [0, 0.88, -0.25], 40],
				chips: [[0.49, 1.08, -0.06], [0.49, 0.895, -0.25], 30],
				pinch: [[-0.5, 1.2, 0.12], [-0.52, 0.99, -0.26], 30],
				marks: [[0, 1.2, 0], [0, 1.2, -1.3], 62],
			};
			const [p, t, f] = views[look] || views.seat;
			pos = new THREE.Vector3(...p);
			target = new THREE.Vector3(...t);
			fov = f;
			const m = /^(block|cell|top|wheel)(\d)$/.exec(look);
			if (m && m[1] === 'wheel' && hk2.wheels[Number(m[2])]) {
				target = hk2.wheels[Number(m[2])].group.localToWorld(new THREE.Vector3(0, 0.02, 0.02));
				pos = target.clone().add(new THREE.Vector3(0, 0.27, 0.3));
				fov = 30;
			} else if (m && hk2.blocks[Number(m[2])]) {
				const b = hk2.blocks[Number(m[2])];
				const F = b.block.frame;
				if (m[1] === 'block') {
					// the tray as the student has it: 0.36 m in front, 0.34 m below the eye
					target = b.block.group.localToWorld(new THREE.Vector3(0, 0.09, 0));
					pos = new THREE.Vector3(target.x, E.y, target.z + 0.36);
					fov = 56;
				} else if (m[1] === 'cell') {
					const st = b.cell.stats();
					target = b.block.group.localToWorld(new THREE.Vector3(st.x, Math.min(st.y, F.liningY + 0.01), 0));
					pos = target.clone().add(new THREE.Vector3(0, 0.1, 0.2));
					fov = 34;
				} else {
					target = b.block.group.localToWorld(new THREE.Vector3(0, F.liningY, -0.01));
					pos = target.clone().add(new THREE.Vector3(0, 0.26, 0.16));
					fov = 44;
				}
			}
		}
		if (wallView && wcu) {
			// from E at the pivot (the close-up's visual centre); look=close:
			// the lining's cut edge and the particles under it, nearer
			const pv = wcu.group;
			pv.updateWorldMatrix(true, true);
			target = pv.getWorldPosition(new THREE.Vector3());
			fov = 60;
			if (q.seye) pos.y = Number(q.seye);
			if (look === 'cell' && wcu.wc) {
				const nrm = new THREE.Vector3(0, 0, 1).applyQuaternion(pv.quaternion);
				target = wcu.cu.group.localToWorld(new THREE.Vector3(wcu.wc.stats().x, -0.012, 0));
				pos = target.clone().addScaledVector(nrm, 0.32).add(new THREE.Vector3(0, 0.1, 0));
				fov = 24;
			} else if (look === 'close') {
				const nrm = new THREE.Vector3(0, 0, 1).applyQuaternion(pv.quaternion);
				target = wcu.cu.group.localToWorld(new THREE.Vector3(Number(q.cx) || 0, -0.02, 0));
				pos = target.clone().addScaledVector(nrm, 0.45).add(new THREE.Vector3(0, 0.12, 0));
				fov = 30;
			}
		}
		camera.position.copy(pos);
		camera.fov = Number(q.fov) || fov;
		camera.near = 0.02;
		camera.updateProjectionMatrix();
		camera.lookAt(target);
		if (controls && controls.target) {
			controls.target.copy(target);
			controls.update();
		}
	}
	setView();

	return {
		ready,
		report: () => {
			const info = renderer.info;
			const programs = (info.programs || []).map((p) => p.name);
			return {
				name: 'u02-art',
				art,
				look,
				body: body ? body.stats() : null,
				heart: heartNum,
				levels: levels ? { ok: levels.ok, rows: levels.rows, transforms: levels.levels } : null,
				flow: flow.report(),
				pod: pod ? pod.stats() : null,
				rideWall: wall ? wall.stats : null,
				rideCells: simRide ? Object.fromEntries(simRide.meshes.map((m) => [m.name, m.visible ? m.geometry.instanceCount : 0])) : null,
				section: sec ? { v31: sectionLayoutV31(sectionScale(q), sectionPlace(q)), model: sec.model.stats(), flow: sec.flow ? sec.flow.labels || null : null, sim: sec.sim && sec.sim.status ? sec.sim.status() : null } : null,
				wall: wcu ? { layout: wcu.layout, stats: wcu.cu.stats(), whiteCell: wcu.wc ? wcu.wc.stats() : null, layers: wcu.cu.layers(wcu.cu.stats().age), zones: wcu.cu.zones } : null,
				backdrop: backdrop ? { id: q.bg, ...backdrop } : null,
				handsKit: hk
					? {
							...hk.stats(),
							// the body's own heart: untouched by an unlinked copy ([0, 0, 0, 0])
							bodyHeartHand: hk.bodyHeart ? hk.bodyHeart.material.uniforms.uHand.value.toArray() : null,
							palmCopy: hk.palmHeart ? { linked: hk.palmHeart.linked, ownMaterial: hk.palmHeart.material !== hk.bodyHeart.material } : null,
							texture: (() => {
								const im = handsKitMaterials().texture.image;
								return `${im.width}x${im.height}`;
							})(),
							tip: hk.gloves.map((gl) => gl.tip.position.toArray().map((x) => +x.toFixed(4))),
							pinch: hk.gloves.map((gl) => gl.anchors.pinch.position.toArray().map((x) => +x.toFixed(4))),
							tipInGrip: hk.gloves.map((gl) => gl.group.worldToLocal(gl.tip.getWorldPosition(new THREE.Vector3())).toArray().map((x) => +x.toFixed(4))),
							palmInGrip: hk.gloves.map((gl) => gl.group.worldToLocal(gl.palm.getWorldPosition(new THREE.Vector3())).toArray().map((x) => +x.toFixed(4))),
						}
					: null,
				handsKit2: hk2
					? {
							...hk2.stats(),
							frame: hk2.blocks[0].block.frame,
							seams: hk2.blocks[0].block.seams,
							pass: hk2.blocks.map((b) => b.cell.passY({})),
							selfTest: q.kit2test === '1' ? selfTestKit2() : null,
							grip: hk2.wheels.map((w) => w.grip.getWorldPosition(new THREE.Vector3()).toArray().map((x) => +x.toFixed(4))),
						}
					: null,
				standardPrograms: (info.programs || []).filter((p) => p.name === 'MeshStandardMaterial').length,
				lastFrame: { calls: info.render.calls, triangles: info.render.triangles, textures: info.memory.textures },
				programs: { total: programs.length, list: programs },
				buildMs: Math.round(performance.now() - started),
				notes,
			};
		},
	};
}
