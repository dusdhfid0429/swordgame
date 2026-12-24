#!/usr/bin/env python3
"""짐승 그림 8종을 잘라 종마다 한 줄(8장)씩 assets/paint/an_이름.webp로 싣는다. 쓰기: python3 tools/beastsheet.py 원본폴더
원본: beast_{wolf_tiger,bear_boar,horse_deer,sheep_rabbit}_raw.png (1024×1024, 초록 바탕 4×4칸, 한 종에 여덟 칸).
장 순서: 0 서기, 1·2 걷기, 3~5 달리기, 6·7 덤비기(움츠림·덮침) 또는 풀 뜯기·두리번. 끝에 g_beast.js BPT 표에 넣을 [칸 너비, 칸 높이, 발 x, 발 y, 선 몸길이]를 찍는다."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as N

# 이름: (원본, 여덟 칸의 번호, 서 있을 때 화면 키 px). 그림은 그 두 배로 싣는다. 늑대는 덮치는 장이 없어 가장 길게 뻗은 장(6)을 쓴다
SP = {'wolf': ('wolf_tiger', [0, 1, 2, 3, 4, 5, 6, 5], 42), 'tiger': ('wolf_tiger', list(range(8, 16)), 54),
      'bear': ('bear_boar', list(range(8)), 56), 'boar': ('bear_boar', list(range(8, 16)), 42),
      'horse': ('horse_deer', list(range(8)), 82), 'deer': ('horse_deer', list(range(8, 16)), 68),
      'sheep': ('sheep_rabbit', list(range(8)), 40), 'rabbit': ('sheep_rabbit', list(range(8, 16)), 24)}
C = 256


def taper(a, n=22):
    """칸 왼쪽 끝에 닿아 반듯하게 잘린 꼬리·발끝을 뾰족하게 모은다"""
    on = np.where((a > .4).any(0))[0]
    if not len(on) or on[0] > 4:
        return a
    a = a.copy()
    x0 = on[0]
    ys = np.where(a[:, x0:x0 + 3].max(1) > .4)[0]
    lo, hi = ys.min() - 12, ys.max() + 12   # 잘린 자리 언저리만
    for c in range(n):
        y = np.arange(a.shape[0])
        col = np.where((a[:, x0 + c] > .4) & (y >= lo) & (y <= hi))[0]
        if len(col):
            mid, half = col.mean() + (1 - c / n) * 2, (np.ptp(col) + 1) / 2 * (c / n) ** .6
            a[:, x0 + c] = np.where((y >= lo) & (y <= hi), a[:, x0 + c] * np.clip(half - np.abs(y - mid) + .5, 0, 1), a[:, x0 + c])
    return a


def cell(im, i):
    d = 4
    x = np.asarray(im.crop((i % 4 * C + d, i // 4 * C + d, i % 4 * C + C - d, i // 4 * C + C - d))).astype(float)
    m = np.maximum(x[..., 0], x[..., 2])
    a = 1 - np.clip((x[..., 1] - m - 30) / 120, 0, 1)
    lab, n = N.label(a > .4)
    big = 1 + int(np.argmax(N.sum(a > .4, lab, range(1, n + 1))))   # 가장 큰 덩이 = 짐승 (칸 줄과 아래 글자는 버린다)
    a = np.where(N.binary_dilation(lab == big, iterations=2), a, 0)
    x[..., 1] = np.minimum(x[..., 1], m + 4)   # 가장자리 초록물
    a = taper(a)
    a = taper(a[:, ::-1])[:, ::-1]
    return np.dstack([x, a * 255]).clip(0, 255).astype('uint8')


for name, (f, ids, tall) in SP.items():
    im = Image.open(f'{sys.argv[1]}/beast_{f}_raw.png').convert('RGB')
    F = [cell(im, i) for i in ids]
    box = [np.where(q[..., 3] > 90) for q in F]
    base = [b[0].max() for b in box]
    k = tall * 2 / (base[0] - box[0][0].min() + 1)
    foot = []
    for n in range(8):
        lift = max(0, base[0] - base[n]) if n in (3, 4, 5) else 0   # 달리는 장은 땅에서 뜬 만큼 남긴다
        foot.append((F[n][..., 3].astype(float).sum(0) @ np.arange(F[n].shape[1]) / F[n][..., 3].sum(), base[n] + min(lift, 16) + 1))
    L = max(foot[n][0] - box[n][1].min() for n in range(8)) + 3
    R = max(box[n][1].max() - foot[n][0] for n in range(8)) + 3
    U = max(foot[n][1] - box[n][0].min() for n in range(8)) + 3
    w, h = int(np.ceil((L + R) * k)), int(np.ceil((U + 3) * k))
    out = Image.new('RGBA', (w * 8, h))
    for n in range(8):
        q = Image.fromarray(F[n], 'RGBA').convert('RGBa')
        x0, y0 = foot[n][0] - L, foot[n][1] - U
        out.paste(q.transform((w, h), Image.AFFINE, (1 / k, 0, x0, 0, 1 / k, y0), Image.BICUBIC).convert('RGBA'), (n * w, 0))
    out.save(f'assets/paint/an_{name}.webp', quality=78, alpha_quality=80, method=6)
    print(f'{name}:[{w},{h},{round(L * k)},{round(U * k)},{round(np.ptp(box[0][1]) * k / 2)}]')
