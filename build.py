"""src/ 의 조각들과 data/*.json 을 묶어 dist/gangho.html 한 파일로 만든다.
데이터 업데이트용으로 dist/gamedata.json(묶은 데이터)과 dist/gamedata-version.json(schema·rev)도 만든다."""
import os, json
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')
PARTS = ['g_gamedata.js', 'r_sheet.js', 'g_store.js', 'r_noise.js', 'r_proto_arts.js', 'g_data.js', 'g_sect.js', 'g_giyeon.js', 'g_core.js', 'g_timers.js', 'g_world.js', 'g_elev.js', 'r_props.js',
         'r_exec.js', 'g_life.js', 'g_icon.js', 'g_wpop.js', 'g_ui.js', 'g_qstar.js', 'g_quest.js', 'g_story.js', 'g_pop.js', 'r_draw1.js', 'r_atlas.js', 'r_atlas2.js', 'r_fighter.js', 'r_anim.js',
         'r_build.js', 'r_bform.js', 'r_furn.js', 'r_fx.js', 'r_brush.js', 'r_brkshow.js', 'r_elfx.js', 'r_qiflow.js', 'g_screens.js', 'g_touch.js', 'g_train.js', 'g_realm.js', 'g_create.js', 'g_realmfx.js', 'g_blade.js', 'g_bare.js', 'g_body.js', 'g_beyond.js', 'g_save.js', 'g_tomb.js', 'g_region.js', 'g_garb.js', 'g_passive.js', 'g_simbeop.js', 'g_fxcol.js', 'g_faction.js', 'g_landmark.js', 'g_province.js', 'g_height.js', 'g_stage.js', 'g_magyo.js', 'g_mara.js', 'g_magyo2.js', 'g_magyo3.js', 'g_lmmap.js', 'g_portal.js', 'g_split.js', 'g_cliff.js', 'g_hall.js', 'g_room.js', 'g_home.js', 'g_cityplan.js', 'g_city.js', 'g_gunbu.js', 'g_maeng.js', 'g_academy.js', 'g_acadside.js', 'g_bobeop.js', 'g_gyeong.js', 'g_sectmove.js', 'g_balance.js', 'g_diff.js', 'g_loot.js', 'g_amgi.js', 'g_caravan.js', 'g_ranktest.js', 'g_story2.js', 'g_story3.js', 'g_story4.js', 'g_story5.js', 'g_ruin.js', 'g_decay.js', 'g_vault.js', 'g_guard.js', 'g_mobil.js', 'g_yasu.js', 'g_aggro.js', 'g_suryeon.js', 'g_sabu.js', 'g_sbfest.js', 'g_npcdef.js', 'g_madi.js', 'g_prog.js', 'g_couple.js', 'g_rep.js', 'g_found.js', 'g_estate.js', 'g_estate2.js', 'g_kaepa.js', 'g_estate3.js', 'g_ownpop.js', 'g_housing.js', 'g_lore.js', 'g_gloss.js', 'g_brief.js', 'g_sheet.js', 'g_open.js', 'g_ult.js', 'g_fight.js', 'g_scene.js', 'g_scard.js', 'g_audio_fx.js', 'g_audio_score.js', 'g_audio.js', 'g_terrain.js', 'g_season.js', 'g_vista.js', 'g_edge.js', 'g_facing.js', 'g_npcpaint.js', 'g_beast.js', 'g_cave.js', 'g_imagok.js', 'g_magyo4.js', 'g_gyc.js', 'g_intel.js', 'g_gyclue.js', 'g_gytrack.js', 'g_sflow.js', 'g_mgrec.js', 'g_entry.js', 'g_lane.js', 'g_shape.js', 'g_artbal.js', 'g_tcard.js', 'g_magi.js', 'g_mkmat.js', 'g_chamo.js', 'g_remnant.js', 'g_kyul.js', 'g_past.js', 'g_ending.js', 'g_samun.js', 'g_dang.js', 'g_naesang.js', 'g_pyoflag.js', 'g_sectfx.js', 'g_pursue.js', 'g_tower.js', 'g_jongnam.js', 'g_sapa.js', 'g_sectmap.js', 'g_sgrow.js', 'g_hugi.js', 'g_hugi2.js', 'g_hwadu.js', 'g_pgw.js', 'g_mkguide.js', 'g_wund.js', 'g_danger.js', 'g_plate.js', 'g_read.js', 'g_crash.js', 'g_power.js', 'g_hitch.js', 'g_loading.js', 'g_tcshow.js', 'g_lintone.js', 'g_warp.js', 'g_maehwa.js', 'g_reach.js', 'g_draw.js', 'g_uipaint.js']
rd = lambda p: open(os.path.join(SRC, p), encoding='utf8').read()
# 2026-11-20: 줄 전체가 // 설명인 줄은 빈 줄로 바꿔 싣는다 (약 340KB, 게임 파일 6MB 한도). 줄 수는 그대로라 오류 줄 번호·뷰어 파일 대응이 맞다
import re as _re0
_cmt = _re0.compile(r'^[ \t]*//.*$', _re0.M)
js = '\n'.join(_cmt.sub('', rd(p)) for p in PARTS)

