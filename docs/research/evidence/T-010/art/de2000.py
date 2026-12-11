#!/usr/bin/env python3
"""Tissue colour difference (CIEDE2000) between two captures of the same view
(T-010 art item 5, V4-DESIGN-SPEC 4.4: dE2000 <= 3 for lining, media,
adventitia, fat, plaque core and cap, clot, blood under the V4 room light).

Usage: python3 de2000.py <before.png> <after.png> <name:x,y,w,h> [...]
Each region is averaged in linear light, then converted to CIELAB (D65) and
compared. Prints one row per region and exits 1 if any exceeds 3.
"""
import math, sys
from PIL import Image

def lin(c):
    c /= 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def mean_rgb(img, x, y, w, h):
    px = img.crop((x, y, x + w, y + h)).convert('RGB').getdata()
    n = len(px)
    return [sum(lin(p[i]) for p in px) / n for i in range(3)]

def lab(rgb):
    r, g, b = rgb
    X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047
    Y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883
    f = lambda t: t ** (1 / 3) if t > 216 / 24389 else (24389 / 27 * t + 16) / 116
    return 116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))

def de2000(a, b):
    L1, a1, b1 = a
    L2, a2, b2 = b
    C1, C2 = math.hypot(a1, b1), math.hypot(a2, b2)
    Cm = (C1 + C2) / 2
    G = 0.5 * (1 - math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)))
    a1p, a2p = a1 * (1 + G), a2 * (1 + G)
    C1p, C2p = math.hypot(a1p, b1), math.hypot(a2p, b2)
    h1 = math.degrees(math.atan2(b1, a1p)) % 360
    h2 = math.degrees(math.atan2(b2, a2p)) % 360
    dL, dC = L2 - L1, C2p - C1p
    dh = 0 if C1p * C2p == 0 else (h2 - h1 if abs(h2 - h1) <= 180 else h2 - h1 - 360 if h2 > h1 else h2 - h1 + 360)
    dH = 2 * math.sqrt(C1p * C2p) * math.sin(math.radians(dh / 2))
    Lm, Cpm = (L1 + L2) / 2, (C1p + C2p) / 2
    hm = h1 + h2 if C1p * C2p == 0 else ((h1 + h2) / 2 if abs(h1 - h2) <= 180 else (h1 + h2 + 360) / 2 if h1 + h2 < 360 else (h1 + h2 - 360) / 2)
    T = 1 - 0.17 * math.cos(math.radians(hm - 30)) + 0.24 * math.cos(math.radians(2 * hm)) + 0.32 * math.cos(math.radians(3 * hm + 6)) - 0.2 * math.cos(math.radians(4 * hm - 63))
    SL = 1 + 0.015 * (Lm - 50) ** 2 / math.sqrt(20 + (Lm - 50) ** 2)
    SC, SH = 1 + 0.045 * Cpm, 1 + 0.015 * Cpm * T
    RT = -2 * math.sqrt(Cpm ** 7 / (Cpm ** 7 + 25 ** 7)) * math.sin(math.radians(60 * math.exp(-(((hm - 275) / 25) ** 2))))
    return math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH))

if __name__ == '__main__':
    A, B = Image.open(sys.argv[1]), Image.open(sys.argv[2])
    worst = 0
    for spec in sys.argv[3:]:
        name, box = spec.split(':')
        x, y, w, h = map(int, box.split(','))
        la, lb = lab(mean_rgb(A, x, y, w, h)), lab(mean_rgb(B, x, y, w, h))
        d = de2000(la, lb)
        worst = max(worst, d)
        print(f'{name:12s} L*a*b* {la[0]:5.1f} {la[1]:5.1f} {la[2]:5.1f} -> {lb[0]:5.1f} {lb[1]:5.1f} {lb[2]:5.1f}  dE2000 {d:4.2f}')
    print(f'worst {worst:.2f} ({"PASS" if worst <= 3 else "FAIL"} <= 3)')
    sys.exit(0 if worst <= 3 else 1)
