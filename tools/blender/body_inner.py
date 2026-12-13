"""Inner parts of the transparent body: the E-003 heart's place and its great-
vessel ends, the two lungs, the two kidneys and the faint front rib arcs
(T-008 Wave B; owner: cell-lookdev-artist). Imported by body.py; never run
alone. ART_BIBLE V.9.2, V.9.3; FACTS F-198 (a), (b), F-201, F-211; bio round 2
R-10, R-12 and the D-040 re-ruling (ribs 1-10, cartilages 1-7 to the
breastbone's edge, 8-10 to the cartilage above).

Everything here is in the body frame of body.py (metres, Y up, +Z the body's
front, +X the body's LEFT, soles at y 0, z 0 the chest's mid-depth at the
heart level) and deterministic (no random numbers).

Shapes, all project-made from typed numbers (design values, hyp.; bio rules
the anatomy):
  - heart: the shipped E-003 GLB (src/assets/models/heart-e003.glb) placed
    as the E-004 fit did (1/3 scale, upright pose, apex at the 5th
    intercostal space 7 cm left of the midline, its front 2.5 cm behind the
    skin). Its twelve great-vessel cut ends are found in the GLB (band 5
    caps) and named by position: the vessel tree starts inside them.
  - lungs: a field = max(inside the chest wall 2.2 cm under the skin, above
    the two diaphragm domes (the right higher), under the apex domes 2-3 cm
    above the clavicles, outside the mediastinum, 8 mm clear of the heart
    and its vessels), surface nets, decimated to about 700 triangles each:
    one smooth surface per lung, no lobes or fissures, the left lung's
    cardiac notch where the heart is.
  - kidneys: two beans (11 x 5.5 x 3.5 cm), upper poles medial, the hilum
    medial and forward, at T12-L3 behind the abdomen, the right a little
    lower.
  - ribs: the front and side arcs of ribs 1-10 on both sides as thin glass
    rods 1.5 cm under the skin (4.5 mm radius), bony arc from about the
    mid-axillary line to the costochondral junction, the cartilage of ribs
    1-7 to the breastbone's edge, of 8-10 to the cartilage above (the costal
    arch); a faint outline of the breastbone (manubrium and body). Rod ends
    fade (no cut ends).
"""

import json
import math
import struct

import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

DEG = math.pi / 180

# region codes of `_REGION` (low 3 bits; the high 5 bits a 0..31 fade weight)
REGION = {'skin': 0, 'lung': 1, 'kidney': 2, 'rib': 3, 'cartilage': 4}

# E-003 placement in the body (E-004 fit, design values; bio R-12, F-201)
HEART_APEX = (0.07, 1.205)
HEART_FRONT_GAP = 0.025
HEART_SCALE = 1 / 3


def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)


# --------------------------------------------------------------------------
# GLB reading (numpy; the heart's positions, indices, bands)
# --------------------------------------------------------------------------


def read_glb(path):
    b = open(path, 'rb').read()
    n, = struct.unpack('<I', b[12:16])
    j = json.loads(b[20:20 + n])
    off = 20 + n
    bl, = struct.unpack('<I', b[off:off + 4])
    buf = np.frombuffer(b[off + 8:off + 8 + bl], dtype=np.uint8)

    def acc(i, raw=False):
        a = j['accessors'][i]
        v = j['bufferViews'][a['bufferView']]
        ct = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[a['componentType']]
        k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        it = np.dtype(ct).itemsize
        stride = v.get('byteStride', it * k)
        base = v['byteOffset'] + a.get('byteOffset', 0)
        idx = base + np.arange(a['count'])[:, None] * stride + np.arange(k)[None, :] * it
        out = buf[idx[..., None] + np.arange(it)].copy().view(ct)[..., 0].astype(np.float64)
        if a.get('normalized') and not raw:
            out = out / {np.int8: 127, np.uint8: 255, np.int16: 32767, np.uint16: 65535}[ct]
        return out
    return j, acc


def heart_mesh(path):
    j, acc = read_glb(path)
    node = [nd for nd in j['nodes'] if nd['name'] == 'Heart_Geometry'][0]
    prim = j['meshes'][node['mesh']]['primitives'][0]
    P = acc(prim['attributes']['POSITION']) * node['scale'][0] + np.array(node['translation'])
    band = acc(prim['attributes']['_BAND16'], raw=True)[:, 0].astype(np.int64) & 7
    tri = acc(prim['indices'], raw=True)[:, 0].astype(np.int64).reshape(-1, 3)
    pose = j['scenes'][0]['extras'].get('pose', {})
    return P, band, tri, pose