# 2026-11-12: 조각들이 한 스크립트로 이어지므로 같은 이름 function·var 선언은 뒤의 것이 앞의 것을 말없이 덮는다 (hgSpot 사고). 맨 앞 칸 이름이 겹치면 멈춘다.
# const·let·class 겹침은 브라우저가 문법 오류로 바로 멈추므로 여기서 보지 않는다 (일꾼 소스 같은 템플릿 글자 속 const를 잘못 잡지 않게)
import re as _re
_decl = _re.compile(r'^(?:async\s+)?(?:function\*?|var)\s+([A-Za-z_$][\w$]*)', _re.M)
_seen = {}
for p_ in PARTS:
    for m_ in _decl.finditer(rd(p_)):
        n_ = m_.group(1)
        if n_ in _seen:
            raise SystemExit(f'전역 이름 {n_} 가 {_seen[n_]} 와 {p_} 에 둘 다 선언되어 있습니다 (뒤의 것이 앞의 것을 덮습니다)')
        _seen[n_] = p_
os.makedirs(os.path.join(ROOT, 'dist'), exist_ok=True)

# data/*.json: 표 이름이 겹치면 멈춘다. meta.json 은 _meta 로 들어간다
DATA = os.path.join(ROOT, 'data')
gd = {'_meta': json.load(open(os.path.join(DATA, 'meta.json'), encoding='utf8'))}
for f in sorted(os.listdir(DATA)):
    if not f.endswith('.json') or f == 'meta.json':
        continue
    for k, v in json.load(open(os.path.join(DATA, f), encoding='utf8')).items():
        if k in gd:
            raise SystemExit(f'data/{f}: {k} 가 다른 데이터 파일에도 있습니다')
        gd[k] = v
packed = json.dumps(gd, ensure_ascii=False, separators=(',', ':'))
open(os.path.join(ROOT, 'dist', 'gamedata.json'), 'w', encoding='utf8').write(packed)
open(os.path.join(ROOT, 'dist', 'gamedata-version.json'), 'w', encoding='utf8').write(json.dumps({'schema': gd['_meta']['schema'], 'rev': gd['_meta']['rev']}))

