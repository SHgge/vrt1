/**
 * @file The generalised treatment-model program `Bio_TreatmentModel`
 * (owner: cell-lookdev-artist). ART_BIBLE K.2 (Update 01), D.13 (Scene 4);
 * render review U01 condition C1 (docs/reviews/render-2026-12-05-U01-budget.md).
 *
 * ONE hand-written source for every lengthwise-cut artery model:
 *   - mode 0 (legacy, Scene 4 at 100x, treatment.js): two baked position
 *     sets blended by `uOpen`, band code per vertex (`aBand`), as before;
 *   - mode 1 (the cutaway LAD at 40x, cutaway.js): every position is
 *     computed in the vertex shader from STATE UNIFORMS (burden profile,
 *     remodelling, cap, core, crack, clot fill, block, healed step, stent
 *     open, true-blood view) and per-vertex attributes only (`aCutA` =
 *     x, t, code, mode; `aCutB` = anchor A, anchor B, angle, extra). A
 *     state change is a uniform change: nothing rebuilt, nothing uploaded;
 *   - mode 2 (the wall close-up at 2,000x, wall-closeup.js, D-052): static
 *     positions in drawn metres, codes 40-43 (lining from above, its cut
 *     edge, the cut face, the channel behind), the age in `uWall`.
 * The mode is a UNIFORM (`uMode`), so every user shares one program key
 * (same source, no define). The fog chunks are in (fog: true, the world
 * fade and the calm glass reach every instance; `uFogAmount` 1).
 *
 * Light: lamp-and-fill with wrap, as the Scene 4 model had; the uniforms
 * are per material by default (Scene 4 keeps its dim room values) and the
 * cutaway passes the room's shared daylight objects (lighting.js
 * ROOM_SHARED). The lumen surface carries a broad wet sheen from the
 * analytic two-colour reflection (K.2.3); cut faces are matte specimen
 * faces with a thin bright bevel at their outer edges.
 *
 * The section maths below (GLSL `section()`) has a JS twin in cutaway.js
 * (`cutawaySection`): the two must stay identical (the sim clips its lanes
 * with the JS twin, audits check both).
 */
import * as THREE from 'three';

import { addFogUniforms } from '../render/fog.js';

/** Band codes of mode 1 (fragment colour and pattern). */
export const CUT_CODE = Object.freeze({
	lumen: 0,
	intima: 1, // inner layer / plaque on the cut face; depth from the lumen
	media: 2,
	adventitia: 3,
	adventitiaEdge: 4, // top outer layer: bevel at the outer edge
	fat: 5,
	muscleEdge: 6, // muscle sliver: bevel at the bottom edge
	clot: 7,
	fluid: 8, // «Бодит цус» face in the cut plane
	outer: 9,
	slabFat: 10,
	slabMuscle: 11,
	ringLumen: 12,
	ringDash: 13,
	wire: 14, // V3.1 tools in the same mesh (T-009): guide wire
	shaft: 15, // the balloon catheter's own shaft over the wire (bio V3.1 Q-B)
	balloon: 16, // balloon / the stent's delivery balloon (crimped stent on it)
});

/**
 * The cap at the crack-prone upstream shoulder (K.2.5 row 6; bio B3, F-185
 * round 5 (i)): the cap's thickness `uPlq.y` is reduced by `thin` within
 * `near` of the crack x and back to full over `far` (model metres). Today
 * (cap 4 mm of model = 100 um) the shoulder carries 4 x 0.58 = 2.32 mm =
 * 58 um, the value the lens shows in section at the cap station (which
 * lies 3.2 cm upstream of the crack, inside `near`). ONE set of numbers
 * for the model's shader and the lens (src/bio/lens.js LENS_SECTION).
 */
export const CAP_SHOULDER = Object.freeze({ thin: 0.42, near: 0.035, far: 0.07 });

/**
 * Where the lipid core sits (bio 2026-12-10 defect 1; F-080: the core starts
 * close to the media and is large under a thin cap): a lens ON the inner
 * elastic sheet. Along x it is full between `a` and `b` (model metres; the
 * tear at -0.09 and the crest at -0.02 inside), fading over `ra` upstream
 * and `rb` downstream (the pale shoulders). Its base keeps `gap` x the
 * plaque thickness above the sheet (<= 0.2); its top rises to the cap as
 * the core share grows (full at share 0.5, age 65). Measured with the JS
 * twin: core 5 / 19 / 34 / 40 % of the plaque's cut area at 35 / 45 / 55 /
 * 65 (bio: 25-45 % at 65).
 */
export const CORE_LENS = Object.freeze({ a: -0.11, b: -0.04, ra: 0.03, rb: 0.1, gap: 0.18 });

/** Geometry modes of mode 1 (aCutA.w). */
export const CUT_MODE = Object.freeze({
	column: 0, // cut face at z = 0 (or a small offset), between two anchors
	lumen: 1, // far-half lumen surface, angle in aCutB.z (pi..2 pi)
	outer: 2, // outer surface of the far half, angle 0..pi
	slabBottom: 3, // bottom of the fat / muscle slab, t along -z
	slabBack: 4, // back face of the slab, t between two anchors
	slabShelf: 5, // fat shelf beside the artery at the axis height
	ring: 6, // the ring section on its arm (full circle, curves A -> B)
	end: 7, // end faces of the model (half circle), x = aCutB.w
	ringDash: 8, // dashed age-15 outline on the ring (radius aCutB.w)
	tool: 9, // V3.1 tools: tube round the smoothed channel centre (aCutB.x kind 0 wire, 1 shaft, 2 balloon)
});

/** Colour slots of `uCol` (sRGB hex, lit side). */
export const MODEL_COLOR_SLOTS = Object.freeze([
	0xede6da, // 0 Wall Milk (lining, lumen surface)
	0xe4dac6, // 1 Cap Ivory (inner layer, cap)
	0xd0ad52, // 2 Core Paste
	0xe0ae38, // 3 Lipid Yellow
	0xe9cc78, // 4 Foam Butter
	0x8e6f6a, // 5 Elastic Model (inner elastic sheet)
	0xc98c86, // 6 Media Rose
	0xd6cbb6, // 7 Adventitia Linen
	0xe6cf96, // 8 Groove Fat
	0x8e3a2f, // 9 Myocardium
	0xc6c1b6, // 10 Thrombus Pale
	0x64140f, // 11 Thrombus Dark
	0xa8201a, // 12 Blood Scarlet
	0xc6c9cb, // 13 Stent Alloy
	0x9aa1a8, // 14 Satin Steel (cut-mark line)
	0xe8ecea, // 15 crystal glass
	0xf3efe4, // 16 calcium chalk
	0xe3c894, // 17 Plasma Amber
	0xd2c6b0, // 18 outer surface (adventitia, satin)
	0xe8d6a8, // 19 legacy: plaque seen from the lumen
	0xd9ccb2, // 20 legacy: plaque base (fibrous)
	0x3a2e2e, // 21 legacy: elastic line
	0xcbbfa8, // 22 legacy: outer surface
	0x5a4a46, // 23 dashed outline on the ring
	0xf0dcd3, // 24 Cap Blush (the fibrous cap: pink-white collagen over the core; T-009)
	0xc4d0d6, // 25 Balloon Film (pale blue-grey polymer, opaque; never the brightest thing)
	0x6e8796, // 26 Shaft Slate (catheter shaft, plain instrument)
	0xecc9bd, // 27 Lining Rose (the living lining seen through plasma; T-009)
]);

const VERTEX = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
uniform float uMode;
${/* legacy (mode 0) */ ''}attribute vec3 aOpen;
attribute vec3 aOpenNormal;
attribute vec2 aBand;
uniform float uOpen;
${/* cutaway (mode 1) */ ''}attribute vec4 aCutA; ${/* x, t, code, geometry mode */ ''}
attribute vec4 aCutB; ${/* anchor A, anchor B, angle, extra */ ''}
uniform vec4 uAge; ${/* peak severity, throat lumen radius, inner-layer thickness, streak */ ''}
uniform vec4 uPlq; ${/* core share, cap thickness, foam, crystals */ ''}
uniform vec4 uClot; ${/* pale, red, block, x of the crack */ ''}
uniform vec4 uHeal; ${/* healed 0-1, x of the healed crack, step severity, crack open 0-1 */ ''}
uniform vec4 uStent; ${/* open 0-1, struts shown 0-1, x0, x1 */ ''}
uniform vec4 uView; ${/* true blood 0/1, ring x, plasma tint, line width */ ''}
uniform vec4 uGeo; ${/* healthy lumen radius, max inner-sheet radius, media, adventitia */ ''}
uniform vec4 uProf; ${/* plaque start, throat, plaque end, fat thickness on the ring */ ''}
uniform vec4 uCoreX; ${/* core start, core end, fat bottom, muscle bottom */ ''}
uniform vec4 uRing; ${/* ring origin x offset, y, z, muscle thickness on the ring */ ''}
uniform vec4 uShow; ${/* ring shown 0/1, exposure lift (V3.1 on the slate), drawn red-cell diameter (clot), look pass 0 / 1 */ ''}
uniform vec4 uTool; ${/* wire tip x, balloon inflate 0-1, balloon slide, balloon 0 none / 1 plain / 2 stent (crimped) / 3 stent balloon emptied */ ''}
uniform vec4 uTool2; ${/* balloon centre x, half length, taper, folded radius */ ''}
uniform vec4 uTool3; ${/* balloon full radius, wire radius, shaft radius, tool entry x */ ''}
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec4 vA; ${/* x, depth from anchor A, strip height, code */ ''}
varying vec4 vB; ${/* section y, angle, clot flag, aux (clot top / plaque under) */ ''}
varying vec4 vC; ${/* plaque thickness under (lumen), cap, core mask, in-stent */ ''}