def rot_x(a):
    return np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]])


def rot_z(a):
    return np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]])


# the twelve cut ends of the E-003 upright pose, body frame after the fit,
# for naming them (nearest match; measured 2026-12-08)
CAP_NAMES = [
    ('aortaDesc', (0.043, 1.268, -0.036)),
    ('brachiocephalic', (0.012, 1.347, 0.009)),
    ('carotidL', (0.028, 1.351, -0.005)),
    ('subclavianL', (0.044, 1.346, -0.018)),
    ('pulmonaryL', (0.071, 1.291, -0.002)),
    ('pulmonaryR', (-0.043, 1.290, -0.010)),
    ('svc', (-0.020, 1.325, 0.016)),
    ('ivc', (-0.011, 1.204, -0.007)),
    ('pvLU', (0.049, 1.281, -0.020)),
    ('pvLL', (0.049, 1.264, -0.020)),
    ('pvRU', (-0.022, 1.281, -0.022)),
    ('pvRL', (-0.022, 1.264, -0.022)),
]


def heart_vessel_lines():
    """The E-003 upright great-vessel centrelines (heart frame, metres at 3x)
    with the blood they carry: 'r' oxygen-rich (aorta and its branches, the
    pulmonary veins), 'p' oxygen-poor (pulmonary trunk and arteries, venae
    cavae). For the in-body heart's `uVesselBlood` (bio R-10 (d)); read from
    tools/blender/heart.py itself, so the stubs and the lines agree."""
    import heart
    heart.vessels('upright')
    out = []
    groups = [('r', [heart.AORTA] + heart.BRANCHES + heart.PVS), ('p', [heart.PT, heart.LPA, heart.RPA, heart.SVC, heart.IVC])]
    for k, prims in groups:
        for prim in prims:
            C = np.asarray(prim.curve)
            idx = np.unique(np.round(np.linspace(0, len(C) - 1, min(len(C), 10))).astype(int))
            out.append({'k': k, 'r': round(float(np.max(prim.radii)), 4), 'p': [round(float(v), 4) for v in C[idx].ravel()]})
    return out


def heart_in_body(heart_glb, chest_front, log):
    """The E-003 heart in the body frame (as the E-004 fit): returns the
    placement, the heart's vertices and triangles in the body frame and the
    named great-vessel cut ends {name: (centre, outward axis, radius)}."""
    P, band, tri, pose = heart_mesh(heart_glb)
    pitch = pose.get('pitchDeg', 22.0) * DEG
    tilt = pose.get('tiltDeg', 42.0) * DEG
    # three.js pose.rotation.set(-pitch, 0, tilt, 'YXZ'): R = Ry Rx Rz
    R = rot_x(-pitch) @ rot_z(tilt)
    centre = (P.min(0) + P.max(0)) / 2
    Pb = (R @ (P - centre).T).T * HEART_SCALE
    apex = (R @ (np.zeros(3) - centre)) * HEART_SCALE
    shift = np.array([HEART_APEX[0] - apex[0], HEART_APEX[1] - apex[1], 0.0])
    shift[2] = chest_front - HEART_FRONT_GAP - Pb[:, 2].max()
    Pb = Pb + shift
    # caps: connected components of band-5 triangles
    capv = band == 5
    tc = tri[capv[tri].all(1)]
    parent = np.arange(len(P))

    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a
    for a, b_, c in tc:
        for u, v in ((a, b_), (b_, c)):
            ru, rv = find(u), find(v)
            if ru != rv:
                parent[ru] = rv
    comps = {}
    for i in np.where(capv)[0]:
        comps.setdefault(find(i), []).append(i)
    vessel = Pb[band == 4]
    caps = {}
    for comp in comps.values():
        Q = Pb[comp]
        cen = Q.mean(0)
        r = float(np.linalg.norm(Q - cen, axis=1).max())
        near = vessel[np.linalg.norm(vessel - cen, axis=1) < max(0.012, 2.2 * r)]
        axis = cen - near.mean(0) if len(near) else np.array([0.0, 1.0, 0.0])
        axis /= np.linalg.norm(axis)
        name = min(CAP_NAMES, key=lambda nc: np.linalg.norm(np.array(nc[1]) - cen))[0]
        caps[name] = (cen, axis, r)
    log('heart in body: shift %s, %d caps (%s)' % (np.round(shift, 4).tolist(), len(caps), ', '.join(sorted(caps))))
    place = {'position': [round(float(v), 5) for v in shift], 'scale': HEART_SCALE, 'pitchDeg': round(pitch / DEG, 3), 'tiltDeg': round(tilt / DEG, 3),
             'apex': list(HEART_APEX), 'frontGap': HEART_FRONT_GAP}
    return place, Pb, tri, caps


