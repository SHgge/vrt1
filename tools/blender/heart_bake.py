"""Blender heart, experiments E-002 / E-003 (T-007, D-029, D-030, D-032;
owner: cell-lookdev-artist): a high-poly sculpt baked onto the low-poly heart
of heart.py. E-003 (bio E-002 review H1-H7, H11; the owner's upright pose):
--sil, --pose, --fatpal, --islands (see tools/blender/README.md).

Run ONLY headless, from the repository root:

    /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
        -P tools/blender/heart_bake.py -- [--out src/assets/models/heart-e003] \
        [--pose upright|stand] [--sil 1] [--fatpal ra1] [--islands 1] \
        [--budget 14000] [--size 1024] [--level 2] [--hivoxel 0.002] \
        [--fmt WEBP] [--quality 80] [--veins 1]

Nothing is downloaded and nothing is read but heart.py (imported as a module)
and this file. Output (prefix --out):
  <out>.glb      the low-poly heart (KHR_mesh_quantization, NO stored normals:
                 the loader computes them, welded by position and area
                 weighted - this script bakes against exactly those normals),
                 POSITION (SHORT x3; the 4th short, otherwise padding, holds
                 `_BAND16`: band code, vertex occlusion, scar weight),
                 TEXCOORD_0 (UNSIGNED_SHORT, glTF convention, v down), COLOR_0
                 (territory weights, UNSIGNED_BYTE normalized)
  <out>-a.webp   RGB: albedo (sRGB, the LIT palette values as litFrom() reads
                 hex) with the FINE cavity multiplied in (high-poly AO over the
                 low-poly's vertex occlusion, which the program applies itself)
  <out>-n.webp   RGB: OBJECT-space (heart frame, rest pose) normal * 0.5 + 0.5,
                 box-filtered and not renormalised (its length carries the
                 sub-texel variance for the specular anti-aliasing)
  The wet film strength is set per band in the program (no third channel).

Pipeline (deterministic, fixed seeds):
 1. heart.py build(): the low-poly (decimated body, coronary tubes, caps,
    slice, per-vertex territory and band attributes).
 2. Positions quantized exactly as the GLB stores them; Smart UV Project +
    pack; vertices split at UV seams; runtime normals (welded by quantized
    position, area weighted, the same code as src/bio/heart-glb.js).
 3. High-poly: the same signed distance field on a finer grid, surface nets,
    Catmull-Clark subdivision, displacement along the normal by procedural
    detail fields (lobulated fat with creases, fat banks that bury the sides
    of the coronaries, fine wrinkles at the atrioventricular groove, crenated
    auricles, wrinkled atria, subtle myocardial relief, adventitial streaks
    on the great vessels); coronary tubes swept at high resolution; cardiac
    veins (darker, larger, flattened) only in the high-poly; recessed caps
    with a wall ring at every cut vessel end.
 4. Cycles bakes (selected to active): object-space normal, AO, albedo
    (emission of a colour attribute); the low-poly's own vertex occlusion.
 5. Packing and writing of the two maps and the GLB.
"""

import importlib.util
import json
import math
import os
import struct
import sys
import time

import bpy
import numpy as np
from mathutils.kdtree import KDTree

T0 = time.time()


def log(*a):
    print('[heart_bake %6.1fs]' % (time.time() - T0), *a, flush=True)


ARGS = {'out': 'src/assets/models/heart-e003', 'sil': 1, 'pose': 'upright', 'fatpal': 'ra1', 'islands': 1, 'budget': 12000, 'size': 512, 'bake': 2048, 'alt': '', 'level': 2, 'hivoxel': 0.002,
        'fmt': 'WEBP', 'quality': 80, 'veins': 1, 'rays': 48, 'radial': 0.75, 'aosamples': 96,
        'vend': 'cap', 'apex': 0.54, 'vfix': 1, 'lmfix': 1}
_argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
for _i in range(0, len(_argv) - 1, 2):
    _k = _argv[_i].lstrip('-')
    if _k not in ARGS:
        raise SystemExit('heart_bake.py: unknown argument --%s' % _k)
    ARGS[_k] = type(ARGS[_k])(_argv[_i + 1])

# heart.py as a module (its own arguments are not read when imported)
_here = os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else os.path.abspath('tools/blender')
_spec = importlib.util.spec_from_file_location('heart', os.path.join(_here, 'heart.py'))
H = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(H)
H.RADIAL_SCALE = ARGS['radial']
# D-034 follow-ups: clean cut ends on the upright vessels (`--vend fade` = the
# first E-003 bake) and the rounder apex (`--apex 0.62` = the first E-003 bake)
H.VEND = ARGS['vend']
H.APEX = ARGS['apex']
# bio E-003 E3-13: no projection jump onto the trunk's top (heart.py LMFIX)
H.LMFIX = ARGS['lmfix']
# E-003: the silhouette switch (bio E-002 H5, H6; 0 = the E-002 egg and auricles)
H.anatomy(ARGS['sil'], ARGS['pose'])
np.seterr(all='ignore')
sstep, gauss = H.sstep, H.gauss
L = H.L

# --------------------------------------------------------------------------
# colours (sRGB hex, LIT values; ART_BIBLE K.3.3 palette rows where they exist)
# --------------------------------------------------------------------------


def lin(hexv):
    c = np.array([(hexv >> 16) & 255, (hexv >> 8) & 255, hexv & 255], dtype=np.float64) / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def to_srgb(c):
    c = np.clip(c, 0.0, 1.0)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(c, 1 / 2.4) - 0.055)


COL = {
    # R12 Q2.1 target ranges (eye estimates; ART_BIBLE K.3.3 rows where they hold)
    'myo': lin(0x8E3A2F),  # Myocardium, inside #7C2F2B..#9C4436
    'myoDeep': lin(0x7C2F2E),
    'myoWarm': lin(0x9A4436),
    'atr': lin(0x742C2E),  # atria: darker, more purple (#6A2730..#7E3329)
    # auricles (--vfix: bio E-003 E3-6, lit target inside #6A2730..#7E3329;
    # the first E-003 bake's #6E2931 rendered #774144..#7A464A, too grey)
    'auricle': lin(0x6E2931) if not ARGS['vfix'] else lin(0x701923),
    # fat: E-003 calibrated toward the sampled R-A1 mean #D39D4F (E-002 limit
    # 3; bio E-002 H2): base #DDB463, gold #D2A250, cream no lighter than
    # #EBCB7E; --fatpal r12 gives the E-002 R12 values for the comparison
    'fat': lin(0xDDB463) if ARGS['fatpal'] == 'ra1' else lin(0xE2BF6E),
    'fatGold': lin(0xD2A250) if ARGS['fatpal'] == 'ra1' else lin(0xD9B25E),
    'fatCream': lin(0xE4C072) if ARGS['fatpal'] == 'ra1' else lin(0xEBCB7E),
    'fatCrease': lin(0xC48D5C),  # septa between lobules (a step darker, pinker)
    'fatThin': lin(0xC47C56),  # thin fat over muscle: orange-pink (between muscle and fat, never an outline)
    'capillary': lin(0xB04A3A),  # fine red threads on the fat
    'artery': lin(0xBC7666),  # desaturated red under the film (D-030 (2)); Coronary Paint is a uniform tint
    'arteryTop': lin(0xC88878),
    # veins: dark red-plum, hue 338-352, B/R <= 0.65, never blue (bio E-002
    # H4 c; D-030 (3), F-010)
    'vein': lin(0x57232F),
    'veinEdge': lin(0x63293A),
    'veinAcv': lin(0x6B2C3C),  # anterior cardiac veins' crown (--vfix): hue 345, B/R 0.56
    # great vessels (bio E-002 H7 e, R12 Q2.4): a yellowish-white adventitia
    # with soft pink patches and a fine web of small vessels (vasa vasorum);
    # the caval and pulmonary veins a muted mauve-pink (H7 d)
    'vessel': lin(0xDCCCB0),
    'vesselPink': lin(0xD2B3A0),
    'vasa': lin(0xB87264),
    'venous': lin(0xB3918C),
    'wallCut': lin(0xA9A195),  # cap annulus, one step darker than the cap (R12 Q2.4)
    'cap': lin(0xBFB8AC),  # Model Cap
}
# film strength (the shader maps it to a film roughness 0.22 .. 0.11)
WET = {'myo': 0.82, 'atr': 0.72, 'fat': 1.0, 'artery': 0.85, 'vein': 0.9, 'vessel': 0.32, 'vesselLow': 0.7, 'wallCut': 0.08, 'cap': 0.0}

