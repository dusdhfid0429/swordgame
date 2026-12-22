#!/usr/bin/env python3
"""붓 질감 원본(3×3 흑백 격자, 1200²) → assets/paint/brush.webp (r_brush.js BRC 자리).
쓰는 법: python3 tools/brushsheet.py 원본.png
반달 셋(검 얇게·도 두껍게·회전 길게)은 원본 반달을 곧게 편 뒤, 머리가 각도 0에 오는 고리 조각으로 다시 감는다."""
import sys
import numpy as np
from PIL import Image
G = Image.open(sys.argv[1]).convert('L').resize((1200, 1200)); a = np.asarray(G).astype(float)


def samp(m, x, y):
    x = np.clip(x, 0, m.shape[1] - 1.001); y = np.clip(y, 0, m.shape[0] - 1.001); i = x.astype(int); j = y.astype(int); fx = x - i; fy = y - j
    return (m[j, i] * (1 - fx) + m[j, i + 1] * fx) * (1 - fy) + (m[j + 1, i] * (1 - fx) + m[j + 1, i + 1] * fx) * fy


# 펴기: 가로 u = 꼬리(오른쪽 위 끝) → 가장 두꺼운 왼쪽, 세로 v = 바깥 → 안쪽
U, V = np.meshgrid(np.linspace(0, 1, 1024), np.linspace(0, 1, 256)); th = np.radians(-42 - 138 * U); r = 168 - 98 * V
strip = samp(a, 212 + np.cos(th) * r, 200 + np.sin(th) * r)
q = np.clip((U - .8) / .2, 0, 1); strip *= np.clip((np.sqrt(1 - q * q) * .85 - V) / .06 + .5, 0, 1)   # 머리 쪽을 둥글게 여민다


def arc(span, T, n=192, ss=3):
    N = n * ss; y, x = np.mgrid[0:N, 0:N]; x = (x + .5) / N * 2 - 1; y = (y + .5) / N * 2 - 1
    r = np.hypot(x, y) / .95; t = np.arctan2(y, x); t = np.where(t > .02, t - 2 * np.pi, t); u = 1 + t / span; v = (1 - r) / T
    m = np.where((u >= 0) & (u <= 1) & (v >= 0) & (v <= 1), samp(strip, np.clip(u, 0, 1) * 1023, np.clip(v, 0, 1) * 255), 0)
    return Image.fromarray(m.clip(0, 255).astype(np.uint8)).resize((n, n), Image.BOX)


def cell(cx, cy, x0, y0, x1, y1, w, h):
    return G.crop((cx * 400 + x0, cy * 400 + y0, cx * 400 + x1, cy * 400 + y1)).resize((w, h), Image.LANCZOS)


S = Image.new('L', (640, 512), 0)
for im, at in [(arc(2.5, .2), (0, 0)), (arc(2.5, .38), (192, 0)), (arc(5.4, .2), (384, 0)),
               (cell(2, 0, 24, 120, 372, 280, 256, 64), (0, 192)), (cell(1, 0, 14, 164, 382, 236, 256, 64), (256, 192)),
               (cell(1, 1, 32, 32, 368, 368, 128, 128), (0, 256)), (cell(0, 1, 36, 36, 364, 364, 128, 128), (128, 256)), (cell(2, 1, 44, 44, 356, 364, 128, 128), (256, 256)),
               (cell(0, 2, 84, 14, 316, 374, 128, 128), (384, 256)), (cell(1, 2, 30, 50, 370, 350, 128, 128), (512, 256)), (cell(0, 0, 34, 22, 364, 378, 128, 128), (256, 384)),
               (cell(2, 2, 20, 90, 380, 310, 256, 64), (0, 384))]:
    S.paste(im, at)
x = np.asarray(S).astype(int); x = np.where(x < 14, 0, x)
Image.fromarray(x.astype(np.uint8)).convert('RGB').save('assets/paint/brush.webp', quality=84, method=6)
