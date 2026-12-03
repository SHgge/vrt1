/**
 * @file Student-facing strings (owner: lesson-designer).
 *
 * Every string a student can read lives here, in Mongolian Cyrillic,
 * with no emoji and no symbol glyphs. The source of truth is
 * docs/content/SCRIPT.md (owned by biomedical-content-expert).
 *
 * PROVISIONAL: these Phase 0 shell strings exist only so the shell can
 * be tested. They carry no medical content and are replaced from
 * SCRIPT.md once it is approved at Gate 1. src/index.html holds a static
 * copy of `title` and `loading` for the moment before this script runs;
 * src/index.js then writes both from here, and the scene audit compares
 * the page with this table.
 */
export const STRINGS = {
	/** Lesson title: "Inside the artery". */
	title: 'Судасны дотор',
	/** Launch panel sub-line: "Trial version". */
	shellNote: 'Туршилтын хувилбар',
	/** Launch button: "START". */
	start: 'ЭХЛЭХ',
	/** Shown after the launch button was pressed: "Ready". */
	ready: 'Бэлэн боллоо',
	/** Loading overlay: "Loading". */
	loading: 'Ачаалж байна',
	/** Loading overlay when the app could not start: "Could not load.
	 *  Reload the page." */
	loadFailed: 'Ачаалж чадсангүй. Хуудсыг дахин ачаална уу.',
	/** Page button that starts the immersive session: "ENTER THE VIRTUAL
	 *  ENVIRONMENT". */
	enterVr: 'ВИРТУАЛ ОРЧИНД ОРОХ',
	/** The same button while a session runs: "EXIT". */
	exitVr: 'ГАРАХ',
	/** Browser without immersive VR: "This browser does not support the
	 *  virtual environment". */
	vrUnsupported: 'Энэ хөтөч виртуал орчныг дэмжихгүй байна',
};
