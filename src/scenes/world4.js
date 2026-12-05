/**
 * @file The world of Scene 4 (and its devices) as the step script of
 * src/scenes/scene4.js sees it (owner: lesson-designer for composition;
 * geometry and materials are src/bio's, the catheter controls, the screen
 * targets and the gauge src/core's, the tool sounds src/audio's). T-006
 * Wave 3B, PREVIEW (`?preview=1`): built only in the `boot-preview` chunk.
 *
 * Parts:
 *   src/bio  createTreatmentWorld: the 100x cut model (wire, balloon, mesh
 *            tube states from the catheter values) and the picture of the
 *            coronary arteries (`Device_AngioScreen`)
 *   src/core createCatheterControls (control slot; the gauge in the
 *            read-out slot), createScreenTargets on the picture
 *   src/audio enterAudioScene(4), the tool loops and one-shots
 *
 * Composition (PREVIEW; SCENES Scene 4 "Place" asks for the screen and the
 * model SIDE BY SIDE): the picture on the second shell (1.75 m, UI-41) is
 * 20.7 degrees square so that its block and branch targets keep 3 degrees
 * (RU-11) inside the world window; the model at its suggested pose (3.1 m)
 * spans 42 degrees. Side by side they do not fit zone W, so ONE exhibit is
 * in front at a time and they change under a world fade (`focus`): the
 * picture for S4-01, S4-03 and S4-06, the model from the wire's arrival
 * (S4-03.fbr.1) through S4-05. Hand-back ask for the owner / art.
 *
 * The picture's own magnification (bio preflight P-1, UI-31): drawn width
 * over the real field (src/bio fieldM 16 cm), computed, with its FOOT (a
 * drawn scale bar, its length in «мм», and «{PMAG}× орчим») inside the
 * picture's height, and the callout NOTE.call.8 «Хялбарчилсан / зураг»
 * (visuals review M-3) on a plain patch in the picture's top-right corner,
 * whenever the picture is in view.
 *
 * Forks (visuals review M-2): fork 0 = left / right coronary opening at
 * the root of the aorta (wrong: S4-03.fbw.1), fork 1 = front branch (LAD) /
 * circumflex at the end of the left main (wrong: S4-03.fbw.2), from the
 * target ids of src/bio's picture (`branch-left` / `branch-rca`,
 * `branch-lad` / `branch-lcx`). With an older picture without the right
 * coronary artery only the LAD / circumflex fork is offered.
 *
 * Fog (render B1 condition C4): the model, the tools and the picture are
 * fogged by src/bio, so the world fade and the calm glass reach them; the
 * picture's overlay (unfogged UI) hides in the first frame of any world
 * fade, like a callout.
 *
 * Update 01 (`u01` parts given; D-024 item 3, SCENES U.4): Scene 4 stands
 * in the model room on the cutaway at 40x. The 100x model is not shown;
 * `setModel` sets the cutaway's state (wire, balloon, stent; restored
 * after the contrast run); "one exhibit at a time" shows the picture or
 * the cutaway. The 40x tool meshes (wire, balloon) are art work still
 * owed (src/bio); the cutaway already draws the opened lumen, the pressed
 * plaque and the struts.
 */
import * as THREE from 'three';
import { BALLOON, createCatheterControls, createScreenTargets } from '../core/catheter.js';
import { EYE_Y, SHELL_RADIUS_FAR, placeOnShell } from '../core/layout.js';
import { WEIGHT_TEXT, fontCss, fontReady } from '../ui/font.js';
import { WORLD_MIX_UNIFORMS, isWorldFadeRunning } from '../core/fade.js';
import { enterAudioScene, playCue, setBedAnchor, setToolAnchor, setToolGauge, startTool, stopTool } from '../audio/engine.js';
import { fill, groupDigits, lines } from '../lesson/strings.js';
import { COLORS } from '../ui/text.js';
import { ROOM_FOG } from '../render/environment.js';
import { createCallout } from '../ui/callout.js';
import { createCutawayTools } from '../bio/cutaway-tools.js';
import { createTreatmentWorld } from '../bio/treatment.js';
import { fadeSwap } from './world2.js';
import { twoFigures } from './strip-values.js';

