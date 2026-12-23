#!/usr/bin/env python3
"""행낭 장착 칸 뒤 캐릭터 음영(남·여) 한 장. 쓰기: python3 tools/dollsheet.py 원본.png → assets/paint/doll.webp
원본은 초록 바탕에 두 사람(왼쪽 남, 오른쪽 여). 칸 하나 = 원본 380×970, 몸 가운데가 칸 가운데."""
import sys
import numpy as np
from PIL import Image

W, H = 240, 612
src = Image.open(sys.argv[1]).convert('RGB'); out = Image.new('RGBA', (W * 2, H))
for i, cx in enumerate((270, 770)):
    x = np.asarray(src.crop((cx - 190, 30, cx + 190, 1000))).astype(float); m = np.maximum(x[..., 0], x[..., 2])
    a = 1 - np.clip((x[..., 1] - m - 12) / 200, 0, 1); a = np.where(a < .12, 0, a)
    x[..., 1] = np.minimum(x[..., 1], m + 6); x = np.dstack([x, a * 255]).clip(0, 255)
    out.paste(Image.fromarray(x.astype('uint8'), 'RGBA').resize((W, H), Image.LANCZOS), (i * W, 0))
out.save('assets/paint/doll.webp', quality=80, alpha_quality=85, method=6)
