"""Transparent body shell from the MakeHuman hm08 base mesh (experiment E-004,
T-008, D-039, D-041; owner: cell-lookdev-artist).

Run ONLY headless, from the repository root:

    /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
        -P tools/blender/body.py -- --out src/assets/models/body-u02.glb \
        [--height 1.70] [--voxel 0.004] [--tris 5200] [--abd 19] [--elbow 6] [--obj <dbg.obj>]

    (about 10 s; bit-identical output for the same arguments. All tuning
    arguments and their defaults: ARGS below; --obj writes the final mesh as
    OBJ for a Blender look, or alone the posed, unsmoothed body.)

Inputs (CC0 1.0, unmodified, pinned to mpfb2 commit 3dd4b202, D-041; SHA-256 in
tools/blender/makehuman/SHA256SUMS, checked here before anything is read):
  makehuman/base.obj                       hm08 base mesh (Y-up, decimetres)
  makehuman/<race>-<gender>-young.target.gz  six macro targets, weight 1/6 each

Our own code only: no MakeHuman / MPFB code is used or copied (R13 condition 3).
The formats are plain data: OBJ `v` / `g` / `f v/vt` lines; a target is gzip
text, one `index dx dy dz` line per moved vertex in the OBJ frame.

Method (deterministic: no random numbers; numpy and Blender's BVH and
Decimate only):
 1. Parse base.obj; add the six targets at 1/6 each (neutral young adult with
    an equal race and gender mix, R13 recommendation 4). Joint centres come
    from the helper groups `joint-*` BEFORE the helpers are dropped; the body
    is faces of group `body` (vertices 0-13379, all quads).
 2. Pose (the base pose is MakeHuman's rest pose: arms about 42 degrees out,
    elbows bent with the hands forward): straighten the elbows to `--elbow`
    degrees, lower the arms to `--abd` degrees from vertical (ART_BIBLE
    V.2.1; palms face the thighs, the relaxed stance, not turned forward)
    and bring fingers 2, 4, 5 beside the middle finger, each a rotation
    about the joint weighted by a smooth bone-distance membership (no
    skeleton file is used). The chest is faired (membrane relaxation round
    each nipple): the 50/50 gender mix leaves small breasts otherwise.
 3. Metres, scaled to `--height`, soles at y = 0, midline at x = 0, chest
    mid-depth at the heart level at z = 0. Frame of the GLB: Y up, +Z the
    body's front (it faces the viewer), +X the body's LEFT.
 4. Signed distance field on a `--voxel` grid: sign by winding number along
    +z rays (a union, so the posed arm and chest merge without inner walls),
    distance from Blender's BVH in a narrow band; sealed air (the mouth
    pocket) filled; plugs: the eyeballs (spheres), the mouth cavity, thin
    capsules between neighbouring fingers and across the fingertips.
 5. Region-varying smoothing of the field (Gaussian levels blended by a
    level map): eyes and mouth closed and smoothed away, the face kept as
    soft low relief (brow, nose, cheeks; the lips and the chin are nearly
    smoothed out at this budget), the ears a smooth shape without folds,
    hands closed to mittens with the thumb free, toes merged, the groin and
    the chest smoothed (nothing sex-specific), a light pass everywhere else.
 6. Surface nets, projection onto the smoothed field, Blender Decimate
    (collapse) to `--tris` with a vertex-group weight that leaves the head
    and the hands a little more detail (`--vgf`, `--detail`), area-weighted
    smooth normals.
 7. GLB written by this script: one mesh `Body_Shell`, KHR_mesh_quantization
    (POSITION SHORT normalized, NORMAL BYTE normalized), uint16 indices, no
    texture, no UV; scene extras: landmarks for placing the heart (F-201),
    counts, arguments and the input SHA-256 sums.
"""

import gzip
import hashlib
import json
import math
import os
import struct
import sys
import time

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

T0 = time.time()
HERE = os.path.dirname(os.path.abspath(__file__))
MH = os.path.join(HERE, 'makehuman')
BODY_VERTS = 13380  # hm08: body = vertices 0-13379 (R13 Q4, hm08_config.json)
RACES = ('african', 'asian', 'caucasian')
GENDERS = ('female', 'male')


def log(*a):
    print('[body.py %5.1fs]' % (time.time() - T0), *a, flush=True)


ARGS = {'out': '', 'height': 1.70, 'voxel': 0.004, 'tris': 5200, 'abd': 19.0, 'elbow': 6.0, 'fair': 400, 'ear': 1.3, 'fingers': 0.9, 'web': 0.007, 'hand': 2.6, 'handinfl': 0.0025, 'foot': 1.8, 'footinfl': 0.001, 'vgf': 0.05, 'detail': 0.5, 'obj': '',
        # T-008 Wave B: the inner parts in the same blended mesh (0 = the E-004 shell alone), the vessel table module, a dev cache
        'inner': 1, 'table': 'src/bio/vessel-table.js', 'cache': ''}
# arguments that change the skin stage (the cache key)
SHELL_ARGS = ('height', 'voxel', 'tris', 'abd', 'elbow', 'fair', 'ear', 'fingers', 'web', 'hand', 'handinfl', 'foot', 'footinfl', 'vgf', 'detail')
_argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
for _i in range(0, len(_argv) - 1, 2):
    _k = _argv[_i].lstrip('-')
    if _k not in ARGS:
        raise SystemExit('body.py: unknown argument --%s' % _k)
    ARGS[_k] = type(ARGS[_k])(_argv[_i + 1])
if not ARGS['out'] and not ARGS['obj']:
    raise SystemExit('body.py: --out <file.glb> (or --obj <debug.obj>) is required')
H = ARGS['voxel']

# --------------------------------------------------------------------------
# 0: inputs (checked against SHA256SUMS before use)
# --------------------------------------------------------------------------


def check_inputs():
    sums = {}
    with open(os.path.join(MH, 'SHA256SUMS')) as fh:
        for line in fh:
            if line.strip():
                h, name = line.split()
                sums[name] = h
    for name, want in sums.items():
        with open(os.path.join(MH, name), 'rb') as fh:
            got = hashlib.sha256(fh.read()).hexdigest()
        if got != want:
            raise SystemExit('body.py: %s does not match SHA256SUMS' % name)
    return sums


def read_obj(path):
    """`v` lines -> (n, 3) array; faces per `g` group as vertex-index lists."""
    verts, groups, g = [], {}, None
    with open(path) as fh:
        for line in fh:
            if line.startswith('v '):
                verts.append([float(x) for x in line.split()[1:4]])
            elif line.startswith('g '):
                g = line.split()[1]
            elif line.startswith('f '):
                groups.setdefault(g, []).append([int(t.split('/')[0]) - 1 for t in line.split()[1:]])
    return np.array(verts, dtype=np.float64), groups