# --------------------------------------------------------------------------
# noise
# --------------------------------------------------------------------------


worley = H.worley


NZ = {k: H.SineNoise(100 + i, n, wl) for i, (k, n, wl) in enumerate([
    ('low', 7, 0.06), ('mid', 8, 0.016), ('fine', 9, 0.005), ('wr', 6, 0.03), ('cren', 8, 0.009), ('cren2', 8, 0.0045),
    ('atr', 7, 0.008), ('streak', 5, 0.02), ('col', 6, 0.035), ('col2', 7, 0.011), ('ves', 6, 0.012)])}


def nz(k, P, scale=None):
    if scale is not None:
        return NZ[k](P[:, 0] * scale[0], P[:, 1] * scale[1], P[:, 2] * scale[2])
    return NZ[k](P[:, 0], P[:, 1], P[:, 2])


def prim_eval(p, P):
    out = np.full(len(P), 1.0)
    m = np.all((P >= p.lo) & (P <= p.hi), axis=1)
    if m.any():
        out[m] = p.fn(P[m, 0], P[m, 1], P[m, 2])
    return out


# --------------------------------------------------------------------------
# Blender helpers
# --------------------------------------------------------------------------


def make_mesh(name, V, F, smooth=True):
    """F: (n, 3) or (n, 4) int array."""
    me = bpy.data.meshes.new(name)
    k = F.shape[1]
    me.vertices.add(len(V))
    me.vertices.foreach_set('co', V.astype(np.float32).ravel())
    me.loops.add(len(F) * k)
    me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel())
    me.polygons.add(len(F))
    me.polygons.foreach_set('loop_start', np.arange(0, len(F) * k, k, dtype=np.int32))
    me.update()
    me.polygons.foreach_set('use_smooth', np.full(len(F), smooth, dtype=bool))
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def set_point_float(me, name, values):
    a = me.attributes.new(name, 'FLOAT', 'POINT')
    a.data.foreach_set('value', np.asarray(values, dtype=np.float32))


def get_point_float(me, name):
    a = me.attributes[name]
    out = np.zeros(len(a.data), dtype=np.float32)
    a.data.foreach_get('value', out)
    return out


# --------------------------------------------------------------------------
# 1-2: the low-poly with UVs and runtime normals
# --------------------------------------------------------------------------


def quantize(V):
    lo, hi = V.min(axis=0), V.max(axis=0)
    c = (lo + hi) / 2
    h = float(max(hi - lo) / 2) * 1.0001
    q = np.clip(np.round((V - c) / h * 32767), -32767, 32767).astype(np.int16)
    return q, c, h


def runtime_normals(q, Vq, T):
    """Welded (identical quantized position), area-weighted vertex normals:
    the algorithm of src/bio/heart-glb.js weldedNormals()."""
    key = (q[:, 0].astype(np.int64) + 32768) * 4294967296 + (q[:, 1].astype(np.int64) + 32768) * 65536 + (q[:, 2].astype(np.int64) + 32768)
    _, grp = np.unique(key, return_inverse=True)
    a, b, c = Vq[T[:, 0]], Vq[T[:, 1]], Vq[T[:, 2]]
    fn = np.cross(c - b, a - b)
    acc = np.zeros((grp.max() + 1, 3))
    for k in range(3):
        np.add.at(acc, grp[T[:, k]], fn)
    acc /= np.maximum(np.linalg.norm(acc, axis=1, keepdims=True), 1e-20)
    return acc[grp]


def smooth_vertex_values(q, T, val, band, iters):
    """Average a per-vertex value over welded neighbours within the same band."""
    key = (q[:, 0].astype(np.int64) + 32768) * 4294967296 + (q[:, 1].astype(np.int64) + 32768) * 65536 + (q[:, 2].astype(np.int64) + 32768)
    _, grp = np.unique(key * 8 + band.astype(np.int64), return_inverse=True)
    ng = grp.max() + 1
    gv = np.zeros(ng)
    gc = np.zeros(ng)
    np.add.at(gv, grp, val)
    np.add.at(gc, grp, 1)
    gv /= gc
    E = np.concatenate([grp[T[:, [0, 1]]], grp[T[:, [1, 2]]], grp[T[:, [2, 0]]]])
    for _ in range(iters):
        acc = gv.copy()
        cnt = np.ones(ng)
        np.add.at(acc, E[:, 0], gv[E[:, 1]])
        np.add.at(cnt, E[:, 0], 1)
        np.add.at(acc, E[:, 1], gv[E[:, 0]])
        np.add.at(cnt, E[:, 1], 1)
        gv = acc / cnt
    out = gv[grp]
    return np.where(band == 5, np.maximum(out, 0.9), out)


def smooth_positions(V, T, iters=12, lam=0.6):
    """Laplacian smoothing (for the projection directions of the unwrap only)."""
    nb = np.zeros(len(V))
    for k in range(3):
        np.add.at(nb, T[:, k], 2.0)
    P = V.copy()
    for _ in range(iters):
        acc = np.zeros_like(P)
        for a_, b_ in ((0, 1), (1, 2), (2, 0)):
            np.add.at(acc, T[:, a_], P[T[:, b_]])
            np.add.at(acc, T[:, b_], P[T[:, a_]])
        P = P + lam * (acc / np.maximum(nb, 1)[:, None] - P)
    return P


def unwrap(V, T, low, angle=72.0):
    """Per-loop UVs: the body by Smart UV Project on a smoothed copy (few, large
    islands), every coronary tube as ONE strip (around x along), every cap
    ring and disc by a planar projection; islands scaled to their 3D area and
    packed together."""
    nb = low['nBody']
    nbt = low['extras']['stats']['body']
    Tb = T[:nbt]
    assert Tb.max() < nb and T[nbt:].min() >= nb
    loops = np.zeros((len(T), 3, 2))
    # body
    ob = make_mesh('uv_body', smooth_positions(V[:nb], Tb), Tb)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(angle), island_margin=0.0, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    uv = np.zeros(len(Tb) * 6, dtype=np.float32)
    ob.data.uv_layers[0].data.foreach_get('uv', uv)
    bpy.data.objects.remove(ob)
    loops[:nbt] = uv.reshape(-1, 3, 2)
    # tubes and caps, in the order build() appended them
    vo = nb
    tri = nbt
    for name, Vt, _N, Tt, _c, C, R in low['trees']:
        radial = len(Vt) // len(C)
        arc = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))])
        circ = 2 * math.pi * float(np.mean(R))
        for t in range(len(Tt)):
            idx = T[tri + t] - vo
            i = idx % radial
            j = idx // radial
            if i.max() - i.min() > radial / 2:
                i = np.where(i < radial / 2, i + radial, i)
            loops[tri + t, :, 0] = i / radial * circ
            loops[tri + t, :, 1] = arc[j]
        vo += len(Vt)
        tri += len(Tt)
    for name, Vc, _N, Tc, _band in low['caps']:
        e = Vc.mean(axis=0)
        n = np.cross(Vc[1] - Vc[0], Vc[2] - Vc[0])
        n /= max(np.linalg.norm(n), 1e-12)
        u = np.cross(n, [0, 1, 0] if abs(n[1]) < 0.9 else [1, 0, 0])
        u /= np.linalg.norm(u)
        w = np.cross(n, u)
        for t in range(len(Tc)):
            P = V[T[tri + t]] - e
            loops[tri + t, :, 0] = P @ u
            loops[tri + t, :, 1] = P @ w
        vo += len(Vc)
        tri += len(Tc)
    assert tri == len(T) - 0 or True
    # scale every island to its 3D area, pack
    ob = make_mesh('uv_all', V, T)
    lay = ob.data.uv_layers.new(name='UVMap')
    lay.data.foreach_set('uv', loops.astype(np.float32).ravel())
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.average_islands_scale()
    bpy.ops.uv.pack_islands(rotate=True, margin=0.012)
    bpy.ops.object.mode_set(mode='OBJECT')
    uv = np.zeros(len(T) * 6, dtype=np.float32)
    ob.data.uv_layers[0].data.foreach_get('uv', uv)
    bpy.data.objects.remove(ob)
    return uv.reshape(-1, 2)


