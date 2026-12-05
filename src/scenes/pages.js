/**
 * @file Page helpers for the scene scripts (owner: lesson-designer): the
 * content objects of src/ui layouts built from SCRIPT rows, and the hint
 * ladder's drawing per page (UI-86). No student text is written here: every
 * line comes from src/lesson/strings.js (generated from SCRIPT).
 */
import { META, STRINGS, fill, lines } from '../lesson/strings.js';
import { playCue } from '../audio/engine.js';

export const NEXT = 'next';
export function nextButton() {
	return { id: NEXT, label: STRINGS['NAV.btn.1'] };
}

/** The new term of a row (UI-47: drawn in weight 700), if SCRIPT marks one. */
export function termOf(id) {
	return META[id] && META[id].newTerm ? META[id].newTerm : undefined;
}

/** The caption-button mark of a caption row (SCRIPT section 18). */
export function markOf(id) {
	return (META[id] && META[id].btn) || 'none';
}

/**
 * Caption content from a row. A row with `valueLine` puts its line 1 at BIG
 * size (UI-52) and keeps ONE body line. `withNext` forces the button.
 */
export function caption(id, { values = null, withNext = false, extra = {} } = {}) {
	const l = values ? fill(id, values) : lines(id);
	const meta = META[id] || {};
	const mark = withNext ? 'next' : markOf(id);
	const c = { mark, term: termOf(id), ...extra };
	if (meta.valueLine) {
		c.value = l[0];
		c.lines = l.slice(1);
	} else c.lines = l;
	if (mark === 'next') c.button = nextButton();
	return c;
}

/**
 * The hint drawing of a page: hint 1 = a line in the page's hint place;
 * hint 2 = a pulsing outline on the target (and a sound); hint 3 in a
 * prediction = the line again (the engine outlines "Skip step" otherwise).
 * @param {object} stage
 * @param {{ line?: string, button?: string, plate?: { setHinted(on) },
 *   tab?: { setHinted(on) }, tabLine?: string,
 *   world?: { on(), off() }, onLevel?: (level) => void }} o
 */
export function hinter(stage, o = {}) {
	return (level) => {
		if (o.onLevel) o.onLevel(level);
		if (level === 0) {
			stage.setHint(null);
			stage.pulse(null);
			if (o.plate) o.plate.setHinted(false);
			if (o.tab) o.tab.setHinted(false);
			if (o.world) o.world.off();
			return;
		}
		if ((level === 1 || level === 3) && o.line) stage.setHint(o.line);
		if (level === 2) {
			// A hold step: the tap tab is offered (UI J.12 ruling 2) and the
			// hint line names it.
			if (o.tab) {
				o.tab.setHinted(true);
				if (o.tabLine) stage.setHint(o.tabLine);
			}
			if (o.button) stage.pulse(o.button);
			if (o.plate) {
				o.plate.setHinted(true);
				playCue('SND-UI-HINT2', { count: 1 });
			}
			if (o.world) {
				o.world.on();
				playCue('SND-UI-HINT2', { count: 1 });
			}
		}
	};
}

/** Joined label of a card row (for the log and "you predicted"). */
export function cardText(id) {
	return lines(id).join(' ');
}

/** Number of characters on a content object (reading allowance). */
export function charsOf(c) {
	let n = 0;
	const add = (s) => {
		if (typeof s === 'string') n += s.length;
	};
	add(c.value);
	add(c.title && c.title.join ? c.title.join('') : c.title);
	for (const k of ['lines', 'body']) if (Array.isArray(c[k])) c[k].forEach(add);
	if (Array.isArray(c.answers)) c.answers.forEach((a) => add(a.label));
	if (Array.isArray(c.cards)) c.cards.forEach((k) => (k.label || []).forEach(add));
	if (Array.isArray(c.buttons)) c.buttons.forEach((b) => add(b.label));
	if (c.button) add(c.button.label);
	add(c.testLine);
	return n;
}

/**
 * Shows a page and starts its hint ladder in one call.
 * @returns the content shown
 */
export function showPage(ctx, stage, kind, content, { type = 'press', hint = {} } = {}) {
	stage.show(kind, content);
	ctx.page({ type, chars: charsOf(content), hint: hinter(stage, hint) });
	return content;
}

/** Shows a page with one "next" (or named) button and waits for its press. */
export async function pressThrough(ctx, stage, kind, content, id = NEXT) {
	showPage(ctx, stage, kind, content, { hint: { button: id } });
	await ctx.waitPress(id);
}

/**
 * The parts a scene script needs from the other owners, with a no-op stub
 * for every method that is not there yet (T-006 Wave 3A: the scripts of
 * Scenes 2-5 are written before src/sim, src/bio, src/core and src/audio
 * finish; Wave 3B wires the real objects). A stubbed call is recorded in
 * `obj.todo` (the dev driver and `report()` list them), never silently
 * hidden: a playthrough with a stub is not evidence of the world.
 * @param {object|null|undefined} real the part as built (or nothing)
 * @param {string} name for the record
 * @param {Object<string, any>} methods method name -> value the stub
 *   returns (a Promise is returned as is, so an awaited hook resolves)
 */
export function withStubs(real, name, methods) {
	const part = real || {};
	const todo = new Set();
	const out = Object.create(part);
	for (const [m, ret] of Object.entries(methods)) {
		if (typeof part[m] === 'function') out[m] = part[m].bind(part);
		else
			out[m] = () => {
				todo.add(m);
				return typeof ret === 'function' ? ret() : ret;
			};
	}
	out.todo = todo;
	out.partName = name;
	return out;
}

/**
 * An authored sequence of a step on a run clock (UI_RULES J.11 ruling 1,
 * UI-22; QA m-8): `clock` (src/core createRunClock, made once by the
 * scene with its onFrame / onRestart) plays `seconds` and the step waits
 * for its end. A calm state puts the sequence back to its first frame and
 * it plays again after the still hold (core); an abort of the step (skip,
 * restart, divert) cancels the clock, so nothing of it draws later.
 * @returns {Promise<void>}
 */
export async function runOnClock(ctx, stage, clock, seconds) {
	const id = clock.name;
	const done = ctx.wait((e) => e.type === 'run-clock-end' && e.id === id);
	done.catch(() => {});
	clock.start(seconds).then((ok) => {
		if (ok) stage.emit({ type: 'run-clock-end', id });
	});
	try {
		await done;
	} finally {
		clock.cancel();
	}
}