def read_target(path):
    idx, off = [], []
    with gzip.open(path, 'rt', encoding='utf-8') as fh:
        for line in fh:
            p = line.split()
            if not p or p[0][0] in '#"':
                continue
            idx.append(int(p[0]))
            off.append([float(p[1]), float(p[2]), float(p[3])])
    return np.array(idx, dtype=np.int64), np.array(off, dtype=np.float64)


# --------------------------------------------------------------------------
# 2: pose by weighted rotations about the joints
# --------------------------------------------------------------------------


def seg_dist(P, a, b):
    ab = b - a
    t = np.clip(((P - a) @ ab) / (ab @ ab), 0.0, 1.0)
    return np.linalg.norm(P - (a + t[:, None] * ab), axis=1)


def rot_matrix(axis, ang):
    axis = axis / np.linalg.norm(axis)
    x, y, z = axis
    c, s = math.cos(ang), math.sin(ang)
    C = 1 - c
    return np.array([[c + x * x * C, x * y * C - z * s, x * z * C + y * s],
                     [y * x * C + z * s, c + y * y * C, y * z * C - x * s],
                     [z * x * C - y * s, z * y * C + x * s, c + z * z * C]])


def rotate_weighted(P, pivot, axis, ang, w):
    """Rotate each point about `pivot` / `axis` by ang * w (angle blend, no
    linear position blend, so a limb does not shrink at the joint)."""
    axis = axis / np.linalg.norm(axis)
    d = P - pivot
    a = ang * w
    c, s = np.cos(a)[:, None], np.sin(a)[:, None]
    k = axis[None, :]
    return pivot + d * c + np.cross(k, d) * s + k * (d @ axis)[:, None] * (1 - c)


def membership(P, mine, others, p=4.0):
    """Smooth 0..1 weight of belonging to the bones `mine` rather than `others`
    (each a list of segments), from the nearest distances."""
    dm = np.min([seg_dist(P, a, b) for a, b in mine], axis=0) + 1e-6
    do = np.min([seg_dist(P, a, b) for a, b in others], axis=0) + 1e-6
    return do ** p / (do ** p + dm ** p)


def close_fingers(V, J, side):
    """Bring the spread fingers 2, 4 and 5 beside the middle finger (about
    the knuckle, toward its direction) so the smoothing closes the hand to
    "fingers together with faint separations" (ART_BIBLE V.2.2); the thumb
    stays free."""
    def j(n, k):
        return J['joint-%s-finger-%d-%d' % (side, n, k)]

    def bones(n):
        tip = j(n, 4) + (j(n, 4) - j(n, 3)) * 0.9
        return [(j(n, 2), j(n, 3)), (j(n, 3), j(n, 4)), (j(n, 4), tip)]

    W = J['joint-%s-hand' % side]
    palm = [(W, j(n, 1)) for n in range(1, 6)] + [(j(n, 1), j(n, 2)) for n in range(2, 6)] + [(J['joint-%s-elbow' % side], W)]
    thumb = [(j(1, 1), j(1, 2)), (j(1, 2), j(1, 3)), (j(1, 3), j(1, 4))]
    d3 = j(3, 4) - j(3, 2)
    d3 = d3 / np.linalg.norm(d3)
    near = np.linalg.norm(V - W, axis=1) < 0.25
    for n in (2, 4, 5):
        others = palm + thumb + sum([bones(m) for m in range(2, 6) if m != n], [])
        w = np.zeros(len(V))
        w[near] = membership(V[near], bones(n), others, 6.0)
        dn = j(n, 4) - j(n, 2)
        dn = dn / np.linalg.norm(dn)
        axis = np.cross(dn, d3)
        if np.linalg.norm(axis) < 1e-6:
            continue
        ang = math.acos(np.clip(dn @ d3, -1, 1)) * ARGS['fingers']
        piv = j(n, 2).copy()
        V = rotate_weighted(V, piv, axis, np.full(len(V), ang), w)
        R = rot_matrix(axis, ang)
        for k in (3, 4):
            J['joint-%s-finger-%d-%d' % (side, n, k)] = piv + R @ (j(n, k) - piv)
        log('%s finger %d: closed by %.1f deg' % (side, n, math.degrees(ang)))
    return V


def pose_arms(V, J):
    for side, sx in (('l', 1.0), ('r', -1.0)):
        S, E, W = J['joint-%s-shoulder' % side].copy(), J['joint-%s-elbow' % side].copy(), J['joint-%s-hand' % side].copy()
        tip = W + (W - E) * 0.8
        girdle = np.array([0.13 * sx, S[1] + 0.035, S[2]])
        torso = [(J['joint-pelvis'], J['joint-spine-1']), (J['joint-spine-1'], J['joint-neck']), (J['joint-neck'], J['joint-head']),
                 (J['joint-neck'], girdle), (J['joint-spine-1'] + [0.10 * sx, 0.03, 0], J['joint-pelvis'] + [0.10 * sx, 0, 0]),
                 (J['joint-%s-upper-leg' % side], J['joint-%s-knee' % side])]
        side_mask = (V[:, 0] * sx) > 0.02
        w_arm = membership(V, [(S, E), (E, W), (W, tip)], torso) * side_mask
        # elbow: straighten to the residual bend
        u = (E - S) / np.linalg.norm(E - S)
        f = (W - E) / np.linalg.norm(W - E)
        bend = math.acos(np.clip(u @ f, -1, 1))
        axis = np.cross(f, u)
        w_fore = w_arm * membership(V, [(E, W), (W, tip)], [(S, E)], 6.0)
        ang = bend - math.radians(ARGS['elbow'])
        V = rotate_weighted(V, E, axis, np.full(len(V), ang), w_fore)
        R = rot_matrix(axis, ang)
        for k in list(J):
            if k.startswith('joint-%s-hand' % side) or k.startswith('joint-%s-finger' % side):
                J[k] = E + R @ (J[k] - E)
        W = J['joint-%s-hand' % side]
        # shoulder: lower the whole arm in the frontal plane
        cur = math.atan2(abs(W[0] - S[0]), -(W[1] - S[1]))
        down = cur - math.radians(ARGS['abd'])
        V = rotate_weighted(V, S, np.array([0.0, 0.0, 1.0]), np.full(len(V), -sx * down), w_arm)
        R = rot_matrix(np.array([0.0, 0.0, 1.0]), -sx * down)
        for k in list(J):
            if k.startswith('joint-%s-hand' % side) or k.startswith('joint-%s-finger' % side) or k == 'joint-%s-elbow' % side:
                J[k] = S + R @ (J[k] - S)
        V = close_fingers(V, J, side)
        log('%s arm: elbow bend %.1f -> %.1f deg, abduction %.1f -> %.1f deg' % (side, math.degrees(bend), ARGS['elbow'], math.degrees(cur), ARGS['abd']))
    return V, J


