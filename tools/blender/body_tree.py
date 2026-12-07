"""The body's vascular tree as a CENTRELINE TABLE (T-008 Wave B; owner:
cell-lookdev-artist; D-037 (5), render V-D5: the tree ships as a table swept
at load, never as mesh bytes). Imported by body.py; never run alone.

ART_BIBLE V.9.1 (tiers, density, colours), V.2.4 (calibres), F-198 (course,
pairing, closed loop), F-199 with bio R-11 (calibres: IVC 20-22 mm; every
vein at least as wide as its artery), bio follow-up A-4 (placement accepted:
intercostal pairs along the lower edge of the rib above, internal thoracic
pairs 1-2 cm beside the breastbone, lobar 3 / 2 and about 10 segmental per
lung, head branches at the side and back only, renal into the kidney
outlines; no vessel across the face).

Authoring: centrelines on the landmarks of the FITTED MakeHuman body (posed
joints of body.py) and on the inner parts of body_inner.py (heart cut ends,
lungs, kidneys, rib arcs). Systemic vessels are written for the body's left
side and mirrored; the arch branches are not symmetric. Most deep veins are
made from their artery (offset beside it, wider), starting on the parent
artery's vein and ending in the SAME fade spot as the artery (the closed
loop, R-10 (c)); the venae cavae, brachiocephalic, jugular, cephalic,
basilic and great saphenous veins are authored on their own courses. Every
control point is pushed inside the skin (distance field of the shell) to at
least its radius plus a margin.

Table format (little-endian, base64 in the generated module; decoded by
src/bio/vessel-tree.js):
  header  uint16 version, nSeg, nPts; float32 heart position x, y, z
  segment 12 B: uint8 nPoints, uint8 bits (kind 0-1: 0 artery, 1 vein,
          2 pulmonary artery, 3 pulmonary vein; tier 2-3: 1..2; bit 4: end
          in a fade spot; bit 5: superficial; bit 6: chest / belly wall,
          drawn away at L2), uint16 parent (0xffff root),
          uint8 position on the parent 0..255, uint8 s0 (cm, roots: from the
          valve), uint8 twig pairs, uint8 flow class (0 trunk, 1 branch),
          uint16 pair (0xffff none), uint16 seed
  point   8 B: int16 x, y, z (0.1 mm), uint8 radius code (r = 0.4 mm *
          2^(code / 32)), uint8 room (mm of tissue beyond the tube's wall)
Segments are ordered so that a parent precedes its children.
"""

import base64
import math
import struct

import numpy as np

KIND = {'A': 0, 'V': 1, 'PA': 2, 'PV': 3}
VERSION = 1
# T-008 polish: fewer, better twigs (the branches carry the density)
TWIG_SCALE = 0.62


def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def catmull(P, n_per=6):
    P = np.asarray(P, dtype=np.float64)
    if len(P) < 3:
        return np.array([P[0] + (P[-1] - P[0]) * t for t in np.linspace(0, 1, n_per + 1)])
    ext = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    out = []
    for i in range(1, len(ext) - 2):
        p0, p1, p2, p3 = ext[i - 1], ext[i], ext[i + 1], ext[i + 2]
        for j in range(n_per):
            t = j / n_per
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(P[-1])
    return np.array(out)


def arclen(P):
    return np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])


def resample(P, step, min_n=2):
    """Even control points along a Catmull-Rom of the authored points."""
    C = catmull(P, 8)
    acc = arclen(C)
    n = max(min_n, int(math.ceil(acc[-1] / step)) + 1)
    u = np.linspace(0, acc[-1], n)
    return np.stack([np.interp(u, acc, C[:, k]) for k in range(3)], 1)


class Seg:
    def __init__(self, name, kind, tier, pts, d, parent=None, end='spot', s0=0.0, flow=None, superficial=False, twigs=0.0, pair=None):
        self.name = name
        self.kind = kind
        self.tier = tier
        self.pts = np.asarray(pts, dtype=np.float64)
        self.d = d
        self.parent = parent
        self.end = end
        self.s0 = s0
        self.flow = (0 if tier == 1 else 1) if flow is None else flow
        self.superficial = superficial
        self.twigs = twigs  # twig pairs per metre (arteries / PA only)
        self.pair = pair
        self.children = []
        self.offdir = None
        self.wall = False  # a chest / belly wall vessel (drawn away at L2 with the skin)