const DEG = Math.PI / 180;
/** The picture: 0.64 m at 1.75 m = 20.7 degrees; field 16 cm -> 4.0x. */
const ANGIO_WIDTH_M = 0.64;
const ANGIO_FIELD_M = 0.16;
const ANGIO_ELEV = 7;
/** Overlay canvas (callout and foot): pixels across the picture's 20.7
 *  degrees, 24.7 px per degree = 1.6 times the headset's 15.2 (PERF_BUDGET
 *  E.5 rule 4; 1024 was 3.3 times). */
const OVERLAY_PX = 512;
/** The canvas is a power of two (1024 x 512, with mipmaps: 2.67 MiB, was
 *  1720 x 1024 = 8.96 MiB; render review 2026-12-05 section 4): the
 *  drawing is laid out in OVERLAY_PX units and stretched across. */
const OVERLAY_CANVAS_W = 1024;
const FOOT_DEG = 1.8;
/** Margin right of the picture for the callout, as a share of its width
 *  (0.68 x 20.7 = 14 degrees: the gap, the patch of «Хялбарчилсан» about
 *  11.6, a margin). */
const CALLOUT_SHARE = 0.68;
const STRIP_DEG = 1.4;
const BODY_DEG = 1.6;
/** Room of the treatment (ART F Scene 4: dim, neutral; scene0 ROOM_FOG). */
const ROOM_BACKGROUND = 0x1e2226;
/** Height of the cut model's axis at 3.1 m (see createWorld4). */
const MODEL_Y = 1.4;
/** The model's callout: centre 13.5 degrees above E, so its drawn plate
 *  (about 5 degrees tall) starts about 1.5 degrees above zone P's top edge
 *  (+9.5, P_FULL): the question and full pages of S4-07..S4-09 never meet
 *  it and it stays in view with the model (QA m-1; bio P-0). */
const MODEL_CALLOUT_ELEV = 13.5;
const MODEL_CALLOUT_X = 0.75;

/**
 * The forks the student chooses at (M-2). Each: the two screen targets of
 * src/bio's picture and the correct one; `wrongBranch` names the wrong
 * branch for the lesson's line ('rca' S4-03.fbw.1, 'lcx' S4-03.fbw.2).
 */
function angioForks(targets) {
	const ids = new Set(targets.forks.flat().map((t) => t.id));
	const forks = [];
	if (ids.has('branch-rca') && ids.has('branch-left')) forks.push({ branches: ['branch-left', 'branch-rca'], correct: 'branch-left', wrong: { 'branch-rca': 'rca' } });
	if (ids.has('branch-lcx')) forks.push({ branches: ['branch-lad', 'branch-lcx'], correct: 'branch-lad', wrong: { 'branch-lcx': 'lcx' } });
	return forks;
}

/**
 * The picture's overlay: the callout NOTE.call.8 at the top right and the
 * FOOT at the bottom (UI-31), drawn once (and once more when the bundled
 * font has settled); transparent elsewhere. Same plane as the picture,
 * 2 mm in front of it.
 */