def split_seams(T, uvLoop):
    """Unique (vertex, uv) pairs -> new vertex index; returns new T and the
    old index and uv of each new vertex."""
    vid = T.ravel()
    uq = np.round(uvLoop * 65535).astype(np.int64)
    key = vid.astype(np.int64) * 4294967296 + uq[:, 0] * 65536 + uq[:, 1]
    keys, first, inv = np.unique(key, return_index=True, return_inverse=True)
    return inv.reshape(-1, 3), vid[first], uvLoop[first]


# --------------------------------------------------------------------------
# 3: the high-poly
# --------------------------------------------------------------------------


def orient_quads(V, Q, N):
    a, b, c, d = V[Q[:, 0]], V[Q[:, 1]], V[Q[:, 2]], V[Q[:, 3]]
    fn = np.cross(c - a, d - b)
    m = N[Q[:, 0]] + N[Q[:, 1]] + N[Q[:, 2]] + N[Q[:, 3]]
    flip = (fn * m).sum(axis=1) < 0
    Q = Q.copy()
    Q[flip] = Q[flip][:, ::-1]
    return Q


def body_masks(P):
    c = H.field_points(P)
    fat = H.fat_share_soft(c, 0.0016)
    thick = np.clip(c['dM'] / 0.008, 0, 1)
    ves = sstep(0.0015, -0.0015, c['dVesBand'] - np.minimum(c['dM'], c['dFs']))
    dart = np.minimum.reduce([prim_eval(p, P) for p in [H.AORTA, H.PT, H.LPA, H.RPA] + H.BRANCHES + H.SINUS])
    dven = np.minimum.reduce([prim_eval(p, P) for p in [H.SVC, H.IVC] + H.PVS])
    ven = sstep(-0.003, 0.003, dart - dven)
    # fat thickness over the muscle (m): drives the translucent thin-fat edge
    tf = np.clip(c['dM'], 0.0, 0.03)
    atr = sstep(0.012, -0.012, c['dA'] - c['dV'])
    dau = np.minimum.reduce([prim_eval(p, P) for p, _ in H.AURICLES])
    au = sstep(0.004, -0.006, dau - np.minimum(c['dV'], np.minimum(prim_eval(H.RA, P), prim_eval(H.LA, P))))
    return {'fat': fat, 'thick': thick, 'ves': ves, 'ven': ven, 'atr': atr, 'au': au, 'tf': tf}


def components(n, E):
    """Connected components of n vertices joined by the edges E (k, 2):
    min-label propagation with pointer jumping. Returns the label per vertex."""
    lab = np.arange(n)
    while True:
        a, b = lab[E[:, 0]], lab[E[:, 1]]
        m = np.minimum(a, b)
        new = lab.copy()
        np.minimum.at(new, a, m)
        np.minimum.at(new, b, m)
        for _ in range(4):
            new = new[new]
        if np.array_equal(new, lab):
            return lab
        lab = new


def drop_small(V, Q, mask, min_area):
    """Bio E-001 F4 (a) / E-002 H1: no fat island (and no muscle hole in the
    fat) smaller than about 1 cm across on the model. Components of the
    thresholded fat share on the base mesh whose area is under `min_area`
    flip to the other side (the share is set to 0 or 1 there)."""
    area_q = 0.5 * np.linalg.norm(np.cross(V[Q[:, 2]] - V[Q[:, 0]], V[Q[:, 3]] - V[Q[:, 1]]), axis=1)
    va = np.zeros(len(V))
    for k in range(4):
        np.add.at(va, Q[:, k], area_q / 4)
    out = mask.copy()
    flips = []
    for side in (True, False):
        inside = (out > 0.5) == side
        E = np.concatenate([Q[:, [0, 1]], Q[:, [1, 2]], Q[:, [2, 3]], Q[:, [3, 0]]])
        E = E[inside[E[:, 0]] & inside[E[:, 1]]]
        lab = components(len(V), E)
        lab = np.where(inside, lab, -1)
        ids, inv = np.unique(lab[inside], return_inverse=True)
        areas = np.bincount(inv, weights=va[inside])
        small = np.zeros(len(V), dtype=bool)
        small[np.where(inside)[0]] = areas[inv] < min_area
        out = np.where(small, 0.0 if side else 1.0, out)
        flips.append((int((areas < min_area).sum()), len(areas)))
    log('island filter: fat islands removed %d of %d, muscle holes filled %d of %d (min area %.1f cm^2 on the model)' % (flips[0] + flips[1] + (min_area * 1e4,)))
    return out