class Tree:
    def __init__(self, ctx, log):
        self.ctx = ctx
        self.log = log
        self.segs = []
        self.by = {}

    # ----------------------------------------------------------------- build
    def add(self, seg, step=0.035):
        if seg.parent is not None:
            P = seg.parent.dense
            # first point snapped onto the parent's centreline
            k = int(np.argmin(np.linalg.norm(P - seg.pts[0], axis=1)))
            seg.pts = np.vstack([P[k], seg.pts[1:]]) if np.linalg.norm(P[k] - seg.pts[0]) > 1e-4 else seg.pts
            seg.ptT = float(arclen(P)[k] / max(arclen(P)[-1], 1e-9))
            seg.parent.children.append(seg)
        else:
            seg.ptT = 0.0
        seg.dense = catmull(seg.pts, 8)
        seg.step = step
        self.segs.append(seg)
        self.by[seg.name] = seg
        return seg

    def A(self, name, tier, pts, d, parent=None, **kw):
        return self.add(Seg(name, 'A', tier, pts, d, parent, **kw))

    def V(self, name, tier, pts, d, parent=None, **kw):
        return self.add(Seg(name, 'V', tier, pts, d, parent, **kw))

    def vein_of(self, art, parent_vein, off_dir, factor=1.3, gap=0.0012, name=None, end=None, kind='V', twigs=0.0):
        """A deep vein beside `art`: offset by `off_dir` (unit, perpendicular
        enough to the artery), starting on `parent_vein` (nearest point) and
        ending at the artery's end point when the artery ends in a spot."""
        P = resample(art.pts, 0.01)
        t = arclen(P) / max(arclen(P)[-1], 1e-9)
        dA = np.interp(t, np.linspace(0, 1, len(np.atleast_1d(art.d))), np.atleast_1d(art.d)) if np.ndim(art.d) else np.full(len(P), art.d)
        dV = np.maximum(dA * factor, dA + 1.0)
        off = off_dir / np.linalg.norm(off_dir)
        dist = (dA + dV) / 2000 + gap
        end = end or art.end
        taper = 1 - sstep(0.82, 1.0, t) if end == 'spot' else np.ones(len(t))
        Q = P + off[None, :] * (dist * taper)[:, None]
        if parent_vein is not None:
            PV = parent_vein.dense
            k = int(np.argmin(np.linalg.norm(PV - Q[0], axis=1)))
            start = PV[k]
            w = 1 - sstep(0.0, 0.3 if arclen(P)[-1] > 0.08 else 0.6, t)
            Q = Q + (start - Q[0])[None, :] * w[:, None]
        # authored control points every ~3 cm
        idx = np.unique(np.round(np.linspace(0, len(Q) - 1, max(3, int(arclen(Q)[-1] / 0.03) + 1))).astype(int))
        v = Seg(name or (art.name + 'V'), kind, art.tier, Q[idx], list(np.interp(np.linspace(0, 1, len(idx)), t, dV)), parent_vein, end=end,
                s0=art.s0, flow=art.flow, superficial=art.superficial, twigs=twigs)
        v.pair = art
        art.pair = v
        v.wall = art.wall
        return self.add(v, art.step)

    def pairs(self, name, tier, pts, d, parent, off_dir, factor=1.3, wall=False, **kw):
        """Artery + its deep vein (parent vein = the parent artery's pair)."""
        a = self.A(name, tier, pts, d, parent, **kw)
        a.wall = wall
        pv = parent.pair if parent is not None else None
        self.vein_of(a, pv, off_dir, factor, twigs=0.0)
        return a

    # ---------------------------------------------------------------- finish
    def finalize(self):
        """Radii per control point, inside-the-skin projection, room."""
        inside = self.ctx['inside']
        for s in self.segs:
            # a child that CONTINUES its parent (starts at its open end)
            # leaves along the parent's end tangent: no elbow at the join
            if s.parent is not None and s.parent.end == 'open' and s.ptT > 0.97 and len(s.pts) >= 2:
                D = s.parent.dense
                tan = D[-1] - D[-4]
                tan /= max(np.linalg.norm(tan), 1e-9)
                l1 = np.linalg.norm(s.pts[1] - s.pts[0])
                guide = s.pts[0] + tan * min(l1, 0.04)
                s.pts = np.vstack([s.pts[0], guide, s.pts[1:]]) if l1 > 0.05 else np.vstack([s.pts[0], (guide + s.pts[1]) / 2, s.pts[2:]]) if len(s.pts) > 2 else s.pts
        for s in self.segs:
            step = 0.065 if s.tier == 1 else 0.045
            P = resample(s.pts, step, 3)
            if s.parent is not None:
                P[0] = s.pts[0]
            d = np.atleast_1d(np.asarray(s.d, dtype=np.float64))
            u = np.linspace(0, 1, len(P))
            dd = np.interp(u, np.linspace(0, 1, len(d)), d) if len(d) > 1 else np.full(len(P), d[0])
            r = dd / 2000.0
            margin = 0.002 if s.superficial else 0.004
            fixed = s.parent is not None or s.kind in ('PA', 'PV') or s.name.endswith('Root')
            P, room = inside(P, r + margin, fixed_first=fixed)
            # smooth the zigzags the projection may leave (ends held), then
            # project again: the swept tube must never kink
            for _ in range(5):
                Q = P.copy()
                Q[1:-1] = 0.5 * P[1:-1] + 0.25 * (P[:-2] + P[2:])
                P = Q
            P, room = inside(P, r + margin, fixed_first=fixed)
            s.P = P
            s.r = r
            s.room = room

    def counts(self):
        n = {}
        for s in self.segs:
            n[(s.kind, s.tier)] = n.get((s.kind, s.tier), 0) + 1
        return n

    def pack(self, heart_pos):
        order = self.segs  # parents were added before children
        index = {id(s): i for i, s in enumerate(order)}
        head = struct.pack('<HHH', VERSION, len(order), sum(len(s.P) for s in order)) + struct.pack('<fff', *[float(v) for v in heart_pos])
        segb = bytearray()
        ptb = bytearray()
        for i, s in enumerate(order):
            bits = KIND[s.kind] | ((s.tier & 3) << 2) | ((1 if s.end == 'spot' else 0) << 4) | ((1 if s.superficial else 0) << 5) | ((1 if s.wall else 0) << 6)
            parent = index[id(s.parent)] if s.parent is not None else 0xffff
            pos = int(round(np.clip(s.ptT, 0, 1) * 255))
            s0 = int(round(np.clip(s.s0 * 100, 0, 255)))
            length = arclen(s.P)[-1]
            tw = int(round(np.clip(s.twigs * length * TWIG_SCALE, 0, 255)))
            pair = index[id(s.pair)] if s.pair is not None else 0xffff
            seed = (i * 2654435761) & 0xffff
            segb += struct.pack('<BBHBBBBHH', len(s.P), bits, parent, pos, s0, tw, s.flow, pair, seed)
            for p, r, rm in zip(s.P, s.r, s.room):
                q = np.clip(np.round(p * 10000), -32767, 32767).astype(int)
                code = int(np.clip(round(32 * math.log2(max(r * 1000, 0.4) / 0.4)), 0, 255))
                ptb += struct.pack('<hhhBB', int(q[0]), int(q[1]), int(q[2]), code, int(np.clip(round(rm * 1000), 0, 255)))
        return head + bytes(segb) + bytes(ptb)


def write_module(path, blob, meta):
    b64 = base64.b64encode(blob).decode('ascii')
    lines = [b64[i:i + 120] for i in range(0, len(b64), 120)]
    js = ['/**',
          ' * @file GENERATED by tools/blender/body.py (body_tree.py) - never edit by hand.',
          ' * The body\'s vascular tree as a centreline table (T-008, D-037 (5); format in',
          ' * tools/blender/body_tree.py; decoded and swept at load by src/bio/vessel-tree.js).',
          ' * ' + json_line(meta),
          ' */',
          '',
          '/** Packed table (base64). */',
          'export const VESSEL_TABLE_B64 =',
          '\t' + ' +\n\t'.join("'%s'" % l for l in lines) + ';',
          '',
          '/** Facts of this build (body frame metres; the heart placement the table assumes). */',
          'export const VESSEL_TABLE_META = ' + json_obj(meta) + ';',
          '']
    with open(path, 'w') as fh:
        fh.write('\n'.join(js))
    return len(blob), len(b64)


def json_line(meta):
    return 'segments %d, points %d, bytes %d (base64 %d)' % (meta['segments'], meta['points'], meta['bytes'], meta['base64'])


def json_obj(meta):
    import json
    s = json.dumps(meta, sort_keys=True, indent='\t', separators=(',', ': '))
    s = s.replace('"', "'")
    # trailing commas (Prettier style) are not required by the linter; keep JSON-like
    return s


# --------------------------------------------------------------------------
# the anatomy
# --------------------------------------------------------------------------