function createAngioOverlay({ widthM, pmag, fieldM }) {
	// The picture's square plus a margin at its right for the callout: a
	// patch of BODY over the 20.7-degree tree would cover the catheter and
	// the left main, so it stands beside the picture, joined by a leader.
	const extraM = widthM * CALLOUT_SHARE;
	const W_PX = Math.round(OVERLAY_PX * (1 + CALLOUT_SHARE));
	const canvas = document.createElement('canvas');
	canvas.width = OVERLAY_CANVAS_W;
	canvas.height = OVERLAY_PX;
	const ctx = canvas.getContext('2d');
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.minFilter = THREE.LinearMipmapLinearFilter;
	tex.anisotropy = 4;
	const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, fog: false, depthWrite: false });
	mat.name = 'Device_AngioOverlay_Material';
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(widthM + extraM, widthM), mat);
	mesh.name = 'Device_AngioOverlay';
	mesh.position.set(extraM / 2, 0, 0.002);
	mesh.renderOrder = 2;
	const degDeg = (2 * Math.atan(widthM / 2 / SHELL_RADIUS_FAR)) / DEG;
	const pxPerDeg = OVERLAY_PX / degDeg;
	// Scale bar: a round length of 10-30 % of the field, in millimetres.
	const fieldMm = fieldM * 1000;
	const barMm = [5, 10, 20, 50].find((b) => b >= fieldMm * 0.1 && b <= fieldMm * 0.3) || 20;
	const barPx = (barMm / fieldMm) * OVERLAY_PX;
	// The millimetre foot «{BAR} мм» (SCRIPT FOOT.fld.scale.2, bio scenes45
	// R-1); the number is the drawn bar's.
	const scaleText = fill('FOOT.fld.scale.2', { BAR: groupDigits(barMm) })[0];
	const magText = fill('FOOT.fld.mag', { PMAG: groupDigits(twoFigures(pmag)) })[0];
	const callLines = lines('NOTE.call.8');
	const fit = { foot: '', callout: '' };

	function draw() {
		ctx.setTransform(OVERLAY_CANVAS_W / W_PX, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, W_PX, OVERLAY_PX);
		// Callout (BODY on a plain patch, beside the picture's top right).
		const bodyPx = Math.round(BODY_DEG * pxPerDeg);
		ctx.font = fontCss(bodyPx, WEIGHT_TEXT);
		let tw = 0;
		for (const l of callLines) tw = Math.max(tw, ctx.measureText(l).width);
		const pad = pxPerDeg * 0.5;
		const pitch = bodyPx * 1.3;
		const pw = tw + 2 * pad;
		const ph = callLines.length * pitch + pad * 1.2;
		const margin = pxPerDeg * 0.5;
		const x0 = OVERLAY_PX + pxPerDeg * 0.8;
		const y0 = margin;
		// Leader from the picture's edge to the patch.
		ctx.strokeStyle = '#62d6e8';
		ctx.lineWidth = Math.max(2, pxPerDeg * 0.12);
		ctx.beginPath();
		ctx.moveTo(OVERLAY_PX - pxPerDeg * 0.6, y0 + pxPerDeg * 1.2);
		ctx.lineTo(x0, y0 + pxPerDeg * 1.2);
		ctx.stroke();
		ctx.fillStyle = 'rgba(17, 24, 31, 0.92)';
		ctx.fillRect(x0, y0, pw, ph);
		ctx.strokeStyle = '#62d6e8';
		ctx.lineWidth = Math.max(2, pxPerDeg * 0.08);
		ctx.strokeRect(x0, y0, pw, ph);
		ctx.fillStyle = COLORS.text;
		ctx.textAlign = 'left';
		ctx.textBaseline = 'middle';
		callLines.forEach((l, i) => ctx.fillText(l, x0 + pad, y0 + pad * 0.6 + pitch * (i + 0.5)));
		fit.callout = `${Math.round(pw / pxPerDeg * 10) / 10} x ${Math.round(ph / pxPerDeg * 10) / 10} deg`;
		// Foot: an opaque band of 1.8 degrees inside the picture's height,
		// the scale bar and its length at the left, the magnification at the
		// right, at STRIP size (UI-31).
		const h = FOOT_DEG * pxPerDeg;
		const top = OVERLAY_PX - h;
		ctx.fillStyle = COLORS.ink;
		ctx.fillRect(0, top, OVERLAY_PX, h);
		const lw = Math.max(2, pxPerDeg * 0.15);
		const bx = pxPerDeg * 0.5;
		const y = top + h / 2;
		ctx.strokeStyle = COLORS.text;
		ctx.lineWidth = lw;
		ctx.beginPath();
		ctx.moveTo(bx, y);
		ctx.lineTo(bx + barPx, y);
		ctx.moveTo(bx + lw / 2, y - pxPerDeg * 0.35);
		ctx.lineTo(bx + lw / 2, y + pxPerDeg * 0.35);
		ctx.moveTo(bx + barPx - lw / 2, y - pxPerDeg * 0.35);
		ctx.lineTo(bx + barPx - lw / 2, y + pxPerDeg * 0.35);
		ctx.stroke();
		const stripPx = Math.round(STRIP_DEG * pxPerDeg);
		ctx.font = fontCss(stripPx, WEIGHT_TEXT);
		ctx.fillStyle = COLORS.text;
		ctx.textBaseline = 'middle';
		ctx.textAlign = 'left';
		ctx.fillText(scaleText, bx + barPx + pxPerDeg * 0.5, y);
		ctx.textAlign = 'right';
		ctx.fillText(magText, OVERLAY_PX - pxPerDeg * 0.5, y);
		fit.foot = `${scaleText} | ${magText}`;
		tex.needsUpdate = true;
	}
	draw();
	fontReady.then(draw, draw);
	mesh.userData.callout = callLines.slice();
	mesh.userData.foot = { scale: scaleText, mag: magText, barMm };
	return { mesh, fit, scaleText, magText, footTopM: widthM / 2 - (FOOT_DEG * pxPerDeg / OVERLAY_PX) * widthM };
}