# --------------------------------------------------------------------------
# lungs (a field on the shell's grid, surface nets, decimation)
# --------------------------------------------------------------------------


def lung_field(Fs, xs, ys, zs, heart_bvh, H):
    """Lung field on a crop of the skin field's grid (negative inside)."""
    ix = np.where((xs > -0.19) & (xs < 0.19))[0]
    iy = np.where((ys > 1.02) & (ys < 1.48))[0]
    iz = np.where((zs > -0.14) & (zs < 0.13))[0]
    F = Fs[ix[0]:ix[-1] + 1, iy[0]:iy[-1] + 1, iz[0]:iz[-1] + 1]
    X, Y, Z = np.meshgrid(xs[ix[0]:ix[-1] + 1], ys[iy[0]:iy[-1] + 1], zs[iz[0]:iz[-1] + 1], indexing='ij')
    ax = np.abs(X)
    right = X < 0
    # (a) inside the chest wall (2.2 cm: muscle, ribs, pleura; thinner at the apex)
    wall = 0.022 - 0.008 * sstep(1.38, 1.44, Y)
    a = F + wall
    # (b) above the diaphragm domes (the right dome higher, F-198 (a); design)
    top = np.where(right, 1.215, 1.195)
    xc = np.where(right, -0.065, 0.07)
    dx = X - xc
    dz = Z + 0.01
    kz = np.where(dz > 0, 9.2, 29.6)
    b = (top - 24.8 * dx * dx - kz * dz * dz) - Y
    # (c) the apex domes 2-3 cm above the clavicles
    c = Y - (1.445 - 14.0 * ((ax - 0.05) ** 2 + (Z + 0.012) ** 2))
    # (d) the mediastinum (wider behind: oesophagus, aorta, spine) and the
    # trachea's column above the heart
    m = 0.016 + 0.034 * sstep(0.0, -0.07, Z) + 0.012 * sstep(1.30, 1.36, Y) * sstep(0.04, -0.02, Z)
    d = m - ax
    L = np.maximum.reduce([a, b, c, d])
    # (e) 8 mm clear of the heart and its great vessels (outside test by the
    # surface normal), only near the heart's box
    flat = L.ravel()
    P = np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1)
    lo = np.array([-0.09, 1.16, -0.10])
    hi = np.array([0.13, 1.40, 0.10])
    near = np.where((flat < 0.02) & (P >= lo).all(1) & (P <= hi).all(1))[0]
    fn = heart_bvh.find_nearest
    for k in near.tolist():
        p = P[k]
        loc, nrm, _i, dist = fn(Vector(p))
        if loc is None:
            continue
        inside = (p[0] - loc.x) * nrm.x + (p[1] - loc.y) * nrm.y + (p[2] - loc.z) * nrm.z < 0
        e = 0.008 + dist if inside else 0.008 - dist
        if e > flat[k]:
            flat[k] = e
    L = flat.reshape(F.shape)
    return L, xs[ix[0]:ix[-1] + 1], ys[iy[0]:iy[-1] + 1], zs[iz[0]:iz[-1] + 1]


# --------------------------------------------------------------------------
# kidneys (parametric beans)
# --------------------------------------------------------------------------


