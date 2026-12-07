/**
 * @file The budget numbers, one module (owner: quest-render-engineer).
 *
 * A MIRROR of the machine block of docs/agent/PERF_BUDGET.md part D.5
 * (between the `perf-budget:begin` / `perf-budget:end` markers). Change
 * both together: `bash tools/perf.sh` compares this module with the block
 * key by key and fails on any difference (check `budget-module-mirrors-D.5`).
 *
 * Units: per frame (both eye passes added; PERF_BUDGET part A), MiB =
 * 1,048,576 bytes, bytes for the bundle sizes.
 *
 * Nothing here is read per frame in a way that allocates: every object is
 * frozen at load.
 */

/** Measured pixels per degree straight ahead at framebuffer scale 1.0
 *  (PERF_BUDGET part C note 1; M1). Scale s multiplies both by s. */
export const EYE_PX_PER_DEG_H = 15.2;
export const EYE_PX_PER_DEG_V = 13.3;

/** One state row of D.5. */
function state(t50, t100, draws, programs, textureMib, geometryMib, cpu) {
	return Object.freeze({
		triangles_p50: t50,
		triangles_p100: t100,
		draws,
		programs,
		texture_mib: textureMib,
		geometry_mib: geometryMib,
		cpu_instances: cpu,
	});
}

/**
 * The D.5 block, key for key (same names, same values). `state` holds the
 * per-state rows; `tier_ceiling_triangles` the three tier ceilings.
 */
export const BUDGET = Object.freeze({
	unit: 'per_frame',
	eye_px_per_deg_h: EYE_PX_PER_DEG_H,
	eye_px_per_deg_v: EYE_PX_PER_DEG_V,
	default_tier: 'p100',
	tier_ceiling_triangles: Object.freeze({
		p100: 600000,
		p50: 430000,
		p25: 300000,
	}),
	draws_target: 100,
	draws_hard: 140,
	state: Object.freeze({
		S0: state(120000, 120000, 74, 10, 44, 4, 0),
		'S1-work': state(361000, 587000, 96, 22, 24, 4, 50),
		'S1-density': state(424000, 424000, 76, 22, 24, 4, 0),
		'S1-density-still': state(361000, 587000, 96, 22, 24, 4, 0),
		'S1-calm': state(130000, 130000, 72, 22, 24, 4, 0),
		'S2-flow': state(327000, 465000, 104, 28, 28, 6, 100),
		'S2-cut': state(421000, 559000, 104, 28, 28, 6, 100),
		'S2-lapse': state(283000, 283000, 104, 28, 28, 6, 100),
		'S3-pre': state(323000, 461000, 94, 28, 28, 6, 300),
		'S3-replay': state(222000, 288000, 94, 28, 28, 6, 300),
		'S2-calm': state(254000, 254000, 104, 28, 28, 6, 0),
		'S3-calm': state(222000, 288000, 94, 28, 28, 6, 0),
		S4: state(135000, 135000, 84, 16, 28, 4, 0),
		S5: state(100000, 100000, 72, 10, 20, 4, 0),
		// Update 01 (T-007, D-018): PERF_BUDGET D.6, PLANNED rows (arithmetic
		// on the render plan's allowances, nothing measured yet). The perf
		// presets of these ids come with the room (Wave B2 / C).
		'R-room': state(273000, 283000, 90, 22, 32, 6, 300),
		'R-effort': state(273000, 283000, 90, 22, 32, 6, 300),
		'R-scar': state(277000, 287000, 90, 22, 32, 6, 300),
		'R-true': state(270000, 270000, 90, 22, 32, 6, 300),
		'R-lens': state(301000, 329000, 102, 22, 32, 6, 300),
		'M-narrow': state(273000, 283000, 102, 22, 32, 6, 300),
		'M-clot-lens': state(305000, 334000, 106, 22, 32, 6, 300),
		'M-stent': state(291000, 302000, 96, 22, 32, 6, 300),
		'R5-build': state(289000, 300000, 102, 22, 32, 6, 300),
		'R-calm': state(262000, 262000, 90, 22, 32, 6, 0),
		// Update 02 (T-008, D-036, D-040): PERF_BUDGET D.7, in the machine
		// block since Wave B (render review V02 addendum B). L0 body, L1
		// chest, L2 LAD on the in-body heart, L3 cutaway, L4 the ride (one
		// row for rides 1-3: SCENES V.5 shows the same healthy lane in each).
		'V-body': state(230000, 230000, 82, 22, 32, 6, 0),
		'V-body-calm': state(230000, 230000, 82, 22, 32, 6, 0),
		'V-chest': state(210000, 210000, 80, 22, 32, 6, 0),
		'V-lad': state(200000, 200000, 82, 22, 32, 6, 0),
		'V-artery': state(165000, 175000, 80, 22, 32, 6, 300),
		'V-artery-stent': state(185000, 195000, 86, 22, 32, 6, 300),
		'V-ride': state(410000, 600000, 96, 22, 24, 6, 0),
		'V-ride-calm': state(190000, 190000, 72, 22, 24, 6, 0),
	}),
	/** `Body_Skin`'s blended fragments per eye-buffer pixel, layers added
	 *  (lungs, kidneys, ribs and skin of the one draw; V-R3, addendum B). */
	glass_share_v_body: 0.1,
	glass_share_v_chest: 0.45,
	glass_share_v_lad: 0.2,
	/** Ride windows, V-R6 (headset reports; src/render/motion-window.js). */
	ride_missed_ratio_max: 0.005,
	ride_interval_periods_max: 2.5,
	ride_p95_periods_max: 1.1,
	programs_total: 40,
	texture_mib_resident: 96,
	geometry_mib_resident: 16,
	texture_uploads_per_frame: 0,
	texture_uploads_event_per_frame: 1,
	texture_upload_bytes_max: 2097152,
	texture_upload_events_per_s: 1,
	network_fetches_in_session: 0,
	fullscreen_passes: 0,
	blended_fullview_layers: 1,
	heap_growth_kb_per_min: 100,
	platelets_per_red: 0.05,
	audio_nodes: 88,
	audio_panner_nodes: 2,
	audio_voices_sounding: 8,
	audio_file_bytes: 0,
	main_chunk_bytes: 1000000,
	main_chunk_gzip_bytes: 280000,
	student_js_bytes: 1600000,
	student_js_gzip_bytes: 505000,
	headset_path_bytes: 2400000,
});

/** State ids in the order of D.5 (perf presets use these names). */
export const STATE_IDS = Object.freeze(Object.keys(BUDGET.state));
