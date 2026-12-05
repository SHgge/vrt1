"""Blender heart for experiments E-001 .. E-003 (T-007, D-028, D-029, D-032;
owner: cell-lookdev-artist). Since E-002 it is mainly the module that
tools/blender/heart_bake.py imports (the field, the low-poly, the coronary
tree); the E-001 file heart-u01.glb was removed (D-032).

Run ONLY headless, from the repository root:

    /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
        -P tools/blender/heart.py -- --out <scratch>/heart-lowpoly.glb \
        [--voxel 0.0025] [--budget 19400] [--seed 7] [--rays 40] [--sil 1] [--pose stand]

E-003 switches: --sil 1 (bio E-002 H5 / H6: flat diaphragmatic face, acute
margin ridge, blunter apex, triangular right and hooked left auricle, one
continuous right-ventricle fat layer; 0 = E-002), --pose stand | upright
(the owner's upright presentation: vessels continued and fading out).

Nothing is downloaded and nothing is read from disk but this script: every
shape is built here from analytic primitives, procedural noise and Blender's
own mesh tools. Output: one GLB (glTF 2.0 binary, KHR_mesh_quantization, no
Draco / meshopt) with two meshes in the HEART FRAME of src/bio/heart-model.js
(metres at 3x; apex at the origin, the left ventricle's long axis +Y with the
base at y = 0.25, +X = the patient's left, +Z = front):

  Heart_Geometry        the whole heart: muscle, atria and auricles, great
                        vessels with flat capped ends (wall ring + matte cap),
                        groove fat, the coronary tree as separate raised tubes
  Heart_Slice_Geometry  the mid-ventricle cut face (K.3.7) for the cross-cut form

Vertex attributes (the layout of heart-model.js, so the same `Bio_HeartModel`
program draws it):
  POSITION  SHORT normalized (node translation + uniform scale dequantize it)
  NORMAL    SHORT normalized
  COLOR_0   UNSIGNED_BYTE normalized vec4 = territory weights: R LAD beyond
            the plaque (AHA 7, 8, 13, 14, 17; F-184), G circumflex, B right
            coronary, A atria
  _ABAND    UNSIGNED_BYTE vec4, NOT normalized: x band code (0 muscle,
            1 atrium, 3 coronary, 4 vessel, 5 cap, 6 cut), y occlusion x 255,
            z fat share x 255, w scar surface weight x 255 (the loader
            src/bio/heart-glb.js decodes it to the float `aBand`)
Scene extras: the locator point and normal on the LAD at the plaque, the part
triangle counts, the seed and the generator.

Method (deterministic, fixed seeds):
 1. A signed distance field (numpy) of smooth-unioned primitives: the
    ventricles from the SAME radius function as heart-model.js (so the cut
    face, the territory and the locator agree), atria and crenated auricles as
    deformed ellipsoids, great vessels as swept round cones with flat cut ends
    and an aortic root with three sinus bulges, groove fat as lobulated tubes
    and collars that fill the grooves with SOFT edges.
 2. Surface nets on a voxel grid, Newton projection of the vertices onto the
    exact field.
 3. Blender's Decimate (collapse) to the triangle budget.
 4. Band regions cut along smooth level sets of the field (no stair steps),
    vertices split at band borders; normals from the field gradient.
 5. The coronary tree (right-dominant) swept along surface paths with a little
    tortuosity, tapering, half sunk in the groove fat.
 6. Ambient occlusion baked per vertex with Blender's BVH ray casts.
 7. GLB written by this script (no exporter add-on).
"""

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


def log(*a):
    print('[heart.py %5.1fs]' % (time.time() - T0), *a, flush=True)


# --------------------------------------------------------------------------
# arguments
# --------------------------------------------------------------------------

# --out: since E-003 (D-032) no low-poly GLB of this script is shipped (the
# E-001 file heart-u01.glb was removed); the format stays for dev checks
ARGS = {'out': '', 'voxel': 0.0025, 'budget': 19400, 'seed': 7, 'rays': 40, 'preview': '', 'vgf': 0.15, 'sil': 1, 'pose': 'stand', 'vend': 'cap', 'apex': 0.54, 'lmfix': 1}
# arguments are read only when this file is the script Blender runs; the E-002
# bake script (heart_bake.py) imports it as a module with the defaults
_argv = sys.argv[sys.argv.index('--') + 1:] if ('--' in sys.argv and __name__ == '__main__') else []
for _i in range(0, len(_argv) - 1, 2):
    _k = _argv[_i].lstrip('-')
    if _k not in ARGS:
        raise SystemExit('heart.py: unknown argument --%s' % _k)
    ARGS[_k] = type(ARGS[_k])(_argv[_i + 1])
VOXEL = ARGS['voxel']
SEED = ARGS['seed']

# --------------------------------------------------------------------------
# heart frame constants: a port of src/bio/heart-model.js (HEART)
# --------------------------------------------------------------------------

L = 0.25  # ventricle length (HEART.ventricleLength)
SEMI_X = 0.112
SEMI_Z = 0.084
BACK_FLATTEN = 0.84
GROOVE_FRONT = 28.0
GROOVE_BACK = -170.0
CUT_S = 0.45
PLAQUE = (30.5, 0.745)
SOFT = 0.07
BIG = 1.0
# apex profile exponent (E-003: 0.62; follow-up D-034: 0.54); end of the
# continued great vessels in the upright pose: 'cap' (clean cut ends, D-034
# follow-up) or 'fade' (the first E-003 bake: dithered fade-out)
APEX = ARGS['apex']
VEND = ARGS['vend']
# bio E-003 E3-13 (--lmfix 1, default): where the E-003 left auricle and the
# pulmonary trunk's funnel lie 4-6 cm over the ventricle (the left main's
# division and the first part of the LAD, circumflex and great cardiac vein),
# Newton projection onto the field jumps BACKWARDS onto the top of the trunk
# and zigzags between surfaces (the dark jagged mark on the trunk). With the
# fix a path point whose projection moves against the ventricle's outward
# normal stays where it is, inside the tissue: the vessel runs hidden under
# the trunk and the auricle and comes out from under them. 0 = the bakes
# before (E-003 follow-up of 2026-12-05).
LMFIX = ARGS['lmfix']