def kidney(side, z_back):
    """One bean, about 216 triangles: (V, T). side +1 left, -1 right."""
    nu, nv = 12, 10
    cy = 1.07 if side > 0 else 1.052
    c = np.array([0.066 * side, cy, z_back + 0.045])
    V = []
    for j in range(nv + 1):
        v = math.pi * j / nv
        for i in range(nu):
            u = 2 * math.pi * i / nu
            x, y, z = math.sin(v) * math.cos(u), math.cos(v), math.sin(v) * math.sin(u)
            # bean: the medial side (x local < 0 = towards the midline) pinched
            # in at the hilum, which faces medially and a little forward
            med = -x
            pinch = 0.32 * math.exp(-(y / 0.45) ** 2) * max(0.0, med) ** 2
            p = np.array([0.0275 * (x + pinch * side * 0 + pinch * (1 if x < 0 else 0)), 0.055 * y, 0.0175 * z])
            p[0] = 0.0275 * x * (1 - pinch)
            # upper pole medial (tilt 15 degrees in the frontal plane)
            ang = -side * 15 * DEG
            q = np.array([p[0] * math.cos(ang) - p[1] * math.sin(ang), p[0] * math.sin(ang) + p[1] * math.cos(ang), p[2]])
            # mirror: local +x = lateral
            q[0] *= side
            # hilum turned 20 degrees forward (about y)
            ry = side * 20 * DEG
            q = np.array([q[0] * math.cos(ry) + q[2] * math.sin(ry), q[1], -q[0] * math.sin(ry) + q[2] * math.cos(ry)])
            V.append(c + q)
    V = np.array(V)
    T = []
    for j in range(nv):
        for i in range(nu):
            a = j * nu + i
            b = j * nu + (i + 1) % nu
            T += [[a, a + nu, b], [b, a + nu, b + nu]]
    T = np.array(T)
    # weld the poles (rows 0 and nv are points)
    return V, T, c


# --------------------------------------------------------------------------
# ribs (thin glass rods under the skin)
# --------------------------------------------------------------------------

# rib: (y at the mid-axillary end, y at the costochondral junction, angle of
# the junction from the front (deg), y at the breastbone's edge or None,
# lateral start angle) - design values for this 1.70 m body (F-211, F-201:
# base of the heart at the 3rd cartilage, apex near the 5th / 6th rib)
RIBS = [
    (1.412, 1.398, 30, 1.392, 62),
    (1.402, 1.362, 30, 1.354, 80),
    (1.384, 1.326, 32, 1.318, 82),
    (1.360, 1.292, 34, 1.284, 82),
    (1.334, 1.258, 36, 1.252, 82),
    (1.304, 1.218, 40, 1.222, 82),
    (1.272, 1.172, 45, 1.196, 82),
    (1.236, 1.128, 52, None, 82),
    (1.198, 1.092, 60, None, 82),
    (1.160, 1.066, 66, None, 82),
]
STERNUM_HALF = 0.016
RIB_INSET = 0.015
RIB_R = 0.0045


def chest_axis_z(bvh, y):
    f = bvh.ray_cast(Vector((0.0, y, 1.0)), Vector((0.0, 0.0, -1.0)))[0]
    b = bvh.ray_cast(Vector((0.0, y, -1.0)), Vector((0.0, 0.0, 1.0)))[0]
    return (f.z + b.z) / 2, f.z


def cage_half_width(y):
    """Half width of the rib cage's outer surface (design; the skin is used
    below 1.29 m where the arms are clear of the torso)."""
    return float(np.interp(y, [1.05, 1.15, 1.25, 1.30, 1.35, 1.40, 1.43], [0.128, 0.135, 0.136, 0.132, 0.118, 0.092, 0.07]))


def rib_point(bvh, phi_deg, y, side, inset=RIB_INSET):
    zc, zf = chest_axis_z(bvh, y)
    phi = phi_deg * DEG
    d = np.array([side * math.sin(phi), 0.0, math.cos(phi)])
    o = Vector((0.0, y, zc))
    hit = bvh.ray_cast(o, Vector(d))[0]
    r_hit = (hit - o).length if hit is not None else 0.2
    # ellipse of the cage: half width x, half depth to the front skin
    W = cage_half_width(y)
    Df = zf - zc
    r_el = 1.0 / math.sqrt((math.sin(phi) / W) ** 2 + (math.cos(phi) / Df) ** 2)
    r = min(r_hit, r_el if y > 1.285 else r_hit) - inset
    return np.array([0.0, y, zc]) + d * r