# --------------------------------------------------------------------------
# 4: signed distance field (winding-number sign, BVH distance in a band)
# --------------------------------------------------------------------------


def sdf_grid(V, T, band):
    lo = V.min(axis=0) - 0.03
    hi = V.max(axis=0) + 0.03
    xs = np.arange(lo[0], hi[0] + H, H)
    ys = np.arange(lo[1], hi[1] + H, H)
    zs = np.arange(lo[2], hi[2] + H, H)
    shape = (len(xs), len(ys), len(zs))
    log('grid', shape, '%.1f M samples' % (np.prod(shape) / 1e6))
    bvh = BVHTree.FromPolygons([tuple(v) for v in V], [tuple(int(i) for i in t) for t in T], all_triangles=True)
    inside = np.zeros(shape, dtype=bool)
    z0 = zs[0] - 0.01
    up = Vector((0.0, 0.0, 1.0))
    # columns nudged off the grid lines by fixed irrational fractions so a ray
    # never runs exactly through an edge or a vertex (deterministic)
    jx, jy = H * 0.0137, H * 0.0291
    for i, x in enumerate(xs):
        for j, y in enumerate(ys):
            o = Vector((x + jx, y + jy, z0))
            hz, hw = [], []
            while True:
                loc, nrm, _idx, _d = bvh.ray_cast(o, up)
                if loc is None:
                    break
                hz.append(loc.z)
                hw.append(1 if nrm.z < 0 else -1)
                o = Vector((loc.x, loc.y, loc.z + 1e-6))
            if not hz:
                continue
            wind = np.cumsum(hw)
            k = np.searchsorted(np.array(hz), zs)
            col = np.where(k > 0, wind[np.maximum(k - 1, 0)], 0)
            inside[i, j, :] = col > 0
    log('sign done (%d inside)' % inside.sum())
    # narrow band around the sign change
    edge = np.zeros(shape, dtype=bool)
    for ax in range(3):
        a = [slice(None)] * 3
        b = [slice(None)] * 3
        a[ax] = slice(0, -1)
        b[ax] = slice(1, None)
        d = inside[tuple(a)] != inside[tuple(b)]
        edge[tuple(a)] |= d
        edge[tuple(b)] |= d
    nb = int(math.ceil(band / H))
    m = edge.copy()
    for _ in range(nb):
        g = m.copy()
        g[1:] |= m[:-1]
        g[:-1] |= m[1:]
        g[:, 1:] |= m[:, :-1]
        g[:, :-1] |= m[:, 1:]
        g[:, :, 1:] |= m[:, :, :-1]
        g[:, :, :-1] |= m[:, :, 1:]
        m = g
    idx = np.argwhere(m)
    log('band voxels', len(idx))
    D = np.full(shape, band, dtype=np.float32)
    P = np.stack([xs[idx[:, 0]], ys[idx[:, 1]], zs[idx[:, 2]]], 1)
    dist = np.empty(len(P), dtype=np.float32)
    fn = bvh.find_nearest
    for n, p in enumerate(P.tolist()):
        r = fn(p)
        dist[n] = r[3]
    D[idx[:, 0], idx[:, 1], idx[:, 2]] = np.minimum(dist, band)
    # enclosed air (the mouth pocket behind the closed lips, any sealed
    # cavity) is filled: only air connected to the grid's border stays out
    air = np.zeros(shape, dtype=bool)
    air[0], air[-1], air[:, 0], air[:, -1], air[:, :, 0], air[:, :, -1] = True, True, True, True, True, True
    air &= ~inside
    free = ~inside
    for it in range(4000):
        g = air.copy()
        g[1:] |= air[:-1]
        g[:-1] |= air[1:]
        g[:, 1:] |= air[:, :-1]
        g[:, :-1] |= air[:, 1:]
        g[:, :, 1:] |= air[:, :, :-1]
        g[:, :, :-1] |= air[:, :, 1:]
        g &= free
        if (g == air).all():
            break
        air = g
    sealed = free & ~air
    log('flood fill: %d iterations, %d sealed air voxels filled' % (it, sealed.sum()))
    inside |= sealed
    D[sealed] = band
    F = np.where(inside, -D, D).astype(np.float32)
    log('distance done')
    return F, xs, ys, zs


def blur(F, sigma):
    r = int(math.ceil(3 * sigma / H))
    k = np.exp(-0.5 * (np.arange(-r, r + 1) * H / sigma) ** 2)
    k /= k.sum()
    out = F
    for ax in range(3):
        pad = [(0, 0)] * 3
        pad[ax] = (r, r)
        P = np.pad(out, pad, mode='edge')
        acc = np.zeros_like(out)
        n = out.shape[ax]
        for i, w in enumerate(k):
            sl = [slice(None)] * 3
            sl[ax] = slice(i, i + n)
            acc += w * P[tuple(sl)]
        out = acc
    return out


def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def level_map(X, Y, Z, L):
    """Smoothing level per sample: 0 none .. 3 strongest (see LEVELS)."""

    def ball(c, r0, r1):
        d = np.sqrt((X - c[0]) ** 2 + (Y - c[1]) ** 2 + (Z - c[2]) ** 2)
        return 1 - sstep(r0, r1, d)

    lev = np.full(X.shape, 0.7, dtype=np.float32)
    infl = np.zeros(X.shape, dtype=np.float32)
    # head: soft low relief (level 1.6), eyes / mouth / ears closed (3)
    head = sstep(L['neck'][1] + 0.01, L['neck'][1] + 0.05, Y)
    lev = np.maximum(lev, 1.6 * head)
    for e in (L['eye_l'], L['eye_r']):
        lev = np.maximum(lev, 2.5 * ball(e + [0, 0.003, 0.004], 0.018, 0.03))
    lev = np.maximum(lev, 1.9 * ball(L['mouth_plug'] + [0, 0, 0.03], 0.02, 0.034))
    lev = np.maximum(lev, 2.4 * ball(L['nose_base'], 0.014, 0.026))
    # ears: a smooth ear shape is kept (a head without ears reads as a
    # mannequin or an alien); only the folds go
    for ear in (L['ear_l'], L['ear_r']):
        b = ball(ear, 0.03, 0.045)
        lev = lev * (1 - b) + ARGS['ear'] * b
    # hands: closed to mittens (fingers merge, the thumb's gap is wider)
    for W, E in ((L['hand_l'], L['elbow_l']), (L['hand_r'], L['elbow_r'])):
        d = (W - E) / np.linalg.norm(W - E)
        t = (X - W[0]) * d[0] + (Y - W[1]) * d[1] + (Z - W[2]) * d[2]
        near = ball(W + d * 0.08, 0.13, 0.17)
        m = sstep(0.0, 0.03, t) * near
        lev = np.maximum(lev, ARGS['hand'] * m)
        infl = np.maximum(infl, ARGS['handinfl'] * m)
    # feet: toes merged
    foot = 1 - sstep(0.06, 0.1, Y)
    lev = np.maximum(lev, ARGS['foot'] * foot)
    infl = np.maximum(infl, ARGS['footinfl'] * foot)
    # groin and chest: nothing sex-specific
    lev = np.maximum(lev, 2.8 * ball(L['groin'], 0.06, 0.11))
    for nip in (L['nipple_l'], L['nipple_r']):
        lev = np.maximum(lev, 2.4 * ball(nip, 0.05, 0.09))
    # shoulders and armpits: the posing creases
    for S in (L['shoulder_l'], L['shoulder_r']):
        lev = np.maximum(lev, 1.8 * ball(S + [0, -0.05, 0], 0.06, 0.11))
    return lev, infl