def sstep(a, b, x):
    t = np.clip((np.asarray(x, dtype=np.float64) - a) / (b - a), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def gauss(d, w):
    return np.exp(-(d / w) * (d / w))


def wrapdeg(d):
    return np.mod(np.asarray(d) + 180.0, 360.0) - 180.0


def profile(s):
    s = np.asarray(s, dtype=np.float64)
    sc = 0.6
    q = s / sc
    # E-003 (bio H5 c): a blunter apex formed by the left ventricle
    # E-003 follow-up (D-034, open item 4): exponent 0.54 (was 0.62), a
    # rounder left-ventricular tip; `--apex 0.62` gives the first E-003 bake
    p1 = np.power(np.maximum(0.0, 1.0 - np.power(np.clip(1.0 - q, 0.0, None), 1.8)), APEX if SIL else 0.82)
    v = (s - sc) / (1.0 - sc)
    p2 = 1.0 - 0.16 * v * v
    v3 = np.minimum(1.0, (s - 1.0) / 0.14)
    p3 = 0.84 * np.sqrt(np.maximum(0.0, 1.0 - v3 * v3))
    p = np.where(s < sc, p1, np.where(s <= 1.0, p2, p3))
    return p * (1.0 - 0.06 * gauss(s - 0.985, 0.035))


def front_radius(theta, s):
    """heart-model.js ventRadius before the grooves and the profile: the
    ellipse, the right ventricle and the firmer acute margin."""
    theta = np.asarray(theta, dtype=np.float64)
    s = np.asarray(s, dtype=np.float64)
    t = np.radians(theta)
    back = np.where(np.cos(t) < 0, BACK_FLATTEN, 1.0)
    az = SEMI_Z * back
    r = 1.0 / np.sqrt((np.sin(t) / SEMI_X) ** 2 + (np.cos(t) / az) ** 2)
    rv = sstep(-130, -95, theta) * (1 - sstep(-5, 25, theta))
    r = r * (1 + 0.12 * rv * sstep(0.12, 0.5, s))
    r = r * (1 + 0.025 * gauss(wrapdeg(theta + 98), 14) * sstep(0.2, 0.6, s))
    if SIL:
        # E-003 (bio H5 b): the acute margin is a ridge where the right
        # ventricle's free wall folds onto the diaphragmatic wall, so the front
        # meets the flat face at 60-90 degrees, not on a round side
        r = r * (1 + 0.15 * gauss(wrapdeg(theta - ACUTE), 11) * sstep(0.1, 0.45, s))
    return r


# E-003 silhouette (R12 item 6 / Q2.8; bio E-002 H5; switch --sil 1, 0 = the
# E-002 egg): the diaphragmatic surface is a FLAT face from the acute margin
# (theta ACUTE, on the ridge above: the right ventricle's front meets it at
# 60-90 degrees, rounded over a few mm) round the back to DIA_B, past the
# posterior groove, where it rounds into the left ventricle (the obtuse
# margin stays round). Its outward normal points back and to the right (down
# and back on the stand: the heart rests on it in the body). The face both
# CUTS (behind the ridge) and FILLS (behind the left ventricle), so the
# front-back thickness stays inside F-177. It fades out towards the blunt
# apex. Only this file's field changes: theta / s, the territory, the slice
# level, the grooves and the plaque point are the functions of heart-model.js
# (the cut outline is traced from this field by build_slice).
SIL = 1
ACUTE = -100.0
DIA_B = 174.0


def flat_cut(theta, s, r):
    ra = front_radius(np.full(np.shape(s), ACUTE), s)
    rb = front_radius(np.full(np.shape(s), DIA_B), s) * 1.12
    ta, tb = math.radians(ACUTE), math.radians(DIA_B)
    ax, az_ = ra * math.sin(ta), ra * math.cos(ta)
    bx, bz = rb * math.sin(tb), rb * math.cos(tb)
    # outward normal of the chord A-B (in the x-z plane of the heart frame)
    nx, nz = -(bz - az_), (bx - ax)
    ln = np.maximum(np.hypot(nx, nz), 1e-9)
    nx, nz = nx / ln, nz / ln
    sg = np.sign(nx * (ax + bx) + nz * (az_ + bz))
    nx, nz = nx * sg, nz * sg
    h = nx * ax + nz * az_
    t = np.radians(theta)
    c = nx * np.sin(t) + nz * np.cos(t)
    rl = np.where(c > 0.05, h / np.maximum(c, 0.05), 9.0)
    phi = wrapdeg(theta - ACUTE)  # 0 at the margin, negative round the back
    # cut: the smaller of front and face, a corner of about 4 mm (1.3 mm true)
    cut = smin(r, rl, 0.004)
    # fill behind the left ventricle up to DIA_B, then a broad round into it
    phiB = wrapdeg(DIA_B - ACUTE)
    wf = sstep(2.0, -6.0, phi) * sstep(phiB - 30.0, phiB + 4.0, phi)
    cut = cut + wf * np.clip(rl - cut, 0.0, 0.016)
    w = sstep(0.06, 0.3, s)
    return r + (cut - r) * w


def vent_radius(theta, s):
    """heart-model.js ventRadius (theta degrees from the front, + = patient's
    left); with SIL the flat diaphragmatic face of E-003."""
    theta = np.asarray(theta, dtype=np.float64)
    s = np.asarray(s, dtype=np.float64)
    r = front_radius(theta, s)
    if SIL:
        r = flat_cut(theta, s, r)
    groove = 0.011 * gauss(wrapdeg(theta - GROOVE_FRONT), 9) + 0.008 * gauss(wrapdeg(theta - GROOVE_BACK), 10)
    r = r - groove * sstep(0.03, 0.22, s) * np.where(s > 1, 1 - sstep(1, 1.08, s), 1.0)
    return np.maximum(0.0, r * profile(s))


def vshift(s):
    return 0.018 * (1 - sstep(0, 0.6, s))


def vent_point(theta, s, lift=0.0):
    r = vent_radius(theta, s) + lift
    t = math.radians(theta)
    return np.array([r * math.sin(t) + vshift(s), s * L, r * math.cos(t)], dtype=np.float64)


def theta_s(P):
    """Inverse of vent_point's parametrisation (theta degrees, s) for points (N,3)."""
    s = P[..., 1] / L
    dx = P[..., 0] - vshift(np.clip(s, 0, 1.14))
    th = np.degrees(np.arctan2(dx, P[..., 2]))
    return th, s


def territory(theta, s):
    """heart-model.js territory(): R LAD beyond the plaque, G circumflex, B right coronary."""
    theta = np.asarray(theta, dtype=np.float64)
    s = np.asarray(s, dtype=np.float64)
    d = wrapdeg(theta - GROOVE_FRONT)
    k = SOFT
    below = 1 - sstep(0.6 - k, 0.6 + k * 0.4, s)
    # bio E-001 F2: lateral edge 30 deg from the groove at mid level, 50 deg
    # towards the apex (never the bed of the first diagonal or the left
    # border); the RV side of the groove fades in over 6 deg
    e0 = 30.0 + 20.0 * (1 - sstep(0.25, 0.45, s))
    ant = sstep(-6, 0, d) * (1 - sstep(e0, e0 + 14.0, d))
    apex = 1 - sstep(0.07, 0.15, s)
    top = 1 - sstep(0.98, 1.05, s)
    R = np.minimum(1, np.maximum(ant * below, apex)) * top
    g = sstep(70, 88, d) * (1 - sstep(140, 160, d))
    b = np.where(d < 0, 1 - sstep(-14, -4, d), sstep(140, 160, d))
    G = np.maximum(0, np.minimum(1 - R, g * (1 - apex) * top))
    B = np.maximum(0, np.minimum(1 - R - G, b * (1 - apex * 0.9) * top))
    return R, G, B


# --------------------------------------------------------------------------
# procedural noise (deterministic sine sums; cheap and smooth)
# --------------------------------------------------------------------------


class SineNoise:
    def __init__(self, seed, n, wavelength):
        rng = np.random.default_rng(seed)
        d = rng.normal(size=(n, 3))
        d /= np.linalg.norm(d, axis=1, keepdims=True)
        f = (2 * math.pi / wavelength) * (0.7 + 0.6 * rng.random(n))
        self.k = d * f[:, None]
        self.ph = rng.random(n) * 2 * math.pi
        self.amp = 1.0 / math.sqrt(n / 2.0)

    def __call__(self, x, y, z):
        out = np.zeros(np.shape(x), dtype=np.float64)
        for i in range(len(self.ph)):
            out += np.sin(self.k[i, 0] * x + self.k[i, 1] * y + self.k[i, 2] * z + self.ph[i])
        return out * self.amp


N_MUSCLE = SineNoise(SEED + 1, 7, 0.07)
N_ATRIUM = SineNoise(SEED + 2, 7, 0.05)
N_FAT = SineNoise(SEED + 3, 10, 0.022)
N_FAT2 = SineNoise(SEED + 4, 6, 0.05)
N_CREN = SineNoise(SEED + 5, 8, 0.016)
N_TORT = np.random.default_rng(SEED + 6)
N_WIN = SineNoise(SEED + 8, 5, 0.075)

# --------------------------------------------------------------------------
# SDF primitives (work on arrays x, y, z of any shape)
# --------------------------------------------------------------------------


def smin(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0.0) / k
    return np.minimum(a, b) - h * h * k * 0.25


def smax(a, b, k):
    return -smin(-a, -b, k)


def euler_xyz(rx, ry, rz):
    cx, sx, cy, sy, cz, sz = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Rx @ Ry @ Rz


class Prim:
    """A primitive: eval(x, y, z) -> distance, bbox (lo, hi) for the grid."""

    def __init__(self, name, fn, lo, hi):
        self.name = name
        self.fn = fn
        self.lo = np.asarray(lo, dtype=np.float64)
        self.hi = np.asarray(hi, dtype=np.float64)


def sd_vent(x, y, z):
    """Ventricles: the radius function of heart-model.js (the same outline at
    the cut, the same grooves), as a first-order distance with a clamped slope
    term; above the base (s > 1) the base outline continues up to a smooth cap
    under the atria (the procedural dome would give an infinite slope)."""
    s = y / L
    sc = np.clip(s, 0, 1.0)
    dx = x - vshift(sc)
    rho = np.hypot(dx, z)
    th = np.degrees(np.arctan2(dx, z))
    R = vent_radius(th, sc)
    e = 0.008
    dR = (vent_radius(th, np.clip(sc + e, 0, 1.0)) - vent_radius(th, np.clip(sc - e, 0, 1.0))) / (2 * e * L)
    d = (rho - R) / np.sqrt(1 + np.minimum(dR * dR, 4.0))
    d = np.where(s < 0, np.maximum(d, np.sqrt((x - 0.018) ** 2 + y * y + z * z) * 0.5), d)
    d = smax(d, y - 1.075 * L, 0.025)
    # soft, low-frequency undulation of the living muscle (no striation)
    return d - 0.0008 * N_MUSCLE(x, y, z)


def make_ellipsoid(name, c, r, rot=(0, 0, 0), noise=None, margin=0.01):
    c = np.asarray(c, dtype=np.float64)
    r = np.asarray(r, dtype=np.float64)
    M = euler_xyz(*rot)

    def fn(x, y, z):
        px, py, pz = x - c[0], y - c[1], z - c[2]
        # local = M^T p
        qx = M[0, 0] * px + M[1, 0] * py + M[2, 0] * pz
        qy = M[0, 1] * px + M[1, 1] * py + M[2, 1] * pz
        qz = M[0, 2] * px + M[1, 2] * py + M[2, 2] * pz
        k0 = np.sqrt((qx / r[0]) ** 2 + (qy / r[1]) ** 2 + (qz / r[2]) ** 2)
        k1 = np.sqrt((qx / r[0] ** 2) ** 2 + (qy / r[1] ** 2) ** 2 + (qz / r[2] ** 2) ** 2)
        d = k0 * (k0 - 1.0) / np.maximum(k1, 1e-9)
        if noise is not None:
            d = d - noise(x, y, z, qx, qy, qz)
        return d

    m = r.max() + margin
    return Prim(name, fn, c - m, c + m)


def catmull(points, n_per):
    """Uniform Catmull-Rom through the points, n_per samples per span."""
    P = np.asarray(points, dtype=np.float64)
    ext = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    out = []
    for i in range(1, len(ext) - 2):
        p0, p1, p2, p3 = ext[i - 1], ext[i], ext[i + 1], ext[i + 2]
        for j in range(n_per):
            t = j / n_per
            t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(P[-1])
    return np.array(out)


def resample(C, n):
    seg = np.linalg.norm(np.diff(C, axis=0), axis=1)
    acc = np.concatenate([[0], np.cumsum(seg)])
    u = np.linspace(0, acc[-1], n)
    return np.stack([np.interp(u, acc, C[:, k]) for k in range(3)], axis=1), acc[-1]


def make_tube(name, ctrl, r0, r1, n=24, cut_end=True, rim=0.003, radius_fn=None, fade=None):
    """Swept round cones along a Catmull-Rom curve, optional flat cut end."""
    C, length = resample(catmull(ctrl, 8), n + 1)
    t = np.linspace(0, 1, n + 1)
    R = r0 + (r1 - r0) * t if radius_fn is None else radius_fn(t)
    tan_end = C[-1] - C[-2]
    tan_end /= np.linalg.norm(tan_end)
    e = C[-1]

    def fn(x, y, z):
        d = np.full(np.shape(x), BIG)
        for i in range(n):
            a, b = C[i], C[i + 1]
            ba = b - a
            l2 = float(ba @ ba)
            px, py, pz = x - a[0], y - a[1], z - a[2]
            h = np.clip((px * ba[0] + py * ba[1] + pz * ba[2]) / l2, 0, 1)
            qx, qy, qz = px - h * ba[0], py - h * ba[1], pz - h * ba[2]
            di = np.sqrt(qx * qx + qy * qy + qz * qz) - (R[i] + h * (R[i + 1] - R[i]))
            d = np.minimum(d, di)
        if cut_end:
            plane = (x - e[0]) * tan_end[0] + (y - e[1]) * tan_end[1] + (z - e[2]) * tan_end[2]
            d = smax(d, plane, rim)
        return d

    m = R.max() + 0.01
    p = Prim(name, fn, C.min(axis=0) - m, C.max(axis=0) + m)
    p.curve = C
    p.radii = R
    p.end = e
    p.tangent = tan_end
    p.cut_end = cut_end
    p.fade = fade
    return p


# --------------------------------------------------------------------------
# the anatomy (heart frame; layout of heart-model.js, re-shaped)
# --------------------------------------------------------------------------

V3 = lambda x, y, z: np.array([x, y, z], dtype=np.float64)  # noqa: E731

VENT = Prim('vent', sd_vent, (-0.15, -0.02, -0.13), (0.17, 1.16 * L, 0.13))


def atrium_noise(x, y, z, qx, qy, qz):
    return 0.0012 * N_ATRIUM(x, y, z)


def auricle_noise(amp, freq_axis):
    def f(x, y, z, qx, qy, qz):
        # crenated, pectinate-ridged border (the outside of an auricle)
        u = (qx, qy, qz)[freq_axis]
        ridge = np.sin(u * 2 * math.pi / 0.026 + 0.9 * N_CREN(x, y, z))
        return amp * (0.6 * ridge + 0.4 * N_CREN(x * 0.8, y * 0.8, z * 0.8))

    return f


RA = make_ellipsoid('RA', (-0.082, L + 0.03, -0.01), (0.062, 0.066, 0.068), (0.0, 0.0, 0.12), atrium_noise)
# E-003 (bio E-002 H5 d, F-177): 1 cm further forward, so the whole heart with
# fat is at most 7.2 cm (true) front to back
LA = make_ellipsoid('LA', (0.014, L + 0.03, -0.06), (0.07, 0.044, 0.045), (0, 0, 0), atrium_noise)


def make_ellipsoid_m(name, c, r, M, noise=None, margin=0.01):
    """make_ellipsoid with the local axes given as the columns of M."""
    p = make_ellipsoid(name, c, r, (0, 0, 0), noise, margin)
    c = np.asarray(c, dtype=np.float64)
    r = np.asarray(r, dtype=np.float64)

    def fn(x, y, z):
        px, py, pz = x - c[0], y - c[1], z - c[2]
        qx = M[0, 0] * px + M[1, 0] * py + M[2, 0] * pz
        qy = M[0, 1] * px + M[1, 1] * py + M[2, 1] * pz
        qz = M[0, 2] * px + M[1, 2] * py + M[2, 2] * pz
        k0 = np.sqrt((qx / r[0]) ** 2 + (qy / r[1]) ** 2 + (qz / r[2]) ** 2)
        k1 = np.sqrt((qx / r[0] ** 2) ** 2 + (qy / r[1] ** 2) ** 2 + (qz / r[2] ** 2) ** 2)
        d = k0 * (k0 - 1.0) / np.maximum(k1, 1e-9)
        if noise is not None:
            d = d - noise(x, y, z, qx, qy, qz)
        return d

    p.fn = fn
    return p


def sd_tri2(px, py, A, B, C):
    """Signed distance to a 2D triangle (Quilez), arrays px, py."""
    out_d = None
    out_s = None
    sgn = math.copysign(1.0, (B[0] - A[0]) * (A[1] - C[1]) - (B[1] - A[1]) * (A[0] - C[0]))
    for P0, P1 in ((A, B), (B, C), (C, A)):
        ex, ey = P1[0] - P0[0], P1[1] - P0[1]
        vx, vy = px - P0[0], py - P0[1]
        h = np.clip((vx * ex + vy * ey) / (ex * ex + ey * ey), 0, 1)
        qx, qy = vx - ex * h, vy - ey * h
        dd = qx * qx + qy * qy
        ss = sgn * (vx * ey - vy * ex)
        out_d = dd if out_d is None else np.minimum(out_d, dd)
        out_s = ss if out_s is None else np.minimum(out_s, ss)
    return -np.sqrt(out_d) * np.sign(out_s)


def make_flap(name, Pbb, Pbt, Ptip, half, r_base, r_tip, curl, cren):
    """The right auricle (R12 Q2.8, CL-10: "usually triangular"): a rounded
    triangular pouch through three heart-frame points (base bottom at the
    atrioventricular groove, base top at the superior vena cava, the tip over
    the aortic root), thicker at its base, the tip curled back onto the root,
    a crenated / notched margin."""
    Pbb, Pbt, Ptip = (np.asarray(p, dtype=np.float64) for p in (Pbb, Pbt, Ptip))
    O = (Pbb + Pbt) / 2
    ex = Ptip - O
    hgt = float(np.linalg.norm(ex))
    ex /= hgt
    ey = Pbt - Pbb
    ey -= ex * (ey @ ex)
    ey /= np.linalg.norm(ey)
    ez = np.cross(ex, ey)
    if ez @ np.array([-0.3, 0.2, 1.0]) < 0:
        ez = -ez
    A = ((Pbb - O) @ ex, (Pbb - O) @ ey)
    B = ((Pbt - O) @ ex, (Pbt - O) @ ey)
    C = (hgt, 0.0)

    def fn(x, y, z):
        px, py, pz = x - O[0], y - O[1], z - O[2]
        u = px * ex[0] + py * ex[1] + pz * ex[2]
        v = px * ey[0] + py * ey[1] + pz * ey[2]
        w = px * ez[0] + py * ez[1] + pz * ez[2]
        f = np.clip(u / hgt, 0.0, 1.0)
        w = w + curl * f * f
        rr = r_base + (r_tip - r_base) * f
        d2 = sd_tri2(u, v, A, B, C) - cren * (0.6 * np.sin(np.arctan2(v, u - hgt * 0.35) * 9.0 + 0.8 * N_CREN(x, y, z)) + 0.4 * N_CREN(x * 0.8, y * 0.8, z * 0.8))
        # a pouch, not a plate: thicker inside, thin at the notched margin
        dz = np.abs(w) - half - 0.0075 * np.sqrt(np.clip(-d2 / 0.024, 0, 1))
        d = np.sqrt(np.maximum(d2, 0) ** 2 + np.maximum(dz, 0) ** 2) + np.minimum(np.maximum(d2, dz), 0)
        return d - rr

    pts = np.array([Pbb, Pbt, Ptip])
    m = r_base + half + 0.02
    return Prim(name, fn, pts.min(axis=0) - m, pts.max(axis=0) + m)


def make_lobed_tube(name, ctrl, n, r_w, r_th, r_len, centre, noise=None):
    """The left auricle (CL-10: "generally tubular"; hooked, notched edge): a
    chain of flattened ellipsoid lobes along a Catmull-Rom curve, flattened
    against the heart (the thin axis points away from `centre`); the smooth
    union of neighbours leaves a notch between lobes."""
    C, _ = resample(catmull(ctrl, 8), 64)
    t = np.linspace(0, 1, n)
    idx = np.round(t * 63).astype(int)
    tan = np.gradient(C, axis=0)
    parts = []
    for i, j in enumerate(idx):
        tg = tan[j] / np.linalg.norm(tan[j])
        nn = C[j] - np.asarray(centre)
        nn -= tg * (nn @ tg)
        nn /= np.linalg.norm(nn)
        side = np.cross(tg, nn)
        M = np.stack([tg, side, nn], 1)
        f = t[i]
        r = (r_len(f), r_w(f), r_th(f))
        parts.append(make_ellipsoid_m('%s%d' % (name, i), C[j], r, M, noise, 0.012))
    return parts


TILT = math.radians(42.0)


# E-003 upright presentation (owner, 2026-12-05): the room frame is the stand
# frame turned apex-FORWARD by PITCH about the x axis through a pivot at the
# aortic root (PIVOT, stand display coordinates), so the heart sits as seen
# from the front of the body (apex down, left and forward) while the great
# vessels rise and leave upright in the room. PITCH 0 = the stand (E-002).
POSE = 'stand'
PITCH = 0.0
PIVOT = np.array([-0.163, 0.163, 0.0])


def D0(xd, yd, z):
    """Stand display frame (tilt only) -> heart frame: for parts attached to
    the heart (vessel roots, auricles)."""
    c, s_ = math.cos(TILT), math.sin(TILT)
    return np.array([xd * c + yd * s_, -xd * s_ + yd * c, z], dtype=np.float64)


def D(xd, yd, z):
    """Room frame (room vertical up; the stand frame when PITCH is 0) ->
    heart frame: for the onward paths of the great vessels."""
    r = np.array([xd, yd, z], dtype=np.float64) - PIVOT
    c, s_ = math.cos(PITCH), math.sin(PITCH)
    t = np.array([r[0], r[1] * c - r[2] * s_, r[1] * s_ + r[2] * c]) + PIVOT
    return D0(*t)


def to_display(P):
    """Heart frame -> room frame (inverse of D)."""
    c, s_ = math.cos(TILT), math.sin(TILT)
    P = np.asarray(P, dtype=np.float64)
    T = np.stack([P[..., 0] * c - P[..., 1] * s_, P[..., 0] * s_ + P[..., 1] * c, P[..., 2]], -1) - PIVOT
    cp, sp = math.cos(PITCH), math.sin(PITCH)
    R = np.stack([T[..., 0], T[..., 1] * cp + T[..., 2] * sp, -T[..., 1] * sp + T[..., 2] * cp], -1)
    return R + PIVOT


# right auricle, E-002 (sil 0): a flattened ellipsoid pouch over the aortic root
RAU0 = make_ellipsoid('RAu', (-0.045, L + 0.038, 0.062), (0.056, 0.03, 0.019), (0.25, -0.55, 0.3), auricle_noise(0.0011, 0), 0.015)
# left auricle, E-002 (sil 0): finger-like, at the upper left of the LV beside
# the PT (1-2 cm lower, further left and back than E-001, bio E-001 F1)
LAU0 = make_ellipsoid('LAu', (0.105, L - 0.002, 0.036), (0.048, 0.021, 0.024), (0.15, 0.6, -0.35), auricle_noise(0.0014, 0), 0.015)
# right auricle, E-003 (sil 1; bio E-002 H6 a): a broad triangular pouch,
# smooth-blended lobes from a wide base on the right atrium (the student's left
# of the aortic root) narrowing to a tip that points up and towards the aorta
# and overlaps the root's right edge by 1-2 cm; its lower edge stays above the
# right coronary's origin and first 3 cm. Points in the display frame (D()).
RAU1 = make_lobed_tube('RAu', [D0(-0.274, 0.186, 0.052), D0(-0.25, 0.199, 0.06), D0(-0.225, 0.213, 0.067), D0(-0.201, 0.229, 0.07)], 4,
                       lambda f: 0.042 - 0.027 * f, lambda f: 0.016 - 0.007 * f, lambda f: 0.026 - 0.01 * f, D0(-0.2, 0.15, -0.06), auricle_noise(0.0007, 0))
# left auricle, E-003 (sil 1): from the left atrium forward round the left
# side of the pulmonary trunk root, the tip hooked forward and down over the
# circumflex / left main origin; six lobes with notches between them
LAU1 = make_lobed_tube('LAu', [V3(0.07, L + 0.034, -0.045), V3(0.108, L + 0.024, -0.016), V3(0.128, L + 0.01, 0.018), V3(0.122, L - 0.006, 0.05), V3(0.098, L - 0.016, 0.07)], 6,
                       lambda f: 0.021 - 0.007 * f, lambda f: 0.015 - 0.005 * f, lambda f: 0.019 - 0.005 * f, (0.03, L - 0.02, -0.01), auricle_noise(0.0009, 0))

# Great vessels (bio E-001 F1): the onward paths are authored in the stand's
# DISPLAY frame (xd horizontal, + = the patient's left; yd = room vertical;
# z = front) and turned into the heart frame by the inverse of the stand tilt
# (HEART_LAYOUT.tilt, 42 degrees about z). The roots stay in the heart frame.
# Upright: SVC, IVC, the arch branches; the descending aorta straight down
# behind the left atrium; the pulmonary trunk rising up and back; the
# pulmonary veins about horizontal. Radii: aorta a little wider than the
# pulmonary trunk (F-179).
def arch_at(xd):
    """Point on the top of the arch nearest to room x = xd."""
    C = AORTA.curve
    Cd = to_display(C)
    top = Cd[:, 1] > Cd[:, 1].max() - 0.034
    i = int(np.argmin(np.where(top, np.abs(Cd[:, 0] - xd), 9.0)))
    return C[i]


def vessels(pose):
    """The great vessels for the stand (E-002 layout, capped stubs) or the
    upright presentation (E-003: the same roots, onward paths upright in the
    room). VEND 'cap' (D-034 follow-up, shipped): the onward paths a little
    shorter than the first E-003 bake, each ending in a clean cut end with the
    wall ring and matte cap of an anatomical model (no fade, no dither);
    VEND 'fade' (the first E-003 bake): longer, fading out over the last part
    (`fade` = the tube parameter where the fade starts; faded vessels get no
    cap)."""
    global POSE, PITCH, UP, AORTA, SINUS, BRANCHES, PT, LPA, RPA, SVC, IVC, PVS, CAPPED, FADED
    POSE = pose
    up = pose == 'upright'
    fd = up and VEND == 'fade'
    PITCH = math.radians(22.0) if up else 0.0
    UP = D(0, 1, 0) - D(0, 0, 0)

    def ext(fade_pts, cap_pts):
        if not up:
            return []
        return [D(*q) for q in (fade_pts if fd else cap_pts)]

    def fade(v):
        return v if fd else None
    # bio E-002 H7 (a), F-179: ascending aorta radius 0.047 at 3x (about 31 mm
    # across true), the arch 0.041, the descending part 0.036, so the trunk
    # (0.037) is about 0.8 of the aorta. Cut ends: the descending aorta ends
    # level with the left atrium's lower edge (it no longer runs down across
    # the back of the left ventricle, E-003 open item 2)
    k = (10.0 / 12.0 if fd else 10.0 / 11.0) if up else 1.0
    AORTA = make_tube('aorta', [V3(-0.012, L - 0.02, 0.014), D(-0.172, 0.215, 0.02), D(-0.182, 0.27, 0.014), D(-0.18, 0.318, -0.01), D(-0.158, 0.352, -0.05),
                                D(-0.118, 0.364, -0.095), D(-0.086, 0.348, -0.135), D(-0.076, 0.31, -0.165), D(-0.079, 0.268, -0.174), D(-0.08, 0.24, -0.176)]
                      + ext([(-0.08, 0.17, -0.174), (-0.08, 0.1, -0.17)], [(-0.08, 0.2, -0.175)]),
                      0.041, 0.034, n=(56 if fd else 50) if up else 44, rim=0.004,
                      radius_fn=lambda t: np.where(t < 0.3 * k, 0.047, np.where(t < 0.55 * k, 0.047 - 0.006 * (t - 0.3 * k) / (0.25 * k), 0.041 - 0.005 * np.clip((t - 0.55 * k) / (0.3 * k), 0, 1))),
                      fade=fade(0.86))
    SINUS = [make_ellipsoid('sinus%d' % i, (-0.012 + 0.03 * math.sin(a), L + 0.028, 0.014 + 0.03 * math.cos(a)), (0.024, 0.026, 0.024), (0, 0, 0), None, 0.01)
             for i, a in enumerate([math.radians(20), math.radians(140), math.radians(260)])]
    BRANCHES = []
    # brachiocephalic (largest, the patient's right), left common carotid, left subclavian
    for i, (xd, r, h, lean) in enumerate([(-0.16, 0.0165, 0.056, -0.006), (-0.126, 0.012, 0.054, 0.0), (-0.097, 0.013, 0.05, 0.008)]):
        a = arch_at(xd)
        h2 = h * (2.2 if fd else 1.6) if up else h
        BRANCHES.append(make_tube('branch%d' % i, [a - UP * 0.012, a + UP * (h2 * 0.5) + (D(lean * 0.4, 0, 0.002) - D(0, 0, 0)), a + UP * h2 + (D(lean * (2.0 if up else 1.0), 0, 0.003) - D(0, 0, 0))],
                                  r, r * 0.9, n=10 if up else 6, rim=0.003, fade=fade(0.62)))
    # the trunk divides well below the top of the arch (about 2-3 cm true);
    # bio E-002 H7 (b): it rises up and BACK from its root (no forward bulge);
    # (c) the right pulmonary artery passes fully behind the SVC
    # the trunk is part of the heart: authored in the stand frame (D0) up to its
    # division; only the branches beyond it follow the room frame
    PT = make_tube('PT', [V3(0.032, L - 0.06, 0.066), D0(-0.11, 0.2, 0.072), D0(-0.112, 0.236, 0.064), D0(-0.104, 0.262, 0.044), D0(-0.097, 0.277, 0.018)],
                   0.037, 0.036, n=20, cut_end=False)
    LPA = make_tube('LPA', [D0(-0.097, 0.277, 0.018), D(-0.066, 0.284, -0.015), D(-0.038, 0.279, -0.045)] + ext([(0.0, 0.27, -0.07), (0.04, 0.26, -0.088)], [(0.004, 0.27, -0.072)]),
                    0.027, 0.024 if not up else (0.021 if fd else 0.023), n=(14 if fd else 11) if up else 8, rim=0.003, fade=fade(0.6))
    RPA = make_tube('RPA', [D0(-0.1, 0.276, 0.0), D(-0.15, 0.274, -0.056), D(-0.2, 0.272, -0.094), D(-0.252, 0.27, -0.104), D(-0.312, 0.268, -0.1)] + ext([(-0.37, 0.264, -0.094)], [(-0.34, 0.266, -0.097)]),
                    0.026, 0.023, n=16 if up else 14, rim=0.003, fade=fade(0.78))
    SVC = make_tube('SVC', [D0(-0.262, 0.165, -0.01), D(-0.266, 0.245, -0.014), D(-0.268, 0.325, -0.018)] + ext([(-0.27, 0.42, -0.02)], [(-0.27, 0.37, -0.02)]),
                    0.03, 0.029, n=12 if up else 8, rim=0.003, fade=fade(0.62))
    IVC = make_tube('IVC', [D0(-0.24, 0.14, -0.05), D(-0.24, 0.085, -0.075), D(-0.242, 0.035, -0.085)] + ext([(-0.244, -0.035, -0.09)], [(-0.243, 0.01, -0.087)]),
                    0.029, 0.028, n=10 if up else 6, rim=0.003, fade=fade(0.55))
    PVS = []
    for i, (x0, y0, z0, x1, y1, z1) in enumerate([(-0.135, 0.235, -0.095, -0.09, 0.24, -0.122), (-0.135, 0.192, -0.095, -0.09, 0.19, -0.122),
                                                  (-0.205, 0.235, -0.095, -0.25, 0.24, -0.128), (-0.205, 0.192, -0.095, -0.25, 0.19, -0.128)]):
        x2 = x1 + (x1 - x0) * (1.4 if fd else 0.6)
        PVS.append(make_tube('PV%d' % i, [D0(x0, y0, z0), D((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), D(x1, y1, z1)] + ext([(x2, y1, z1 - 0.01)], [(x2, y1, z1 - 0.005)]),
                             0.0145, 0.0135 if not up else (0.012 if fd else 0.013), n=(8 if fd else 6) if up else 4, rim=0.002, fade=fade(0.5)))
    tubes = [AORTA] + BRANCHES + [LPA, RPA, SVC, IVC] + PVS
    CAPPED = [p for p in tubes if p.fade is None]
    FADED = [p for p in tubes if p.fade is not None]


vessels('stand')


def fat_path(name, pairs, r0, r1, lift0, lift1, n_per=6, closed=False):
    pts = []
    if closed:
        ths = np.linspace(-180, 180, 73)
        pts = [vent_point(th, pairs[0][1], lift0) for th in ths]
        C = np.array(pts)
        R = np.full(len(C), r0)
    else:
        C = catmull([vent_point(th, s, lift0 + (lift1 - lift0) * i / (len(pairs) - 1)) for i, (th, s) in enumerate(pairs)], n_per)
        R = np.linspace(r0, r1, len(C))
    n = len(C) - 1

    def fn(x, y, z):
        d = np.full(np.shape(x), BIG)
        for i in range(n):
            a, b = C[i], C[i + 1]
            ba = b - a
            l2 = float(ba @ ba)
            px, py, pz = x - a[0], y - a[1], z - a[2]
            h = np.clip((px * ba[0] + py * ba[1] + pz * ba[2]) / l2, 0, 1)
            qx, qy, qz = px - h * ba[0], py - h * ba[1], pz - h * ba[2]
            d = np.minimum(d, np.sqrt(qx * qx + qy * qy + qz * qz) - (R[i] + h * (R[i + 1] - R[i])))
        return d

    m = R.max() + 0.012
    return Prim(name, fn, C.min(axis=0) - m, C.max(axis=0) + m)


def fat_sheet_thickness(th, s, x, y, z):
    """E-003 fat over the right ventricle (bio E-002 H1; E-001 F4; R12 Q2.2,
    CL-01): ONE continuous field, thickest along the right atrioventricular
    groove (s >= 0.85) and the acute margin, thinning smoothly towards the
    middle of the right ventricle (theta about -50, s 0.5) and the apex, with
    a thin patch at the apex joining the anterior-groove and acute-margin fat
    (never on the scar region, theta > 20 at s < 0.27). A low-frequency field
    opens 3-4 rounded muscle windows (3-8 cm on the model); lobule domes about
    1.8 cm across scallop the edge. No fingers, strips or islands. Returns the
    thickness (m, at 3x); negative = no fat."""
    d = wrapdeg(th - GROOVE_FRONT)
    # the right ventricle's free wall, from the acute margin to the RV side
    # of the anterior groove (the groove itself has its own tube)
    rv = sstep(-150.0, -136.0, d) * (1 - sstep(-8.0, 2.0, d))
    below = np.clip(1.0 - s, 0.0, None)
    av = np.exp(-(below / 0.24) ** 2) * (1 - sstep(0.99, 1.05, s))
    acute = gauss(wrapdeg(th - ACUTE), 20.0) * sstep(0.12, 0.45, s) * (1 - sstep(1.0, 1.04, s))
    groove = gauss(d, 16.0) * sstep(0.3, 0.6, s) * (1 - sstep(0.99, 1.05, s))
    apex = gauss(s - 0.16, 0.07) * sstep(-112.0, -96.0, th) * (1 - sstep(4.0, 16.0, th))
    a = 1 - (1 - av) * (1 - acute) * (1 - 0.6 * groove) * (1 - 0.55 * apex)
    shp = np.shape(x)
    P = np.stack([np.ravel(x), np.ravel(y), np.ravel(z)], 1)
    # muscle windows: a smooth field about 7 cm in wavelength (no stripes)
    win = N_WIN(x, y, z)
    F1, _F2, _ = worley(P, 0.018, SEED + 30)
    dome = np.sqrt(np.clip(1 - (F1 / 0.85) ** 2, 0, 1)).reshape(shp)
    T0 = rv * 0.0135 * a * (1 - 0.32 * sstep(-0.1, 0.9, win))
    t = T0 * (0.86 + 0.3 * dome) - 0.0028
    # where there is no fat the layer dives well under the muscle (continuous
    # at 0), so the lobule relief can never poke through as a fleck
    return np.where(t > 0, t, 2.5 * t)


def make_fat_sheet(name):
    """The layer as the muscle offset outward by its thickness; compose()
    joins it with a HARD minimum (a smooth union with a surface this close
    would swell every thin part)."""
    def fn(x, y, z):
        th, s = theta_s(np.stack([x, y, z], -1))
        return sd_vent(x, y, z) - fat_sheet_thickness(th, s, x, y, z)

    p = Prim(name, fn, (-0.17, 0.02, -0.06), (0.07, 1.04 * L, 0.135))
    p.sheet = True
    return p


def fat_prims(sil):
    """Groove fat, root collars and (E-003) the right-ventricle fat layer.
    sil 0 keeps the E-002 tubes over the right ventricle and the apex."""
    common = [
        # the atrioventricular groove all round (RCA and circumflex lie in it)
        fat_path('fatAV', [(0, 0.99)], 0.026, 0.026, -0.0065, -0.0065, closed=True),
        # anterior interventricular groove: the thickest fat (R12 Q2.2: 9 mm true,
        # 27 mm at 3x, measured from the groove floor); the LAD lies IN it, partly covered
        fat_path('fatAIV', [(46, 0.985), (34, 0.85), (29.5, 0.66), (28, 0.45), (27, 0.25), (29, 0.1)], 0.026, 0.009, -0.008, -0.0035),
        fat_path('fatPIV', [(-172, 0.985), (-171, 0.75), (-170, 0.5), (-168, 0.25), (-166, 0.12)], 0.025, 0.008, -0.007, -0.0035),
        # along the first diagonal and the obtuse marginal, a thin strip
        fat_path('fatD1', [(33, 0.82), (45, 0.75), (57, 0.67)], 0.014, 0.008, -0.0085, -0.0065),
        fat_path('fatOM1', [(97, 0.99), (101, 0.84), (105, 0.7)], 0.014, 0.008, -0.0085, -0.0065),
        # collars round the great-vessel roots and along the left main
        make_ellipsoid('fatRootPT', (0.012, L + 0.0, 0.072), (0.036, 0.024, 0.022), (0.0, 0.0, 0.3), None, 0.012),
        make_ellipsoid('fatRootL', (0.058, L + 0.004, 0.05), (0.034, 0.02, 0.026), (0.0, 0.5, 0.0), None, 0.012),
        make_ellipsoid('fatRootR', (-0.034, L + 0.012, 0.056), (0.032, 0.022, 0.022), (0.0, -0.4, 0.0), None, 0.012),
        make_ellipsoid('fatRootAo', (-0.01, L + 0.045, 0.03), (0.034, 0.016, 0.024), (0.0, 0.0, 0.0), None, 0.012),
    ]
    if sil:
        return common + [make_fat_sheet('fatRVsheet')]
    return common + [
        fat_path('fatAcute', [(-96, 0.97), (-99, 0.75), (-102, 0.52), (-104, 0.36), (-100, 0.22)], 0.022, 0.01, -0.008, -0.005),
        # bio E-001 F4 (c) / R12 Q2.2 / D-030 (1): fat over the RV free wall as
        # broad lobules, each joined to the groove or margin fat (no free islands)
        fat_path('fatRV1', [(-36, 0.985), (-38, 0.86), (-43, 0.74)], 0.022, 0.015, -0.013, -0.011),
        fat_path('fatRV2', [(-62, 0.985), (-64, 0.84), (-68, 0.7)], 0.023, 0.016, -0.0135, -0.0115),
        fat_path('fatRV3', [(-12, 0.985), (-10, 0.9), (-6, 0.82)], 0.019, 0.013, -0.012, -0.0105),
        fat_path('fatRV4', [(-99, 0.85), (-86, 0.68), (-78, 0.54)], 0.021, 0.014, -0.0125, -0.011),
        fat_path('fatRV5', [(-66, 0.72), (-58, 0.6), (-52, 0.5)], 0.017, 0.012, -0.0115, -0.0105),
        fat_path('fatRV6', [(-100, 0.55), (-84, 0.44), (-68, 0.38)], 0.016, 0.012, -0.011, -0.0102),
        # patchy fat at the apex on the RV side (never on the scar patch, F4 (e))
        fat_path('fatApex', [(-100, 0.22), (-72, 0.15), (-46, 0.17), (-24, 0.24)], 0.017, 0.013, -0.011, -0.0105),
    ]


def _hash(ix, iy, iz, seed):
    h = (ix.astype(np.uint64) * np.uint64(0x9E3779B1)) ^ (iy.astype(np.uint64) * np.uint64(0x85EBCA77)) ^ (iz.astype(np.uint64) * np.uint64(0xC2B2AE3D))
    h = h ^ np.uint64(seed * 0x27D4EB2F + 0x165667B1)
    h ^= h >> np.uint64(15)
    h *= np.uint64(0x2C1B3C6D)
    h ^= h >> np.uint64(12)
    h *= np.uint64(0x297A2D39)
    h ^= h >> np.uint64(15)
    return h


def worley(P, cell, seed):
    """Cellular noise: F1, F2 (cell units) and a random value of the nearest cell."""
    q = P / cell
    g = np.floor(q).astype(np.int64)
    f = (q - g).astype(np.float32)
    F1 = np.full(len(P), 9.0, dtype=np.float32)
    F2 = np.full(len(P), 9.0, dtype=np.float32)
    ID = np.zeros(len(P), dtype=np.float32)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for dz in (-1, 0, 1):
                h = _hash(g[:, 0] + dx, g[:, 1] + dy, g[:, 2] + dz, seed)
                r = [(((h >> np.uint64(16 * k)) & np.uint64(0xFFFF)).astype(np.float32)) / 65536.0 for k in range(4)]
                vx = dx + 0.1 + 0.8 * r[0] - f[:, 0]
                vy = dy + 0.1 + 0.8 * r[1] - f[:, 1]
                vz = dz + 0.1 + 0.8 * r[2] - f[:, 2]
                d = np.sqrt(vx * vx + vy * vy + vz * vz)
                nearer = d < F1
                F2 = np.where(nearer, F1, np.minimum(F2, d))
                ID = np.where(nearer, r[3], ID)
                F1 = np.where(nearer, d, F1)
    return F1, F2, ID


def fat_lobules(x, y, z):
    """Lobulated fat (R12 Q2.2): packed domes about 2.4 cm across on the 3x
    model, shallow creases between them; finer lobules come from the bake."""
    shp = np.shape(x)
    P = np.stack([np.ravel(x), np.ravel(y), np.ravel(z)], 1)
    F1, F2, _ = worley(P, 0.024, SEED + 20)
    dome = np.sqrt(np.clip(1 - (F1 / 0.8) ** 2, 0, 1))
    v = 0.003 * (0.65 * dome + 0.35 * sstep(0.0, 0.3, F2 - F1) - 0.55)
    return v.reshape(shp) + 0.0008 * N_FAT2(x, y, z)


def anatomy(sil, pose='stand'):
    """Select the E-002 (sil 0) or E-003 (sil 1) silhouette: the ventricles'
    flat diaphragmatic face, the auricles and the right-ventricle fat; and the
    presentation (`pose` 'stand' or 'upright': the great vessels). Sets the
    module globals the field reads (call before build())."""
    global SIL, AURICLES, FAT, PRIMS
    SIL = int(sil)
    vessels(pose)
    if SIL:
        # the right auricle's lobes blend broadly (one pouch); the left one's
        # narrowly (a notch between lobes at the free edge)
        AURICLES = [(p, 0.016 if i == 0 else 0.013) for i, p in enumerate(RAU1)] + [(p, 0.012 if i == 0 else 0.006) for i, p in enumerate(LAU1)]
    else:
        AURICLES = [(RAU0, 0.016), (LAU0, 0.012)]
    FAT = fat_prims(SIL)
    PRIMS = [VENT, RA, LA] + [p for p, _ in AURICLES] + [AORTA, PT, LPA, RPA, SVC, IVC] + SINUS + BRANCHES + PVS + FAT


anatomy(ARGS['sil'], ARGS['pose'])


def compose(get):
    """The heart's field from component distances (get(prim) -> array)."""
    dV = get(VENT)
    dA = smin(get(RA), get(LA), 0.03)
    for p, k in AURICLES:
        dA = smin(dA, get(p), k)
    dM = smin(dV, dA, 0.022)
    dAo = get(AORTA)
    for s in SINUS:
        dAo = smin(dAo, get(s), 0.014)
    for b in BRANCHES:
        dAo = smin(dAo, get(b), 0.008)
    dPT = smin(smin(get(PT), get(LPA), 0.012), get(RPA), 0.012)
    dVn = get(SVC)
    for p in [IVC] + PVS:
        dVn = np.minimum(dVn, get(p))
    dVes = np.minimum(np.minimum(dAo, dPT), dVn)
    # for the band regions only: the trunk starts at its valve, the aorta at
    # its root (below them the funnel and the root fillet are muscle)
    yy = get('y')
    dVesBand = np.minimum(np.minimum(np.maximum(dAo, (L - 0.004) - yy), np.maximum(dPT, (L - 0.008) - yy)), dVn)
    dB = smin(dM, dAo, 0.012)
    dB = smin(dB, dPT, 0.026)
    dB = smin(dB, dVn, 0.016)
    tubes = [f for f in FAT if not getattr(f, 'sheet', False)]
    sheets = [f for f in FAT if getattr(f, 'sheet', False)]
    dF = get(tubes[0])
    for f in tubes[1:]:
        dF = smin(dF, get(f), 0.008)
    lob = get('lobules')
    d = smin(dB, dF - lob, 0.007)
    for f in sheets:
        # its own Worley domes carry the lobules (no second relief)
        dSh = get(f)
        dF = np.minimum(dF, get(f))
        d = np.minimum(d, dSh)
    dFs = dF
    dF = dF - lob
    return {'d': d, 'dV': dV, 'dA': dA, 'dM': dM, 'dVes': dVes, 'dVesBand': dVesBand, 'dB': dB, 'dF': dF, 'dFs': dFs}


def field_points(P):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    cache = {}

    def get(p):
        if p == 'lobules':
            return fat_lobules(x, y, z)
        if p == 'y':
            return y
        if p.name not in cache:
            cache[p.name] = p.fn(x, y, z)
        return cache[p.name]

    return compose(get)


def sdf(P):
    return field_points(P)['d']


def gradient(P, eps=0.0004):
    g = np.zeros_like(P)
    for k in range(3):
        dp = np.zeros(3)
        dp[k] = eps
        g[:, k] = (sdf(P + dp) - sdf(P - dp)) / (2 * eps)
    return g


def project(P, iters=4):
    P = P.copy()
    for _ in range(iters):
        d = sdf(P)
        g = gradient(P)
        g2 = np.maximum((g * g).sum(axis=1), 1e-8)
        P -= (d / g2)[:, None] * g
    return P


def normals_at(P):
    g = gradient(P)
    return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)


# --------------------------------------------------------------------------
# 1-2: grid field and surface nets
# --------------------------------------------------------------------------


def grid_field():
    lo = np.min([p.lo for p in PRIMS], axis=0) - 0.01
    hi = np.max([p.hi for p in PRIMS], axis=0) + 0.01
    xs = np.arange(lo[0], hi[0] + VOXEL, VOXEL)
    ys = np.arange(lo[1], hi[1] + VOXEL, VOXEL)
    zs = np.arange(lo[2], hi[2] + VOXEL, VOXEL)
    shape = (len(xs), len(ys), len(zs))
    log('grid', shape, '%.1f M samples' % (np.prod(shape) / 1e6))

    def sub(p):
        i0 = max(0, int(np.searchsorted(xs, p.lo[0]) - 1))
        i1 = min(len(xs), int(np.searchsorted(xs, p.hi[0]) + 1))
        j0 = max(0, int(np.searchsorted(ys, p.lo[1]) - 1))
        j1 = min(len(ys), int(np.searchsorted(ys, p.hi[1]) + 1))
        k0 = max(0, int(np.searchsorted(zs, p.lo[2]) - 1))
        k1 = min(len(zs), int(np.searchsorted(zs, p.hi[2]) + 1))
        return slice(i0, i1), slice(j0, j1), slice(k0, k1)

    cache = {}

    def get(p):
        if p == 'y':
            return ys[None, :, None]
        if p == 'lobules':
            if 'lobules' not in cache:
                out = np.zeros(shape, dtype=np.float32)
                for f in FAT:
                    si, sj, sk = sub(f)
                    X, Y, Z = np.meshgrid(xs[si], ys[sj], zs[sk], indexing='ij')
                    out[si, sj, sk] = fat_lobules(X, Y, Z)
                cache['lobules'] = out
            return cache['lobules']
        if p.name not in cache:
            out = np.full(shape, BIG, dtype=np.float32)
            si, sj, sk = sub(p)
            X, Y, Z = np.meshgrid(xs[si], ys[sj], zs[sk], indexing='ij')
            out[si, sj, sk] = p.fn(X, Y, Z)
            cache[p.name] = out
        return cache[p.name]

    F = compose(get)['d'].astype(np.float32)
    log('field done')
    return F, xs, ys, zs


def surface_nets(F, xs, ys, zs):
    nx, ny, nz = F.shape
    inside = F < 0
    org = np.array([xs[0], ys[0], zs[0]])
    acc = np.zeros((nx - 1, ny - 1, nz - 1, 3))
    cnt = np.zeros((nx - 1, ny - 1, nz - 1))
    quads = []
    for axis in range(3):
        sl0 = [slice(None)] * 3
        sl1 = [slice(None)] * 3
        sl0[axis] = slice(0, -1)
        sl1[axis] = slice(1, None)
        f0 = F[tuple(sl0)]
        f1 = F[tuple(sl1)]
        edge = inside[tuple(sl0)] != inside[tuple(sl1)]
        idx = np.argwhere(edge)
        t = f0[edge] / (f0[edge] - f1[edge])
        pos = idx.astype(np.float64)
        pos[:, axis] += t
        pts = org + pos * VOXEL
        others = [a for a in range(3) if a != axis]
        # every edge touches up to 4 cells
        for da in (0, 1):
            for db in (0, 1):
                c = idx.copy()
                c[:, others[0]] -= da
                c[:, others[1]] -= db
                ok = (c >= 0).all(axis=1) & (c[:, 0] < nx - 1) & (c[:, 1] < ny - 1) & (c[:, 2] < nz - 1)
                cc = c[ok]
                np.add.at(acc, (cc[:, 0], cc[:, 1], cc[:, 2]), pts[ok])
                np.add.at(cnt, (cc[:, 0], cc[:, 1], cc[:, 2]), 1)
        # quads: edges whose four cells all exist
        ok = np.ones(len(idx), dtype=bool)
        for o in others:
            ok &= (idx[:, o] >= 1) & (idx[:, o] <= F.shape[o] - 2)
        e = idx[ok]
        cells = []
        for da, db in ((1, 1), (0, 1), (0, 0), (1, 0)):
            c = e.copy()
            c[:, others[0]] -= da
            c[:, others[1]] -= db
            cells.append(c)
        quads.append(np.stack(cells, axis=1))
    has = cnt > 0
    vid = -np.ones(cnt.shape, dtype=np.int64)
    vid[has] = np.arange(has.sum())
    verts = acc[has] / cnt[has][:, None]
    Q = np.concatenate(quads, axis=0)
    Qi = vid[Q[:, :, 0], Q[:, :, 1], Q[:, :, 2]]
    Qi = Qi[(Qi >= 0).all(axis=1)]
    return verts, Qi


def quads_to_tris(V, Q):
    d02 = np.linalg.norm(V[Q[:, 0]] - V[Q[:, 2]], axis=1)
    d13 = np.linalg.norm(V[Q[:, 1]] - V[Q[:, 3]], axis=1)
    a = d02 <= d13
    T = np.concatenate([
        np.stack([Q[a, 0], Q[a, 1], Q[a, 2]], 1), np.stack([Q[a, 0], Q[a, 2], Q[a, 3]], 1),
        np.stack([Q[~a, 0], Q[~a, 1], Q[~a, 3]], 1), np.stack([Q[~a, 1], Q[~a, 2], Q[~a, 3]], 1)])
    return T


def orient(V, T, N):
    """Wind every triangle so its face normal agrees with the vertex normals."""
    fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    m = N[T[:, 0]] + N[T[:, 1]] + N[T[:, 2]]
    flip = (fn * m).sum(axis=1) < 0
    T = T.copy()
    T[flip] = T[flip][:, [0, 2, 1]]
    return T


# --------------------------------------------------------------------------
# 3: Blender decimation
# --------------------------------------------------------------------------


def blender_decimate(V, T, target, weights=None, factor=0.0):
    """Decimate (collapse). `weights` 1 = collapse freely, 0 = keep detail
    (Blender's vertex-group cost term, strength `factor`)."""
    me = bpy.data.meshes.new('heart_body')
    me.vertices.add(len(V))
    me.vertices.foreach_set('co', V.astype(np.float32).ravel())
    me.loops.add(len(T) * 3)
    me.loops.foreach_set('vertex_index', T.astype(np.int32).ravel())
    me.polygons.add(len(T))
    me.polygons.foreach_set('loop_start', np.arange(0, len(T) * 3, 3, dtype=np.int32))
    me.update()
    me.validate()
    ob = bpy.data.objects.new('heart_body', me)
    bpy.context.scene.collection.objects.link(ob)
    mod = ob.modifiers.new('decimate', 'DECIMATE')
    if weights is not None:
        vg = ob.vertex_groups.new(name='simple')
        for w in np.unique(np.round(weights, 2)):
            idx = np.where(np.round(weights, 2) == w)[0].tolist()
            vg.add(idx, float(w), 'REPLACE')
        mod.vertex_group = 'simple'
        mod.vertex_group_factor = factor
    mod.decimate_type = 'COLLAPSE'
    mod.ratio = min(1.0, target / len(T))
    mod.use_collapse_triangulate = True
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ob.evaluated_get(dg)
    m2 = ev.to_mesh()
    m2.calc_loop_triangles()
    nv = len(m2.vertices)
    Vo = np.zeros(nv * 3, dtype=np.float32)
    m2.vertices.foreach_get('co', Vo)
    nt = len(m2.loop_triangles)
    To = np.zeros(nt * 3, dtype=np.int32)
    m2.loop_triangles.foreach_get('vertices', To)
    ev.to_mesh_clear()
    return Vo.reshape(-1, 3).astype(np.float64), To.reshape(-1, 3).astype(np.int64)


# --------------------------------------------------------------------------
# 4: smooth level-set cuts for the band regions
# --------------------------------------------------------------------------


def cut_level(V, T, f_fn, labels=None, only=None):
    """Split triangles along f = 0 (f evaluated at the vertices, linear on edges).
    Returns V, T, the side (True where f < 0) of each triangle and the carried labels."""
    if labels is None:
        labels = np.zeros(len(T), dtype=bool)
    out_l = []
    f = f_fn(V)
    neg = f < 0
    new_pts = []
    edge_vid = {}
    nV = len(V)

    def mid(a, b):
        key = (a, b) if a < b else (b, a)
        if key not in edge_vid:
            t = f[a] / (f[a] - f[b])
            new_pts.append(V[a] + (V[b] - V[a]) * t)
            edge_vid[key] = nV + len(new_pts) - 1
        return edge_vid[key]

    out_t = []
    out_s = []
    mixed = neg[T].sum(axis=1)
    if only is not None:
        mixed = np.where(only, mixed, np.where(neg[T].sum(axis=1) >= 2, 3, 0))
    log('cut: %d of %d triangles cross the level set; %d vertices negative' % (((mixed == 1) | (mixed == 2)).sum(), len(T), neg.sum()))
    for ti in np.where((mixed == 0) | (mixed == 3))[0]:
        out_t.append(T[ti])
        out_s.append(bool(mixed[ti] == 3))
        out_l.append(labels[ti])
    for ti in np.where((mixed == 1) | (mixed == 2))[0]:
        a, b, c = T[ti]
        sa, sb, sc = neg[a], neg[b], neg[c]
        # rotate so that `a` is the lone vertex
        if sa == sb:
            a, b, c = c, a, b
        elif sa == sc:
            a, b, c = b, c, a
        lone = bool(neg[a])
        ab = mid(a, b)
        ac = mid(a, c)
        out_t.append(np.array([a, ab, ac]))
        out_s.append(lone)
        out_t.append(np.array([ab, b, c]))
        out_s.append(not lone)
        out_t.append(np.array([ab, c, ac]))
        out_s.append(not lone)
        out_l += [labels[ti]] * 3
    V2 = np.vstack([V, np.array(new_pts)]) if new_pts else V
    return V2, np.array(out_t, dtype=np.int64), np.array(out_s, dtype=bool), np.array(out_l, dtype=bool)


# --------------------------------------------------------------------------
# 5: coronary tree
# --------------------------------------------------------------------------


def pair_at(pairs, t):
    f = t * (len(pairs) - 1)
    i = min(len(pairs) - 2, int(math.floor(f)))
    k = f - i
    return (pairs[i][0] + (pairs[i + 1][0] - pairs[i][0]) * k, pairs[i][1] + (pairs[i + 1][1] - pairs[i][1]) * k)


def surface_frame(P):
    n = normals_at(P)
    return n


def fat_share_soft(c, soft=0.0016):
    """Fat share from field components: 1 where the fat is the outer surface,
    0 on bare muscle or vessel, a soft border of about 2-4 mm on the surface."""
    return sstep(soft, -soft, c['dF'] - np.minimum(c['dM'], c['dVes']))


def fat_share(P):
    c = field_points(P)
    return sstep(0.003, -0.003, c['dF'] - np.minimum(c['dM'], c['dVes']))


def coronary_centreline(pairs, n, r0, r1, start=None, tort=0.0018, wl=0.05, sink_end=True, phase=0.0, sink=True):
    ts = np.linspace(0, 1, n + 1)
    TS = [pair_at(pairs, t) for t in ts]
    P0 = np.array([vent_point(th, s, 0.004) for th, s in TS])
    P = project(P0)
    hid = np.zeros(len(P), dtype=bool)
    if LMFIX:
        hid = hidden_points(TS, P0, P)
        P[hid] = P0[hid]
    # gentle tortuosity sideways along the surface
    Nn = normals_at(P)
    tan = np.gradient(P, axis=0)
    tan /= np.maximum(np.linalg.norm(tan, axis=1, keepdims=True), 1e-9)
    side = np.cross(Nn, tan)
    side /= np.maximum(np.linalg.norm(side, axis=1, keepdims=True), 1e-9)
    arc = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    off = tort * (np.sin(2 * math.pi * arc / wl + phase) + 0.5 * np.sin(2 * math.pi * arc / (wl * 0.43) + 1.7 * phase))
    off *= sstep(0.0, 0.03, arc)  # no wiggle at the very origin
    Pw = P + side * off[:, None]
    P = project(Pw)
    P[hid] = Pw[hid]
    Nn = normals_at(P)
    R = r0 + (r1 - r0) * ts
    fw = fat_share(P)
    # R12 / D-030 (2): sunk about half a diameter where the fat lies (the
    # top stays free, bio E-001 F4 (d)); on bare muscle it lies on the surface
    # (veins, sink=False: on the surface, raised, bio E-002 H4 b)
    lift = R * (0.62 - 0.74 * fw) if sink else R * 0.5
    if sink_end:
        lift -= R * 1.6 * sstep(0.9, 1.0, ts)
    C = P + Nn * lift[:, None]
    if start is not None:
        C = np.vstack([np.asarray(start)[None, :], C])
        R = np.concatenate([[R[0]], R])
    return C, R


def hidden_points(TS, P0, P):
    """--lmfix: path points whose projection jumped onto a covering structure
    (the pulmonary trunk's funnel, the left auricle): moved more than 12 mm
    mostly sideways or backwards (cosine to the ventricle's outward normal
    under 0.3), or more than 45 mm at all (the deepest groove fat moves a
    point 35 mm); only at theta 25-95, s >= 0.8 (the left-anterior base;
    elsewhere every path is as before). Visible runs of 1-2 points between hidden ones are hidden
    too, so a vessel goes under once and comes out once."""
    nrm = np.array([vent_point(th, s, 0.014) for th, s in TS]) - np.array([vent_point(th, s, 0.004) for th, s in TS])
    nrm /= np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-12)
    mv = P - P0
    d = np.linalg.norm(mv, axis=1)
    hid = (((mv * nrm).sum(axis=1) < 0.3 * d) & (d > 0.012)) | (d > 0.045)
    # only under the trunk and the left auricle: the left-anterior base
    TH = np.array(TS, dtype=np.float64).reshape(-1, 2)
    hid &= (TH[:, 0] >= 25.0) & (TH[:, 0] <= 95.0) & (TH[:, 1] >= 0.8)
    idx = np.where(hid)[0]
    for a, b in zip(idx[:-1], idx[1:]):
        if 1 < b - a <= 3:
            hid[a:b] = True
    return hid


