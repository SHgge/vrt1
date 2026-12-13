/**
 * @file The engine's dev read-out (owner: sound-designer; T-009).
 *
 * Moved out of src/audio/engine.js so that the student chunk does not carry
 * it (PERF_BUDGET D.5 student_js_bytes): src/audio/offline.js, which every
 * audio dev scene imports, registers it with setAudioStatsBuilder(), and
 * engine.getAudioStats() returns this snapshot of the values the engine
 * hands over. Same fields as before. Allocates: not per frame.
 */
import { EVENT_BUDGET, gainToDb } from './mix.js';

export function buildAudioStats(e) {
	const { ctx, unlockFailed, audioGraphMs, unlockedAtMs, sessionStartedAtMs, config, graph, core, sessionKind, sessionSource, monitorLive, spanCount, spanSum, spanTotal, spanTotalFrames, voicesNow, voicesMax, limiterMinDb, rideScratch } = e;
	const st = core.stats;
	return {
		state: ctx ? ctx.state : unlockFailed ? 'unavailable' : 'locked',
		sampleRate: ctx ? ctx.sampleRate : null,
		baseLatency: ctx && Number.isFinite(ctx.baseLatency) ? ctx.baseLatency : null,
		outputLatency:
			ctx && Number.isFinite(ctx.outputLatency) ? ctx.outputLatency : null,
		audioGraphMs: audioGraphMs === null ? null : round3(audioGraphMs),
		clickToSessionStartMs:
			unlockedAtMs !== null && sessionStartedAtMs !== null
				? Math.round(sessionStartedAtMs - unlockedAtMs)
				: null,
		cut: graph ? graph.cut : config.cut,
		hrtf: graph ? graph.hrtf : config.hrtf,
		nodes: graph ? graph.counts : null,
		session: sessionKind,
		sessionSource: sessionSource && sessionSource.isStub ? 'stub' : 'bound',
		heart: core.heartEffective(),
		heartStep: core.state.heartStep,
		timeMode: core.state.timeMode,
		flow: round3(core.flowValue()),
		monitorLive,
		beatIndex: core.state.beatIndex,
		beatPeriodS: round3(core.state.period),
		span: {
			meanMs: spanCount ? round4(spanSum / spanCount) : null,
			windowFrames: spanCount,
			totalMeanMs: spanTotalFrames ? round4(spanTotal / spanTotalFrames) : null,
			totalFrames: spanTotalFrames,
		},
		events: {
			lastFrame: st.eventsLastPump,
			maxFrame: st.eventsMaxPump,
			perBeat: st.eventsLastBeat,
			budget: EVENT_BUDGET,
			deferredFrames: st.deferredPumps,
		},
		beatsWritten: st.beatsWritten,
		cues: {
			played: st.cuesPlayed,
			dropped: st.cuesDropped,
			unknown: st.cuesUnknown,
			stolen: st.voicesStolen,
		},
		voices: { now: voicesNow, max: voicesMax },
		// Scenes 2-5 state (SOUND_LIST B.3 - B.10).
		scene: {
			tool: core.state.tool,
			replay: core.state.replay,
			lapse: core.state.lapseEnd !== Infinity,
			muffle: core.state.muffle,
			lumen: core.state.lumen,
			space: core.state.space,
			bedPlace: core.state.bedPlace,
			bedLevelDb: core.state.bedLevelDb,
			flowTarget: core.state.flow,
			finished: core.state.finished,
			fibrin: core.tickerActive('SND-S3-FIBRIN'),
		},
		// Update 01 (SOUND_LIST part I).
		room: {
			inRoom: core.state.room,
			air: core.state.air,
			place: ['monitor', 'healthy', 'patient', 'body'][core.state.placeNow],
			selected: core.state.standSel,
			standComp: round3(core.state.standComp),
			stairs: core.state.effort,
			rate: round3(core.state.rate),
			modelFlow: round3(core.state.mdlFlow),
			modelFlowNow: round3(core.mdlEffFlow()),
			modelSpeed: round3(core.mdlSpeed()),
			lensOpen: core.state.lensOpen,
			padKind: core.state.padKind,
			padSounding: core.padSounding(),
			warmDone: core.state.warmDone,
			padPlays: st.padPlays,
			padSkippedOnce: st.padSkippedOnce,
			switches: st.switches,
			switchMarginMinMs: st.switchMarginMinMs,
			switchLastSinceMs: st.switchLastSinceMs,
			effortRuns: st.effortRuns,
			minPeriodS: round3(st.minPeriod),
		},
		// Update 02 (SOUND_LIST part V).
		body: {
			u2: core.state.u2,
			level: core.state.level,
			bodyFlow: core.bodyFlowOn(),
			bodyFilter: core.state.bodyFilter,
			bodyBeats: core.state.bodyK,
			cutawayShown: core.state.mdlShown,
			levelChanges: st.levelChanges,
			swells: st.bodySwells,
		},
		ride: {
			...core.rideStatus(rideScratch),
			starts: st.rideStarts,
			stops: st.rideStops,
			cancels: st.rideCancels,
			skips: st.rideSkips,
			eventsLast: st.rideEventsLast,
			eventsMax: st.rideEventsMax,
			bedWritesInRide: st.bedWritesInRide,
		},
		limiterReductionMinDb: round3(limiterMinDb),
		masterDb: graph ? round3(gainToDb(graph.master.appVolume.gain.value)) : null,
		// Current values of the gains the calm and session rules move
		// (UI-20: the scene stage carries bed, heartbeat and world cues).
		gains: graph
			? {
					stage: round3(graph.stage.gain.gain.value),
					heartBus: round3(graph.buses.heart.gain.value),
					heartLevel: round4(graph.heart.level.gain.value),
					ui: round3(graph.buses.ui.gain.value),
					trim: round3(graph.master.trim.gain.value),
					appVolume: round3(graph.master.appVolume.gain.value),
					room: round4(graph.room.gain.gain.value),
					bed: round4(graph.bed.gain.gain.value),
					bedLp: Math.round(graph.bed.lp.frequency.value),
					bedModDepth: graph.bed.mods.length ? round3(graph.bed.mods[0].depth.gain.value) : null,
					farQ: graph.far ? round3(graph.far.bp.Q.value) : null,
					toolNoise: round4(graph.tool.noiseGain.gain.value),
					toolSine: round4(graph.tool.gain1.gain.value),
					toolLp: Math.round(graph.tool.bp.frequency.value),
					toolType: graph.tool.bp.type,
					far: graph.far ? round4(graph.far.gain.gain.value) : null,
					farHz: graph.far ? Math.round(graph.far.bp.frequency.value) : null,
					roomLp: Math.round(graph.room.lp.frequency.value),
					pad: graph.pad ? round4(graph.pad.gain.gain.value) : null,
				}
			: null,
	};
}

function round3(x) {
	return Math.round(x * 1000) / 1000;
}
function round4(x) {
	return Math.round(x * 10000) / 10000;
}