LEVELS = (0.0, 0.0028, 0.0055, 0.0095)  # sigma (m) of levels 0, 1, 2, 3


def smooth_field(F, xs, ys, zs, L):
    X, Y, Z = np.meshgrid(xs, ys, zs, indexing='ij')
    # plugs (a union): the eyeballs (helpers, dropped) are put back as plain
    # spheres so the eyes read as closed lids, not as empty sockets; the
    # mouth cavity behind the parted lips is filled
    for e in (L['eye_l'], L['eye_r']):
        F = np.minimum(F, np.sqrt((X - e[0]) ** 2 + (Y - e[1]) ** 2 + (Z - e[2]) ** 2) - 0.0122)
    # webs between neighbouring fingers 2-3, 3-4, 4-5: thin capsules along
    # the line between them, ending before the tips, so the hand closes to
    # fingers together with soft grooves (no split tips for decimation to
    # turn into spikes)
    for poly in L['webs']:
        for a, b in zip(poly[:-1], poly[1:]):
            lo = np.minimum(a, b) - 0.02
            hi = np.maximum(a, b) + 0.02
            si = slice(*np.searchsorted(xs, [lo[0], hi[0]]))
            sj = slice(*np.searchsorted(ys, [lo[1], hi[1]]))
            sk = slice(*np.searchsorted(zs, [lo[2], hi[2]]))
            P = np.stack([X[si, sj, sk], Y[si, sj, sk], Z[si, sj, sk]], -1)
            ab = b - a
            t = np.clip(((P - a) @ ab) / (ab @ ab), 0, 1)
            d = np.linalg.norm(P - (a + t[..., None] * ab), axis=-1) - ARGS['web']
            F[si, sj, sk] = np.minimum(F[si, sj, sk], d)
    c, r = L['mouth_plug'], np.array([0.024, 0.012, 0.03])
    q = np.sqrt(((X - c[0]) / r[0]) ** 2 + ((Y - c[1]) / r[1]) ** 2 + ((Z - c[2]) / r[2]) ** 2)
    F = np.minimum(F, (q - 1) * r.min())
    G = [F] + [blur(F, s) for s in LEVELS[1:]]
    log('blurred %s' % (LEVELS[1:],))
    lev, infl = level_map(X, Y, Z, L)
    out = np.zeros_like(F)
    for i in range(len(G)):
        w = np.clip(1 - np.abs(lev - i), 0, 1)
        out += w * G[i]
    # a strong blur thins the fingertips and toes; inflate them back a little
    return out - infl


# --------------------------------------------------------------------------
# 6: surface nets, projection, decimation, normals
# --------------------------------------------------------------------------


def surface_nets(F, xs, ys, zs):
    nx, ny, nz = F.shape
    inside = F < 0
    org = np.array([xs[0], ys[0], zs[0]])
    acc = np.zeros((nx - 1, ny - 1, nz - 1, 3))
    cnt = np.zeros((nx - 1, ny - 1, nz - 1))
    quads = []
    for axis in range(3):
        s0 = [slice(None)] * 3
        s1 = [slice(None)] * 3
        s0[axis] = slice(0, -1)
        s1[axis] = slice(1, None)
        f0 = F[tuple(s0)]
        f1 = F[tuple(s1)]
        edge = inside[tuple(s0)] != inside[tuple(s1)]
        idx = np.argwhere(edge)
        t = f0[edge] / (f0[edge] - f1[edge])
        pos = idx.astype(np.float64)
        pos[:, axis] += t
        pts = org + pos * H
        oth = [a for a in range(3) if a != axis]
        for da in (0, 1):
            for db in (0, 1):
                c = idx.copy()
                c[:, oth[0]] -= da
                c[:, oth[1]] -= db
                ok = (c >= 0).all(axis=1) & (c[:, 0] < nx - 1) & (c[:, 1] < ny - 1) & (c[:, 2] < nz - 1)
                cc = c[ok]
                np.add.at(acc, (cc[:, 0], cc[:, 1], cc[:, 2]), pts[ok])
                np.add.at(cnt, (cc[:, 0], cc[:, 1], cc[:, 2]), 1)
        ok = np.ones(len(idx), dtype=bool)
        for o in oth:
            ok &= (idx[:, o] >= 1) & (idx[:, o] <= F.shape[o] - 2)
        e = idx[ok]
        flip = inside[tuple(e.T)]
        cells = []
        for da, db in ((0, 0), (1, 0), (1, 1), (0, 1)):
            c = e.copy()
            c[:, oth[0]] -= da
            c[:, oth[1]] -= db
            cells.append(c)
        q = np.stack(cells, axis=1)
        # wind outward: the quad's normal points from inside to outside
        q[flip] = q[flip][:, ::-1]
        quads.append(q)
    has = cnt > 0
    vid = -np.ones(cnt.shape, dtype=np.int64)
    vid[has] = np.arange(has.sum())
    verts = acc[has] / cnt[has][:, None]
    Q = np.concatenate(quads, axis=0)
    Qi = vid[Q[:, :, 0], Q[:, :, 1], Q[:, :, 2]]
    Qi = Qi[(Qi >= 0).all(axis=1)]
    return verts, Qi


def trilinear(F, xs, ys, zs, P):
    g = (P - np.array([xs[0], ys[0], zs[0]])) / H
    i0 = np.clip(np.floor(g).astype(np.int64), 0, np.array(F.shape) - 2)
    t = np.clip(g - i0, 0, 1)
    out = np.zeros(len(P))
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (t[:, 0] if dx else 1 - t[:, 0]) * (t[:, 1] if dy else 1 - t[:, 1]) * (t[:, 2] if dz else 1 - t[:, 2])
                out += w * F[i0[:, 0] + dx, i0[:, 1] + dy, i0[:, 2] + dz]
    return out