def nearest_on(C, p):
    i = int(np.argmin(np.linalg.norm(C - p, axis=1)))
    return C[i]


def sweep(C, R, radial):
    """Tube along C with parallel-transport frames. Returns V, N, T, ring centres."""
    n = len(C)
    tan = np.gradient(C, axis=0)
    tan /= np.maximum(np.linalg.norm(tan, axis=1, keepdims=True), 1e-12)
    ref = np.array([0, 1, 0.0]) if abs(tan[0][1]) < 0.9 else np.array([1, 0, 0.0])
    nrm = np.cross(tan[0], ref)
    nrm /= np.linalg.norm(nrm)
    Ns = [nrm]
    for i in range(1, n):
        v = Ns[-1] - tan[i] * (Ns[-1] @ tan[i])
        ln = np.linalg.norm(v)
        Ns.append(v / ln if ln > 1e-9 else Ns[-1])
    Ns = np.array(Ns)
    Bs = np.cross(tan, Ns)
    a = np.linspace(0, 2 * math.pi, radial, endpoint=False)
    ca, sa = np.cos(a), np.sin(a)
    Nv = (Ns[:, None, :] * ca[None, :, None] + Bs[:, None, :] * sa[None, :, None])
    Vv = C[:, None, :] + Nv * R[:, None, None]
    T = []
    for j in range(n - 1):
        for i in range(radial):
            i1 = (i + 1) % radial
            p, q, r, s = j * radial + i, j * radial + i1, (j + 1) * radial + i, (j + 1) * radial + i1
            T += [(p, r, q), (q, r, s)]
    return Vv.reshape(-1, 3), Nv.reshape(-1, 3), np.array(T, dtype=np.int64), np.repeat(C, radial, axis=0)