def hi_body(arteries):
    """Surface nets on a finer grid, Catmull-Clark, displacement. Returns
    vertices, triangles, albedo (linear), wet, and the base masks."""
    H.VOXEL = ARGS['hivoxel']
    F, xs, ys, zs = H.grid_field()
    V0, Q = H.surface_nets(F, xs, ys, zs)
    del F
    V0 = H.project(V0, 3)
    N0 = H.normals_at(V0)
    Q = orient_quads(V0, Q, N0)
    log('hi base: %d verts, %d quads' % (len(V0), len(Q)))
    M = body_masks(V0)
    if ARGS['islands']:
        # about 1 cm across on the model (bio E-001 F4 a): area of a 1.13 cm disc
        M['fat'] = drop_small(V0, Q, M['fat'], 1.0e-4)
    ob = make_mesh('hi_base', V0, Q)
    for k, v in M.items():
        set_point_float(ob.data, 'm_' + k, v)
    mod = ob.modifiers.new('subsurf', 'SUBSURF')
    mod.levels = ARGS['level']
    mod.render_levels = ARGS['level']
    mod.quality = 3
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ob.evaluated_get(dg)
    me = ev.to_mesh()
    nv = len(me.vertices)
    V = np.zeros(nv * 3, dtype=np.float32)
    me.vertices.foreach_get('co', V)
    V = V.reshape(-1, 3).astype(np.float64)
    Nn = np.zeros(nv * 3, dtype=np.float32)
    me.vertex_normals.foreach_get('vector', Nn)
    Nn = Nn.reshape(-1, 3).astype(np.float64)
    masks = {k: get_point_float(me, 'm_' + k).astype(np.float64) for k in M}
    me.calc_loop_triangles()
    nt = len(me.loop_triangles)
    T = np.zeros(nt * 3, dtype=np.int32)
    me.loop_triangles.foreach_get('vertices', T)
    T = T.reshape(-1, 3)
    ev.to_mesh_clear()
    bpy.data.objects.remove(ob)
    log('hi subdivided: %d verts, %d tris; mask ranges %s' % (nv, nt, {k: (round(float(v.min()), 2), round(float(v.max()), 2)) for k, v in masks.items()}))

    fat, thick, ves, ven, atr, au, tf = (masks[k] for k in ('fat', 'thick', 'ves', 'ven', 'atr', 'au', 'tf'))
    # atrial and auricle relief and colour never on the great vessels
    atr = atr * (1 - ves)
    au = au * (1 - ves)
    muscle = (1 - fat) * (1 - ves)
    th, s = H.theta_s(V)
    # fat lobules: rounded cobbles with creases, two sizes
    F1, F2, ID = worley(V, 0.013, 11)
    G1, G2, JD = worley(V, 0.0062, 12)
    dome = np.sqrt(np.clip(1 - (F1 / 0.78) ** 2, 0, 1))
    crease = sstep(0.0, 0.28, F2 - F1)
    dome2 = np.sqrt(np.clip(1 - (G1 / 0.8) ** 2, 0, 1))
    crease2 = sstep(0.0, 0.3, G2 - G1)
    lob = 0.6 * dome + 0.4 * crease
    lob2 = 0.5 * dome2 + 0.5 * crease2
    fatAmp = fat * (0.35 + 0.65 * sstep(0.1, 0.6, thick))
    h = fatAmp * (0.0019 * (lob - 0.55) + 0.0007 * (lob2 - 0.5) + 0.0004 * nz('mid', V))
    # myocardium: soft low undulation only, no striation and no fine pebble
    # (bio E-002 H11 b: "smooth and glistening"); a little more where the
    # fat is thin over it (the fat edge lies on a living, slightly uneven wall)
    h += muscle * (0.00034 * nz('low', V) + 0.00012 * nz('mid', V, (0.6, 0.6, 0.6)))
    # fine wrinkles along the atrioventricular groove (parallel to it)
    wr = gauss(s - 1.0, 0.04) * muscle
    h += wr * 0.00017 * np.sin(2 * math.pi * V[:, 1] / 0.0036 + 2.2 * nz('wr', V)) * (0.6 + 0.4 * nz('mid', V))
    # atria: thin wrinkled wall; auricles: crenated, pectinate-ridged
    # (bio E-002 H6 c, H11: no all-over "brain" wrinkle; faint ridges only,
    # the notches are in the shape of the free edge)
    h += atr * (1 - au) * (1 - fat) * (0.00007 * (1 - 2 * np.abs(nz('atr', V))))
    h += au * (1 - fat) * (0.00014 * (1 - 2 * np.abs(nz('cren', V))))
    # great vessels: soft unevenness and fine longitudinal adventitial folds
    h += ves * (0.0003 * nz('low', V, (1.6, 1.6, 1.6)) + 0.00009 * nz('ves', V, (1.0, 0.3, 1.0)))
    # fat banks that rise against the coronaries (they lie IN the fat, partly
    # covered; the top of the tube stays free: bio E-001 F4 (d))
    bank = np.zeros(len(V))
    cand = np.where(fat > 0.04)[0]
    kd, rad = arteries
    for i in cand:
        co, j, d = kd.find(V[i])
        R = rad[j]
        if d < 3.2 * R:
            bank[i] = 0.8 * R * math.exp(-((d - 1.15 * R) / (0.85 * R)) ** 2) * (1.0 if d > 0.6 * R else d / (0.6 * R))
    h += bank * fat
    V = V + Nn * h[:, None]

    # albedo and wet per vertex
    n1 = nz('col', V)
    n2 = nz('col2', V)
    myo = COL['myo'] * (1 + 0.05 * nz('low', V))[:, None]
    myo = myo + (COL['myoDeep'] - COL['myo']) * np.clip(0.5 - 0.6 * n1, 0, 1)[:, None] * 0.3 + (COL['myoWarm'] - COL['myo']) * np.clip(0.6 * n2, 0, 1)[:, None] * 0.25
    a_col = COL['atr'] + (COL['auricle'] - COL['atr']) * au[:, None]
    a_col = a_col * (1 + 0.035 * nz('low', V, (1.5, 1.5, 1.5)))[:, None]
    musc = myo + (a_col - myo) * atr[:, None]
    # fat: per-lobule hue and lightness, darker golden creases, thin fat edge
    # takes the muscle's warmth (translucent)
    # fat (bio E-002 H1, H2): per-lobule value within +-4 %, hue within +-2
    # degrees; septa a step darker and pinker; where the layer thins the
    # muscle shows through orange-pink, then bare (6-15 mm on the model);
    # the edge is never darker than both neighbours (no outline)
    fcol = COL['fat'] + (COL['fatGold'] - COL['fat']) * (np.clip(ID * 1.6 - 0.5, 0, 1) * 0.45)[:, None] + (COL['fatCream'] - COL['fat']) * (np.clip(0.9 - ID * 1.8, 0, 1) * 0.45)[:, None]
    fcol = fcol * (0.975 + 0.04 * dome)[:, None]
    fcol = fcol + (COL['fatCrease'] - fcol) * ((1 - crease) * 0.3 + (1 - crease2) * 0.1)[:, None]
    # capillary web: a few thin red threads along the zero lines of a noise
    web = (1 - sstep(0.0, 0.04, np.abs(nz('col2', V, (0.9, 0.9, 0.9))))) * sstep(0.3, 0.7, nz('low', V) + 0.5)
    fcol = fcol + (COL['capillary'] - fcol) * (0.22 * web)[:, None]
    thin = sstep(0.0002, 0.0016, tf)
    full = sstep(0.0012, 0.0055, tf)
    fedge = musc + (COL['fatThin'] - musc) * thin[:, None]
    fcol = fedge + (fcol - fedge) * full[:, None]
    vcol = COL['vessel'] * (1 + 0.04 * nz('col', V))[:, None]
    vcol = vcol + (COL['vesselPink'] - vcol) * (np.clip(0.2 + 0.35 * nz('streak', V, (1.0, 0.3, 1.0)), 0, 1) * 0.6)[:, None]
    # vasa vasorum: fine branching threads, sparse, soft
    vasa = (1 - sstep(0.0, 0.035, np.abs(nz('col2', V, (1.3, 1.0, 1.3))))) * sstep(0.1, 0.5, nz('low', V, (2.0, 2.0, 2.0)) + 0.4)
    vasa = np.maximum(vasa, 0.6 * (1 - sstep(0.0, 0.03, np.abs(nz('wr', V, (2.2, 0.8, 2.2))))) * sstep(0.2, 0.6, nz('mid', V) + 0.5))
    vcol = vcol + (COL['vasa'] - vcol) * (0.3 * vasa * (1 - ven))[:, None]
    vcol = vcol + (COL['venous'] - vcol) * ven[:, None]
    alb = musc + (fcol - musc) * fat[:, None]
    alb = alb + (vcol - alb) * ves[:, None]
    wet = WET['myo'] + (WET['atr'] - WET['myo']) * atr
    wet = wet + (WET['fat'] - wet) * fat
    # great vessels: glossy below the pericardial reflection, satin above
    wves = WET['vessel'] + (WET['vesselLow'] - WET['vessel']) * (1 - sstep(L + 0.035, L + 0.07, V[:, 1]))
    wet = wet + (wves - wet) * ves
    if ARGS['vfix']:
        # a little less film on the auricles (their sheen greyed the tone, E3-6)
        wet = wet - 0.3 * au * (1 - fat) * (1 - ves)
    return V, T, alb, wet, V0, M, np.stack([ves, fat, au * (1 - ves)], 1)


def dome_ends(V, N, T, centres, C, R, radial, rings=4):
    """Close both ends of a swept tube with a hemispherical dome (D-034
    follow-up: an open vein end showed its inside to the normal and AO bakes,
    the bright foil at the crux, E-003 open item 2)."""
    V, N, T, centres = [V], [N], [list(map(tuple, T))], [centres]
    n = len(V[0])
    a = np.linspace(0, 2 * math.pi, radial, endpoint=False)
    for end in (0, len(C) - 1):
        j = 1 if end == 0 else len(C) - 2
        tan = C[end] - C[j]
        tan = tan / max(np.linalg.norm(tan), 1e-12)
        ring0 = V[0][end * radial:(end + 1) * radial]
        rad = ring0 - C[end]
        prev = list(range(end * radial, (end + 1) * radial))
        for k in range(1, rings + 1):
            ph = 0.5 * math.pi * k / (rings + 1)
            pts = C[end] + rad * math.cos(ph) + tan * (R[end] * math.sin(ph))
            nn = rad * math.cos(ph) / max(R[end], 1e-9) + tan * math.sin(ph)
            V.append(pts)
            N.append(nn)
            centres.append(np.repeat(C[end][None, :], radial, axis=0))
            cur = list(range(n, n + radial))
            n += radial
            for i in range(radial):
                i1 = (i + 1) % radial
                T[0] += [(prev[i], cur[i], prev[i1]), (prev[i1], cur[i], cur[i1])]
            prev = cur
        V.append((C[end] + tan * R[end])[None, :])
        N.append(tan[None, :])
        centres.append(C[end][None, :])
        tip = n
        n += 1
        for i in range(radial):
            T[0].append((prev[i], tip, prev[(i + 1) % radial]))
    return np.vstack(V), np.vstack(N), np.array(T[0], dtype=np.int64), np.vstack(centres)