def author(tree, ctx):
    J = ctx['J']
    caps = ctx['caps']
    zf = ctx['zf']  # zf(y, x): skin front z
    zb = ctx['zb']
    T = tree

    def j(n):
        return np.asarray(J['joint-' + n], dtype=np.float64)

    def M(p, s):
        return np.array([p[0] * s, p[1], p[2]])

    def capstart(name, inset=0.003):
        c, ax, r = caps[name]
        return c - ax * inset, c + ax * 0.012, r

    def tz(y, f, x=0.0):
        """z at the fraction f from the back (0) to the front (1) skin."""
        a, b = zb(y, x), zf(y, x)
        return a + f * (b - a)

    X = np.array([1.0, 0, 0])
    Y = np.array([0, 1.0, 0])
    Z = np.array([0, 0, 1.0])

    # ------------------------------------------------------------ aorta
    c0, c1, r = capstart('aortaDesc')
    d0 = 2 * r * 1000 * 1.12
    aorta = T.A('aortaRoot', 1, [c0, c1 - Y * 0.02, [0.028, 1.20, tz(1.20, 0.27, 0.03)], [0.018, 1.14, tz(1.14, 0.3, 0.02)], [0.01, 1.09, tz(1.09, 0.33)],
                                 [0.006, 1.04, tz(1.04, 0.36)], [0.0, 0.99, tz(0.99, 0.40)]],
                [d0, 23, 22, 20, 19, 18, 17], end='open', s0=0.17, twigs=0)
    # ------------------------------------------------------------ venae cavae
    c0, c1, r = capstart('ivc')
    ivc = T.V('ivcRoot', 1, [c0, c1, [-0.018, 1.15, tz(1.15, 0.34, -0.02)], [-0.022, 1.10, tz(1.10, 0.36, -0.02)], [-0.02, 1.04, tz(1.04, 0.40, -0.02)],
                             [-0.012, 0.975, tz(0.975, 0.42)]], [2 * r * 1000 * 1.12, 21, 21, 21, 20], end='open', s0=0.02)
    aorta.pair, ivc.pair = ivc, aorta
    c0, c1, r = capstart('svc')
    svc = T.V('svcRoot', 1, [c0, c1, [-0.021, 1.358, 0.018]], [2 * r * 1000 * 1.12, 20, 20], end='open', s0=0.03)

    # ------------------------------------------------------------ arch branches
    c0, c1, r = capstart('brachiocephalic')
    bct = T.A('brachiocephalicRoot', 1, [c0, c1, [-0.006, 1.378, 0.022], [-0.022, 1.394, 0.024]], [2 * r * 1000 * 1.12, 10.5, 11, 11], end='open', s0=0.09)
    c0, c1, r = capstart('carotidL')
    ccaL0 = T.A('carotidLRoot', 1, [c0, c1, [0.027, 1.385, 0.016]], [2 * r * 1000 * 1.12, 7, 7], end='open', s0=0.10)
    c0, c1, r = capstart('subclavianL')
    scaL0 = T.A('subclavianLRoot', 1, [c0, c1, [0.052, 1.385, -0.006]], [2 * r * 1000 * 1.12, 8.5, 9], end='open', s0=0.11)
    # brachiocephalic veins: the left crosses in front of the arch branches
    bcvR = T.V('bcvR', 1, [svc.pts[-1], [-0.03, 1.383, 0.022], [-0.04, 1.398, 0.02]], 14, svc, end='open')
    bcvL = T.V('bcvL', 1, [svc.pts[-1], [-0.004, 1.372, 0.026], [0.022, 1.388, 0.025], [0.045, 1.402, 0.018]], 13, svc, end='open')
    bct.pair = bcvR
    bcvR.pair = bct
    ccaL0.pair = bcvL
    scaL0.pair = bcvL

    for s in (1, -1):
        sideL = s > 0
        nm = 'L' if sideL else 'R'
        # common carotid -> bifurcation at the upper border of the larynx
        if sideL:
            cca = T.A('carotidL', 1, [ccaL0.pts[-1], [0.031, 1.425, 0.012], [0.034, 1.462, 0.008], [0.035, 1.488, 0.008]], 7, ccaL0, end='open')
            sca = T.A('subclavianL', 1, [scaL0.pts[-1], [0.075, 1.405, -0.008], [0.10, 1.405, -0.008], [0.125, 1.393, -0.008]], [9, 9, 8.5, 8], scaL0, end='open')
            bcv = bcvL
        else:
            cca = T.A('carotidR', 1, [bct.pts[-1], [-0.029, 1.425, 0.014], [-0.034, 1.462, 0.008], [-0.035, 1.488, 0.008]], 7, bct, end='open')
            sca = T.A('subclavianR', 1, [bct.pts[-1], [-0.05, 1.405, 0.004], [-0.08, 1.41, -0.006], [-0.10, 1.405, -0.008], [-0.125, 1.393, -0.008]], [9, 9, 9, 8.5, 8], bct, end='open')
            bcv = bcvR
        # internal jugular (wider, lateral to the carotid), ends with the
        # internal carotid at the skull base
        ija = T.A('ica' + nm, 1, [cca.pts[-1], M([0.039, 1.515, 0.0], s), M([0.042, 1.545, -0.008], s), M([0.042, 1.565, -0.014], s)], [5.2, 5, 5, 4.8], cca, twigs=0)
        ijv = T.V('ijv' + nm, 1, [bcv.pts[-1], M([0.047, 1.43, 0.004], s), M([0.049, 1.48, 0.0], s), M([0.049, 1.525, -0.01], s), M([0.045, 1.565, -0.016], s)],
                  [12, 12, 11, 10, 8], bcv, end='spot')
        ija.pair, ijv.pair = ijv, ija
        cca.pair = ijv
        # external carotid -> superficial temporal (in front of the ear) -> scalp
        eca = T.A('eca' + nm, 1, [cca.pts[-1], M([0.042, 1.508, 0.016], s), M([0.052, 1.528, 0.008], s), M([0.062, 1.548, -0.002], s), M([0.068, 1.575, -0.004], s),
                                  M([0.069, 1.61, 0.0], s), M([0.066, 1.64, 0.006], s)], [5, 4.6, 4.2, 3.8, 3.3, 3, 2.8], cca, twigs=10)
        T.vein_of(eca, ijv, M([0.6, 0.0, -0.8], s), 1.25)
        # head branches at the side and the back only (never across the face)
        T.pairs('temporalFront' + nm, 2, [eca.pts[-1], M([0.064, 1.66, 0.03], s), M([0.058, 1.675, 0.05], s)], [2.4, 2.0, 1.8], eca, M([0.3, 0.5, -0.8], s), twigs=14)
        T.pairs('temporalBack' + nm, 2, [eca.pts[-1], M([0.066, 1.675, -0.02], s), M([0.055, 1.69, -0.05], s)], [2.4, 2.0, 1.8], eca, M([0.6, 0.6, 0.4], s), twigs=14)
        T.pairs('occipital' + nm, 2, [eca.pts[1], M([0.042, 1.53, -0.04], s), M([0.04, 1.565, -0.075], s), M([0.034, 1.61, -0.088], s)], [2.6, 2.4, 2.1, 1.9], eca,
                M([0.8, 0.0, 0.4], s), twigs=12)
        T.pairs('facial' + nm, 2, [eca.pts[1], M([0.048, 1.505, 0.038], s), M([0.052, 1.512, 0.05], s)], [2.6, 2.3, 2.1], eca, M([0.8, -0.4, 0.0], s), twigs=0)
        T.pairs('thyroidSup' + nm, 2, [eca.pts[0] + M([0.0, 0.004, 0.006], s), M([0.026, 1.465, 0.028], s), M([0.018, 1.445, 0.032], s)], [2.2, 2.0, 1.8], eca,
                M([0.9, 0.0, -0.3], s), twigs=0)
        # posterior auricular artery and the external jugular vein (superficial,
        # over the side of the neck) end in one spot behind the ear
        pau = T.A('auricularPost' + nm, 2, [eca.pts[3], M([0.07, 1.56, -0.03], s), M([0.072, 1.575, -0.04], s)], [2.2, 2.0, 1.8], eca, twigs=8)
        ejv = T.V('ejv' + nm, 2, [sca.pair.pts[-1] if sca.pair is not None else bcv.pts[-1], M([0.058, 1.44, 0.026], s), M([0.06, 1.49, 0.016], s), M([0.068, 1.535, -0.012], s),
                                  pau.pts[-1]], [6, 5.5, 5, 4, 2.6], bcv, superficial=True)
        pau.pair, ejv.pair = ejv, pau
        # subclavian vein beside its artery (in front of it)
        T.vein_of(sca, bcv, np.array([0.0, -0.3, 1.0]), 1.35, name='subclavianV' + nm)
        # vertebral artery and vein up the back of the neck to the skull base
        T.pairs('vertebral' + nm, 2, [sca.pts[1], M([0.04, 1.43, -0.03], s), M([0.03, 1.48, -0.036], s), M([0.028, 1.53, -0.038], s), M([0.026, 1.56, -0.035], s)],
                [3.6, 3.4, 3.3, 3.2, 3.0], sca, M([0.9, 0.0, -0.3], s), twigs=0)
        # T-008 polish: the thyrocervical trunk's three branches - inferior
        # thyroid (up and in behind the carotid to the thyroid's lower pole),
        # transverse cervical and suprascapular (out across the root of the
        # neck above the clavicle, to the trapezius and the scapula's top)
        tct = sca.dense[int(np.argmin(np.linalg.norm(sca.dense - M([0.062, 1.402, -0.006], s), axis=1)))]
        T.pairs('thyroidInf' + nm, 2, [tct, M([0.054, 1.428, -0.004], s), M([0.036, 1.44, 0.008], s), M([0.021, 1.444, 0.02], s)], [2.4, 2.2, 2.0, 1.8], sca,
                M([0.5, 0.8, 0.0], s), twigs=0)
        T.pairs('transverseCervical' + nm, 2, [tct, M([0.074, 1.424, -0.012], s), M([0.096, 1.432, -0.03], s), M([0.112, 1.432, -0.05], s)], [2.4, 2.2, 2.0, 1.8], sca,
                M([0.0, 1.0, 0.2], s), twigs=6)
        T.pairs('suprascapular' + nm, 2, [tct, M([0.08, 1.412, -0.002], s), M([0.11, 1.406, -0.02], s), M([0.132, 1.40, -0.044], s)], [2.4, 2.2, 2.0, 1.8], sca,
                M([0.0, 1.0, 0.0], s), twigs=6)
        # anterior jugular vein (superficial, front of the neck, into the
        # external jugular low in the neck; no artery of its own)
        T.V('anteriorJugular' + nm, 2, [ejv.dense[3], M([0.034, 1.405, zf(1.405, 0.034 * s) - 0.008], s), M([0.016, 1.44, zf(1.44, 0.016 * s) - 0.007], s),
                                         M([0.011, 1.485, zf(1.485, 0.011 * s) - 0.008], s)], [3.4, 3.0, 2.8, 2.4], ejv, superficial=True)
        # internal thoracic: down behind the cartilages, 1-2 cm beside the
        # breastbone, on as the superior epigastric into the belly wall
        yy = [1.392, 1.35, 1.30, 1.25, 1.21, 1.16, 1.10, 1.06]
        ita = T.pairs('internalThoracic' + nm, 2, [sca.pts[1]] + [M([0.032 if y > 1.2 else 0.04 + (1.2 - y) * 0.2, y, zf(y, 0.03 * s) - 0.026], s) for y in yy[1:]],
                      [3.0, 2.8, 2.6, 2.5, 2.3, 2.1, 2.0, 1.8], sca, M([0.9, 0.0, -0.2], s), wall=True, twigs=6)
        # anterior intercostal pairs in spaces 1-6: along the lower edge of the
        # rib above, out to the side (the front and side arcs only)
        for k in range(1, 7):
            rib = ctx['ribs'][(s, k)][::-1]  # from the junction outward
            yk = rib[0][1] - 0.012
            start = ita.dense[int(np.argmin(np.abs(ita.dense[:, 1] - yk)))]
            path = [start] + [p - Y * 0.011 - (p - np.array([0, p[1], tz(p[1], 0.5)])) * 0.03 for p in rib[::2]]
            T.pairs('intercostal%d%s' % (k, nm), 2, path, [2.0, 1.8, 1.6], ita, M([0.0, 0.9, -0.3], s), wall=True, twigs=10)
        # T-008 polish: musculophrenic, from the internal thoracic at the 6th
        # space down and out along the costal margin
        k6 = int(np.argmin(np.abs(ita.dense[:, 1] - 1.165)))
        T.pairs('musculophrenic' + nm, 2, [ita.dense[k6], M([0.075, 1.135, zf(1.135, 0.075 * s) - 0.022], s), M([0.104, 1.105, zf(1.105, 0.104 * s) - 0.024], s),
                                          M([0.124, 1.075, zf(1.075, 0.124 * s) - 0.026], s)], [2.0, 1.8, 1.6, 1.5], ita, M([0.0, 0.9, -0.3], s), wall=True, twigs=6)
        # axillary -> brachial; branches to the shoulder and the chest wall
        S, E, W = j(nm.lower() + '-shoulder'), j(nm.lower() + '-elbow'), j(nm.lower() + '-hand')
        ua = (E - S) / np.linalg.norm(E - S)
        med = np.cross(Z, ua) * s  # in the frontal plane, towards the body
        med /= np.linalg.norm(med)
        if med[0] * s > 0:
            med = -med
        fa = (W - E) / np.linalg.norm(W - E)
        medf = np.cross(Z, fa) * s
        medf /= np.linalg.norm(medf)
        if medf[0] * s > 0:
            medf = -medf
        ax_end = S + ua * 0.10 + med * 0.022 + Z * 0.006
        axa = T.A('axillary' + nm, 1, [sca.pts[-1], M([0.142, 1.388, -0.012], s), M([0.158, 1.372, -0.013], s), M([0.172, 1.35, -0.014], s), ax_end], [8, 7.6, 7.2, 7, 6.5], sca,
                  end='open', twigs=10)
        axv = T.vein_of(axa, sca.pair, Z * 0.6 + med * 0.8, 1.4)
        ta = T.pairs('thoracoacromial' + nm, 2, [axa.pts[1], M([0.15, 1.395, 0.022], s), M([0.168, 1.392, 0.036], s)], [2.6, 2.3, 2.0], axa, M([0.0, 0.8, 0.6], s),
                     wall=True, twigs=8)
        T.pairs('thoracicLat' + nm, 2, [axa.pts[2], M([0.15, 1.30, 0.0], s), M([0.148, 1.24, 0.012], s), M([0.142, 1.18, 0.02], s)], [2.6, 2.4, 2.2, 2.0], axa,
                M([0.0, 0.0, 1.0], s), wall=True, twigs=8)
        # T-008 polish: the thoracoacromial trunk's pectoral branch (down and
        # in between the pectoral muscles) and deltoid branch (out in the
        # deltopectoral groove); the subscapular on as the thoracodorsal down
        # the back of the armpit, with the circumflex scapular to the scapula
        T.pairs('pectoral' + nm, 2, [ta.pts[1], M([0.132, 1.372, zf(1.372, 0.132 * s) - 0.022], s), M([0.112, 1.335, zf(1.335, 0.112 * s) - 0.024], s),
                                    M([0.096, 1.295, zf(1.295, 0.096 * s) - 0.026], s)], [2.2, 2.0, 1.8, 1.6], ta, M([0.6, 0.6, 0.0], s), wall=True, twigs=6)
        T.pairs('deltoid' + nm, 2, [ta.pts[-1], M([0.183, 1.382, 0.034], s), M([0.196, 1.355, 0.03], s)], [2.0, 1.8, 1.6], ta, M([0.0, 0.6, 0.6], s), twigs=4)
        sub = T.pairs('subscapular' + nm, 2, [axa.pts[2], M([0.165, 1.31, -0.05], s), M([0.155, 1.25, -0.066], s)], [3.6, 3.0, 2.6], axa, M([0.0, 0.0, -1.0], s),
                      end='open', twigs=4)
        T.pairs('thoracodorsal' + nm, 2, [sub.pts[-1], M([0.15, 1.20, -0.062], s), M([0.142, 1.14, -0.052], s)], [2.4, 2.2, 2.0], sub, M([0.0, 0.0, -1.0], s), twigs=6)
        T.pairs('circumflexScap' + nm, 2, [sub.pts[1], M([0.135, 1.30, -0.078], s), M([0.112, 1.29, -0.088], s)], [2.2, 2.0, 1.8], sub, M([0.0, 1.0, 0.0], s), twigs=4)
        T.pairs('circumflexHum' + nm, 2, [axa.pts[-1], S + ua * 0.07 - Z * 0.035 - med * 0.004, S + ua * 0.065 - med * 0.03 - Z * 0.02], [2.4, 2.2, 2.0], axa,
                ua * 0.8 + Z * 0.2, twigs=0)
        # brachial along the medial side of the upper arm to the elbow's front
        bra = T.A('brachial' + nm, 1, [ax_end] + [S + ua * t * np.linalg.norm(E - S) + med * (0.024 - 0.012 * t) + Z * (0.006 + 0.008 * t) for t in (0.35, 0.6, 0.85)] +
                  [E + Z * 0.016 + med * 0.004], [5.2, 4.8, 4.6, 4.5, 4.3], axa, end='open', twigs=12)
        brv = T.vein_of(bra, axv, -med * 0.3 + Z * 0.95, 1.35)
        T.pairs('profundaBrachii' + nm, 2, [bra.pts[1], S + ua * 0.13 - Z * 0.03, S + ua * 0.22 - Z * 0.028 - med * 0.02, E - Z * 0.022 - med * 0.022 - ua * 0.01],
                [2.6, 2.4, 2.2, 2.0], bra, med * 0.5 + ua * 0.5, twigs=10)
        T.pairs('ulnarCollateral' + nm, 2, [bra.pts[3], E + med * 0.03 - ua * 0.01, E + med * 0.034 + ua * 0.01], [1.8, 1.6, 1.5], bra, Z, twigs=12)
        # radial (thumb side, forward) and ulnar (little-finger side, back) on
        # the palm side (towards the thigh), ending in the palm
        Lf = np.linalg.norm(W - E)
        rad = T.A('radial' + nm, 1, [bra.pts[-1]] + [E + fa * t * Lf + medf * 0.012 + Z * (0.014 - 0.002 * t) for t in (0.18, 0.5, 0.8, 1.0)] +
                  [W + fa * 0.035 + medf * 0.012 + Z * 0.016], [3.2, 2.8, 2.6, 2.5, 2.4, 2.2], bra, twigs=12)
        uln = T.A('ulnar' + nm, 1, [bra.pts[-1]] + [E + fa * t * Lf + medf * 0.012 - Z * (0.006 + 0.004 * t) for t in (0.18, 0.5, 0.8, 1.0)] +
                  [W + fa * 0.045 + medf * 0.012 - Z * 0.008], [3.4, 3.0, 2.8, 2.6, 2.5, 2.2], bra, twigs=6)
        T.vein_of(rad, brv, medf * 0.7 + Z * 0.3, 1.3)
        T.vein_of(uln, brv, medf * 0.7 - Z * 0.3, 1.3)
        T.pairs('recurrentRad' + nm, 2, [rad.pts[1], E - medf * 0.02 + Z * 0.012 + ua * -0.02, E - medf * 0.028 - ua * 0.05], [1.8, 1.6, 1.5], rad, Z, twigs=0)
        T.pairs('interosseous' + nm, 2, [uln.pts[1], E + fa * 0.3 * Lf, E + fa * 0.62 * Lf - medf * 0.004], [2.0, 1.8, 1.6], uln, -Z, twigs=8)
        # T-008 polish: the superficial palmar arch (the ulnar's end across the
        # palm to the radial's end) and three common palmar digital pairs to
        # the finger roots
        arch = T.pairs('palmarArch' + nm, 2, [uln.pts[-1], W + fa * 0.07 + medf * 0.012 - Z * 0.006, W + fa * 0.072 + medf * 0.012 + Z * 0.01, rad.pts[-1]],
                       [2.0, 1.9, 1.8, 1.7], uln, fa, twigs=0)
        for i, zo in enumerate((-0.016, -0.004, 0.008)):
            b0 = arch.dense[int(np.argmin(np.linalg.norm(arch.dense - (W + fa * 0.07 + medf * 0.012 + Z * zo), axis=1)))]
            T.pairs('digital%d%s' % (i, nm), 2, [b0, W + fa * 0.095 + medf * 0.01 + Z * zo, W + fa * 0.12 + medf * 0.008 + Z * zo * 1.1], [1.6, 1.5, 1.4], arch, fa,
                    twigs=0)
        # superficial veins: cephalic (thumb side, from the back of the hand to
        # the deltopectoral groove) and basilic (little-finger side, into the
        # brachial vein at mid arm); each starts in the spot of the artery that
        # ends nearest to it
        lat = -med
        cep = T.V('cephalic' + nm, 1, [axv.pts[1], M([0.15, 1.37, 0.04], s), S + ua * 0.05 + lat * 0.03 + Z * 0.03] +
                  [S + ua * t * np.linalg.norm(E - S) + lat * 0.026 + Z * 0.022 for t in (0.35, 0.7)] + [E + lat * 0.022 + Z * 0.024] +
                  [E + fa * t * Lf + Z * 0.024 - medf * 0.004 for t in (0.35, 0.7)] + [rad.pts[-1]], [6, 5.5, 5, 4.6, 4.2, 3.8, 3.4, 3.2, 2.6], axv,
                  superficial=True)
        bas = T.V('basilic' + nm, 1, [brv.pts[2], S + ua * 0.62 * np.linalg.norm(E - S) + med * 0.034, E + med * 0.034 + Z * 0.006] +
                  [E + fa * t * Lf + medf * 0.02 - Z * 0.018 for t in (0.35, 0.7)] + [uln.pts[-1]], [6, 5.5, 5, 4.2, 3.6, 2.6], brv, superficial=True)
        cep.pair = rad
        bas.pair = uln
        # T-008 polish: the median cubital vein across the front of the elbow,
        # from the cephalic below the elbow up and in to the basilic
        kb = int(np.argmin(np.linalg.norm(bas.dense - (E + med * 0.034 - ua * 0.03), axis=1)))
        kc = int(np.argmin(np.linalg.norm(cep.dense - (E + fa * 0.12 * Lf + Z * 0.024), axis=1)))
        T.V('medianCubital' + nm, 2, [bas.dense[kb], E + Z * 0.03 + fa * 0.04 * Lf, cep.dense[kc]], [3.4, 3.4, 3.4], bas, end='open', superficial=True)

        # ------------------------------------------------ legs
        Hh, K, A = j(nm.lower() + '-upper-leg'), j(nm.lower() + '-knee'), j(nm.lower() + '-ankle')
        F1, F2 = j(nm.lower() + '-foot-1'), j(nm.lower() + '-foot-2')
        th = (K - Hh) / np.linalg.norm(K - Hh)
        Lt = np.linalg.norm(K - Hh)
        sh = (A - K) / np.linalg.norm(A - K)
        Ls = np.linalg.norm(A - K)
        medl = -X * s
        inguinal = np.array([0.088 * s, 0.868, zf(0.868, 0.088 * s) - 0.028])
        cil = T.A('iliacCommon' + nm, 1, [aorta.pts[-1], M([0.032, 0.955, tz(0.955, 0.42, 0.03 * s)], s), M([0.058, 0.925, tz(0.925, 0.45, 0.058 * s)], s)],
                  [10, 9.5, 9], aorta, end='open')
        civ = T.V('iliacCommonV' + nm, 1, [ivc.pts[-1], M([0.03, 0.945, tz(0.945, 0.37, 0.03 * s)], s), M([0.056, 0.915, tz(0.915, 0.4, 0.056 * s)], s)],
                  [13, 13, 12], ivc, end='open')
        cil.pair, civ.pair = civ, cil
        eil = T.A('iliacExt' + nm, 1, [cil.pts[-1], M([0.074, 0.895, tz(0.895, 0.6, 0.074 * s)], s), inguinal], [8, 8, 8], cil, end='open')
        eiv = T.vein_of(eil, civ, medl * 0.9 - Z * 0.3, 1.4)
        T.pairs('iliacInt' + nm, 2, [cil.pts[-1], M([0.06, 0.885, -0.04], s), M([0.05, 0.85, -0.055], s)], [5, 4, 3.2], cil, medl - Z * 0.3, twigs=0)
        T.pairs('epigastricInf' + nm, 2, [eil.pts[-1] + Y * 0.004, M([0.075, 0.93, zf(0.93, 0.075 * s) - 0.016], s), M([0.066, 1.0, zf(1.0, 0.066 * s) - 0.016], s),
                                         M([0.058, 1.06, zf(1.06, 0.058 * s) - 0.016], s)], [2.4, 2.2, 2.0, 1.8], eil, medl, wall=True, twigs=0)
        fem_pts = [inguinal] + [Hh + th * t * Lt + medl * m_ + Z * f_ for t, m_, f_ in ((0.12, 0.022, 0.05), (0.38, 0.03, 0.03), (0.62, 0.03, 0.006), (0.82, 0.012, -0.022))]
        fem = T.A('femoral' + nm, 1, fem_pts, [7.5, 7.5, 7, 6.8, 6.4], eil, end='open', twigs=5)
        fev = T.vein_of(fem, eiv, medl * 0.8 - Z * 0.5, 1.35)
        pop = T.A('popliteal' + nm, 1, [fem.pts[-1], K - Z * 0.035 + medl * 0.004, K + sh * 0.09 - Z * 0.03], [6.2, 6, 5.6], fem, end='open', twigs=4)
        pov = T.vein_of(pop, fev, -medl * 0.8 - Z * 0.4, 1.35)
        ata = T.A('tibialAnt' + nm, 1, [pop.pts[-1], K + sh * 0.14 - medl * 0.008, K + sh * 0.4 * Ls - medl * 0.008 + Z * 0.016, K + sh * 0.8 * Ls - medl * 0.003 + Z * 0.024,
                                        A + Z * 0.035, F1 + Y * 0.03 - Z * 0.035, F1 + Y * 0.022 + Z * 0.0], [3.4, 3.2, 3.0, 3.0, 2.8, 2.4, 2.2], pop, twigs=5)
        pta = T.A('tibialPost' + nm, 1, [pop.pts[-1], K + sh * 0.2 * Ls - Z * 0.024 + medl * 0.006, K + sh * 0.6 * Ls - Z * 0.022 + medl * 0.012,
                                         A + medl * 0.026 - Z * 0.02, A + medl * 0.022 - Y * 0.04 + Z * 0.02, F1 + medl * 0.012 + Y * 0.012 - Z * 0.03],
                  [3.4, 3.2, 3.0, 2.8, 2.4, 2.2], pop, twigs=5)
        T.vein_of(ata, pov, medl * 0.7 + Z * 0.2, 1.3)
        T.vein_of(pta, pov, -medl * 0.6 - Z * 0.4, 1.3)
        T.pairs('peroneal' + nm, 2, [pta.pts[1], K + sh * 0.45 * Ls - Z * 0.02 - medl * 0.012, A - medl * 0.024 - Z * 0.02 + Y * 0.02], [2.6, 2.4, 2.0], pta, -medl, twigs=4)
        T.pairs('profundaFem' + nm, 2, [fem.pts[1], Hh + th * 0.2 * Lt - Z * 0.01 - medl * 0.01, Hh + th * 0.5 * Lt - Z * 0.03 - medl * 0.01,
                                        Hh + th * 0.72 * Lt - Z * 0.036 - medl * 0.008], [5, 4.6, 4.0, 3.4], fem, -medl * 0.5 - Z * 0.8, twigs=5)
        lcf = T.pairs('circumflexLat' + nm, 2, [fem.pts[1], Hh + th * 0.12 * Lt - medl * 0.03 + Z * 0.03, Hh + th * 0.3 * Lt - medl * 0.05 + Z * 0.012,
                                                Hh + th * 0.6 * Lt - medl * 0.055 + Z * 0.0], [3.6, 3.2, 2.8, 2.4], fem, Z, twigs=5)
        T.pairs('circumflexMed' + nm, 2, [fem.pts[1], Hh + th * 0.1 * Lt + medl * 0.04 - Z * 0.02, Hh + th * 0.16 * Lt + medl * 0.03 - Z * 0.05], [3.0, 2.6, 2.2], fem, Y,
                twigs=0)
        T.pairs('genicularMed' + nm, 2, [pop.pts[1], K + medl * 0.04 + Z * 0.01 - sh * 0.015, K + medl * 0.03 + Z * 0.02 + sh * 0.03], [1.8, 1.6, 1.5], pop, Y, twigs=0)
        T.pairs('genicularLat' + nm, 2, [pop.pts[1], K - medl * 0.04 + Z * 0.01 - sh * 0.015, K - medl * 0.03 + Z * 0.02 + sh * 0.03], [1.8, 1.6, 1.5], pop, Y, twigs=0)
        T.pairs('sural' + nm, 2, [pop.pts[1], K + sh * 0.12 * Ls - Z * 0.05, K + sh * 0.3 * Ls - Z * 0.058], [2.4, 2.2, 2.0], pop, medl, twigs=4)
        # great saphenous vein: from the foot's spot up the medial leg and
        # thigh into the femoral vein below the groin (superficial)
        gsv = T.V('saphenous' + nm, 1, [fev.pts[1], Hh + th * 0.15 * Lt + medl * 0.055 + Z * 0.03, Hh + th * 0.5 * Lt + medl * 0.06 + Z * 0.01,
                                        K + medl * 0.05 - Z * 0.02, K + sh * 0.4 * Ls + medl * 0.04 - Z * 0.006, A + medl * 0.03 + Z * 0.03, ata.pts[-1]],
                  [5, 4.8, 4.6, 4.2, 4.0, 3.6, 2.4], fev, superficial=True)
        gsv.pair = ata

        # ------------------------------------------------ kidneys and gut
        kc = ctx['kidneys'][0 if sideL else 1]
        hil = kc + np.array([-0.026 * s, 0.0, 0.012])
        ren = T.A('renal' + nm, 1, [aorta.dense[int(np.argmin(np.abs(aorta.dense[:, 1] - 1.078)))], (aorta.pts[3] + hil) / 2 + Y * 0.004, hil], [5, 4.6, 4.3], aorta,
                  end='open')
        renv = T.vein_of(ren, ivc, np.array([0.0, -0.2, 1.0]), 1.4)
        for i, (dy, dx) in enumerate(((0.035, 0.006), (0.0, 0.012), (-0.035, 0.006))):
            T.pairs('renalSeg%d%s' % (i, nm), 2, [hil, kc + np.array([(-0.012 + dx) * s, dy * 0.6, 0.004]), kc + np.array([(0.004 + dx) * s, dy, 0.002])],
                    [2.4, 2.0, 1.8], ren, np.array([0.0, 0.0, 1.0]), twigs=4)

    # ------------------------------------------------------------ azygos system and posterior intercostals
    # T-008 polish: the azygos vein up the right side of the spine, arching
    # forward over the right lung root into the superior vena cava; the
    # hemiazygos and accessory hemiazygos on the left, crossing behind the
    # aorta into it; posterior intercostal arteries from the descending aorta
    # in spaces 5-10, round the back along the lower edge of each rib to the
    # side, each with its vein above it into the azygos system
    from body_inner import cage_half_width

    def spine_z(y):
        return zb(y, 0.0) + 0.05

    k0 = int(np.argmin(np.abs(svc.dense[:, 1] - 1.338)))
    azy = T.V('azygos', 1, [svc.dense[k0], [-0.034, 1.352, -0.014], [-0.026, 1.345, spine_z(1.345) + 0.01], [-0.017, 1.30, spine_z(1.30)], [-0.014, 1.20, spine_z(1.20)],
                            [-0.012, 1.10, spine_z(1.10)], [-0.01, 1.01, spine_z(1.01)]], [9, 8.5, 8, 7, 6, 5, 4.5], svc)
    ka = int(np.argmin(np.abs(azy.dense[:, 1] - 1.165)))
    hemi = T.V('hemiazygos', 2, [azy.dense[ka], [0.0, 1.158, zb(1.158, 0.0) + 0.036], [0.017, 1.13, zb(1.13, 0.017) + 0.042], [0.018, 1.02, zb(1.02, 0.018) + 0.042]],
               [5, 4.6, 4.4, 4], azy)
    ka = int(np.argmin(np.abs(azy.dense[:, 1] - 1.215)))
    hemiAcc = T.V('hemiazygosAcc', 2, [azy.dense[ka], [0.0, 1.222, zb(1.222, 0.0) + 0.036], [0.017, 1.25, zb(1.25, 0.017) + 0.042], [0.019, 1.33, zb(1.33, 0.019) + 0.045]],
                  [4.4, 4.2, 4, 3.6], azy)
    for s in (1, -1):
        nm = 'L' if s > 0 else 'R'
        for k in range(5, 11):
            lat_end = ctx['ribs'][(s, k)][0]  # the rib arc's lateral end (mid-axillary)
            y_lat = float(lat_end[1])

            def ring_pt(phi, y):
                zc = 0.5 * (zf(y, 0.0) + zb(y, 0.0))
                Dv = (zc - zb(y, 0.0)) if phi > 90 else (zf(y, 0.0) - zc)
                W_ = cage_half_width(y)
                ph = math.radians(phi)
                r = 1.0 / math.sqrt((math.sin(ph) / W_) ** 2 + (math.cos(ph) / Dv) ** 2) - 0.02
                return np.array([s * math.sin(ph) * r, y, zc + math.cos(ph) * r])

            yb = y_lat + 0.03 - 0.011
            ka = int(np.argmin(np.abs(aorta.dense[:, 1] - min(yb - 0.02, 1.255))))
            path = [aorta.dense[ka]] + [ring_pt(ph, y_lat - 0.011 + 0.03 * ((ph - 90.0) / 75.0) ** 1.2) for ph in (162.0, 140.0, 118.0, 96.0)]
            pia = T.A('intercostalPost%d%s' % (k, nm), 2, path, [2.4, 2.2, 2.0, 1.8, 1.6], aorta, twigs=6)
            pia.wall = True
            pv = azy if s < 0 else (hemi if yb < 1.19 else hemiAcc)
            T.vein_of(pia, pv, Y + Z * 0.1, 1.3, name='intercostalPostV%d%s' % (k, nm))

    gut = T.A('gut', 1, [aorta.dense[int(np.argmin(np.abs(aorta.dense[:, 1] - 1.125)))], [0.0, 1.105, tz(1.105, 0.55)], [0.004, 1.075, tz(1.075, 0.68)]],
              [7, 6, 5], aorta, twigs=0)
    T.vein_of(gut, ivc, np.array([-1.0, 0.0, 0.2]), 1.4)

    # ------------------------------------------------------------ the lungs
    pulmonary(T, ctx)