RADIAL_SCALE = 1.0  # the E-002 bake script may thin the low-poly tubes


def build_coronaries():
    trees = []

    def add(name, C, R, radial):
        radial = max(4, int(round(radial * RADIAL_SCALE)))
        V, N, T, centres = sweep(C, R, radial)
        trees.append((name, V, N, T, centres, C, R))
        return C

    # left main: from the left aortic sinus, behind the pulmonary trunk, to its division
    B0 = np.array([vent_point(52, 0.995, 0.004)])
    B = project(B0)
    if LMFIX and hidden_points([(52, 0.995)], B0, B)[0]:
        # --lmfix: the division lies under the trunk's funnel and the left
        # auricle (hidden), not on the top of the trunk
        B = B0
    B = B[0]
    Bn = normals_at(B[None, :])[0]
    Bc = B + Bn * 0.0062 * 0.3
    lm = np.array([V3(0.008, L + 0.026, 0.024), V3(0.03, L + 0.024, 0.03), V3(0.047, L + 0.016, 0.036), Bc])
    lmC = catmull(lm, 4)
    add('LM', lmC, np.linspace(0.0076, 0.0068, len(lmC)), 8)
    # bio E-001 F5: the LAD wraps the apex by crossing the tip and running a few
    # cm up the posterior groove (GROOVE_BACK -170 = 190), short of the PDA's end
    LAD_PAIRS = [(52, 0.995), (44, 0.95), (33, 0.84), (30.5, 0.745), (28.5, 0.62), (27.5, 0.42), (26.5, 0.22), (29, 0.1), (30, 0.04), (60, 0.012), (150, 0.012), (190, 0.03), (190, 0.07)]
    lad, ladR = coronary_centreline(LAD_PAIRS, 64, 0.0068, 0.0026, start=Bc, phase=0.4)
    add('LAD', lad, ladR, 8)
    for i, (pairs, r0, r1, n) in enumerate([
        ([(32.5, 0.8), (50, 0.72), (67, 0.6), (80, 0.48), (88, 0.38)], 0.0042, 0.0016, 22),
        # E-003 (bio E-002 H3 b): D2 a little higher and D3 nearer the apex,
        # so the fragment spots (2.2 cm, 1.5 cm clear of every vessel) fit
        # between them in the territory beyond the plaque
        ([(28.5, 0.6), (46, 0.52), (63, 0.44), (76, 0.36)], 0.0035, 0.0015, 16),
        ([(27, 0.28), (38, 0.19), (48, 0.11)], 0.0029, 0.0014, 12),
    ]):
        o = nearest_on(lad, project(np.array([vent_point(*pairs[0], 0.004)]))[0])
        C, R = coronary_centreline(pairs, n, r0, r1, start=o, tort=0.0012, wl=0.04, phase=1.1 + i)
        add('D%d' % (i + 1), C, R, 6)
    # septal branches: only short origins that dive into the groove
    for i, s in enumerate([0.7, 0.56, 0.42]):
        o = nearest_on(lad, project(np.array([vent_point(28, s, 0.004)]))[0])
        b = vent_point(25.5, s - 0.045, -0.014)
        C = np.array([o, o + (b - o) * 0.5, b])
        add('S%d' % (i + 1), catmull(C, 2), np.linspace(0.0021, 0.0017, 5), 5)
    LCX_PAIRS = [(52, 0.995), (75, 0.995), (100, 0.99), (125, 0.98), (150, 0.97), (160, 0.94)]
    lcx, lcxR = coronary_centreline(LCX_PAIRS, 40, 0.0062, 0.0028, start=Bc, tort=0.0012, phase=2.2)
    add('LCx', lcx, lcxR, 8)
    for i, (pairs, r0, r1, n) in enumerate([
        ([(97, 0.99), (101, 0.82), (106, 0.62), (110, 0.42), (113, 0.3)], 0.0041, 0.0016, 18),
        ([(128, 0.98), (131, 0.8), (134, 0.6), (136, 0.46)], 0.0033, 0.0015, 14),
    ]):
        o = nearest_on(lcx, project(np.array([vent_point(*pairs[0], 0.004)]))[0])
        C, R = coronary_centreline(pairs, n, r0, r1, start=o, tort=0.0012, wl=0.04, phase=3.0 + i)
        add('OM%d' % (i + 1), C, R, 6)
    # right coronary: from the right aortic sinus, in the right AV groove, round the acute margin to the crux
    rca_start = V3(-0.03, L + 0.024, 0.042)
    RCA_PAIRS = [(-24, 0.995), (-55, 0.995), (-86, 0.995), (-116, 0.995), (-146, 0.99), (-171, 0.985)]
    rca, rcaR = coronary_centreline(RCA_PAIRS, 46, 0.0068, 0.0046, start=rca_start, sink_end=False, phase=0.9)
    add('RCA', rca, rcaR, 8)
    crux = rca[-1]
    for name, pairs, r0, r1, n, radial in [
        ('PDA', [(-171, 0.985), (-171, 0.8), (-170, 0.55), (-168, 0.3), (-166, 0.15)], 0.0042, 0.0018, 24, 6),
        ('PL', [(-171, 0.985), (-184, 0.975), (-196, 0.93), (-201, 0.8), (-204, 0.68)], 0.0034, 0.0015, 16, 6),
    ]:
        C, R = coronary_centreline(pairs, n, r0, r1, start=crux, tort=0.0012, wl=0.045, phase=4.0)
        add(name, C, R, radial)
    for name, pairs, r0, r1, n in [
        ('AM', [(-92, 0.99), (-98, 0.8), (-102, 0.6), (-104, 0.42), (-105, 0.32)], 0.0036, 0.0015, 16),
        ('RVb', [(-52, 0.995), (-47, 0.86), (-42, 0.73), (-38, 0.62)], 0.0026, 0.0012, 10),
        ('conus', [(-26, 0.985), (-8, 0.93), (6, 0.9), (14, 0.87)], 0.0022, 0.0011, 10),
    ]:
        o = nearest_on(rca, project(np.array([vent_point(*pairs[0], 0.004)]))[0])
        C, R = coronary_centreline(pairs, n, r0, r1, start=o, tort=0.001, wl=0.035, phase=5.0)
        add(name, C, R, 6 if name == 'AM' else 5)
    # the locator: the LAD centre at the narrowest point (just after the first diagonal)
    pl = project(np.array([vent_point(*PLAQUE, 0.004)]))[0]
    j = int(np.argmin(np.linalg.norm(lad - pl, axis=1)))
    plaque = lad[j]
    plaqueN = normals_at(pl[None, :])[0]
    return trees, plaque, plaqueN