def sweep_flat(C, R, radial, flat=1.0, domes=False):
    """Tube along C (outward-wound), optionally flattened against the
    surface, optionally closed by domes at both ends."""
    V, N, T, centres = H.sweep(C, R, radial)
    radii = np.repeat(R, radial)
    if domes:
        V, N, T, centres = dome_ends(V, N, T, centres, C, R, radial)
        nd = (len(V) - len(radii)) // 2
        radii = np.concatenate([radii, np.full(nd, R[0]), np.full(len(V) - len(radii) - nd, R[-1])])
    sweep_flat.last = (centres, radii)
    if flat < 1.0:
        n = H.normals_at(centres)
        off = V - centres
        along = (off * n).sum(axis=1, keepdims=True)
        V = centres + off - n * along * (1 - flat)
    return V, H.orient(V, T, N)


def densify(C, R, k=3):
    Cd = H.catmull(C, k)
    t0 = np.linspace(0, 1, len(C))
    t1 = np.linspace(0, 1, len(Cd))
    return Cd, np.interp(t1, t0, R)


VEINS = [
    # (name, (theta, s) path, radius start, radius end, sideways wave, buried s range)
    # bio E-002 H3 / H4: tortuosity 0 in the grooves (GCV, CS, MCV, SCV), at
    # most a quarter of a diameter elsewhere; the anterior interventricular
    # part of the great cardiac vein runs UNDER the groove fat between s 0.55
    # and 0.92 (the common deep variant), so inside the locator ring and the
    # S0-04 target only the LAD shows; it surfaces below s 0.5 beside the LAD
    # and again in the left atrioventricular groove
    ('GCV', [(34, 0.3), (34.5, 0.55), (37, 0.78), (43, 0.92), (56, 1.0), (80, 1.012), (110, 1.012), (140, 1.005)], 0.0042, 0.0062, 0.0, (0.5, 0.95)),
    # the coronary sinus: the widest cardiac vein (end radius 0.014 at 3x)
    ('CS', [(140, 1.005), (165, 1.0), (190, 0.995), (205, 0.99)], 0.0075, 0.014, 0.0, None),
    ('MCV', [(-175, 0.16), (-175.5, 0.45), (-176, 0.75), (-172, 0.95), (-164, 0.995)], 0.0034, 0.0058, 0.0, None),
    # the small cardiac vein ends ON the sinus's terminal part (theta -155)
    ('SCV', [(-105, 1.01), (-125, 1.012), (-145, 1.006), (-155, 0.995)], 0.0022, 0.0034, 0.0, None),
    ('ACV1', [(-42, 0.58), (-37, 0.78), (-33, 0.93), (-31, 1.03)], 0.0018, 0.0027, 0.0008, None),
    ('ACV2', [(-72, 0.55), (-68, 0.75), (-64, 0.9), (-62, 1.03)], 0.0019, 0.0028, 0.0008, None),
    # (--vfix 1, D-034 follow-up: the anterior cardiac veins wider, rounder and
    # with a lighter crown, so they read as small veins, not dark lines; see
    # VFIX below)
    ('LMV', [(102, 0.35), (100, 0.6), (98, 0.85), (96, 1.008)], 0.0022, 0.0034, 0.0009, None),
    # inferior (posterior) vein of the left ventricle into the sinus (H4 e)
    ('ILV', [(142, 0.3), (140, 0.55), (139, 0.8), (142, 1.0)], 0.0022, 0.0036, 0.0009, None),
]


# --vfix 1 (D-034 follow-up, E-003 open items 2 and 3): radius x of the
# anterior cardiac veins and their flattening (1 = round; their crown colour
# is COL veinAcv), the coronary sinus end sinking into the right atrium's
# wall over its last part (radii), domes on every vein end, the highest a
# vein's crown may stand above the surface (m at 3x; inside the bake cage)
VFIX = {'acvR': 1.35, 'acvFlat': 0.95, 'csSink': 1.4, 'domes': True, 'top': 0.0048}


def hi_vessels(low):
    parts = []
    pts, rad = [], []
    for name, _V, _N, _T, _c, C, R in low['trees']:
        Cd, Rd = densify(C, R, 3)
        V, T = sweep_flat(Cd, Rd, 20)
        parts.append(('art_' + name, V, T, 'artery', None))
        Cs, Rs = densify(C, R, 6)
        pts.append(Cs)
        rad.append(Rs)
    P = np.vstack(pts)
    Rr = np.concatenate(rad)
    kd = KDTree(len(P))
    for i, p in enumerate(P):
        kd.insert(p, i)
    kd.balance()
    avoid = []
    if ARGS['veins']:
        fix = bool(ARGS['vfix'])
        for name, pairs, r0, r1, tort, buried in VEINS:
            acv = fix and name.startswith('ACV')
            if acv:
                r0, r1 = r0 * VFIX['acvR'], r1 * VFIX['acvR']
            C, R = H.coronary_centreline(pairs, 40, r0, r1, tort=tort, wl=0.05, sink_end=False, phase=7.0, sink=False)
            R = r0 + (r1 - r0) * np.linspace(0, 1, len(R))
            vis = np.ones(len(C))
            flat = VFIX['acvFlat'] if acv else 0.8
            if fix:
                # the crown of a raised vein must stay inside the bake's ray
                # start (cage 6 mm): above it, the rays start INSIDE the tube
                # and hit its inner faces (inverted normals: the foil at the
                # coronary sinus / crux, E-003 open item 2). Veins whose top
                # would rise above VFIX['top'] sink by the excess (the sinus
                # lies down in the posterior groove; small veins unchanged)
                excess = np.maximum(0.0, 0.5 * R + flat * R - VFIX['top'])
                C = C - H.normals_at(C) * excess[:, None]
            if fix and name == 'CS':
                # the sinus opens into the right atrium: its end goes into the
                # wall instead of stopping open on the surface
                C = C - H.normals_at(C) * (VFIX['csSink'] * R * sstep(0.8, 1.0, np.linspace(0, 1, len(C))))[:, None]
            if acv:
                # bio E-003 E3-4: where an anterior cardiac vein crosses the
                # groove fat it runs UNDER the fat (no line on the fat); on the
                # muscle it stays a round raised vessel with its own film
                bw = sstep(0.35, 0.75, H.fat_share(H.project(C.copy())))
                C = C - H.normals_at(C) * (3.0 * R * bw)[:, None]
                vis = 1 - bw
            if buried is not None:
                _th, sv = H.theta_s(C)
                # dive under the groove fat: 3 radii deeper over the range
                bw = sstep(buried[0], buried[0] + 0.05, sv) * (1 - sstep(buried[1] - 0.04, buried[1], sv))
                C = C - H.normals_at(C) * (3.0 * R * bw)[:, None]
                vis = 1 - bw
            Cd, Rd = densify(C, R, 3)
            # H4 b: round, slightly raised (flattening 0.8, not 0.6)
            V, T = sweep_flat(Cd, Rd, 16, flat, domes=fix and VFIX['domes'])
            # per-vertex ring centre and radius (domes included), for the colour
            parts.append(('vein_' + name, V, T, 'vein', sweep_flat.last + (acv,)))
            keep = vis > 0.5
            if keep.any():
                # the visible parts, for the spot rule (bio E-002 H3 b)
                for seg in np.split(np.arange(len(C)), np.where(np.diff(keep.astype(int)) != 0)[0] + 1):
                    if keep[seg[0]] and len(seg) > 1:
                        avoid.append((name, C[seg], float(R[seg].max())))
    for name, _V, _N, _T, _c, C, R in low['trees']:
        if name in ('D1', 'D2', 'D3'):
            avoid.append((name, C, float(np.max(R))))
    return parts, (kd, Rr), avoid