def rod(path, radius, sides, fade):
    """A thin rod along `path` (n, 3): (V, N, T, w) with w the 0..1 fade per
    vertex (0 at the faded ends)."""
    n = len(path)
    V, N, W = [], [], []
    tprev = None
    nprev = None
    for i in range(n):
        t = path[min(i + 1, n - 1)] - path[max(i - 1, 0)]
        t /= np.linalg.norm(t)
        if nprev is None:
            a = np.array([0.0, 1.0, 0.0]) if abs(t[1]) < 0.9 else np.array([1.0, 0.0, 0.0])
            nv = np.cross(t, a)
            nv /= np.linalg.norm(nv)
        else:
            nv = nprev - t * (nprev @ t)
            nv /= np.linalg.norm(nv)
        bv = np.cross(t, nv)
        for k in range(sides):
            ang = 2 * math.pi * k / sides
            dirv = nv * math.cos(ang) + bv * math.sin(ang)
            V.append(path[i] + dirv * radius)
            N.append(dirv)
            W.append(fade[i])
        nprev, tprev = nv, t
    T = []
    for i in range(n - 1):
        for k in range(sides):
            a = i * sides + k
            b = i * sides + (k + 1) % sides
            T += [[a, b, a + sides], [b, b + sides, a + sides]]
    return np.array(V), np.array(N), np.array(T), np.array(W)


def resample_path(P, step):
    seg = np.linalg.norm(np.diff(P, axis=0), axis=1)
    acc = np.concatenate([[0], np.cumsum(seg)])
    n = max(2, int(math.ceil(acc[-1] / step)) + 1)
    u = np.linspace(0, acc[-1], n)
    return np.stack([np.interp(u, acc, P[:, k]) for k in range(3)], 1), acc[-1]


def build_ribs(bvh):
    """Rods of ribs 1-10 per side and the breastbone outline: list of
    (region, V, N, T, w) and the rib curves (for the intercostal vessels)."""
    parts = []
    curves = {}
    for side in (1, -1):
        cart_paths = {}
        for k, (y_lat, y_cc, phi_cc, y_st, phi_lat) in enumerate(RIBS, start=1):
            # bony arc: phi from the lateral end to the junction, y falling
            phis = np.linspace(phi_lat, phi_cc, 9)
            ys = y_cc + (y_lat - y_cc) * ((phis - phi_cc) / (phi_lat - phi_cc)) ** 1.3
            bone = np.array([rib_point(bvh, p, y, side) for p, y in zip(phis, ys)])
            bone, Lb = resample_path(bone, 0.03)
            u = np.linspace(0, 1, len(bone))
            fade = sstep(0.0, 0.25, u)  # the lateral end fades in (no cut end)
            parts.append(('rib', *rod(bone, RIB_R, 5, fade)))
            curves[(side, k)] = bone
            # cartilage
            if y_st is not None:
                phi_st = math.degrees(math.atan2(STERNUM_HALF, 0.09))
                phc = np.linspace(phi_cc, phi_st, 5)
                yc = y_cc + (y_st - y_cc) * sstep(0, 1, (phi_cc - phc) / (phi_cc - phi_st))
                cart = np.array([rib_point(bvh, p, y, side, RIB_INSET + 0.002) for p, y in zip(phc, yc)])
            else:
                # 8-10: to the cartilage above, joining it about half way in
                above = cart_paths[k - 1]
                j = int(len(above) * (0.35 if k == 8 else 0.45))
                target = above[j]
                start = rib_point(bvh, phi_cc, y_cc, side, RIB_INSET + 0.002)
                mid = (start + target) / 2 + np.array([0, 0.004, 0.004])
                cart = np.array([start, mid, target])
            cart, _ = resample_path(cart, 0.025)
            cart_paths[k] = cart
            w = np.full(len(cart), 1.0)
            if y_st is None:
                w = 1.0 - 0.4 * sstep(0.7, 1.0, np.linspace(0, 1, len(cart)))
            parts.append(('cartilage', *rod(cart, RIB_R * 0.9, 5, w)))
    # breastbone outline: one closed thin rod round the manubrium and body
    out = []
    prof = [(1.415, 0.026), (1.395, 0.027), (1.37, 0.016), (1.33, 0.015), (1.27, 0.016), (1.215, 0.014), (1.19, 0.006)]
    for y, hw in prof:
        out.append((hw, y))
    loop = [(x, y) for x, y in out] + [(-x, y) for x, y in reversed(out)]
    pts = []
    for x, y in loop:
        zc, zf = chest_axis_z(bvh, y)
        pts.append(np.array([x, y, zf - 0.012]))
    pts.append(pts[0])
    st, _ = resample_path(np.array(pts), 0.03)
    parts.append(('rib', *rod(st, RIB_R * 0.8, 4, np.full(len(st), 0.7))))
    return parts, curves


