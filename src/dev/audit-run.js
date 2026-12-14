/**
 * @file Audits that watch the lesson DURING the scripted playthrough
 * (owner: qa-verifier; dev only). Started by src/dev/boot.js for
 * `?dev=play&audit=1` before the driver acts; `finish()` returns the
 * assertions that src/dev/audit.js adds to the `[AUDIT]` line.
 *
 * UI_RULES K.1 assertions that apply to Scenes 0-1:
 *   controls-always-present  every frame outside a full fade: the three bar
 *       targets (menu, calm, skip) are registered, effectively visible and
 *       raycastable; once per page: inside zone C and not covered from
 *       either emulated controller or the camera (the mouse ray)    UI-50
 *       Route V (V4, D-054, UI_RULES J.21): the ONE pause handle `UI_Handle`
 *       (target 'calm') instead, inside its disc box (yaw -16.5..-11.5,
 *       elevation -23.75..-19.25, +-0.3); the bar ids are not required
 *   v4-controls  route V only, every frame (J.21): (a) skip reachable: the
 *       handle is the way in, and every calm view's pause panel holds the
 *       Skip tile `p-skip` (or the lesson has dimmed Skip) and Continue
 *       `calm-continue` (<= 3 presses: handle, Skip, Skip); (b) the Skip
 *       chip `UI_SkipChip` is never shown in a calm state; (c) teacher hold:
 *       `UI_TeacherDisc` is a 3 s hold target, effectively visible only in
 *       the calm view (never in the running view); (d) the label
 *       `UI_HandleLabel` never shows in a calm state
 *   texture-uploads  texture version changes counted per frame (the
 *       `needsUpdate` setter of THREE.Texture is wrapped): <= 1 per frame;
 *       <= 2 MiB per upload while moving cells are visible; none in the
 *       frame a world fade starts; no texture uploaded in 10 or more
 *       frames in a row (a per-frame upload)                         UI-39
 *   monitor  every frame from S0-04 on: `Cockpit_Monitor` visible, never
 *       a target, its matrix unchanged, drawing LIVE if and only if the
 *       session state's `monitorLive`; `monitorLive` false in every calm
 *       state                                                        UI-44
 *       Route V: every frame of every step of the plan (the ids of
 *       src/lesson/plan-u02.js `U02_STEPS`: W*, and with hands=1 the hand
 *       beats H*, which the string comparison with 'S0-04' used to leave out)
 *   label-strip  sampled every 20 frames while the artery is shown and the
 *       session runs: the strip is visible and its four values equal
 *       stripContent() of the simulation's own magnification, time mode,
 *       target factor K and thinning label (two samples in a row must
 *       differ to count); the monitor note in S1-01 is reported  UI-52
 *   text-fits  every panel redraw of the run: each drawn line within 90 %
 *       of its block (the layouts' fit records); the parts of C.2a per
 *       layout; a caption's button mark equals SCRIPT section 18 (META.btn)
 *       and its button is no wider than the 8 degrees the short lines
 *       leave; and statically every hint, wrong-answer and armed-skip row
 *       measured as a caption line (the run rarely shows them)   C.2a
 *   line-width  every canvas stroke of the run (CanvasRenderingContext2D
 *       stroke / strokeRect wrapped) converted to degrees from E on the
 *       mesh that shows that canvas, and the monitor's and the panels'
 *       outline geometry: >= 0.15 degree, dash and gap >= 0.5     UI-80
 *   strip-fit  row 1 composed from the SCRIPT value forms at every
 *       worst-case value the sim declares (src/sim/params.js STRIP_*),
 *       measured with the built strip's font: <= 608.4 mm, or <= 638.0 mm
 *       and the tight layout; row 2 with every note <= 824.5 mm  J.10 r1
 *   head-keepout, flow-angular-speed  src/sim/audits.js on the lesson's own
 *       population (S1 A-09, A-07)
 *   rest-frame-not-mixed  every mesh of Cockpit_Root, UI_* and the Player rig
 *       (controller models) has `fog: false` or a fog amount of 0
 *       (src/render/fog.js getFogAmount, uFogAmount): the world fade and the calm
 *       glass are mixed in the fog code (ART_BIBLE B.2, UI-08, UI-20)
 *
 * Preview (`preview=1`, Scenes 2-5; T-006 Wave 3C):
 *   label-strip  also sampled while world2 / world3 / world4 is shown: the
 *       magnification, scale and thinning equal stripContent() of the
 *       scene's own magnification and the world's Nlabel(); the TIME value
 *       equals the one the simulation's clock says is true now
 *       (labels.clockKey: ageLapse / dial running -> the age clock from the
 *       sim's monthsPerSecond; realSpeed -> real; shortened -> shortened;
 *       slowMotion / slowMotionWaitsCut -> slow motion at the SIM's K;
 *       modelAnimation -> model; replay -> the sim's replayFactorLabel;
 *       the clock dial shown -> sped; Scene 4 -> steps shortened); in
 *       Scene 5 the strip is hidden
 *   strip-fit  adds the value forms of Scenes 2-4 (age clock, replay, sped,
 *       shortened, model) and the magnification 100 of Scene 4
 *   slope-stage  (J.12 ruling 1) every scan point the lesson offers in S3-03
 *       / S3-04 (sampled while armed) and the tear's parts (crack ends, the
 *       cue ring) inside SLOPE_STAGE and >= 3 m from E (core slopeStageCheck)
 *   capture-on-patch  (F-101) src/sim auditCaptureOnPatch on the lesson's
 *       own Scene 3 sim, sampled every 30 frames while world3 is shown
 *   lesion-S2 / lesion-S3  src/sim auditLesion on the lesson's sims: the
 *       model audits, flow-angular-speed (with the station factor) and
 *       head-keepout on the Scene 2 / Scene 3 populations
 */
import * as THREE from 'three';

import { AGE_MARKS, AGE_RUN_SECONDS } from '../core/time-dials.js';
import { BODY_UI, FAR_UI, SECTION_UI, WALL_CU } from '../core/u02-layout.js';
import { CRACK, DEPOSIT, depositSurface } from '../bio/deposit-shape.js';
import { LDL_FATE, LDL_RELEASE } from '../sim/ldl-release.js';
import {
	MAGNIFICATION,
	STRIP_K_MAX_PLAIN,
	STRIP_K_MAX_STATION,
	STRIP_MAG_VALUES,
	STRIP_N_MAX,
	STRIP_N_MIN,
} from '../sim/params.js';
import { MAG_MARKS, ageClock, lapseValue, magValue, replayValue, scaleValue, stripContent, thinValue, timeValue } from '../scenes/strip-values.js';
import { META, STRINGS, TEMPLATES, fill, groupDigits } from '../lesson/strings.js';
import { U02_STEPS, inForm, planMoments } from '../lesson/plan-u02.js';
import { ZONES, angularRect, rectInZone, slopeStageCheck } from '../core/layout.js';
import { auditCaptureOnPatch, auditLesion } from '../sim/audits-lesion.js';
import { auditFlowAngularSpeed, auditHeadKeepout } from '../sim/audits.js';
import { isWorldFadeRunning, veilAmount } from '../core/fade.js';
import { WALL_LDL } from '../sim/wall-ldl.js';
import { WALL_MAGNIFICATION } from '../bio/wall-closeup.js';
import { getCueLog } from '../audio/engine.js';
import { getFogAmount } from '../render/fog.js';
import { getHandsLayer } from '../core/xr.js';
import { getInteractionSystem } from '../core/interactions.js';
import { getSessionState } from '../core/session-state.js';
import { measureLine } from '../ui/text.js';
import { startAuditU01 } from './audit-u01.js';

const DEG = Math.PI / 180;
const E = new THREE.Vector3(0, 1.2, 0);
const BAR_IDS = ['menu', 'calm', 'skip'];
const S_MAX_BYTES = 2 * 1024 * 1024;
const STREAK_FRAMES = 10;
const STRIP_EVERY = 20;
const LINE_MIN_DEG = 0.15;
const DASH_MIN_DEG = 0.5;
/** C.2a: 90 % of the value block (normal / tight) and of the note block. */
const ROW1_MM = 608.4;
const ROW1_TIGHT_MM = 638.0;
const ROW2_MM = 824.5;
const LIST_MAX = 12;

function isEffectivelyVisible(obj) {
	for (let o = obj; o; o = o.parent) if (!o.visible) return false;
	return true;
}

function isUnder(obj, ancestor) {
	for (let o = obj; o; o = o.parent) if (o === ancestor) return true;
	return false;
}

const r1 = (n) => Math.round(n * 10) / 10;
const r3 = (n) => Math.round(n * 1000) / 1000;

/**
 * The rows of the HANDS LAYER (xr-interaction-engineer; D-056, UI_RULES J.23,
 * J.24 and K.1). With a running layer (`hands=1`):
 *   `hands-layer`  the layer's own selftest as its dev scene
 *       (`?dev=hands&only=selftest&xr=1`) stored it (`hands.setSelftest`),
 *       and a live look: in a calm state no hand holds, pulls, turns or
 *       lights anything. In a route audit no selftest is stored: the live
 *       look alone decides (the verbs are proven by the dev scene).
 *   `hands-heart`  only where slice A exists: its selftest
 *       (`?dev=hands&slice=heart&only=selftest&xr=1`, key 'heart'), its
 *       part of the proof on the real world (`?dev=hands&slice=world`, key
 *       'heart-world') and a live look: while the slice is off the copy's
 *       `uHand` is all 0, in a calm state no hand holds the copy, and THE
 *       BODY'S OWN HEART NEVER HAS A HAND VALUE (its `uHand` all 0 and
 *       another material than the copy's: bio build review 2026-12-12
 *       defect 4), whether the slice is on or off.
 *   `hands-rescue`, `hands-twin`, `hands-white`, `hands-time`,
 *   `hands-platelets`  where the slice or beat exists: its module's own
 *       selftest, its part of `?dev=hands&slice=world` (key `<name>-world`)
 *       and a live look (in a calm state no hand holds its parts)
 * Without a layer the row is `no-grab` (UI-70): no hands layer, and nothing
 * hit-testable nearer than 0.5 m to E. Also called by src/dev/scene-hands.js.
 * @returns {Array<{ id: string, pass: boolean, detail: string, data?: object }>}
 */
export function handsAuditRows(layer = getHandsLayer(), interactions = getInteractionSystem()) {
	if (layer) {
		const t = layer.selftest();
		const st = layer.status();
		const calm = getSessionState().calm;
		const busy = ['left', 'right'].filter((h) => st.hands[h].held || st.hands[h].pulling || st.hands[h].turning || st.hands[h].lit);
		const calmClean = !calm || busy.length === 0;
		const said = (r) => {
			const failed = (r.failed || []).map((x) => x.name);
			return `selftest ${r.status || ''}: ${(r.results || []).length} checks, ${failed.length} failed${failed.length ? `: ${failed.slice(0, 6).join(' | ')}` : ''}`;
		};
		const rows = [
			{
				id: 'hands-layer',
				pass: (t ? !!t.pass : true) && calmClean,
				detail:
					(t ? said(t) : 'no selftest stored: the live look only (the verbs are proven by ?dev=hands&only=selftest&xr=1)') +
					`; counts ${JSON.stringify(st.counts)}` +
					(calmClean ? '' : `; in a calm state but ${busy.join(', ')} still holds, pulls or lights something`),
				data: { selftest: t, status: st },
			},
		];
		const feature = layer.features ? layer.features.heart : null;
		const th = layer.selftest('heart');
		const thWorld = layer.selftest('heart-world');
		if (feature || th || thWorld) {
			const hs = feature ? feature.status() : null;
			// (H7's callback shows the copy in its blocked view: a hand value there is the block's.)
			const idle = !hs || hs.active || hs.blocked || hs.uHand.every((v) => v === 0);
			const calmOk = !hs || !calm || !hs.held;
			// Defect 4: nothing of the pinch ever reaches the body's own heart.
			const bodyOk = !hs || (!hs.linked && hs.bodyHand.every((v) => v === 0));
			rows.push({
				id: 'hands-heart',
				pass: (th ? !!th.pass : true) && (thWorld ? !!thWorld.pass : true) && idle && calmOk && bodyOk,
				detail:
					(th ? `${said(th)} (time scale ${th.timeScale})` : thWorld ? `on the route's own world: ${said(thWorld)}` : 'no selftest stored: the live look only (?dev=hands&slice=heart&only=selftest&xr=1 proves the slice)') +
					(th && thWorld ? `; on the route's own world: ${said(thWorld)}` : '') +
					(hs ? `; active ${hs.active}, taken ${hs.taken}, shut ${hs.shut}, fell ${hs.fell} (floor ${hs.floored}), released ${hs.released}, done ${hs.done}, uHand ${JSON.stringify(hs.uHand)}, the body's own heart ${JSON.stringify(hs.bodyHand)} (legend ${hs.overlayOn ? 'on' : 'off'})` : '') +
					(idle ? '' : '; the slice is off but uHand is not 0') +
					(calmOk ? '' : '; in a calm state but a hand still holds the copy') +
					(bodyOk ? '' : '; THE BODY\'S OWN HEART has a hand value or shares the copy\'s material (bio build review defect 4)'),
				data: { selftest: th, world: thWorld, status: hs },
			});
		}
		// Slices B and C and the beats H5, H6, H7 (T-012): the module's own
		// proof (`?dev=hands-rescue`, `?dev=twin-lab`, `?dev=hands-white`,
		// `?dev=hands-time`, `?dev=hands-platelets`) and the proof on the real
		// world (`?dev=hands&slice=world`), whichever this page ran; else the
		// live look only. (`?dev=twin-lab` and `?dev=hands-white` return their
		// own row: none here then.)
		const heldOf = {
			rescue: () => layer.holderOf('Rescue_Inflator') || layer.holderOf('Rescue_Wire'),
			white: () => layer.holderOf('White_Cell'),
			time: () => layer.holderOf('Time_Knob'),
			platelets: () => ['left', 'right'].find((h) => /^Plate_/.test(layer.heldBy(h) || '')) || null,
		};
		const flagOf = (key, f) => (key === 'rescue' || key === 'time' ? `step ${f.step}` : key === 'white' ? `state ${f.state}` : `phase ${f.phase}`);
		for (const key of ['rescue', 'twin', 'white', 'time', 'platelets']) {
			const f = layer.features ? layer.features[key] : null;
			const own = layer.selftest(key);
			const onWorld = layer.selftest(`${key}-world`);
			if ((!f && !own && !onWorld) || ((key === 'twin' || key === 'white') && own && !onWorld)) continue;
			const held = heldOf[key] ? heldOf[key]() : null;
			const calmOk = !calm || !held;
			rows.push({
				id: `hands-${key}`,
				pass: (own ? !!own.pass : true) && (onWorld ? !!onWorld.pass : true) && calmOk,
				detail:
					(onWorld ? `on the route's own world: ${said(onWorld)}` : own ? `the module alone: ${said(own)}` : `no selftest stored: the live look only (?dev=hands&slice=world&only=selftest&xr=1 proves the slice on the world)`) +
					(onWorld && own ? `; the module alone: ${said(own)}` : '') +
					(f ? `; active ${f.active}, ${flagOf(key, f)}, done ${f.done}` : '') +
					(calmOk ? '' : '; in a calm state but a hand still holds a tool'),
				data: { selftest: own, world: onWorld },
			});
		}
		return rows;
	}
	const near = [];
	if (interactions) {
		const p = new THREE.Vector3();
		for (const target of interactions.targets || []) {
			if (!target.mesh || !isEffectivelyVisible(target.mesh)) continue;
			const d = target.mesh.getWorldPosition(p).distanceTo(E);
			if (d < 0.5) near.push(`${target.id} ${r3(d)} m`);
		}
		for (const h of interactions.panels || []) {
			const mesh = h.panel && h.panel.mesh;
			if (!mesh || !isEffectivelyVisible(mesh)) continue;
			const d = mesh.getWorldPosition(p).distanceTo(E);
			if (d < 0.5) near.push(`${mesh.name} ${r3(d)} m`);
		}
	}
	return [
		{
			id: 'no-grab',
			pass: near.length === 0,
			detail: near.length ? `hit-testable nearer than 0.5 m to E: ${near.join(', ')}` : 'no hands layer (hands=0); nothing hit-testable nearer than 0.5 m to E',
			data: { near },
		},
	];
}

/**
 * @param {object} globals  src/index.js globals (lesson, scene, ...)
 * @param {Array<Function>} frameHooks
 */