struct Sec { float r; float yl; float R; float yc; float hc; float o; float T; };

float plaqueProfile(float x) {
	return x < uProf.y ? smoothstep(uProf.x, uProf.y, x) : 1.0 - smoothstep(uProf.y, uProf.z, x);
}

Sec section(float x) {
	Sec S;
	${/* healed crack (F-191): the whole deposit a step thicker, so the throat
	   and the ring narrow by the step; the new layer is drawn at uHeal.y */ ''}float s = (uAge.x + uHeal.z * uHeal.x) * plaqueProfile(x);
	float tI = uAge.z;
	float r0 = uGeo.x;
	float R0 = r0 + tI;
	float Rm = max(uGeo.y, R0);
	float R = R0 + (Rm - R0) * min(s, 0.4) / 0.4;
	float r = s <= 0.4 ? r0 : max(r0 - (r0 - uAge.y) * (s - 0.4) / 0.6, 0.006);
	${/* balloon / stent: the lumen opens to the healthy radius (S1 C.7), 65 % of
	   the plaque area stays
	   (pressed, still there, F-123; hyp.); the full balloon (o 0.85) has
	   pressed the clot flat (at most 4 mm) */ ''}float inS = smoothstep(uStent.z - 0.02, uStent.z + 0.02, x) * (1.0 - smoothstep(uStent.w - 0.02, uStent.w + 0.02, x));
	float o = uStent.x * inS;
	float A = R * R - r * r;
	float rs = mix(r, max(r, r0), o);
	R = sqrt(rs * rs + A * (1.0 - 0.35 * o));
	r = rs;
	S.r = r;
	S.R = R;
	S.yl = r0 - r;
	S.yc = r0 + tI - R;
	S.o = o;
	S.T = (S.yl - r) - (S.yc - R);
	${/* clot: fraction of the lumen diameter filled from the plaque surface */ ''}float xc = uClot.w;
	float bp = 1.0 - smoothstep(0.015, 0.05, abs(x - xc - 0.01));
	float ext = 0.13 * uClot.y;
	float br = smoothstep(xc - 0.01, xc + 0.03, x) * (1.0 - smoothstep(xc + 0.05 + ext, xc + 0.1 + ext, x));
	float bb = smoothstep(xc - 0.03, xc + 0.01, x) * (1.0 - smoothstep(xc + 0.1, xc + 0.15, x));
	float fill = max(max(uClot.x * 0.45 * bp, uClot.y * 0.72 * br), uClot.z * bb);
	${/* the pale head is lumpy toward the lumen (bio 2026-12-10 defect 5) */ ''}fill *= 1.0 + 0.12 * (1.0 - smoothstep(xc + 0.02, xc + 0.06, x)) * (0.6 * sin(x * 210.0) + 0.4 * sin(x * 83.0 + 1.3));
	float hc = 2.0 * r * min(fill, 1.0);
	S.hc = mix(hc, min(hc, 0.004), min(o / 0.85, 1.0));
	return S;
}

${/* the tools' line: the channel centre smoothed over +-3.5 cm (a wire is
   stiff; it never follows every corner of the plaque) */ ''}float toolPathY(float x) {
	Sec a = section(x - 0.035);
	Sec b = section(x);
	Sec c = section(x + 0.035);
	return 0.25 * (a.yl + 2.0 * b.yl + c.yl);
}

float anchorY(float id, Sec S) {
	float tM = uGeo.z;
	float tA = uGeo.w;
	if (id < 0.5) return S.yc + S.R + tM + tA;
	if (id < 1.5) return S.yc + S.R + tM;
	if (id < 2.5) return S.yc + S.R;
	if (id < 3.5) return S.yl + S.r;
	if (id < 4.5) return S.yl - S.r + S.hc;
	if (id < 5.5) return S.yl - S.r;
	if (id < 6.5) return S.yc - S.R;
	if (id < 7.5) return S.yc - S.R - tM;
	if (id < 8.5) return S.yc - S.R - tM - tA;
	if (id < 9.5) return uCoreX.z;
	return uCoreX.w;
}

${/* A closed curve of the section at angle a (y up, z towards the student):
   0 lumen, 2 inner sheet, 3 media outside, 4 outer, 5 fat, 6 muscle,
   7 lumen centre, 8 / 9 inside / outside a fixed circle of radius rad
   round the healthy axis (the dashed age-15 outline). */ ''}vec2 curve(float id, float a, Sec S, float rad) {
	vec2 u = vec2(cos(a), sin(a));
	float tM = uGeo.z;
	float tA = uGeo.w;
	if (id < 0.5) return vec2(S.yl, 0.0) + S.r * u;
	if (id < 2.5) return vec2(S.yc, 0.0) + S.R * u;
	if (id < 3.5) return vec2(S.yc, 0.0) + (S.R + tM) * u;
	float ro = S.R + tM + tA;
	if (id < 4.5) return vec2(S.yc, 0.0) + ro * u;
	float fat = uProf.w * smoothstep(0.35, -0.5, u.x);
	if (id < 5.5) return vec2(S.yc, 0.0) + (ro + fat) * u;
	float mus = uRing.w * smoothstep(-0.55, -0.85, u.x);
	if (id < 6.5) return vec2(S.yc, 0.0) + (ro + fat + mus) * u;
	if (id < 7.5) return vec2(S.yl, 0.0);
	if (id < 8.5) return (rad - 0.0012) * u;
	return (rad + 0.0012) * u;
}

