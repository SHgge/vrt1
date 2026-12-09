/**
 * @file Public face of the flow model (owner: hemodynamics-sim-engineer).
 *
 * Kinematic blood flow after docs/research/S1-kinematic-flow-model.md:
 * a prescribed parabola, one travel scalar G, cells on fixed lanes moved
 * by a vertex chunk. What other owners use:
 *
 *   src/bio      createFlowPopulation, buildFlowGeometry, applyFlowMotion,
 *                createFlowMesh, flowUniforms (contract: population.js)
 *   src/scenes   createFlowClock, updateFlowUniforms, configureFlow,
 *                population.labels (N, magnification) and clockLabels(K);
 *                createScene1Flow(...).assist = the white-cell search
 *                assist of S1-04 (white-assist.js, S1 D.5)
 *   src/ui       the STRIP_* constants of params.js (strip-fit audit)
 *   src/dev      the audits (audits.js) and cellAt for picking and checks
 */
export * from './params.js';
export * from './params-v31.js';
export {
	FLOW_DIR,
	arteryToSeat,
	createFlowClock,
	hullHeight,
	laneTravel,
	localShear,
	profileSpeed,
	smooth01,
} from './flow.js';
export {
	FLOW_VERTEX_MAIN,
	FLOW_VERTEX_PARS,
	applyFlowMotion,
	buildFlowGeometry,
	cellAt,
	clockLabels,
	configureFlow,
	createCellRecord,
	createFlowMesh,
	createFlowPopulation,
	flowUniforms,
	laneChecksum,
	updateFlowUniforms,
} from './population.js';
export {
	KIND,
	bandArea,
	buildLanes,
	kindDensity,
	laneCounts,
	thinningN,
	twoFigures,
} from './lanes.js';
export {
	auditCockpitUnderHull,
	auditFlowAngularSpeed,
	auditFlowSteady,
	auditHeadKeepout,
	auditPopulation,
	auditWhiteAssist,
} from './audits.js';
export {
	UI_MARGIN_DEG,
	UI_R_FULL,
	UI_R_HIDDEN,
	uiConeFromZones,
	uiKeepoutScale,
} from './ui-keepout.js';
export { cellIdentity, hash32, unit } from './hash.js';
export { createScene1Flow } from './scene1-flow.js';
export { createWhiteAssist, viewClass } from './white-assist.js';
export * from './plaque.js';
export * from './clot.js';
export * from './monocyte.js';
export * from './lesion-meshes.js';
export {
	captureAnchorsFromPatch,
	createScene2Flow,
	createScene3Flow,
	ldlDrawFactor,
} from './scene23-flow.js';
export { setDepositRelief } from './population.js';
export {
	auditCaptureOnPatch,
	auditFactors,
	auditLesion,
	auditMonocyte,
	auditScene2Model,
	auditScene3Model,
} from './audits-lesion.js';
export {
	PLAQUE_AREA_SHARE,
	TREATMENT_STATES,
	auditTreatment,
	createScene4Flow,
	createTreatment,
	flowGrade,
} from './treatment.js';
export { createFlowUniformSet } from './population.js';
// Update 01 (T-007): the cutaway model, the lens, the hearts, the U01 age
// schedule (docs/agent/tasks/T-007-api-sim.md).
export {
	MODEL_SIZE_FACTOR,
	MODEL_STATES,
	buildModelGeometry,
	clotShape,
	createCutawayFlow,
	createModelCellRecord,
	flowOfNarrowing,
	modelCellAt,
	modelCellRadius,
	modelSpeeds,
	xOfXi,
	xiOfX,
} from './cutaway.js';
export {
	LENS_CONTENT,
	LENS_K,
	LENS_MAGNIFICATION,
	LENS_SECTION,
	buildSectionLanes,
	createLensFlow,
	lensCellAt,
} from './lens.js';
export {
	OVERLAY,
	atrialSqueeze,
	createCardiacDriver,
	dubOf,
	ventricularSqueeze,
} from './cardiac.js';
export {
	ageLabelsU01,
	burdenAlongU01,
	burdenThroatU01,
	ldlEntryAgeU01,
	plaqueAtU01,
	plaqueShapeU01,
	sectionU01,
} from './age-u01.js';
export { selftestU01 } from './audits-u01.js';
// Update 02 (T-008): the cell ride, the ECG, the in-body LAD and the
// streak speeds per level (docs/agent/tasks/T-008-api-sim.md).
export {
	RIDE_K,
	RIDE_MAGNIFICATION,
	RIDE_RED_PER_M3,
	buildRideLanes,
	buildTrueDensityLanes,
	createRide,
	createRideCellRecord,
	createRideProfile,
	rideCellAt,
	rideK,
	rideProfileInputs,
	rideSpeedFactor,
	rideTravelFactor,
	rideWallFlow,
} from './ride.js';
export {
	ECG_TRACE_GLSL,
	buildEcgTrace,
	createEcg,
	ecgAllowed,
	ecgComplex,
	ecgStHeight,
} from './ecg.js';
export {
	STREAK_CLASS_ORDER,
	createLadStory,
	ladNarrowing,
	levelLabels,
	streakSpeed,
	streakTable,
	streakUniformValues,
	streakWave,
} from './body-u02.js';
export { selftestU02 } from './audits-u02.js';
export { selftestV31 } from './audits-v31.js';
export { CLOT_HOLD, ageHoldTable, clotArtParams, createHold, createSectionStory, toolsAt } from './section-v31.js';
