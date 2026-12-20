"""콘텐츠별 기술 설계 문서(TDD, docs/tdd/*.md)를 코드와 맞춘다.

  python3 tools/tdd.py           각 문서의 '코드 지도' 칸(자동 칸)을 지금 코드로 다시 쓴다
  python3 tools/tdd.py --check   검사만 한다 (CI). 아래 중 하나라도 걸리면 exit 1
     - src/*.js · data/*.json · tests/t*.js 가운데 어느 문서에도 적히지 않은 파일이 있다 (새 파일은 맡을 문서에 적을 것)
     - 문서 머리(front matter)에 적힌 파일이 없다 (지우거나 이름을 바꾼 뒤 문서를 안 고침)
     - 설치 빌드(dist/*.html, dist/gamedata.json)에 TDD 문서 글이 들어갔다
    자동 칸이 코드와 다르면 알리기만 한다 (실패 아님). 고치려면 인자 없이 한 번 돌린다.

문서 머리 모양 (docs/tdd/README.md '문서 틀'):
  ---
  title: 무관
  src: [g_academy.js]          # src/ 안 파일
  data: [academy.json]         # data/ 안 파일
  tests: [t85_academy.js]      # tests/ 안 파일
  etc: [build.py, android/]    # 그 밖에 이 콘텐츠가 맡는 파일·폴더 (있는지만 본다)
  ---
같은 파일을 두 문서가 같이 적어도 된다 (먼저 적은 문서가 주인, 뒤 문서는 '함께 보는 파일').
"""
import os, re, sys, json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TDD = os.path.join(ROOT, 'docs', 'tdd')
MARK = 'TDD-DOC-NOT-IN-BUILD'          # README에 있는 표식. 빌드 결과에 이 글이 보이면 문서가 새어 들어간 것
A0, A1 = '<!-- 코드 지도: tools/tdd.py가 쓴다. 손으로 고치지 말 것 -->', '<!-- 코드 지도 끝 -->'

rd = lambda p: open(p, encoding='utf8').read()


def front(text):
    m = re.match(r'---\n(.*?)\n---\n', text, re.S)
    if not m:
        return None, text
    meta = {}
    for line in m.group(1).splitlines():
        k, _, v = line.partition(':')
        v = v.split('#')[0].strip()
        if v.startswith('['):
            meta[k.strip()] = [x.strip() for x in v.strip('[]').split(',') if x.strip()]
        else:
            meta[k.strip()] = v
    return meta, text


def docs():
    out = []
    for f in sorted(os.listdir(TDD)):
        if f.endswith('.md') and f != 'README.md':
            meta, text = front(rd(os.path.join(TDD, f)))
            if meta is not None:
                out.append((f, meta, text))
    return out


# ---- 코드에서 읽어 내는 것 ----
DECL = re.compile(r'^(?:async\s+)?function\*?\s+([A-Za-z_$][\w$]*)|^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>', re.M)
HOOK_ON = re.compile(r"\bhook\('([A-Za-z]+)'")
HOOK_RUN = re.compile(r"\brunHooks\('([A-Za-z]+)'")
TIMER = re.compile(r"\btimer(?:Field)?\(\s*(?:\{\s*id\s*:\s*)?'([\w-]+)'")
GDUSE = re.compile(r'\bGD\.([A-Z_][A-Z0-9_]*)')
STATE = re.compile(r'\b([PG])\.([A-Za-z_$][\w$]*)\s*(?:=(?!=)|\+=|-=|\|\|=|\?\?=|\+\+|--)')


def head_line(src):
    for line in src.splitlines()[:6]:
        s = line.strip()
        if s.startswith('//'):
            s = s.strip('/ =-').strip()
            if s:
                return s[:110]
    return ''


def table_owner():
    own = {}
    for f in sorted(os.listdir(os.path.join(ROOT, 'data'))):
        if f.endswith('.json'):
            for k in json.load(open(os.path.join(ROOT, 'data', f), encoding='utf8')):
                own[k] = f
    return own