# assets/<이름>/<이름>.atlas.json + .clips.json + .png → 시트 묶음 (v123, 핸드오프 포맷). 이미지는 pack_image로 묶는다
# 13비트를 ASCII 두 글자로 담는다. script 원문이므로 '<'와 줄바꿈은 쓰지 않는다.
# 마지막 묶음의 여백은 r_sheet.js에서 원본 바이트 수로 잘라낸다.
_digits = ''.join(chr(n) for n in range(33, 127) if n != 60)
_pairs = [_digits[i // 91] + _digits[i % 91] for i in range(8192)]

def pack_image(path, mime):
    with open(path, 'rb') as f:
        raw = f.read()
    parts = []
    for pos in range(0, len(raw), 13):
        block = int.from_bytes(raw[pos:pos+13], 'little')
        parts.extend(_pairs[(block >> shift) & 8191] for shift in range(0, 104, 13))
    return f'{mime}:{len(raw)}:' + ''.join(parts)

ASSETS = os.path.join(ROOT, 'assets')
sheets = {}
SKIP_SHEETS = {'wuxia'}   # v166: assets/act가 대신 그린다. wuxia는 act 소켓의 원본(tools/actsheet.py)으로만 남긴다
if os.path.isdir(ASSETS):
    for name in sorted(os.listdir(ASSETS)):
        d = os.path.join(ASSETS, name)
        if name in SKIP_SHEETS:
            continue
        aj = os.path.join(d, name + '.atlas.json')
        if not os.path.isfile(aj):
            continue
        atlas = json.load(open(aj, encoding='utf8'))
        clips = json.load(open(os.path.join(d, name + '.clips.json'), encoding='utf8'))['clips']
        # v225: tools/webp.py가 만든 무손실 .webp가 있으면 그것을 넣는다 (픽셀은 PNG와 같다)
        wp = os.path.join(d, name + '.webp')
        mime, src_img = ('webp', wp) if os.path.isfile(wp) else ('png', os.path.join(d, name + '.png'))
        png = pack_image(src_img, mime)
        frames = [None] * len(atlas['frames'])
        for fn, f in atlas['frames'].items():
            r, o, ss, pv = f['rect'], f['offset'], f['sourceSize'], f['pivot']
            frames[f['index']] = {'r': [r['x'], r['y'], r['w'], r['h']], 'o': [o['x'], o['y']], 's': [ss['w'], ss['h']], 'pv': [pv['x'], pv['y']],
                                  'sk': {k['name']: [k['x'], k['y']] for k in f.get('sockets', [])}}
            if 'charRect' in f:
                c = f['charRect']; frames[f['index']]['cb'] = [c['x'], c['y'], c['w'], c['h']]
        assert all(frames), f'assets/{name}: index 가 비었습니다'
        # 2026-12-22 여자 주인공: 같은 장 자리(rect)에 그린 <이름>_f.webp(.png)가 있으면 imgF로 싣는다 (성별이 '여'일 때만 연다, r_sheet.js heroSexSync)
        fw = os.path.join(d, name + '_f.webp'); fp = os.path.join(d, name + '_f.png'); imgF = None
        if os.path.isfile(fw) or os.path.isfile(fp):
            fm, ff = ('webp', fw) if os.path.isfile(fw) else ('png', fp); imgF = pack_image(ff, fm)
        sheets[name] = {'img': png, 'frames': frames, **({'imgF': imgF} if imgF else {}),
                        'clips': {k: {'f': v['frames'], 'fps': v.get('fps', 10), 'loop': v.get('loop', False), **({'ms': v['ms']} if 'ms' in v else {})} for k, v in clips.items()}}
# 그림 글은 장 표와 떼어 시트마다 script 하나로 (2026-12-23): 한글이 섞인 7MB 한 덩이는 브라우저가 글자마다 두 바이트로 쥐고, 풀 때 한 벌 더 만든다
sheet_js = ''.join('<script class="sh" data-k="%s" type="text/plain">%s</script>' % (n + ('_f' if k == 'imgF' else ''), v.pop(k))
                   for n, v in sheets.items() for k in ('img', 'imgF') if k in v)
sheets_js = json.dumps(sheets, ensure_ascii=False, separators=(',', ':'))
# 2026-12-22 고화질 시안: assets/paint/*.webp (Gemini로 만든 원경·바닥 질감·전각·벚나무 그림) → 이름: data URI (g_vista.js PAINT)
PD = os.path.join(ASSETS, 'paint')
paint = {f[:-5]: pack_image(os.path.join(PD, f), 'webp')
         for f in sorted(os.listdir(PD)) if f.endswith('.webp')} if os.path.isdir(PD) else {}
# 그림마다 script 하나: 2MB 넘는 글 한 덩이로 실으면 브라우저가 풀 때 메모리를 20MB쯤 더 쥔다 (2026-12-23)
paint_js = ''.join('<script class="pt" data-k="%s" type="text/plain">%s</script>' % kv for kv in sorted(paint.items()))

head = rd('g_head.html')
assert head.rstrip().endswith('<script>')
head = head.rstrip()[:-len('<script>')]
html = (head + '<script id="gamedata" type="application/json">' + packed.replace('</', '<\\/') + '</script>\n'
        + '<script id="sheets" type="application/json">' + sheets_js.replace('</', '<\\/') + '</script>\n'
        + sheet_js + paint_js + '\n<script>\n'
        + js + '\n</script>\n</body></html>\n')
open(os.path.join(ROOT, 'dist', 'gangho.html'), 'w', encoding='utf8').write(html)

# 이펙트 뷰어 (2026-10-21): 같은 게임 코드에 src/fxview.js 를 붙이고 무관 없이 시작한다
ACAD = 'const ACAD_OFF=/[?&#]noacad/.test(location.href);'
assert html.count(ACAD) == 1, 'g_academy.js 의 ACAD_OFF 줄이 바뀌었습니다 (fxview 빌드)'
tail = '\n</script>\n</body></html>\n'
assert html.endswith(tail)
# 실시간 수정 (2026-10-22): 뷰어 안에서 Claude가 게임 함수를 바꿔 끼울 수 있게, 맨 앞 칸의 const 함수만 var 로 연다 (줄 수·동작은 그대로)
import re
fv_js = re.sub(r'^const ([A-Za-z_$][\w$]*)=(?=\(|async\b|function\b|[A-Za-z_$][\w$]*=>)', r'var \1=', js, flags=re.M)
assert html.count(js) == 1
fv = html.replace(js, fv_js).replace(ACAD, 'const ACAD_OFF=true;').replace('<title>', '<title>이펙트 뷰어 · ', 1)
# 조각 파일마다 시작 줄 (스크립트 본문 기준, 맨 앞 빈 줄 다음이 1줄)과 데이터 표 → 파일 이름. Claude가 고친 곳을 저장소 파일로 되짚는다
starts, ln = [], 2
for p_ in PARTS:
    starts.append([p_, ln]); ln += rd(p_).count('\n') + 1
dfiles = {k: f for f in sorted(os.listdir(DATA)) if f.endswith('.json') and f != 'meta.json' for k in json.load(open(os.path.join(DATA, f), encoding='utf8'))}
fv = (fv[:-len(tail)] + '\nconst FXV_FILES=' + json.dumps(starts) + ',FXV_DATA=' + json.dumps(dfiles, ensure_ascii=False) + ';\n'
      + rd('fxview.js') + '\n' + rd('fxview_ai.js') + tail)
open(os.path.join(ROOT, 'dist', 'fxview.html'), 'w', encoding='utf8').write(fv)
print('dist/gangho.html', len(html), 'chars ·', len(gd) - 1, 'data tables, data rev', gd['_meta']['rev'], '· sheets', ', '.join(f'{k} {len(v["frames"])}장' for k, v in sheets.items()))