void main() {
	vec3 p;
	vec3 n;
	if (uMode < 0.5) {
		p = mix(position, aOpen, uOpen);
		n = normalize(mix(normal, aOpenNormal, uOpen));
		vA = vec4(p.x, p.y, aBand.y, aBand.x + 20.0);
		vB = vec4(p.y, 0.0, 0.0, 0.0);
		vC = vec4(0.0);
	} else if (uMode > 1.5) {
		${/* the wall close-up (mode 2, wall-closeup.js): static drawn positions;
		   aCutA = code, three values per code, aCutB = four more */ ''}p = position;
		n = normal;
		vA = vec4(p, aCutA.x);
		vB = aCutB;
		vC = vec4(aCutA.yzw, 0.0);
	} else {
		float x = aCutA.x;
		float t = aCutA.y;
		float code = aCutA.z;
		float gm = aCutA.w;
		float ringX = uView.y;
		bool sectional = gm > 5.5;
		float sx = sectional && gm < 6.5 || gm > 7.5 ? ringX : x;
		Sec S = section(sx);
		float depth = 0.0;
		float H = 0.0;
		float clotFlag = 0.0;
		float aux = S.yl - S.r + S.hc;
		float ang = aCutB.z;
		if (gm < 0.5) {
			float ya = anchorY(aCutB.x, S);
			float yb = anchorY(aCutB.y, S);
			${/* the fluid face exists only in the true-blood view */ ''}if (code > 7.5 && code < 8.5 && uView.x < 0.5) yb = ya;
			p = vec3(x, mix(ya, yb, t), aCutB.w);
			n = vec3(0.0, 0.0, 1.0);
			H = abs(yb - ya);
			depth = t * H;
		} else if (gm < 1.5) {
			float c = cos(ang);
			float s = sin(ang);
			float y = S.yl + S.r * c;
			n = vec3(0.0, -c, -s);
			if (y < aux) { y = aux; n = vec3(0.0, 1.0, 0.0); clotFlag = 1.0; }
			p = vec3(x, y, S.r * s);
			H = S.T * smoothstep(0.2, -0.85, c);
		} else if (gm < 2.5) {
			float ro = S.R + uGeo.z + uGeo.w;
			n = vec3(0.0, cos(ang), -sin(ang));
			p = vec3(x, S.yc + ro * n.y, ro * n.z);
		} else if (gm < 3.5) {
			p = vec3(x, anchorY(aCutB.x, S), -t * aCutB.w);
			n = vec3(0.0, -1.0, 0.0);
		} else if (gm < 4.5) {
			float ya = anchorY(aCutB.x, S);
			float yb = aCutB.y < -0.5 ? S.yc : anchorY(aCutB.y, S);
			p = vec3(x, mix(ya, yb, t), -aCutB.w);
			n = vec3(0.0, 0.0, -1.0);
		} else if (gm < 5.5) {
			float ro = S.R + uGeo.z + uGeo.w;
			p = vec3(x, S.yc, mix(-ro * 0.98, -aCutB.w, t));
			n = vec3(0.0, 1.0, 0.0);
		} else if (gm > 8.5) {
			${/* V3.1 tools (T-009): tubes round the smoothed channel centre, in
			   this program (0 programs, 0 draws). x = s along the entry .. +0.66;
			   kind 0 the wire (vertices past the tip gather at it; the last
			   3 cm a soft J), 1 the balloon's own shaft (entry .. balloon), 2 the
			   balloon (pleated when folded; never wider than the channel it
			   presses; every tool kept inside the healthy lumen, the guard
			   after the branches). Hidden tools collapse to one point. */ ''}float kind = aCutB.x;
			float s = x;
			float r = uTool3.y;
			float xt = uTool3.w + 0.66 * s;
			float bx0 = uTool2.x - uTool2.y - uTool2.z + uTool.z;
			bool hide = false;
			vec2 c = vec2(0.0);
			if (kind < 0.5) {
				hide = uTool.x < uTool3.w + 0.004;
				depth = uTool.x - xt;
				xt = min(xt, uTool.x);
			} else if (kind < 1.5) {
				hide = uTool.w < 0.5;
				xt = mix(uTool3.w, bx0 + 0.004, s);
				r = uTool3.z * (1.0 - 0.35 * smoothstep(0.9, 1.0, s));
			} else {
				hide = uTool.w < 0.5;
				float xx = s * 2.0 - 1.0;
				float L = uTool2.y + uTool2.z;
				float infl = clamp((uTool.y - 0.1 * (1.0 - min(1.0, abs(xx * L) / uTool2.y))) / 0.9, 0.0, 1.0);
				infl = infl * infl * (3.0 - 2.0 * infl);
				float folded = uTool2.w * (0.75 + 0.35 * abs(cos(1.5 * ang)));
				xt = uTool2.x + xx * L + uTool.z;
				${/* it fills the OPEN channel (the lumen's top is always r0 ..
				   the pressed clot's top), centred in it */ ''}Sec B = section(xt);
				float bb = B.yl - B.r + B.hc;
				r = min(mix(folded, uTool3.x, infl), max(0.485 * (uGeo.x - bb), folded));
				float taper = 1.0 - smoothstep(uTool2.y, L, abs(xx * L));
				r = mix(uTool3.z * 0.8, r, taper);
				c = vec2(0.5 * (uGeo.x + bb), taper * infl);
				depth = xx * L;
				H = infl;
			}
			float yc = mix(toolPathY(xt), c.x, c.y);
			r = min(r, uGeo.x - 0.002 - abs(yc));
			${/* the wire's soft J tip bends up in the last 3 cm */ ''}if (kind < 0.5) yc += 0.012 * pow(1.0 - clamp((uTool.x - xt) / 0.03, 0.0, 1.0), 2.0);
			n = vec3(0.0, cos(ang), sin(ang));
			p = hide ? vec3(uTool3.w, 0.0, 0.0) : vec3(xt, yc + r * n.y, r * n.z);
			sx = xt;
			vB.x = p.y;
		} else {
			${/* sections: the ring on its arm (6, 8) and the two end faces (7) */ ''}vec2 pa = curve(aCutB.x, ang, S, aCutB.w);
			vec2 pb = curve(aCutB.y, ang, S, aCutB.w);
			vec2 q = mix(pa, pb, t);
			H = length(pb - pa);
			depth = t * H;
			if (gm < 7.5 && gm > 6.5) {
				float side = sign(aCutB.w);
				p = vec3(aCutB.w, q.x, q.y);
				n = vec3(side, 0.0, 0.0);
			} else {
				p = vec3(ringX + uRing.x + q.y, uRing.y + q.x, uRing.z + (gm > 7.5 ? 0.0015 : 0.0));
				n = vec3(0.0, 0.0, 1.0);
			}
			vB.x = q.x;
		}
		${/* V3.1: the ring section on its arm hidden (a clean cut, D-047) */ ''}if (uShow.x < 0.5 && ((gm > 5.5 && gm < 6.5) || (gm > 7.5 && gm < 8.5))) p = vec3(0.0, uRing.y, 0.0);
		float coreMask = smoothstep(${(CORE_LENS.a - CORE_LENS.ra).toFixed(3)}, ${CORE_LENS.a.toFixed(3)}, sx) * (1.0 - smoothstep(${CORE_LENS.b.toFixed(3)}, ${(CORE_LENS.b + CORE_LENS.rb).toFixed(3)}, sx));
		float capT = uPlq.y * (1.0 - ${CAP_SHOULDER.thin.toFixed(3)} * (1.0 - smoothstep(${CAP_SHOULDER.near.toFixed(3)}, ${CAP_SHOULDER.far.toFixed(3)}, abs(sx - uClot.w))));
		${/* R2-4 (bio 2026-12-10 round 2): on the cut face the cap is measured
		   down the column, so on a steep flank it drew thinner than its
		   value across the surface; the column depth is stretched by the
		   flank's slope so the cap is its full thickness everywhere */ ''}if (gm < 0.5) {
			Sec s0 = section(sx - 0.004);
			Sec s1 = section(sx + 0.004);
			float slope = ((s1.yl - s1.r) - (s0.yl - s0.r)) / 0.008;
			capT *= min(sqrt(1.0 + slope * slope), 3.0);
		}
		vA = vec4(sx, depth, H, code);
		if (!(gm > 5.5)) vB.x = p.y;
		vB.y = ang;
		vB.z = clotFlag;
		vB.w = aux;
		vC = vec4(gm > 0.5 && gm < 1.5 ? H : S.T, capT, coreMask, S.o);
	}
	vec4 w = modelMatrix * vec4(p, 1.0);
	vWorldPos = w.xyz;
	vWorldNormal = normalize(mat3(modelMatrix) * n);
	vec4 mvPosition = viewMatrix * w;
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}
`;

const FRAGMENT = /* glsl */ `
#include <common>
#include <fog_pars_fragment>
#include <dithering_pars_fragment>
uniform float uMode;
uniform vec3 uCol[28];
uniform vec3 uKeyDir;
uniform vec3 uKeyColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform float uWrap;
uniform float uWet;
uniform vec4 uAge;
uniform vec4 uPlq;
uniform vec4 uClot;
uniform vec4 uHeal;
uniform vec4 uStent;
uniform vec4 uView;
uniform vec4 uCoreX;
uniform vec4 uShow;
uniform vec4 uTool;
uniform vec4 uTool2;
uniform vec4 uGeo;
uniform vec4 uSect; ${/* drawn metres per model metre (the V3.1 section's scale; the relief), -, -, - */ ''}
uniform vec4 uWall; ${/* close-up: lining to inner elastic sheet (um), lipid gathered 0-1, window depth (um), drawn m per um */ ''}
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec4 vA;
varying vec4 vB;
varying vec4 vC;

float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec2 h22(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }

${/* distance to the nearest septum of a lobule pattern (cells of size c) */ ''}float lobules(vec2 p, float c) {
	vec2 q = p / c;
	vec2 i = floor(q);
	vec2 f = fract(q);
	float d1 = 8.0;
	float d2 = 8.0;
	for (int j = -1; j <= 1; j++) {
		for (int k = -1; k <= 1; k++) {
			vec2 g = vec2(float(k), float(j));
			vec2 r = g + 0.15 + 0.7 * h22(i + g) - f;
			float dd = dot(r, r);
			if (dd < d1) { d2 = d1; d1 = dd; } else if (dd < d2) { d2 = dd; }
		}
	}
	return (sqrt(d2) - sqrt(d1)) * c;
}

${/* bubbles: 0 in a bubble's middle, 1 at its rim (cells of size c) */ ''}float bubbles(vec2 p, float c) {
	vec2 q = p / c;
	vec2 i = floor(q);
	vec2 o = 0.25 + 0.5 * h22(i);
	return clamp(length(fract(q) - o) / (0.32 + 0.12 * h21(i + 3.1)), 0.0, 1.5);
}

${/* smooth value noise (4 hashes; used only on the plaque and clot areas) */ ''}float vnoise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + 1.0), f.x), f.y);
}

${/* look pass: a cut layer swells a little out of the cut (soft tissue),
   0 at both of its edges so the height field stays continuous */ ''}float pillow(float d, float T) {
	return 0.09 * min(T, 0.02) * sin(3.14159265 * clamp(d / max(T, 1e-4), 0.0, 1.0));
}

