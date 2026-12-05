/**
 * @file The Update 01 exhibits as the step scripts see them (owner:
 * lesson-designer; T-007 Wave B1 part 1, SCENES part U). The model room,
 * the cutaway, the magnifier, the two hearts, the heart pad, the time dial
 * of S3-12 and the kit bins of S5-05 are built by their owners in Wave B1
 * (src/bio, src/sim, src/core, src/audio); Wave B2 passes them to the
 * scenes as `env.u01 = { room, cutaway, magnifier, hearts, timeDial, bins }`.
 * Until then every method is a stub (pages.js withStubs) and `todo()` lists
 * the ones called, so a run with a stub is never evidence of the world.
 *
 * Contract for Wave B2 (each part optional; a missing part keeps its stub):
 *   room       backToModel(stepId) -> Promise   ONE world fade to the room
 *                in the step's result state, lens closed, toggles reset
 *                (xr review 3); toBench() / toToday() -> Promise (S5-05);
 *                activeMag(stepId) -> number | null  the magnification of
 *                the step's ACTIVE exhibit for ROOM.cap.1 (40 cutaway, 3
 *                hearts)
 *   cutaway    setState(name) (seekable `Model_*` states of SCENES U.4);
 *                mag() -> 40; lumenCm() -> the model's lumen at the
 *                upstream station (S0-06.cap.6 {LW}); N() -> the computed
 *                enlargement of the drawn cells (NOTE.note.30 {CN})
 *   magnifier  arm(station, on); open(station); close(); emits
 *                { type: 'magnifier', station, action: true } when a press
 *                opens the lens at `station` ('upstream' | 'cap' | ...)
 *   hearts     setState(which, state) with which 'healthy' | 'patient' and
 *                state 'a' | 'b' | 'c' | 'c-reopened' | 'd'; armPad(on);
 *                armSelect(on); stairs() -> Promise (about 8 beats up);
 *                emits { type: 'press', id, action: true } with id
 *                'UI_Heart_Supply' | 'UI_Heart_Stairs' | 'UI_Heart_CrossCut'
 *                | 'Model_Heart_Patient' | 'Model_Heart_Healthy'
 *   timeDial   show(on); set(i); setLimit(i); emits { type: 'timedial',
 *                index, action: true } (S3-12, two marks)
 *   bins       arm(on); dim(ids); place(piece) -> Promise (0.2 s fade + the
 *                authored run of at most 3 s); emits { type: 'press', id:
 *                'bin-<piece>', action: true } (pieces of BUILD_ORDER, the
 *                wall pre-placed)
 * Text: none here (SCRIPT rows only, through the scene scripts).
 */
import { META, STRINGS, fill, groupDigits } from '../lesson/strings.js';
import { charsOf, hinter, withStubs } from './pages.js';

/** S5-05: the five pieces in story order (SCENES U.5; the wall is
 *  pre-placed and named by S5-05.name.6). Row = the hover name. */
export const BUILD_ORDER = Object.freeze([
	{ piece: 'cholesterol', name: 'S5-05.name.1', fbr: 'S5-05.fbr.1' },
	{ piece: 'white', name: 'S5-05.name.2', fbr: 'S5-05.fbr.2' },
	{ piece: 'platelet', name: 'S5-05.name.3', fbr: 'S5-05.fbr.3' },
	{ piece: 'fibrin', name: 'S5-05.name.4', fbr: 'S5-05.fbr.4' },
	{ piece: 'red', name: 'S5-05.name.5', fbr: 'S5-05.fbr.5' },
]);

const STUBS = {
	room: { backToModel: () => Promise.resolve(), toBench: () => Promise.resolve(), toToday: () => Promise.resolve(), activeMag: () => null },
	cutaway: { setState: undefined, mag: () => 40, lumenCm: () => null, N: () => null },
	magnifier: { arm: undefined, open: undefined, close: undefined },
	hearts: { setState: undefined, armPad: undefined, armSelect: undefined, stairs: () => Promise.resolve() },
	timeDial: { show: undefined, set: undefined, setLimit: undefined },
	bins: { arm: undefined, dim: undefined, place: () => Promise.resolve() },
};

/**
 * The parts with their stubs; `part.live` is true when the owner's object
 * was passed (then the step waits for its event), false for a stub (then
 * the step's action is a "next" press: a completion STUB, listed in todo).
 * @param {object} [real] env.u01
 */
export function u01Exhibits(real = {}) {
	const out = {};
	for (const [name, methods] of Object.entries(STUBS)) {
		const given = real ? real[name] : null;
		out[name] = withStubs(given, name, methods);
		out[name].live = !!given;
	}
	out.todo = () => {
		const t = {};
		for (const name of Object.keys(STUBS)) if (out[name].todo.size || !out[name].live) t[name] = [...out[name].todo];
		return t;
	};
	return out;
}

/**
 * One deliberate action on an exhibit (SCENES rule 1). With the owner's
 * part: `arm(true)`, show `page`, wait for the event `match`, `arm(false)`.
 * With a stub: the page's lines on a FULL panel with "next" (NAV.btn.1;
 * a caption's line 2 beside the button would overflow: C.2a, measured in
 * the u01 run on S0-07.cap.1), and the press on "next" stands in for the
 * exhibit's action; the stand-in is recorded in `part.todo` as
 * `action:<what>`.
 * @param {object} ctx engine step context
 * @param {object} stage
 * @param {object} part a part of u01Exhibits()
 * @param {{ page: { kind, content }, match?: (e) => boolean,
 *   arm?: (on: boolean) => void, what?: string, hint?: object,
 *   type?: string }} o
 * @returns {Promise<object>} the event
 */
export async function exhibitAction(ctx, stage, part, { page, match, arm, what = 'press', hint = {}, type = 'press' }) {
	if (part.live && match) {
		if (arm) arm(true);
		stage.show(page.kind, page.content);
		ctx.page({ type, chars: charsOf(page.content), hint: hinter(stage, hint) });
		try {
			return await ctx.wait(match);
		} finally {
			if (arm) arm(false);
		}
	}
	part.todo.add(`action:${what}`);
	const c = page.content;
	const next = [{ id: 'next', label: STRINGS['NAV.btn.1'] }];
	const content = page.kind === 'caption' ? { value: c.value, body: c.lines, term: c.term, buttons: next } : { ...c, buttons: next };
	stage.show('full', content);
	ctx.page({ type: 'press', chars: charsOf(content), hint: hinter(stage, { button: 'next' }) });
	return ctx.waitPress('next');
}

/**
 * ROOM.cap.1 after a return to the room (SCENES U.4): BIG value line = the
 * magnification of the step's ACTIVE exhibit (40 the cutaway, 3 the hearts;
 * never «40×» over a step about the hearts), with "next". Null while the
 * ROOM rows are not in strings.js (tools/strings-from-script.mjs GROUPS)
 * or the room does not say the active exhibit's value.
 * @returns {{ kind: 'caption', content: object } | null}
 */
export function roomCaption(U, stepId) {
	const mag = U.room.activeMag(stepId);
	if (!META['ROOM.cap.1'] || !mag) return null;
	const l = fill('ROOM.cap.1', { MMAG: groupDigits(mag) });
	return { kind: 'caption', content: { mark: 'next', value: l[0], lines: l.slice(1), button: { id: 'next', label: STRINGS['NAV.btn.1'] } } };
}

/** A step badge «Алхам N» (STEP.ttl.N, SCENES U.3) when its row exists. */
export function stepBadge(n) {
	return STRINGS[`STEP.ttl.${n}`] || null;
}