/**
 * @param {{ stage: object, interactions: object, world1: object }} o
 */
export function createWorld4({ stage, interactions, world1, u01 = null }) {
	const scene = stage.scene;
	const root = new THREE.Group();
	root.name = 'Device_Root4';
	root.visible = false;

	const tw = createTreatmentWorld({ angio: { widthM: ANGIO_WIDTH_M, fieldM: ANGIO_FIELD_M } });
	// U01 (api-bio 8.3): the wire and the balloon at the cutaway's 40x, in
	// its Model_Root (they hide with it); the lesson's setState owns the
	// model's opening (driveModel false), the tools follow it.
	const tools40 = u01 && u01.cutaway.model ? createCutawayTools({ cutaway: u01.cutaway.model, toolMaterial: tw.wire.material }) : null;
	/** The 40x tools' stage; they follow the catheter only while in use
	 *  (after 'restored' the wire is out and stays out, Scene 5 too). */
	let toolStage = 'blocked';
	const setToolStage = (st) => {
		toolStage = st;
		if (tools40) tools40.setStage(st);
	};
	const pose = tw.group.userData.suggestedPose.position;
	tw.group.position.fromArray(pose);
	// Raised from bio's suggested 1.15 m so that the whole cut (about 3.7
	// degrees each side of its axis at 3.1 m) stands above the caption's
	// top edge (-3.5 degrees): axis at about +3.7 degrees.
	tw.group.position.y = MODEL_Y;
	root.add(tw.group);

	// The picture on the second shell, in zone W (UI-41).
	const angioFrame = new THREE.Group();
	angioFrame.name = 'Device_AngioFrame';
	placeOnShell(angioFrame, 0, ANGIO_ELEV, SHELL_RADIUS_FAR);
	angioFrame.add(tw.angio.mesh);
	const pmag = ANGIO_WIDTH_M / ANGIO_FIELD_M;
	const overlay = createAngioOverlay({ widthM: ANGIO_WIDTH_M, pmag, fieldM: ANGIO_FIELD_M });
	tw.angio.mesh.add(overlay.mesh);
	root.add(angioFrame);


	// ── Catheter controls and the screen targets ─────────────────────────
	const forks = angioForks(tw.angio.targets);
	const stretchSeconds = forks.length === 2 ? [4.0, 3.0, 3.5] : [4.5, 4.0];
	let forkOpen = -1;
	const catheter = createCatheterControls({
		interactions,
		side: stage.controlSide,
		gauge: true,
		stretchSeconds,
		forks: forks.map((f) => ({ branches: f.branches, correct: f.correct })),
		onEvent: (e) => onCatheter(e),
	});
	catheter.button.mesh.name = 'Cockpit_CatheterButton';
	stage.cockpit.add(catheter.button.mesh);
	stage.addSlotObject(catheter.button, 'control');
	stage.cockpit.add(catheter.gauge.group);
	stage.addSlotObject(catheter.gauge, 'readout');
	catheter.gauge.show(false);


	const screenTargetList = [tw.angio.targets.block, ...forks.flatMap((f) => f.branches.map((id) => tw.angio.targets.forks.flat().find((t) => t.id === id)))];
	let screenMode = null;
	const screen = createScreenTargets({
		interactions,
		mesh: tw.angio.mesh,
		distance: SHELL_RADIUS_FAR,
		targets: screenTargetList,
		background: true,
		onPress: (id, source) => {
			playCue('SND-UI-PRESS');
			if (screenMode === 'block') {
				stage.emit({ type: 'press', id: id === 'angio-block' ? 'angio-block' : 'angio-other', action: true, hand: source && source.hand });
				return;
			}
			if (screenMode === 'forks' && id !== 'background') catheter.wire.choose(id, source);
		},
	});
	screen.setEnabled(false);

	const toolObject = tw.group;
	function onCatheter(e) {
		switch (e.type) {
			case 'wire-start':
				startTool('wire', { object: toolObject });
				break;
			case 'balloon-start':
				startTool('inflate', { object: toolObject });
				break;
			case 'stent-start':
				startTool('stent', { object: toolObject });
				break;
			case 'wire-stop':
			case 'balloon-stop':
			case 'stent-stop':
				stopTool();
				break;
			case 'fork':
				playCue('SND-S4-WIRE', { variant: 'mark', object: toolObject });
				forkOpen = e.fork;
				stage.emit({ type: 'wire-fork', fork: e.fork });
				break;
			case 'branch': {
				const f = forks[e.fork];
				stage.emit({ type: 'wire-branch', fork: e.fork, id: e.id, correct: e.correct, branch: e.correct ? null : f.wrong[e.id], action: true });
				break;
			}
			case 'wire-back':
				stage.emit({ type: 'wire-back', fork: e.fork });
				break;
			case 'arrived':
				forkOpen = -1;
				stage.emit({ type: 'wire-at-block', skipped: !!e.skipped });
				break;
			case 'tick':
				playCue('SND-S4-INFLATE', { variant: 'tick', object: toolObject });
				break;
			case 'balloon-full':
				stage.emit({ type: 'balloon-full', skipped: !!e.skipped });
				break;
			case 'stent-open':
				if (!e.skipped) playCue('SND-S4-STENT', { variant: 'seated', object: toolObject });
				stage.emit({ type: 'stent-open', skipped: !!e.skipped });
				break;
			case 'deflate':
			case 'withdraw':
			case 'contrast':
				stage.emit({ type: 'press', id: e.type, action: true, hand: e.hand });
				break;
			default:
		}
	}

	// The cut model is cut open and its layers tinted (X-09): its callout
	// NOTE.call.1 «Зүсэж, / өнгө нэмсэн» stands above its right half while
	// it is in view (bio review P-0: every exaggeration in view labelled),
	// above zone P (MODEL_CALLOUT_ELEV), so it does not yield to panels.
	const calloutZ = pose[2] + 0.05;
	const calloutY = EYE_Y + Math.hypot(MODEL_CALLOUT_X, calloutZ) * Math.tan(MODEL_CALLOUT_ELEV * DEG);
	const modelCallout = createCallout({
		name: 'Device_ModelCallout',
		lines: lines('NOTE.call.1'),
		at: new THREE.Vector3(MODEL_CALLOUT_X, calloutY, calloutZ),
		eye: new THREE.Vector3(0, EYE_Y, 0),
		yields: false,
	});
	root.add(modelCallout.mesh);

	// ── Exhibit in front (file header) ───────────────────────────────────
	let exhibit = 'screen';
	/** 'screen' | 'model' | 'none' (Scene 5: the room still and empty) |
	 *  'hearts' (U01, S4-06 / S4-10 at the hearts: neither the picture nor
	 *  the cutaway in front of them; QA m-7). */
	/** U01 cutaway states for the treatment stages (`setModel`). */
	const CUT_OF = { blocked: 'blocked', wire: 'wire', balloon: 'balloon', stent: 'stent' };
	function applyExhibit(which) {
		exhibit = which;
		angioFrame.visible = which === 'screen';
		if (u01) {
			// The cutaway is the model (D-024 item 3); 'none' (Scene 5)
			// leaves the cutaway in the room.
			tw.group.visible = false;
			u01.cutaway.show(which !== 'screen' && which !== 'hearts');
			modelCallout.show(false);
			return;
		}
		tw.group.visible = which === 'model';
		modelCallout.show(which === 'model' && !calm);
	}
	let calm = false;
	// At build time only the T-006 exhibits: the U01 cutaway belongs to the
	// room until Scene 4 shows (it must stay in view in Scenes 0-3).
	if (u01) {
		exhibit = 'screen';
		tw.group.visible = false;
		modelCallout.show(false);
	} else applyExhibit('screen');

	let showOn = false;
	let stageName = 'blocked';
	let lastGauge = -1;

	const world4 = {
		root,
		tw,
		catheter,
		screen,
		overlay,
		/** Cockpit objects of Scene 4 (the warm-up registry). */
		deviceObjects: [catheter.button.mesh, catheter.gauge.group],
		forks,
		show(on) {
			if (!!on === showOn) return Promise.resolve();
			showOn = !!on;
			if (!on) {
				root.visible = false;
				return Promise.resolve();
			}
			if (u01) {
				// In the model room: C2-01 swaps behind its OPAQUE glass (no
				// fade of its own, UI-13); routes without C2-01 come back to
				// the room with one world fade.
				const setUp = () => {
					tw.showBlocked();
					u01.cutaway.setState('blocked');
					applyExhibit('screen');
					root.visible = true;
				};
				const covered = WORLD_MIX_UNIFORMS.uCalmGlass.value >= 1;
				return (covered ? u01.room.swapBehindGlass({ model: 'blocked', patient: 'c', step: 'S4-01', onSwap: setUp }) : u01.room.backToModel('S4-01', { model: 'blocked', patient: 'c', onSwap: setUp }))
					.then(() => {
						tw.showBlocked();
						u01.cutaway.setState('blocked');
						applyExhibit('screen');
						root.visible = true;
					});
			}
			enterAudioScene(4);
			setBedAnchor(tw.group);
			setToolAnchor(tw.group);
			return fadeSwap(() => {
				world1.show(false);
				for (const n of ['Artery_Root2', 'Artery_Root3']) {
					const r = scene.getObjectByName(n);
					if (r) r.visible = false;
				}
				if (scene.fog) {
					scene.fog.near = ROOM_FOG.near;
					scene.fog.far = ROOM_FOG.far;
					scene.fog.color.set(ROOM_BACKGROUND);
				}
				if (scene.background && scene.background.isColor) scene.background.set(ROOM_BACKGROUND);
				tw.showBlocked();
				tw.setModel('blocked');
				applyExhibit('screen');
				root.visible = true;
			});
		},
		/** One exhibit in front: 'screen' | 'model', under a world fade. */
		focus(which) {
			if (which === exhibit || !root.visible) {
				applyExhibit(which);
				return Promise.resolve();
			}
			return fadeSwap(() => applyExhibit(which));
		},
		/** Scene 5 (QA m-15): neither exhibit, under one world fade. */
		clearExhibit() {
			return world4.focus('none');
		},
		get exhibit() {
			return exhibit;
		},
		setCalm(c) {
			calm = !!c;
			tw.setCalm(calm);
			modelCallout.show(exhibit === 'model' && !calm);
		},
		screenPmag: () => twoFigures(pmag),
		setModel(st) {
			stageName = st;
			tw.setModel(st);
			if (u01) u01.cutaway.setState(CUT_OF[st] || 'blocked');
			setToolStage(CUT_OF[st] || 'blocked');
		},
		fillContrast: () => {
			if (u01) {
				// Flow back with the deposit still in the wall (U.4 states).
				u01.cutaway.setState('restored');
				u01.cutaway.flowReturn();
				setToolStage('restored');
			}
			return tw.fillContrast(1.5);
		},
		/** U01: the room's parts (S4-06 at the hearts). */
		u01,
		get state() {
			return {
				exhibit,
				stage: stageName,
				forks: forks.map((f) => f.branches.join('/')),
				forkOpen,
				pmag: twoFigures(pmag),
				foot: overlay.fit.foot,
				callout: overlay.fit.callout,
				catheter: catheter.status(),
				targets: screen.report(),
			};
		},
		/** World point of a screen target (the playthrough driver). */
		targetPoint(id) {
			const t = screenTargetList.find((x) => x.id === id);
			if (!t) return null;
			return tw.angio.mesh.localToWorld(new THREE.Vector3(t.x, t.y, 0));
		},
		update(delta, _camera, t) {
			if (!root.visible) return;
			catheter.update(delta);
			catheter.button.tick(t);
			screen.tick(t);
			tw.update(calm ? 0 : delta, stageName === 'blocked' ? null : catheter);
			if (tools40 && (toolStage === 'wire' || toolStage === 'balloon' || toolStage === 'stent')) tools40.update(catheter);
			// The tool loops follow the gauge (pitch, the fifth in the band).
			const m = catheter.mode;
			if (m === 'inflate' || m === 'stent') {
				const p = m === 'stent' ? catheter.stent.pressure : catheter.balloon.pressure;
				if (Math.abs(p - lastGauge) > 0.002) {
					lastGauge = p;
					setToolGauge(p, p >= BALLOON.band[0] && p <= BALLOON.band[1]);
				}
			}
			// The overlay is unfogged UI: hidden in the first frame of any
			// world fade (render 4.2 item 2).
			overlay.mesh.visible = !isWorldFadeRunning();
		},
	};

	const devices4 = {
		catheter: {
			setMode: (m) => catheter.setMode(m),
			show: (on) => catheter.button.show(on),
			setHinted: (on) => catheter.button.setHinted(on),
			skip: (part) => catheter.skip(part),
			reset() {
				catheter.wire.reset();
				catheter.balloon.reset();
				catheter.stent.reset();
				catheter.setMode(null);
			},
			get mode() {
				return catheter.mode;
			},
		},
		screen: {
			/** 'block' (S4-01, with the catch-all), 'forks' (the open fork's
			 *  pair), or null. */
			setTargets(kind) {
				screenMode = kind;
				for (const t of screenTargetList) screen.setHinted(t.id, false);
				if (kind === 'block') screen.setEnabled(['angio-block', 'background']);
				else if (kind === 'forks') {
					const f = forks[Math.max(0, catheter.wire.fork)];
					screen.setEnabled(f ? f.branches : false);
				} else screen.setEnabled(false);
			},
			/** Hint 2 (UI-86): the outline of the offered targets pulses. */
			setHinted(on) {
				if (screenMode === 'block') screen.setHinted('angio-block', on);
				else if (screenMode === 'forks') {
					const f = forks[Math.max(0, catheter.wire.fork)];
					if (f) for (const id of f.branches) screen.setHinted(id, on);
				}
			},
		},
		gauge: { show: (on) => catheter.gauge.show(on) },
		monitor: {
			setFlowNoReading: (on) => stage.monitor.setFlowNoReading(on),
			setFlowStory: (v, s, o) => stage.monitor.setFlowStory(v, s, o),
			/** The story's zero (from the blockage, also on routes that
			 *  skipped Scene 3): no flow until the first balloon. */
			zero() {
				stage.monitor.setFlowNoReading(false);
				stage.monitor.setFlowStoryZero(true);
				stage.monitor.setFlowStory(0, 0);
			},
		},
	};
	return { world4, devices4 };
}
