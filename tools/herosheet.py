"""주인공 시트 남/여 그림 붙이기 (2026-12-22, 동훈님 "주인공도 새로 만들어줘 성별 고를 수 있게", "기존 스프레드를 참고하여 무기별 동작이 다 있어야").
기존 시트(act·actfx·legacy)의 장마다 자세를 길잡이로 Gemini가 새 남/여 주인공으로 다시 그린 장(장 rect 크기 PNG, <dir>/<시트>/<m|f>/<번호>.png)을
같은 장 자리(rect)에 붙여 assets/<시트>/<시트>.png(남), <시트>_f.png(여)를 만든다. 장 자리·소켓·클립은 그대로라 atlas는 손대지 않는다.
쓰기: python3 tools/herosheet.py <장 폴더> [시트...]   그다음 python3 tools/webp.py act actfx legacy
"""
import os, sys, json
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = sys.argv[1]; names = sys.argv[2:] or ['act', 'actfx', 'legacy']
for n in names:
    d = os.path.join(ROOT, 'assets', n); at = json.load(open(os.path.join(d, n + '.atlas.json')))['frames']
    base = Image.open(os.path.join(d, n + '.png')).convert('RGBA')
    for g, out in (('m', n + '.png'), ('f', n + '_f.png')):
        im = base.copy(); k = 0
        for f in at.values():
            p = os.path.join(src, n, g, f"{f['index']}.png")
            if not os.path.isfile(p): continue
            r = f['rect']; fr = Image.open(p).convert('RGBA')
            if fr.size != (r['w'], r['h']): fr = fr.resize((r['w'], r['h']))
            im.paste(fr, (r['x'], r['y'])); k += 1
        im.save(os.path.join(d, out)); print(n, g, k, '/', len(at))