# --------------------------------------------------------------------------
# assembly
# --------------------------------------------------------------------------


def surface_mesh(F, xs, ys, zs, H, nets, project_fn):
    V, Q = nets(F, xs, ys, zs)
    V = project_fn(F, xs, ys, zs, V)
    return V, Q


def build_inner(S, heart_glb, chest_front, chest_back, H, helpers, log):
    """All inner parts. helpers: dict of body.py functions (surface_nets,
    project, quads_to_tris, orient_by_field, decimate_nosym, taubin,
    vertex_normals, blur). Returns parts in the draw order (lungs, kidneys,
    ribs) as (region, V, N, T, w), the heart placement, caps, the lung field
    and the rib curves."""
    Vd, Td, Fs, xs, ys, zs = S['Vd'], S['Td'], S['Fs'], S['xs'], S['ys'], S['zs']
    body_bvh = BVHTree.FromPolygons([tuple(v) for v in Vd], [tuple(int(i) for i in t) for t in Td], all_triangles=True)
    place, Hb, Ht, caps = heart_in_body(heart_glb, chest_front, log)
    heart_bvh = BVHTree.FromPolygons([tuple(v) for v in Hb], [tuple(int(i) for i in t) for t in Ht], all_triangles=True)
    Lf, lx, ly, lz = lung_field(Fs, xs, ys, zs, heart_bvh, H)
    Lf = helpers['blur'](Lf, 0.004)
    log('lung field %s, inside %d' % (Lf.shape, (Lf < 0).sum()))
    Vn, Q = helpers['surface_nets'](Lf, lx, ly, lz)
    Vn = helpers['project'](Lf, lx, ly, lz, Vn)
    Tn = helpers['orient_by_field'](Lf, lx, ly, lz, Vn, helpers['quads_to_tris'](Vn, Q))
    parts = []
    lungs = []
    for side in (-1, 1):
        keep_v = (Vn[:, 0] * side) > 0
        tk = Tn[keep_v[Tn].all(1)]
        used = np.unique(tk)
        remap = -np.ones(len(Vn), dtype=np.int64)
        remap[used] = np.arange(len(used))
        V1, T1 = Vn[used], remap[tk]
        V2, T2 = helpers['decimate_nosym'](V1, T1, 720, 'Body_Lung_%s' % ('L' if side > 0 else 'R'))
        V2 = helpers['taubin'](V2, T2, 3, 0.4, -0.42)
        T2 = helpers['orient_by_field'](Lf, lx, ly, lz, V2, T2)
        N2 = helpers['vertex_normals'](V2, T2)
        log('lung %s: %d verts, %d tris; y %.3f..%.3f' % ('L' if side > 0 else 'R', len(V2), len(T2), V2[:, 1].min(), V2[:, 1].max()))
        lungs.append(('lung', V2, N2, T2, np.ones(len(V2))))
    parts += lungs
    kid = []
    for side in (1, -1):
        zb = body_bvh.ray_cast(Vector((0.066 * side, 1.06, -1.0)), Vector((0.0, 0.0, 1.0)))[0].z
        V, T, c = kidney(side, zb)
        N = V - c
        N /= np.linalg.norm(N, axis=1, keepdims=True)
        # vertex normals from the faces (the bean is not an ellipsoid)
        N = helpers['vertex_normals'](V, T)
        kid.append(c)
        parts.append(('kidney', V, N, T, np.ones(len(V))))
    rib_parts, rib_curves = build_ribs(body_bvh)
    parts += rib_parts
    place['vessels'] = heart_vessel_lines()
    return {'parts': parts, 'place': place, 'caps': caps, 'heart_bvh': heart_bvh, 'body_bvh': body_bvh,
            'lung': (Lf, lx, ly, lz), 'ribs': rib_curves, 'kidneys': kid}