export function startAuditRun(globals, frameHooks) {
	const { lesson, scene, player, camera } = globals;
	const { stage, engine, world1 } = lesson;
	const interactions = stage.interactions;
	let frame = 0;
	// Route V's stage.handles.caption is the side card while the body layout
	// is on; the hint / feedback rows are measured on the standard caption.
	const mainCaption = stage.handles.caption;
	// Route V (`preview=1&u02=1`, T-008): `stage.strip` is the strip IN USE,
	// the side strip (src/ui/side-panel.js, no measureRow1) while the body
	// layout is on. The standard strip is taken now, before the lesson
	// starts (the body layout is off until the first level swap).
	const v = lesson.u02 || null;
	const mainStrip = stage.sideStrip && stage.strip === stage.sideStrip ? null : stage.strip;
	const isSideHandle = (h) => !!h && ((stage.sideCard && h === stage.sideCard) || (stage.sideStrip && h === stage.sideStrip));

	// ── texture-uploads: wrap the needsUpdate setter ────────────────────
	const bumped = [];
	const proto = THREE.Texture.prototype;
	const desc = Object.getOwnPropertyDescriptor(proto, 'needsUpdate');
	if (desc && desc.set && !proto.__qaWrapped) {
		Object.defineProperty(proto, 'needsUpdate', {
			configurable: true,
			get: desc.get,
			set(v) {
				if (v === true && window.__qaTextureWatch) window.__qaTextureWatch(this);
				desc.set.call(this, v);
			},
		});
		proto.__qaWrapped = true;
	}
	window.__qaTextureWatch = (tex) => bumped.push(tex);
	const tex = {
		frames: 0,
		framesWithUploads: 0,
		uploads: 0,
		maxPerFrame: 0,
		over1: [],
		overBytes: [],
		inFadeStart: [],
		streaks: [],
		byTexture: new Map(),
	};
	const streakOf = new Map(); // texture -> consecutive frames
	let fadeWas = false;

	function texName(t) {
		if (t.name) return t.name;
		let name = null;
		scene.traverse((o) => {
			if (name || !o.isMesh) return;
			const ms = Array.isArray(o.material) ? o.material : [o.material];
			if (ms.some((m) => m && (m.map === t || m.alphaMap === t))) name = o.name || o.type;
		});
		t.name = name ? `${name}.map` : `texture#${t.id}`;
		return t.name;
	}
	function bytesOf(t) {
		const img = t.image;
		if (!img || !img.width) return 0;
		return img.width * img.height * 4;
	}

	function sampleTextures(ctx) {
		tex.frames++;
		const fadeNow = isWorldFadeRunning();
		const fadeStart = fadeNow && !fadeWas;
		fadeWas = fadeNow;
		const unique = new Set(bumped);
		bumped.length = 0;
		if (unique.size) {
			tex.framesWithUploads++;
			tex.uploads += unique.size;
			tex.maxPerFrame = Math.max(tex.maxPerFrame, unique.size);
			const names = [...unique].map(texName);
			for (const n of names) tex.byTexture.set(n, (tex.byTexture.get(n) || 0) + 1);
			if (unique.size > 1 && tex.over1.length < LIST_MAX) tex.over1.push({ frame, step: ctx.step, textures: names });
			if (fadeStart && tex.inFadeStart.length < LIST_MAX) tex.inFadeStart.push({ frame, step: ctx.step, textures: names });
			if (ctx.cellsVisible)
				for (const t of unique) {
					const b = bytesOf(t);
					if (b > S_MAX_BYTES && tex.overBytes.length < LIST_MAX) tex.overBytes.push({ frame, step: ctx.step, texture: texName(t), mib: r3(b / 1048576) });
				}
		}
		for (const t of [...streakOf.keys()]) if (!unique.has(t)) streakOf.delete(t);
		for (const t of unique) {
			const n = (streakOf.get(t) || 0) + 1;
			streakOf.set(t, n);
			if (n === STREAK_FRAMES && tex.streaks.length < LIST_MAX) tex.streaks.push({ frame, step: ctx.step, texture: texName(t) });
		}
	}

	// ── line-width: wrap canvas strokes ─────────────────────────────────
	const strokes = new Map(); // canvas -> { minPx, minDashPx, where }
	const C2D = window.CanvasRenderingContext2D && window.CanvasRenderingContext2D.prototype;
	function noteStroke(ctx2d, rect = false) {
		const t = ctx2d.getTransform();
		const scale = Math.sqrt(t.a * t.a + t.b * t.b);
		const px = ctx2d.lineWidth * scale;
		const dash = ctx2d.getLineDash();
		let s = strokes.get(ctx2d.canvas);
		if (!s) {
			s = { minPx: Infinity, minDashPx: Infinity, cardPx: Infinity, where: null, dashWhere: null };
			strokes.set(ctx2d.canvas, s);
		}
		if (px < s.minPx || (v && px < s.cardPx)) {
			const raw = (new Error().stack || '').split('\n').slice(3, 5);
			const stack = raw.map((l) => l.replace(/^.*\/src\//, 'src/').replace(/\)$/, '').trim());
			// Route V (UI-163): the light card's frame, 0.1 degree by decision,
			// carries no state and no reading, so UI-80's 0.15 does not apply;
			// it is listed apart (cardBorders), not taken as the canvas' minimum.
			// Recognised by its GEOMETRY, not by a function name (terser renames
			// drawCard / cardBehind in the production bundle, QA 2026-12-11): the
			// frame is the one stroke whose path spans the canvas' full width
			// inset by half its own line width (src/ui/panel.js drawCard,
			// src/ui/side-panel.js cardBehind). The old name match is kept only
			// as a cross-check on dev builds (cardNameOnly lists disagreements).
			const frame = v && !rect && isCardFrame(ctx2d, px);
			if (v && !frame && /\b(drawCard|cardBehind)\b/.test(raw.join(' ')) && cardNameOnly.length < LIST_MAX) cardNameOnly.push(stack.join(' < '));
			if (frame) {
				if (px < s.cardPx) s.cardPx = px;
			} else if (px < s.minPx) {
				s.minPx = px;
				s.where = stack.join(' < ');
			}
		}
		for (const d of dash) {
			if (d * scale < s.minDashPx) {
				s.minDashPx = d * scale;
				s.dashWhere = (new Error().stack || '').split('\n').slice(3, 4).map((l) => l.replace(/^.*\/src\//, 'src/').trim()).join('');
			}
		}
	}
	// The current path's bounding box per context (canvas px after the
	// transform), for isCardFrame. beginPath resets it; the path calls the
	// UI's drawing code uses extend it.
	const pathBox = new WeakMap();
	const cardNameOnly = [];
	function boxOf(ctx2d) {
		let b = pathBox.get(ctx2d);
		if (!b) {
			b = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
			pathBox.set(ctx2d, b);
		}
		return b;
	}
	function extend(ctx2d, x, y) {
		const t = ctx2d.getTransform();
		const X = t.a * x + t.c * y + t.e;
		const Y = t.b * x + t.d * y + t.f;
		const b = boxOf(ctx2d);
		if (X < b.x0) b.x0 = X;
		if (X > b.x1) b.x1 = X;
		if (Y < b.y0) b.y0 = Y;
		if (Y > b.y1) b.y1 = Y;
	}
	function isCardFrame(ctx2d, px) {
		const b = pathBox.get(ctx2d);
		if (!b || !Number.isFinite(b.x0)) return false;
		const tol = Math.max(0.75, px * 0.05);
		return Math.abs(b.x0 - px / 2) <= tol && Math.abs(b.x1 - (ctx2d.canvas.width - px / 2)) <= tol && b.y1 - b.y0 > px * 4;
	}
	if (C2D && !C2D.__qaPathWrapped) {
		const wrap = (name, fn) => {
			const orig = C2D[name];
			if (typeof orig !== 'function') return;
			C2D[name] = function qaPath(...a) {
				fn(this, a);
				return orig.apply(this, a);
			};
		};
		wrap('beginPath', (c) => pathBox.delete(c));
		wrap('moveTo', (c, a) => extend(c, a[0], a[1]));
		wrap('lineTo', (c, a) => extend(c, a[0], a[1]));
		wrap('quadraticCurveTo', (c, a) => {
			extend(c, a[0], a[1]);
			extend(c, a[2], a[3]);
		});
		wrap('bezierCurveTo', (c, a) => {
			extend(c, a[0], a[1]);
			extend(c, a[2], a[3]);
			extend(c, a[4], a[5]);
		});
		wrap('arcTo', (c, a) => {
			extend(c, a[0], a[1]);
			extend(c, a[2], a[3]);
		});
		wrap('arc', (c, a) => {
			extend(c, a[0] - a[2], a[1] - a[2]);
			extend(c, a[0] + a[2], a[1] + a[2]);
		});
		const rectBox = (c, a) => {
			extend(c, a[0], a[1]);
			extend(c, a[0] + a[2], a[1] + a[3]);
		};
		wrap('rect', rectBox);
		wrap('roundRect', rectBox);
		C2D.__qaPathWrapped = true;
	}
	if (C2D && !C2D.__qaWrapped) {
		const stroke = C2D.stroke;
		const strokeRect = C2D.strokeRect;
		C2D.stroke = function qaStroke(...args) {
			// stroke(path2d) does not draw the current path: never a card frame here.
			if (window.__qaStrokeWatch) window.__qaStrokeWatch(this, args.length > 0);
			return stroke.apply(this, args);
		};
		C2D.strokeRect = function qaStrokeRect(...args) {
			if (window.__qaStrokeWatch) window.__qaStrokeWatch(this, true);
			return strokeRect.apply(this, args);
		};
		C2D.__qaWrapped = true;
	}
	window.__qaStrokeWatch = noteStroke;

	// Dev only (`v4shots=1`, inert without it): the stage and the lesson for
	// a scripted capture of the V4 pages (scratch CDP driver, T-010 evidence).
	if (new URLSearchParams(location.search).get('v4shots') === '1') window.__v4 = { stage, lesson, interactions };
	// ── controls-always-present ─────────────────────────────────────────
	const controls = { frames: 0, fullFadeFrames: 0, missing: [], pages: 0, outOfZone: [], covered: [] };
	// Route V (V4, J.21): the pause handle is the one always-present control.
	const v4 = !!(v && BODY_UI.bar.handle);
	const ids = v4 ? ['calm'] : BAR_IDS;
	function barTargets() {
		return ids.map((id) => interactions.targets.find((t) => t.id === id) || null);
	}
	function sampleControls(ctx) {
		if (veilAmount() >= 1) {
			controls.fullFadeFrames++;
			return;
		}
		controls.frames++;
		const ts = barTargets();
		for (let i = 0; i < ids.length; i++) {
			const t = ts[i];
			const why = !t ? 'not registered' : !isEffectivelyVisible(t.mesh) ? 'not visible' : !t.mesh.isMesh || t.mesh.raycast !== THREE.Mesh.prototype.raycast ? 'not raycastable' : null;
			if (why && controls.missing.length < LIST_MAX) controls.missing.push({ frame, step: ctx.step, mode: ctx.mode, target: ids[i], why });
		}
	}
	const ray = new THREE.Raycaster();
	const origin = new THREE.Vector3();
	const dir = new THREE.Vector3();
	const centre = new THREE.Vector3();
	function blockers() {
		const list = [];
		scene.traverse((o) => {
			if (!o.isMesh || !isEffectivelyVisible(o)) return;
			if (player && isUnder(o, player)) return;
			// The ray's own cursor dot sits ON the plate it points at (route V
			// QA 2026-12-09: "covered by Pointer_Cursor_1" in a calm state).
			if (/^Pointer_/.test(o.name)) return;
			const m = o.material;
			if (m && (m.visible === false || (m.transparent && m.opacity === 0))) return;
			list.push(o);
		});
		return list;
	}
	/** J.21: the handle's disc box (BODY_UI.bar.disc, +-0.3 degree of drawing tolerance). */
	function inBarBand(r) {
		const c = BODY_UI.bar.disc;
		const half = c.deg / 2 + 0.3;
		return r.yaw[0] >= c.yaw - half && r.yaw[1] <= c.yaw + half && r.elev[0] >= c.elev - half && r.elev[1] <= c.elev + half;
	}
	// ── v4-controls (route V, J.21) ─────────────────────────────────────
	const v4c = { frames: 0, calmFrames: 0, chipFrames: 0, skipTile: 0, noSkipTile: [], chipInCalm: [], labelInCalm: [], teacherOut: [], teacher: null };
	function sampleV4(ctx) {
		const s = getSessionState();
		v4c.frames++;
		const find = (id) => interactions.targets.find((t) => t.id === id) || null;
		const chip = find('skip');
		const label = find('calm-label');
		const tch = find('teacher');
		if (!v4c.teacher && tch) v4c.teacher = { kind: tch.kind, holdSeconds: tch.holdSeconds };
		const chipOn = chip && isEffectivelyVisible(chip.mesh);
		if (chipOn) v4c.chipFrames++;
		if (s.calm && chipOn && v4c.chipInCalm.length < LIST_MAX) v4c.chipInCalm.push({ frame, step: ctx.step, mode: s.mode });
		if (s.calm && label && isEffectivelyVisible(label.mesh) && v4c.labelInCalm.length < LIST_MAX) v4c.labelInCalm.push({ frame, step: ctx.step });
		if (tch && isEffectivelyVisible(tch.mesh) && s.mode !== 'calm' && s.mode !== 'pause' && v4c.teacherOut.length < LIST_MAX) v4c.teacherOut.push({ frame, step: ctx.step, mode: s.mode });
		const cp = stage.calmPanel;
		if (s.mode === 'calm' && cp.mesh.visible && cp.panel.buttons.length) {
			v4c.calmFrames++;
			const b = cp.panel.buttons.map((x) => x.id);
			// The «Дахин» confirmation page (UI-51: «Үгүй» / «Тийм», no Continue;
			// the handle in its chosen state still leaves calm) is not a fault.
			const confirm = stage.bar.pausePage === 'again' && b.includes('p-no') && b.includes('p-yes');
			const ok = confirm || (b.includes('calm-continue') && (b.includes('p-skip') || !b.includes('p-again') || stage.bar.pausePage !== 'main'));
			if (b.includes('p-skip')) v4c.skipTile++;
			if (!ok && v4c.noSkipTile.length < LIST_MAX) v4c.noSkipTile.push({ frame, step: ctx.step, buttons: b });
		}
	}
	function checkControlsOnPage(ctx) {
		controls.pages++;
		const ts = barTargets();
		const hands = ['left', 'right'].map((h) => new THREE.Vector3(h === 'left' ? -0.2 : 0.2, 1.0, -0.3));
		const list = blockers();
		for (let i = 0; i < ids.length; i++) {
			const t = ts[i];
			if (!t) continue;
			const r = angularRect(t.mesh, t.rect);
			// Route V (UI-161, band V-CB): the split bar's own yaws per plate,
			// elevation -23.5..-19.5, on the whole route (UI_Far keeps the angles).
			const inZone = v4 ? inBarBand(r) : rectInZone(r, ZONES.C);
			if (!inZone && controls.outOfZone.length < LIST_MAX)
				controls.outOfZone.push({ step: ctx.step, target: ids[i], yaw: r.yaw.map(r1), elev: r.elev.map(r1), zone: v4 ? 'V4-handle' : 'C' });
			t.mesh.localToWorld(centre.set(t.rect.x, t.rect.y, 0));
			const origins = [
				['camera', camera.getWorldPosition(new THREE.Vector3())],
				...hands.map((h, k) => [k ? 'right' : 'left', player.localToWorld(h.clone())]),
			];
			for (const [who, o] of origins) {
				origin.copy(o);
				dir.copy(centre).sub(origin);
				const far = dir.length();
				ray.set(origin, dir.normalize());
				ray.far = far + 0.01;
				const hits = ray.intersectObjects(list, false);
				const first = hits.find((h) => h.object !== t.mesh && h.distance < far - 0.005);
				if (first && controls.covered.length < LIST_MAX)
					controls.covered.push({ step: ctx.step, mode: ctx.mode, target: ids[i], from: who, by: first.object.name || first.object.type });
			}
		}
	}

	// ── monitor ─────────────────────────────────────────────────────────
	const monitor = stage.monitor;
	const mon = { frames: 0, mismatch: [], liveInCalm: [], hidden: [], moved: [], isTarget: false, live: 0, paused: 0, from: null };
	let monMatrix = null;
	let monitorStarted = false;
	// Scene 0 shows the monitor from S0-04 on. Route V has no Scene 0: its
	// monitor stands from the first step, and its steps are the plan's ids
	// (W*; with hands=1 also the hand beats H0-01, H1-01, H8-01, HT-01, which
	// sort BEFORE 'S0-04': until 2026-12-12 no frame of a hand beat was
	// watched). The W* steps are watched exactly as before.
	const U02_IDS = v ? new Set(U02_STEPS.map((s) => s.id)) : null;
	const monitorOn = (step) => (U02_IDS ? U02_IDS.has(step) : step >= 'S0-04');
	function sampleMonitor(ctx) {
		if (!monitorStarted) {
			if (monitorOn(ctx.step)) {
				monitorStarted = true;
				mon.from = { frame, step: ctx.step };
			} else return;
		}
		if (veilAmount() >= 1) return;
		// Scene 0 shows the monitor from S0-04 on; after "start this scene
		// again" the scene is back before it (S0-01 to S0-03).
		if (!monitorOn(ctx.step)) return;
		// D-049 (UI_RULES J.20 ruling 11): route V hides the empty monitor at L3
		// and at its wall close-up L3W (D-052, ruling 13: the same UI band).
		if (v && v.world && (v.world.place === 'L3' || v.world.place === 'L3W') && !isEffectivelyVisible(monitor.group)) {
			mon.hiddenL3 = (mon.hiddenL3 || 0) + 1;
			return;
		}
		// V4 (UI_RULES J.21 ruling 8): the END state of W9-W11 hides the monitor
		// (the END panel spans its place); counted, not failed.
		if (v && v.world && v.world.end && v.world.end.on && !isEffectivelyVisible(monitor.group)) {
			mon.hiddenEnd = (mon.hiddenEnd || 0) + 1;
			return;
		}
		mon.frames++;
		const s = getSessionState();
		if (!isEffectivelyVisible(monitor.group)) {
			if (mon.hidden.length < LIST_MAX) mon.hidden.push({ frame, step: ctx.step, mode: s.mode });
			return;
		}
		const st = monitor.status();
		const want = s.monitorLive ? 'LIVE' : 'PAUSED';
		if (st.drawing === 'LIVE') mon.live++;
		else mon.paused++;
		if (st.drawing !== want && mon.mismatch.length < LIST_MAX) mon.mismatch.push({ frame, step: ctx.step, mode: s.mode, drawing: st.drawing, monitorLive: s.monitorLive });
		if (s.calm && s.monitorLive && mon.liveInCalm.length < LIST_MAX) mon.liveInCalm.push({ frame, step: ctx.step, mode: s.mode });
		monitor.group.updateWorldMatrix(true, false);
		// Route V (UI-168): `UI_Far` changes its scale about E in the swap
		// frames into and out of L4 (u02-far-scale checks that and the
		// angles); the monitor itself must stay still INSIDE the layer.
		const mw = monitorMatrix();
		if (!monMatrix) monMatrix = mw.clone();
		else if (!monMatrix.equals(mw)) {
			if (mon.moved.length < LIST_MAX) mon.moved.push({ frame, step: ctx.step });
			monMatrix.copy(mw);
		}
	}
	function monitorMatrix() {
		const far = v ? stage.uiRoot : null;
		// Its local matrix inside the layer (exact; a product with the
		// layer's inverse would differ in the last bits after a rescale).
		if (far && far.name === 'UI_Far' && monitor.group.parent === far) return monitor.group.matrix;
		return monitor.group.matrixWorld;
	}
	function monitorIsTarget() {
		return interactions.targets.some((t) => t.mesh && isUnder(t.mesh, monitor.group));
	}

	// ── label-strip ─────────────────────────────────────────────────────
	const strip = { samples: 0, notVisible: [], mismatch: [], notesS101: new Set(), notes: {} };
	let stripPending = null;
	function sampleStrip(ctx) {
		if (frame % STRIP_EVERY) return;
		if (pv && !world1.root.visible) return samplePreviewStrip(ctx);
		if (!world1.root.visible || ctx.mode !== 'running' || isWorldFadeRunning()) {
			stripPending = null;
			return;
		}
		strip.samples++;
		if (!isEffectivelyVisible(stage.strip.mesh)) {
			if (strip.notVisible.length < LIST_MAX) strip.notVisible.push({ frame, step: ctx.step });
			return;
		}
		const rep = stage.strip.report();
		const row1 = (rep.fit || []).find((f) => f.id === 'row1');
		const note = (rep.fit || []).find((f) => f.id === 'note');
		const shown = row1 ? row1.text.split(' | ') : [];
		const K = world1.flow.clock.state.targetK;
		const want = stripContent({ mag: MAGNIFICATION, time: world1.timeMode, K, N: world1.labels.Nlabel, note: '' }).values;
		const diff = want.filter((v, i) => v !== shown[i]);
		const noteText = note ? note.text : '';
		if (ctx.step === 'S1-01') strip.notesS101.add(noteText);
		strip.notes[ctx.step] = strip.notes[ctx.step] || new Set();
		strip.notes[ctx.step].add(noteText);
		if (diff.length) {
			const rec = { frame, step: ctx.step, shown, want, timeMode: world1.timeMode, K };
			if (stripPending && strip.mismatch.length < LIST_MAX) strip.mismatch.push(rec);
			stripPending = rec;
		} else stripPending = null;
	}

	// ── preview (Scenes 2-5) ────────────────────────────────────────────
	const pv = lesson.preview || null;
	// Update 01 (`preview=1&u01=1`): the model room's assertions (src/dev/audit-u01.js).
	const u01 = lesson.u01room ? startAuditU01(globals, { stage, engine }) : null;
	// Update 02 (`preview=1&u02=1`, route V): the body layout and the far UI layer.
	const u02w = v ? createU02Watch() : null;
	const pstrip = { samples: { 2: 0, 3: 0, 4: 0, 5: 0 }, mismatch: [], timeMismatch: [], visibleInS5: [], notVisible: [], keys: {}, skipped: {}, calls: 0 };
	let pstripPending = null;
	function previewCellsVisible() {
		if (!pv) return false;
		return (pv.world2.root.visible && pv.world2.s2.meshes.some((m) => m.visible)) || (pv.world3.root.visible && pv.world3.s3.meshes.some((m) => m.visible));
	}
	function simTime(sceneNo) {
		// The time value the simulation's clock says is true now.
		if (sceneNo === 2) {
			const s2 = pv.world2.s2;
			const dial = pv.devices2.ageDial.dial;
			const key = dial.running ? 'ageLapse' : s2.labels.clockKey;
			const K = s2.labels.K;
			if (key === 'ageLapse') return { key, value: fill('STRIP.fld.time.4', { MO: groupDigits(Math.round(s2.labels.monthsPerSecond)) })[0], K };
			if (key === 'realSpeed') return { key, value: timeValue('real', K), K };
			if (key === 'shortened') return { key, value: timeValue('shortened', K), K };
			if (key === 'slowMotion') return { key, value: timeValue('slow', K), K };
			return { key, value: null, K };
		}
		if (sceneNo === 3) {
			const s3 = pv.world3.s3;
			const K = s3.labels.K;
			if (pv.devices3.clockDial.group.visible) return { key: 'clockDial', value: timeValue('sped', K), K };
			const key = s3.labels.clockKey;
			if (key === 'slowMotion' || key === 'slowMotionWaitsCut') return { key, value: timeValue('slow', K), K };
			if (key === 'modelAnimation') return { key, value: timeValue('model', K), K };
			if (key === 'replay') return { key, value: replayValue(s3.labels.replayFactorLabel), K };
			return { key, value: null, K };
		}
		return { key: 'stepsShortened', value: timeValue('shortened', 0), K: 0 };
	}
	function samplePreviewStrip(ctx) {
		pstrip.calls++;
		const cur = engine.current;
		const sceneNo = cur ? cur.scene : null;
		const why = ctx.mode !== 'running' ? `mode ${ctx.mode}` : isWorldFadeRunning() ? 'fade' : veilAmount() > 0.001 ? 'veil' : null;
		if (why) {
			pstrip.skipped[`${sceneNo} ${why}`] = (pstrip.skipped[`${sceneNo} ${why}`] || 0) + 1;
			pstripPending = null;
			return;
		}
		// Update 01: while the model room is shown, its strip states the room's exhibit (UI-121: the
		// cutaway 40x, the hearts 3x at real speed, the lens): checked by u01-label-strip
		// (src/dev/audit-u01.js), not against the T-006 world values (Scene 4 at 100x, Scene 5 hidden).
		if (lesson.u01room && isEffectivelyVisible(lesson.u01room.root)) {
			pstrip.skipped[`${sceneNo} room (u01-label-strip)`] = (pstrip.skipped[`${sceneNo} room (u01-label-strip)`] || 0) + 1;
			pstripPending = null;
			return;
		}
		const shownStrip = isEffectivelyVisible(stage.strip.mesh);
		if (sceneNo === 5) {
			pstrip.samples[5]++;
			if (shownStrip && pstrip.visibleInS5.length < LIST_MAX) pstrip.visibleInS5.push({ frame, step: ctx.step, text: ((stage.strip.report().fit || []).find((f) => f.id === 'row1') || {}).text });
			return;
		}
		const w = sceneNo === 2 ? pv.world2 : sceneNo === 3 ? pv.world3 : sceneNo === 4 ? pv.world4 : null;
		if (!w || !w.root.visible) {
			pstrip.skipped[`${sceneNo} world hidden`] = (pstrip.skipped[`${sceneNo} world hidden`] || 0) + 1;
			return;
		}
		pstrip.samples[sceneNo]++;
		if (!shownStrip) {
			if (pstrip.notVisible.length < LIST_MAX) pstrip.notVisible.push({ frame, step: ctx.step });
			return;
		}
		const rep = stage.strip.report();
		const row1 = (rep.fit || []).find((f) => f.id === 'row1');
		const shown = row1 ? row1.text.split(' | ') : [];
		const sim = simTime(sceneNo);
		const want =
			sceneNo === 4
				? stripContent({ mag: 100, time: 'shortened', scene4: true }).values
				: stripContent({ mag: 20000, time: 'slow', K: sim.K, N: w.Nlabel(), lapse: ageClock(AGE_RUN_SECONDS.map((seconds, i) => ({ years: AGE_MARKS[i + 1] - AGE_MARKS[i], seconds }))), R: 1 }).values;
		const keyRec = `${ctx.step} ${sim.key}`;
		pstrip.keys[keyRec] = (pstrip.keys[keyRec] || 0) + 1;
		const diff = [0, 1, 3].filter((i) => want[i] !== shown[i]);
		const timeDiff = sim.value !== null && sim.value !== shown[2];
		const rec = { frame, step: ctx.step, simKey: sim.key, shown, want: [want[0], want[1], sim.value, want[3]] };
		if (diff.length || timeDiff) {
			if (pstripPending) {
				if (diff.length && pstrip.mismatch.length < LIST_MAX) pstrip.mismatch.push(rec);
				else if (timeDiff && pstrip.timeMismatch.length < 40) {
					const last = pstrip.timeMismatch[pstrip.timeMismatch.length - 1];
					if (!last || last.step !== rec.step || last.simKey !== rec.simKey || last.shown[2] !== rec.shown[2]) pstrip.timeMismatch.push({ ...rec, n: 1 });
					else last.n++;
				}
			}
			pstripPending = rec;
		} else pstripPending = null;
	}
	// slope stage and capture-on-patch: sampled while Scene 3 runs.
	const slope = { targets: new Map(), checked: 0, played: false };
	const capture = { samples: 0, fails: [], last: null };
	// tap-tab (J.12 ruling 2): while shown, in zone ST on the control side, >= 3 x 3 degrees.
	const tab = { frames: 0, steps: new Set(), out: [], small: [] };
	function sampleTapTab(ctx) {
		const t = stage.tapTab;
		if (!t || !t.visible || !isEffectivelyVisible(t.mesh) || frame % 10) return;
		tab.frames++;
		tab.steps.add(ctx.step);
		const r = angularRect(t.mesh, t.rect);
		const side = stage.controlSide === -1 || stage.controlSide === 'left' ? -1 : 1;
		if (!rectInZone(r, ZONES.ST, side) && tab.out.length < LIST_MAX) tab.out.push({ step: ctx.step, yaw: r.yaw.map(r1), elev: r.elev.map(r1) });
		if ((r.yaw[1] - r.yaw[0] < 3 - 1e-3 || r.elev[1] - r.elev[0] < 3 - 1e-3) && tab.small.length < LIST_MAX) tab.small.push({ step: ctx.step, w: r1(r.yaw[1] - r.yaw[0]), h: r1(r.elev[1] - r.elev[0]) });
	}
	function samplePreview(ctx) {
		sampleTapTab(ctx);
		const w3 = pv.world3;
		if (!w3.root.visible) return;
		if (w3.scan.kind && frame % 2 === 0) {
			for (const p of w3.scanPoints()) {
				const id = `${p.kind}-${p.index}`;
				if (!slope.targets.has(id)) slope.targets.set(id, { id, point: p.pos.clone(), step: ctx.step });
			}
		}
		if (frame % 30 === 0) {
			const r = auditCaptureOnPatch(w3.s3);
			capture.samples++;
			capture.last = r;
			if (!r.pass && capture.fails.length < LIST_MAX) capture.fails.push({ frame, step: ctx.step, anchors: r.anchors.filter((a) => !a.inOpening || !a.inSite), live: (r.live || []).filter((l) => l.offsetM > 0.001) });
		}
	}
	function slopeParts() {
		const P = [0, 0, 0];
		const N = [0, 0, 0];
		const at = (x, a, off = 0) => {
			depositSurface(x, a, P, N);
			return new THREE.Vector3(P[0] + N[0] * off, P[1] + N[1] * off, P[2] + N[2] * off);
		};
		const parts = [
			{ id: 'crack-low', point: at(CRACK.x, CRACK.a0) },
			{ id: 'crack-high', point: at(CRACK.x, CRACK.a1) },
			{ id: 'tear', point: at(CRACK.x, DEPOSIT.tear.a) },
		];
		const ring = scene.getObjectByName('Artery_TearCue');
		if (ring) {
			ring.updateWorldMatrix(true, false);
			const g = ring.geometry;
			if (!g.boundingSphere) g.computeBoundingSphere();
			const c = ring.getWorldPosition(new THREE.Vector3());
			const eye = new THREE.Vector3(0, 1.2, 0);
			const dir = c.clone().sub(eye).normalize();
			const up = new THREE.Vector3(0, 1, 0).addScaledVector(dir, -dir.y).normalize();
			const right = new THREE.Vector3().crossVectors(dir, up).normalize();
			const r = 0.42;
			parts.push(
				{ id: 'cue-ring-low', point: c.clone().addScaledVector(up, -r) },
				{ id: 'cue-ring-high', point: c.clone().addScaledVector(up, r) },
				{ id: 'cue-ring-left', point: c.clone().addScaledVector(right, -r) },
				{ id: 'cue-ring-right', point: c.clone().addScaledVector(right, r) },
			);
		}
		return parts;
	}

	// ── text-fits ───────────────────────────────────────────────────────
	const fits = { redraws: 0, lines: 0, over: [], parts: [], marks: [], wideButtons: [] };
	const lastDraws = new Map();
	const exact = new Map();
	for (const [k, v] of Object.entries(STRINGS)) if (/\./.test(k)) exact.set(v, k.replace(/\/\d+$/, ''));
	function handles() {
		const list = Object.entries(stage.handles).map(([k, h]) => [k, h]);
		list.push(['calm', stage.calmPanel], ['menu', stage.menuPanel], ['strip', stage.strip]);
		if (!v) return list;
		// Route V: the side card stands for every reading kind (stage.handles
		// getters); listed once, under the kind it shows now. The standard
		// strip is listed too while the side strip is in use (and vice versa).
		const out = [];
		const seen = new Set();
		for (const [k, h] of list) {
			if (!h || seen.has(h)) continue;
			seen.add(h);
			out.push([h === stage.sideCard && stage.shown ? stage.shown.kind : k, h]);
		}
		for (const h of [mainStrip, stage.sideStrip]) if (h && !seen.has(h)) out.push(['strip', h]);
		return out;
	}
	function partsProblems(kind, c) {
		const p = [];
		const n = (a) => (Array.isArray(a) ? a.length : 0);
		const buttons = c.buttons || [];
		if (n(buttons) > 2) p.push(`${n(buttons)} buttons`);
		if (n(buttons) === 2) {
			const chars = buttons.reduce((s, b) => s + (b.label || '').length, 0);
			if (chars > 22) p.push(`button pair ${chars} characters (> 22)`);
		}
		if (n(buttons) === 1 && (buttons[0].label || '').length > 24) p.push('single button > 24 characters');
		if (kind === 'caption') {
			if (c.value && n(c.lines) > 1) p.push(`value caption with ${n(c.lines)} BODY lines (1)`);
			if (!c.value && n(c.lines) > 2) p.push(`caption with ${n(c.lines)} lines (2)`);
		} else if (kind === 'full' || kind === 'system') {
			const titles = n(c.title);
			const max = kind === 'system' ? 4 : titles === 2 ? 2 : 3;
			if (n(c.body) > max) p.push(`${kind} with ${n(c.body)} BODY lines (${max})`);
			if (titles > 2) p.push(`${titles} title lines`);
		} else if (kind === 'question') {
			if (n(c.lines) > 2) p.push(`question with ${n(c.lines)} lines (2)`);
			if (n(c.answers) > 3) p.push(`${n(c.answers)} answers (3)`);
		} else if (kind === 'cards') {
			const k = n(c.cards);
			if (k < 2 || k > 4) p.push(`${k} cards (2-4)`);
			if (n(c.lines) > 2) p.push(`${n(c.lines)} lines above the cards (2)`);
			let labelMax = 0;
			for (const card of c.cards || []) labelMax = Math.max(labelMax, n(card.label));
			if (labelMax > 3) p.push(`card label of ${labelMax} lines (3)`);
			const total = n(c.lines) + labelMax + (c.testLine ? 1 : 0);
			const limit = n(buttons) ? 3 : 5;
			if (total > limit) p.push(`${total} text lines with ${n(buttons) ? 'a' : 'no'} button row (${limit})`);
		} else if (kind === 'figure') {
			if (n(c.lines) > 2) p.push(`figure with ${n(c.lines)} lines (2)`);
		}
		return p;
	}
	function captionRowId(c) {
		const first = c.value || (c.lines && c.lines[0]);
		const id = first ? exact.get(first) : null;
		return id || null;
	}
	function sampleTexts(ctx) {
		const shown = stage.shown;
		for (const [kind, h] of handles()) {
			if (!h.mesh.visible) continue;
			const rep = h.report();
			// Keyed by handle: on route V one kind is drawn by the side card
			// or by its standard panel, depending on the level.
			if (lastDraws.get(h) === rep.draws) continue;
			lastDraws.set(h, rep.draws);
			// Route V's side card and side strip break SCRIPT lines at spaces
			// (UI-160): their fit is rows and height, checked by u02-text-fits.
			const side = isSideHandle(h);
			if (side) {
				if (u02w) u02w.sideRedraw(ctx, kind, h, rep);
			} else {
				fits.redraws++;
				for (const f of rep.fit || []) {
					fits.lines++;
					if (!f.fits && fits.over.length < 40) fits.over.push({ step: ctx.step, panel: kind, id: f.id, text: f.text, mm: f.mm, limitMm: f.limitMm });
				}
			}
			if (shown && shown.kind === kind && ctx.mode === 'running') {
				for (const msg of partsProblems(kind, shown.content)) if (fits.parts.length < 40) fits.parts.push({ step: ctx.step, panel: kind, problem: msg });
				if (kind === 'caption') {
					const c = shown.content;
					const id = captionRowId(c);
					const want = id && META[id] ? META[id].btn || 'none' : null;
					const have = c.mark || 'none';
					if (want !== null && want !== have && fits.marks.length < 40) fits.marks.push({ step: ctx.step, row: id, script: want, built: have });
					// The 8-degree button budget is the standard caption's (C.2a);
					// the side card has its own button rules (UI-160).
					const p = h.panel;
					for (const b of side ? [] : p.buttons || []) {
						const deg = b.w / p.degPx(1);
						if (deg > 8.05 && fits.wideButtons.length < 40) fits.wideButtons.push({ step: ctx.step, row: id, button: b.id, deg: r1(deg) });
					}
				}
			}
		}
	}
	/** Rows the run seldom shows: hints, wrong-answer lines, the armed skip. */
	function staticCaptionLines() {
		const cap = (stage.sideCard && mainCaption === stage.sideCard ? stage.handles.caption : mainCaption).panel;
		const body = cap.font('BODY');
		const D = cap.degPx(1);
		const full = cap.canvasW - 2 * D;
		const short = full - D * 9;
		// A hint or feedback line replaces line 3 of the caption it belongs
		// to; which caption that is the table does not say, so the row is
		// measured against the full block (a FAIL) and, when it is longer
		// than the 33 characters beside a button, listed for the captions
		// marked next / tap of its step (a NOTE, not a FAIL).
		const markedSteps = new Set();
		for (const [id, m] of Object.entries(META)) if (m.kind === 'cap' && (m.btn === 'next' || m.btn === 'tap')) markedSteps.add(id.split('.')[0]);
		const out = { measured: 0, over: [], besideButton: [] };
		for (const [key, value] of Object.entries(STRINGS)) {
			const id = key.replace(/\/\d+$/, '');
			const m = META[id];
			if (!m || !['h1', 'h2', 'h3', 'fbw'].includes(m.kind)) continue;
			const step = id.split('.')[0];
			const w = measureLine(cap.ctx, value, body);
			out.measured++;
			const mm = r1((w / cap.pxPerMetre) * 1000);
			if (w > full * 0.9) out.over.push({ row: key, chars: value.length, mm, limitMm: r1(((full * 0.9) / cap.pxPerMetre) * 1000) });
			else if (markedSteps.has(step) && w > short * 0.9) out.besideButton.push({ row: key, chars: value.length, mm, limitMm: r1(((short * 0.9) / cap.pxPerMetre) * 1000) });
		}
		return out;
	}

	// ── per frame ───────────────────────────────────────────────────────
	let lastKey = '';
	const contentIds = new WeakMap();
	let contentSeq = 0;
	frameHooks.push(() => {
		frame++;
		const cur = engine.current;
		const s = getSessionState();
		const ctx = {
			step: cur ? cur.step : lesson.ended ? 'END' : '-',
			mode: s.mode,
			cellsVisible: (world1.root.visible && world1.flow.meshes.some((m) => m.visible)) || previewCellsVisible(),
		};
		sampleTextures(ctx);
		if (!lesson.started) return;
		sampleControls(ctx);
		if (v4) sampleV4(ctx);
		sampleMonitor(ctx);
		sampleStrip(ctx);
		if (pv) samplePreview(ctx);
		sampleTexts(ctx);
		if (u01) u01.sample(ctx);
		if (u02w) u02w.sample(ctx);
		const shown = stage.shown;
		// A new content object is a new view of the page (e.g. the S1-07
		// hold shows the density caption without a new page).
		if (shown && shown.content && !contentIds.has(shown.content)) contentIds.set(shown.content, ++contentSeq);
		const key = `${ctx.step}|${cur ? cur.record.pages : 0}|${shown ? shown.kind : '-'}|${shown && shown.content ? contentIds.get(shown.content) : 0}|${s.mode}|${world1.shell && world1.shell.group.visible ? 'shell' : ''}${v ? `|${v.world.place}|${v.world.bodyShown ? 'body' : ''}` : ''}`;
		if (key !== lastKey && !isWorldFadeRunning() && veilAmount() === 0) {
			lastKey = key;
			checkControlsOnPage(ctx);
			if (u02w) u02w.page(ctx);
		}
	});

	// ── at the end ──────────────────────────────────────────────────────
	function lineWidths() {
		const out = { canvases: 0, thin: [], dashes: [], geometry: [], notMeasured: [], cardBorders: [] };
		const seen = new Set();
		scene.traverse((o) => {
			if (!o.isMesh) return;
			const ms = Array.isArray(o.material) ? o.material : [o.material];
			const map = ms.map((m) => m && m.map).find((m) => m && m.image && m.image.getContext);
			if (!map) return;
			const canvas = map.image;
			const isUi = /^(UI_|Cockpit_)/.test(o.name);
			const s = strokes.get(canvas);
			if (!s) {
				if (isUi && !seen.has(canvas)) out.notMeasured.push(o.name);
				seen.add(canvas);
				return;
			}
			if (seen.has(canvas)) return;
			seen.add(canvas);
			out.canvases++;
			const g = o.geometry;
			if (!g.boundingBox) g.computeBoundingBox();
			const ws = new THREE.Vector3();
			o.getWorldScale(ws);
			const widthM = (g.boundingBox.max.x - g.boundingBox.min.x) * ws.x;
			const c = new THREE.Vector3();
			o.getWorldPosition(c);
			const d = c.distanceTo(E);
			const pxPerDeg = (canvas.width / widthM) * d * DEG;
			const deg = s.minPx / pxPerDeg;
			if (deg < LINE_MIN_DEG) out.thin.push({ mesh: o.name, deg: r3(deg), px: r1(s.minPx), where: s.where });
			if (Number.isFinite(s.cardPx)) out.cardBorders.push({ mesh: o.name, deg: r3(s.cardPx / pxPerDeg) });
			if (Number.isFinite(s.minDashPx)) {
				const dd = s.minDashPx / pxPerDeg;
				if (dd < DASH_MIN_DEG) out.dashes.push({ mesh: o.name, deg: r3(dd), where: s.dashWhere });
			}
		});
		// Geometry lines: right-triangle legs of the monitor's bars and needle,
		// the panels' outline frames and the bar plates' outlines.
		const roots = [monitor.group, stage.magDial.group, ...handles().map(([, h]) => h.mesh), stage.bar.group];
		const a = new THREE.Vector3();
		const b = new THREE.Vector3();
		const cc = new THREE.Vector3();
		for (const root of roots) {
			root.updateWorldMatrix(true, true);
			root.traverse((o) => {
				if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
				if (!/Needle|Marks|PauseMark|NoReading|Outline|outline|Hint|Pointer/i.test(`${o.name} ${o.material && o.material.name}`) && o.geometry.type !== 'ShapeGeometry') return;
				const pos = o.geometry.attributes.position;
				const idx = o.geometry.index;
				const tri = idx ? idx.count / 3 : pos.count / 3;
				let min = Infinity;
				for (let t = 0; t < tri; t++) {
					const i0 = idx ? idx.getX(3 * t) : 3 * t;
					const i1 = idx ? idx.getX(3 * t + 1) : 3 * t + 1;
					const i2 = idx ? idx.getX(3 * t + 2) : 3 * t + 2;
					a.fromBufferAttribute(pos, i0).applyMatrix4(o.matrixWorld);
					b.fromBufferAttribute(pos, i1).applyMatrix4(o.matrixWorld);
					cc.fromBufferAttribute(pos, i2).applyMatrix4(o.matrixWorld);
					const pts = [a, b, cc];
					for (let k = 0; k < 3; k++) {
						const p = pts[k];
						const q = pts[(k + 1) % 3];
						const r = pts[(k + 2) % 3];
						const u = q.clone().sub(p);
						const v = r.clone().sub(p);
						const lu = u.length();
						const lv = v.length();
						if (lu < 1e-7 || lv < 1e-7) continue;
						if (Math.abs(u.dot(v) / (lu * lv)) > 0.01) continue; // not a right angle
						const leg = Math.min(lu, lv);
						const d = p.distanceTo(E);
						const deg = (2 * Math.atan(leg / (2 * d))) / DEG;
						if (deg < min) min = deg;
					}
				}
				if (Number.isFinite(min)) out.geometry.push({ mesh: o.name || o.type, minDeg: r3(min), pass: min >= LINE_MIN_DEG - 1e-3 });
			});
		}
		return out;
	}

	function stripFit() {
		// The STANDARD strip (route V: the side strip has no row-1 layouts;
		// it wraps its fields, checked by u02-text-fits).
		const st = mainStrip;
		if (!st || typeof st.measureRow1 !== 'function') return null;
		// The scale value belongs to its magnification (strip-values.js); the
		// strip rows of SCRIPT give every scale form, each measured with the
		// widest magnification the build shows (the magnification field is
		// read from the same mark, so a wider pair cannot occur).
		const pairs = MAG_MARKS.map((m) => [fill('STRIP.fld.mag', { MAG: groupDigits(m, { plain4: true }) })[0], scaleValue(m)]);
		const Ks = [1, 10, 100, 1000, 3000, 5000, STRIP_K_MAX_PLAIN, 14150, STRIP_K_MAX_STATION];
		const times = [STRINGS['STRIP.fld.time.1'], STRINGS['STRIP.fld.time.2'], ...Ks.map((K) => fill('STRIP.fld.time.3', { F: groupDigits(K) })[0])];

		const Ns = [0, STRIP_N_MIN, 999, 1000, STRIP_N_MAX];
		const thins = Ns.map((N) => (N ? fill('STRIP.fld.thin.1', { N: String(N) })[0] : STRINGS['STRIP.fld.thin.2']));
		// D-015: the strip's own row-1 limits per layout (normal / tight /
		// tightest); the fixed constants are the fallback for a strip that
		// does not report them.
		const lim = st.row1Limits || {};
		const normalLimit = lim.normal || ROW1_MM;
		const tightLimit = lim.tight || ROW1_TIGHT_MM;
		const tightestLimit = lim.tightest || tightLimit;
		const layoutOf = (mm) => (mm <= normalLimit ? 'normal' : mm <= tightLimit ? 'tight' : 'tightest');
		let worst = { mm: 0 };
		let combos = 0;
		const fails = [];
		const tight = [];
		const tightest = [];
		for (const [m, s] of pairs)
			for (const t of times)
				for (const n of thins) {
					combos++;
					const mm = st.measureRow1([m, s, t, n]);
					const layout = layoutOf(mm);
					if (mm > tightestLimit) fails.push({ values: [m, s, t, n], mm });
					else if (layout === 'tightest' && tightest.length < 6) tightest.push({ values: [m, s, t, n], mm });
					else if (layout === 'tight' && tight.length < 6) tight.push({ values: [m, s, t, n], mm });
					if (mm > worst.mm) worst = { values: [m, s, t, n], mm, layout };
				}
		// Scenes 2-4 (preview): their own row-1 forms at the values the
		// scenes can show - 20 000x with the age clock (the computed months
		// and the whole-year form), the replay factor, the muscle clock,
		// steps shortened, model animation and slow motion at the K of the
		// sims, each with the thinning of that scene (1/N of the Scene 2 / 3
		// populations, or the dash when no cells are drawn); 100x with steps
		// shortened and the Scene 4 dash.
		const preview = { combos: 0, worst: { mm: 0 }, fails: [], tight: [], tightest: [] };
		if (pv) {
			const lapse = ageClock(AGE_RUN_SECONDS.map((seconds, i) => ({ years: AGE_MARKS[i + 1] - AGE_MARKS[i], seconds })));
			const pTimes = [
				lapseValue(lapse),
				fill('STRIP.fld.time.9', { Y: String(Math.max(1, Math.round(lapse.MO / 12))) })[0],
				replayValue(pv.world3.s3.labels.replayFactorLabel),
				STRINGS['STRIP.fld.time.6'],
				STRINGS['STRIP.fld.time.7'],
				STRINGS['STRIP.fld.time.8'],
				STRINGS['STRIP.fld.time.2'],
				fill('STRIP.fld.time.3', { F: groupDigits(pv.world2.s2.labels.K) })[0],
				fill('STRIP.fld.time.3', { F: groupDigits(pv.world3.s3.labels.K) })[0],
			];
			const pThins = [STRINGS['STRIP.fld.thin.2'], fill('STRIP.fld.thin.1', { N: String(Math.round(pv.world2.s2.labels.Nlabel)) })[0], fill('STRIP.fld.thin.1', { N: String(Math.round(pv.world3.s3.labels.Nlabel)) })[0]];
			const rows = [];
			for (const t of pTimes) for (const n of pThins) rows.push([magValue(20000), scaleValue(20000), t, n]);
			rows.push([magValue(100), scaleValue(100), STRINGS['STRIP.fld.time.7'], STRINGS['STRIP.fld.thin.3']]);
			for (const v of rows) {
				preview.combos++;
				const mm = st.measureRow1(v);
				const layout = layoutOf(mm);
				if (mm > tightestLimit) preview.fails.push({ values: v, mm });
				else if (layout === 'tightest' && preview.tightest.length < 6) preview.tightest.push({ values: v, mm });
				else if (layout === 'tight' && preview.tight.length < 6) preview.tight.push({ values: v, mm });
				if (mm > preview.worst.mm) preview.worst = { values: v, mm, layout };
			}
		}
		// Route V: every row-1 content the run showed (the L4 ride shows the
		// standard strip; the side strip of L0-L3 wraps its fields instead).
		const routeV = { combos: 0, worst: { mm: 0 }, fails: [], tight: [], tightest: [] };
		if (u02w)
			for (const r of u02w.stripContents()) {
				routeV.combos++;
				const mm = st.measureRow1(r.values);
				const layout = layoutOf(mm);
				const rec = { values: r.values, mm: r1(mm), level: r.level, step: r.step };
				if (mm > tightestLimit) routeV.fails.push(rec);
				else if (layout === 'tightest' && routeV.tightest.length < 6) routeV.tightest.push(rec);
				else if (layout === 'tight' && routeV.tight.length < 6) routeV.tight.push(rec);
				if (mm > routeV.worst.mm) routeV.worst = { ...rec, layout };
			}
		// The four-digit N and the age / replay forms of Scenes 2-3 are not in
		// this slice; they are listed so the next scene adds them.
		const notInSlice = pv ? [`magnification ${STRIP_MAG_VALUES.filter((m) => !MAG_MARKS.includes(m)).join(', ')}`] : ['STRIP.fld.time.4', 'STRIP.fld.time.5', 'STRIP.fld.time.9', `magnification ${STRIP_MAG_VALUES.filter((m) => !MAG_MARKS.includes(m)).join(', ')}`];
		// Row 2: every note, and the note templates at their widest values.
		const notes = [];
		const ctx = st.panel.ctx;
		const font = st.panel.font('STRIP');
		for (const [k, v] of Object.entries(STRINGS)) if (/^NOTE\./.test(k)) notes.push([k, v]);
		for (const [k] of Object.entries(TEMPLATES)) {
			if (!/^NOTE\./.test(k)) continue;
			const vals = {};
			for (const ph of (META[k.replace(/\/\d+$/, '')] || {}).placeholders || []) vals[ph] = ph === 'N' ? String(STRIP_N_MAX) : groupDigits(STRIP_K_MAX_STATION);
			try {
				for (const l of fill(k.replace(/\/\d+$/, ''), vals)) notes.push([k, l]);
			} catch {
				notes.push([k, TEMPLATES[k]]);
			}
		}
		let noteWorst = { mm: 0 };
		const noteFails = [];
		for (const [k, v] of notes) {
			const mm = r1((measureLine(ctx, v, font) / st.panel.pxPerMetre) * 1000);
			if (mm > noteWorst.mm) noteWorst = { row: k, mm, chars: v.length };
			if (mm > ROW2_MM) noteFails.push({ row: k, mm });
		}
		return { combos, worst, fails, tight, tightest, limits: { normal: normalLimit, tight: tightLimit, tightest: tightestLimit }, notInSlice, noteWorst, noteFails, notes: notes.length, preview, routeV };
	}

	function finish() {
		window.__qaTextureWatch = null;
		window.__qaStrokeWatch = null;
		const list = [];
		// controls
		list.push({
			id: 'controls-always-present',
			pass: controls.frames > 0 && !controls.missing.length && !controls.outOfZone.length && !controls.covered.length,
			detail:
				`${controls.frames} frames (${controls.fullFadeFrames} in a full fade skipped), ${controls.pages} page checks` +
				(controls.missing.length ? `; missing: ${JSON.stringify(controls.missing.slice(0, 4))}` : '') +
				(controls.outOfZone.length ? `; outside zone C: ${JSON.stringify(controls.outOfZone.slice(0, 4))}` : '') +
				(controls.covered.length ? `; covered: ${JSON.stringify(controls.covered.slice(0, 6))}` : ''),
			data: controls,
		});
		if (v4)
			list.push({
				id: 'v4-controls',
				pass: v4c.frames > 0 && !v4c.noSkipTile.length && !v4c.chipInCalm.length && !v4c.labelInCalm.length && !v4c.teacherOut.length && !!v4c.teacher && v4c.teacher.kind === 'hold' && v4c.teacher.holdSeconds === 3,
				detail:
					`${v4c.frames} frames; ${v4c.calmFrames} calm frames with the pause panel (${v4c.skipTile} with the Skip tile); chip shown ${v4c.chipFrames} frames; teacher ${JSON.stringify(v4c.teacher)}` +
					(v4c.noSkipTile.length ? `; pause panel without Skip / Continue: ${JSON.stringify(v4c.noSkipTile.slice(0, 3))}` : '') +
					(v4c.chipInCalm.length ? `; chip in a calm state: ${JSON.stringify(v4c.chipInCalm.slice(0, 3))}` : '') +
					(v4c.labelInCalm.length ? `; label in a calm state: ${JSON.stringify(v4c.labelInCalm.slice(0, 3))}` : '') +
					(v4c.teacherOut.length ? `; teacher disc outside the calm view: ${JSON.stringify(v4c.teacherOut.slice(0, 3))}` : ''),
				data: v4c,
			});
		// textures
		const byTexture = Object.fromEntries([...tex.byTexture.entries()].sort((x, y) => y[1] - x[1]).slice(0, 15));
		const texPass = tex.maxPerFrame <= 1 && !tex.overBytes.length && !tex.inFadeStart.length && !tex.streaks.length;
		list.push({
			id: 'texture-uploads',
			pass: texPass,
			detail:
				`${tex.frames} frames, ${tex.framesWithUploads} with uploads, ${tex.uploads} uploads, at most ${tex.maxPerFrame} in a frame` +
				(tex.over1.length ? `; >1 in a frame: ${JSON.stringify(tex.over1.slice(0, 4))}` : '') +
				(tex.overBytes.length ? `; > 2 MiB with cells visible: ${JSON.stringify(tex.overBytes.slice(0, 4))}` : '') +
				(tex.inFadeStart.length ? `; in a fade-start frame: ${JSON.stringify(tex.inFadeStart.slice(0, 4))}` : '') +
				(tex.streaks.length ? `; per-frame (>= ${STREAK_FRAMES} frames in a row): ${JSON.stringify(tex.streaks)}` : ''),
			data: { ...tex, byTexture, over1Count: tex.over1.length },
		});
		// monitor
		mon.isTarget = monitorIsTarget();
		list.push({
			id: 'monitor',
			pass: monitorStarted && mon.frames > 0 && !mon.mismatch.length && !mon.liveInCalm.length && !mon.hidden.length && !mon.moved.length && !mon.isTarget,
			detail:
				`${mon.frames} frames from ${mon.from ? mon.from.step : 'never'}: LIVE ${mon.live}, PAUSED ${mon.paused}` +
				(mon.mismatch.length ? `; drawing != monitorLive: ${JSON.stringify(mon.mismatch.slice(0, 4))}` : '') +
				(mon.liveInCalm.length ? `; monitorLive in a calm state: ${JSON.stringify(mon.liveInCalm.slice(0, 4))}` : '') +
				(mon.hidden.length ? `; hidden: ${JSON.stringify(mon.hidden.slice(0, 4))}` : '') +
				(mon.moved.length ? `; moved: ${JSON.stringify(mon.moved.slice(0, 4))}` : '') +
				(mon.isTarget ? '; a target lies under Cockpit_Monitor' : ''),
			data: mon,
		});
		// label strip
		const monitorNote = STRINGS['NOTE.note.25'];
		const s101 = [...strip.notesS101];
		const notesByStep = Object.fromEntries(Object.entries(strip.notes).map(([k, v]) => [k, [...v]]));
		// Route V never shows world1 (Scene 1's artery): u02-strip checks
		// the strip there instead.
		if (!v) list.push({
			id: 'label-strip',
			pass: strip.samples > 0 && !strip.notVisible.length && !strip.mismatch.length,
			detail:
				`${strip.samples} samples while the artery was shown` +
				(strip.notVisible.length ? `; strip not visible: ${JSON.stringify(strip.notVisible.slice(0, 4))}` : '') +
				(strip.mismatch.length ? `; values differ from the sim: ${JSON.stringify(strip.mismatch.slice(0, 3))}` : '; values equal the sim (magnification, time mode and K, 1/N)') +
				`; monitor note in S1-01: ${s101.includes(monitorNote) ? 'yes' : `NO (notes seen: ${JSON.stringify(s101)})`} (reported, not failed: UI-52 order (c) > (d), see the review)`,
			data: { ...strip, notesS101: s101, notes: notesByStep },
		});
		// text fits
		const statics = staticCaptionLines();
		list.push({
			id: 'text-fits',
			pass: fits.redraws > 0 && !fits.over.length && !fits.parts.length && !statics.over.length,
			detail:
				`${fits.redraws} panel redraws, ${fits.lines} lines measured; ${statics.measured} hint / feedback rows measured as caption lines` +
				(fits.over.length ? `; over 90 % of the block: ${JSON.stringify(fits.over.slice(0, 6))}` : '') +
				(fits.parts.length ? `; C.2a parts: ${JSON.stringify(fits.parts.slice(0, 6))}` : '') +
				(fits.wideButtons.length ? `; caption buttons wider than the 8 degrees C.2a budgets (reported; lines 2-3 are measured against 8): ${[...new Set(fits.wideButtons.map((b) => `${b.row || b.step} ${b.deg} deg`))].join(', ')}` : '') +
				(statics.over.length ? `; static rows over: ${JSON.stringify(statics.over.slice(0, 8))}` : '') +
				(statics.besideButton.length ? `; hint / feedback rows longer than the block beside a button, in steps with a marked caption (reported): ${statics.besideButton.map((x) => `${x.row} ${x.mm}/${x.limitMm} mm`).join(', ')}` : '') +
				(fits.marks.length ? `; caption marks differing from SCRIPT section 18 (reported): ${JSON.stringify(fits.marks.slice(0, 6))}` : ''),
			data: { ...fits, statics },
		});
		// line width
		const lw = lineWidths();
		const geoFails = lw.geometry.filter((g) => !g.pass);
		list.push({
			id: 'line-width',
			pass: !lw.thin.length && !lw.dashes.length && !geoFails.length,
			detail:
				`${lw.canvases} canvases with strokes, ${lw.geometry.length} outline / needle meshes` +
				(lw.thin.length ? `; strokes under ${LINE_MIN_DEG} degree: ${JSON.stringify(lw.thin.slice(0, 8))}` : '') +
				(lw.dashes.length ? `; dashes under ${DASH_MIN_DEG} degree: ${JSON.stringify(lw.dashes.slice(0, 4))}` : '') +
				(geoFails.length ? `; geometry under ${LINE_MIN_DEG} degree: ${JSON.stringify(geoFails.slice(0, 6))}` : '') +
				(lw.notMeasured.length ? `; canvases drawn before the audit started (not measured): ${lw.notMeasured.join(', ')}` : '') +
				(cardNameOnly.length ? `; card frames matched by name but not by geometry (matcher cross-check): ${JSON.stringify(cardNameOnly.slice(0, 4))}` : '') +
				(lw.cardBorders.length ? `; route V card frames (UI-163 0.1 degree; no state or reading, so not a UI-80 line; reported): ${lw.cardBorders.map((b) => `${b.mesh} ${b.deg}`).join(', ')}` : ''),
			data: lw,
		});
		// strip fit
		const sf = stripFit();
		if (!sf)
			list.push({ id: 'strip-fit', pass: false, detail: 'the standard label strip was not found (stage.strip had no measureRow1 when the run started)' });
		else list.push({
			id: 'strip-fit',
			pass: !sf.fails.length && !sf.noteFails.length && !sf.preview.fails.length && !sf.routeV.fails.length,
			detail:
				`${sf.combos} row-1 combinations (each magnification with its own scale value; every declared time factor and N): widest ${r1(sf.worst.mm)} mm (${sf.worst.layout}; ${JSON.stringify(sf.worst.values)}); limits ${sf.limits.normal} / ${sf.limits.tight} / ${sf.limits.tightest} mm (normal / tight / tightest, the strip's own row1Limits, D-015)` +
				(sf.tight.length ? `; ${sf.tight.length} need the tight layout, e.g. ${JSON.stringify(sf.tight[0])}` : '') +
				(sf.tightest.length ? `; ${sf.tightest.length} need the tightest layout, e.g. ${JSON.stringify(sf.tightest[0])}` : '') +
				`; not in this slice: ${sf.notInSlice.join(', ')}` +
				`; widest of ${sf.notes} notes ${sf.noteWorst.mm} mm (${sf.noteWorst.row}), limit ${ROW2_MM}` +
				(sf.fails.length ? `; OVER: ${JSON.stringify(sf.fails.slice(0, 4))}` : '') +
				(sf.noteFails.length ? `; notes over: ${JSON.stringify(sf.noteFails)}` : '') +
				(sf.preview.combos ? `; Scenes 2-4: ${sf.preview.combos} combinations, widest ${r1(sf.preview.worst.mm)} mm (${JSON.stringify(sf.preview.worst.values)})` + (sf.preview.tight.length ? `, ${sf.preview.tight.length} need the tight layout (e.g. ${JSON.stringify(sf.preview.tight[0])})` : '') + (sf.preview.tightest.length ? `, ${sf.preview.tightest.length} need the tightest layout (${JSON.stringify(sf.preview.tightest)})` : '') + (sf.preview.fails.length ? `, OVER: ${JSON.stringify(sf.preview.fails.slice(0, 4))}` : '') : '') +
				(u02w ? `; route V: ${sf.routeV.combos} row-1 contents shown in the run, widest ${sf.routeV.worst.mm} mm (${sf.routeV.worst.layout || '-'}; ${JSON.stringify(sf.routeV.worst.values || null)})` + (sf.routeV.tight.length ? `, ${sf.routeV.tight.length} need the tight layout` : '') + (sf.routeV.tightest.length ? `, ${sf.routeV.tightest.length} need the tightest layout` : '') + (sf.routeV.fails.length ? `, OVER: ${JSON.stringify(sf.routeV.fails.slice(0, 4))}` : '') : ''),
			data: sf,
		});
		// rest frame: ART_BIBLE B.2 "Cockpit and UI materials are not fogged
		// and not mixed" (the world fade and the calm glass live in the fog
		// code: a fogged cockpit fades away with the world, UI-08, UI-20).
		const mixed = [];
		let restMeshes = 0;
		const cockpitRoot = scene.getObjectByName('Cockpit_Root');
		// Update 01: the room's own text (UI_RoomLegend_*, the gauge digits)
		// is a fogged WORLD object by UI_RULES J.14 (2) / UI-122: it takes the
		// world fade and the calm glass with the room. Anything under the room
		// root is classified as world, and its UI_* meshes are asserted the
		// other way round (fogged, never fog-off).
		// Route V: the supply legend (V-LG) is the same room text, under U02_World.
		const roomRoot = lesson.u01room ? lesson.u01room.root : v ? v.world.root : null;
		const roomUi = { n: 0, unfogged: [] };
		scene.traverse((o) => {
			if (!o.isMesh) return;
			// The veil is the full fade itself; Cockpit_Heart is Scene 0's
			// world (world0.js), which the dial's fades must take away.
			if (o.name === 'Veil_FullFade' || /^Cockpit_Heart/.test(o.name)) return;
			let heart = false;
			for (let x = o; x; x = x.parent) if (/^Cockpit_Heart$/.test(x.name)) heart = true;
			if (heart) return;
			if (roomRoot && isUnder(o, roomRoot) && !(cockpitRoot && isUnder(o, cockpitRoot))) {
				if (/^UI_/.test(o.name)) {
					roomUi.n++;
					const ms = Array.isArray(o.material) ? o.material : [o.material];
					if (!ms.some((m) => m && getFogAmount(m) > 0)) roomUi.unfogged.push(o.name);
				}
				return;
			}
			const rest = /^(Cockpit_|UI_)/.test(o.name) || (cockpitRoot && isUnder(o, cockpitRoot)) || (player && isUnder(o, player));
			if (!rest) return;
			restMeshes++;
			const ms = Array.isArray(o.material) ? o.material : [o.material];
			if (ms.some((m) => m && getFogAmount(m) > 0)) {
				const where = player && isUnder(o, player) ? 'Player' : cockpitRoot && isUnder(o, cockpitRoot) ? 'Cockpit_Root' : 'UI';
				mixed.push(`${o.name || o.type} (${where})`);
			}
		});
		list.push({
			id: 'rest-frame-not-mixed',
			pass: mixed.length === 0 && roomUi.unfogged.length === 0,
			detail:
				(mixed.length
					? `${mixed.length} of ${restMeshes} cockpit / UI / controller meshes have a fog amount above 0, so the world fade and the calm glass mix them away: ${[...new Set(mixed)].slice(0, 25).join(', ')}`
					: `${restMeshes} cockpit / UI / controller meshes, none fogged`) +
				(roomRoot ? `; room text under the room root (world, UI_RULES J.14 (2)): ${roomUi.n} UI_* meshes` + (roomUi.unfogged.length ? `, NOT fogged: ${roomUi.unfogged.join(', ')}` : ', all fogged') : ''),
		});
		// sim audits on the lesson's own population
		try {
			const keep = auditHeadKeepout(world1.pop, { samples: 300 });
			list.push({ id: 'head-keepout', pass: !!keep.pass, detail: JSON.stringify(keep).slice(0, 600), data: keep });
		} catch (err) {
			list.push({ id: 'head-keepout', pass: false, detail: `did not run: ${err.message}` });
		}
		try {
			const K = world1.flow.clock.state.targetK;
			const spd = auditFlowAngularSpeed(world1.pop, { K, seconds: 10, samples: 40 });
			const head = { ...spd };
			delete head.views;
			list.push({ id: 'flow-angular-speed', pass: !!spd.pass, detail: JSON.stringify(head).slice(0, 600), data: spd });
		} catch (err) {
			list.push({ id: 'flow-angular-speed', pass: false, detail: `did not run: ${err.message}` });
		}
		if (pv) previewAssertions(list);
		if (u01) u01.finish(list);
		if (u02w) u02w.finish(list);
		// The hands layer (D-056, UI_RULES J.23): `hands-layer` with
		// hands=1, else `no-grab` (UI-70).
		try {
			list.push(...handsAuditRows());
		} catch (err) {
			list.push({ id: 'hands-layer', pass: false, detail: `did not run: ${err.message}` });
		}
		return list;
	}

	function previewAssertions(list) {
		const ps = pstrip;
		const total = ps.samples[2] + ps.samples[3] + ps.samples[4];
		list.push({
			id: 'label-strip-S2-S5',
			pass: total > 0 && !ps.notVisible.length && !ps.mismatch.length && !ps.timeMismatch.length && !ps.visibleInS5.length,
			detail:
				`samples S2 ${ps.samples[2]}, S3 ${ps.samples[3]}, S4 ${ps.samples[4]}, S5 ${ps.samples[5]}` +
				(ps.notVisible.length ? `; strip not visible: ${JSON.stringify(ps.notVisible.slice(0, 4))}` : '') +
				(ps.mismatch.length ? `; magnification / scale / thinning differ: ${JSON.stringify(ps.mismatch.slice(0, 4))}` : '') +
				(ps.timeMismatch.length ? `; time value differs from the sim's clock (step, sim key, shown, want, samples): ${ps.timeMismatch.map((r) => `${r.step} ${r.simKey} "${r.shown[2]}" want "${r.want[2]}" x${r.n}`).join('; ')}` : '') +
				(ps.visibleInS5.length ? `; strip visible in Scene 5: ${JSON.stringify(ps.visibleInS5.slice(0, 2))}` : '') +
				`; sim keys seen: ${JSON.stringify(ps.keys)}; calls ${ps.calls}, not sampled: ${JSON.stringify(ps.skipped)}`,
			data: ps,
		});
		// The tab shows only when offered (hint 2) or in tap mode, which the
		// driver never reaches: its placed rectangle is also checked hidden.
		if (stage.tapTab) {
			const t = stage.tapTab;
			t.mesh.updateWorldMatrix(true, false);
			const r = angularRect(t.mesh, t.rect);
			const side = stage.controlSide === -1 ? -1 : 1;
			tab.placed = { yaw: r.yaw.map(r1), elev: r.elev.map(r1), inST: rectInZone(r, ZONES.ST, side), side };
			if (!tab.placed.inST) tab.out.push({ step: 'placed', yaw: tab.placed.yaw, elev: tab.placed.elev });
			if (r.yaw[1] - r.yaw[0] < 3 - 1e-3 || r.elev[1] - r.elev[0] < 3 - 1e-3) tab.small.push({ step: 'placed', w: r1(r.yaw[1] - r.yaw[0]), h: r1(r.elev[1] - r.elev[0]) });
		}
		list.push({
			id: 'tap-tab',
			pass: !!tab.placed && !tab.out.length && !tab.small.length,
			detail: `placed ${JSON.stringify(tab.placed || null)}; ${tab.frames} samples while the tap tab was shown (steps ${[...tab.steps].join(', ') || 'none'}; it shows only when offered by hint 2 or in tap mode)` + (tab.out.length ? `; outside zone ST: ${JSON.stringify(tab.out.slice(0, 4))}` : '') + (tab.small.length ? `; under 3 x 3 degrees: ${JSON.stringify(tab.small.slice(0, 4))}` : ''),
		});
		const targets = [...slope.targets.values()];
		// Scan points are expected only if the played S3-03 was completed by
		// the student (not on s3=diagram / s3=skip, nor after a skip of
		// S3-03 or the calm panel's divert out of it).
		slope.played = engine.records.some((r) => r.id === 'S3-03' && r.status === 'done');
		let ss = null;
		try {
			ss = slopeStageCheck({ targets, parts: slopeParts() });
		} catch (err) {
			ss = { pass: false, failed: [{ why: `did not run: ${err.message}` }], rows: [] };
		}
		list.push({
			id: 'slope-stage',
			pass: (targets.length > 0 || !slope.played) && !!ss.pass,
			detail: `${targets.length} scan points offered in Scene 3${slope.played ? '' : ' (the played S3-03 did not complete on this route: scan points not applicable)'}, ${ss.rows.length - targets.length} tear parts` + (ss.failed.length ? `; FAILED: ${JSON.stringify(ss.failed.slice(0, 8))}` : '; all inside the slope stage and >= 3 m') + `; rows: ${JSON.stringify(ss.rows.map((r) => [r.id, r.yaw, r.elev, r.distanceM]))}`,
			data: ss,
		});
		list.push({
			id: 'capture-on-patch',
			pass: capture.samples > 0 && !capture.fails.length && !!(capture.last && capture.last.pass),
			detail: `${capture.samples} samples while Scene 3 was shown` + (capture.fails.length ? `; FAILED: ${JSON.stringify(capture.fails.slice(0, 4))}` : '; every anchor in the opening and the site, every stopped platelet at its anchor') + (capture.last ? `; source ${capture.last.source}` : ''),
			data: capture.last,
		});
		for (const [sceneNo, sim] of [
			[2, pv.world2.s2],
			[3, pv.world3.s3],
		]) {
			try {
				const r = auditLesion({ scene: sceneNo, sim });
				const parts = Object.entries(r)
					.filter(([, v]) => v && typeof v === 'object' && v.pass !== undefined)
					.map(([k, v]) => `${k} ${v.pass ? 'PASS' : 'FAIL'}`);
				list.push({ id: `lesion-S${sceneNo}`, pass: !!r.pass, detail: `${parts.join(', ')}; flow-angular-speed ${JSON.stringify(r.flowAngularSpeed ? { pass: r.flowAngularSpeed.pass, worst: r.flowAngularSpeed.worst || r.flowAngularSpeed.summary } : null).slice(0, 300)}; head-keepout ${JSON.stringify(r.headKeepout ? { pass: r.headKeepout.pass, nearest: r.headKeepout.nearestM || r.headKeepout.nearest } : null).slice(0, 200)}`, data: r });
			} catch (err) {
				list.push({ id: `lesion-S${sceneNo}`, pass: false, detail: `did not run: ${err.message}` });
			}
		}
	}

	/**
	 * Route V (`preview=1&u02=1`; T-008 step 6, D-043, D-045). Watches the
	 * run and adds five assertions:
	 *   u02-text-fits  every redraw of the side card and the side strip
	 *       (UI-160, V-RC, V-RS): no `overflow` (a page or a button that does
	 *       not fit even at the compact size), the card inside V-RC (top <=
	 *       +12, bottom >= -18.25), the strip's note <= 3 rows and its bottom
	 *       >= -16.5; lines of 3 rows or more and compact pages are LISTED
	 *       for bio / lesson (UI-160), not failed
	 *   u02-body-clear  at every page / level of L0-L3 with the body shown,
	 *       not in a fade, running (UI-159, UI-168): 25 sight lines per
	 *       visible mesh of `UI_Far` (the drawn part only: a line that does
	 *       not hit the mesh itself is not counted), from E and E - 0.10;
	 *       (a) none of them meets, BEHIND the UI, the body (L0: every mesh
	 *       under Body_Root), the in-body heart `Body_Heart` and every offered
	 *       level target (L1, L2), the cutaway world (L3); (b) no world mesh
	 *       lies IN FRONT of a UI mesh (the UI never stands behind or inside
	 *       the body or the cutaway). The calm panel and the menu are left
	 *       out (UI-159 keeps them at the full-panel place, view paused).
	 *       Blind spots: InstancedMesh (cells, streaks) is not ray-tested;
	 *       the 5 x 5 grid is coarse on the big side card (about 5 degrees
	 *       apart), so an overlap between two grid lines can be missed
	 *   u02-far-scale  sampled every 15 frames outside fades (UI-168, J.19):
	 *       `UI_Far` scale 1.36 (FAR_UI) at L0-L3, 1 at L4; scaled about E
	 *       (E maps to itself); at every page each visible UI mesh's angular
	 *       rectangle from E equals the one it has at scale 1 (within 0.02
	 *       degree: text sizes, bands and plates keep their degrees); no
	 *       visible UI_* mesh outside the layer at L0-L3 (the supply legend
	 *       UI_RoomLegend* is placed at D 1.70 itself, V-LG); distances reported
	 *   u02-strip      every 20 frames, running, no fade: the strip in use is
	 *       visible whenever the lesson has strip content, and its row 1 is
	 *       the content's four values (two samples in a row must differ);
	 *       every row-1 content seen is also measured on the standard strip
	 *       (strip-fit route V rows: the L4 ride shows the standard strip)
	 *   u02-zoom-anchor  every level change of the run (src/core/levels.js
	 *       log): the direction of the zoomed object kept within its limit
	 *       (UI-153: 4 degrees, 10 for L2 <-> L3), as levels.js judges it
	 *   u02-wall-closeup  (D-052) the wall close-up L3W: (a) entered from
	 *       the section in W4-01 at the plan's start age (15) and left back
	 *       to the section at the plan's end age (main / short 25, demo
	 *       18.75), both by a level fade; (b) particles crossed the lining
	 *       inside it (frames with a particle in its crossing phase, and
	 *       crossings completed by the sim's schedule) and one crossing lasts
	 *       >= 1.5 s on screen (crossYears / the hold's years per second);
	 *       (c) every quiet strip sample at L3W is the computed row 1
	 *       [«{M}×» from WALL_MAGNIFICATION, no scale value, «Секундэд {MO}
	 *       сар» from the hold's own rate while it runs or «Зогссон», «—»]
	 *       and the notes seen there include NOTE.note.5 with the close-up's
	 *       K and V.note.21, never V.note.20; (d) the slab's box from E: its
	 *       lower edge >= 1.0 above the L3 card band's top (SECTION_UI.top),
	 *       nothing nearer than 0.75 m; (e) back at the section the age is the
	 *       plan's end and the section's particles are drawn
	 * THE ROUTE AS PLANNED (2026-12-12, T-011): no row holds a fixed V4 step
	 * list. `visitPlan()` is the plan's own step list (src/lesson/plan-u02.js
	 * `planMoments`) for the lesson's route, Scene 3 preset, quiz and hands
	 * flag (u02.report()). A beat the plan does not contain is "not on this
	 * route": reported in the row's text, never failed (route `hands` has no
	 * W4, so no wall close-up; with hands=1 HT-01 stands for W9-01 / W10-01).
	 * A beat the plan contains must be reached and completed, as before; a
	 * V4 step that is played although its hand beat is planned (the beat's
	 * surface said no) is judged as played. With hands=0 on routes main /
	 * short / demo / demo5 every expectation is the one it was.
	 *   u02-hands-lesson  only with `hands=1` (V5, SCENES part Y): (a) every
	 *       hand beat of the plan (H0-01, H1-01, H8-01, HT-01) reached and
	 *       completed (done with an act, or left by the pause handle's Skip),
	 *       none given way to its V4 step, the steps first reached in plan
	 *       order; (b) no REWARD_CUES id in the cue log from the frame before
	 *       H1-01's artery is seen shut to the frame of its release, nor
	 *       inside H8-01 up to the last frame in which the flow was not back
	 *       (the flow's own return sound is the world's and is not a reward
	 *       cue; reward cues elsewhere inside a hand beat are reported);
	 *       (c) every RESC.tmpl.1 on screen carries 50, 20, 15 or 10, one per
	 *       finished run and equal to the log's `saved` (a call at once 50,
	 *       the replay's 120 minutes 15); (d) every lab result and every
	 *       logged run has counts from 11, 9, 7, 5, the fixed ones of D-059
	 *       for its number of habits, the healthier group never higher, and
	 *       TWIN.tmpl.1 shows exactly those; (e) the required lines:
	 *       HAND.fbr.4 after every release (beat done), RESC.fbr.2 and
	 *       RESC.fbr.3 after every return of the flow and RESC.fbr.7 directly
	 *       after a replay's result (beat done), TWIN.pan.2 before the pull
	 *       (beat done), TWIN.tmpl.1 the first result line at every result.
	 *       How the driver left each beat is read from the run itself and
	 *       said in the row: `done` by a hand (the stand-in), `done` with the
	 *       hands' work done by the surface's own skip() (driver `hs=world`:
	 *       the result says `skipped`), or `skipped` by the pause handle
	 *       (then only: the copy away / the section reopened and the tray
	 *       away / the lab away, the log's `skipped` mark, and the lines of
	 *       a result the lab finished itself).
	 *   u02-w7-pages  every new page of W7-01 with the tool lever shown (bio
	 *       2026-12-11): (a) a stent-hold page has no value line and no bold
	 *       (D-1); (b) when the loop starts at the balloon (wire pre-placed:
	 *       short, demo, pace keeper) the first page is the entry page (value
	 *       line, bold «уян гуурс») and the next one bold «баллон» without the
	 *       value line (D-2); on main from the wire the first page is the entry
	 */
	function createU02Watch() {
		const w = v.world;
		/**
		 * The route AS PLANNED for this visit: the plan's own steps in lesson
		 * order for the lesson's route, Scene 3 preset, quiz and hands flag.
		 * `why(id)`: null when the plan contains the step, else the reason it
		 * is not on this route.
		 */
		let planMemo = null;
		function visitPlan() {
			if (planMemo) return planMemo;
			const rep = v.report();
			const hands = !!(rep.hands && rep.hands.flag);
			const steps = [];
			for (const m of planMoments(rep.route, rep.s3, rep.quiz, hands)) for (const s of m.steps) steps.push(s);
			const byId = new Map(steps.map((s) => [s.id, s]));
			const why = (id) => {
				const s = byId.get(id);
				if (!s) return 'not a step of the plan';
				if (!s.on.includes(rep.route)) return `not on route ${rep.route}`;
				if (s.quiz && rep.quiz !== 'vr') return `quiz=${rep.quiz}`;
				if (!s.offered()) return `s3=${rep.s3}`;
				if (!inForm(s, hands)) return s.hands === true ? 'hands=0' : `${s.beat} stands for it`;
				return null;
			};
			const has = (id) => why(id) === null;
			planMemo = {
				route: rep.route,
				hands,
				ids: steps.map((s) => s.id),
				why,
				has,
				/** The plan's steps of this visit at a level. */
				at: (level) => steps.filter((s) => s.level === level && has(s.id)).map((s) => s.id),
				/** "W9-01 (HT-01 stands for it), ..." for a row's text. */
				off: (ids) => ids.filter((id) => !has(id)).map((id) => `${id} (${why(id)})`),
			};
			return planMemo;
		}
		const far = stage.uiRoot && stage.uiRoot.name === 'UI_Far' ? stage.uiRoot : scene.getObjectByName('UI_Far');
		const ROOM_LEVELS = ['L0', 'L1', 'L2', 'L3', 'L3W'];
		const EYES = [
			['E', new THREE.Vector3(0, E.y, 0)],
			['E-0.10', new THREE.Vector3(0, E.y - 0.1, 0)],
		];
		const text = { redraws: { card: 0, strip: 0 }, lines: 0, overflow: [], cardOut: [], stripOver: [], stripLow: [], long: new Map(), compact: new Set() };
		const clear = { checks: { L0: 0, L1: 0, L2: 0, L3: 0, L3W: 0 }, ms: 0, maxMs: 0, rays: 0, summary: {}, uiMeshes: new Set(), targets: {}, covers: [], behind: [], skipped: {} };
		const fs = { samples: 0, byPlace: {}, wrongScale: [], pivot: [], angle: [], angleChecks: 0, outside: [], dist: {} };
		const strp = { samples: 0, notVisible: [], mismatch: [], contents: new Map(), skipped: {} };
		// UI-153 zoom anchor: every level change the run made (levels.js log,
		// read at each new place and at the end; keyed by its time).
		const zoom = new Map();
		let zoomPlace = null;
		function readZoom() {
			const st = w.levels && w.levels.status ? w.levels.status() : null;
			for (const e of (st && st.log) || []) if (!zoom.has(e.t)) zoom.set(e.t, e);
		}
		let stripPending = null;
		// bio 2026-12-11 D-1 / D-2: the W7 tool pages in the order shown.
		const W7_TOOLS = ['wire', 'balloon', 'stent'];
		const w7 = { pages: [], last: null };
		function sampleW7(ctx) {
			if (ctx.step !== 'W7-01') return;
			const sh = stage.shown;
			const lv = w.cut && w.cut.lever;
			if (!sh || sh.kind !== 'full' || !sh.content || !lv || !W7_TOOLS.includes(lv.symbol) || !isEffectivelyVisible(lv.mesh)) return;
			if (sh.content === w7.last) return;
			w7.last = sh.content;
			const c = sh.content;
			if (w7.pages.length < 12) w7.pages.push({ frame, tool: lv.symbol, value: c.value || null, term: c.term || null, lines: (c.body || []).length });
		}
		const rc = new THREE.Raycaster();
		const p = new THREE.Vector3();
		const q = new THREE.Vector3();
		const d = new THREE.Vector3();
		const m4 = new THREE.Matrix4();
		const inv = new THREE.Matrix4();
		const shownNow = (o) => isEffectivelyVisible(o);
		const note = (map, k) => (map[k] = (map[k] || 0) + 1);
		const quiet = (ctx) => ctx.mode === 'running' && !isWorldFadeRunning() && veilAmount() === 0;
		function excluded(o) {
			return (stage.calmPanel && isUnder(o, stage.calmPanel.mesh)) || (stage.menuPanel && isUnder(o, stage.menuPanel.mesh)) || /^(Pointer_|Veil_)/.test(o.name);
		}
		function uiMeshes() {
			const out = [];
			if (!far) return out;
			far.traverse((o) => {
				if (o.isMesh && o.geometry && o.geometry.attributes.position && shownNow(o) && !excluded(o)) out.push(o);
			});
			return out;
		}
		function meshesUnder(root, into) {
			if (!root || !shownNow(root)) return into;
			root.traverse((o) => {
				if (o.isMesh && !o.isInstancedMesh && o.geometry && shownNow(o)) into.push(o);
			});
			return into;
		}
		/** What UI-159 keeps clear at this level. */
		function clearTargets(place) {
			const list = [];
			if (place === 'L0') meshesUnder(w.room.bodyRoot, list);
			else if (place === 'L1' || place === 'L2') meshesUnder(w.body.heart && w.body.heart.group, list);
			else if (place === 'L3') meshesUnder(scene.getObjectByName('U02_CutawayWorld'), list);
			else if (place === 'L3W') meshesUnder(scene.getObjectByName('U02_WallCloseUpWorld'), list);
			if (place !== 'L3' && place !== 'L3W')
				for (const t of interactions.targets) {
					const m = t.mesh;
					if (!m || !m.isMesh || !shownNow(m) || (far && isUnder(m, far)) || (player && isUnder(m, player))) continue;
					if (!list.includes(m)) list.push(m);
				}
			return list;
		}
		/** Every visible world mesh (not the UI layer, the cockpit or the rig). */
		function worldMeshes() {
			const cockpitRoot = scene.getObjectByName('Cockpit_Root');
			const out = [];
			scene.traverse((o) => {
				if (!o.isMesh || o.isInstancedMesh || !o.geometry || !shownNow(o)) return;
				if ((cockpitRoot && isUnder(o, cockpitRoot)) || (player && isUnder(o, player)) || /^(Pointer_|Veil_)/.test(o.name)) return;
				const m = o.material;
				if (m && !Array.isArray(m) && (m.visible === false || (m.transparent && m.opacity === 0))) return;
				out.push(o);
			});
			return out;
		}
		function bodyClear(ctx) {
			const place = w.place;
			if (!ROOM_LEVELS.includes(place)) return;
			if (!w.bodyShown) return note(clear.skipped, `${place} body not shown`);
			clear.checks[place]++;
			const t0 = performance.now();
			bodyClearRays(ctx, place);
			const ms = performance.now() - t0;
			clear.ms += ms;
			clear.maxMs = Math.max(clear.maxMs, ms);
		}
		function bodyClearRays(ctx, place) {
			const ui = uiMeshes();
			const targets = clearTargets(place);
			const world = worldMeshes();
			clear.targets[place] = Math.max(clear.targets[place] || 0, targets.length);
			for (const m of ui) {
				clear.uiMeshes.add(m.name || m.type);
				const g = m.geometry;
				if (!g.boundingBox) g.computeBoundingBox();
				const b = g.boundingBox;
				for (let i = 0; i < 5; i++)
					for (let j = 0; j < 5; j++) {
						q.set(b.min.x + (b.max.x - b.min.x) * (0.02 + 0.24 * i), b.min.y + (b.max.y - b.min.y) * (0.02 + 0.24 * j), (b.min.z + b.max.z) / 2);
						m.localToWorld(q);
						for (const [who, eye] of EYES) {
							d.copy(q).sub(eye);
							const dUi = d.length();
							rc.set(eye, d.normalize());
							rc.far = dUi + 0.05;
							if (!rc.intersectObject(m, false).length) continue; // a transparent part
							clear.rays++;
							rc.far = 60;
							const hit = rc.intersectObjects(targets, false)[0];
							if (hit && hit.distance > dUi) {
								const k = `${place} ${m.name} over ${hit.object.name || hit.object.type}`;
								const yaw = Math.atan2(rc.ray.direction.x, -rc.ray.direction.z) / DEG;
								const el = Math.asin(rc.ray.direction.y) / DEG;
								const sm = (clear.summary[k] = clear.summary[k] || { lines: 0, yaw: [Infinity, -Infinity], elev: [Infinity, -Infinity], steps: [] });
								sm.lines++;
								sm.yaw = [r1(Math.min(sm.yaw[0], yaw)), r1(Math.max(sm.yaw[1], yaw))];
								sm.elev = [r1(Math.min(sm.elev[0], el)), r1(Math.max(sm.elev[1], el))];
								if (!sm.steps.includes(ctx.step)) sm.steps.push(ctx.step);
							}
							if (hit && hit.distance > dUi && clear.covers.length < 40) clear.covers.push({ step: ctx.step, level: place, ui: m.name, target: hit.object.name || hit.object.type, from: who, yaw: r1(Math.atan2(rc.ray.direction.x, -rc.ray.direction.z) / DEG), elev: r1(Math.asin(rc.ray.direction.y) / DEG), uiM: r3(dUi), targetM: r3(hit.distance) });
							rc.far = dUi - 0.005;
							const front = rc.intersectObjects(world, false)[0];
							if (front && clear.behind.length < 40) clear.behind.push({ step: ctx.step, level: place, ui: m.name, by: front.object.name || front.object.type, from: who, yaw: r1(Math.atan2(rc.ray.direction.x, -rc.ray.direction.z) / DEG), elev: r1(Math.asin(rc.ray.direction.y) / DEG), uiM: r3(dUi), atM: r3(front.distance) });
						}
					}
			}
		}
		/** Yaw / elevation rectangle of a mesh's box through matrix `mw`, from E. */
		function rectThrough(mesh, mw) {
			const g = mesh.geometry;
			if (!g.boundingBox) g.computeBoundingBox();
			const b = g.boundingBox;
			const r = [Infinity, -Infinity, Infinity, -Infinity];
			for (const fx of [0, 1])
				for (const fy of [0, 1]) {
					p.set(fx ? b.max.x : b.min.x, fy ? b.max.y : b.min.y, (b.min.z + b.max.z) / 2).applyMatrix4(mw);
					const yaw = Math.atan2(p.x, -p.z) / DEG;
					const el = Math.atan2(p.y - E.y, Math.hypot(p.x, p.z)) / DEG;
					r[0] = Math.min(r[0], yaw);
					r[1] = Math.max(r[1], yaw);
					r[2] = Math.min(r[2], el);
					r[3] = Math.max(r[3], el);
				}
			return r;
		}
		function farAngles(ctx) {
			if (!far) return;
			far.updateWorldMatrix(true, true);
			inv.copy(far.matrixWorld).invert();
			const place = w.place;
			for (const m of uiMeshes()) {
				fs.angleChecks++;
				const now = rectThrough(m, m.matrixWorld);
				// The same mesh with UI_Far at scale 1: parent frame x (far's
				// inverse x the mesh's world matrix).
				m4.multiplyMatrices(far.parent.matrixWorld, inv).multiply(m.matrixWorld);
				const one = rectThrough(m, m4);
				const diff = Math.max(...now.map((x, k) => Math.abs(x - one[k])));
				if (diff > 0.02 && fs.angle.length < 20) fs.angle.push({ step: ctx.step, level: place, mesh: m.name, diffDeg: r3(diff) });
				m.getWorldPosition(p);
				const dist = p.distanceTo(E);
				const key = `${place === 'L4' ? 'L4' : 'L0-L3W'} ${m.name || m.type}`;
				const rec = (fs.dist[key] = fs.dist[key] || [Infinity, 0]);
				rec[0] = Math.min(rec[0], r3(dist));
				rec[1] = Math.max(rec[1], r3(dist));
			}
			if (ROOM_LEVELS.includes(place))
				scene.traverse((o) => {
					if (!o.isMesh || !/^UI_/.test(o.name) || !shownNow(o) || isUnder(o, far) || (player && isUnder(o, player)) || /^UI_RoomLegend/.test(o.name)) return;
					let legend = false;
					for (let x = o; x; x = x.parent) if (/^UI_RoomLegend/.test(x.name)) legend = true;
					if (!legend && fs.outside.length < 20 && !fs.outside.some((r) => r.mesh === o.name)) fs.outside.push({ step: ctx.step, level: place, mesh: o.name });
				});
		}
		function sampleFar(ctx) {
			if (!far || frame % 15 || isWorldFadeRunning() || veilAmount() > 0) return;
			fs.samples++;
			const place = w.place;
			note(fs.byPlace, place);
			const want = place === 'L4' ? 1 : FAR_UI.scale;
			const s = far.scale;
			if ((Math.abs(s.x - want) > 1e-6 || Math.abs(s.y - want) > 1e-6 || Math.abs(s.z - want) > 1e-6) && fs.wrongScale.length < 20) fs.wrongScale.push({ step: ctx.step, level: place, scale: r3(s.x), want: r3(want) });
			far.updateWorldMatrix(true, false);
			const a = far.worldToLocal(p.copy(E));
			const b = far.parent.worldToLocal(q.copy(E));
			if (a.distanceTo(b) > 1e-4 && fs.pivot.length < 20) fs.pivot.push({ step: ctx.step, level: place, offM: r3(a.distanceTo(b)) });
		}
		function sampleStrip(ctx) {
			if (frame % STRIP_EVERY) return;
			if (!quiet(ctx)) {
				stripPending = null;
				return note(strp.skipped, ctx.mode !== 'running' ? `mode ${ctx.mode}` : 'fade');
			}
			const c = stage.stripContent;
			if (!c || !c.values) return note(strp.skipped, 'no content');
			strp.samples++;
			const key = c.values.join(' | ');
			if (!strp.contents.has(key)) strp.contents.set(key, { values: c.values.slice(), level: w.place, step: ctx.step });
			const st = stage.strip;
			if (!shownNow(st.mesh)) {
				if (strp.notVisible.length < LIST_MAX) strp.notVisible.push({ frame, step: ctx.step, level: w.place });
				return;
			}
			const row1 = (st.report().fit || []).find((f) => f.id === 'row1');
			const shownText = row1 ? row1.text : '';
			if (shownText !== key) {
				const rec = { frame, step: ctx.step, level: w.place, strip: st === stage.sideStrip ? 'side' : 'standard', shown: shownText, want: key };
				if (stripPending && strp.mismatch.length < LIST_MAX) strp.mismatch.push(rec);
				stripPending = rec;
			} else stripPending = null;
		}
		// D-052: the wall close-up (L3W) as the run meets it.
		const wall = { enters: [], exits: [], frames: 0, steps: new Set(), crossingFrames: 0, strip: new Map(), stripBad: [], notes: new Set(), box: null, back: null, wasPlace: null, lastStatus: null, handFrames: 0, handSteps: new Set() };
		const wallApi = w.cut && w.cut.closeUp ? w.cut.closeUp : null;
		const wallPlan = wallApi ? wallApi.plan : null;
		const STILL = STRINGS['STRIP.fld.time.1'];
		function wallExpected(values, wl = null) {
			const mo = Math.round(WALL_LDL.holdYearsPerSecond * 12);
			// V4 W4-03: the white cell's clock while it is drawn (sim labelKey)
			const own = wl === 'realSpeed' ? STRINGS['STRIP.fld.time.2'] : wl === 'shortened' ? STRINGS['STRIP.fld.time.7'] : STILL;
			const times = [own, lapseValue({ MO: mo, Y: null })];
			return values.length === 4 && values[0] === magValue(WALL_MAGNIFICATION) && values[1] === '' && times.includes(values[2]) && values[3] === thinValue(0);
		}
		function wallBox() {
			const root = scene.getObjectByName('U02_WallCloseUpWorld');
			const slab = scene.getObjectByName('WallCU_Slab');
			if (!root || !slab) return null;
			slab.updateWorldMatrix(true, false);
			const g = slab.geometry;
			if (!g.boundingBox) g.computeBoundingBox();
			const b = g.boundingBox;
			const r = { yaw: [Infinity, -Infinity], elev: [Infinity, -Infinity], nearM: Infinity };
			for (const fx of [0, 1])
				for (const fy of [0, 1])
					for (const fz of [0, 1]) {
						p.set(fx ? b.max.x : b.min.x, fy ? b.max.y : b.min.y, fz ? b.max.z : b.min.z).applyMatrix4(slab.matrixWorld);
						const yaw = Math.atan2(p.x, -p.z) / DEG;
						const el = Math.atan2(p.y - E.y, Math.hypot(p.x, p.z)) / DEG;
						r.yaw = [Math.min(r.yaw[0], yaw), Math.max(r.yaw[1], yaw)];
						r.elev = [Math.min(r.elev[0], el), Math.max(r.elev[1], el)];
					}
			// nearest point: a coarse grid over the box (the slab is a box-like piece)
			for (let i = 0; i <= 8; i++)
				for (let j = 0; j <= 4; j++)
					for (let k = 0; k <= 4; k++) {
						p.set(b.min.x + ((b.max.x - b.min.x) * i) / 8, b.min.y + ((b.max.y - b.min.y) * j) / 4, b.min.z + ((b.max.z - b.min.z) * k) / 4).applyMatrix4(slab.matrixWorld);
						r.nearM = Math.min(r.nearM, p.distanceTo(E));
					}
			return { yaw: r.yaw.map(r1), elev: r.elev.map(r1), nearM: r3(r.nearM) };
		}
		function sampleWall(ctx) {
			if (!wallApi) return;
			const place = w.place;
			if (place !== wall.wasPlace) {
				const st = wallApi.status();
				if (place === 'L3W') wall.enters.push({ step: ctx.step, frame, from: wall.wasPlace, age: st.age });
				if (wall.wasPlace === 'L3W') {
					const last = wall.lastStatus;
					wall.exits.push({ step: ctx.step, frame, to: place, age: last ? last.age : null, crossed: last ? last.crossed : null });
					if (place === 'L3') wall.back = { pending: true, step: ctx.step };
				}
				wall.wasPlace = place;
			}
			if (place === 'L3W' && /^H\d/.test(String(ctx.step))) {
				// A hand beat (H5-01) at the close-up is judged by the hands rows
				// (u02-hands-white), not by the V4 close-up's strip / notes / crossing.
				wall.handFrames++;
				wall.handSteps.add(ctx.step);
				wall.lastStatus = wallApi.status();
				// H4-01 stands for W4-02: its strip notes (V.note.21 ...) are the hold's.
				if (ctx.step === 'H4-01' && quiet(ctx)) {
					const c4 = stage.stripContent;
					if (c4 && c4.note) wall.notes.add(c4.note);
				}
			} else if (place === 'L3W') {
				wall.frames++;
				wall.steps.add(ctx.step);
				const st = wallApi.status();
				wall.lastStatus = st;
				if (st.ldl.crossing > 0) wall.crossingFrames++;
				if (quiet(ctx)) {
					if (!wall.box) wall.box = wallBox();
					const c = stage.stripContent;
					if (c && c.values) {
						const key = c.values.join(' | ');
						const wl = st.white && st.white.state !== 'IDLE' ? st.white.label : null;
						if (!wall.strip.has(key)) wall.strip.set(key, wallExpected(c.values, wl));
						if (!wallExpected(c.values, wl) && wall.stripBad.length < LIST_MAX) wall.stripBad.push({ frame, step: ctx.step, values: c.values, white: wl });
						if (c.note) wall.notes.add(c.note);
					}
				}
			} else if (place === 'L3' && wall.back && wall.back.pending && quiet(ctx)) {
				const rep = w.report();
				wall.back = { step: ctx.step, age: rep.story && rep.story.age !== undefined ? rep.story.age : null, storyAge: w.cut.story.age.value, sectionLdlDrawn: rep.ldl ? rep.ldl.drawn : null, strip: stage.stripContent ? stage.stripContent.values : null };
			}
		}
		function finishWall(list) {
			if (!wallApi) return;
			const probs = [];
			const plan = wallPlan;
			const en = wall.enters;
			const ex = wall.exits;
			// The close-up is W4's (the plan's steps at L3W): a route whose plan
			// has none never enters it.
			const P = visitPlan();
			const atWall = P.at('L3W');
			// A plan whose only step at L3W is a hand beat (route hands): the close-up
			// is the beat's tray stage, judged by u02-hands-white.
			const v4Wall = atWall.filter((id) => /^W/.test(id));
			if (atWall.length && !v4Wall.length) {
				const bad = en.filter((e) => !/^H\d/.test(String(e.step)));
				list.push({
					id: 'u02-wall-closeup',
					pass: !bad.length && (!atWall.length || en.length > 0),
					detail: `not on this route as the V4 close-up: the plan for route ${P.route} has only ${atWall.join(', ')} at L3W (W4-01: ${P.why('W4-01')}); stood in by the hand beat, judged by u02-hands-white; entered ${en.map((e) => `${e.step} from ${e.from} at ${e.age}`).join(', ') || 'never'}; ${wall.handFrames} frames at L3W (${[...wall.handSteps].join(' ')})${bad.length ? `; PROBLEMS: entered outside a hand beat ${JSON.stringify(bad)}` : ''}${en.length ? '' : '; PROBLEMS: the hand beat never entered the close-up'}`,
					data: { planned: 'hands', enters: en, exits: ex },
				});
				return;
			}
			if (!atWall.length && !en.length) {
				list.push({
					id: 'u02-wall-closeup',
					pass: true,
					detail: `not on this route: the plan for route ${P.route}${P.hands ? ' with hands=1' : ''} has no step at L3W (W4-01: ${P.why('W4-01')}); the close-up was never entered, as planned (${wall.frames} frames at L3W)`,
					data: { planned: false, enters: en, exits: ex },
				});
				return;
			}
			if (!atWall.length) probs.push(`the close-up was entered though the plan for route ${P.route} has no step at L3W`);
			if (!en.length) probs.push('the close-up was never entered');
			for (const e of en) {
				if (e.step !== 'W4-01') probs.push(`entered in ${e.step} (want W4-01)`);
				if (e.from !== 'L3') probs.push(`entered from ${e.from} (want L3)`);
				if (e.age === null || Math.abs(e.age - plan.from) > 1e-6) probs.push(`entered at age ${e.age} (want ${plan.from})`);
			}
			// The LAST fade back to the section: a «Дахин» of W4 (UI-51) leaves
			// the close-up at 15 and the moment starts again (QA 2026-12-11).
			const backExit = [...ex].reverse().find((x) => x.to === 'L3');
			if (en.length && !backExit) probs.push(`never faded back to the section (exits ${JSON.stringify(ex)})`);
			if (backExit && (backExit.age === null || Math.abs(backExit.age - plan.to) > 1e-6)) probs.push(`left at age ${backExit.age} (want ${plan.to})`);
			// T-013: with hands=1 H4-01 stands for W4-02 (the 15 -> 25 hold with its
			// crossings): the hold and its crossings are H4's (judged by u02-hands-release).
			const h4Stands = P.has('H4-01') && !P.has('W4-02');
			if (en.length && !h4Stands && !(wall.crossingFrames > 0)) probs.push('no frame with a particle crossing the lining');
			if (backExit && !h4Stands && !(backExit.crossed > 0)) probs.push('no crossing completed inside the close-up');
			const crossS = WALL_LDL.crossYears / WALL_LDL.holdYearsPerSecond;
			if (crossS < 1.5) probs.push(`one crossing ${r3(crossS)} s on screen (want >= 1.5)`);
			for (let i = 0; i < plan.seconds.length; i++) if (plan.seconds[i] > WALL_CU.maxStretchS + 1e-6) probs.push(`stretch ${i} ${plan.seconds[i]} s held (UI-67 <= ${WALL_CU.maxStretchS})`);
			if (wall.stripBad.length) probs.push(`strip row 1 not the computed close-up values: ${JSON.stringify(wall.stripBad.slice(0, 3))}`);
			if (en.length && !wall.strip.size) probs.push('no quiet strip sample at L3W');
			const K = w.report().wall.ldl.Klabel;
			const note5 = fill('NOTE.note.5', { K: groupDigits(K, { plain4: true }) })[0];
			if (en.length && !wall.notes.has(note5)) probs.push(`NOTE.note.5 with K ${K} not seen at L3W`);
			if (en.length && !wall.notes.has(STRINGS['V.note.21'])) probs.push('V.note.21 not seen at L3W');
			if (wall.notes.has(STRINGS['V.note.20'])) probs.push('V.note.20 seen at L3W (no red cell there)');
			if (wall.box) {
				if (wall.box.elev[0] < SECTION_UI.top + 1.0 - 0.05) probs.push(`slab lower edge ${wall.box.elev[0]} (want >= ${SECTION_UI.top + 1.0})`);
				if (wall.box.nearM < 0.75) probs.push(`slab ${wall.box.nearM} m from E (UI-11: >= 0.75)`);
			} else if (en.length) probs.push('slab box not measured');
			if (wall.back && wall.back.pending) probs.push('no quiet frame at the section after the close-up');
			else if (wall.back) {
				if (Math.abs(wall.back.storyAge - plan.to) > 1e-6 && wall.back.step === 'W4-01') probs.push(`section age ${wall.back.storyAge} after the close-up (want ${plan.to})`);
			}
			list.push({
				id: 'u02-wall-closeup',
				pass: !probs.length,
				detail:
					`M ${WALL_MAGNIFICATION}; plan ${plan.from} -> ${plan.to} in ${plan.stops.length} stretch(es) of ${plan.seconds.map(r3).join(' / ')} s held (${plan.yearsPerSecond} y/s, «Секундэд ${plan.MO.join('/')} сар», one crossing ${r3(crossS)} s); ` +
					`entered ${en.map((e) => `${e.step} from ${e.from} at ${e.age}`).join(', ') || 'never'}; left ${ex.map((x) => `to ${x.to} at ${x.age} (${x.crossed} crossed)`).join(', ') || 'never'}; ` +
					`${wall.frames} frames at L3W (${[...wall.steps].join(' ')})${wall.handFrames ? ` + ${wall.handFrames} in ${[...wall.handSteps].join(' ')} (judged by u02-hands-white)` : ''}, ${wall.crossingFrames} with a particle crossing; ` +
					`strip rows ${JSON.stringify([...wall.strip.keys()])}; notes seen ${JSON.stringify([...wall.notes])}; ` +
					`slab from E ${JSON.stringify(wall.box)}; back at the section ${JSON.stringify(wall.back)}` +
					(probs.length ? `; PROBLEMS: ${probs.join('; ')}` : ''),
				data: { enters: en, exits: ex, box: wall.box, back: wall.back, strip: [...wall.strip.entries()], notes: [...wall.notes], status: w.report().wall },
			});
		}
		// V4 world wiring (T-010; UI_RULES J.22): the close-up's targets, step
		// 1's lining state, step 3's white cell, W4-04's compare, the pod.
		// Each part is watched as the lesson drives it; a part the lesson
		// has not driven by its moment is PROBED there through the world's
		// own API (the lining at the first quiet L3W frame; the white cell
		// synchronously at the close-up's last age; the compare
		// synchronously, `instant`, at the section's last age before the
		// tear), so the row proves the wiring on every route.
		const v4 = {
			targets: null,
			lining: { mode: null, atHold: null, atExit: null, pressT: null, reachedS: null, problems: [] },
			white: { mode: null, states: new Set(), pinBad: [], timeBad: [], stuck: null, probe: null },
			compare: { mode: null, probe: null, atTear: null, seen: [] },
			pod: { samples: 0, bad: [], blocked: new Set(), form: null },
		};
		const v4Plane = (id) => {
			const t = interactions.targets.find((x) => x.id === id);
			return t ? t.mesh : null;
		};
		const dirOf = (v, out) => out.copy(v).sub(E).normalize();
		const v4a = new THREE.Vector3();
		const v4b = new THREE.Vector3();
		const v4c = new THREE.Vector3();
		/** A proxy plane's angular width and height from E (degrees). */
		function planeDeg(mesh) {
			const g = mesh.geometry;
			if (!g.boundingBox) g.computeBoundingBox();
			const b = g.boundingBox;
			mesh.updateWorldMatrix(true, false);
			const ang = (x0, y0, x1, y1) => {
				dirOf(v4a.set(x0, y0, 0).applyMatrix4(mesh.matrixWorld), v4b);
				dirOf(v4a.set(x1, y1, 0).applyMatrix4(mesh.matrixWorld), v4c);
				return v4b.angleTo(v4c) / DEG;
			};
			v4a.set(0, 0, 0).applyMatrix4(mesh.matrixWorld);
			return { w: r1(ang(b.min.x, 0, b.max.x, 0)), h: r1(ang(0, b.min.y, 0, b.max.y)), yaw: r1(Math.atan2(v4a.x, -v4a.z) / DEG), elev: r1(Math.atan2(v4a.y - E.y, Math.hypot(v4a.x, v4a.z)) / DEG), dist: r3(v4a.distanceTo(E)) };
		}
		function measureTargets(cu) {
			const Z = cu.zones;
			const site = v4Plane('Closeup_Lining_Site');
			const wh = v4Plane('Cell_White_Closeup');
			const streak = v4Plane('Section_Streak');
			const out = { site: null, white: null, streak: null };
			if (site) {
				const g = site.geometry;
				if (!g.boundingBox) g.computeBoundingBox();
				const b = g.boundingBox;
				// corners in the close-up frame (the plane's parent) and from E
				const inPatch = [];
				const yaws = [];
				const els = [];
				site.updateWorldMatrix(true, false);
				for (const [x, y] of [[b.min.x, b.min.y], [b.max.x, b.min.y], [b.min.x, b.max.y], [b.max.x, b.max.y]]) {
					v4a.set(x, y, 0).applyMatrix4(site.matrix);
					inPatch.push(Math.abs(v4a.x - Z.patch.cx) <= Z.patch.rx + 1e-6 && Math.abs(v4a.z - Z.patch.cz) <= Z.patch.rz + 1e-6 && v4a.z <= 1e-6 && Math.abs(v4a.y - Z.lining.nucleusTopY) < 1e-6);
					v4a.set(x, y, 0).applyMatrix4(site.matrixWorld);
					yaws.push(Math.atan2(v4a.x, -v4a.z) / DEG);
					els.push(Math.atan2(v4a.y - E.y, Math.hypot(v4a.x, v4a.z)) / DEG);
				}
				out.site = { onPatch: inPatch.every(Boolean), parent: site.parent && site.parent.name, yaw: [r1(Math.min(...yaws)), r1(Math.max(...yaws))], elev: [r1(Math.min(...els)), r1(Math.max(...els))] };
			}
			if (wh) out.white = { ...planeDeg(wh), parent: wh.parent && wh.parent.name, name: wh.name };
			if (streak) out.streak = { ...planeDeg(streak), parent: streak.parent && streak.parent.name };
			return out;
		}
		function stripNow() {
			const c = stage.stripContent;
			return { note: c ? c.note : null, time: c && c.values ? c.values[2] : null };
		}
		/** The white cell, synchronously through the world's API (no frame in
		 *  between: nothing of it is ever drawn by the probe). */
		function probeWhite(cuApi) {
			const W = cuApi.white;
			const r = { steps: [], problems: [] };
			const look = (what) => {
				const st = W.status();
				const sn = stripNow();
				r.steps.push({ what, state: st.state, label: st.label, drawn: st.drawn, note: sn.note, time: sn.time, pending: st.pending });
				return { st, sn };
			};
			const pinned = (what, sn) => {
				if (sn.note !== STRINGS['V.note.4']) r.problems.push(`${what}: strip note ${JSON.stringify(sn.note)} (want V.note.4 alone)`);
			};
			if (!W.start()) r.problems.push('start() refused at L3W');
			let x = look('start');
			if (x.st.state !== 'ROLLING') r.problems.push(`after start: ${x.st.state}`);
			pinned('rolling', x.sn);
			if (x.sn.time !== STRINGS['STRIP.fld.time.2']) r.problems.push(`rolling clock ${x.sn.time} (want STRIP.fld.time.2)`);
			W.advance(W.rollSeconds + 0.3);
			x = look('stopped');
			if (x.st.state !== 'ARRESTED') r.problems.push(`after the roll: ${x.st.state}`);
			pinned('waiting', x.sn);
			if (x.sn.time !== STRINGS['STRIP.fld.time.7']) r.problems.push(`waiting clock ${x.sn.time} (want STRIP.fld.time.7)`);
			// the proxy on the cell, facing E, >= 3 x 3 degrees (UI-120)
			const plane = v4Plane('Cell_White_Closeup');
			if (plane) {
				plane.updateWorldMatrix(true, false);
				const cell = scene.getObjectByName('Cell_White_Closeup');
				const d = planeDeg(plane);
				const pz = x.st.pose;
				const off = Math.hypot(plane.position.x - pz.x, plane.position.y - pz.cy, plane.position.z - pz.z);
				r.target = { ...d, offM: r3(off), cellMesh: !!cell && cell.isMesh };
				if (d.w < 3 || d.h < 3) r.problems.push(`white cell target ${d.w} x ${d.h} degrees (UI-120 >= 3 x 3)`);
				if (off > 1e-4) r.problems.push(`white cell target ${r3(off)} m off the cell (placed only while offered: ${plane.visible})`);
			}
			W.press();
			x = look('pressed');
			if (x.st.state !== 'ENTERING') r.problems.push(`after the press: ${x.st.state}`);
			pinned('entering', x.sn);
			W.advance(W.afterPressSeconds + 0.3);
			x = look('in');
			r.stuck = x.st.stuck;
			if (x.st.state !== 'STUCK' || !W.done) r.problems.push(`after the entry: ${x.st.state}`);
			if (!x.st.stuck || !x.st.stuck.inside) r.problems.push(`not inside the wall: ${JSON.stringify(x.st.stuck)}`);
			if (!x.st.drawn) r.problems.push('the stuck cell is not drawn');
			if (x.sn.note === STRINGS['V.note.4']) r.problems.push('V.note.4 still pinned once it is in the wall');
			// a press while it still rolls waits for its stop
			W.reset();
			W.start();
			W.advance(1);
			W.press();
			x = look('pressed-rolling');
			if (x.st.state !== 'ROLLING' || !x.st.pending) r.problems.push(`press while rolling: ${x.st.state} pending ${x.st.pending}`);
			W.advance(W.rollSeconds);
			x = look('arrived');
			if (x.st.state !== 'ENTERING' && x.st.state !== 'ENGULFING') r.problems.push(`the waiting press did not start the entry: ${x.st.state}`);
			W.skip();
			x = look('skipped');
			if (x.st.state !== 'STUCK' || !x.st.stuck || !x.st.stuck.inside) r.problems.push(`skip: ${x.st.state} ${JSON.stringify(x.st.stuck)}`);
			W.reset();
			x = look('reset');
			if (x.st.state !== 'IDLE' || x.st.drawn) r.problems.push(`reset: ${x.st.state} drawn ${x.st.drawn}`);
			return r;
		}
		function probeCompare(cut) {
			const r = { steps: [], problems: [] };
			const before = cut.compareStatus();
			const look = (what, shown) => {
				const st = cut.compareStatus();
				const rep = w.report();
				r.steps.push({ what, shown, comparing: st.comparing, modelAge: st.modelAge, holdAge: st.holdAge, state: rep.cutaway.state, v19: (rep.notes || []).includes(STRINGS['V.note.19']) });
				return st;
			};
			let shown = null;
			cut.compareTo(15, { instant: true }).then((a) => (shown = a));
			let st = look('15');
			if (!st.comparing || Math.abs(st.modelAge - 15) > 1e-6) r.problems.push(`compare on: model age ${st.modelAge}, comparing ${st.comparing}`);
			if (Math.abs(st.holdAge - before.holdAge) > 1e-6) r.problems.push(`the hold moved: ${before.holdAge} -> ${st.holdAge}`);
			if (r.steps[0].v19) r.problems.push('V.note.19 in the notes while 15 is shown');
			cut.compareTo(before.modelAge, { instant: true }).then((a) => (shown = a));
			st = look('back');
			if (st.comparing || Math.abs(st.modelAge - before.modelAge) > 1e-6) r.problems.push(`compare off: model age ${st.modelAge} (want ${before.modelAge}), comparing ${st.comparing}`);
			if (r.steps[1].state !== r.steps[0].state && r.steps[1].state === 'age15') r.problems.push('the state name stayed age15');
			r.before = before.modelAge;
			r.shown = shown;
			return r;
		}
		// Dev only (`v4wire=lining,white`; inert without it): a still state of
		// the close-up for an evidence capture (with stop=<step>): the marks
		// at 1, the white cell stopped and offered (its locator ring).
		const WIRE = new URLSearchParams(location.search).get('v4wire') || '';
		function sampleV4(ctx) {
			const cut = w.cut;
			if (!cut || !cut.closeUp || !cut.closeUp.white) return;
			const cuApi = cut.closeUp;
			const place = w.place;
			if (WIRE && place === 'L3W' && quiet(ctx) && !v4.wired) {
				v4.wired = true;
				if (WIRE.includes('lining')) cuApi.lining(1, 0, { instant: true });
				if (WIRE.includes('white')) {
					cuApi.white.start();
					cuApi.white.advance(cuApi.white.rollSeconds + 0.3);
					w.offer(['Cell_White_Closeup']);
				}
			}
			// Frames of a hand beat (H5-01 at L3W, H6-01 at L3) are judged by the
			// hands rows; the V4 lining / white / compare probes never run in them.
			const handStep = /^H\d/.test(String(ctx.step));
			if (place === 'L3W' && handStep) {
				if (!v4.targets && quiet(ctx)) v4.targets = measureTargets(cuApi);
				// T-013: H4-01's dial is the 15 -> 25 hold of W4-02 (the lining state
				// the hold ran with is read here).
				if (ctx.step === 'H4-01' && v4.lining.atHold === null) {
					const st4 = cuApi.status();
					if (st4.age !== null && st4.age > wallPlan.from + 1e-6) v4.lining.atHold = { target: st4.lining.target, sim: st4.lining.sim, step: ctx.step };
				}
				if (ctx.step === 'H4-01') v4.lining.last = cuApi.status().lining;
			} else if (place === 'L3W') {
				const st = cuApi.status();
				if (!v4.targets && quiet(ctx)) {
					v4.targets = measureTargets(cuApi);
				}
				// step 1: the lesson's, or the probe at the first quiet frame
				if (v4.lining.mode === null && quiet(ctx)) {
					if (st.lining.calls > 0) v4.lining.mode = 'lesson';
					else {
						v4.lining.mode = 'probe';
						cuApi.lining(0, 0, { instant: true });
						cuApi.lining(1);
					}
				}
				const L = cuApi.status().lining;
				if (L.target > 0 && v4.lining.pressT === null) v4.lining.pressT = performance.now() / 1000;
				if (L.target > 0 && L.value === L.target && v4.lining.reachedS === null && v4.lining.pressT !== null) v4.lining.reachedS = r3(performance.now() / 1000 - v4.lining.pressT);
				if (v4.lining.atHold === null && st.age !== null && st.age > wallPlan.from + 1e-6) v4.lining.atHold = { target: L.target, sim: L.sim, step: ctx.step };
				v4.lining.last = L;
				// step 3: the lesson's (watched per frame), or the probe at the last age
				const ws = st.white;
				if (ws.state !== 'IDLE' && v4.white.mode === null) v4.white.mode = 'lesson';
				if (v4.white.mode === 'lesson') {
					v4.white.states.add(ws.state);
					if (quiet(ctx) && ['ROLLING', 'ARRESTED', 'ENTERING'].includes(ws.state)) {
						const sn = stripNow();
						if (sn.note !== STRINGS['V.note.4'] && v4.white.pinBad.length < LIST_MAX) v4.white.pinBad.push({ frame, state: ws.state, note: sn.note });
						// the probe's clock rule, in the lesson too: a rolling / waiting cell is real time
						if (ws.state !== 'ENTERING' && sn.time !== STRINGS['STRIP.fld.time.2'] && (v4.white.clockBad = v4.white.clockBad || []).length < LIST_MAX) v4.white.clockBad.push({ frame, state: ws.state, time: sn.time });
					}
					if (ws.state === 'STUCK') v4.white.stuck = ws.stuck;
				}
				// The probe drives the white cell itself only when the lesson did not:
				// never in W4-02 (the hold's own strip, «Секундэд 9 сар», still
				// stands for a frame after its stop: a probe started then read the
				// hold's clock, QA 2026-12-11 demo5) and in W4-03 only after 4 s
				// with the cell still idle.
				if (ctx.step === 'W4-03' && ws.state === 'IDLE') v4.white.idleFrames = (v4.white.idleFrames || 0) + 1;
				const probeNow = ctx.step !== 'W4-02' && (ctx.step !== 'W4-03' || (v4.white.idleFrames || 0) > 288);
				if (v4.white.mode === null && probeNow && quiet(ctx) && st.age !== null && Math.abs(st.age - wallPlan.to) < 1e-6) {
					v4.white.mode = 'probe';
					v4.white.probe = probeWhite(cuApi);
				}
			} else if (place !== 'L3W' && v4.lining.mode !== null && v4.lining.atExit === null) {
				v4.lining.atExit = cuApi.status().lining;
			}
			// W4-04: the compare (lesson or probe) before the tear
			const cs = cut.compareStatus();
			if (cs.log.length && v4.compare.mode === null) v4.compare.mode = 'lesson';
			const rep = place === 'L3' ? w.report() : null;
			const torn = rep && rep.story && rep.story.tear > 0;
			if (place === 'L3' && !handStep && v4.compare.mode === null && quiet(ctx) && !torn && Math.abs(cs.holdAge - 65) < 1e-6 && !(rep.lever && (rep.lever.held || rep.lever.tapRunning))) {
				v4.compare.mode = 'probe';
				v4.compare.probe = probeCompare(cut);
			}
			if (torn && v4.compare.atTear === null) v4.compare.atTear = { comparing: cs.comparing, modelAge: cs.modelAge, holdAge: cs.holdAge, log: cs.log };
			// the pod (L4): the panorama, no console ring, nothing in front of the UI
			if (place === 'L4' && quiet(ctx) && frame % 30 === 0) {
				v4.pod.samples++;
				const wr = w.report();
				v4.pod.form = wr.podForm;
				const pod = scene.getObjectByName('Pod_Hull');
				const parts = wr.podParts || [];
				if (wr.podForm !== 'panorama' || !pod || !pod.visible || parts.some((x) => x.endsWith(':on'))) {
					if (v4.pod.bad.length < LIST_MAX) v4.pod.bad.push({ frame, form: wr.podForm, pod: !!pod && pod.visible, parts });
				}
				if (pod && v4.pod.samples <= 3) {
					// a ray from E to every shown UI_* mesh's centre meets no pod part
					const podMeshes = [];
					pod.traverse((o) => o.isMesh && podMeshes.push(o));
					const ray = new THREE.Raycaster();
					scene.traverse((o) => {
						if (!o.isMesh || !/^UI_/.test(o.name) || !shownNow(o)) return;
						o.updateWorldMatrix(true, false);
						const g = o.geometry;
						if (!g.boundingSphere) g.computeBoundingSphere();
						v4a.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);
						const d = v4a.distanceTo(E);
						ray.set(E, dirOf(v4a, v4b));
						ray.far = d - 0.01;
						const hit = ray.intersectObjects(podMeshes, false);
						if (hit.length) v4.pod.blocked.add(`${o.name} < ${hit[0].object.name}`);
					});
				}
			}
		}
		function finishV4(list) {
			if (!w.cut || !w.cut.closeUp || !w.cut.closeUp.white) return;
			const probs = [];
			// The parts follow the plan: the close-up's targets, lining and white
			// cell need a step at L3W (W4-01..W4-03), the compare needs W4-04.
			const P = visitPlan();
			const cuPlanned = P.at('L3W').some((id) => /^W/.test(id));
			const whitePlanned = P.has('W4-03');
			const comparePlanned = P.has('W4-04');
			const off = [];
			if (cuPlanned && !whitePlanned) off.push(`the V4 white cell (W4-03: ${P.why('W4-03')}; the close-up's white cell is H5-01's, judged by u02-hands-white)`);
			if (!cuPlanned) off.push(`the close-up's targets, lining and white cell (no step at L3W; W4-01: ${P.why('W4-01')})`);
			if (!comparePlanned) off.push(`the compare (W4-04: ${P.why('W4-04')})`);
			const T = v4.targets;
			if (!T) {
				if (cuPlanned) probs.push('targets not measured at L3W');
			} else {
				if (!T.site || !T.site.onPatch) probs.push(`Closeup_Lining_Site not on the patch: ${JSON.stringify(T.site)}`);
				if (T.site && (T.site.yaw[1] - T.site.yaw[0] < 3 || T.site.elev[1] - T.site.elev[0] < 3)) probs.push(`Closeup_Lining_Site under 3 x 3 degrees: ${JSON.stringify(T.site)}`);
				if (!T.white || T.white.w < 3 || T.white.h < 3) probs.push(`Cell_White_Closeup proxy ${JSON.stringify(T.white)}`);
				if (!T.streak || T.streak.w < 3 || T.streak.h < 3) probs.push(`Section_Streak proxy ${JSON.stringify(T.streak)}`);
			}
			const Ln = v4.lining;
			if (Ln.mode === null) {
				if (cuPlanned) probs.push('lining: never at L3W');
			} else {
				if (!Ln.atHold) probs.push('lining: no close-up hold seen');
				else if (Ln.atHold.target !== 1 || Ln.atHold.sim !== 1) probs.push(`lining: the hold ran with state ${JSON.stringify(Ln.atHold)} (want 1 set by the press before the hold)`);
				const end = Ln.atExit || Ln.last;
				if (!end || end.value !== 1 || end.art !== 1 || end.sim !== 1) probs.push(`lining after the close-up: ${JSON.stringify(end)} (want value, art and sim at 1)`);
				if (Ln.reachedS === null) probs.push('lining: the marks never reached the state');
				else if (Ln.reachedS > 2.5) probs.push(`lining: marks took ${Ln.reachedS} s (want about 1.5)`);
			}
			const Wh = v4.white;
			if (Wh.mode === null) {
				if (cuPlanned && whitePlanned) probs.push('white cell: never reached (no L3W frame at the last age)');
			} else if (Wh.mode === 'probe') probs.push(...Wh.probe.problems.map((x) => `white probe: ${x}`));
			else {
				if (!Wh.states.has('STUCK')) probs.push(`white cell (lesson): never STUCK (${[...Wh.states].join(' ')})`);
				if (!Wh.stuck || !Wh.stuck.inside) probs.push(`white cell (lesson): not inside the wall ${JSON.stringify(Wh.stuck)}`);
				if (Wh.pinBad.length) probs.push(`white cell (lesson): V.note.4 not on the strip ${JSON.stringify(Wh.pinBad.slice(0, 3))}`);
				if (Wh.clockBad && Wh.clockBad.length) probs.push(`white cell (lesson): rolling / waiting under the clock ${JSON.stringify(Wh.clockBad.slice(0, 3))} (want STRIP.fld.time.2)`);
			}
			const C = v4.compare;
			if (C.mode === null) {
				if (comparePlanned) probs.push('compare: never at the section at 65 before the tear');
			} else if (C.mode === 'probe') probs.push(...C.probe.problems.map((x) => `compare probe: ${x}`));
			if (C.atTear && (C.atTear.comparing || Math.abs(C.atTear.modelAge - C.atTear.holdAge) > 1e-6)) probs.push(`compare: the tear began on a compared section ${JSON.stringify(C.atTear)}`);
			const Pd = v4.pod;
			if (Pd.samples && Pd.bad.length) probs.push(`pod: ${JSON.stringify(Pd.bad.slice(0, 3))}`);
			if (Pd.blocked.size) probs.push(`pod parts in front of UI: ${[...Pd.blocked].join(', ')}`);
			list.push({
				id: 'u02-v4-world',
				pass: !probs.length,
				detail:
					`targets ${JSON.stringify(T)}; lining ${Ln.mode} (at the hold ${JSON.stringify(Ln.atHold)}, marks in ${Ln.reachedS} s, after ${JSON.stringify(Ln.atExit ? { value: Ln.atExit.value, art: Ln.atExit.art, sim: Ln.atExit.sim } : null)}); ` +
					`white ${Wh.mode}${Wh.mode === 'probe' ? ` (${Wh.probe.steps.map((x) => `${x.what}:${x.state}`).join(' ')}; target ${JSON.stringify(Wh.probe.target)}; in the wall ${JSON.stringify(Wh.probe.stuck)})` : ` (${[...Wh.states].join(' ')}; ${JSON.stringify(Wh.stuck)})`}; ` +
					`compare ${C.mode}${C.mode === 'probe' ? ` (${C.probe.steps.map((x) => `${x.what}: model ${x.modelAge} hold ${x.holdAge} ${x.state}${x.v19 ? ' V.note.19' : ''}`).join(', ')})` : ''}${C.atTear ? `, at the tear ${JSON.stringify(C.atTear)}` : ''}; ` +
					`pod ${Pd.form} (${Pd.samples} samples${Pd.blocked.size ? '' : ', no pod part in front of a UI mesh'})` +
					(off.length ? `; not on this route (reported, not judged): ${off.join('; ')}` : '') +
					(probs.length ? `; PROBLEMS: ${probs.join('; ')}` : ''),
				data: v4,
			});
		}
		// ── V4 lesson beats (T-010; lesson-designer, wave 2c): row u02-v4-lesson.
		// Watches every frame: the steps reached, the cue log (src/audio/engine.js
		// getCueLog: no cue of SOUND_LIST T.2's REWARD_CUES from W4-01's start to
		// 2 s after W6-02's end, bio 45.5 ruling 1), every page's words (never
		// «Буруу»; the "what if" closed by S5-05.pan.1 line 1 before W9-W12;
		// END.pan.1 before the call, the call last), the strip notes bio
		// requires per beat (45.5 ruling 4, Part 4), the step plate per step.
		const REWARD_CUES = ['SND-QUIZ-RIGHT', 'SND-HABIT', 'SND-SCORE', 'SND-END-MUSIC', 'SND-UI-DONE', 'SND-S5-FINISH'];
		const DISEASE = /^(W4-0[1-4]|W5-01|W5-9[01]|W6-0[12])$/;
		const ls = { firstAt: {}, window: { from: null, to: null }, inWindow: false, rewardHits: [], cueSeen: 0, cueLost: 0, pages: [], forbidden: [], notes: {}, plate: {}, takeawayNote: null, w6Pending: false, last: null, closeAt: null, endFirst: null };
		let cueN = getCueLog().n;
		const S5_LINE1 = STRINGS['S5-05.pan.1/1'];
		const W6_LINE1 = STRINGS['V5-05.fbr.4/1'] || STRINGS['V5-05.fbr.4'];
		// QA 2026-12-11 row checks (V4-TEACHER-PLAN part 4, qa list): no «LDL»,
		// no Latin letter, no «хуримтлал» after the first-use pair of
		// STEPV.exp.3 (bio defect 15, G-067), one NEW term per screen (META
		// newTerm of the rows on the page that had not been on an earlier page).
		const rows = { index: null, introduced: new Set(), multi: [], latin: [], ldl: [], deposit: [], firstUse: null, terms: [] };
		function rowIndex() {
			if (rows.index) return rows.index;
			rows.index = new Map();
			for (const [key, value] of Object.entries(STRINGS)) {
				if (typeof value !== 'string' || !/\./.test(key)) continue;
				const id = key.replace(/\/\d+$/, '');
				if (!rows.index.has(value)) rows.index.set(value, new Set());
				rows.index.get(value).add(id);
			}
			return rows.index;
		}
		const FIRST_USE = 'STEPV.exp.3';
		function checkRows(step, pieces) {
			const idx = rowIndex();
			const text = pieces.join(' | ');
			const ids = new Set();
			for (const p of pieces) for (const id of idx.get(p) || []) ids.add(id);
			const fresh = [];
			for (const id of ids) {
				const t = META[id] && META[id].newTerm;
				if (!t) continue;
				const k = t.toLowerCase();
				if (!rows.introduced.has(k)) {
					rows.introduced.add(k);
					if (!fresh.includes(k)) fresh.push(k);
				}
			}
			if (fresh.length) rows.terms.push(`${step}: ${fresh.join(' + ')}`);
			if (fresh.length > 1 && rows.multi.length < LIST_MAX) rows.multi.push({ step, terms: fresh });
			if (/LDL/i.test(text) && rows.ldl.length < LIST_MAX) rows.ldl.push({ step, text: text.slice(0, 80) });
			if (/[A-Za-z]/.test(text) && rows.latin.length < LIST_MAX) rows.latin.push({ step, text: (text.match(/.{0,20}[A-Za-z]+.{0,20}/) || [''])[0] });
			if (ids.has(FIRST_USE) && !rows.firstUse) rows.firstUse = { step, frame };
			else if (/хуримтлал/i.test(text) && rows.deposit.length < LIST_MAX) rows.deposit.push({ step, after: !!rows.firstUse, text: (text.match(/.{0,30}хуримтлал.{0,20}/i) || [''])[0] });
		}
		function pageText(c) {
			const out = [];
			const add = (x) => {
				if (typeof x === 'string') out.push(x);
				else if (Array.isArray(x)) x.forEach(add);
			};
			add(c.value);
			add(c.title);
			add(c.lines);
			add(c.body);
			add(c.stem);
			add(c.card);
			add(c.feedback);
			for (const a of c.answers || []) add(a.text || a.label);
			for (const k of c.cards || []) add(k.label);
			for (const b of c.buttons || []) add(b.label);
			if (c.button) add(c.button.label);
			if (c.next) add(c.next.label);
			return out;
		}
		// ── V5 hand beats (T-011, D-057..D-059; SCENES part Y): row
		// u02-hands-lesson, only with `hands=1` on the link. Watched every
		// frame through the lesson's own surface `world.hands` (the world's or
		// the driver's stand-in: the same flags): H1-01's squeeze (`heart.
		// shutNow`), the section's flow in H8-01 (the world's `cut.flowBack`,
		// the story's `tools.flowBack`, the rescue's `step` / `done`), the twin
		// lab's phase and `result`; every page of a hand beat with its SCRIPT
		// row (by its first line) and the number a result line carries; every
		// reward cue of the run with its time.
		const HAND_STEPS = U02_STEPS.filter((s) => s.hands === true).map((s) => s.id);
		const HAND_SET = new Set(HAND_STEPS);
		/** bio A.3 (F-229): {SAVED} is 50 / 20 / 15 / 10 by when help was
		 *  called; the lesson's two calls: at once, and the replay's 120 min. */
		const SAVED_SET = [50, 20, 15, 10];
		const SAVED_BY_WAIT = { 0: 50, 120: 15 };
		/** D-059 (bio ruling R-1): the count is fixed by the number of habits. */
		const TWIN_SET = [11, 9, 7, 5];
		const VALUE_KEY = { 'RESC.tmpl.1': 'SAVED', 'TWIN.tmpl.1': 'TW', 'TIME.tmpl.1': 'W' };
		/** The lines a twin result brings (hands-beats.js `twinLines`, the rerun's line). */
		const TWIN_RESULT_ROWS = new Set(['TWIN.tmpl.1', 'TWIN.fig.1', 'TWIN.cap.2', 'TWIN.fbr.1', 'TWIN.fbr.2', 'TWIN.fbr.4', 'TWIN.fbr.5', 'TWIN.fbr.6', 'TWIN.btn.1']);
		const hw =
			new URLSearchParams(location.search).get('hands') === '1'
				? { step: null, prevT: null, rows: null, pages: [], after: {}, sq: null, squeezes: [], dry: null, dries: [], pullAt: null, twinRuns: 0, results: [], rewards: [], heard: {}, err: null, x: {} }
				: null;
		const nbsp = (x) => x.replace(/\u00A0/g, ' ');
		/** First line -> SCRIPT row of the hand beats' rows. */
		function handRows() {
			if (hw.rows) return hw.rows;
			hw.rows = new Map();
			const ids = Object.keys(META)
				.filter((k) => /^(HAND|RESC|TWIN|WCEL|TIME|PLAT|RIDE|RELS|FIBR|RND2|HB15|HABT|CLOT)\.(cap|pan|fbr|fig|tmpl|btn|go)\./.test(k))
				.concat(['V4-02.cap.3', 'EFRT.fbr.3', 'HAB.card.1', 'HAB.card.2', 'HAB.card.3', 'RISK.card.9', 'RISK.card.10', 'RISK.fbw.4', 'S5-05.pan.1']);
			for (const id of ids) {
				const m = META[id];
				if (!m) continue;
				const T = m.placeholders ? TEMPLATES : STRINGS;
				const first = m.lines === 1 ? T[id] : T[`${id}/1`];
				if (typeof first === 'string' && !hw.rows.has(nbsp(first))) hw.rows.set(nbsp(first), id);
			}
			return hw.rows;
		}
		/** The number a result line carries: { raw, value } (value NaN when
		 *  the place of the placeholder is not a whole number). */
		function handValue(id, l) {
			const key = VALUE_KEY[id];
			const m = META[id];
			if (!key || !m) return null;
			for (let i = 1; i <= m.lines; i++) {
				const tpl = m.lines === 1 ? TEMPLATES[id] : TEMPLATES[`${id}/${i}`];
				const line = l[i - 1];
				if (typeof tpl !== 'string' || typeof line !== 'string' || !tpl.includes(`{${key}}`)) continue;
				const [a, b] = nbsp(tpl).split(`{${key}}`);
				const text = nbsp(line);
				if (!text.startsWith(a) || !text.endsWith(b) || text.length < a.length + b.length) return { raw: text, value: NaN };
				const raw = text.slice(a.length, text.length - b.length);
				return { raw, value: /^\d+$/.test(raw) ? Number(raw) : NaN };
			}
			return { raw: '', value: NaN };
		}
		function handPage(step, c) {
			const l = c.lines || c.body || [];
			const first = typeof l[0] === 'string' ? nbsp(l[0]) : null;
			let id = first !== null ? handRows().get(first) || null : null;
			// A one-line template row (TIME.tmpl.1 «Дотор өргөн: {W} мм»): the rendered
			// line matched against the template with the placeholder as a wildcard.
			if (id === null && first !== null) {
				if (!hw.tmplRx) {
					hw.tmplRx = [];
					for (const k of Object.keys(META)) {
						if (!/^TIME\.tmpl\./.test(k) || typeof TEMPLATES[k] !== 'string') continue;
						const src = nbsp(TEMPLATES[k]).split(/\{\w+\}/).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)');
						hw.tmplRx.push({ id: k, rx: new RegExp(`^${src}$`) });
					}
				}
				const hit = hw.tmplRx.find((t) => t.rx.test(first));
				if (hit) id = hit.id;
			}
			// A line packed with more text (RIDE.cap.1 with the names still to find): the row whose first line it starts with.
			if (id === null && first !== null) for (const [k, v] of handRows()) if (k.length >= 12 && first.startsWith(k)) id = v;
			const rec = { step, frame, id: id || (first !== null ? `«${first.slice(0, 40)}»` : '-') };
			rec.bul = /бүлэн/i.test(l.join(' '));
			rec.fibrin = /фибрин/i.test(l.join(' '));
			const val = id ? handValue(id, l) : null;
			if (val) {
				rec.value = val.value;
				rec.raw = val.raw;
			}
			if (hw.pages.length < 800) hw.pages.push(rec);
		}
		const activeOf = (x) => (!x ? null : typeof x.active === 'boolean' ? x.active : typeof x.status === 'function' ? !!x.status().active : null);
		/** The section's flow is back: the world's own word, the story's, or
		 *  the rescue surface's (the stand-in drives no section). */
		function flowBackNow(H) {
			const cut = w.cut;
			if (cut && (cut.flowBack === true || (cut.story && cut.story.tools && cut.story.tools.flowBack === true))) return true;
			const r = H && H.rescue;
			return !!r && (r.done === true || r.step === 'flow' || r.step === 'done');
		}
		function sampleHands(step, now) {
			const H = w.hands || null;
			const prev = hw.prevT === null ? now : hw.prevT;
			hw.prevT = now;
			if (step !== hw.step) {
				// What stands in the first frame after a hand beat (the last time it ran).
				if (HAND_SET.has(hw.step)) hw.after[hw.step] = { frame, next: step, flow: flowBackNow(H), heart: activeOf(H && H.heart), rescue: activeOf(H && H.rescue), twin: activeOf(H && H.twin), place: w.place };
				hw.step = step;
			}
			// H1-01: a squeeze = the artery shut, from the frame before it is
			// seen shut to the frame in which it is seen open again.
			const shut = step === 'H1-01' && !!(H && H.heart && H.heart.shutNow === true);
			if (shut && !hw.sq) {
				hw.sq = { from: prev, fromFrame: frame, to: null, toFrame: null, left: false };
				if (hw.squeezes.length < 40) hw.squeezes.push(hw.sq);
			} else if (!shut && hw.sq) {
				hw.sq.to = now;
				hw.sq.toFrame = frame;
				hw.sq.left = step !== 'H1-01';
				hw.sq = null;
			}
			// H8-01: the flow not back, from the frame before it is first seen
			// so to the LAST frame in which it is so (a cue of the frame in
			// which the flow returns is the return's, not "before" it).
			const dry = step === 'H8-01' && !flowBackNow(H);
			if (dry) {
				if (!hw.dry) {
					hw.dry = { from: prev, fromFrame: frame, to: now, toFrame: frame, back: null };
					if (hw.dries.length < 20) hw.dries.push(hw.dry);
				} else {
					hw.dry.to = now;
					hw.dry.toFrame = frame;
				}
			} else if (hw.dry) {
				// The flow came back in this frame (null: the beat was left dry).
				const facts = H && H.rescue && H.rescue.result ? H.rescue.result.facts : null;
				hw.dry.back = step === 'H8-01' ? { frame, bySurface: !!(facts && facts.skipped === true) } : null;
				hw.dry = null;
			}
			// HT-01: the first frame the lab is past its set-up (a pull, or a
			// result of its own skip()), and every result as the lab gives it.
			const lab = step === 'HT-01' && H ? H.twin : null;
			if (lab && lab.active === true) {
				const ph = lab.phase;
				if (hw.pullAt === null && (ph === 'pull' || ph === 'settle' || ph === 'result')) hw.pullAt = { frame, phase: ph };
				const res = lab.result;
				const n = res && Number.isFinite(res.runs) ? res.runs : 0;
				if (n > hw.twinRuns && hw.results.length < 20) hw.results.push({ frame, hA: res.hA, hB: res.hB, kA: res.kA, kB: res.kB, bySurface: res.skipped === true });
				hw.twinRuns = n;
			} else if (lab) hw.twinRuns = 0;
			sampleHands3(step, now, H);
		}
		// ── T-013 (D-063): H2 / H4 / H7+ / H9 and the way on at every ask ──
		const HX_PARTS = ['white', 'time', 'platelets', 'release', 'bench', 'ride'];
		const HX_BEAT = { white: 'H5-01', time: 'H6-01', platelets: 'H7-01', release: 'H4-01', bench: 'H9-01', ride: 'H2-01' };
		const RIDE_MOVING = ['cue', 'motion', 'calm-stop', 'skip-stop'];
		const SKIP_CHIP = 'UI_SkipChip';
		const WTRACE = new URLSearchParams(location.search).get('wtrace') === '1';
		/** The world's drawn hint, or the beat's own way ring, shows for this ask. */
		function pointedAt(name) {
			const st = w.hands.status();
			const p = st[name];
			if (p && p.way && p.way.shown === true) return true;
			const h = st.hint;
			return !!(h && h.level >= 1 && (h.ring || h.ghost));
		}
		function sampleHands3(step, now, H) {
			if (!H) return;
			const X = hw.x;
			const strip = stage.stripContent;
			if (H.twin && H.twin.active === true) {
				const tb = (X.twinBy = X.twinBy || {});
				tb[step] = (tb[step] || 0) + 1;
			}
			if (strip && strip.values && /^H(2|4|7|9)-01$/.test(step)) {
				const m = (X.strip = X.strip || {});
				(m[step] = m[step] || new Set()).add(strip.values.join(' | '));
			}
			// Strip notes in order (bio D-1, D-3, D-4): NOTE.note.21 / NOTE.note.6 / FIBR.note.3 in H7+, RELS.note.3 on RELS.fbr.1.
			const nt = strip && strip.note ? strip.note : null;
			if (nt && step === 'H7-01') {
				if (nt === STRINGS['NOTE.note.21'] && X.n21 === undefined) X.n21 = frame;
				if (nt === STRINGS['FIBR.note.3']) X.f3 = true;
				if (!X.n6rx) {
					const src = nbsp(TEMPLATES['NOTE.note.6'] || '').split(/\{\w+\}/).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
					X.n6rx = new RegExp(`^${src.join('(.+?)')}$`);
				}
				const m6 = X.n6rx.exec(nbsp(nt));
				if (m6 && X.n6 === undefined) X.n6 = { frame, kf: m6[1] };
			}
			if (nt && step === 'H4-01' && STRINGS['RELS.note.3'] && nt === STRINGS['RELS.note.3']) {
				const lp3 = hw.pages.length ? hw.pages[hw.pages.length - 1] : null;
				if (lp3 && lp3.step === step && lp3.id === 'RELS.fbr.1') X.rels3 = true;
			}
			// The way on: one episode per ask of a hand beat (the part's `way`).
			if (frame % 3 === 0) {
				let key = null;
				let part = null;
				const lp = hw.pages.length ? hw.pages[hw.pages.length - 1] : null;
				for (const n of HX_PARTS) {
					const p = H[n];
					// Only the beat's own part, and one episode per page of it (the ask is
					// timed from the line that shows it, as V5_WAY is).
					if (p && p.active === true && typeof p.way === 'string' && p.way && HX_BEAT[n] === step) {
						key = `${step}:${n}:${p.way}${lp && lp.step === step ? `@${lp.id}` : ''}`;
						part = n;
					}
				}
				const W = (X.way = X.way || { cur: null, eps: [] });
				if (W.cur && W.cur.key !== key) {
					W.cur.dur = (now - W.cur.t0) / 1000;
					W.cur = null;
				}
				if (key && !W.cur) {
					W.cur = { key, step, part, t0: now, dur: null, pointS: null, chipS: null };
					if (W.eps.length < 200) W.eps.push(W.cur);
				}
				if (W.cur) {
					const sec = (now - W.cur.t0) / 1000;
					W.cur.dur = sec;
					if (W.cur.pointS === null && frame % 6 === 0 && pointedAt(W.cur.part)) W.cur.pointS = r3(sec);
					if (WTRACE && frame % 60 === 0) {
						const st = H.status();
						console.log(`[WTRACE] ${W.cur.key} ${r3(sec)} s point ${W.cur.pointS} chip ${W.cur.chipS} way ${JSON.stringify(st[W.cur.part] && st[W.cur.part].way)} hint ${JSON.stringify(st.hint && { what: st.hint.what, level: st.hint.level, ring: !!st.hint.ring })}`);
					}
					const chip = stage.bar && stage.bar.group ? stage.bar.group.getObjectByName(SKIP_CHIP) : null;
					if (W.cur.chipS === null && chip && chip.visible) W.cur.chipS = r3(sec);
				}
			}
			// H2: the ride while it moves (UI-150), the log, the answer.
			if (step === 'H2-01' && H.ride && H.ride.active === true && frame % 2 === 0) {
				const R = (X.ride = X.ride || { samples: 0, moving: 0, handsOn: 0, stillFlag: 0, layerOn: 0, live: [], p0: null, p1: null, states: new Set(), phases: new Set(), option: null, logFrame: null, answerFrame: null, ticked: null, predicted: null });
				const st = H.ride.status();
				R.samples++;
				R.states.add(st.ride);
				R.phases.add(st.phase);
				R.option = st.option || R.option;
				R.predicted = st.predicted !== undefined && st.predicted !== null ? st.predicted : R.predicted;
				R.ticked = st.ticked;
				if (st.phase === 'log' && R.logFrame === null) R.logFrame = frame;
				if (st.answerShown && R.answerFrame === null) R.answerFrame = frame;
				if (RIDE_MOVING.includes(st.ride)) {
					R.moving++;
					if (st.handsOn) R.handsOn++;
					if (st.still) R.stillFlag++;
					if (H.layer && H.layer.enabled === true) R.layerOn++;
					const t = H.ride.targets();
					const live = ['token', 'slot', 'cell', 'red', 'platelet', 'white', 'lining', 'next'].filter((k) => t[k]);
					if (live.length && R.live.length < 10) R.live.push({ frame, state: st.ride, live });
					const pl = H.layer && H.layer.status ? H.layer.status().counts.pulses : null;
					if (pl !== null) {
						if (R.p0 === null) R.p0 = pl;
						R.p1 = pl;
					}
				}
			}
			// H4: the fates the dots are shown with, the dial's age, the clock.
			if (step === 'H4-01' && H.release && H.release.active === true && frame % 2 === 0) {
				const Q = (X.rel = X.rel || { samples: 0, fates: [new Map(), new Map()], ages: [], backward: 0, outside: 0, ageLast: null, clocks: new Set(), done: null, result: null });
				const st = H.release.status();
				Q.samples++;
				for (const d of st.dots) Q.fates[d.place === 1 ? 1 : 0].set(d.i, d.fate);
				if (Q.ageLast !== null && st.age < Q.ageLast - 1e-6) Q.backward++;
				if (st.age < 15 - 1e-6 || st.age > 25 + 1e-6) Q.outside++;
				Q.ageLast = st.age;
				if (!Q.ages.length || Q.ages[Q.ages.length - 1] !== st.age) if (Q.ages.length < 400) Q.ages.push(st.age);
				if (st.stripClock !== null && st.stripClock !== undefined) Q.clocks.add(String(st.stripClock));
				Q.result = st.result;
				Q.done = st.done;
			}
			// H7+: the width plate, the strip clock, the stages.
			if (step === 'H7-01' && H.platelets && H.platelets.active === true && frame % 3 === 0) {
				const T = (X.thr = X.thr || { samples: 0, on: 0, shown: [], plateAfterSkip: 0, skipFrame: null, stages: 0, fast: [], openFrame: null, avail: [] });
				const st0 = H.platelets.status();
				// The module's status nests the threads part (`threads`).
				const st = st0.threads ? { ...st0.threads, skipped: !!(st0.skipped || st0.threads.skipped) } : { on: false, skipped: !!st0.skipped };
				T.samples++;
				if (st.on) {
					T.on++;
					if (T.openFrame === null && st.open) T.openFrame = frame;
				}
				T.stages = Math.max(T.stages, st.stagesPlayed || 0);
				if (st.formed > 0 && T.formedFirst === undefined) T.formedFirst = frame;
				if (st.skipped && T.skipFrame === null) T.skipFrame = frame;
				const txt = st.marks && st.marks.plate ? st.marks.text : null;
				if (txt) {
					const last = T.shown[T.shown.length - 1];
					if (!last || last.text !== txt) T.shown.push({ frame, text: txt, stages: st.stagesPlayed, plugged: st.plugged, skipped: !!st.skipped, closed: st.closed });
					if (st.skipped) T.plateAfterSkip++;
				}
				if (st.skipped && st.width && st.width.available) T.avail.push(frame);
				const v = strip && strip.values ? strip.values.join(' | ') : '';
				if (st.on && /×\s*хурдан/.test(v) && T.fast.length < 5) T.fast.push({ frame, v });
			}
			// H9: the bench's board, the counts, the way on.
			if (step === 'H9-01' && H.bench && H.bench.active === true && frame % 3 === 0) {
				const B = (X.bench = X.bench || { samples: 0, board: null, putBack: 0, tokens: null, alcohol: false, nextNotReady: 0, nextChecked: 0, ask: new Set(), pocketMax: 0, kept: null, result: null, twinAlso: 0 });
				const st = H.bench.status();
				B.samples++;
				if (!B.tokens) {
					const board = st.tokens.filter((t) => t.kind === 'board');
					B.tokens = board.map((t) => `${t.token}`);
					B.alcohol = st.tokens.some((t) => /alcohol|архи/i.test(`${t.token} ${t.id}`));
				}
				if (B.board) for (let i = 0; i < st.board.length; i++) if (B.board[i] === 0 && st.board[i] === 1) B.putBack++;
				B.board = st.board.slice();
				if (st.ask) B.ask.add(st.ask);
				B.pocketMax = Math.max(B.pocketMax, st.pocket || 0);
				B.kept = st.kept;
				// NEXT reachable at every wait: a world point to poke while the bench stands.
				if (st.phase !== 'off') {
					B.nextChecked++;
					if (!H.bench.targets().next) B.nextNotReady++;
				}
				if (H.twin && H.twin.active === true) B.twinAlso++;
				if (st.sim && st.sim.pulled) B.result = { facts: st.sim.facts, board: st.board.slice() };
			}
		}
		function sampleV4Lesson(ctx) {

			const step = ctx.step;
			const now = performance.now();
			if (!ls.firstAt[step]) ls.firstAt[step] = frame;
			if (hw && !hw.err) {
				try {
					sampleHands(step, now);
				} catch (err) {
					hw.err = `sample: ${err && err.message ? err.message : err}`;
				}
			}
			if (DISEASE.test(step)) {
				if (ls.window.from === null) ls.window.from = now;
				ls.inWindow = true;
				ls.window.to = null;
			} else if (ls.inWindow) {
				ls.inWindow = false;
				ls.window.to = now + 2000;
			}
			const L = getCueLog();
			if (L.n - cueN > 64) {
				ls.cueLost += L.n - cueN - 64;
				cueN = L.n - 64;
			}
			for (; cueN < L.n; cueN++) {
				const k = cueN & 63;
				ls.cueSeen++;
				const t = L.t[k];
				const inside = ls.window.from !== null && t >= ls.window.from && (ls.inWindow || (ls.window.to !== null && t <= ls.window.to));
				if (inside && REWARD_CUES.includes(L.id[k]) && ls.rewardHits.length < LIST_MAX) ls.rewardHits.push({ id: L.id[k], step, frame });
				if (hw) {
					// Every reward cue of the run with its own time; the cues heard
					// while a hand beat is the step, counted by id.
					if (REWARD_CUES.includes(L.id[k]) && hw.rewards.length < 400) hw.rewards.push({ id: L.id[k], t, step, frame });
					if (HAND_SET.has(step)) {
						const heard = (hw.heard[step] = hw.heard[step] || {});
						heard[L.id[k]] = (heard[L.id[k]] || 0) + 1;
					}
				}
			}
			const sh = stage.shown;
			if (sh && sh.content && sh.content !== ls.last) {
				ls.last = sh.content;
				const pieces = pageText(sh.content);
				const text = pieces.join(' | ');
				if (hw && !hw.err && HAND_SET.has(step)) {
					try {
						handPage(step, sh.content);
					} catch (err) {
						hw.err = `page: ${err && err.message ? err.message : err}`;
					}
				}
				checkRows(step, pieces);
				ls.pages.push({ step, kind: sh.kind, text: text.slice(0, 90) });
				if (ls.pages.length > 400) ls.pages.shift();
				if (/Буруу/.test(text) && ls.forbidden.length < LIST_MAX) ls.forbidden.push({ step, text });
				if (S5_LINE1 && text.includes(S5_LINE1) && !ls.closeAt) ls.closeAt = { step, frame };
				if (step === 'W6-01' && W6_LINE1 && text.includes(W6_LINE1)) ls.w6Pending = true;
				if (/^W(9|10|11|12)-/.test(step) && !ls.endFirst) ls.endFirst = { step, frame };
			}
			const c = stage.stripContent;
			if (c && c.note && !(ls.notes[step] && ls.notes[step].has(c.note))) checkRows(step, [c.note]);
			if (c && c.note) {
				(ls.notes[step] = ls.notes[step] || new Set()).add(c.note);
				if (ls.w6Pending) {
					ls.takeawayNote = c.note;
					ls.w6Pending = false;
				}
			}
			const st = stage.ui && stage.ui.step;
			if (st) (ls.plate[step] = ls.plate[step] || new Set()).add(st.n);
		}
		function finishV4Lesson(list) {
			const rep = v.report();
			if (!rep || rep.version !== 'V4') return;
			const probs = [];
			const recs = engine.records.filter((r) => !r.private);
			const status = Object.fromEntries(recs.map((r) => [r.id, r.status]));
			const playedOk = (id) => status[id] === 'done' || status[id] === 'skipped';
			// The beats this row watches, in the order of its text; judged are
			// the ones the plan of THIS visit contains (route, Scene 3 preset,
			// quiz, hands: `visitPlan`). The rest is "not on this route".
			const P = visitPlan();
			const V4_BEATS = ['W0-03', 'W4-01', 'W4-02', 'W4-03', 'W4-04', 'W6-01', 'W9-01', 'W12-01', 'W11-01', 'W11-02', 'W11-03', 'W11-04', 'W11-05', 'W11-06', 'W6-02', 'W10-01'];
			const want = V4_BEATS.filter(P.has);
			const off = P.off(V4_BEATS);
			if (rep.wrapUp || rep.stopNow) probs.push(`presets fired (wrapUp ${rep.wrapUp}, stop ${rep.stopNow}): the run is not a full path`);
			for (const id of want) if (!playedOk(id) && !(status[id] === 'not offered' && /^(W6-02|W10-01)$/.test(id))) probs.push(`${id} ${status[id] || 'never reached'}`);
			// A V4 step the plan does not contain but the run played (its hand
			// beat gave way): judged as played.
			const extra = V4_BEATS.filter((id) => !P.has(id) && status[id] && status[id] !== 'not offered');
			for (const id of extra) if (!playedOk(id)) probs.push(`${id} ${status[id]} (played though not planned: ${P.why(id)})`);
			if (ls.rewardHits.length) probs.push(`reward cue in the disease window W4-01..W6-02 (+2 s): ${JSON.stringify(ls.rewardHits)}`);
			const diseasePlanned = P.ids.filter((id) => DISEASE.test(id) && P.has(id));
			if (ls.window.from === null && diseasePlanned.length) probs.push('the disease window was never entered');
			if (!diseasePlanned.length) off.push('the disease window W4-01..W6-02 (no step of it in the plan)');
			if (ls.forbidden.length) probs.push(`«Буруу» on a page: ${JSON.stringify(ls.forbidden)}`);
			const opened = status['W5-01'] || status['W5-90'] || status['W5-91'];
			if (opened && !ls.closeAt) probs.push('S5-05.pan.1 line 1 (the "what if" closes) never shown');
			if (ls.closeAt && ls.endFirst && ls.closeAt.frame > ls.endFirst.frame) probs.push(`the "what if" closed in ${ls.closeAt.step} after the end pages began (${ls.endFirst.step})`);
			if (ls.closeAt && ls.closeAt.step !== 'W8-01' && status['W8-01'] === 'done') probs.push(`the "what if" closed in ${ls.closeAt.step} (want W8-01)`);
			// END.pan.1 then the call, the call last (bio defect 3)
			const w12 = ls.pages.filter((p) => p.step === 'W12-01');
			const callHead = (TEMPLATES['V7-02.fbr.2/1'] || STRINGS['V7-02.fbr.2/1'] || '').slice(0, 12);
			const thanksHead = (STRINGS['END.pan.1/1'] || '').slice(0, 12);
			const iThanks = w12.findIndex((p) => thanksHead && p.text.includes(thanksHead));
			const iCall = w12.findIndex((p) => callHead && p.text.includes(callHead));
			if (status['W12-01'] === 'done' && (iThanks < 0 || iCall < 0 || iThanks > iCall || iCall !== w12.length - 1)) probs.push(`W12 pages not END.pan.1 -> the call (last): ${JSON.stringify(w12.map((p) => p.text.slice(0, 30)))}`);
			// the step plate per step (silent; J.21 ruling 7)
			const plateWant = { 'W4-01': 1, 'W4-02': 2, 'W4-03': 3, 'W4-04': 4, 'W6-01': 5 };
			for (const [id, n] of Object.entries(plateWant)) if (status[id] === 'done' && !(ls.plate[id] && ls.plate[id].has(n))) probs.push(`plate at ${id}: ${JSON.stringify([...(ls.plate[id] || [])])} (want ${n})`);
			// required strip notes (bio Part 4; SCRIPT 45.5 ruling 4)
			const seen = (ids, text) => ids.some((id) => ls.notes[id] && ls.notes[id].has(text));
			const need = [
				[['W3-01'], 'W3-01.note.1', status['W3-01'] === 'done'],
				[['W4-01', 'W4-02'], 'STEPV.note.1a', status['W4-02'] === 'done'],
				[['W4-01', 'W4-02'], 'STEPV.note.1b', status['W4-02'] === 'done'],
				[['W4-03'], 'V.note.4', status['W4-03'] === 'done'],
				[['W4-04'], 'V.note.19', status['W4-04'] === 'done'],
				[['W4-04'], 'NOTE.note.12', status['W4-04'] === 'done'],
				// the block page of W5-01 stands through W6-01's ring at L3
				[['W5-01', 'W6-01'], 'STEPV.note.5', status['W5-01'] === 'done'],
			];
			for (const [ids, row, on] of need) if (on && !seen(ids, STRINGS[row])) probs.push(`${row} not on the strip in ${ids.join(' / ')}`);
			if (rows.ldl.length) probs.push(`«LDL» on a page or strip: ${JSON.stringify(rows.ldl)}`);
			if (rows.latin.length) probs.push(`Latin letters in student text: ${JSON.stringify(rows.latin)}`);
			if (rows.deposit.some((d) => d.after)) probs.push(`«хуримтлал» after the first-use pair (${rows.firstUse && rows.firstUse.step}): ${JSON.stringify(rows.deposit.filter((d) => d.after))}`);
			if (rows.multi.length) probs.push(`more than one new term on a screen: ${JSON.stringify(rows.multi)}`);
			if (status['W6-01'] === 'done' && ls.takeawayNote !== STRINGS['V.note.16']) probs.push(`first strip note after V5-05.fbr.4: ${JSON.stringify(ls.takeawayNote)} (want V.note.16)`);
			// the sort, the quiz, the log
			const L = lesson.log.data;
			const sortN = Object.keys(L.sort || {}).length;
			if (status['W9-01'] === 'done' && !sortN) probs.push('no sort choice logged');
			const quizN = Object.keys(L.quiz || {}).length;
			const right = Object.values(L.quiz || {}).filter((x) => x.right).length;
			if (rep.quiz === 'vr' && status['W11-06'] === 'done' && (L.v4 || {}).score !== right) probs.push(`score ${(L.v4 || {}).score} != first-try right ${right}`);
			list.push({
				id: 'u02-v4-lesson',
				pass: !probs.length,
				detail:
					`route ${rep.route}, quiz ${rep.quiz}; steps ${want.map((id) => `${id}:${status[id] || '-'}`).join(' ')}; ` +
					`cues seen ${ls.cueSeen} (lost ${ls.cueLost}), no reward cue in W4-01..W6-02 +2 s: ${!ls.rewardHits.length}; ` +
					`"what if" closed in ${ls.closeAt ? ls.closeAt.step : '-'}; first note after V5-05.fbr.4 ${JSON.stringify(ls.takeawayNote)}; ` +
					`plate ${JSON.stringify(Object.fromEntries(Object.entries(ls.plate).map(([k, x]) => [k, [...x]])))}; ` +
					`new terms by screen [${rows.terms.join('; ')}]; «хуримтлал» first use ${rows.firstUse ? rows.firstUse.step : '-'}, before it ${rows.deposit.filter((d) => !d.after).length}; ` +
					`sort ${sortN} logged ${JSON.stringify(L.sort || {})}; quiz ${quizN} first answers ${JSON.stringify(L.quiz || {})}, score ${(L.v4 || {}).score}; habit ${(L.v4 || {}).habit}; compare ${(L.v4 || {}).compare || 0}` +
					(off.length ? `; not on this route (reported, not judged): ${off.join(', ')}` : '') +
					(extra.length ? `; played though not planned: ${extra.map((id) => `${id}:${status[id]}`).join(' ')}` : '') +
					(probs.length ? `; PROBLEMS: ${probs.join('; ')}` : ''),
				data: { status, notes: Object.fromEntries(Object.entries(ls.notes).map(([k, x]) => [k, [...x]])), pages: ls.pages.slice(-80), rewardHits: ls.rewardHits, log: { quiz: L.quiz, sort: L.sort, v4: L.v4 }, beats: rep.beats },
			});
		}
		/** Row u02-hands-lesson (the file comment of this watch; only with `hands=1`). */
		function finishHands(list) {
			const rep = v.report();
			if (!hw || !rep || !rep.hands || !rep.hands.flag) return;
			const P = visitPlan();
			const probs = [];
			const said = [];
			const recs = engine.records.filter((r) => !r.private);
			const last = (id) => recs.filter((r) => r.id === id).pop() || null;
			const gaveWay = rep.hands.failed || [];
			const L = lesson.log.data.v4 || {};
			const planned = HAND_STEPS.filter(P.has);
			const off = P.off(HAND_STEPS);
			const pagesOf = (id) => hw.pages.filter((p) => p.step === id);
			if (hw.err) probs.push(`the watch stopped at an error (${hw.err}): the row is not complete`);
			if (!rep.hands.on) probs.push('world.hands.on is not true: no hands surface, every hand beat gives way to its V4 step');
			if (!planned.length) probs.push(`hands=1 but the plan of route ${P.route} has no hand beat`);
			// (a) Reached and completed, none given way; first reached in plan order.
			const path = {};
			for (const id of planned) {
				const r = last(id);
				const st = r ? r.status : null;
				if (gaveWay.includes(id)) {
					path[id] = 'gave way';
					probs.push(`${id} gave way to its V4 step (its surface said no; record ${st || 'none'})`);
				} else if (st === 'done') {
					path[id] = 'done';
					if (r.noAction) probs.push(`${id} done without a deliberate act (UI-77)`);
				} else if (st === 'skipped') path[id] = 'skipped';
				else {
					path[id] = st || 'never reached';
					probs.push(`${id} ${st === 'not offered' ? 'not offered (its surface was not there: the V4 step stands in)' : st || 'never reached'}`);
				}
			}
			const reached = P.ids.filter((id) => ls.firstAt[id] !== undefined);
			const unordered = [];
			for (let i = 1; i < reached.length; i++) if (ls.firstAt[reached[i]] < ls.firstAt[reached[i - 1]]) unordered.push(`${reached[i]} before ${reached[i - 1]}`);
			if (unordered.length) probs.push(`steps first reached out of the plan's order: ${unordered.join(', ')}`);
			// (b) Reward cues: the two judged stretches by the cues' own times.
			const within = (t, x) => t >= x.from && t <= (x.to === null ? Infinity : x.to);
			const brief = (c) => `${c.id} (frame ${c.frame}, ${c.step})`;
			const sqHits = hw.rewards.filter((c) => hw.squeezes.some((x) => within(c.t, x)));
			const dryHits = hw.rewards.filter((c) => hw.dries.some((x) => within(c.t, x)));
			if (sqHits.length) probs.push(`reward cue between the start of H1-01's squeeze and its release: ${sqHits.map(brief).join(', ')}`);
			if (dryHits.length) probs.push(`reward cue inside H8-01 before the flow returned: ${dryHits.map(brief).join(', ')}`);
			if (ls.cueLost) probs.push(`${ls.cueLost} cue(s) of the cue log were lost between two frames: the cue check is not complete`);
			const elsewhere = hw.rewards.filter((c) => HAND_SET.has(c.step) && !sqHits.includes(c) && !dryHits.includes(c));
			const SKIP = 'left by the pause handle\'s Skip';
			// H0-01: the ball in the ring.
			if (path['H0-01'] === 'done' || path['H0-01'] === 'skipped') {
				const h0 = L.h0 || null;
				const done = path['H0-01'] === 'done';
				if (!h0 || (h0.skipped === true) === done) probs.push(`H0-01 ${path['H0-01']} but the log says ${JSON.stringify(h0)}`);
				said.push(done ? 'H0-01 done by the hand (the ball in the ring)' : `H0-01 ${SKIP} (judged: the log's skipped mark)`);
			}
			// H1-01: the squeeze and HAND.fbr.4 after every release.
			if (path['H1-01'] === 'done' || path['H1-01'] === 'skipped') {
				const h1 = L.h1 || null;
				const done = path['H1-01'] === 'done';
				const pg = pagesOf('H1-01');
				const released = hw.squeezes.filter((x) => x.to !== null && !x.left);
				const after = hw.after['H1-01'] || null;
				if (after && after.heart === true) probs.push('the copy of the heart is still active after H1-01');
				if (done) {
					if (!hw.squeezes.length) probs.push('H1-01 done but the artery was never seen shut (world.hands.heart.shutNow)');
					else if (!released.length) probs.push('H1-01 done but the artery was never seen opened again inside it');
					if (!h1 || h1.skipped !== false || h1.fell !== true) probs.push(`H1-01 done but the log says ${JSON.stringify(h1)} (want fell true, skipped false)`);
					let shown = 0;
					for (const x of released) {
						const next = hw.squeezes[hw.squeezes.indexOf(x) + 1];
						if (pg.some((p) => p.id === 'HAND.fbr.4' && p.frame >= x.toFrame && (!next || p.frame <= next.fromFrame))) shown++;
						else probs.push(`HAND.fbr.4 not shown after the release at frame ${x.toFrame}`);
					}
					said.push(`H1-01 done by the hand: ${hw.squeezes.length} squeeze(s), ${released.length} release(s), HAND.fbr.4 after ${shown} of them; log ${JSON.stringify(h1 ? { pinches: h1.pinches, early: h1.early, fell: h1.fell, floor: h1.floor, auto: h1.auto } : null)}`);
				} else {
					if (!h1 || h1.skipped !== true) probs.push(`H1-01 skipped but the log says ${JSON.stringify(h1)}`);
					said.push(`H1-01 ${SKIP} (judged: the copy away, the log's skipped mark; HAND.fbr.4 is required of a played beat only): ${hw.squeezes.length} squeeze(s) before it, the copy ${after ? (after.heart === true ? 'STILL ACTIVE' : 'away') : 'not sampled'}, lines seen ${pg.map((p) => p.id).join(' ') || 'none'}`);
				}
			}
			// H8-01: the runs, their required lines and result line.
			if (path['H8-01'] === 'done' || path['H8-01'] === 'skipped') {
				const h8 = L.h8 || null;
				const done = path['H8-01'] === 'done';
				const runs = (h8 && h8.runs) || [];
				const pg = pagesOf('H8-01');
				const lines = pg.filter((p) => p.id === 'RESC.tmpl.1');
				for (const p of lines) if (!SAVED_SET.includes(p.value)) probs.push(`RESC.tmpl.1 on screen with «${p.raw}» (want 50, 20, 15 or 10)`);
				const backs = hw.dries.filter((x) => x.back);
				const after = hw.after['H8-01'] || null;
				if (after && !after.flow) probs.push('the section\'s flow is not back after H8-01');
				if (after && after.rescue === true) probs.push('the rescue\'s tray is still active after H8-01');
				const state = after ? `the flow ${after.flow ? 'back' : 'NOT BACK'}, the tray ${after.rescue === true ? 'STILL ACTIVE' : 'away'}` : 'the state after it not sampled';
				if (done) {
					if (!backs.length) probs.push('H8-01 done but the flow was never seen to return inside it');
					if (!h8 || h8.skipped !== false) probs.push(`H8-01 done but the log says ${JSON.stringify(h8)}`);
					if (runs.length !== backs.length) probs.push(`${runs.length} run(s) logged for ${backs.length} return(s) of the flow`);
					if (lines.length !== backs.length) probs.push(`${lines.length} result line(s) RESC.tmpl.1 for ${backs.length} return(s) of the flow`);
					const told = [];
					backs.forEach((x, i) => {
						const nextDry = hw.dries[hw.dries.indexOf(x) + 1];
						const seg = pg.filter((p) => p.frame >= x.back.frame && (!nextDry || p.frame < nextDry.fromFrame));
						const need = ['RESC.fbr.2', 'RESC.fbr.3'].filter((id) => !seg.some((p) => p.id === id));
						for (const id of need) probs.push(`${id} not shown after run ${i + 1} (the flow back at frame ${x.back.frame})`);
						const line = seg.find((p) => p.id === 'RESC.tmpl.1');
						const run = runs[i] || null;
						if (!line) probs.push(`no result line RESC.tmpl.1 after run ${i + 1}`);
						else {
							if (run && run.saved !== line.value) probs.push(`run ${i + 1}: the result line says ${line.raw}, the log ${run.saved}`);
							const byCall = run ? SAVED_BY_WAIT[run.waitMin] : undefined;
							if (byCall !== undefined && byCall !== line.value) probs.push(`run ${i + 1}: help called after ${run.waitMin} min but the result line says ${line.raw} (bio A.3: ${byCall})`);
							if (i > 0) {
								const nextPage = pg[pg.indexOf(line) + 1];
								if (!nextPage || nextPage.id !== 'RESC.fbr.7') probs.push(`RESC.fbr.7 does not follow the replay's result directly (next: ${nextPage ? nextPage.id : 'none'})`);
							}
						}
						told.push(`run ${i + 1} (${x.back.bySurface ? 'the hands\' work by the surface\'s own skip(), driver hs=world' : 'by the hand'}; called after ${run ? run.waitMin : '?'} min): RESC.fbr.2 and RESC.fbr.3 ${need.length ? 'MISSING' : 'shown'}, result line ${line ? line.raw : 'NONE'}${i > 0 ? ', then RESC.fbr.7' : ''}`);
					});
					said.push(`H8-01 done: ${told.join('; ') || 'no run'}; ${state}`);
				} else {
					if (!h8 || h8.skipped !== true) probs.push(`H8-01 skipped but the log says ${JSON.stringify(h8)}`);
					said.push(`H8-01 ${SKIP} (judged: the section reopened, the tray away, the log's skipped mark; a result line only where one was shown): ${state}, ${lines.length} result line(s) before it, lines seen ${pg.map((p) => p.id).join(' ') || 'none'}`);
				}
			}
			// HT-01: the counts and the lines at every result.
			if (path['HT-01'] === 'done' || path['HT-01'] === 'skipped') {
				const ht = L.ht || null;
				const done = path['HT-01'] === 'done';
				const runs = (ht && ht.runs) || [];
				const pg = pagesOf('HT-01');
				for (const p of pg) if (p.id === 'TWIN.tmpl.1' && !TWIN_SET.includes(p.value)) probs.push(`TWIN.tmpl.1 on screen with «${p.raw}» (want 11, 9, 7 or 5)`);
				const judge = (r, who) => {
					if (!TWIN_SET.includes(r.kA) || !TWIN_SET.includes(r.kB)) {
						probs.push(`${who}: counts ${r.kA} / ${r.kB} are not from 11, 9, 7, 5`);
						return;
					}
					if ((r.hA > r.hB && r.kA > r.kB) || (r.hB > r.hA && r.kB > r.kA)) probs.push(`${who}: the group with MORE healthy habits has the higher count (${r.hA} / ${r.hB} habits -> ${r.kA} / ${r.kB})`);
					if (TWIN_SET[r.hA] !== r.kA || TWIN_SET[r.hB] !== r.kB) probs.push(`${who}: ${r.hA} / ${r.hB} habits -> ${r.kA} / ${r.kB}, not the fixed counts of D-059 (0 to 3 habits: 11, 9, 7, 5)`);
				};
				hw.results.forEach((r, i) => judge(r, `lab result ${i + 1}`));
				runs.forEach((r, i) => judge(r, `logged run ${i + 1}`));
				const told = [];
				hw.results.forEach((r, i) => {
					const next = hw.results[i + 1];
					const seg = pg.filter((p) => p.frame >= r.frame && (!next || p.frame < next.frame));
					const own = seg.filter((p) => TWIN_RESULT_ROWS.has(p.id));
					const between = own.length ? seg.indexOf(own[0]) : seg.length;
					const want = r.kA !== r.kB ? [r.kA, r.kB] : [r.kA];
					// (A line shown again after a line in between counts once.)
					const shown = seg.filter((p) => p.id === 'TWIN.tmpl.1').map((p) => p.value).filter((x, k, a) => k === 0 || x !== a[k - 1]);
					if (!own.length || own[0].id !== 'TWIN.tmpl.1') probs.push(`result ${i + 1}: its first line is ${own.length ? own[0].id : 'none'} (want TWIN.tmpl.1 first)`);
					// A result the student ran on from may have been cut short: a prefix is enough there.
					else if (next ? shown.length > want.length || shown.some((x, k) => x !== want[k]) : shown.join() !== want.join()) probs.push(`result ${i + 1}: TWIN.tmpl.1 showed ${shown.join(', ')} for the lab's ${want.join(', ')}`);
					told.push(`result ${i + 1} (${r.bySurface ? 'the lab\'s own skip()' : 'pulled by the hand'}): ${r.hA} / ${r.hB} habits -> ${r.kA} / ${r.kB}, TWIN.tmpl.1 ${own.length && own[0].id === 'TWIN.tmpl.1' ? 'first' : 'NOT FIRST'} (${shown.join(', ') || 'none'})${between ? `, ${between} line(s) in between before it: ${seg.slice(0, between).map((p) => p.id).join(' ')}` : ''}`);
				});
				const after = hw.after['HT-01'] || null;
				if (after && after.twin === true) probs.push('the twin lab still stands after HT-01');
				const state = after ? `the lab ${after.twin === true ? 'STILL STANDS' : 'away'} (${after.place})` : 'the state after it not sampled';
				if (done) {
					const pan2 = pg.find((p) => p.id === 'TWIN.pan.2');
					const first = hw.pullAt ? hw.pullAt.frame : hw.results.length ? hw.results[0].frame : null;
					if (!pan2) probs.push('TWIN.pan.2 never shown');
					else if (first !== null && pan2.frame >= first) probs.push(`TWIN.pan.2 first shown at frame ${pan2.frame}, not before the pull (frame ${first})`);
					if (!hw.results.length) probs.push('HT-01 done but the lab gave no result inside it');
					if (!ht || ht.skipped !== false) probs.push(`HT-01 done but the log says ${JSON.stringify(ht)}`);
					if (runs.length !== hw.results.length) probs.push(`${runs.length} run(s) logged for ${hw.results.length} result(s) of the lab`);
					if (!runs.some((r) => r.hA + r.hB >= 1)) probs.push('HT-01 done without a run that had a chip on a twin');
					const byLab = hw.results.some((r) => r.bySurface);
					said.push(`HT-01 done${byLab ? ' (the hands\' work by the lab\'s own skip(), driver hs=world)' : ' by the hand'}: TWIN.pan.2 ${pan2 ? `at frame ${pan2.frame}` : 'NEVER'}, the lab past its set-up at frame ${first}; ${told.join('; ') || 'no result'}; ${state}`);
				} else {
					if (!ht || ht.skipped !== true) probs.push(`HT-01 skipped but the log says ${JSON.stringify(ht)}`);
					said.push(`HT-01 ${SKIP} (judged: the lab away, the log's skipped mark, the lines of a run the lab finished itself; TWIN.pan.2 is required before a pull only): ${told.join('; ') || 'no result of the lab (nothing to show)'}; ${state}`);
				}
			}
			// H5-01 / H6-01 / H7-01 (T-012): the beat reached and completed in plan
			// order (above), its required lines, no reward cue inside it.
			const REW_IN = (id) => hw.rewards.filter((c) => c.step === id);
			const beatRow = (id, rowId, what, judge, judgeAny) => {
				if (!P.has(id)) {
					list.push({ id: rowId, pass: true, detail: `not on this route (reported, not judged): ${id} (${P.why(id)})`, data: { planned: false } });
					return;
				}
				const bp = [];
				const st = path[id];
				const pg = pagesOf(id);
				const ids = pg.map((x) => x.id);
				const done = st === 'done';
				if (st !== 'done' && st !== 'skipped') bp.push(`${id} ${st || 'never reached'}`);
				const rw = REW_IN(id);
				if (rw.length) bp.push(`reward cue inside ${id}: ${rw.map(brief).join(', ')}`);
				const idx = reached.indexOf(id);
				const prevHand = reached.slice(0, Math.max(idx, 0)).filter((x) => HAND_SET.has(x)).pop();
				const said2 = [];
				if (done) judge(bp, pg, ids, said2);
				else said2.push(`${id} ${SKIP}: required lines are those of a played beat only; lines seen ${ids.join(' ') || 'none'}`);
				if (judgeAny && (done || st === 'skipped')) judgeAny(bp, pg, ids, said2, done);
				list.push({
					id: rowId,
					pass: !bp.length,
					detail: `${what}: ${id} ${st}${prevHand ? ` after ${prevHand}` : ''} in plan order; ${said2.join('; ')}; reward cues inside it: ${rw.length}; ${pg.length} page(s) of it seen` + (bp.length ? `; PROBLEMS: ${bp.join('; ')}` : ''),
					data: { step: id, status: st, pages: pg.map((x) => x.id), rewards: rw },
				});
			};
			const noteSeen = (id, key) => !!(ls.notes[id] && ls.notes[id].has(STRINGS[key]));
			beatRow('H5-01', 'u02-hands-white', 'be the white cell', (bp, pg, ids, said2) => {
				if (!ids.length) bp.push('no page of the beat seen');
				else if (ids[ids.length - 1] !== 'WCEL.fbr.7') bp.push(`the last line of H5-01 is ${ids[ids.length - 1]} (want WCEL.fbr.7 last)`);
				if (ids.includes('WCEL.fbr.7') && ids.indexOf('WCEL.fbr.7') !== ids.lastIndexOf('WCEL.fbr.7') && ids.lastIndexOf('WCEL.fbr.7') !== ids.length - 1) bp.push('WCEL.fbr.7 shown again before the end');
				said2.push(`WCEL.fbr.7 ${ids[ids.length - 1] === 'WCEL.fbr.7' ? 'last' : 'NOT last'} of ${ids.length} page(s)`);
			});
			beatRow('H6-01', 'u02-hands-time', 'time wheel, measure, wipe', (bp, pg, ids, said2) => {
				const vals = pg.filter((x) => x.id === 'TIME.tmpl.1').map((x) => x.raw);
				// Played by the hand: the readings and the wipe. Left to the surface's own
				// skip() (driver hs=world): the lines it owes (TIME.fbr.2, .3, the term).
				const played = ids.includes('TIME.tmpl.1') || ids.includes('TIME.cap.3');
				if (!played) {
					for (const id of ['TIME.fbr.2', 'TIME.fbr.3', 'TIME.pan.2']) if (!ids.includes(id)) bp.push(`${id} (owed by the beat's skip) not shown`);
					said2.push(`the hands' work by the surface's own skip(), driver hs=world: readings and the wipe lines are required of a played beat only (not proven here); lines seen ${ids.join(' ')}`);
					return;
				}
				const want = ['3,0', '3,0', '0,8'];
				const got = vals.map((x) => x.replace(/\./, ','));
				// The readings in order, each of 25 / 45 / 65 (a «Дахин» may repeat the set: a prefix test per set).
				// One reading per wheel stop (25, 45, 65), equal values kept: never merged.
				const okSet = got.length >= 3 && want.every((x, k) => got[k] === x);
				if (!okSet) bp.push(`TIME.tmpl.1 readings ${JSON.stringify(vals)} (want «3,0», «3,0», «0,8» in order, one per stop)`);
				// TIME.fbr.5 stands only after a real wipe (with hs=world the surface ends the beat without one).
				const i5 = ids.indexOf('TIME.fbr.5');
				const i6 = ids.indexOf('TIME.fbr.6');
				if (i5 >= 0 && i6 < 0) bp.push('TIME.fbr.5 shown but TIME.fbr.6 never after it');
				if (i5 >= 0 && i6 >= 0 && i6 < i5) bp.push('TIME.fbr.6 shown before TIME.fbr.5');
				if (i5 < 0) said2.push('no wipe happened (TIME.fbr.5 not shown): .5 then .6 required after a real wipe only');
				said2.push(`readings ${JSON.stringify(vals)}, TIME.fbr.5 at page ${i5 + 1}, TIME.fbr.6 at page ${i6 + 1}`);
			});
			beatRow('H7-01', 'u02-hands-platelets', 'be the platelets', (bp, pg, ids, said2) => {
				for (const id of ['PLAT.cap.1', 'PLAT.fbr.4', 'PLAT.fbr.9', 'PLAT.fbr.10']) if (!ids.includes(id)) bp.push(`${id} not shown`);
				const f = (id) => ids.indexOf(id);
				if (f('PLAT.fbr.4') >= 0 && f('PLAT.fbr.9') >= 0 && f('PLAT.fbr.9') < f('PLAT.fbr.4')) bp.push('PLAT.fbr.9 before PLAT.fbr.4');
				if (f('PLAT.fbr.10') >= 0 && f('PLAT.fbr.9') >= 0 && f('PLAT.fbr.10') < f('PLAT.fbr.9')) bp.push('PLAT.fbr.10 before PLAT.fbr.9');
				if (!noteSeen('H7-01', 'V.note.16')) bp.push('V.note.16 not on the strip in H7-01');
				said2.push(`PLAT lines seen ${ids.filter((x) => /^PLAT\./.test(x)).join(' ')}; V.note.16 ${noteSeen('H7-01', 'V.note.16') ? 'on the strip' : 'MISSING'}`);
			});
			// ── T-013 (D-063; V6-OWNER-TRY-1 section 5): H2-01, H4-01, H7+ and H9-01 ──
			const X3 = hw.x;
			const iof = (ids, id) => ids.indexOf(id);
			beatRow(
				'H2-01',
				'u02-hands-ride',
				'the scout ride (stands for W3-01)',
				(bp, pg, ids, said2) => {
					const R = X3.ride || null;
					const iLog = iof(ids, 'RIDE.cap.1');
					const i9 = iof(ids, 'RIDE.fbr.9');
					if (iLog < 0) bp.push('RIDE.cap.1 (the log) never shown');
					if (i9 < 0) bp.push('RIDE.fbr.9 (the answer) never shown');
					if (iLog >= 0 && i9 >= 0 && i9 < iLog) bp.push('the answer RIDE.fbr.9 stands before the log RIDE.cap.1');
					const f9 = pg.find((p) => p.id === 'RIDE.fbr.9');
					if (R && R.logFrame !== null && f9 && f9.frame < R.logFrame) bp.push(`RIDE.fbr.9 at frame ${f9.frame} before the log phase (frame ${R.logFrame})`);
					const opt = R ? R.option : null;
					if (opt === 'A') {
						if (!ids.includes('RIDE.fbr.5')) bp.push('option A (no white cell) but RIDE.fbr.5 never shown');
						else if (i9 >= 0 && iof(ids, 'RIDE.fbr.5') < i9) bp.push('RIDE.fbr.5 stands before the answer RIDE.fbr.9 (it belongs in the log sentences after it)');
						if (ids.includes('RIDE.fbr.4')) bp.push('option A but RIDE.fbr.4 (the white cell met) shown');
						if (noteSeen('H2-01', 'RIDE.note.1')) bp.push('option A but RIDE.note.1 (a white cell added) on the strip');
					} else if (opt === 'B') {
						if (!noteSeen('H2-01', 'RIDE.note.1')) bp.push('option B (a white cell added) but RIDE.note.1 never on the strip');
						if (ids.includes('RIDE.fbr.5')) bp.push('option B but RIDE.fbr.5 (none met) shown');
					} else bp.push(`ride option unknown (${opt})`);
					said2.push(`option ${opt}; lines ${ids.filter((x) => /^RIDE\./.test(x)).join(' ')}; log phase at frame ${R ? R.logFrame : '-'}, answer at frame ${R ? R.answerFrame : '-'}; ticked ${R ? R.ticked : '-'}`);
				},
				(bp, pg, ids, said2) => {
					const i6 = iof(ids, 'RIDE.fbr.6');
					const speed = ids.map((x, i) => (/^RIDE\.fbr\.(7|9|10)$/.test(x) ? i : -1)).filter((i) => i >= 0);
					if (i6 < 0) bp.push('RIDE.fbr.6 (the wall does not move) never shown');
					else if (speed.length && Math.min(...speed) < i6) bp.push(`a speed line (${ids[Math.min(...speed)]}) stands before RIDE.fbr.6`);
					if (!ids.includes('RIDE.fbr.9')) bp.push('RIDE.fbr.9 never shown (owed under Skip too)');
					said2.push(`RIDE.fbr.6 at page ${i6 + 1} before the first speed line at page ${speed.length ? Math.min(...speed) + 1 : '-'}`);
				},
			);
			if (P.has('H2-01')) {
				const R = X3.ride || null;
				const pb = [];
				let det;
				if (!R || !R.moving) det = `NOT PROVEN IN THIS RUN: the ride never moved while the beat was watched (${R ? R.samples : 0} samples; states ${R ? [...R.states].join('/') : 'none'}): the beat was left before the motion. The dev row ride-hands-still (xr dev=hands-ride) judges it`;
				else {
					if (R.handsOn) pb.push(`the hands layer was ON in ${R.handsOn} moving samples`);
					if (R.stillFlag) pb.push(`the ride said "still" in ${R.stillFlag} moving samples`);
					if (R.layerOn) pb.push(`layer.enabled in ${R.layerOn} moving samples`);
					if (R.live.length) pb.push(`aimable world targets live while moving: ${JSON.stringify(R.live.slice(0, 3))}`);
					if (R.p0 !== null && R.p1 > R.p0) pb.push(`${R.p1 - R.p0} haptic pulse(s) during the motion`);
					if (R.p0 === null) pb.push('the layer gave no pulse count');
					det = `${R.moving} moving samples (${[...R.states].join('/')}): 0 aimable targets ${R.live.length ? 'NO' : 'yes'}, hands layer on ${R.handsOn}, pulses ${R.p0 === null ? '?' : R.p1 - R.p0}`;
				}
				list.push({ id: 'ride-hands-still', pass: !pb.length, detail: det + (pb.length ? `; PROBLEMS: ${pb.join('; ')}` : ''), data: { ride: R ? { ...R, states: [...R.states], phases: [...R.phases] } : null } });
			}
			beatRow(
				'H4-01',
				'u02-hands-release',
				'the release test (stands for W4-02)',
				(bp, pg, ids, said2) => {
					const Q = X3.rel || null;
					const i1 = iof(ids, 'RELS.cap.1');
					const i3 = iof(ids, 'RELS.cap.3');
					if (i1 < 0) bp.push('RELS.cap.1 never shown');
					if (i3 < 0) bp.push('RELS.cap.3 never shown');
					if (i1 >= 0 && i3 >= 0 && i3 < i1) bp.push('RELS.cap.3 stands before RELS.cap.1');
					const i2 = iof(ids, 'RELS.fbr.2');
					const j3 = iof(ids, 'RELS.fbr.3');
					if (i2 < 0 || j3 < 0) bp.push(`RELS.fbr.2 / .3 not both shown (${i2 + 1} / ${j3 + 1})`);
					else if (j3 < i2) bp.push('RELS.fbr.3 before RELS.fbr.2');
					// bio D-2: on route=hands the step opens with V4-02.cap.3 before EFRT.fbr.3.
					if (rep.route === 'hands') {
						const iv = iof(ids, 'V4-02.cap.3');
						const ie = iof(ids, 'EFRT.fbr.3');
						if (iv < 0) bp.push('V4-02.cap.3 never shown (route hands opens H4-01 with it)');
						else if (ie >= 0 && iv > ie) bp.push('EFRT.fbr.3 stands before V4-02.cap.3');
					}
					// bio D-4: RELS.note.3 on RELS.fbr.1.
					if (!STRINGS['RELS.note.3']) bp.push('RELS.note.3 not in the strings');
					else if (ids.includes('RELS.fbr.1') && !X3.rels3) bp.push('RELS.note.3 not on the strip with RELS.fbr.1');
					if (!Q) bp.push('the release surface was never sampled active in H4-01');
					else {
						if (Q.backward) bp.push(`the dial went backward ${Q.backward} time(s)`);
						if (Q.outside) bp.push(`the age left 15..25 in ${Q.outside} sample(s)`);
						if (Q.ages.length && Math.abs(Q.ages[0] - 15) > 1e-6) bp.push(`the age began at ${Q.ages[0]} (want 15)`);
						if (Q.ageLast === null || Math.abs(Q.ageLast - 25) > 1e-6) bp.push(`the age ended at ${Q.ageLast} (want 25)`);
						const played = Q.result ? Q.result.played : [false, false];
						const tally = (p) => {
							let cross = 0;
							let leaves = 0;
							let stays = 0;
							for (const f of Q.fates[p].values()) {
								if (f !== LDL_FATE.pass) cross++;
								if (f === LDL_FATE.leaves) leaves++;
								if (f === LDL_FATE.stays) stays++;
							}
							return { n: Q.fates[p].size, cross, leaves, stays };
						};
						const told = [];
						for (const p of [0, 1]) {
							const t = tally(p);
							const e = LDL_RELEASE.fates[p];
							told.push(`${p ? 'patch' : 'beside'} ${t.cross}/${t.leaves}/${t.stays} of ${t.n} seen`);
							if (t.cross > e.cross || t.leaves > e.leaves || t.stays > e.stays) bp.push(`${p ? 'patch' : 'beside'}: fates ${t.cross}/${t.leaves}/${t.stays} exceed the fixed ${e.cross}/${e.leaves}/${e.stays}`);
							if (played[p] && t.n >= LDL_RELEASE.dots && (t.cross !== e.cross || t.leaves !== e.leaves || t.stays !== e.stays)) bp.push(`${p ? 'patch' : 'beside'}: all ${t.n} dots seen with fates ${t.cross}/${t.leaves}/${t.stays} (want ${e.cross}/${e.leaves}/${e.stays})`);
							if (played[p] && t.n < LDL_RELEASE.dots) told.push(`(only ${t.n} of ${LDL_RELEASE.dots} dots sampled: exact counts unproven here)`);
						}
						const clockOk = [...Q.clocks].includes('model') || [...(X3.strip && X3.strip['H4-01'] ? X3.strip['H4-01'] : [])].some((v) => v.includes(STRINGS['STRIP.fld.time.8']));
						if (!clockOk && (played[0] || played[1]) && !(Q.result && Q.result.skipped)) bp.push(`the clock label «${STRINGS['STRIP.fld.time.8']}» never on the strip in H4-01 (clocks ${[...Q.clocks].join('/')})`);
						said2.push(`fates cross/leaves/stays: ${told.join(', ')}; dial ${Q.ages[0]} -> ${Q.ageLast}, ${Q.backward} backward; clocks ${[...Q.clocks].join('/')}`);
					}
				},
			);
			beatRow(
				'H7-01',
				'u02-hands-threads',
				'the clot built in threads (H7+)',
				(bp, pg, ids, said2) => {
					const T = X3.thr || null;
					const opened = !!(T && T.openFrame !== null);
					const expectW = (c) => (Math.round(0.75 * Math.sqrt(Math.max(0, 1 - c)) * 10) / 10).toFixed(1).replace('.', ',');
					const ALLOWED = ['0,6', '0,5', '0,4', '0,3'];
					if (T) {
						for (const s of T.shown) {
							if (!ALLOWED.includes(s.text)) bp.push(`width plate «${s.text}» at frame ${s.frame} (allowed ${ALLOWED.join(' ')})`);
							else if (s.text !== expectW(s.closed)) bp.push(`width plate «${s.text}» at frame ${s.frame} with the clot ${s.closed} closed (computed «${expectW(s.closed)}»)`);
							if (s.skipped) bp.push(`width plate «${s.text}» after a skip (frame ${s.frame})`);
						}
						const seq = T.shown.map((s) => ALLOWED.indexOf(s.text));
						for (let i = 1; i < seq.length; i++) if (seq[i] >= 0 && seq[i - 1] >= 0 && seq[i] < seq[i - 1]) bp.push(`the widths run back up: ${T.shown.map((s) => s.text).join(' ')}`);
						if (T.plateAfterSkip) bp.push(`${T.plateAfterSkip} sample(s) with a width plate after the skip`);
						if (T.avail.length) bp.push(`width.available stayed true after the skip (${T.avail.length} samples)`);
						if (T.fast.length) bp.push(`a «{R}× хурдан» strip value while the threads stood: ${JSON.stringify(T.fast.slice(0, 2))}`);
						if (T.skipFrame !== null) {
							const late = pg.filter((p) => p.id === 'TIME.tmpl.1' && p.frame > T.skipFrame);
							if (late.length) bp.push(`TIME.tmpl.1 shown after the skip (${late.map((p) => p.raw).join(', ')})`);
						}
						if (T.on) {
							const sv = X3.strip && X3.strip['H7-01'] ? [...X3.strip['H7-01']] : [];
							if (!sv.some((v) => v.includes(STRINGS['STRIP.fld.time.8']))) bp.push(`the clock «${STRINGS['STRIP.fld.time.8']}» never on the strip while the threads were on`);
							// bio D-1: FIBR.note.3 under the model clock; NOTE.note.21 only after PLAT.fbr.4.
							if (!X3.f3) bp.push('FIBR.note.3 never on the strip while the threads were on');
							const pf4 = pg.find((p) => p.id === 'PLAT.fbr.4');
							if (X3.n21 !== undefined && (!pf4 || X3.n21 < pf4.frame)) bp.push(`NOTE.note.21 (names «бүлэн») on the strip at frame ${X3.n21}, before PLAT.fbr.4 (${pf4 ? `frame ${pf4.frame}` : 'never shown'})`);
							// bio D-3: NOTE.note.6 with a computed KF after the first thread.
							if (T.formedFirst !== undefined) {
								if (!X3.n6) bp.push(`NOTE.note.6 never on the strip after the first thread (notes seen in H7-01: ${JSON.stringify([...(ls.notes['H7-01'] || [])])})`);
								else if (X3.n6.frame < T.formedFirst) bp.push(`NOTE.note.6 at frame ${X3.n6.frame} before the first thread (frame ${T.formedFirst})`);
								else if (!(Number(String(X3.n6.kf).replace(/[\s\u00A0]/g, '').replace(',', '.')) > 1)) bp.push(`NOTE.note.6 KF «${X3.n6.kf}» is not a computed number above 1`);
							}
						}
					} else bp.push('the platelets surface was never sampled active in H7-01');
					// The widths the lesson shows (TIME.tmpl.1 lines) are the same four numbers.
					const vals = pg.filter((p) => p.id === 'TIME.tmpl.1').map((p) => String(p.raw).replace('.', ','));
					for (const v of vals) if (!ALLOWED.includes(v) && v !== '0,8' && v !== '3,0') bp.push(`TIME.tmpl.1 with «${v}»`);
					if (opened) {
						for (const id of ['FIBR.cap.1', 'FIBR.cap.2', 'CLOT.fbr.1']) if (!ids.includes(id)) bp.push(`${id} not shown though the threads opened`);
					}
					const iF = iof(ids, 'FIBR.cap.1');
					const firstBul = pg.findIndex((p) => p.bul);
					const firstFib = pg.findIndex((p) => p.fibrin);
					const pF = pg.findIndex((p) => p.id === 'FIBR.cap.1');
					if (pF >= 0 && firstBul >= 0 && firstBul < pF) bp.push(`«бүлэн» used (${pg[firstBul].id}) before FIBR.cap.1`);
					if (pF >= 0 && firstFib >= 0 && firstFib < pF) bp.push(`«фибрин» used (${pg[firstFib].id}) before FIBR.cap.1 introduces it`);
					if (iF < 0 && !opened) said2.push('the threads never opened in this run (the beat was left by the surface skip before them): FIBR lines, plate and strip are judged only where they appeared');
					said2.push(`widths shown ${T ? T.shown.map((s) => s.text).join(' ') || 'none' : '-'}; lines ${ids.filter((x) => /^(FIBR|CLOT|TIME)\./.test(x)).join(' ') || 'none'}; stages ${T ? T.stages : '-'}, threads on in ${T ? T.on : 0} of ${T ? T.samples : 0} samples`);
				},
			);
			beatRow(
				'H9-01',
				'u02-hands-bench',
				'the habit bench (stands for HT-01)',
				(bp, pg, ids, said2) => {
					const B = X3.bench || null;
					if (path['HT-01'] !== undefined || ls.firstAt['HT-01'] !== undefined) bp.push('HT-01 was reached on the same route as H9-01');
					const labBy = X3.twinBy || {};
					if (Object.keys(labBy).length) bp.push(`the world's twin lab was active in ${JSON.stringify(labBy)} (the bench never stands with it)`);
					for (const id of ['TWIN.pan.2', 'RND2.fbr.3', 'RND2.fbr.4']) if (!ids.includes(id)) bp.push(`${id} not shown`);
					if (!B) {
						bp.push('the bench was never sampled active in H9-01');
						return;
					}
					if (B.putBack) bp.push(`${B.putBack} token(s) went back ON the board (tokens only come off)`);
					if (B.alcohol) bp.push(`an alcohol token on the board: ${B.tokens.join(' ')}`);
					if (B.tokens && B.tokens.length !== 9) bp.push(`${B.tokens.length} tokens (want 9)`);
					if (B.nextChecked && B.nextNotReady) bp.push(`NEXT has no target in ${B.nextNotReady} of ${B.nextChecked} samples (NEXT must be reachable at every wait)`);
					if (B.pocketMax > 1) bp.push(`pocket holds ${B.pocketMax} (keep ONE)`);
					const HABITS = [0, 2, 5];
					const TWIN_SET3 = [11, 9, 7, 5];
					if (!B.result) bp.push('the bench never gave a result (no pull seen)');
					else {
						const f = B.result.facts;
						const hOff = HABITS.filter((i) => B.result.board[i] === 0).length;
						if (f.habits !== hOff) bp.push(`counts from habits ${f.habits} but the habit tokens off are ${hOff}`);
						if (f.kA !== 11) bp.push(`twin A count ${f.kA} (want 11)`);
						if (f.kB !== TWIN_SET3[hOff]) bp.push(`twin B count ${f.kB} with ${hOff} habit token(s) off (want ${TWIN_SET3[hOff]})`);
						const L9 = L.h9 || null;
						if (!L9) bp.push('no v4.h9 in the log');
						else if (L9.kB !== f.kB || L9.habits !== f.habits) bp.push(`the log ${JSON.stringify(L9)} differs from the bench's facts ${JSON.stringify(f)}`);
						said2.push(`tokens off ${f.off} (habits ${hOff}), counts ${f.kA} / ${f.kB}, kept ${B.kept === null || B.kept === 0 ? 'none (optional)' : B.kept}, log ${JSON.stringify(L9)}`);
					}
					said2.push(`board samples ${B.samples}; asks seen ${[...B.ask].join(' ') || 'none'}; NEXT targetable in ${B.nextChecked - B.nextNotReady} of ${B.nextChecked}`);
				},
			);
			// The way on at every ask (V5_WAY): pointed at in ~3 s, the Skip chip in ~11 s.
			{
				const eps = X3.way ? X3.way.eps : [];
				const dawdle = String(new URLSearchParams(location.search).get('hs') || '').split(/[:,]/).includes('dawdle');
				const wb = [];
				const long = eps.filter((e) => e.dur !== null && e.dur >= 3.5);
				const chipLong = eps.filter((e) => e.dur !== null && e.dur >= 11.5);
				for (const e of long) if (e.pointS === null || e.pointS > 3.5) wb.push(`${e.key}: pointed at ${e.pointS === null ? 'never' : `${e.pointS} s`} of ${r3(e.dur)} s`);
				for (const e of chipLong) if (e.chipS === null || e.chipS > 11.5) wb.push(`${e.key}: Skip chip ${e.chipS === null ? 'never' : `${e.chipS} s`} of ${r3(e.dur)} s`);
				const newBeats = ['H2-01', 'H4-01', 'H9-01'].filter((id) => P.has(id));
				if (dawdle) for (const id of newBeats) if (!eps.some((e) => e.step === id && e.dur >= 3.5)) wb.push(`hs=dawdle but no ask of ${id} lasted 3.5 s (the stand-in did not wait there)`);
				// REPORT-ONLY (QA 2026-12-14): the driver acts after reading (about 5 s) and an
				// episode starts when the module's ask is set, which can be a page before the line
				// that asks (RELS.cap.1 before RELS.cap.3), so a late pointer cannot be told from an
				// early page here. The observations are listed; the ~3 s / ~11 s limits of H2 / H4 /
				// H9 need a student stand-in that waits at the asking line (hs=dawdle covers H1 / H5-H7 /
				// H8 / HT only): a device check or a follow-up driver.
				list.push({
					id: 'u02-hands-way',
					pass: true,
					detail: `REPORT-ONLY, NOT PROVEN: ${eps.length} ask episode(s) of the new beats' world parts and H5-H7 (${[...new Set(eps.map((e) => e.key.split(':').slice(0, 2).join(':')))].join(', ') || 'none'}); ${long.length} lasted >= 3.5 s (judged for the pointing), ${chipLong.length} >= 11.5 s (judged for the Skip chip); ${dawdle ? 'hs=dawdle on' : 'NO hs=dawdle: the driver acts at once, so few asks last long; run with hs=world:dawdle for the judged case'}` + (wb.length ? `; OBSERVED (not judged): ${wb.length} episode(s) with no pointer / chip by the limit: ${wb.slice(0, 6).join('; ')}` : ''),
					data: { episodes: eps.map((e) => ({ key: e.key, dur: e.dur === null ? null : r3(e.dur), pointS: e.pointS, chipS: e.chipS })).slice(0, 80) },
				});
			}
			const windows = `${hw.squeezes.length} squeeze(s) of H1-01, ${hw.dries.length} stretch(es) of H8-01 with the flow not back`;
			list.push({
				id: 'u02-hands-lesson',
				pass: !probs.length,
				detail:
					`route ${rep.route}, hands=1, surface ${rep.hands.on ? 'on' : 'OFF'}; hand beats of the plan ${planned.map((id) => `${id}:${path[id]}`).join(' ') || 'none'}` +
					(off.length ? `; not on this route (reported, not judged): ${off.join(', ')}` : '') +
					`; ${reached.length} steps first reached in ${unordered.length ? 'ANOTHER order than' : ''} the plan's order (${reached.filter((id) => HAND_SET.has(id)).join(' < ')}); ` +
					`${said.join('; ')}; ` +
					`reward cues (${REWARD_CUES.join(', ')}): ${hw.rewards.length} in the run, ${sqHits.length + dryHits.length} inside the judged stretches (${windows}); elsewhere inside a hand beat (reported): ${elsewhere.length ? elsewhere.map(brief).join(', ') : 'none'}; ` +
					`cues heard while a hand beat was the step ${JSON.stringify(hw.heard)}` +
					(probs.length ? `; PROBLEMS: ${probs.join('; ')}` : ''),
				data: { path, gaveWay, after: hw.after, squeezes: hw.squeezes, dries: hw.dries, pullAt: hw.pullAt, results: hw.results, pages: hw.pages.slice(0, 300), rewards: hw.rewards.slice(0, 60), log: { h0: L.h0, h1: L.h1, h8: L.h8, ht: L.ht } },
			});
		}
		return {
			sample(ctx) {
				sampleFar(ctx);
				sampleStrip(ctx);
				sampleW7(ctx);
				sampleWall(ctx);
				sampleV4(ctx);
				sampleV4Lesson(ctx);
				if (w.place !== zoomPlace) {
					zoomPlace = w.place;
					readZoom();
				}
			},
			page(ctx) {
				if (!quiet(ctx)) return;
				bodyClear(ctx);
				farAngles(ctx);
			},
			sideRedraw(ctx, kind, h, rep) {
				if (h === stage.sideStrip) {
					text.redraws.strip++;
					for (const f of rep.fit || []) {
						text.lines++;
						if (f.id === 'note' && !f.fits && text.stripOver.length < 20) text.stripOver.push({ step: ctx.step, rows: f.rows, text: f.text });
					}
					const bottom = rep.stripDeg ? rep.stripDeg.bottom : null;
					if (bottom !== null && bottom < BODY_UI.strip.bottom - 0.05 && text.stripLow.length < 20) text.stripLow.push({ step: ctx.step, bottom });
					return;
				}
				text.redraws.card++;
				text.lines += (rep.fit || []).length;
				for (const id of rep.overflow || []) if (text.overflow.length < 20) text.overflow.push({ step: ctx.step, page: kind, id, fit: (rep.fit || []).filter((f) => f.id === id) });
				for (const l of rep.long || []) text.long.set(`${l.id} ${l.text}`, { step: ctx.step, rows: l.rows });
				if (rep.compact) text.compact.add(`${ctx.step} ${kind}`);
				const cd = rep.cardDeg;
				if (cd && (cd.top > BODY_UI.card.topMax + 0.05 || cd.bottom < BODY_UI.card.bottom - 0.05) && text.cardOut.length < 20) text.cardOut.push({ step: ctx.step, page: kind, top: cd.top, bottom: cd.bottom });
			},
			stripContents() {
				return [...strp.contents.values()];
			},
			finish(list) {
				readZoom();
				finishWall(list);
				finishV4(list);
				finishV4Lesson(list);
				try {
					finishHands(list);
				} catch (err) {
					list.push({ id: 'u02-hands-lesson', pass: false, detail: `the audit row itself failed: ${err && err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : err}` });
				}
				const changes = [...zoom.values()].sort((a, b) => a.t - b.t);
				const checkedDir = changes.filter((e) => e.dir);
				const over = checkedDir.filter((e) => !e.dir.ok);
				list.push({
					id: 'u02-zoom-anchor',
					pass: changes.length > 0 && !over.length,
					detail:
						`${changes.length} level changes (${changes.map((e) => `${e.from}>${e.to}`).join(' ')}), ${checkedDir.length} with a direction rule` +
						(over.length ? `; direction OVER its limit (UI-153): ${over.map((e) => `${e.from}>${e.to} ${e.dir.kind} ${e.dir.deg}/${e.dir.limit} at ${e.t} s`).join(', ')}` : '; every direction within its limit') +
						(checkedDir.length ? `; largest ${Math.max(...checkedDir.map((e) => e.dir.deg))} degrees` : ''),
					data: changes,
				});
				const tf = text;
				list.push({
					id: 'u02-text-fits',
					pass: tf.redraws.card > 0 && tf.redraws.strip > 0 && !tf.overflow.length && !tf.cardOut.length && !tf.stripOver.length && !tf.stripLow.length,
					detail:
						`side card ${tf.redraws.card} redraws, side strip ${tf.redraws.strip}, ${tf.lines} lines` +
						(tf.overflow.length ? `; OVERFLOW (does not fit even compact): ${JSON.stringify(tf.overflow.slice(0, 6))}` : '; no overflow') +
						(tf.cardOut.length ? `; card outside V-RC: ${JSON.stringify(tf.cardOut.slice(0, 4))}` : '') +
						(tf.stripOver.length ? `; strip note over 3 rows: ${JSON.stringify(tf.stripOver.slice(0, 4))}` : '') +
						(tf.stripLow.length ? `; strip below -16.5: ${JSON.stringify(tf.stripLow.slice(0, 4))}` : '') +
						`; lines of 3+ rows (listed for bio / lesson, UI-160): ${tf.long.size}${tf.long.size ? ` ${JSON.stringify([...tf.long.entries()].slice(0, 12).map(([k, x]) => `${x.step} ${x.rows} rows: ${k}`))}` : ''}` +
						`; compact pages: ${tf.compact.size ? [...tf.compact].join(', ') : 'none'}`,
					data: { ...tf, long: [...tf.long.entries()], compact: [...tf.compact] },
				});
				const cc = clear.checks;
				const checked = cc.L0 + cc.L1 + cc.L2 + cc.L3 + cc.L3W;
				list.push({
					id: 'u02-body-clear',
					pass: cc.L0 > 0 && checked > 0 && clear.rays > 0 && !clear.covers.length && !clear.behind.length,
					detail:
						`page checks L0 ${cc.L0}, L1 ${cc.L1}, L2 ${cc.L2}, L3 ${cc.L3}, L3W ${cc.L3W} (${Math.round(clear.ms)} ms in all, longest ${Math.round(clear.maxMs)} ms); ${clear.rays} sight lines through ${clear.uiMeshes.size} UI meshes from E and E - 0.10; most targets per level ${JSON.stringify(clear.targets)}` +
						(clear.covers.length ? `; UI IN FRONT of the body / heart / target / cutaway (sight-line directions from E / E - 0.10, degrees): ${Object.entries(clear.summary).map(([k, x]) => `${k}: ${x.lines} lines, yaw ${x.yaw.join('..')}, elev ${x.elev.join('..')} (${x.steps.join(' ')})`).join('; ')}` : '; no UI in front of the body (L0), the heart or an offered target (L1-L2), the cutaway (L3)') +
						(clear.behind.length ? `; a world mesh IN FRONT of the UI: ${JSON.stringify(clear.behind.slice(0, 8))}` : '; no world mesh in front of a UI mesh') +
						(Object.keys(clear.skipped).length ? `; not checked: ${JSON.stringify(clear.skipped)}` : ''),
					data: { ...clear, uiMeshes: [...clear.uiMeshes] },
				});
				list.push({
					id: 'u02-far-scale',
					pass: !!far && fs.samples > 0 && fs.angleChecks > 0 && !fs.wrongScale.length && !fs.pivot.length && !fs.angle.length && !fs.outside.length,
					detail:
						(far ? `UI_Far sampled ${fs.samples} times (${JSON.stringify(fs.byPlace)}), ${fs.angleChecks} mesh angle checks` : 'UI_Far NOT FOUND') +
						(fs.wrongScale.length ? `; wrong scale (want ${r3(FAR_UI.scale)} at L0-L3, 1 at L4): ${JSON.stringify(fs.wrongScale.slice(0, 6))}` : `; scale ${r3(FAR_UI.scale)} at L0-L3, 1 at L4`) +
						(fs.pivot.length ? `; NOT scaled about E: ${JSON.stringify(fs.pivot.slice(0, 4))}` : '; scaled about E') +
						(fs.angle.length ? `; angles changed by the scale: ${JSON.stringify(fs.angle.slice(0, 6))}` : '; every UI mesh keeps its angular rectangle (<= 0.02 degree)') +
						(fs.outside.length ? `; UI_* meshes outside the layer at L0-L3: ${JSON.stringify(fs.outside.slice(0, 8))}` : '') +
						`; centre distances from E (m): ${Object.entries(fs.dist)
							.filter(([k]) => /SideCard|LabelStrip|Bar|Monitor|Caption|Full|Question|Card/.test(k))
							.map(([k, [a, b]]) => `${k} ${a === b ? a : `${a}-${b}`}`)
							.slice(0, 16)
							.join(', ')}`,
					data: fs,
				});
				// By the plan: demo5 has no W7 (V4-TEACHER-PLAN 2.6) and with hands=1
				// H8-01 stands for W7-01: no rescue page to check there, unless the
				// run played W7-01 all the same (H8-01 gave way). A planned W7-01
				// that was never reached fails here ("no W7 page seen").
				if (visitPlan().has('W7-01') || engine.records.some((r) => r.id === 'W7-01' && r.status !== 'not offered')) {
					const pg = w7.pages;
					const wireTerm = META['V6-01.cap.2'].newTerm;
					const balloonTerm = META['V6-01.cap.1'].newTerm;
					const probs = [];
					const stent = pg.filter((x) => x.tool === 'stent');
					if (!stent.length) probs.push('no stent-hold page seen');
					for (const x of stent) if (x.value || x.term) probs.push(`stent page with ${x.value ? `value "${x.value}"` : ''}${x.value && x.term ? ' and ' : ''}${x.term ? `bold "${x.term}"` : ''} (D-1)`);
					const first = pg[0];
					const isEntry = (x) => !!x && !!x.value && x.term === wireTerm;
					if (!first) probs.push('no W7 page seen');
					else if (!isEntry(first)) probs.push(`first W7 page is not the entry page (value line + bold «${wireTerm}»): ${JSON.stringify(first)}`);
					else if (first.tool === 'balloon') {
						const next = pg[1];
						if (!next || next.tool !== 'balloon' || next.value || next.term !== balloonTerm) probs.push(`after the entry page at the balloon hold, want bold «${balloonTerm}» without the value line: ${JSON.stringify(next || null)} (D-2)`);
					}
					const start = first ? first.tool : '-';
					list.push({
						id: 'u02-w7-pages',
						pass: !probs.length,
						detail: `${pg.length} W7 pages, loop starts at the ${start} (${start === 'balloon' ? 'wire pre-placed' : 'wire held'}): ${pg.map((x) => `${x.tool}${x.value ? ' +value' : ''}${x.term ? ` bold «${x.term}»` : ''}`).join(' > ')}` + (probs.length ? `; ${probs.join('; ')}` : '; stent page plain (D-1), entry page first (D-2)'),
						data: pg,
					});
				}
				const rows = [...strp.contents.values()];
				list.push({
					id: 'u02-strip',
					pass: strp.samples > 0 && !strp.notVisible.length && !strp.mismatch.length,
					detail:
						`${strp.samples} samples, ${rows.length} distinct row-1 contents (replaces label-strip: route V never shows Scene 1's artery)` +
						(strp.notVisible.length ? `; strip not visible while it has content: ${JSON.stringify(strp.notVisible.slice(0, 4))}` : '') +
						(strp.mismatch.length ? `; row 1 differs from the lesson's strip content: ${JSON.stringify(strp.mismatch.slice(0, 4))}` : '; row 1 = the lesson\'s content') +
						`; not sampled: ${JSON.stringify(strp.skipped)}`,
					data: { ...strp, contents: rows },
				});
			},
		};
	}

	return { finish };
}