def pulmonary(T, ctx):
    """Pulmonary arteries (oxygen-poor, plum) from the trunk's two cut ends
    and pulmonary veins (oxygen-rich, red) to the four cut ends: hilum,
    lobar (3 right, 2 left), about 10 segmental per lung, every segmental
    artery ending in the SAME spot as its vein inside the lung."""
    Lf, lx, ly, lz = ctx['lung']
    caps = ctx['caps']
    H = lx[1] - lx[0]
    # interior sample points at least 1.6 cm deep in the lung
    deep = min(0.016, -0.45 * float(Lf.min()))
    idx = np.argwhere(Lf < -deep)
    T.log('lung field min %.4f, sample depth %.4f, %d samples' % (Lf.min(), deep, len(idx)))
    pts = np.stack([lx[idx[:, 0]], ly[idx[:, 1]], lz[idx[:, 2]]], 1)

    def capstart(name, inset=0.003):
        c, ax, r = caps[name]
        return c - ax * inset, c + ax * 0.012, r

    lobes = {
        'R': {'hilum': np.array([-0.07, 1.29, -0.02]), 'pv': ['pvRU', 'pvRL'], 'cap': 'pulmonaryR',
              'lobar': {'upper': (np.array([-0.08, 1.36, -0.015]), 'pvRU'), 'middle': (np.array([-0.075, 1.245, 0.03]), 'pvRU'), 'lower': (np.array([-0.085, 1.20, -0.05]), 'pvRL')}},
        'L': {'hilum': np.array([0.085, 1.30, -0.03]), 'pv': ['pvLU', 'pvLL'], 'cap': 'pulmonaryL',
              'lobar': {'upper': (np.array([0.09, 1.355, -0.01]), 'pvLU'), 'lower': (np.array([0.095, 1.21, -0.05]), 'pvLL')}},
    }
    for side, spec in lobes.items():
        s = 1 if side == 'L' else -1
        mine = pts[(pts[:, 0] * s) > 0.02]
        c0, c1, r = capstart(spec['cap'])
        pa = T.add(Seg('pa%sRoot' % side, 'PA', 1, [c0, c1, spec['hilum']], [2 * r * 1000 * 1.12, 18, 17], None, end='open', s0=0.06 if side == 'L' else 0.07))
        pv_roots = {}
        for nmv in spec['pv']:
            c0, c1, r = capstart(nmv)
            tgt = spec['hilum'] + np.array([0.0, 0.025 if nmv.endswith('U') else -0.02, 0.022])
            pv_roots[nmv] = T.add(Seg(nmv + 'Root', 'PV', 1, [c0, c1, tgt], [2 * r * 1000 * 1.12, 10, 10], None, end='open', s0=0.02))
        # segment targets: farthest-point sampling in the lung (deterministic)
        n_seg = 10
        chosen = [mine[np.argmax(mine[:, 1])]]
        dmin = np.linalg.norm(mine - chosen[0], axis=1)
        for _ in range(n_seg - 1):
            k = int(np.argmax(dmin))
            chosen.append(mine[k])
            dmin = np.minimum(dmin, np.linalg.norm(mine - mine[k], axis=1))
        chosen = np.array(chosen)
        # lobar branches and the targets of each lobe (nearest lobar end)
        lob_a = {}
        lob_v = {}
        for lname, (end, pvname) in spec['lobar'].items():
            mid = (spec['hilum'] + end) / 2 + np.array([0.0, 0.0, -0.005])
            a = T.add(Seg('pa%s_%s' % (side, lname), 'PA', 1, [pa.pts[-1], mid, end], [14, 11, 9], pa, end='open'))
            vroot = pv_roots[pvname]
            vend = end + np.array([0.0, -0.012, 0.016])
            v = T.add(Seg('pv%s_%s' % (side, lname), 'PV', 1, [vroot.pts[-1], (vroot.pts[-1] + vend) / 2 + np.array([0, 0, 0.006]), vend], [13, 10, 8.5], vroot, end='open'))
            a.pair, v.pair = v, a
            lob_a[lname], lob_v[lname] = a, v
        names = list(spec['lobar'])
        ends = np.array([spec['lobar'][n][0] for n in names])
        for i, tgt in enumerate(chosen):
            lname = names[int(np.argmin(np.linalg.norm(ends - tgt, axis=1)))]
            a, v = lob_a[lname], lob_v[lname]
            # a spot about 2/3 of the way from the lobar end to the target
            spot = a.pts[-1] + (tgt - a.pts[-1]) * 0.85
            k = int(np.argmin(np.linalg.norm(a.dense - spot, axis=1)))
            # T-008 polish: a gentle arc (mid point off the chord by 8 % of it)
            ch0 = spot - a.dense[k]
            bow0 = np.cross(ch0, np.array([0.0, 0.0, 1.0]))
            bow0 = bow0 / max(np.linalg.norm(bow0), 1e-9) * 0.08 * np.linalg.norm(ch0) * (1 if i % 2 else -1)
            sa = T.add(Seg('pa%s_s%d' % (side, i), 'PA', 2, [a.dense[k], (a.dense[k] + spot) / 2 + bow0 + np.array([0, 0.004, 0]), spot], [5, 4, 3.2], a, twigs=30))
            kv = int(np.argmin(np.linalg.norm(v.dense - spot, axis=1)))
            sv = T.add(Seg('pv%s_s%d' % (side, i), 'PV', 2, [v.dense[kv], (v.dense[kv] + spot) / 2 + bow0 + np.array([0, -0.006, 0.006]), spot], [5, 4, 3.2], v))
            sa.pair, sv.pair = sv, sa
            # T-008 polish: two sub-segmental pairs from the segment's outer
            # half (a branching tree, not a brush of twigs), each artery and
            # vein ending in one shared spot deeper in the lung
            outw = spot - spec['hilum']
            outw /= max(np.linalg.norm(outw), 1e-9)
            dd = np.linalg.norm(mine - spot, axis=1)
            ring = mine[(dd > 0.022) & (dd < 0.042)]
            if len(ring) < 2:
                continue
            rel = ring - spot
            score = rel @ outw
            t1 = ring[int(np.argmax(score))]
            u1 = (t1 - spot) / np.linalg.norm(t1 - spot)
            ok = (rel / np.linalg.norm(rel, axis=1, keepdims=True)) @ u1 < 0.35
            t2 = ring[ok][int(np.argmax(score[ok]))] if ok.any() else None
            for j, (tgt, fa_) in enumerate(((t1, 0.62), (t2, 0.8))):
                if tgt is None:
                    continue
                ia = int(len(sa.dense) * fa_)
                iv = int(np.argmin(np.linalg.norm(sv.dense - sa.dense[ia], axis=1)))
                b_a, b_v = sa.dense[ia], sv.dense[iv]
                # a gentle arc (the mid point off the chord by 12 % of it)
                ch = tgt - b_a
                bow = np.cross(ch, outw)
                bow = bow / max(np.linalg.norm(bow), 1e-9) * 0.12 * np.linalg.norm(ch) * (1 if j == 0 else -1)
                ssa = T.add(Seg('pa%s_s%d_%d' % (side, i, j), 'PA', 2, [b_a, (b_a + tgt) / 2 + bow + np.array([0, 0.003, 0]), tgt], [3, 2.6, 2.2], sa, twigs=25))
                ssv = T.add(Seg('pv%s_s%d_%d' % (side, i, j), 'PV', 2, [b_v, (b_v + tgt) / 2 + bow + np.array([0, -0.004, 0.004]), tgt], [3, 2.6, 2.2], sv))
                ssa.pair, ssv.pair = ssv, ssa