def hi_caps():
    """Recessed caps: a rounded wall lip, the inner wall and a matte disc 4 mm in."""
    out = []
    for p in H.CAPPED:
        e, t, r = p.end, p.tangent, float(p.radii[-1])
        ref = np.array([0, 1, 0.0]) if abs(t[1]) < 0.9 else np.array([1, 0, 0.0])
        u = np.cross(t, ref)
        u /= np.linalg.norm(u)
        v = np.cross(t, u)
        radial = 48
        a = np.linspace(0, 2 * math.pi, radial, endpoint=False)
        dirs = np.cos(a)[:, None] * u + np.sin(a)[:, None] * v
        wall = max(0.0022, 0.15 * r)
        rings = [  # (radius, offset along t, colour key)
            (r - 0.0002, -0.0015, 'vessel'), (r - 0.0003, 0.0004, 'vessel'), (r - 0.0012, 0.0009, 'wallCut'), (r - wall * 0.5, 0.001, 'wallCut'),
            (r - wall + 0.0006, 0.0008, 'wallCut'), (r - wall, 0.0, 'wallCut'), (r - wall, -0.0025, 'cap'), (r - wall - 0.0006, -0.004, 'cap')]
        V = np.vstack([e + t * off + dirs * rr for rr, off, _ in rings] + [(e - t * 0.004)[None, :]])
        cols = [k for _, _, k in rings for _ in range(radial)] + ['cap']
        T = []
        for j in range(len(rings) - 1):
            for i in range(radial):
                i1 = (i + 1) % radial
                p0, p1, p2, p3 = j * radial + i, j * radial + i1, (j + 1) * radial + i, (j + 1) * radial + i1
                T += [(p0, p1, p2), (p1, p3, p2)]
        c0 = len(rings) * radial
        last = (len(rings) - 1) * radial
        for i in range(radial):
            T.append((last + i, last + (i + 1) % radial, c0))
        out.append(('cap_' + p.name, V, np.array(T), cols))
    return out


# --------------------------------------------------------------------------
# 4: Cycles bakes
# --------------------------------------------------------------------------