# --------------------------------------------------------------------------
# caps (flat, matte, with the vessel wall as a ring: never an open lumen)
# --------------------------------------------------------------------------


def vessel_fade(P):
    """Fade (0 .. 1) of points on the faded great vessels: by the tube
    parameter of the nearest centreline sample, from p.fade to the end."""
    out = np.zeros(len(P))
    for p in FADED:
        C = p.curve
        d = np.linalg.norm(P[:, None, :] - C[None, :, :], axis=2)
        j = d.argmin(axis=1)
        near = d[np.arange(len(P)), j] < p.radii[j] * 1.8
        t = j / (len(C) - 1)
        out = np.maximum(out, np.where(near, sstep(p.fade, 0.97, t), 0.0))
    return out


def build_caps():
    out = []
    for p in CAPPED:
        e, t, r = p.end, p.tangent, float(p.radii[-1])
        rc = r - 0.0012
        radial = 28 if r > 0.03 else (18 if r > 0.02 else 12)
        ref = np.array([0, 1, 0.0]) if abs(t[1]) < 0.9 else np.array([1, 0, 0.0])
        u = np.cross(t, ref)
        u /= np.linalg.norm(u)
        v = np.cross(t, u)
        a = np.linspace(0, 2 * math.pi, radial, endpoint=False)
        ring = lambda rr, off: e + t * off + (np.cos(a)[:, None] * u + np.sin(a)[:, None] * v) * rr  # noqa: E731
        wall = 0.17 * rc
        outer = ring(rc, 0.0007)
        inner_w = ring(rc - wall, 0.0007)
        inner_c = ring(rc - wall, 0.0003)
        centre = e + t * 0.0003
        # wall ring (vessel band)
        Vw = np.vstack([outer, inner_w])
        Tw = []
        for i in range(radial):
            i1 = (i + 1) % radial
            Tw += [(i, i1, radial + i), (i1, radial + i1, radial + i)]
        out.append(('cap_wall_' + p.name, Vw, np.tile(t, (len(Vw), 1)), np.array(Tw), 4))
        # matte cap disc, set 0.4 mm back from the wall ring's face
        Vc = np.vstack([centre[None, :], inner_c])
        Tc = [(0, 1 + i, 1 + (i + 1) % radial) for i in range(radial)]
        out.append(('cap_' + p.name, Vc, np.tile(t, (len(Vc), 1)), np.array(Tc), 5))
    return out