def code_map(meta, owner):
    srcs = meta.get('src', [])
    L = [A0, '', '## 코드 지도 (자동)', '']
    if srcs:
        L += ['| 파일 | 줄 | 첫 줄 설명 |', '|---|---|---|']
        texts = {}
        for s in srcs:
            p = os.path.join(ROOT, 'src', s)
            if not os.path.isfile(p):
                L.append(f'| `src/{s}` | - | (파일 없음) |'); continue
            t = rd(p); texts[s] = t
            L.append(f'| `src/{s}` | {t.count(chr(10)) + 1} | {head_line(t).replace("|", "/")} |')
        L.append('')
        for s, t in texts.items():
            names = [a or b for a, b in DECL.findall(t)]
            ons, runs = sorted(set(HOOK_ON.findall(t))), sorted(set(HOOK_RUN.findall(t)))
            tms = sorted(set(TIMER.findall(t)))
            gds = sorted(set(GDUSE.findall(t)))
            st = sorted({f'{a}.{b}' for a, b in STATE.findall(t)})
            L.append(f'### `src/{s}`')
            if names:
                L.append(f'- 전역 함수 {len(names)}개: ' + ' · '.join(f'`{n}`' for n in names))
            if ons:
                L.append('- 거는 훅: ' + ' · '.join(f'`{h}`' for h in ons))
            if runs:
                L.append('- 부르는 훅: ' + ' · '.join(f'`{h}`' for h in runs))
            if tms:
                L.append('- 시간 타이머: ' + ' · '.join(f'`{h}`' for h in tms))
            if gds:
                L.append('- 읽는 데이터 표: ' + ' · '.join(f'`{g}`' + (f'({owner[g]})' if g in owner else '') for g in gds))
            if st:
                L.append('- 바꾸는 상태: ' + ' · '.join(f'`{x}`' for x in st))
            L.append('')
    if meta.get('data'):
        L.append('### 데이터 파일')
        for d in meta['data']:
            p = os.path.join(ROOT, 'data', d)
            keys = [k for k in json.load(open(p, encoding='utf8')) if not k.startswith('_')] if os.path.isfile(p) else ['(파일 없음)']
            L.append(f'- `data/{d}`: ' + ' · '.join(f'`{k}`' for k in keys))
        L.append('')
    if meta.get('tests'):
        L.append('### 테스트')
        L.append(' · '.join(f'`tests/{t}`' for t in meta['tests']) + '  ')
        L.append('돌리기: `node tests/run.js ' + ' '.join(re.sub(r'\.js$', '', t) for t in meta['tests'][:6]) + '`')
        L.append('')
    if meta.get('etc'):
        L.append('### 그 밖의 파일')
        L.append(' · '.join(f'`{e}`' for e in meta['etc']))
        L.append('')
    L.append(A1)
    return '\n'.join(L)


def with_map(text, cm):
    if A0 in text and A1 in text:
        a, b = text.index(A0), text.index(A1) + len(A1)
        return text[:a] + cm + text[b:]
    return text.rstrip('\n') + '\n\n' + cm + '\n'


def check(ds):
    bad = []
    seen = {'src': set(), 'data': set(), 'tests': set()}
    for f, meta, _ in ds:
        for kind in ('src', 'data', 'tests'):
            for x in meta.get(kind, []):
                seen[kind].add(x)
                if not os.path.exists(os.path.join(ROOT, kind, x)):
                    bad.append(f'{f}: {kind}/{x} 가 없습니다 (파일을 지우거나 옮겼으면 문서 머리를 고치세요)')
        for e in meta.get('etc', []):
            if not os.path.exists(os.path.join(ROOT, e)):
                bad.append(f'{f}: {e} 가 없습니다')
    want = {'src': [x for x in os.listdir(os.path.join(ROOT, 'src')) if x.endswith(('.js', '.html'))],
            'data': [x for x in os.listdir(os.path.join(ROOT, 'data')) if x.endswith('.json')],
            'tests': [x for x in os.listdir(os.path.join(ROOT, 'tests')) if re.match(r't\d+.*\.js$', x)]}
    for kind, files in want.items():
        for x in sorted(files):
            if x not in seen[kind]:
                bad.append(f'{kind}/{x} 를 맡은 TDD 문서가 없습니다 → docs/tdd/ 에서 맞는 문서 머리의 {kind}: 에 넣으세요 (없으면 새 문서)')
    dist = os.path.join(ROOT, 'dist')
    if os.path.isdir(dist):
        for x in os.listdir(dist):
            if x.endswith(('.html', '.json')) and MARK in rd(os.path.join(dist, x)):
                bad.append(f'dist/{x} 에 TDD 문서가 들어갔습니다 (설치 빌드에는 넣지 않습니다)')
    return bad


def main():
    ds = docs()
    owner = table_owner()
    stale = []
    for f, meta, text in ds:
        new = with_map(text, code_map(meta, owner))
        if new != text:
            stale.append(f)
            if '--check' not in sys.argv:
                open(os.path.join(TDD, f), 'w', encoding='utf8').write(new)
    if '--check' in sys.argv:
        bad = check(ds)
        for s in stale:
            print(f'알림: docs/tdd/{s} 의 코드 지도가 코드와 다릅니다 (python3 tools/tdd.py 로 다시 쓰기)')
        for b in bad:
            print('실패:', b)
        print(f'TDD 문서 {len(ds)}개 검사: 실패 {len(bad)}, 코드 지도 다름 {len(stale)}')
        sys.exit(1 if bad else 0)
    print(f'TDD 문서 {len(ds)}개 중 {len(stale)}개의 코드 지도를 다시 썼습니다')


if __name__ == '__main__':
    main()