${/* an antialiased line family: 1 on the lines of u (period 1), half width w */ ''}float lineAA(float u, float w) {
	float g = abs(fract(u) - 0.5);
	float aa = max(fwidth(u), 1e-4);
	return 1.0 - smoothstep(w - aa, w + aa, g);
}

${/* The clot (T-009; F-099..F-107, D.11): a pale platelet-rich HEAD at the
   tear (cream-grey, clumped) and a red TAIL downstream: red cells caught
   and packed in the fibrin net (discs at the model cells' own drawn size
   uShow.z, face-on with the paler dimple or tilted to ellipses; dark gaps
   between them) in a faint pale fibrin haze (no single thread until
   NOTE.note.6 has a {KF}: bio D-7). No glow, pooling or drips. */ ''}vec3 clotColour(float x, vec2 p) {
	float headEnd = uClot.w + 0.02 + 0.03 * uClot.x * (1.0 - 0.5 * uClot.y);
	float pale = 1.0 - smoothstep(headEnd - 0.01, headEnd + 0.012, x + 0.006 * sin(p.y * 300.0));
	${/* head: soft clumps of pale platelet aggregate, a little warm */ ''}float n1 = vnoise(p / 0.0045);
	vec3 head = mix(uCol[10], uCol[24], 0.35) * (0.8 + 0.16 * n1 + 0.1 * vnoise(p / 0.0016));
	${/* defined clumps with shaded crevices (not fog) */ ''}head *= 0.8 + 0.22 * smoothstep(0.0, 0.0014, lobules(p, 0.0065));
	float c = max(uShow.z, 0.003);
	vec2 q = p / c;
	vec2 i = floor(q);
	vec2 f = fract(q) - 0.5 - (h22(i + 2.3) - 0.5) * 0.22;
	float tilt = 0.35 + 0.65 * h21(i + 5.3);
	float a = 6.2831853 * h21(i + 1.7);
	vec2 e = vec2(dot(f, vec2(cos(a), sin(a))), dot(f, vec2(-sin(a), cos(a))) / tilt);
	float rr = length(e) / 0.47;
	float disc = 1.0 - smoothstep(0.82, 1.0, rr);
	float dimple = smoothstep(0.55, 0.85, tilt) * (1.0 - smoothstep(0.0, 0.55, rr));
	vec3 cell = uCol[12] * (0.7 + 0.12 * h21(i + 9.1));
	cell = mix(cell, uCol[12] * 1.02, dimple * 0.5);
	cell *= 1.0 - 0.18 * smoothstep(0.6, 1.0, rr);
	vec3 tail = mix(uCol[11] * (0.85 + 0.2 * n1), cell, disc);
	${/* fibrin: soft patchy paling in the gaps, no edges, no direction */ ''}float fib = smoothstep(0.2, 0.9, vnoise(p / 0.009 + 3.0));
	tail = mix(tail, uCol[10] * 0.9, fib * 0.2 * (1.0 - disc));
	return mix(tail, head, pale);
}