# --------------------------------------------------------------------------
# 6: slice (cut face at mid-ventricle; layout of buildSliceGeometry)
# --------------------------------------------------------------------------

SLICE_LV = (0.026, -0.002)


def build_slice():
    s = CUT_S
    y = s * L
    nT = 72
    rows = [0, 0.3, 0.55, 0.75, 0.9, 1.0]
    centre = np.array([0.012, y, -0.006])
    ths = np.radians(-180 + 360.0 * np.arange(nT) / nT)
    axis = np.array([float(vshift(s)), y, 0.0])
    dirv = np.stack([np.sin(ths), np.zeros(nT), np.cos(ths)], 1)
    lo = np.zeros(nT)
    hi = np.full(nT, 0.25)
    for _ in range(40):
        m = (lo + hi) / 2
        inside = sdf(axis + dirv * m[:, None]) < 0
        lo = np.where(inside, m, lo)
        hi = np.where(inside, hi, m)
    outline = axis + dirv * (lo + 0.0008)[:, None]
    V, C, B = [], [], []
    for j, rr in enumerate(rows):
        for i in range(nT):
            th = -180 + 360.0 * i / nT
            p = centre + (outline[i] - centre) * rr
            p[1] = y
            phi = math.degrees(math.atan2(p[2] - SLICE_LV[1], p[0] - SLICE_LV[0]))
            ph2 = phi + 360 if phi < -90 else phi
            r = float(sstep(45, 62, phi) * (1 - sstep(168, 185, ph2)))
            tR, tG, tB = (float(v) for v in territory(th, s))
            R = max(r, tR if rr > 0.95 else 0)
            G = tG if rr > 0.95 else max(0, 1 - R) * float(sstep(-30, 10, -phi))
            Bb = max(0, 1 - R - G) * (1 if (rr > 0.6 and p[0] < 0) else 0)
            V.append(p)
            C.append((R, G, Bb, 0))
            B.append((6, rr, 0, 0))
    T = []
    for j in range(len(rows) - 1):
        for i in range(nT):
            i1 = (i + 1) % nT
            a, b, c, d = j * nT + i, j * nT + i1, (j + 1) * nT + i, (j + 1) * nT + i1
            T += [(a, c, b), (b, c, d)]
    V = np.array(V)
    N = np.tile([0, -1.0, 0], (len(V), 1))
    T = orient(V, np.array(T), N)
    return V, N, T, np.array(C), np.array(B)