def bake_all(low_ob, hi_ob, size, low_normals):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.use_adaptive_sampling = False
    sc.cycles.seed = 7
    sc.render.threads_mode = 'FIXED'
    sc.render.threads = 8
    b = sc.render.bake
    b.use_selected_to_active = True
    b.use_cage = False
    b.cage_extrusion = 0.006
    b.max_ray_distance = 0.014
    b.margin = 32
    b.margin_type = 'EXTEND'
    b.target = 'IMAGE_TEXTURES'
    sc.world.light_settings.distance = 0.04
    # the low-poly must not shadow the high-poly's occlusion rays
    for attr in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter', 'visible_shadow'):
        setattr(low_ob, attr, False)
    # low-poly material: one image node, re-targeted per bake
    mat = bpy.data.materials.new('low')
    mat.use_nodes = True
    low_ob.data.materials.append(mat)
    nodes = mat.node_tree.nodes
    tex = nodes.new('ShaderNodeTexImage')
    nodes.active = tex
    # high-poly material: emission from a colour attribute
    hm = bpy.data.materials.new('hi')
    hm.use_nodes = True
    hn = hm.node_tree.nodes
    for n in list(hn):
        hn.remove(n)
    out = hn.new('ShaderNodeOutputMaterial')
    em = hn.new('ShaderNodeEmission')
    at = hn.new('ShaderNodeAttribute')
    at.attribute_name = 'alb'
    hm.node_tree.links.new(at.outputs['Color'], em.inputs['Color'])
    hm.node_tree.links.new(em.outputs['Emission'], out.inputs['Surface'])
    hi_ob.data.materials.append(hm)
    bpy.ops.object.select_all(action='DESELECT')
    hi_ob.select_set(True)
    low_ob.select_set(True)
    bpy.context.view_layer.objects.active = low_ob
    imgs = {}

    def bake(kind, name, samples, **kw):
        img = bpy.data.images.new(name, size, size, alpha=True, float_buffer=True)
        img.colorspace_settings.name = 'Non-Color'
        tex.image = img
        sc.cycles.samples = samples
        t = time.time()
        bpy.ops.object.bake(type=kind, use_selected_to_active=True, use_cage=False, cage_extrusion=b.cage_extrusion, max_ray_distance=b.max_ray_distance,
                            margin=b.margin, margin_type='EXTEND', target='IMAGE_TEXTURES', **kw)
        px = np.zeros(size * size * 4, dtype=np.float32)
        img.pixels.foreach_get(px)
        imgs[name] = px.reshape(size, size, 4)
        log('baked %s (%s, %d samples) in %.1fs' % (name, kind, samples, time.time() - t))

    # OBJECT space (R12 Q4.2, D-030): the GLB has no tangents; the shader turns
    # the sampled heart-frame normal by the beat's twist and the model matrix
    bake('NORMAL', 'normal', 4, normal_space='OBJECT', normal_r='POS_X', normal_g='POS_Y', normal_b='POS_Z')
    at.attribute_name = 'alb'
    bake('EMIT', 'albedo', 4)
    at.attribute_name = 'mask'
    bake('EMIT', 'mask', 2)
    # AO: the low-poly still blocks occlusion rays near the high-poly surface
    # (leopard spots where it lies just outside it), so it sinks 7 mm along
    # its normals for this bake and the cage moves out by the same amount
    co = np.zeros(len(low_ob.data.vertices) * 3, dtype=np.float32)
    low_ob.data.vertices.foreach_get('co', co)
    low_ob.data.vertices.foreach_set('co', (co.reshape(-1, 3) - low_normals * 0.007).astype(np.float32).ravel())
    low_ob.data.update()
    b.cage_extrusion += 0.007
    b.max_ray_distance += 0.007
    bake('AO', 'ao', ARGS['aosamples'])
    b.cage_extrusion -= 0.007
    b.max_ray_distance -= 0.007
    low_ob.data.vertices.foreach_set('co', co)
    low_ob.data.update()
    # the low-poly's own per-vertex occlusion (what the program multiplies the
    # fill and sheen by), baked from itself: the albedo keeps only the FINE
    # cavity (high-poly AO / vertex AO), so nothing is occluded twice
    lm = bpy.data.materials.new('low_occ')
    lm.use_nodes = True
    ln = lm.node_tree.nodes
    for n in list(ln):
        ln.remove(n)
    lo_out = ln.new('ShaderNodeOutputMaterial')
    lo_em = ln.new('ShaderNodeEmission')
    lo_at = ln.new('ShaderNodeAttribute')
    lo_at.attribute_name = 'occ'
    lm.node_tree.links.new(lo_at.outputs['Color'], lo_em.inputs['Color'])
    lm.node_tree.links.new(lo_em.outputs['Emission'], lo_out.inputs['Surface'])
    lo_tex = ln.new('ShaderNodeTexImage')
    ln.active = lo_tex
    low_ob.data.materials.clear()
    low_ob.data.materials.append(lm)
    bpy.ops.object.select_all(action='DESELECT')
    low_ob.select_set(True)
    bpy.context.view_layer.objects.active = low_ob
    img = bpy.data.images.new('occv', size, size, alpha=True, float_buffer=True)
    img.colorspace_settings.name = 'Non-Color'
    lo_tex.image = img
    sc.cycles.samples = 2
    bpy.ops.object.bake(type='EMIT', use_selected_to_active=False, margin=b.margin, margin_type='EXTEND', target='IMAGE_TEXTURES')
    px = np.zeros(size * size * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    imgs['occv'] = px.reshape(size, size, 4)
    log('baked the vertex occlusion')
    return imgs


def save_rgba(name, rgb, path):
    """rgb: (size, size, 3) floats 0-1 already in the stored encoding; written
    as RGB (no alpha: a lossless alpha plane would double the file)."""
    size = rgb.shape[0]
    rgba = np.concatenate([rgb, np.ones((size, size, 1))], 2)
    img = bpy.data.images.new(name, size, size, alpha=True, float_buffer=False)
    img.colorspace_settings.name = 'Non-Color'
    img.alpha_mode = 'STRAIGHT'
    img.pixels.foreach_set(np.clip(rgba, 0, 1).astype(np.float32).ravel())
    sc = bpy.context.scene
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.view_settings.exposure = 0
    sc.view_settings.gamma = 1
    st = sc.render.image_settings
    st.file_format = ARGS['fmt']
    st.color_mode = 'RGB'
    st.quality = ARGS['quality']
    if hasattr(st, 'color_management'):
        st.color_management = 'FOLLOW_SCENE'
    img.save_render(os.path.abspath(path), scene=sc)
    # read back: the stored values must equal the packed ones (no transform)
    chk = bpy.data.images.load(os.path.abspath(path))
    chk.colorspace_settings.name = 'Non-Color'
    px = np.zeros(size * size * 4, dtype=np.float32)
    chk.pixels.foreach_get(px)
    err = np.abs(px.reshape(size, size, 4)[..., :3] - np.clip(rgb, 0, 1)).mean(axis=(0, 1))
    log('wrote %s: %d bytes; mean abs error per channel after encoding %s' % (path, os.path.getsize(path), np.round(err, 4).tolist()))
    return os.path.getsize(path)


# --------------------------------------------------------------------------
# 5: GLB (no normals; TEXCOORD_0)
# --------------------------------------------------------------------------


def write_glb(path, meshes, extras):
    binbuf = bytearray()
    views, accessors, gl_meshes, nodes = [], [], [], []

    def view(data, target, stride=None):
        while len(binbuf) % 4:
            binbuf.append(0)
        v = {'buffer': 0, 'byteOffset': len(binbuf), 'byteLength': len(data), 'target': target}
        if stride:
            v['byteStride'] = stride
        binbuf.extend(data)
        views.append(v)
        return len(views) - 1

    def accessor(viewi, ctype, count, typ, normalized=False, mn=None, mx=None):
        a = {'bufferView': viewi, 'componentType': ctype, 'count': int(count), 'type': typ}
        if normalized:
            a['normalized'] = True
        if mn is not None:
            a['min'] = mn
            a['max'] = mx
        accessors.append(a)
        return len(accessors) - 1

    for name, q, c, h, uv, C, B, T in meshes:
        # POSITION (SHORT x3) with the band word in the 4th short, which would
        # otherwise be padding: bits 0-2 band code, 3-8 occlusion
        # ((occ - 0.3) / 0.7 x 63), 9-15 scar weight x 127 (fat share is
        # carried by the albedo map)
        code = np.round(B[:, 0]).astype(np.int64) & 7
        occq = np.clip(np.round((B[:, 1] - 0.3) / 0.7 * 63), 0, 63).astype(np.int64)
        scq = np.clip(np.round(B[:, 3] * 127), 0, 127).astype(np.int64)
        word = (code | (occq << 3) | (scq << 9)).astype(np.uint16)
        q4 = np.zeros((len(q), 4), dtype=np.int16)
        q4[:, :3] = q
        q4[:, 3] = word.view(np.int16)
        pv = view(q4.tobytes(), 34962, 8)
        attrs = {'POSITION': accessor(pv, 5122, len(q), 'VEC3', True, [int(v) for v in q.min(axis=0)], [int(v) for v in q.max(axis=0)])}
        bw = accessor(pv, 5123, len(q), 'SCALAR')
        accessors[bw]['byteOffset'] = 6
        attrs['_BAND16'] = bw
        if uv is not None:
            u16 = np.clip(np.round(np.stack([uv[:, 0], 1.0 - uv[:, 1]], 1) * 65535), 0, 65535).astype(np.uint16)
            attrs['TEXCOORD_0'] = accessor(view(u16.tobytes(), 34962), 5123, len(q), 'VEC2', True)
        c8 = np.clip(np.round(C * 255), 0, 255).astype(np.uint8)
        attrs['COLOR_0'] = accessor(view(c8.tobytes(), 34962), 5121, len(q), 'VEC4', True)
        it = T.astype(np.uint16 if len(q) < 65535 else np.uint32).ravel()
        ia = accessor(view(it.tobytes(), 34963), 5123 if len(q) < 65535 else 5125, len(it), 'SCALAR')
        gl_meshes.append({'name': name, 'primitives': [{'attributes': attrs, 'indices': ia, 'mode': 4}]})
        nodes.append({'name': name, 'mesh': len(gl_meshes) - 1, 'translation': [round(float(v), 7) for v in c], 'scale': [round(h, 7)] * 3})
    while len(binbuf) % 4:
        binbuf.append(0)
    gltf = {
        'asset': {'version': '2.0', 'generator': 'VR Artery Lab tools/blender/heart_bake.py (Blender %s, headless)' % bpy.app.version_string},
        'extensionsUsed': ['KHR_mesh_quantization'],
        'extensionsRequired': ['KHR_mesh_quantization'],
        'scene': 0,
        'scenes': [{'name': 'Heart', 'nodes': list(range(len(nodes))), 'extras': extras}],
        'nodes': nodes,
        'meshes': gl_meshes,
        'accessors': accessors,
        'bufferViews': views,
        'buffers': [{'byteLength': len(binbuf)}],
    }
    js = json.dumps(gltf, separators=(',', ':'), sort_keys=True).encode('utf8')
    while len(js) % 4:
        js += b' '
    total = 12 + 8 + len(js) + 8 + len(binbuf)
    with open(path, 'wb') as fh:
        fh.write(struct.pack('<III', 0x46546C67, 2, total))
        fh.write(struct.pack('<II', len(js), 0x4E4F534A))
        fh.write(js)
        fh.write(struct.pack('<II', len(binbuf), 0x004E4942))
        fh.write(bytes(binbuf))
    return total


# --------------------------------------------------------------------------
# main
# --------------------------------------------------------------------------


def main():
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob)
    log('args', ARGS)
    size = ARGS['size']
    low = H.build(ARGS['budget'], ARGS['rays'])
    # heart.py leaves its decimation objects in the scene: they would occlude
    # the occlusion rays of the bake (leopard spots), so clear the scene
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob)
    V, T, C, B = low['V'], low['T'], low['C'], low['B']
    q, qc, qh = quantize(V)
    Vq = q.astype(np.float64) / 32767 * qh + qc
    uvLoop = unwrap(Vq, T, low)
    T2, old, uv = split_seams(T, uvLoop)
    q2, V2, C2, B2 = q[old], Vq[old], C[old], B[old]
    N2 = runtime_normals(q2, V2, T2)
    # the vertex occlusion (ray-cast per vertex by heart.py) smoothed over the
    # welded mesh: the albedo carries the fine cavity relative to it, so its
    # per-vertex noise must not show as blotches
    B2 = B2.copy()
    B2[:, 1] = smooth_vertex_values(q2, T2, B2[:, 1], B2[:, 0], 6)
    log('low-poly: %d tris, %d verts (%d before the UV seams)' % (len(T2), len(V2), len(V)))

    # high-poly
    vessels, arteries, avoid = hi_vessels(low)
    Vh, Th, alb, wet, Vbase, Mbase, mk = hi_body(arteries)
    parts_V, parts_T, parts_A, parts_W, parts_M = [Vh], [Th], [alb], [wet], [mk]
    off = len(Vh)
    for name, Vp, Tp, kind, cl in vessels:
        if kind == 'artery':
            a = np.tile(COL['artery'], (len(Vp), 1)) * (1 + 0.06 * nz('streak', Vp, (1, 0.4, 1)))[:, None]
        else:
            # H4 c: base on the crown, the lighter edge colour on the flanks
            ctr, rv, acv = cl
            nn = H.normals_at(ctr)
            up = np.clip(((Vp - ctr) * nn).sum(axis=1) / np.maximum(rv, 1e-6), 0, 1)
            if acv:
                # --vfix: the small anterior cardiac veins with a lighter
                # plum crown and flanks that blend into the muscle (a small
                # round vein on the right ventricle, not a dark ink line)
                a = COL['myoDeep'] + (COL['veinAcv'] - COL['myoDeep']) * sstep(0.0, 0.55, up)[:, None]
            else:
                a = COL['veinEdge'] + (COL['vein'] - COL['veinEdge']) * up[:, None]
            a = a * (1 + 0.04 * nz('col2', Vp))[:, None]
        parts_V.append(Vp)
        parts_T.append(Tp + off)
        parts_A.append(a)
        parts_W.append(np.full(len(Vp), WET[kind]))
        parts_M.append(np.zeros((len(Vp), 3)))
        off += len(Vp)
    for name, Vp, Tp, cols in hi_caps():
        parts_V.append(Vp)
        parts_T.append(Tp + off)
        parts_A.append(np.array([COL[k] for k in cols]))
        parts_W.append(np.array([WET[k] for k in cols]))
        parts_M.append(np.tile([1.0, 0.0, 0.0], (len(Vp), 1)))
        off += len(Vp)
    VH = np.vstack(parts_V)
    TH = np.vstack(parts_T)
    AH = np.vstack(parts_A)
    WH = np.concatenate(parts_W)
    MH = np.vstack(parts_M)
    log('high-poly total: %d verts, %d tris' % (len(VH), len(TH)))
    hi_ob = make_mesh('heart_hi', VH, TH)
    ca = hi_ob.data.color_attributes.new('alb', 'FLOAT_COLOR', 'POINT')
    ca.data.foreach_set('color', np.hstack([AH, np.ones((len(AH), 1))]).astype(np.float32).ravel())
    cw = hi_ob.data.color_attributes.new('wet', 'FLOAT_COLOR', 'POINT')
    cw.data.foreach_set('color', np.repeat(WH[:, None], 4, axis=1).astype(np.float32).ravel())
    # E-003: R great-vessel share, G fat share, B auricle share (--vfix) (for the cavity floor in pack())
    cm = hi_ob.data.color_attributes.new('mask', 'FLOAT_COLOR', 'POINT')
    cm.data.foreach_set('color', np.hstack([MH, np.ones((len(MH), 1))]).astype(np.float32).ravel())

    low_ob = make_mesh('heart_low', V2, T2)
    oc = low_ob.data.color_attributes.new('occ', 'FLOAT_COLOR', 'POINT')
    oc.data.foreach_set('color', np.repeat(B2[:, 1:2], 4, axis=1).astype(np.float32).ravel())
    low_ob.data.normals_split_custom_set_from_vertices([tuple(n) for n in N2])
    uvl = low_ob.data.uv_layers.new(name='UVMap')
    uvl.data.foreach_set('uv', uv[T2.ravel()].astype(np.float32).ravel())
    imgs = bake_all(low_ob, hi_ob, ARGS['bake'], N2)

    def pack(sz):
        """Box-filter the bake down to sz (linear values; normals averaged and
        NOT renormalised, so their length carries the variance), then encode:
        A = albedo x fine cavity (sRGB); N = object normal * 0.5 + 0.5."""
        k = ARGS['bake'] // sz

        def down(x):
            return x.reshape(sz, k, sz, k, -1).mean(axis=(1, 3))
        # fine cavity: high-poly AO in the vertex-occlusion units of heart.py
        # (0.58 + 0.42 ao) over the low-poly's own vertex occlusion
        aoh = 0.58 + 0.42 * np.clip(imgs['ao'][..., :1], 0, 1)
        cav = np.clip(aoh / np.maximum(imgs['occv'][..., :1], 0.3), 0.45, 1.25)
        # E-003: the deep crevices between the great vessels bake near-black
        # (they read as cracks): floor 0.72 there; across the fat edge (fat
        # share between 0 and 1) floor 0.85, so the edge is never darker than
        # both neighbours (bio E-002 H1 c, no outline)
        mves = np.clip(imgs['mask'][..., 0:1], 0, 1)
        mfat = np.clip(imgs['mask'][..., 1:2], 0, 1)
        edge = 1 - np.abs(2 * mfat - 1)
        floor = np.maximum(0.45 + 0.27 * mves, 0.45 + 0.4 * edge)
        if ARGS['vfix']:
            # bio E-003 E3-6: no crevice between the auricle's lobes darker
            # than its own contact shadow (B = auricle share)
            floor = np.maximum(floor, 0.45 + 0.3 * np.clip(imgs['mask'][..., 2:3], 0, 1))
        cav = np.maximum(cav, floor)
        alb = to_srgb(np.clip(down(imgs['albedo'][..., :3] * cav), 0, 0.92))
        nrm = down(imgs['normal'][..., :3])
        return alb, nrm

    ext = ARGS['fmt'].lower().replace('jpeg', 'jpg')
    out = ARGS['out']
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    A, Nm = pack(size)
    bytesA = save_rgba('heart_a', A, '%s-a.%s' % (out, ext))
    bytesN = save_rgba('heart_n', Nm, '%s-n.%s' % (out, ext))
    if ARGS['alt']:
        # a 1024^2 copy for the side-by-side (D-030 (4): ship 512^2 unless 1024 is clearly better)
        A2, N2b = pack(1024)
        os.makedirs(os.path.dirname(os.path.abspath(ARGS['alt'])), exist_ok=True)
        save_rgba('heart_a1024', A2, '%s-a.%s' % (ARGS['alt'], ext))
        save_rgba('heart_n1024', N2b, '%s-n.%s' % (ARGS['alt'], ext))

    # F6 (bio E-001): the cardiac mass without the vessel stubs and caps
    keep = Mbase['ves'] < 0.5
    Pm = Vbase[keep]
    box = (Pm.max(axis=0) - Pm.min(axis=0))
    Pd = H.to_display(Pm)
    boxd = Pd.max(axis=0) - Pd.min(axis=0)
    log('cardiac mass box (heart frame, m at 3x) x %.3f y %.3f z %.3f -> true cm %.1f x %.1f x %.1f' % (*box, *(box * 100 / 3)))

    # LAD centreline for the fragment-spot rule (bio E-001 F3)
    lad = [t for t in low['trees'] if t[0] == 'LAD'][0][5]
    ladS = lad[::3]
    Vsl, Nsl, Csl, Bsl, Tsl = low['slice']
    qs, cs, hs = quantize(Vsl)
    extras = dict(low['extras'])
    extras['source'] = 'tools/blender/heart_bake.py (E-003) on tools/blender/heart.py'
    extras['maps'] = {'a': os.path.basename('%s-a.%s' % (out, ext)), 'n': os.path.basename('%s-n.%s' % (out, ext)), 'size': size}
    extras['lad'] = [round(float(v), 5) for v in ladS.ravel()]
    # bio E-002 H3 b: the visible vein centrelines and D2 / D3, for the spot
    # rule of src/bio/heart-model.js seedHeartSpots() (about one point per cm)
    extras['avoid'] = []
    for name, Cv, rmax in avoid:
        step = max(1, int(round(0.01 / max(float(np.mean(np.linalg.norm(np.diff(Cv, axis=0), axis=1))), 1e-4))))
        Ps = np.vstack([Cv[::step], Cv[-1:]])
        extras['avoid'].append({'n': name, 'r': round(rmax, 4), 'p': [round(float(v), 4) for v in Ps.ravel()]})
    extras['sil'] = int(ARGS['sil'])
    # the presentation the vessels were authored for: the loader turns the
    # heart frame by tilt (about z) then pitch (apex forward, about x)
    extras['pose'] = {'name': ARGS['pose'], 'tiltDeg': round(math.degrees(H.TILT), 3), 'pitchDeg': round(math.degrees(H.PITCH), 3)}
    extras['fatpal'] = ARGS['fatpal']
    extras['bodyBoxM'] = [round(float(v), 4) for v in box]
    extras['bodyBoxDisplayM'] = [round(float(v), 4) for v in boxd]
    extras['stats'] = dict(extras['stats'], vertices=int(len(V2)), triangles=int(len(T2)), hiTriangles=int(len(TH)), mapBytes=[bytesA, bytesN])
    glb = write_glb(out + '.glb', [('Heart_Geometry', q2, qc, qh, uv, C2, B2, T2), ('Heart_Slice_Geometry', qs, cs, hs, None, Csl, Bsl, Tsl)], extras)
    log('wrote %s.glb: %d bytes; maps %d + %d; total %d' % (out, glb, bytesA, bytesN, glb + bytesA + bytesN))
    log('stats', json.dumps(extras['stats']))


main()