def project(F, xs, ys, zs, P, iters=3):
    e = H * 0.5
    for _ in range(iters):
        f = trilinear(F, xs, ys, zs, P)
        g = np.stack([(trilinear(F, xs, ys, zs, P + d) - trilinear(F, xs, ys, zs, P - d)) / (2 * e) for d in np.eye(3) * e], 1)
        gg = np.maximum((g * g).sum(1), 1e-12)
        step = (f / gg)[:, None] * g
        n = np.linalg.norm(step, axis=1, keepdims=True)
        P = P - step * np.minimum(1.0, H * 0.5 / np.maximum(n, 1e-12))
    return P


def field_grad(F, xs, ys, zs, P):
    e = H * 0.5
    return np.stack([(trilinear(F, xs, ys, zs, P + d) - trilinear(F, xs, ys, zs, P - d)) / (2 * e) for d in np.eye(3) * e], 1)


def orient_by_field(F, xs, ys, zs, V, T):
    """Wind every triangle so its normal points up the field (outward)."""
    fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    g = field_grad(F, xs, ys, zs, V[T].mean(axis=1))
    flip = (fn * g).sum(axis=1) < 0
    T = T.copy()
    T[flip] = T[flip][:, ::-1]
    log('oriented: %d of %d triangles flipped' % (flip.sum(), len(T)))
    return T


def quads_to_tris(V, Q):
    d02 = np.linalg.norm(V[Q[:, 0]] - V[Q[:, 2]], axis=1)
    d13 = np.linalg.norm(V[Q[:, 1]] - V[Q[:, 3]], axis=1)
    a = d02 <= d13
    return np.concatenate([np.stack([Q[a, 0], Q[a, 1], Q[a, 2]], 1), np.stack([Q[a, 0], Q[a, 2], Q[a, 3]], 1),
                           np.stack([Q[~a, 0], Q[~a, 1], Q[~a, 3]], 1), np.stack([Q[~a, 1], Q[~a, 2], Q[~a, 3]], 1)])


def blender_mesh(name, V, T):
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(V))
    me.vertices.foreach_set('co', V.astype(np.float32).ravel())
    me.loops.add(len(T) * 3)
    me.loops.foreach_set('vertex_index', T.astype(np.int32).ravel())
    me.polygons.add(len(T))
    me.polygons.foreach_set('loop_start', np.arange(0, len(T) * 3, 3, dtype=np.int32))
    me.update()
    me.validate()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def evaluated(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ob.evaluated_get(dg)
    m = ev.to_mesh()
    m.calc_loop_triangles()
    V = np.zeros(len(m.vertices) * 3, dtype=np.float32)
    m.vertices.foreach_get('co', V)
    T = np.zeros(len(m.loop_triangles) * 3, dtype=np.int32)
    m.loop_triangles.foreach_get('vertices', T)
    ev.to_mesh_clear()
    return V.reshape(-1, 3).astype(np.float64), T.reshape(-1, 3).astype(np.int64)


def decimate(V, T, target, keep=None):
    """Collapse to `target` triangles. `keep` 0..1 per vertex: 1 = keep
    detail (head, hands, feet; the silhouette shows every facet there)."""
    ob = blender_mesh('Body_Shell_dec', V, T)
    mod = ob.modifiers.new('decimate', 'DECIMATE')
    if keep is not None and ARGS['vgf'] > 0:
        vg = ob.vertex_groups.new(name='simple')
        w = np.round(1 - ARGS['detail'] * keep, 2)
        for x in np.unique(w):
            vg.add(np.where(w == x)[0].tolist(), float(x), 'REPLACE')
        mod.vertex_group = 'simple'
        mod.vertex_group_factor = ARGS['vgf']
    mod.decimate_type = 'COLLAPSE'
    mod.ratio = min(1.0, target / len(T))
    mod.use_collapse_triangulate = True
    mod.use_symmetry = True
    mod.symmetry_axis = 'X'
    return evaluated(ob)


def decimate_nosym(V, T, target, name):
    """Collapse to `target` triangles, no symmetry, no weights (the lungs:
    the left lung has the cardiac notch)."""
    ob = blender_mesh(name, V, T)
    mod = ob.modifiers.new('decimate', 'DECIMATE')
    mod.decimate_type = 'COLLAPSE'
    mod.ratio = min(1.0, target / len(T))
    mod.use_collapse_triangulate = True
    return evaluated(ob)


def taubin(V, T, iters, lam=0.5, mu=-0.53, w=None):
    n = len(V)
    E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]])
    E = np.concatenate([E, E[:, ::-1]])
    deg = np.bincount(E[:, 0], minlength=n).astype(np.float64)
    w = np.ones(n) if w is None else w
    for _ in range(iters):
        for f in (lam, mu):
            S = np.zeros_like(V)
            np.add.at(S, E[:, 0], V[E[:, 1]])
            V = V + (f * w)[:, None] * (S / np.maximum(deg, 1)[:, None] - V)
    return V


def fair(V, T, w, iters):
    """Membrane relaxation: each vertex moves toward its neighbours' mean by
    0.5 * w per step; w = 0 holds the rim, so the inside relaxes to a smooth
    surface spanning it (the bump inside is removed)."""
    n = len(V)
    E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]])
    E = np.unique(np.sort(E, axis=1), axis=0)
    E = np.concatenate([E, E[:, ::-1]])
    deg = np.bincount(E[:, 0], minlength=n).astype(np.float64)
    a = (0.5 * w)[:, None]
    for _ in range(iters):
        S = np.zeros_like(V)
        np.add.at(S, E[:, 0], V[E[:, 1]])
        V = V + a * (S / np.maximum(deg, 1)[:, None] - V)
    return V


def vertex_normals(V, T):
    fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    N = np.zeros_like(V)
    for k in range(3):
        np.add.at(N, T[:, k], fn)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)


# --------------------------------------------------------------------------
# 7: GLB writer (glTF 2.0 binary, KHR_mesh_quantization)
# --------------------------------------------------------------------------