# --------------------------------------------------------------------------
# 7: ambient occlusion (Blender BVH)
# --------------------------------------------------------------------------


def bake_ao(V, N, T, rays):
    bvh = BVHTree.FromPolygons([Vector(v) for v in V], [tuple(int(i) for i in t) for t in T], all_triangles=True)
    # fixed cosine-weighted hemisphere set (Fibonacci), rotated per vertex
    k = np.arange(rays) + 0.5
    phi = k * math.pi * (3 - math.sqrt(5))
    cz = np.sqrt(1 - k / rays)
    rr = np.sqrt(k / rays)
    dirs = np.stack([rr * np.cos(phi), rr * np.sin(phi), cz], 1)
    maxd = 0.05
    occ = np.zeros(len(V))
    for i in range(len(V)):
        n = N[i]
        ref = np.array([0, 0, 1.0]) if abs(n[2]) < 0.9 else np.array([1.0, 0, 0])
        u = np.cross(n, ref)
        u /= np.linalg.norm(u)
        w = np.cross(n, u)
        o = Vector(V[i] + n * 0.0006)
        hit = 0.0
        D = dirs[:, 0:1] * u + dirs[:, 1:2] * w + dirs[:, 2:3] * n
        for d in D:
            loc, _nn, _idx, dist = bvh.ray_cast(o, Vector(d), maxd)
            if loc is not None:
                hit += 1.0 - (dist / maxd) ** 1.5
        occ[i] = hit / rays
    return 1.0 - occ