def build_table(S, inner, chest, log, out_path):
    """Author, finish, pack and write the generated module."""
    from mathutils import Vector
    Fs, xs, ys, zs = S['Fs'], S['xs'], S['ys'], S['zs']
    bvh = inner['body_bvh']
    H = xs[1] - xs[0]

    def tri(P):
        g = (P - np.array([xs[0], ys[0], zs[0]])) / H
        i0 = np.clip(np.floor(g).astype(np.int64), 0, np.array(Fs.shape) - 2)
        t = np.clip(g - i0, 0, 1)
        out = np.zeros(len(P))
        for dx in (0, 1):
            for dy in (0, 1):
                for dz in (0, 1):
                    w = (t[:, 0] if dx else 1 - t[:, 0]) * (t[:, 1] if dy else 1 - t[:, 1]) * (t[:, 2] if dz else 1 - t[:, 2])
                    out += w * Fs[i0[:, 0] + dx, i0[:, 1] + dy, i0[:, 2] + dz]
        return out

    def grad(P):
        e = H * 0.5
        return np.stack([(tri(P + d) - tri(P - d)) / (2 * e) for d in np.eye(3) * e], 1)

    def inside(P, mind, fixed_first=False):
        P = P.copy()
        for _ in range(4):
            f = tri(P)
            need = f + mind  # > 0: too near the skin or outside
            g = grad(P)
            g /= np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
            mv = np.maximum(need, 0)[:, None] * g
            if fixed_first:
                mv[0] = 0
            P -= mv
        room = np.maximum(-tri(P) - mind, 0)
        return P, room

    def zf(y, x=0.0):
        r = bvh.ray_cast(Vector((x, y, 1.0)), Vector((0.0, 0.0, -1.0)))[0]
        return r.z if r is not None else 0.08

    def zb(y, x=0.0):
        r = bvh.ray_cast(Vector((x, y, -1.0)), Vector((0.0, 0.0, 1.0)))[0]
        return r.z if r is not None else -0.08

    ctx = {'J': S['J'], 'caps': inner['caps'], 'zf': zf, 'zb': zb, 'ribs': inner['ribs'], 'kidneys': inner['kidneys'], 'lung': inner['lung'], 'inside': inside}
    tree = Tree(ctx, log)
    author(tree, ctx)
    tree.finalize()
    blob = tree.pack(inner['place']['position'])
    counts = tree.counts()
    nseg = len(tree.segs)
    npts = sum(len(s.P) for s in tree.segs)
    twigs = sum(int(round(np.clip(s.twigs * arclen(s.P)[-1] * TWIG_SCALE, 0, 255))) for s in tree.segs)
    length = sum(arclen(s.P)[-1] for s in tree.segs)
    meta = {'segments': nseg, 'points': npts, 'bytes': len(blob), 'base64': int(math.ceil(len(blob) / 3) * 4), 'twigPairs': twigs,
            'trunks': sum(v for (k, t), v in counts.items() if t == 1), 'branches': sum(v for (k, t), v in counts.items() if t == 2),
            'centrelineM': round(float(length), 2), 'heart': {k: v for k, v in inner['place'].items() if k != 'vessels'}, 'source': 'tools/blender/body.py + body_tree.py (T-008)'}
    n, nb = write_module(out_path, blob, meta)
    log('vessel table: %d segments (%d trunks, %d branches), %d points, %d twig pairs, %.1f m of centreline, %d B (base64 %d) -> %s'
        % (nseg, meta['trunks'], meta['branches'], npts, twigs, length, n, nb, out_path))
    return meta