def write_glb(path, name, V, N, T, extras, region=None):
    binbuf = bytearray()
    views, accessors = [], []

    def view(data, target, stride=None):
        while len(binbuf) % 4:
            binbuf.append(0)
        v = {'buffer': 0, 'byteOffset': len(binbuf), 'byteLength': len(data), 'target': target}
        if stride:
            v['byteStride'] = stride
        binbuf.extend(data)
        views.append(v)
        return len(views) - 1

    def accessor(vi, ctype, count, typ, normalized=False, mn=None, mx=None):
        a = {'bufferView': vi, 'componentType': ctype, 'count': int(count), 'type': typ}
        if normalized:
            a['normalized'] = True
        if mn is not None:
            a['min'] = mn
            a['max'] = mx
        accessors.append(a)
        return len(accessors) - 1

    lo, hi = V.min(axis=0), V.max(axis=0)
    c = (lo + hi) / 2
    h = float(max(hi - lo) / 2) * 1.0001
    q = np.clip(np.round((V - c) / h * 32767), -32767, 32767).astype(np.int16)
    q4 = np.zeros((len(V), 4), dtype=np.int16)
    q4[:, :3] = q
    pa = accessor(view(q4.tobytes(), 34962, 8), 5122, len(V), 'VEC3', True, [int(v) for v in q.min(axis=0)], [int(v) for v in q.max(axis=0)])
    n4 = np.zeros((len(V), 4), dtype=np.int8)
    n4[:, :3] = np.clip(np.round(N * 127), -127, 127).astype(np.int8)
    if region is not None:
        n4[:, 3] = np.asarray(region, dtype=np.uint8).view(np.int8)
    nv = view(n4.tobytes(), 34962, 4)
    na = accessor(nv, 5120, len(V), 'VEC3', True)
    attrs = {'POSITION': pa, 'NORMAL': na}
    if region is not None:
        # `_REGION` (0 skin, 1 lung, 2 kidney, 3 rib arc, 4 rib cartilage): the
        # normal's padding byte, one UNSIGNED_BYTE per vertex (render B.3 1)
        accessors.append({'bufferView': nv, 'byteOffset': 3, 'componentType': 5121, 'count': int(len(V)), 'type': 'SCALAR'})
        attrs['_REGION'] = len(accessors) - 1
    it = T.astype(np.uint16).ravel()
    ia = accessor(view(it.tobytes(), 34963), 5123, len(it), 'SCALAR')
    while len(binbuf) % 4:
        binbuf.append(0)
    gltf = {
        'asset': {'version': '2.0', 'generator': 'VR Artery Lab tools/blender/body.py (Blender %s, headless)' % bpy.app.version_string},
        'extensionsUsed': ['KHR_mesh_quantization'],
        'extensionsRequired': ['KHR_mesh_quantization'],
        'scene': 0,
        'scenes': [{'name': 'Body', 'nodes': [0], 'extras': extras}],
        'nodes': [{'name': name, 'mesh': 0, 'translation': [round(float(v), 7) for v in c], 'scale': [round(h, 7)] * 3}],
        'meshes': [{'name': name, 'primitives': [{'attributes': attrs, 'indices': ia, 'mode': 4}]}],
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


def write_obj(path, V, T):
    with open(path, 'w') as fh:
        for v in V:
            fh.write('v %.5f %.5f %.5f\n' % tuple(v))
        for t in T:
            fh.write('f %d %d %d\n' % tuple(t + 1))


# --------------------------------------------------------------------------
# main
# --------------------------------------------------------------------------


def build_shell(sums):
    """Stages 1-6: the posed, smoothed, decimated skin (cacheable)."""
    V, groups = read_obj(os.path.join(MH, 'base.obj'))
    body = np.array(groups['body'], dtype=np.int64)
    assert body.max() < BODY_VERTS and body.shape[1] == 4
    log('base.obj: %d vertices, %d body quads (%d triangles), body vertices %d' % (len(V), len(body), 2 * len(body), len(np.unique(body))))
    for r in RACES:
        for g in GENDERS:
            idx, off = read_target(os.path.join(MH, '%s-%s-young.target.gz' % (r, g)))
            np.add.at(V, idx, off / 6.0)
    V *= 0.1  # decimetres -> metres
    J = {k: V[np.unique(np.array(f))].mean(axis=0) for k, f in groups.items() if k.startswith('joint-')}
    Vb = V[:BODY_VERTS].copy()
    h0 = Vb[:, 1].max() - Vb[:, 1].min()
    log('morphed height %.4f m' % h0)

    Vb, J = pose_arms(Vb, J)

    # metres, height, soles at 0, midline x 0
    ymin = Vb[:, 1].min()
    s = ARGS['height'] / (Vb[:, 1].max() - ymin)
    shift = np.array([0.0, -ymin, 0.0])
    Vb = (Vb + shift) * s
    J = {k: (v + shift) * s for k, v in J.items()}
    log('scaled x%.4f to %.3f m' % (s, Vb[:, 1].max()))

    # landmarks for the smoothing map and for placing the heart (F-201)
    Hh = ARGS['height']
    L = {
        'neck': J['joint-neck'], 'eye_l': J['joint-l-eye'], 'eye_r': J['joint-r-eye'], 'mouth': J['joint-mouth'],
        'hand_l': J['joint-l-hand'], 'hand_r': J['joint-r-hand'], 'elbow_l': J['joint-l-elbow'], 'elbow_r': J['joint-r-elbow'],
        'shoulder_l': J['joint-l-shoulder'], 'shoulder_r': J['joint-r-shoulder'],
    }
    hc = J['joint-head']
    L['webs'] = []
    for side in ('l', 'r'):
        def fj(n, k):
            return J['joint-%s-finger-%d-%d' % (side, n, k)]
        for a, b in ((2, 3), (3, 4), (4, 5)):
            pts = [(fj(a, k) + fj(b, k)) / 2 for k in (2, 3, 4)]
            tip = (fj(a, 4) - fj(a, 3) + fj(b, 4) - fj(b, 3)) / 2
            pts.append(pts[-1] + tip * 1.05)
            L['webs'].append(pts)
        # and a rounded end across the fingertips (no notch between tips of
        # different length for the decimation to sharpen)
        tips = [fj(n, 4) + (fj(n, 4) - fj(n, 3)) * 0.55 for n in (2, 3, 4, 5)]
        L['webs'].append(tips)
    log('eyes %s, mouth joint %s, head %s, neck %s' % (np.round(L['eye_l'], 4), np.round(L['mouth'], 4), np.round(hc, 4), np.round(L['neck'], 4)))
    # ears: the head's widest points at the ear canal level (mesh, not a guess)
    near = Vb[(np.abs(Vb[:, 1] - (L['eye_l'][1] - 0.025)) < 0.02) & (np.abs(Vb[:, 2] - (hc[2] - 0.02)) < 0.04)]
    L['ear_l'] = np.array([near[:, 0].max() - 0.008, L['eye_l'][1] - 0.025, hc[2] - 0.02])
    L['ear_r'] = np.array([near[:, 0].min() + 0.008, L['eye_l'][1] - 0.025, hc[2] - 0.02])
    # groin: the front of the body between the thighs, just below the pubis
    ug = (J['joint-l-upper-leg'] + J['joint-r-upper-leg']) / 2
    mid = Vb[(np.abs(Vb[:, 0]) < 0.02) & (np.abs(Vb[:, 1] - (ug[1] - 0.03)) < 0.03)]
    L['groin'] = np.array([0.0, ug[1] - 0.04, mid[:, 2].max() - 0.03])
    # nipple line: the front-most torso points at 0.72 H, 0.10 m out
    for side, sx in (('l', 1), ('r', -1)):
        ch = Vb[(np.abs(Vb[:, 1] - 0.72 * Hh) < 0.03) & (np.abs(Vb[:, 0] - 0.095 * sx) < 0.03)]
        L['nipple_%s' % side] = ch[np.argmax(ch[:, 2])].copy()
    # chest depth at the heart level -> z = 0 at the chest's mid-depth
    heart_y = 0.75 * Hh
    sl = Vb[(np.abs(Vb[:, 1] - heart_y) < 0.012) & (np.abs(Vb[:, 0]) < 0.03)]
    zf, zb = sl[:, 2].max(), sl[:, 2].min()
    dz = -(zf + zb) / 2
    Vb[:, 2] += dz
    for k in L:
        if k == 'webs':
            L[k] = [[p + [0, 0, dz] for p in poly] for poly in L[k]]
        else:
            L[k] = L[k] + [0, 0, dz]
    J = {k: v + [0, 0, dz] for k, v in J.items()}
    # mouth and nose base from the face's midline profile (front-most z per
    # 2.5 mm band): the mouth line is the dip between the upper and lower lip
    ey = L['eye_l'][1]
    mid = Vb[np.abs(Vb[:, 0]) < 0.006]
    bands = np.arange(ey - 0.075, ey - 0.02, 0.0025)
    prof = np.array([mid[np.abs(mid[:, 1] - y) < 0.00125][:, 2].max(initial=-1) for y in bands])
    nose_i = int(np.argmax(prof))
    lips = [i for i in range(1, nose_i - 1) if prof[i] < prof[i - 1] and prof[i] <= prof[i + 1]]
    mouth_i = lips[-1] if lips else max(nose_i - 6, 0)
    L['mouth_plug'] = np.array([0.0, bands[mouth_i], prof[mouth_i] - 0.04])
    L['nose_base'] = np.array([0.0, bands[nose_i] - 0.008, prof[nose_i] - 0.012])
    log('face: nose tip y %.3f z %.3f, mouth line y %.3f z %.3f' % (bands[nose_i], prof[nose_i], bands[mouth_i], prof[mouth_i]))
    log('chest at %.3f m: front %.3f, back %.3f (depth %.3f)' % (heart_y, zf + dz, zb + dz, zf - zb))

    T = np.concatenate([body[:, [0, 1, 2]], body[:, [0, 2, 3]]])
    # chest: the 50/50 gender mix leaves small breasts; fair them away (a
    # membrane relaxation inside a soft ellipse round each nipple, its rim
    # held), so the torso is sex-neutral (ART_BIBLE V.2.2, D-041)
    wc = np.zeros(len(Vb))
    for k in ('nipple_l', 'nipple_r'):
        c = L[k] + [0, -0.02, 0]
        d = np.sqrt(((Vb[:, 0] - c[0]) / 1.0) ** 2 + ((Vb[:, 1] - c[1]) / 0.85) ** 2)
        front = sstep(-0.02, 0.03, Vb[:, 2] - (c[2] - 0.09))
        wc = np.maximum(wc, (1 - sstep(0.055, 0.10, d)) * front)
    Vb = fair(Vb, T, wc, ARGS['fair'])
    log('chest faired (%d vertices weighted)' % (wc > 0.01).sum())
    vol = np.einsum('ij,ij->i', Vb[T[:, 0]], np.cross(Vb[T[:, 1]], Vb[T[:, 2]])).sum() / 6
    if vol < 0:
        T = T[:, ::-1]
    log('posed body volume %.4f m^3 (outward winding %s)' % (abs(vol), vol > 0))
    if ARGS['obj'] and not ARGS['out']:
        write_obj(ARGS['obj'], Vb, T)
        log('debug OBJ (posed, unsmoothed) ->', ARGS['obj'])
        raise SystemExit(0)

    band = 3 * LEVELS[-1] + 2 * H
    F, xs, ys, zs = sdf_grid(Vb, T, band)
    Fs = smooth_field(F, xs, ys, zs, L)
    del F
    Vn, Q = surface_nets(Fs, xs, ys, zs)
    Vn = project(Fs, xs, ys, zs, Vn)
    Tn = orient_by_field(Fs, xs, ys, zs, Vn, quads_to_tris(Vn, Q))
    log('surface nets: %d verts, %d tris' % (len(Vn), len(Tn)))
    keep = np.zeros(len(Vn))
    keep = np.maximum(keep, sstep(L['neck'][1] - 0.02, L['neck'][1] + 0.04, Vn[:, 1]))
    for W in (L['hand_l'], L['hand_r']):
        keep = np.maximum(keep, 1 - sstep(0.1, 0.16, np.linalg.norm(Vn - W, axis=1)))
    Vd, Td = decimate(Vn, Tn, ARGS['tris'], keep)
    hk = Vd[:, 1] > L['neck'][1] + 0.02
    log('head vertices after decimation: %d' % hk.sum())
    Vd = taubin(Vd, Td, 2, 0.3, -0.31)
    Td = orient_by_field(Fs, xs, ys, zs, Vd, Td)
    Nd = vertex_normals(Vd, Td)
    log('decimated: %d verts, %d tris' % (len(Vd), len(Td)))
    if ARGS['obj']:
        write_obj(ARGS['obj'], Vd, Td)

    return {'Vd': Vd, 'Td': Td, 'Nd': Nd, 'Fs': Fs, 'xs': xs, 'ys': ys, 'zs': zs, 'J': J, 'L': L, 'heart_y': heart_y,
            'nbody': len(body), 'ntn': len(Tn)}


def load_or_build_shell(sums):
    """The shell stage, optionally cached (`--cache <file.npz>`: dev aid for
    iterating on the inner parts and the vessel table; the cache is keyed by
    the shell arguments and the input sums, so a stale cache is rebuilt)."""
    key = json.dumps({'args': {k: v for k, v in ARGS.items() if k in SHELL_ARGS}, 'sums': sums}, sort_keys=True)
    path = ARGS['cache']
    if path and os.path.exists(path):
        z = np.load(path, allow_pickle=True)
        if str(z['key']) == key:
            S = z['S'].item()
            log('shell from cache', path)
            return S
    S = build_shell(sums)
    if path:
        np.savez(path, key=key, S=np.array(S, dtype=object))
        log('shell cached ->', path)
    return S


def main():
    sums = check_inputs()
    S = load_or_build_shell(sums)
    Vd, Td, Nd, Fs, xs, ys, zs, J, L, heart_y = (S[k] for k in ('Vd', 'Td', 'Nd', 'Fs', 'xs', 'ys', 'zs', 'J', 'L', 'heart_y'))
    bvh = BVHTree.FromPolygons([tuple(v) for v in Vd], [tuple(int(i) for i in t) for t in Td], all_triangles=True)
    chest_front = bvh.ray_cast(Vector((0.0, heart_y, 1.0)), Vector((0.0, 0.0, -1.0)))[0].z
    chest_back = bvh.ray_cast(Vector((0.0, heart_y, -1.0)), Vector((0.0, 0.0, 1.0)))[0].z
    rnd = lambda a: [round(float(x), 4) for x in a]  # noqa: E731
    extras = {
        'source': 'tools/blender/body.py (E-004)',
        'inputs': 'MakeHuman hm08 base.obj + six <race>-<gender>-young macro targets at 1/6, mpfb2 commit 3dd4b202, CC0 1.0',
        'sha256': sums,
        'args': {k: v for k, v in ARGS.items() if k not in ('out', 'obj', 'cache', 'table')},
        'frame': 'metres, Y up, +Z = the body front (faces the viewer), +X = the body LEFT, soles at y 0, chest mid-depth at the heart level z 0',
        'stats': {'triangles': int(len(Td)), 'vertices': int(len(Vd)), 'baseBodyTriangles': int(2 * S['nbody']), 'netsTriangles': int(S['ntn'])},
        'landmarks': {
            'height': round(float(Vd[:, 1].max()), 4),
            'heartLevelY': round(heart_y, 4),
            'chestFrontZ': round(chest_front, 4),
            'chestBackZ': round(chest_back, 4),
            'neck': rnd(J['joint-neck']), 'shoulderL': rnd(J['joint-l-shoulder']), 'shoulderR': rnd(J['joint-r-shoulder']),
            'spine1': rnd(J['joint-spine-1']), 'pelvis': rnd(J['joint-pelvis']), 'eyes': round(float(J['joint-l-eye'][1]), 4),
            'handL': rnd(J['joint-l-hand']), 'handR': rnd(J['joint-r-hand']),
        },
    }
    name, Vo, No, To, region = 'Body_Shell', Vd, Nd, Td, None
    if ARGS['inner']:
        # T-008 Wave B: lungs, kidneys, rib arcs and the skin in ONE blended
        # mesh `Body_Skin`, index order lungs, kidneys, ribs, skin (render
        # addendum B.3 rulings 1, 3; ART_BIBLE V.9.2, V.9.3)
        sys.path.insert(0, HERE)
        import body_inner
        import body_tree
        helpers = {'surface_nets': surface_nets, 'project': project, 'quads_to_tris': quads_to_tris, 'orient_by_field': orient_by_field,
                   'decimate_nosym': decimate_nosym, 'taubin': taubin, 'vertex_normals': vertex_normals, 'blur': blur}
        heart_glb = os.path.join(HERE, '..', '..', 'src', 'assets', 'models', 'heart-e003.glb')
        inner = body_inner.build_inner(S, heart_glb, chest_front, chest_back, H, helpers, log)
        parts = inner['parts'] + [('skin', Vd, Nd, Td, np.ones(len(Vd)))]
        Vs, Ns, Ts, Rs = [], [], [], []
        ranges = {}
        base = 0
        tri0 = 0
        for reg, V, N, T, w in parts:
            Vs.append(V)
            # the rib rods' end fade (0..1) is carried by the normal's length
            # (0.3..1; the shader normalises), so `_REGION` stays a plain code
            Ns.append(N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9) * (0.3 + 0.7 * np.clip(w, 0, 1))[:, None])
            Ts.append(T + base)
            Rs.append(np.full(len(V), body_inner.REGION[reg], dtype=np.uint8))
            key = {'lung': 'lungs', 'kidney': 'kidneys', 'rib': 'ribs', 'cartilage': 'ribs', 'skin': 'skin'}[reg]
            r0, r1 = ranges.get(key, (tri0 * 3, tri0 * 3))
            ranges[key] = (min(r0, tri0 * 3), (tri0 + len(T)) * 3)
            base += len(V)
            tri0 += len(T)
        Vo, No, To, region = np.concatenate(Vs), np.concatenate(Ns), np.concatenate(Ts), np.concatenate(Rs)
        name = 'Body_Skin'
        extras['drawRanges'] = {k: [int(a), int(b - a)] for k, (a, b) in ranges.items()}
        extras['drawRanges']['all'] = [0, int(len(To) * 3)]
        extras['heart'] = dict(inner['place'])
        extras['heart']['caps'] = {k: {'c': rnd(c), 'axis': rnd(a), 'r': round(float(r), 4)} for k, (c, a, r) in sorted(inner['caps'].items())}
        extras['kidneys'] = [rnd(c) for c in inner['kidneys']]
        extras['stats']['skinTriangles'] = int(len(Td))
        extras['stats']['triangles'] = int(len(To))
        extras['stats']['vertices'] = int(len(Vo))
        extras['stats']['parts'] = {k: int(v[1] // 3) for k, v in extras['drawRanges'].items()}
        extras['source'] = 'tools/blender/body.py (E-004, T-008 Wave B: lungs, kidneys, ribs 1-10)'
        log('Body_Skin: %d triangles, %d vertices, ranges %s' % (len(To), len(Vo), extras['drawRanges']))
        if len(To) > 10000:
            raise SystemExit('body.py: Body_Skin has %d triangles (render limit 10,000)' % len(To))
        if ARGS['table']:
            table = ARGS['table'] if os.path.isabs(ARGS['table']) else os.path.join(HERE, '..', '..', ARGS['table'])
            meta = body_tree.build_table(S, inner, (chest_front, chest_back), log, table)
            extras['vesselTable'] = {k: meta[k] for k in ('segments', 'points', 'bytes', 'twigPairs', 'centrelineM')}
    if ARGS['out']:
        n = write_glb(ARGS['out'], name, Vo, No, To, extras, region)
        log('wrote %s (%d bytes)' % (ARGS['out'], n))
    log('extent x %.3f..%.3f y %.3f..%.3f z %.3f..%.3f' % (Vd[:, 0].min(), Vd[:, 0].max(), Vd[:, 1].min(), Vd[:, 1].max(), Vd[:, 2].min(), Vd[:, 2].max()))


main()