# --------------------------------------------------------------------------
# GLB writer (glTF 2.0 binary, KHR_mesh_quantization)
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

    for name, V, N, C, B, T in meshes:
        lo, hi = V.min(axis=0), V.max(axis=0)
        c = (lo + hi) / 2
        h = float(max(hi - lo) / 2) * 1.0001
        q = np.clip(np.round((V - c) / h * 32767), -32767, 32767).astype(np.int16)
        q4 = np.zeros((len(V), 4), dtype=np.int16)
        q4[:, :3] = q
        pa = accessor(view(q4.tobytes(), 34962, 8), 5122, len(V), 'VEC3', True,
                      [int(v) for v in q.min(axis=0)], [int(v) for v in q.max(axis=0)])
        n4 = np.zeros((len(V), 4), dtype=np.int16)
        Nn = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
        n4[:, :3] = np.clip(np.round(Nn * 32767), -32767, 32767).astype(np.int16)
        na = accessor(view(n4.tobytes(), 34962, 8), 5122, len(V), 'VEC3', True)
        c8 = np.clip(np.round(C * 255), 0, 255).astype(np.uint8)
        ca = accessor(view(c8.tobytes(), 34962), 5121, len(V), 'VEC4', True)
        b8 = np.zeros((len(V), 4), dtype=np.uint8)
        b8[:, 0] = np.round(B[:, 0]).astype(np.uint8)
        b8[:, 1:] = np.clip(np.round(B[:, 1:] * 255), 0, 255).astype(np.uint8)
        ba = accessor(view(b8.tobytes(), 34962), 5121, len(V), 'VEC4')
        it = T.astype(np.uint16 if len(V) < 65535 else np.uint32).ravel()
        ia = accessor(view(it.tobytes(), 34963), 5123 if len(V) < 65535 else 5125, len(it), 'SCALAR')
        gl_meshes.append({'name': name, 'primitives': [{'attributes': {'POSITION': pa, 'NORMAL': na, 'COLOR_0': ca, '_ABAND': ba}, 'indices': ia, 'mode': 4}]})
        nodes.append({'name': name, 'mesh': len(gl_meshes) - 1, 'translation': [round(float(v), 7) for v in c], 'scale': [round(h, 7)] * 3})
    while len(binbuf) % 4:
        binbuf.append(0)
    gltf = {
        'asset': {'version': '2.0', 'generator': 'VR Artery Lab tools/blender/heart.py (Blender %s, headless)' % bpy.app.version_string},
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


PREVIEW_COLOURS = {0: (0.56, 0.23, 0.18), 1: (0.49, 0.2, 0.16), 3: (0.82, 0.29, 0.24), 4: (0.84, 0.72, 0.64), 5: (0.75, 0.72, 0.67)}


def preview(path, V, N, T, B):
    """Dev aid only (--preview <png>): Workbench render coloured by band, fat
    and occlusion: the stand pose (apex down and to the student's right),
    front, left (the patient's left) and back. Not used by the app."""
    col = np.array([PREVIEW_COLOURS.get(int(b), (1, 0, 1)) for b in B[:, 0]])
    fatc = np.array([0.9, 0.81, 0.59])
    col = col * (1 - B[:, 2:3]) + fatc * 0.86 * B[:, 2:3]
    col = col * B[:, 1:2]

    def ry(a):
        c, s_ = math.cos(a), math.sin(a)
        return np.array([[c, 0, s_], [0, 1, 0], [-s_, 0, c]])

    def rz(a):
        c, s_ = math.cos(a), math.sin(a)
        return np.array([[c, -s_, 0], [s_, c, 0], [0, 0, 1]])

    views = [ry(math.radians(-15)) @ rz(math.radians(42)), np.eye(3), ry(math.radians(-90)), ry(math.pi)]
    sc = bpy.context.scene
    centre = (V.max(axis=0) + V.min(axis=0)) / 2
    for k, M in enumerate(views):
        W = (V - centre) @ M.T
        Wn = N @ M.T
        Bv = np.stack([W[:, 0] + 0.5 * k, -W[:, 2], W[:, 1]], 1)
        Bn = np.stack([Wn[:, 0], -Wn[:, 2], Wn[:, 1]], 1)
        me = bpy.data.meshes.new('preview%d' % k)
        me.vertices.add(len(V))
        me.vertices.foreach_set('co', Bv.astype(np.float32).ravel())
        me.loops.add(len(T) * 3)
        me.loops.foreach_set('vertex_index', T.astype(np.int32).ravel())
        me.polygons.add(len(T))
        me.polygons.foreach_set('loop_start', np.arange(0, len(T) * 3, 3, dtype=np.int32))
        me.update()
        me.polygons.foreach_set('use_smooth', np.ones(len(T), dtype=bool))
        me.normals_split_custom_set_from_vertices([tuple(n) for n in Bn])
        attr = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT')
        attr.data.foreach_set('color', np.hstack([col, np.ones((len(V), 1))]).astype(np.float32).ravel())
        ob = bpy.data.objects.new('preview%d' % k, me)
        sc.collection.objects.link(ob)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = 2.0
    cam.location = (0.75, -2.0, 0.0)
    cam.rotation_euler = (math.pi / 2, 0, 0)
    sc.collection.objects.link(cam)
    sc.camera = cam
    sc.render.engine = 'BLENDER_WORKBENCH'
    sc.display.shading.color_type = 'VERTEX'
    sc.display.shading.light = 'STUDIO'
    sc.display.shading.show_specular_highlight = True
    sc.render.resolution_x = 1600
    sc.render.resolution_y = 600
    sc.render.filepath = os.path.abspath(path)
    bpy.ops.render.render(write_still=True)
    log('preview', path)


def main():
    np.seterr(all='ignore')
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob)
    log('args', ARGS)
    m = build(ARGS['budget'], ARGS['rays'])
    V, N, T, C, B = m['V'], m['N'], m['T'], m['C'], m['B']
    if ARGS['preview']:
        preview(ARGS['preview'], V, N, T, B)
    out = ARGS['out']
    if not out:
        log('no --out: nothing written (dev run)')
        return
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    size = write_glb(out, [('Heart_Geometry', V, N, C, B, T), ('Heart_Slice_Geometry',) + m['slice']], m['extras'])
    log('wrote %s: %d bytes; stats %s' % (out, size, json.dumps(m['extras']['stats'])))
    ext = V.max(axis=0) - V.min(axis=0)
    log('extent (m) x %.3f y %.3f z %.3f' % tuple(ext))


def build(budget, rays):
    """The low-poly heart: body (decimated, band cut), coronary tubes, caps,
    per-vertex attributes, the slice. Returns arrays and extras."""
    # coronaries first: their triangle count sets the body's budget
    trees, plaque, plaqueN = build_coronaries()
    caps = build_caps()
    cor_tris = sum(len(t[3]) for t in trees)
    cap_tris = sum(len(c[3]) for c in caps)
    log('coronaries %d tris in %d tubes, caps %d tris' % (cor_tris, len(trees), cap_tris))

    F, xs, ys, zs = grid_field()
    V0, Q = surface_nets(F, xs, ys, zs)
    del F
    log('surface nets: %d verts, %d quads' % (len(V0), len(Q)))
    V0 = project(V0, 3)
    T0_ = quads_to_tris(V0, Q)
    T0_ = orient(V0, T0_, normals_at(V0))
    # band regions along a smooth level set: vessel (band 4) against the rest.
    # The atria stay band 0 (muscle): their "step darker" (K.3.3, Atrium
    # #7E3329 against Myocardium #8E3A2F, about 0.78 in linear light) is
    # carried by the occlusion term, so atrium, ventricle and the fat over the
    # atrioventricular groove blend without a drawn line.
    def f_vessel(P):
        c = field_points(P)
        return np.maximum(c['dVesBand'] - c['dM'], c['dVesBand'] - c['dFs'] + 0.001) + 0.0015

    # the plain vessel tubes need fewer triangles than the muscle, the
    # auricles and the fat: let the decimator spend them elsewhere
    c0 = field_points(V0)
    simple = 0.99 + 0.01 * sstep(0.004, -0.004, c0['dVesBand'] - np.minimum(c0['dM'], c0['dFs']))
    budget_body = budget - cor_tris - cap_tris
    target = int(budget_body / 1.06)
    for attempt in range(4):
        Vb, Tb = blender_decimate(V0, T0_, target, simple, ARGS['vgf'])
        Vb = project(Vb, 2)
        Vb, Tb, ves, _ = cut_level(Vb, Tb, f_vessel)
        log('attempt %d: decimate target %d -> body %d tris after the cut (budget %d)' % (attempt, target, len(Tb), budget_body))
        if len(Tb) <= budget_body:
            break
        target = int(target * budget_body / len(Tb) * 0.995)
    # the new border vertices lie on chords: put them back on the surface
    Vb = project(Vb, 2)
    band_t = np.where(ves, 4, 0)
    log('band cut: %d tris (muscle %d, vessel %d)' % (len(Tb), (band_t == 0).sum(), (band_t == 4).sum()))

    # split vertices at band borders
    key = {}
    newV = []
    newBand = []
    Tn = np.zeros_like(Tb)
    for ti in range(len(Tb)):
        b = int(band_t[ti])
        for k in range(3):
            vi = int(Tb[ti, k])
            kk = (vi, b)
            if kk not in key:
                key[kk] = len(newV)
                newV.append(vi)
                newBand.append(b)
            Tn[ti, k] = key[kk]
    Vb = Vb[np.array(newV)]
    bandv = np.array(newBand)
    Nb = normals_at(Vb)
    Tn = orient(Vb, Tn, Nb)

    # per-vertex body attributes
    c = field_points(Vb)
    th, s = theta_s(Vb)
    tR, tG, tB = territory(th, s)
    A = sstep(0.012, -0.012, c['dA'] - c['dV'])
    A = np.where(bandv == 4, 0.0, A)
    keepT = (1 - A) * (bandv != 4)
    col = np.stack([tR * keepT, tG * keepT, tB * keepT, A], 1)
    # fat share: a narrow, lobule-broken border (a wide soft mix of red and
    # cream reads as a grey smudge); thin fat over the right ventricle as
    # islands, never a coat (bio 3.5 item 7)
    # bio E-001 F4: the fat share follows the fat GEOMETRY only (grooves, root
    # collars, the broad RV lobules), soft over about 3 mm, no jitter, no
    # islands: the lobule relief of the field scallops the border
    fat = fat_share_soft(c)
    d = wrapdeg(th - GROOVE_FRONT)
    wob = 0.04 * np.sin(th * 0.21) * np.sin(s * 31) + 0.03 * np.sin(th * 0.47 + s * 13)
    scar = sstep(0.62, 0.8, tR) * (1 - sstep(0.2 + wob, 0.27 + wob, s)) * sstep(-8, 4, d) * (1 - sstep(55 + wob * 300, 72, d))
    scar = scar * (bandv == 0) * (1 - sstep(0.15, 0.4, fat))
    fat = np.where(bandv == 0, fat * (1 - sstep(0.05, 0.3, scar)), 0.0)
    bandAttr = np.stack([bandv.astype(np.float64), np.ones(len(Vb)), fat, scar], 1)
    # upright presentation: on the great vessels (band 4) the R channel of
    # the colour (territory weights, unused there) carries the dithered
    # fade-out of each continued vessel (0 drawn .. 1 gone)
    col[:, 0] = np.where(bandv == 4, vessel_fade(Vb), col[:, 0])

    # assemble: body + coronaries + caps
    Vs, Ns, Ts, Cs, Bs = [Vb], [Nb], [Tn], [col], [bandAttr]
    off = len(Vb)
    for name, V, N, T, centres, _C, _R in trees:
        th2, s2 = theta_s(centres)
        r2, g2, b2 = territory(th2, s2)
        Vs.append(V)
        Ns.append(N)
        Ts.append(orient(V, T, N) + off)
        Cs.append(np.stack([r2, g2, b2, np.zeros(len(V))], 1))
        Bs.append(np.stack([np.full(len(V), 3.0), np.ones(len(V)), np.zeros(len(V)), np.zeros(len(V))], 1))
        off += len(V)
    for name, V, N, T, band in caps:
        Vs.append(V)
        Ns.append(N)
        Ts.append(orient(V, T, N) + off)
        Cs.append(np.zeros((len(V), 4)))
        Bs.append(np.stack([np.full(len(V), float(band)), np.ones(len(V)), np.zeros(len(V)), np.zeros(len(V))], 1))
        off += len(V)
    V = np.vstack(Vs)
    N = np.vstack(Ns)
    T = np.vstack(Ts)
    C = np.vstack(Cs)
    B = np.vstack(Bs)
    log('assembled: %d verts, %d tris' % (len(V), len(T)))

    ao = bake_ao(V, N, T, rays)
    Cfull_A = C[:, 3]
    # cavity term: 1 open .. about 0.6 deep in a crease (the program multiplies
    # albedo, fill and sheen by it); caps keep a light, even value
    occ = 0.58 + 0.42 * ao
    # atrial muscle a step darker than the ventricles (K.3.3), soft border;
    # the fat over the groove keeps its own lightness
    atr = Cfull_A * (B[:, 0] == 0) * (1 - B[:, 2])
    occ = occ * (1 - 0.15 * atr)
    occ = np.where(B[:, 0] == 5, np.maximum(occ, 0.9), occ)
    B[:, 1] = occ
    log('ao baked (%d rays)' % rays)

    Vsl, Nsl, Tsl, Csl, Bsl = build_slice()
    stats = {
        'triangles': int(len(T)),
        'vertices': int(len(V)),
        'body': int(len(Tn)),
        'coronaries': int(cor_tris),
        'caps': int(cap_tris),
        'slice': int(len(Tsl)),
        'tubes': [t[0] for t in trees],
    }
    extras = {
        'source': 'tools/blender/heart.py',
        'seed': SEED,
        'voxel': VOXEL,
        'frame': 'heart frame of src/bio/heart-model.js (metres, 3x)',
        'plaque': [round(float(v), 6) for v in plaque],
        'plaqueN': [round(float(v), 6) for v in plaqueN],
        'stats': stats,
    }
    return {'V': V, 'N': N, 'T': T, 'C': C, 'B': B, 'nBody': len(Vb), 'trees': trees, 'caps': caps, 'plaque': plaque, 'plaqueN': plaqueN,
            'slice': (Vsl, Nsl, Csl, Bsl, Tsl), 'extras': extras}

if __name__ == '__main__':
    main()