void main() {
	int code = int(vA.w + 0.5);
	float x = vA.x;
	float d = vA.y;
	float T = vA.z;
	vec2 cp = vec2(x, vB.x);
	vec3 albedo = uCol[0];
	float wet = 0.0;
	float bevel = 0.0;
	bool unlit = false;
	float lw = uView.w;
	${/* V3.1 look pass (uShow.w 1 on route V only; ART_BIBLE V.12.4): a
	   height field in model metres for the cut face's relief and the
	   lining's grain, turned into a shading normal after the branches */ ''}float lk = uShow.w;
	float bump = 0.0;
	float sssK = 0.0;
	vec4 post = vec4(0.0);
	${/* the fine relief fades out where a pixel covers more than about 2 mm
	   drawn (no crawling sheen on the headset; the 2 mm grain shimmered) */ ''}float fade = 1.0 - smoothstep(0.002, 0.0035, length(fwidth(vWorldPos)));
	if (code >= 40) {
		${/* the wall close-up (mode 2, wall-closeup.js; ART_BIBLE V.13): drawn
		   metres in vA.xyz, P in micrometres of the real wall (uWall.w drawn m
		   per um), P.y the depth under the lining's surface */ ''}float k = uWall.w;
		vec3 lin = mix(uCol[0], uCol[27], 0.55);
		vec3 haze = mix(lin, uCol[17], 0.5) * 0.8;
		if (code == 40) {
			${/* the lining from above: polygonal cells (plaque-prone site, F-035),
			   each junction a fine soft furrow, the oval nucleus raised (art
			   estimate), a broad moist sheen (no sugar coat drawn, F-036); the
			   plain channel's tone toward the back */ ''}float e = vC.x / k;
			float junc = 1.0 - smoothstep(0.0, 0.7 + fwidth(e), e);
			float nr = dot(vB.xy, vB.xy);
			albedo = lin * (0.74 + 0.08 * vC.y) * (1.0 - 0.2 * junc);
			albedo = mix(albedo, albedo * vec3(0.9, 0.86, 0.9), 0.75 * (1.0 - smoothstep(0.7, 1.0, nr)));
			albedo = mix(albedo, uCol[3], 0.1 * uWall.y * vnoise(vA.xz / k / 30.0));
			bump = k * (0.6 * smoothstep(0.0, 4.0, e) + vB.z * max(1.0 - nr, 0.0));
			${/* V4 step 1 (wall-closeup.js setLining): vB.w > 0 small raised
			   surface marks on the changed cells (a model: «Загвар»), < 0 the
			   hint's lift of the patch before the press */ ''}vec2 gm = vA.xz / k / 6.0;
			vec2 gi = floor(gm);
			float mk = max(vB.w, 0.0) * step(h21(gi + 8.0), 0.32) * (1.0 - smoothstep(0.17, 0.24, length(gm - gi - 0.25 - 0.5 * h22(gi + 4.0))));
			albedo = mix(albedo, uCol[6], 0.6 * mk);
			bump += k * 0.9 * mk;
			albedo = mix(albedo, albedo * 1.4 + vec3(0.0, 0.03, 0.04), max(-vB.w, 0.0));
			wet = 0.4;
			sssK = 1.0;
			post = vec4(haze, 0.85 * smoothstep(0.3, 1.0, vC.z));
		} else if (code == 41) {
			${/* the lining's cut edge: the sheet of cells (drawn 4 um, V.note.21), a
			   cut nucleus where one crosses the cut, each junction a fine line
			   (cells meet edge to edge, no gap: F-217 (2)), a faint basement
			   line under it */ ''}float jd = vC.z / k;
			float yy = vA.y / k;
			float lo = -3.0 * vC.x;
			float hi = vB.y - 0.8 * vC.x;
			float nu = smoothstep(0.1, 0.3, vC.x) * smoothstep(lo, lo + 0.5, yy) * (1.0 - smoothstep(hi - 0.5, hi, yy));
			albedo = mix(lin * (0.97 + 0.06 * vC.y), uCol[5] * 1.3, 0.5 * nu);
			albedo *= (1.0 - 0.14 * (1.0 - smoothstep(0.0, 0.5 + fwidth(jd), jd))) * (0.9 + 0.1 * smoothstep(0.0, 0.12, vB.x));
			bump = k * 0.8 * nu;
			sssK = 1.0;
		} else if (code == 42) {
			${/* the cut face under the lining: the inner layer (sparse matrix, a few
			   spindle smooth-muscle cells, lipid gathering under the lining with
			   age), the inner elastic sheet (bright, glassy, gently wavy, a few
			   windows), the top of the media (its cells run ROUND the vessel, so
			   this lengthwise cut shows them in cross-section) */ ''}vec2 P = vec2(vB.x > 0.5 ? vA.z : vA.x, -vA.y) / k;
			float dd = P.y;
			float ie = dd - uWall.x - 1.25 - 1.1 * sin(P.x * 0.15) - 0.35 * sin(P.x * 0.41 + 1.3);
			float aw = fwidth(ie);
			if (ie < 0.0) {
				albedo = mix(uCol[1], uCol[27], 0.5) * (1.2 + 0.08 * smoothstep(40.0, 0.0, dd) + 0.12 * vnoise(P * vec2(0.06, 0.45)) + 0.06 * vnoise(P * vec2(0.2, 1.1) + 7.0));
				vec2 gs = vec2(80.0, 30.0);
				vec2 gi = floor(P / gs);
				float hh = h21(gi + 3.7);
				vec2 q = P - gi * gs - gs * vec2(0.5, 0.3 + 0.4 * h21(gi + 1.3));
				float a = (hh - 0.22) * 0.5;
				vec2 r = vec2(dot(q, vec2(cos(a), sin(a))), dot(q, vec2(-sin(a), cos(a))));
				float L = 24.0 + 24.0 * hh;
				float sp = step(hh, 0.45) * smoothstep(3.0, 6.0, dd) * (1.0 - smoothstep(-6.0, -3.0, ie));
				${/* C-3: each spindle is a CELL lying in the matrix, not a slit: a
				   fusiform body (parabolic taper), a fill a little warmer than the
				   matrix (toward Media Rose at about its brightness, low contrast) that fades over
				   its outer half (soft edge, no outline), a darker cigar nucleus;
				   no relief (a relief step lit a bright top rim and a dark under-rim) */ ''}float w = 2.4 * max(1.0 - r.x * r.x / (L * L), 0.0);
				float cell = sp * (1.0 - smoothstep(0.4, 1.1, abs(r.y) / max(w, 0.001)));
				float nuc = sp * (1.0 - smoothstep(0.55, 1.0, length(r / vec2(7.5, 1.3))));
				albedo *= 1.0 - cell * vec3(-0.04, 0.08, 0.11);
				albedo = mix(albedo, mix(uCol[5], uCol[6], 0.4) * 1.1, 0.45 * nuc);
				${/* held fat gathers deep in the layer, above the sheet (F-216), and
				   only there: the drop test is a STRICT '<' (the hash is exactly 0 in
				   about 1 of 256 cells, which step() drew even at gather 0) */ ''}float band = uWall.y * smoothstep(-40.0, -14.0, ie) * (1.0 - smoothstep(-4.0, -1.5, ie));
				vec2 gl = floor(P / 9.0);
				vec2 fl = P - (gl + 0.25 + 0.5 * h22(gl + 11.0)) * 9.0;
				float drop = float(h21(gl + 5.1) < 0.55 * band) * (1.0 - smoothstep(1.6 + 1.6 * h21(gl), 2.2 + 1.6 * h21(gl), length(fl)));
				albedo = mix(albedo, mix(uCol[3], uCol[4], 0.5) * 1.15, 0.1 * band + 0.5 * drop);
				bump += k * 0.4 * drop;
				sssK = 1.0 - smoothstep(0.0, 25.0, dd);
			} else {
				float m = ie - 1.25;
				vec2 g = vec2(P.x / 7.0 + 0.5 * mod(floor(m / 6.5), 2.0), m / 6.5);
				vec2 gi = floor(g);
				vec2 q = (fract(g) - 0.5) * vec2(7.0, 6.5) - (h22(gi) - 0.5) * 1.4;
				float hh = h21(gi + 9.2);
				float cell = 1.0 - smoothstep(0.82, 1.0, length(q / (vec2(2.9, 2.4) * (0.88 + 0.24 * hh))));
				float nuc = step(hh, 0.4) * (1.0 - smoothstep(0.75, 1.0, length(q / vec2(1.5, 1.25))));
				albedo = mix(uCol[6], uCol[1], 0.3) * mix(1.12, 1.2 + 0.04 * hh, cell);
				albedo = mix(albedo, uCol[5] * 1.2, 0.35 * nuc);
				albedo *= 1.0 - 0.22 * (1.0 - smoothstep(0.0, 2.5, m));
				bump = k * (0.3 * cell + 0.15 * nuc);
			}
			float fx = P.x / 38.0;
			float sheet = (1.0 - smoothstep(1.25 - aw, 1.25 + aw, abs(ie))) * (1.0 - step(h21(vec2(floor(fx), 5.0)), 0.35) * (1.0 - smoothstep(0.015, 0.035, abs(fract(fx) - 0.5))));
			albedo = mix(albedo, vec3(1.02, 0.97, 0.95), sheet);
			bump += k * 0.7 * sheet;
			${/* the window's lower cut edge in shade */ ''}albedo *= 0.82 + 0.18 * smoothstep(0.0, 5.0, uWall.z - dd);
		} else if (code == 44) {
			${/* the V4 white cell above the lining (wall-closeup.js): Leuko Pearl,
			   a folded surface (F-023) that turns with the roll, no nucleus seen */ ''}albedo = uCol[0] * vec3(0.78, 0.8, 0.82);
			bump = k * 0.16 * (vnoise(vB.xy * 0.9) + vnoise(vB.zy * 0.9 + 3.1) + 0.5 * vnoise(vB.xz * 1.8));
			wet = 0.3;
			sssK = 0.7;
		} else if (code == 45) {
			${/* the white cell cut by the face: pale cytoplasm, the indented
			   (kidney) nucleus, a soft darker membrane edge (no outline) */ ''}vec2 q = mat2(0.92, 0.39, -0.39, 0.92) * vB.xy;
			float nu = 1.0 - smoothstep(-0.04, 0.04, max(length(q + vec2(0.05, 0.0)) - 0.55, 0.3 - length(q - vec2(0.5, 0.3))));
			albedo = uCol[0] * vec3(0.86, 0.84, 0.83) * (0.95 + 0.1 * vnoise(vA.xy / k * 1.7));
			albedo = mix(albedo, mix(uCol[5], uCol[6], 0.35) * (1.05 + 0.12 * vnoise(q * 12.0)), 0.85 * nu);
			albedo *= 1.0 - 0.14 * smoothstep(0.75, 1.0, abs(vB.w));
			bump = k * 0.6 * nu;
			sssK = 1.0;
		} else if (code == 46) {
			${/* a droplet it takes up, cut (Lipid Yellow into Foam Butter, as the
			   held droplets: drawn 3-8 um, enlarged with the particles) */ ''}float rr = dot(vB.xy, vB.xy);
			albedo = mix(uCol[1] * 1.1, mix(uCol[3], uCol[4], 0.5) * 1.15, 0.65) * (1.0 - 0.12 * smoothstep(0.5, 1.0, rr));
			bump = k * 0.5 * sqrt(max(1.0 - rr, 0.0));
		} else {
			${/* the channel behind the lining (blood side): plain (no blood cells,
			   F-217 (7)), fading into the backdrop (the fog colour, output
			   space) at its top and ends */ ''}vec3 bg = vec3(0.012, 0.02, 0.033);
#ifdef USE_FOG
			bg = mix(fogColor / 12.92, pow((fogColor + 0.055) / 1.055, vec3(2.4)), step(0.04045, fogColor));
#endif
			float ed = smoothstep(0.0, 0.1, vC.x) * smoothstep(1.0, 0.9, vC.x) * (1.0 - smoothstep(0.45, 1.0, vC.y));
			albedo = mix(bg, haze * mix(0.85, 0.55, vC.y), ed);
			unlit = true;
		}
	} else if (code >= 20) {
		${/* legacy Scene 4 bands (as before; vA.xy = local x, y; vA.z = pale) */ ''}int band = code - 20;
		int slot = band == 0 ? 0 : band == 1 ? 19 : band == 2 ? 11 : band == 3 ? 1 : band == 4 ? 2 : band == 5 ? 20 : band == 6 ? 21 : band == 7 ? 6 : band == 8 ? 7 : band == 9 ? 22 : 11;
		albedo = uCol[slot];
		if (band == 7) albedo *= 0.9 + 0.1 * step(0.5, fract(vA.x * 160.0));
		if (band == 8) albedo *= 0.92 + 0.08 * sin(vA.x * 90.0) * sin(vA.y * 90.0);
		if (band == 2 || band == 10) albedo = mix(albedo, vec3(0.52, 0.50, 0.46) * (0.85 + 0.15 * sin(vA.x * 120.0) * sin(vA.y * 140.0)), vA.z);
		if (band == 4) albedo *= 0.94 + 0.1 * sin(vA.x * 70.0 + vA.y * 40.0);
	} else if (code == 0) {
		${/* lumen surface of the far half: wet lining over the wall, seen
		   through pale plasma; the deposit shows faintly yellow through a
		   thin cap; crack, clot and stent struts in place */ ''}float under = vC.x;
		float thin = uPlq.y > 0.0 ? 1.0 - smoothstep(0.002, 0.007, vC.y) : 0.0;
		float yellow = vC.z * uPlq.x * smoothstep(0.01, 0.04, under) * (0.08 + 0.3 * thin);
		yellow += uAge.w * 0.12 * smoothstep(0.002, 0.0035, under) * step(x, 0.1) * step(-0.14, x);
		${/* T-009: the living lining is a pale rose through the plasma (Lining
		   Rose), and the far half reads as a TUBE: the back of the channel
		   (facing the student) brightest, the sides toward the cut darker
		   (a cavity term), the deepest part a touch warmer (plasma). */ ''}float back = clamp(-sin(vB.y), 0.0, 1.0);
		albedo = mix(mix(uCol[0], uCol[27], 0.7), uCol[3], clamp(yellow, 0.0, 0.45));
		albedo = mix(albedo, uCol[17], uView.z * (0.6 + 0.6 * back));
		float mn = vnoise(cp * vec2(90.0, 260.0));
		albedo *= 0.94 + 0.08 * mn;
		bump = 0.0006 * mn * fade;
		${/* the far half reads as a deep trough: its sides darker toward the cut */ ''}albedo *= 0.84 - 0.2 * lk + (0.16 + 0.2 * lk) * smoothstep(0.0, 0.75, back);
		${/* the hump over the plaque is shaded like the rest of the lining:
		   no bright halo round it (bio 2026-12-10 defect 4, K.2.10 G) */ ''}wet = 1.0 - 0.75 * smoothstep(0.004, 0.03, under);
		${/* the tear (uHeal.w 0..1, no clock): a ragged slit that opens at the
		   cut edge and runs back round the plaque's shoulder, the yellow core
		   showing in it */ ''}float tear = uHeal.w;
		if (tear > 0.001) {
			float e = (vB.y - 3.14159265) / (0.6 * 3.14159265);
			float dxs = abs(x - uClot.w - 0.0022 * sin(vB.y * 23.0) - 0.0012 * sin(vB.y * 57.0));
			float halfW = 0.0034 * tear * (1.0 - 0.6 * clamp(e / max(tear, 0.05), 0.0, 1.0));
			${/* pressed flat once the balloon / stent open the channel (no wisp
			   rising from the wall after the stent: bio round 2 R2-5) */ ''}float on = (1.0 - smoothstep(tear - 0.08, tear, e)) * smoothstep(0.02, 0.05, under) * (1.0 - vC.w);
			float slit = on * (1.0 - smoothstep(halfW, halfW + 0.0008, dxs));
			float rim = on * (1.0 - smoothstep(halfW + 0.0004, halfW + 0.003, dxs));
			albedo *= 1.0 - 0.35 * rim;
			albedo = mix(albedo, uCol[2] * 0.45, slit);
			wet *= 1.0 - slit;
		}
		if (vB.z > 0.01) {
			${/* the clot on the far half, patterned by height (by angle it drew
			   vertical streaks: bio round 2 R2-3) */ ''}albedo = mix(albedo, clotColour(x, vec2(x, vB.x)), vB.z);
			wet *= 1.0 - vB.z;
		}
		${/* stent struts pressed into the surface: 8 crowns round the tube,
		   rings of zig-zags 4.8 cm apart (K.2.8) */ ''}if (uStent.y > 0.01 && vC.w > 0.01) {
			float ring = (x - uStent.z) / 0.048;
			float crowns = vB.y / 6.2831853 * 8.0;
			float zig = abs(fract(crowns) - 0.5) * 2.0;
			float dz = abs(fract(ring) - 0.5 - (zig - 0.5) * 0.7);
			float strut = 1.0 - smoothstep(0.025, 0.045, dz);
			albedo = mix(albedo, uCol[13], strut * uStent.y * smoothstep(0.5, 0.9, vC.w));
		}
	} else if (code == 1) {
		${/* inner layer / plaque on the cut face. d = depth below the lumen
		   surface, T = thickness to the inner elastic sheet. */ ''}albedo = uCol[1] * (0.95 + 0.05 * vnoise(vec2(x * 120.0, d * 900.0)));
		float capT = vC.y;
		${/* the core (CORE_LENS; bio 2026-12-10 defect 1): a lens ON the inner
		   elastic sheet; its base follows the sheet (never a dome), its top
		   rises to the cap as it grows; pale fibrous tissue is the cap above
		   and the shoulders; the cap is thinnest at the tear (K.2.5 row 6) */ ''}float lensX = smoothstep(${(CORE_LENS.a - CORE_LENS.ra).toFixed(3)}, ${CORE_LENS.a.toFixed(3)}, x) * (1.0 - smoothstep(${CORE_LENS.b.toFixed(3)}, ${(CORE_LENS.b + CORE_LENS.rb).toFixed(3)}, x)) * smoothstep(0.008, 0.025, T);
		float grow = clamp(uPlq.x * 2.0, 0.0, 1.0);
		float core = lensX * step(0.001, uPlq.x);
		float deep = smoothstep(0.008, 0.02, T);
		float coreBot = T * ${(1 - CORE_LENS.gap).toFixed(3)};
		float coreTop = coreBot - max(coreBot - (uPlq.y > 0.0 ? capT : 0.3 * T), 0.0) * grow * lensX;
		bool inCore = core > 0.02 && deep > 0.01 && d > coreTop && d < coreBot && coreBot - coreTop > 0.0008;
		bump = pillow(d, T);
		${/* T-009: the fibrous cap reads as its own band: pink-white collagen
		   (Cap Blush) brighter toward the lumen, over the core's dark rim */ ''}float capZone = smoothstep(0.02, 0.12, core * deep) * (1.0 - smoothstep(coreTop - 0.0004, coreTop + 0.0004, d));
		albedo = mix(albedo, uCol[24] * (0.96 + 0.06 * (1.0 - d / max(coreTop, 1e-4))), capZone);
		${/* healed crack: a new ivory layer over the small clot, a faint step */ ''}float heal = uHeal.x * (1.0 - smoothstep(0.03, 0.06, abs(x - uHeal.y)));
		float healT = 0.0045 * heal;
		if (inCore) {
			${/* the core: lipid yellow and necrotic paste mottled, darker deep in
			   and at its rim (soft, never a cartoon outline) */ ''}float m = vnoise(cp / 0.007) * 0.65 + vnoise(cp / 0.0028) * 0.35;
			albedo = mix(uCol[2] * 0.9, uCol[3], smoothstep(0.3, 0.75, m));
			float mid = (d - coreTop) / max(coreBot - coreTop, 1e-4);
			albedo *= 0.86 + 0.14 * sin(3.14159265 * clamp(mid, 0.0, 1.0));
			float edge = smoothstep(0.0, 0.0016, min(d - coreTop, coreBot - d));
			albedo *= 0.78 + 0.22 * edge;
			${/* look pass: the soft paste swells out of the cut, lumpy (lipid
			   and debris, no beads: the bubbly foam cells
			   stay clusters at the shoulders, bio defect 3) */ ''}float gr = edge * fade * m;
			bump += 0.0045 * lensX * sin(3.14159265 * clamp(mid, 0.0, 1.0)) + 0.0011 * gr;
			albedo *= 1.0 + lk * (0.1 * gr - 0.05);
			${/* cholesterol clefts (needles, glassy) and chalky calcium specks */ ''}vec2 g = cp / 0.0042;
			vec2 gi = floor(g);
			float hh = h21(gi);
			if (hh > 1.0 - 0.12 * uPlq.w) {
				float a = 6.2831853 * h21(gi + 7.0);
				vec2 f = fract(g) - 0.5;
				float along = dot(f, vec2(cos(a), sin(a)));
				float across = dot(f, vec2(-sin(a), cos(a)));
				float aw = max(fwidth(across), 0.02);
				float needle = (1.0 - smoothstep(0.06 - aw, 0.06 + aw, abs(across))) * (1.0 - smoothstep(0.24, 0.36, abs(along)));
				albedo = mix(albedo, uCol[15] * 1.05, needle * 0.9);
			} else if (hh < 0.03 * uPlq.w && d > max((coreTop + coreBot) * 0.5, capT + 0.004)) {
				${/* calcium in the deep half of the core only, none within 1 cm
				   (drawn) of the cap (bio 2026-12-10 defect 2; F-080, F-082) */ ''}float spot = 1.0 - smoothstep(0.18, 0.3, length(fract(g) - 0.5));
				albedo = mix(albedo, uCol[16], spot);
			}
		} else if (deep > 0.01 && d > capT * 1.2 && d < coreBot) {
			${/* foam cells as CLUSTERS at the core's two shoulders and under the
			   cap's shoulders (D.9; bio 2026-12-10 defect 3), never a line
			   along the core's base, never in the cap */ ''}float sh = max(1.0 - smoothstep(0.0, 0.03, abs(x - ${(CORE_LENS.a - CORE_LENS.ra * 0.5).toFixed(3)} )), 1.0 - smoothstep(0.0, 0.04, abs(x - ${(CORE_LENS.b + CORE_LENS.rb * 0.5).toFixed(3)} )));
			float f = uPlq.z * sh * smoothstep(0.45, 0.7, vnoise(cp / 0.009 + 4.0)) * smoothstep(0.012, 0.03, T);
			if (f > 0.05) {
				float b = bubbles(cp, 0.0032);
				vec3 foam = mix(uCol[4] * 1.04, uCol[4] * 0.78, smoothstep(0.75, 1.0, b));
				albedo = mix(albedo, foam, smoothstep(0.05, 0.4, f));
				bump += 0.0007 * (1.0 - min(b * b, 1.0)) * smoothstep(0.05, 0.4, f);
			}
		}
		${/* fatty streak (age 15-25): yellow gatherings just under the lining, on
		   the plaque side only (below the channel; nothing enters the upper
		   healthy wall: sim T-009 D-051) */ ''}if (uAge.w > 0.01 && d < 0.0045 && d > lw * 0.6 && x > -0.14 && x < 0.1 && vB.x < vB.w) {
			float dots = 1.0 - smoothstep(0.22, 0.36, length(fract(cp / 0.0022) - 0.5));
			dots *= step(0.45, h21(floor(cp / 0.0022)));
			albedo = mix(albedo, uCol[3], dots * uAge.w);
			${/* white cells and foam cells gathering (S2-03, S2-04 at model scale) */ ''}float b = bubbles(cp + 0.13, 0.0028);
			float gather = uPlq.z * (1.0 - uPlq.x) * step(0.6, h21(floor((cp + 0.13) / 0.0028)));
			albedo = mix(albedo, mix(uCol[4], uCol[4] * 0.8, smoothstep(0.75, 1.0, b)), gather * (1.0 - smoothstep(0.8, 1.0, b)));
		}
		if (heal > 0.01 && d < healT) albedo = mix(albedo, vec3(0.80, 0.76, 0.68), 0.6);
		if (heal > 0.01) albedo *= 1.0 - 0.18 * heal * (1.0 - smoothstep(0.0, 0.0007, abs(d - healT)));
		${/* the tear (uHeal.w 0..1, no clock; T-009): a ragged wedge from the
		   lining down through the thin cap into the core, widest at the top;
		   the core's paste shows in it, in its own shadow (nothing red) */ ''}float tear = uHeal.w;
		float fis = 0.0;
		float fisEdge = 0.0;
		if (tear > 0.001 && deep > 0.01) {
			float reach = tear * (coreTop + 0.009);
			float jag = 0.0016 * sin(d * 1900.0 + 1.3) + 0.0009 * sin(d * 4700.0);
			float dxf = abs(x - uClot.w - jag);
			float halfW = 0.0055 * tear * (1.0 - smoothstep(0.0, max(reach, 1e-4), d)) + 0.0003;
			float inR = 1.0 - smoothstep(reach - 0.0006, reach, d);
			fis = inR * (1.0 - smoothstep(halfW, halfW + 0.0005, dxf));
			fisEdge = inR * (1.0 - smoothstep(halfW + 0.0003, halfW + 0.0022, dxf)) * (1.0 - fis);
			albedo *= 1.0 - 0.35 * fisEdge;
			albedo = mix(albedo, uCol[2] * mix(0.28, 0.6, smoothstep(0.0, reach, d)), fis);
		}
		${/* lining: a fine bright line at the top of the inner layer */ ''}float lining = 1.0 - smoothstep(lw * 0.45, lw * 0.6, d);
		lining *= 1.0 - max(fis, fisEdge);
		albedo = mix(albedo, uCol[0] * 1.06, lining);
		${/* inner elastic sheet: a fine BRIGHT glassy wavy line (T-009), with a
		   faint shadow on its media side so it stays crisp on the rose */ ''}float wave = 0.0009 * sin(x * 900.0);
		float iel = T - d - lw * 0.4 + wave;
		albedo *= 1.0 - 0.25 * (1.0 - smoothstep(lw * 0.3, lw * 0.6, abs(iel + lw * 0.55)));
		albedo = mix(albedo, vec3(1.02, 0.97, 0.95), 1.0 - smoothstep(lw * 0.22, lw * 0.42, abs(iel)));
		${/* stent strut sections: small squares at the channel edge */ ''}if (uStent.y > 0.01 && vC.w > 0.5) {
			float sq = step(abs(fract((x - uStent.z) / 0.048 + 0.5) - 0.5) * 0.048, 0.0014) * step(d, 0.0028);
			albedo = mix(albedo, uCol[13], sq * uStent.y);
		}
	} else if (code == 2) {
		${/* middle layer: fine stripes round the vessel (ticks across the band,
		   F-032, K.2.2; never stripes along it); T-009: a little darker at its
		   two boundaries so the band reads as a layer, and a fine glassy
		   outer elastic line at its outside */ ''}albedo = uCol[6] * (0.9 + 0.1 * step(0.5, fract(x / 0.0036 + 0.3 * sin(vB.x * 300.0))));
		albedo *= 0.9 + 0.1 * smoothstep(0.0, 0.0018, min(d, T - d));
		albedo = mix(albedo, vec3(0.98, 0.9, 0.88), 0.6 * (1.0 - smoothstep(lw * 0.15, lw * 0.35, T - d)));
		bump = pillow(d, T);
	} else if (code == 3 || code == 4) {
		${/* outer layer: loose weave, a few tiny vessel dots */ ''}${/* loose wavy collagen running along the vessel (T-009) */ ''}
		float ua = (vB.x + 0.0022 * sin(x * 95.0 + vB.x * 120.0)) / 0.0032;
		albedo = uCol[7] * (0.9 + 0.07 * vnoise(vec2(x * 140.0, ua)) + 0.06 * lineAA(ua, 0.12));
		vec2 g = cp / 0.006;
		float dot1 = step(0.86, h21(floor(g))) * (1.0 - smoothstep(0.1, 0.18, length(fract(g) - 0.5)));
		albedo = mix(albedo, uCol[6] * 0.7, dot1 * 0.7);
		if (code == 4) bevel = 1.0 - smoothstep(0.0, 0.003, T - d);
		bump = pillow(d, T);
	} else if (code == 5 || code == 10) {
		${/* groove fat: lobules 3-8 mm with thin pale septa, soft sheen */ ''}float s = lobules(code == 5 ? cp : vec2(x, vWorldPos.z), 0.0055);
		albedo = mix(uCol[8] * 1.06, uCol[8] * 0.82, 1.0 - smoothstep(0.0002, 0.0009, s));
		albedo = mix(albedo, uCol[7] * 1.05, (1.0 - smoothstep(0.0, 0.00035, s)) * 0.6);
		wet = 0.35;
		bump = pillow(d, T) * (0.75 + 0.25 * smoothstep(0.0, 0.004, s));
	} else if (code == 6 || code == 11) {
		${/* heart muscle sliver: fibres in the cut */ ''}albedo = uCol[9] * (0.9 + 0.1 * sin(x * 900.0 + vB.x * 1400.0));
		bump = pillow(d, T);
		if (code == 6) bevel = 1.0 - smoothstep(0.0, 0.003, T - d);
	} else if (code == 7) {
		albedo = clotColour(x, cp);
	} else if (code == 8) {
		${/* «Бодит цус»: uniform opaque red, flat like a specimen (K.2.6) */ ''}albedo = uCol[12];
		unlit = true;
	} else if (code == 9) {
		albedo = uCol[18] * (0.95 + 0.05 * sin(x * 500.0));
		${/* the cut-mark line where the ring is taken */ ''}albedo = mix(albedo, uCol[14], 1.0 - smoothstep(0.0012, 0.002, abs(x - uView.y)));
		wet = 0.25;
	} else if (code == 12) {
		${/* ring channel: the inner-surface colour, or the true-blood red; clot
		   below its top */ ''}albedo = mix(uCol[0], uCol[17], uView.z + 0.15);
		if (uView.x > 0.5) { albedo = uCol[12]; unlit = true; }
		if (vB.x < vB.w - 0.0005) { albedo = clotColour(x, cp); unlit = false; }
	} else if (code == 13) {
		albedo = uCol[23];
	} else if (code == 14) {
		${/* guide wire: satin steel, the soft tip a darker coil (radiopaque) */ ''}albedo = uCol[14] * (1.0 - 0.35 * (1.0 - smoothstep(0.02, 0.03, d)) * (0.6 + 0.4 * lineAA(x / 0.0025, 0.2)));
		wet = 1.6;
	} else if (code == 15) {
		albedo = uCol[26];
		wet = 0.9;
	} else if (code == 16) {
		${/* balloon film: pale, a faint pleat shading when folded; two marker
		   bands at the shoulders; on the stent's balloon the crimped stent
		   (zig-zag steel) opens with it */ ''}float infl = T;
		albedo = uCol[25] * (0.86 + 0.14 * abs(cos(1.5 * vB.y)) * (1.0 - infl));
		float mk = abs(abs(d) - uTool2.y + 0.008);
		albedo = mix(albedo, uCol[14] * 0.5, 1.0 - smoothstep(0.003, 0.0045, mk));
		if (uTool.w > 1.5 && uTool.w < 2.5) {
			float crowns = vB.y / 6.2831853 * 8.0;
			float zig = abs(fract(crowns) - 0.5) * 2.0;
			float dz = abs(fract(d / 0.048) - 0.5 - (zig - 0.5) * 0.7);
			float strut = 1.0 - smoothstep(0.03, 0.055, dz);
			albedo = mix(albedo, uCol[13], strut * 0.9);
		}
		wet = 1.2;
	}
	if (code == 4 || code == 6) {
		${/* the cut mark where the ring is taken: short steel ticks at the
		   top and bottom edges of the face (the line runs round the model) */ ''}float tick = (1.0 - smoothstep(0.0012, 0.002, abs(x - uView.y))) * (1.0 - smoothstep(0.006, 0.008, T - d));
		albedo = mix(albedo, uCol[14], tick);
	}
	vec3 N = normalize(vWorldNormal);
	vec3 V = normalize(cameraPosition - vWorldPos);
	if (dot(N, V) < 0.0) N = -N;
	if (lk > 0.0) {
		${/* the relief as a shading normal (screen-space derivatives of the
		   height field, x the section's scale = drawn metres; the tilt kept
		   under 0.6) */ ''}vec3 sx = dFdx(vWorldPos);
		vec3 sy = dFdy(vWorldPos);
		vec3 r1 = cross(sy, N);
		vec3 r2 = cross(N, sx);
		float det = dot(sx, r1);
		vec3 g = uSect.x * sign(det) * (dFdx(bump) * r1 + dFdy(bump) * r2);
		g *= min(1.0, 0.6 * abs(det) / max(length(g), 1e-14));
		N = normalize(abs(det) * N - g);
	}
	vec3 colour;
	if (unlit) {
		colour = albedo;
	} else {
		float ndl = dot(N, uKeyDir);
		float wrap = max((ndl + uWrap) / (1.0 + uWrap), 0.0);
		${/* the far half's hump over the deposit faces the key: damped so it is
		   never brighter than the lining behind it (bio 2026-12-10 defect 4) */ ''}if (code == 0) wrap *= 1.0 - 0.35 * smoothstep(0.004, 0.03, vC.x);
		${/* the channel's far half faces down at its top: its fill is lifted
		   toward the bright side (light bounced inside the open tube), so
		   the top of the channel never goes muddy (T-009) */ ''}vec3 fill = mix(uGroundColor, uSkyColor, code == 0 ? max(0.5 + 0.5 * N.y, 0.72) : 0.5 + 0.5 * N.y);
		colour = albedo * (uKeyColor * wrap + fill) * (1.0 + 0.16 * bevel) * (1.0 + uShow.y * (code == 0 ? 0.3 : 1.0 - 0.5 * lk));
		if (lk > 0.0) {
			${/* look pass, declared light (ART_BIBLE V.12.4): a soft warm studio
			   key from above the student (modelling and the wet sheen); warm
			   light scattered back out of the tissue (albedo squared: deeper,
			   redder), most in the thin lining and cap; the far half closes
			   in and darkens at the throat (ambient occlusion); the sheen
			   runs along the trough and never lies on the hump or the clot
			   (bio 2026-12-10 defect 4) */ ''}vec3 LS = vec3(-0.35, 0.7, 0.62);
			vec3 KS = vec3(1.0, 0.9, 0.8);
			float hump = code == 0 ? (1.0 - smoothstep(0.004, 0.03, vC.x)) * (1.0 - vB.z) : 1.0;
			float sss = code >= 40 ? sssK : code == 1 ? 1.0 - smoothstep(0.0, 0.006, d) : code == 0 ? hump : 0.0;
			colour += lk * (code == 0 ? 0.35 : 1.0) * albedo * KS * (0.22 * max(dot(N, LS), 0.0) + albedo * (0.08 + 0.2 * sss));
			vec3 R = reflect(-V, N);
			float lobe = code == 0 ? 0.18 * hump * pow(max(dot(R, LS), 0.0), 6.0) : code < 7 ? 0.1 * pow(max(dot(R, LS), 0.0), 14.0) : 0.0;
			colour += lk * (lobe + 0.5 * lobe * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0)) * KS;
			if (code == 0) colour *= 1.0 - lk * 0.3 * smoothstep(0.3, 0.95, (vB.w + uGeo.x) / (2.0 * uGeo.x));
		}
		if (wet > 0.0 && uWet > 0.0) {
			${/* broad wet sheen: Schlick (F0 about 0.02) on the analytic
			   two-colour room reflection plus a soft window lobe */ ''}float ndv = clamp(dot(N, V), 0.0, 1.0);
			float F = 0.02 + 0.98 * pow(1.0 - ndv, 5.0);
			vec3 R = reflect(-V, N);
			vec3 env = mix(uGroundColor, uSkyColor, smoothstep(-0.25, 0.6, R.y)) * 1.4;
			float lobe = pow(max(dot(R, uKeyDir), 0.0), 18.0);
			vec3 sheen = wet * uWet * (F * env + (0.04 + 0.5 * F) * lobe * uKeyColor);
			colour += code == 0 ? min(sheen, vec3(0.025)) : sheen;
		}
	}
	colour = mix(colour, post.rgb, post.a);
	gl_FragColor = vec4(colour, 1.0);
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <dithering_fragment>
}
`;

/** Linear colour from a lit palette value against the room's daylight. */
function litFrom(hex, light) {
	const c = new THREE.Color().setHex(hex, THREE.SRGBColorSpace);
	return c.setRGB(c.r / light.r, c.g / light.g, c.b / light.b);
}

/**
 * One instance of the generalised model program.
 * @param {object} o
 * @param {0|1|2} o.mode  0 legacy Scene 4 (baked), 1 cutaway (state uniforms),
 *   2 the wall close-up (static geometry, uWall; wall-closeup.js)
 * @param {object} [o.light]  uniform objects { uKeyDir, uKeyColor, uSkyColor,
 *   uGroundColor } (shared by reference, e.g. ROOM_SHARED); default: own
 * @param {number[]} [o.colors]  28 sRGB hex values (default MODEL_COLOR_SLOTS)
 * @param {THREE.Color} [o.litReference]  the light the palette's lit values
 *   are divided by (default the room daylight, linear)
 * @param {number} [o.wrap]  wrap of the key (0.5 = the Scene 4 model)
 * @returns {THREE.ShaderMaterial} name `Bio_TreatmentModel`
 */
export function createModelMaterial(o = {}) {
	const ref = o.litReference || new THREE.Color().setHex(0xfff6ea, THREE.SRGBColorSpace);
	const cols = (o.colors || MODEL_COLOR_SLOTS).map((h) => litFrom(h, ref));
	const light = o.light || {
		uKeyDir: { value: new THREE.Vector3(0.3, 0.5, 0.8).normalize() },
		uKeyColor: { value: new THREE.Color(1, 1, 1) },
		uSkyColor: { value: new THREE.Color(0.3, 0.3, 0.3) },
		uGroundColor: { value: new THREE.Color(0.2, 0.2, 0.2) },
	};
	const uniforms = addFogUniforms({
			uMode: { value: o.mode || 0 },
			uOpen: { value: 0 },
			uWrap: { value: o.wrap === undefined ? 0.5 : o.wrap },
			uWet: { value: o.mode ? 1 : 0 },
			uAge: { value: new THREE.Vector4(0, 0.015, 0.0078, 0) },
			uPlq: { value: new THREE.Vector4(0, 0, 0, 0) },
			uClot: { value: new THREE.Vector4(0, 0, 0, 0) },
			uHeal: { value: new THREE.Vector4(0, 0, 0, 0) },
			uStent: { value: new THREE.Vector4(0, 0, -1, -1) },
			uView: { value: new THREE.Vector4(0, 0, 0.12, 0.0025) },
			uGeo: { value: new THREE.Vector4(0.06, 0.08, 0.0105, 0.0117) },
			uProf: { value: new THREE.Vector4(-0.18, -0.02, 0.22, 0.03) },
			uCoreX: { value: new THREE.Vector4(-0.14, 0.16, -0.13, -0.145) },
			uRing: { value: new THREE.Vector4(0, 0.26, 0, 0.015) },
			uShow: { value: new THREE.Vector4(1, 0, 0.0135, 0) },
			uTool: { value: new THREE.Vector4(-9, 0, 0, 0) },
			uTool2: { value: new THREE.Vector4(0, 0.2, 0.03, 0.02) },
			uTool3: { value: new THREE.Vector4(0.058, 0.0072, 0.018, -0.32) },
			uSect: { value: new THREE.Vector4(2.5, 0, 0, 0) },
			uWall: { value: new THREE.Vector4(100, 0, 190, 0.002) },
	});
	uniforms.uCol = { value: cols };
	// light: by reference (not cloned by merge)
	uniforms.uKeyDir = light.uKeyDir;
	uniforms.uKeyColor = light.uKeyColor;
	uniforms.uSkyColor = light.uSkyColor;
	uniforms.uGroundColor = light.uGroundColor;
	const material = new THREE.ShaderMaterial({
		name: 'Bio_TreatmentModel',
		uniforms,
		vertexShader: VERTEX,
		fragmentShader: FRAGMENT,
		side: THREE.DoubleSide,
		fog: true,
		dithering: true,
	});
	material.userData.bio = { kind: 'treatment-model', lod: 'all', mode: ['legacy', 'cutaway', 'wall-closeup'][o.mode || 0] };
	return material;
}
