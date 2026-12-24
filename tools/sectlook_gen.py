# v248 문파 특색 본산: 세가 집안마다 배치 (사용자 2026-11-11 '2번으로 진행해')
# 이 스크립트가 data/sectmap.json 의 SECTMAP.look[문파 id]·look.clan 을 다시 쓴다. 손으로 고치지 말고 여기서 고친 뒤 돌린다:
#   python3 tools/sectlook_gen.py
# 맵 40×40, 길은 아래 가운데(x 20·21)로 들어와 마당 아랫줄(yard[3])에 닿는다. 담(jwall)은 마당을 두르고, 길이 닿는 곳에 문루(gatehouse, 가운데 두 칸은 지나간다).
# 건물 k 는 data/sectmap.json kinds 의 전각 종류(사람·층), form 은 r_bform.js 형태. 문 칸 = (x+w//2, y+h) 는 비워 둔다.
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, 'data', 'sectmap.json')

# topX = 후산으로 올라가는 길 칸. 층 높은 장문전 뒤(왼쪽 위)에 두면 출입구가 건물에 가려진다 → 오른쪽 전각들 옆 빈 하늘 쪽 (2026-12-24)
def ring(yd, gaps=()):  # 마당을 두르는 담: 위는 yard[1]-1, 아래는 yard[3] (문루 줄)
    return {"r": [yd[0]-1, yd[1]-1, yd[2]+1, yd[3]], "k": "jwall", "gaps": [list(g) for g in gaps]}
def wall(x0, y0, x1, y1, gaps=()):  # 안담 한 줄
    return {"r": [x0, y0, x1, y1], "k": "jwall", "gaps": [list(g) for g in gaps]}
def gate(yd, **o):
    return dict({"k": "dorm", "x": 19, "y": yd[3], "w": 4, "h": 1, "form": "gatehouse", "pass": [20, 21]}, **o)
def B(k, x, y, w, h, **o):
    return dict({"k": k, "x": x, "y": y, "w": w, "h": h}, **o)
def G(k, x, y, w, h, **o):  # 맞배 기와집채
    return B(k, x, y, w, h, form="giwa", **o)
def pts(kind, *xy):
    return [[x, y, kind] for x, y in xy]
def grid(kind, xs, ys):
    return [[x, y, kind] for x in xs for y in ys]

# ---------------- 남궁세가: 창궁(蒼穹) 대칭 사합원, 검 걸이 늘어선 안마당, 후산 검총 ----------------
def namgung():
    hq_y = [7, 4, 33, 25]
    hq = {"yard": hq_y, "topX": 26, "builds": [
        B("main", 17, 5, 6, 4, fl=3, door=1, kind="temple"),
        G("elders", 9, 10, 3, 6, fl=1, door=1), G("law", 28, 10, 3, 6, door=1),
        B("bell", 11, 20, 2, 2, fl=2), B("drum", 27, 20, 2, 2, fl=2), gate(hq_y)],
        "fence": [ring(hq_y), wall(7, 18, 33, 18, [(18, 18, 6, 1)])],
        "deco": grid("rack", [14, 25], [11, 13, 15]) + pts("well", (15, 21)),
        "lamps": [[15, 9], [24, 9], [15, 23], [25, 23]], "flags": [[17, 26], [24, 26]]}
    out_y = [6, 6, 34, 30]
    outer = {"yard": out_y, "builds": [
        G("treas", 24, 7, 5, 3, fl=1, door=1), G("medic", 8, 7, 4, 3, door=1),
        G("store", 31, 11, 3, 2), G("store", 31, 15, 3, 2), G("kitchen", 31, 19, 3, 2),
        G("dorm", 8, 22, 6, 2), G("dorm", 26, 23, 5, 2), G("guest", 8, 26, 4, 3, door=1), gate(out_y)],
        "fence": [ring(out_y, [(5, 19, 1, 3)])],
        "deco": grid("dummy", [13, 16, 25, 28], [14, 17]) + pts("rack", (12, 11), (28, 11)),
        "lamps": [[14, 12], [26, 12], [14, 27], [26, 27]], "flags": [[18, 31], [23, 31]], "arena": [2.6, 20.5]}
    bk_y = [12, 4, 28, 16]
    back = {"yard": bk_y, "builds": [
        B("lib", 18, 5, 4, 4, fl=3, door=1), G("shrine", 13, 8, 4, 3, door=1), B("pav", 25, 13, 2, 2, kind="pavilion"), gate(bk_y)],
        "fence": [ring(bk_y)], "deco": grid("stone", [23, 25, 27], [5, 7, 9]), "lamps": [[15, 7], [25, 11]]}
    return {"big": {"hq": hq, "outer": outer, "back": back}}

# ---------------- 모용세가: 고소 연자오(燕子塢) 물가 장원, 못 위 수각·다리, 섬 위 장경각 ----------------
def moyong():
    hq_y = [7, 4, 33, 25]
    hq = {"yard": hq_y, "topX": 32, "builds": [
        B("main", 17, 5, 6, 4, fl=3, door=1, kind="temple"),
        G("elders", 8, 5, 5, 3, fl=1, door=1), G("law", 27, 5, 5, 3, door=1),
        B("pav", 11, 15, 2, 2, kind="pavilion"), B("pav", 27, 15, 2, 2, kind="pavilion"), gate(hq_y)],
        "ground": [[8, 12, 16, 21, 2], [24, 12, 32, 21, 2], [13, 15, 13, 16, 3], [27, 17, 28, 17, 3]],
        "fence": [ring(hq_y)],
        "deco": pts("grock", (17, 13), (23, 19), (8, 23), (32, 23)) + pts("bamboo", (8, 10), (9, 10), (31, 10), (32, 10)),
        "lamps": [[17, 11], [23, 11], [17, 22], [24, 22]], "flags": [[17, 26], [24, 26]]}
    out_y = [6, 6, 34, 30]
    outer = {"yard": out_y, "builds": [
        G("treas", 25, 7, 5, 3, fl=1, door=1), G("medic", 8, 7, 4, 3, door=1),
        G("store", 31, 22, 3, 2), G("store", 8, 26, 3, 2), G("kitchen", 26, 26, 4, 2),
        G("dorm", 8, 15, 2, 5), G("dorm", 31, 12, 2, 6), G("guest", 13, 22, 4, 3, door=1),
        B("pav", 23, 17, 2, 2, kind="pavilion"), gate(out_y)],
        "ground": [[22, 13, 29, 21, 2]],
        "fence": [ring(out_y, [(5, 19, 1, 3)])],
        "deco": pts("grock", (14, 12), (16, 16), (27, 11)) + pts("bamboo", (11, 10), (12, 10), (11, 11)),
        "lamps": [[14, 27], [26, 24]], "flags": [[18, 31], [23, 31]], "arena": [2.6, 20.5]}
    bk_y = [12, 4, 28, 16]
    back = {"yard": bk_y, "builds": [
        B("lib", 18, 5, 4, 4, fl=3, door=1), G("shrine", 12, 12, 4, 3, door=1), B("pav", 25, 6, 2, 2, kind="pavilion"), gate(bk_y)],
        "ground": [[13, 4, 27, 11, 2], [17, 4, 23, 9, 7], [20, 10, 21, 11, 3], [25, 6, 26, 7, 4]],
        "fence": [ring(bk_y)], "deco": pts("grock", (24, 13), (27, 14)), "lamps": [[17, 13], [24, 15]]}
    return {"big": {"hq": hq, "outer": outer, "back": back}}

# ---------------- 하북팽가: 오호단문도의 가문, 마당 전체가 큰 연무장 · 건물은 가장자리 한 줄 ----------------
def paeng():
    hq_y = [6, 4, 34, 26]
    hq = {"yard": hq_y, "topX": 33, "builds": [
        B("main", 17, 4, 6, 4, fl=3, door=1, kind="temple"),
        G("elders", 7, 4, 5, 3, fl=1, door=1), G("law", 28, 4, 5, 3, door=1),
        G("bell", 6, 12, 2, 6), G("drum", 33, 12, 2, 6), gate(hq_y)],
        "fence": [ring(hq_y)],
        "deco": grid("dummy", [11, 14, 17, 24, 27, 30], [12, 15, 18, 21]) + pts("rack", (9, 9), (31, 9), (9, 23), (31, 23)),
        "lamps": [[14, 8], [26, 8]], "flags": [[16, 27], [25, 27], [11, 9], [29, 9]]}
    out_y = [6, 6, 34, 30]
    outer = {"yard": out_y, "builds": [
        G("treas", 7, 7, 5, 3, fl=1, door=1), G("medic", 28, 7, 4, 3, door=1),
        G("store", 13, 7, 3, 2), G("store", 24, 7, 3, 2), G("kitchen", 31, 13, 3, 2),
        G("dorm", 7, 24, 7, 2), G("dorm", 27, 24, 7, 2), G("guest", 28, 18, 4, 3, door=1), gate(out_y)],
        "fence": [ring(out_y, [(5, 19, 1, 3)])],
        "deco": grid("dummy", [10, 13, 16, 25], [13, 16, 19]) + pts("rack", (22, 12), (18, 12)),
        "lamps": [[14, 28], [26, 28]], "flags": [[18, 31], [23, 31]], "arena": [2.6, 20.5]}
    bk_y = [12, 4, 28, 16]
    back = {"yard": bk_y, "builds": [
        B("lib", 18, 4, 4, 4, fl=3, door=1), G("shrine", 12, 5, 4, 3, door=1), B("pav", 25, 5, 2, 2, kind="pavilion"), gate(bk_y)],
        "fence": [ring(bk_y)], "deco": grid("dummy", [14, 17, 23, 26], [11, 14]), "lamps": [[15, 9], [25, 9]]}
    return {"big": {"hq": hq, "outer": outer, "back": back}}

# ---------------- 제갈세가: 와룡의 후예, 대숲 속 장원 · 정문 앞 진법 돌밭(돌기둥 미로) ----------------
def jegal():
    hq_y = [8, 4, 32, 25]
    maze = []
    for y in (12, 16, 20):
        for x in range(10, 31):
            if x in (20, 21): continue
            if (y == 12 and x in (13, 27)) or (y == 16 and x in (10, 30)) or (y == 20 and x in (15, 25)): continue
            if x % 2 == 0 or y == 16: maze.append([x, y, "stone"])
    hq = {"yard": hq_y, "topX": 31, "builds": [
        B("main", 17, 5, 6, 4, fl=3, door=1, kind="temple"),
        G("elders", 9, 5, 4, 3, fl=1, door=1), G("law", 27, 5, 4, 3, door=1),
        B("bell", 9, 22, 2, 2, fl=2), B("drum", 30, 22, 2, 2, fl=2), gate(hq_y)],
        "fence": [ring(hq_y)], "deco": maze + pts("bamboo", (8, 10), (32, 10), (8, 14), (32, 14)),
        "lamps": [[15, 10], [25, 10]], "flags": [[17, 26], [24, 26]]}
    out_y = [6, 6, 34, 30]
    outer = {"yard": out_y, "builds": [
        G("treas", 24, 7, 5, 3, fl=1, door=1), G("medic", 9, 7, 4, 3, door=1),
        G("store", 31, 12, 3, 2), G("store", 7, 27, 3, 2), G("kitchen", 27, 26, 4, 2),
        G("dorm", 8, 13, 2, 6), G("dorm", 30, 17, 2, 6), G("guest", 13, 23, 4, 3, door=1), gate(out_y)],
        "fence": [ring(out_y, [(5, 19, 1, 3)])],
        "deco": grid("stone", [14, 17, 24, 27], [13, 17]) + pts("bamboo", (12, 11), (13, 11), (26, 21), (27, 21), (17, 27)) + pts("well", (24, 12)),
        "lamps": [[15, 12], [25, 12]], "flags": [[18, 31], [23, 31]], "arena": [2.6, 20.5]}
    bk_y = [12, 4, 28, 16]
    back = {"yard": bk_y, "builds": [
        B("lib", 18, 5, 4, 4, fl=3, door=1), G("shrine", 12, 6, 4, 3, door=1), B("pav", 25, 12, 2, 2, kind="pavilion"), gate(bk_y)],
        "fence": [ring(bk_y)], "deco": [[x, y, "stone"] for x, y in ((14, 12), (16, 11), (18, 12), (22, 12), (24, 11), (26, 9), (14, 14), (26, 15))] + pts("bamboo", (12, 4), (13, 4), (27, 4)),
        "lamps": [[16, 9], [24, 9]]}
    return {"big": {"hq": hq, "outer": outer, "back": back}}

# ---------------- 사천당가: 독과 암기의 가문, 높은 담 안 독초 밭 · 검푸른 독 연못 ----------------
def dang():
    hq_y = [7, 4, 33, 25]
    hq = {"yard": hq_y, "topX": 26, "builds": [
        B("main", 17, 5, 6, 4, fl=3, door=1, kind="temple"),
        G("elders", 8, 9, 3, 6, fl=1, door=1), G("law", 29, 9, 3, 6, door=1),
        B("bell", 12, 21, 2, 2, fl=2), B("drum", 27, 21, 2, 2, fl=2), gate(hq_y)],
        "ground": [[23, 12, 27, 17, 2]],
        "fence": [ring(hq_y), wall(7, 19, 33, 19, [(18, 19, 6, 1)])],
        "deco": grid("herbbed", [12, 13, 14, 15, 16], [11, 13, 15, 17]) + pts("grock", (28, 17)),
        "lamps": [[15, 9], [24, 9], [16, 22], [25, 22]], "flags": [[17, 26], [24, 26]]}
    out_y = [6, 6, 34, 30]
    outer = {"yard": out_y, "builds": [
        G("treas", 24, 7, 5, 3, fl=1, door=1), G("medic", 8, 7, 4, 3, door=1),
        G("store", 31, 12, 3, 2), G("store", 31, 16, 3, 2), G("kitchen", 31, 21, 3, 2),
        G("dorm", 8, 23, 6, 2), G("dorm", 24, 25, 5, 2), G("guest", 8, 14, 4, 3, door=1), gate(out_y)],
        "fence": [ring(out_y, [(5, 19, 1, 3)])],
        "deco": grid("herbbed", [14, 15, 16, 17], [12, 14, 16]) + grid("herbbed", [24, 25, 26, 27], [12, 14, 16]) + pts("rack", (14, 20), (27, 20)),
        "lamps": [[19, 12], [23, 12], [14, 27], [26, 23]], "flags": [[18, 31], [23, 31]], "arena": [2.6, 20.5]}
    bk_y = [12, 4, 28, 16]
    back = {"yard": bk_y, "builds": [
        B("lib", 18, 5, 4, 4, fl=3, door=1), G("shrine", 12, 6, 4, 3, door=1), B("pav", 25, 13, 2, 2, kind="pavilion"), gate(bk_y)],
        "ground": [[23, 5, 27, 10, 2]], "fence": [ring(bk_y)], "deco": grid("herbbed", [13, 14, 15, 16], [12, 14]), "lamps": [[16, 10], [24, 12]]}
    return {"big": {"hq": hq, "outer": outer, "back": back}}

# ---------------- 사마세가: 성채 같은 사파 세가, 겹담과 네 귀 누각 ----------------
def sama():
    hq_y = [7, 4, 33, 25]
    hq = {"yard": hq_y, "topX": 23, "builds": [
        B("main", 17, 6, 6, 4, fl=3, door=1, kind="temple"),
        G("elders", 9, 11, 4, 3, fl=1, door=1), G("law", 27, 11, 4, 3, door=1),
        B("bell", 8, 4, 2, 2, fl=2), B("drum", 31, 4, 2, 2, fl=2), B("bell", 8, 22, 2, 2, fl=2), B("drum", 31, 22, 2, 2, fl=2), gate(hq_y)],
        "fence": [ring(hq_y), wall(12, 17, 28, 17, [(18, 17, 6, 1)]), wall(12, 4, 12, 10), wall(28, 4, 28, 10)],
        "deco": pts("rack", (14, 20), (26, 20), (14, 22), (26, 22)) + pts("torch", (17, 12), (23, 12)),
        "lamps": [[15, 14], [25, 14]], "flags": [[17, 26], [24, 26], [16, 11], [24, 11]]}
    out_y = [6, 6, 34, 30]
    outer = {"yard": out_y, "builds": [
        G("treas", 24, 8, 5, 3, fl=1, door=1), G("medic", 9, 8, 4, 3, door=1),
        G("store", 31, 13, 3, 2), G("store", 7, 27, 3, 2), G("kitchen", 31, 17, 3, 2),
        G("dorm", 8, 15, 2, 6), G("dorm", 26, 25, 6, 2), G("guest", 13, 23, 4, 3, door=1),
        B("bell", 6, 6, 2, 2, fl=2), B("drum", 33, 6, 2, 2, fl=2), gate(out_y)],
        "fence": [ring(out_y, [(5, 19, 1, 3)])],
        "deco": grid("dummy", [15, 18, 23, 26], [14, 18]) + pts("torch", (17, 28), (24, 28)),
        "lamps": [[14, 12], [26, 12]], "flags": [[18, 31], [23, 31]], "arena": [2.6, 20.5]}
    bk_y = [12, 4, 28, 16]
    back = {"yard": bk_y, "builds": [
        B("lib", 18, 5, 4, 4, fl=3, door=1), G("shrine", 12, 6, 4, 3, door=1), B("pav", 25, 12, 2, 2, kind="pavilion"), gate(bk_y)],
        "fence": [ring(bk_y)], "deco": pts("grock", (14, 13), (26, 6)), "lamps": [[16, 10], [24, 10]]}
    return {"big": {"hq": hq, "outer": outer, "back": back}}

# ---------------- 황보세가(중견): 한 장 안에 앞마당 연무장 + 뒤 안채 사합원 ----------------
def hwangbo():
    yd = [8, 3, 32, 24]
    hq = {"yard": yd, "builds": [
        B("main2", 17, 3, 6, 4, fl=2, door=1, kind="temple"),
        G("lib2", 9, 4, 4, 3, fl=1, door=1), G("treas1", 27, 4, 4, 3, door=1),
        G("elders1", 9, 10, 3, 5, door=1), G("medic", 28, 10, 3, 5, door=1), G("dorm", 9, 20, 5, 2), gate(yd)],
        "fence": [ring(yd), wall(8, 16, 32, 16, [(18, 16, 6, 1)])],
        "deco": grid("dummy", [16, 25], [18, 21]) + pts("rack", (27, 19), (27, 21)) + pts("well", (15, 11)),
        "lamps": [[15, 8], [24, 8]], "flags": [[17, 25], [24, 25]]}
    return {"mid": {"hq": hq}}

# ---------------- 소문파 (genHQ 한 장): 건물 0 본전(19,5 3×2, 문 20,7) · 1 왼채(14,8 2×2, 문 15,10) · 2 오른채(25,8, 문 26,10) · 장원 지형이면 3(10,22)·4(27,24) 바깥채 ----
# 마당 x13~27 y4~16, 담은 x12·28·y3·17 (산길 자리는 문루)
GIWA5 = [{"form": "giwa"}] * 5
def small(deco, **o):
    return {"small": dict({"bs": GIWA5, "wall": "jwall", "gate": "gatehouse", "deco": deco}, **o)}
SMALL = {
    # 진주언가: 권법 가문, 마당 가득 목인장과 단련석
    "eon": small(grid("dummy", [15, 18, 23, 25], [12, 14]) + pts("stone", (14, 5), (16, 5), (24, 5), (26, 5))),
    # 산동악가: 악비의 후예, 창 걸이와 정충보국 연무장
    "ak": small(pts("rack", (14, 12), (16, 12), (24, 12), (26, 12), (15, 14), (25, 14)) + grid("dummy", [17, 23], [14]) + pts("well", (24, 5))),
    # 사천운가: 구름 위 봉우리, 소나무 정원과 벼랑 정자
    "ungga": small(pts("grock", (14, 13), (26, 13), (16, 5)) + pts("pine", (13, 15), (27, 15), (13, 11), (27, 11)),
                   add=[{"k": "pav", "x": 23, "y": 4, "w": 2, "h": 2, "kind": "pavilion"}]),
    # 단리세가: 남쪽 왕가풍, 못과 수각
    "danri": small(pts("grock", (17, 15), (24, 12)), ground=[[13, 11, 17, 15, 2], [23, 13, 27, 15, 2]],
                   add=[{"k": "pav", "x": 14, "y": 12, "w": 2, "h": 2, "kind": "pavilion"}]),
    # 상관세가: 부유한 상가, 곳간 줄과 우물
    "sanggwan": small(pts("well", (17, 13)) + pts("junk", (13, 14)),
                      add=[G("store", 23, 12, 4, 2), G("store", 13, 12, 3, 2), G("store", 13, 4, 3, 2)]),
    # 단목세가: 의술 가문, 약초 밭과 약재 말리는 걸이
    "danmok": small(grid("herbbed", [14, 15, 16, 24, 25, 26], [12, 14]) + pts("well", (23, 5)) + pts("hide", (17, 5))),
}
FORT_SMALL = {"small": {"bs": [{"form": "loghall", "txt": 0}, {"form": "log"}, {"form": "log"}, {"form": "tentB"}, {"form": "tentB"}],
              "wall": "pal", "yardG": 1, "lamps": 0,
              "add": [{"k": "bell", "x": 13, "y": 4, "w": 2, "h": 2, "form": "watch"}, {"k": "drum", "x": 26, "y": 4, "w": 2, "h": 2, "form": "watch"}],
              "deco": pts("fire", (20, 12)) + pts("logs", (14, 13), (26, 13)) + pts("torch", (18, 8), (23, 8)) + pts("cage", (26, 15))}}

# ---------------- 도관 (도가 대문파): 기본 틀(지금 배치) 위에 패루·태극 마당·향로·단약 화로, 문파마다 나무 ----------------
import copy
# 바닥 문양: 태극은 무당만 (사용자 2026-11-30). 다른 도문은 문파 특색 문양 (그림은 r_bform.js DECAL_DRAW)
DAO_MARK = {"hwasan": "plum", "kunlun": "cloud", "kongtong": "bagua", "jeomchang": "sun", "cheongseong": "pine", "jongnam": "sword",
            "hyeongsan": "cloud", "cheonsan": "snow", "taesan": "sun", "jeonjin": "stars", "gomyo": "moon", "seolsan": "snow",
            "jangbaek": "pine", "mosan": "bagua", "nabu": "lotus", "haenam": "wave"}
def dao_big(D, trees=(), extra=None, mark="bagua"):
    T = copy.deepcopy(D['SECTMAP']['tiers']['big']['maps'])
    hq, out, bk = T['hq'], T['outer'], T['back']
    for m in (hq, out, bk):
        m['builds'].append({"k": "dorm", "x": 19, "y": m['yard'][3], "w": 4, "h": 1, "form": "paifang", "pass": [20, 21]})
    hq['decal'] = [[20.5, 14.5, mark, 3]]
    hq['deco'] = pts("censer", (20, 9)) + pts("furnace", (15, 19), (25, 19)) + [[x, y, t] for t, (x, y) in zip(list(trees) * 4, ((9, 14), (31, 14), (9, 20), (31, 20)))]
    out['decal'] = [[20.5, 17.5, mark, 2]]
    out['deco'] = pts("censer", (20, 12)) + grid("dummy", [13, 27], [14, 18]) + [[x, y, t] for t, (x, y) in zip(list(trees) * 4, ((8, 12), (32, 12), (8, 20), (32, 21)))]
    bk['deco'] = pts("furnace", (24, 8)) + [[x, y, t] for t, (x, y) in zip(list(trees) * 4, ((13, 14), (16, 15), (24, 15), (27, 6)))]
    if extra: extra(T)
    return {"big": T, "titles": DAO_TITLES}
DAO_TITLES = {"지객 장로": "지객 도인", "장경각 서동": "도동", "수묘 제자": "수묘 도인"}
DAO_TREES = {"hwasan": ("plum",), "kunlun": ("pine",), "kongtong": ("rock",), "jeomchang": ("bamboo",), "cheongseong": ("bamboo",), "jongnam": ("pine",)}
# v254 종남 (사용자 2026-11-12 '묘사된 종남파의 형태도 맵에'): 고파 영상의 종남검성 설정 — 외원은 시무관(새 제자 공통 기초) 마당, 본산 좌우에 은하관·유운관, 외원 아래 현무관.
#  후산 밖에 중양궁 옛터(무너진 도관)와 누관 정자. 명소 표지·자오도는 g_jongnam.js (data/jongnam.json spots)
def jongnam_x(T):
    hq, out, bk = T['hq'], T['outer'], T['back']
    hq['builds'] = [b for b in hq['builds'] if b['k'] not in ('bell', 'drum')] + [
        B("gwan1", 10, 14, 4, 3, door=1, kind="temple"), B("gwan2", 26, 14, 4, 3, door=1, kind="temple")]
    hq['deco'] += pts("rack", (15, 16), (25, 16))
    out['builds'] = [b for b in out['builds'] if not (b['k'] == 'dorm' and b.get('form') != 'paifang') and b['k'] != 'kitchen'] + [
        B("simu", 9, 15, 5, 3, door=1, fl=1), B("gwan0", 13, 23, 5, 3, door=1), B("kitchen", 30, 20, 3, 2), B("dorm", 30, 24, 3, 2)]
    out['deco'] = pts("censer", (20, 10)) + grid("dummy", [14, 16, 24, 26], [13, 15, 17, 19]) + pts("rack", (13, 11), (27, 11)) + pts("pine", (8, 12), (32, 12), (32, 21))
    out['decal'] = [[20.5, 16.5, "sword", 2]]
    bk['builds'] += [B("store", 31, 21, 3, 2, form="ruin"), B("pav", 9, 26, 2, 2, kind="pavilion")]
    bk['deco'] += pts("stone", (30, 24), (34, 22), (8, 29)) + pts("pine", (11, 29), (33, 19))
JONGNAM_KINDS = {
    "simu": {"n": "시무관", "floors": [{"n": "", "kit": "hall", "npcs": [{"role": "simu", "t": "시무관 사범", "x": 0, "y": 3.6}]}]},
    "gwan0": {"n": "현무관", "floors": [{"n": "", "kit": "hall", "npcs": [{"role": "gw0", "t": "현무관 사범", "x": 0, "y": 3.6}]}]},
    "gwan1": {"n": "은하관", "floors": [{"n": "", "kit": "hall", "npcs": [{"role": "gw1", "t": "은하관 사범", "x": 0, "y": 3.6}]}]},
    "gwan2": {"n": "유운관", "floors": [{"n": "", "kit": "hall", "npcs": [{"role": "gw2", "t": "유운관 사범", "x": 0, "y": 3.6}]}]}}
def kongtong_x(T):
    T['hq']['deco'] += pts("grock", (12, 12), (28, 12))

# ---------------- 사찰: 아미(대문파) 축선 + 쌍탑 + 탑림, 포달랍궁 흰 궁, 대뢰음사 둥근 지붕 ----------------
def emei(D):
    T = copy.deepcopy(D['SECTMAP']['tiers']['big']['maps'])
    hq, out, bk = T['hq'], T['outer'], T['back']
    hq['builds'] += [{"k": "pav", "x": 14, "y": 11, "w": 2, "h": 2, "form": "pagoda", "tiers": 5}, {"k": "pav", "x": 25, "y": 11, "w": 2, "h": 2, "form": "pagoda", "tiers": 5},
                     {"k": "dorm", "x": 19, "y": hq['yard'][3], "w": 4, "h": 1, "form": "gatehouse", "pass": [20, 21]}]
    hq['deco'] = pts("censer", (20, 10)) + pts("censer", (20, 15))
    out['builds'].append({"k": "dorm", "x": 19, "y": out['yard'][3], "w": 4, "h": 1, "form": "gatehouse", "pass": [20, 21]})
    out['deco'] = pts("censer", (20, 13)) + grid("dummy", [13, 27], [14, 18])
    bk['builds'].append({"k": "pav", "x": 23, "y": 5, "w": 2, "h": 2, "form": "pagoda", "tiers": 7})
    bk['deco'] = grid("stupa", [13, 15, 17], [12, 14]) + grid("stupa", [23, 25, 27], [12, 14]) + pts("censer", (20, 12))
    return {"big": T}
def podal(D):
    T = copy.deepcopy(D['SECTMAP']['tiers']['mid']['maps'])
    hq = T['hq']
    for b in hq['builds']:
        if b['k'] == 'main2': b.update(form="potala", tiers=3, fl=1)
        elif b['k'] in ('lib2', 'treas1', 'elders1'): b.update(form="potala", tiers=2, fl=1)
    hq['builds'].append({"k": "dorm", "x": 19, "y": hq['yard'][3], "w": 4, "h": 1, "form": "gatehouse", "pass": [20, 21]})
    hq['deco'] = grid("stupa", [14, 26], [10, 17]) + pts("censer", (20, 11))
    return {"mid": T}
def daeroe(D):
    T = copy.deepcopy(D['SECTMAP']['tiers']['mid']['maps'])
    hq = T['hq']
    for b in hq['builds']:
        if b['k'] == 'main2': b.update(form="dome", fl=1)
    hq['builds'] += [{"k": "pav", "x": 14, "y": 17, "w": 2, "h": 2, "form": "pagoda", "tiers": 5},
                     {"k": "dorm", "x": 19, "y": hq['yard'][3], "w": 4, "h": 1, "form": "gatehouse", "pass": [20, 21]}]
    hq['deco'] = pts("censer", (20, 10)) + pts("stupa", (25, 18), (27, 18))
    return {"mid": T}

# 도가 소문파: 패루·태극 마당·향로, 문파 나무
def dao_small(tree, mark="bagua", **o):
    return {"small": dict({"gate": "paifang", "decal": [[20.5, 12.5, mark, 2]], "deco": pts("censer", (20, 10)) + pts("furnace", (15, 14)) + pts(tree, (13, 15), (27, 15), (13, 5), (27, 5))}, **o)}
DAO_SMALL = {"hyeongsan": dao_small("maple"), "cheonsan": dao_small("pine"), "taesan": dao_small("pine", deco=pts("censer", (20, 10)) + pts("stone", (14, 13), (26, 13), (14, 5), (26, 5))),
             "jeonjin": dao_small("pine"), "gomyo": dao_small("maple"), "seolsan": dao_small("pine"), "jangbaek": dao_small("pine"),
             "mosan": dao_small("pine", deco=pts("furnace", (20, 10), (15, 14), (25, 14)) + pts("stone", (13, 5), (27, 5))), "nabu": dao_small("bamboo"), "haenam": dao_small("bamboo"),
             "bota": {"small": {"gate": "gatehouse", "add": [{"k": "pav", "x": 23, "y": 12, "w": 2, "h": 2, "form": "pagoda", "tiers": 5}], "deco": pts("censer", (20, 10)) + pts("stupa", (14, 13), (16, 15))}},
             "yangga": small(pts("rack", (14, 12), (16, 12), (24, 12), (26, 12)) + grid("dummy", [17, 23], [14]))}

CLAN_TITLES = {"지객 장로": "총관", "총관": "장방 집사", "장부 집사": "장부 하인", "호법": "호위무사", "장문 집사": "가주 시종",
               "전공 장로": "가문 어른", "대장로": "큰 어른", "장로": "가문 어른", "집법 장로": "가법 어른", "장경각주": "서고 어른",
               "장경각 서동": "서동", "장경각 관리 제자": "서고지기", "수묘 제자": "사당지기", "외원 집사": "객청 집사", "의원": "가문 의원"}

D = json.load(open(P, encoding='utf8'))
L = D['SECTMAP']['look']
L['clan'] = {"titles": CLAN_TITLES}
for k, v in SMALL.items():
    L[k] = v
L['fort'].update(FORT_SMALL)
for k, t in DAO_TREES.items():
    L[k] = dao_big(D, t, kongtong_x if k == 'kongtong' else jongnam_x if k == 'jongnam' else None, DAO_MARK[k])
D['SECTMAP']['kinds'].update(JONGNAM_KINDS)
D['SECTMAP']['names']['jongnam'] = {"simu": "시무관", "gwan0": "현무관", "gwan1": "은하관", "gwan2": "유운관"}
L['emei'] = emei(D); L['podal'] = podal(D); L['daeroe'] = daeroe(D)
for k, v in DAO_SMALL.items():
    if k in DAO_MARK: v['small']['decal'] = [[20.5, 12.5, DAO_MARK[k], 2]]
    L[k] = v
L['buddha'] = {"titles": {"지객 장로": "지객승", "호법": "호법승", "장문 집사": "시자승", "장경각 서동": "사미승", "장경각 관리 제자": "장경각 지전", "수묘 제자": "탑원 사미", "의원": "약사승", "외원 집사": "원주승"}}
for f in (namgung, moyong, paeng, jegal, dang, sama, hwangbo):
    L[f.__name__] = f()
# 맵이 따로 있는 소림·무당 (v250): 맵 한 장마다 얹기 (g_sectmap.js smMap). 자리·출입구는 그대로
GOLD = "gold"
STONE = ["#b3ab9c", "#8f887a"]
L['map'] = {
 # 숭산 소림사: 대웅보전 기와 전각, 산길에 산문(문루)과 패루, 서쪽 숲에 승탑, 향로
 "hq_shaolin": {"seed": 3, "bs": {"0": {"form": "giwa", "wh": 34}}, "arch": [{"y": 29, "form": "gatehouse", "k": "sm"}, {"y": 19, "form": "paifang", "k": "pf"}],
                "deco": pts("censer", (20, 10)), "scatter": [["stupa", 2, 4, 11, 14, 8], ["stupa", 30, 4, 38, 14, 5]]},
 # 나한당 연무장: 목인 줄·돌 추·병기 걸이
 "hq_shaolin_yard": {"seed": 5, "deco": grid("dummy", [14, 16, 24, 26], [12, 18, 22]) + pts("stone", (17, 20), (23, 20), (17, 13), (23, 13)) + pts("rack", (13, 19), (27, 19))},
 # 탑림: 가운데 칠층탑, 좌우 오층탑, 산비탈 가득 승탑
 "hq_shaolin_tower": {"seed": 7, "bs": {"0": {"form": "pagoda", "tiers": 5, "th": 22, "rc": "gray", "wc": STONE}}, "add": [{"k": "pav", "x": 14, "y": 11, "w": 2, "h": 2, "form": "pagoda", "tiers": 4, "rc": "gray", "wc": STONE}, {"k": "pav", "x": 25, "y": 12, "w": 2, "h": 2, "form": "pagoda", "tiers": 4, "rc": "gray", "wc": STONE}],
                      "scatter": [["stupa", 2, 15, 13, 34, 20], ["stupa", 24, 15, 37, 34, 20], ["stupa", 2, 3, 12, 13, 6], ["stupa", 29, 3, 37, 13, 6]]},
 # 달마동: 정자 대신 바위 동굴, 면벽 바위
 "hq_shaolin_cave": {"seed": 9, "bs": {"0": {"form": "cave"}}, "deco": pts("censer", (20, 12)), "scatter": [["grock", 13, 7, 28, 14, 5]]},
 # 무당산 산문: 현악문 패루
 "hq_mudang_gate": {"seed": 11, "arch": [{"y": 26, "form": "paifang", "k": "pf"}]},
 # 외원(자소궁 층층 마당): 태극 마당·향로·단약 화로, 패루
 "hq_mudang_outer": {"seed": 13, "decal": [[20.5, 19.5, "taiji", 2]], "arch": [{"y": 29, "form": "paifang", "k": "pf"}],
                     "deco": pts("censer", (16, 19), (25, 19)) + pts("furnace", (14, 21), (27, 21))},
 # 본산: 금전 태화궁(금빛 기와), 태극 마당, 향로, 패루
 "hq_mudang": {"seed": 15, "bs": {"0": {"form": "giwa", "wh": 34, "rc": GOLD}}, "decal": [[20.5, 13.5, "taiji", 2]], "arch": [{"y": 20, "form": "paifang", "k": "pf"}],
               "deco": pts("censer", (17, 9), (24, 9)) + pts("furnace", (15, 15), (26, 15))},
 # 천주봉 금정: 금빛 작은 전각, 향로
 "hq_mudang_back": {"seed": 17, "bs": {"0": {"form": "giwa", "rc": GOLD}}, "deco": pts("censer", (20, 12), (16, 12), (25, 12))},
}
# ---------------- v251 사파 비경·수채·하오문 ----------------
# 소문파(genHQ 한 장, 건물 셋: 0 본채 19,5 3x2 · 1 14,8 · 2 25,8, 마당 x13-27 y4-16)
def lair(bs, deco, **o):
    return {"small": dict({"bs": bs, "lamps": 0, "deco": deco}, **o)}
SAPA_SMALL = {
 # 동정수로채: 호숫가 수채, 마당 한쪽이 물이고 널판 나루에 배가 묶였다
 "dongjeong": lair([{"form": "loghall", "txt": 0}, {"form": "shack"}, {"form": "shack"}], pts("boat", (24, 14), (26, 12), (23, 16)) + pts("logs", (14, 13)) + pts("torch", (18, 8), (23, 8)) + pts("fire", (17, 13)),
                   wall="pal", ground=[[22, 11, 27, 16, 2], [21, 13, 24, 13, 3]], add=[{"k": "bell", "x": 13, "y": 4, "w": 2, "h": 2, "form": "watch"}]),
 # (동정수로채는 fort 틀의 skip 에 들어 있어 자기 틀에서 skip 을 비운다)
 # 만독문: 늪 바닥, 움막, 독 가마·뱀 우리·독초 밭·해골
 "mandok": lair([{"form": "hut"}, {"form": "hut"}, {"form": "hut"}], pts("gpot", (20, 11), (15, 13), (25, 13)) + pts("cage", (14, 5), (26, 5)) + pts("herbbed", (17, 15), (23, 15), (16, 11), (24, 11)) + pts("skull", (13, 16), (27, 16)) + pts("torch", (18, 8), (23, 8)),
                yardG=9, wall="mudw"),
 # 혈랑곡: 붉은 협곡의 늑대 무리, 천막과 가죽 걸이, 해골 더미, 모닥불
 "hyeolrang": lair([{"form": "loghall", "txt": 0}, {"form": "tentB"}, {"form": "tentB"}], pts("fire", (20, 12)) + pts("skull", (14, 13), (26, 13), (16, 16)) + pts("hide", (15, 5), (25, 5)) + pts("rag", (13, 10), (27, 10)) + pts("cage", (24, 15)),
                   yardG=7, wall="pal"),
 # 귀영문: 어둠 속 은신처, 본채는 바위굴, 횃불·찢긴 깃발·잡동사니
 "gwiyeong": lair([{"form": "cave"}, {"form": "shack"}, {"form": "shack"}], pts("torch", (18, 8), (23, 8), (15, 13), (25, 13)) + pts("rag", (14, 5), (26, 5)) + pts("junk", (17, 15), (24, 15)) + pts("grock", (13, 12), (27, 12)),
                  yardG=11),
 # 야수궁: 숲속 짐승 궁, 통나무 전각, 맹수 우리·가죽·해골
 "yasu": lair([{"form": "loghall", "txt": 0}, {"form": "log"}, {"form": "log"}], pts("cage", (14, 12), (16, 12), (24, 12), (26, 12)) + pts("hide", (15, 5), (25, 5)) + pts("skull", (20, 11)) + pts("fire", (20, 14)),
              yardG=7, wall="pal"),
 # 광풍사: 사막 마적, 모래 마당에 천막, 흙담, 모닥불·깃발·해골
 "gwangpung": lair([{"form": "tentB"}, {"form": "tentB"}, {"form": "tentB"}], pts("fire", (20, 12)) + pts("rag", (14, 5), (26, 5), (13, 12), (27, 12)) + pts("skull", (16, 15), (24, 15)) + pts("logs", (15, 11)),
                   yardG=12, wall="mudw"),
 # v316 사파 소문파 9곳 (동훈님 2026-12-17)
 # 철사방: 하북 흑도 방회의 총타, 기와 본채와 판잣집, 병기 걸이·횃불
 "cheolsa": lair([{"form": "giwa"}, {"form": "shack"}, {"form": "shack"}], pts("rack", (15, 12), (25, 12)) + pts("torch", (18, 8), (23, 8)) + pts("junk", (14, 15), (26, 15)) + pts("well", (20, 13)), wall="pal"),
 # 염라전: 석림 바위굴 살수 소굴, 해골·찢긴 깃발·바위
 "yeomra": lair([{"form": "cave"}, {"form": "hut"}, {"form": "hut"}], pts("skull", (16, 13), (24, 13), (20, 15)) + pts("rag", (14, 5), (26, 5)) + pts("grock", (13, 11), (27, 11), (14, 16)) + pts("torch", (18, 8), (23, 8)), yardG=11),
 # 백골문: 설원 굴, 해골 더미·가죽 걸이·모닥불
 "baekgol": lair([{"form": "cave"}, {"form": "tentB"}, {"form": "tentB"}], pts("skull", (14, 12), (26, 12), (17, 15), (23, 15), (20, 11)) + pts("hide", (15, 5), (25, 5)) + pts("fire", (20, 13)), yardG=11),
 # 해룡방: 바닷가 해채, 물가 나루에 배, 망루
 "haeryong": lair([{"form": "loghall", "txt": 0}, {"form": "shack"}, {"form": "shack"}], pts("boat", (24, 14), (26, 12), (23, 16)) + pts("logs", (14, 13)) + pts("rag", (15, 5)) + pts("fire", (17, 13)),
                  wall="pal", ground=[[22, 11, 27, 16, 2], [21, 13, 24, 13, 3]], add=[{"k": "bell", "x": 13, "y": 4, "w": 2, "h": 2, "form": "watch"}]),
 # 음풍곡: 협곡 그늘의 검객채, 통나무집·바위·횃불
 "eumpung": lair([{"form": "log"}, {"form": "log"}, {"form": "log"}], pts("grock", (13, 12), (27, 12), (15, 16), (25, 16)) + pts("rack", (17, 13), (23, 13)) + pts("torch", (18, 8), (23, 8)), yardG=7),
 # 야차방: 운하 뒷거리 총타, 기와 본채·판잣집, 잡동사니·횃불
 "yacha": lair([{"form": "giwa"}, {"form": "shack"}, {"form": "shack"}], pts("junk", (14, 13), (26, 13), (17, 16)) + pts("rack", (24, 16)) + pts("torch", (18, 8), (23, 8), (15, 11), (25, 11)), wall="pal"),
 # 독룡채: 황산 숲속 산채, 통나무 전각·망루·창 걸이·모닥불
 "dokryong": lair([{"form": "loghall", "txt": 0}, {"form": "log"}, {"form": "log"}], pts("rack", (15, 12), (25, 12)) + pts("fire", (20, 13)) + pts("logs", (14, 15), (26, 15)) + pts("rag", (15, 5), (25, 5)),
                  yardG=7, wall="pal", add=[{"k": "bell", "x": 13, "y": 4, "w": 2, "h": 2, "form": "watch"}]),
 # 비천문: 산중 사문, 망루 둘·과녁 대신 창 걸이·횃불
 "bicheon": lair([{"form": "log"}, {"form": "hut"}, {"form": "hut"}], pts("rack", (16, 12), (24, 12)) + pts("torch", (18, 8), (23, 8)) + pts("rag", (14, 5), (26, 5)) + pts("logs", (20, 15)),
                 add=[{"k": "bell", "x": 13, "y": 4, "w": 2, "h": 2, "form": "watch"}, {"k": "bell", "x": 26, "y": 4, "w": 2, "h": 2, "form": "watch"}]),
 # 금전방: 항구 전장, 기와 본채 둘, 우물·궤짝 더미
 "geumjeon": lair([{"form": "giwa"}, {"form": "giwa"}, {"form": "shack"}], pts("junk", (14, 14), (16, 15), (24, 15), (26, 14)) + pts("well", (20, 13)) + pts("torch", (18, 8), (23, 8)), wall="pal"),
}
for k, v in SAPA_SMALL.items():
    L[k] = v
L['dongjeong']['skip'] = []
# 대문파·중견 본산 (마당 x9-31 y3-22: 0 본전 17,3 6x4 · 1 10,8 · 2 26,8 · 3 11,16 · 4 27,16 (+중견 5 14,20))
EDGE = [(9, 12), (9, 18), (31, 12), (31, 18), (15, 12), (25, 12), (15, 20), (25, 20)]
L['map'].update({
 # 장강수로채: 물길 위 수채. 본산 좌우가 강이고 널판 나루로 마당과 잇는다, 배가 묶였다. 통나무 전각, 물가 망루
 "hq_janggang": {"seed": 21, "bs": {"0": {"form": "loghall", "txt": 0}, "1": {"form": "log"}, "2": {"form": "log"}, "3": {"form": "log"}, "4": {"form": "log"}},
                 "ground": [[2, 3, 7, 22, 2], [33, 3, 38, 22, 2], [2, 8, 8, 8, 3], [2, 15, 8, 15, 3], [32, 11, 38, 11, 3], [32, 18, 38, 18, 3]],
                 "scatter": [["boat", 2, 3, 7, 22, 5], ["boat", 33, 3, 38, 22, 5]], "add": [{"k": "bell", "x": 7, "y": 24, "w": 2, "h": 2, "form": "watch"}, {"k": "drum", "x": 31, "y": 24, "w": 2, "h": 2, "form": "watch"}],
                 "deco": pts("fire", (20, 14)) + pts("logs", (15, 20), (25, 20)) + pts("torch", (16, 8), (24, 8))},
 # 하오문: 광주 뒷골목 문파, 붉은 기와와 홍등
 "hq_haomun": {"seed": 23, "rc": "red", "bs": {str(i): {} for i in range(5)}, "deco": pts("lantern", *EDGE) + pts("well", (20, 18)) + pts("junk", (10, 21), (30, 21))},
 # 태양궁: 화염산 붉은 궁, 불 화로
 "hq_taeyang": {"seed": 25, "rc": "red", "bs": {str(i): {} for i in range(6)}, "deco": pts("brazier", (15, 11), (25, 11), (15, 18), (25, 18), (20, 12), (9, 22), (31, 22))},
 # 북해빙궁: 얼음 지붕, 얼음 기둥
 "hq_bukhae": {"seed": 27, "rc": "ice", "bs": {str(i): {} for i in range(6)}, "deco": pts("icep", (15, 11), (25, 11), (15, 18), (25, 18), (9, 22), (31, 22)),
               "scatter": [["icep", 2, 3, 7, 22, 6], ["icep", 33, 3, 37, 22, 6]]},
})
# ---------------- v251 금군 황궁·천마신교 마궁 (맵 얹기) ----------------
MG = {"form": "giwa", "mg": 1, "rc": ""}   # 원래 붉은 지붕(rc) 대신 마교 검붉은 지붕
L['map'].update({
 # 황성 금위영: 교장(군영) — 금빛 기와 병영, 병기 걸이·목인·북 망루
 "hq_geumgun_gate": {"seed": 31, "rc": "gold", "bs": {str(i): {"form": "giwa"} for i in range(6)}, "arch": [{"y": 30, "form": "gatehouse", "k": "sm", "pad": 2}],
                     "deco": pts("rack", (15, 13), (25, 13), (15, 19), (25, 19)) + grid("dummy", [16, 18, 22, 24], [16]) + pts("stone", (14, 22), (26, 22))},
 # 황궁: 금빛 큰 기와 전각, 향로, 정문 문루
 "hq_geumgun": {"seed": 33, "rc": "gold", "bs": dict({"0": {"form": "giwa", "wh": 38}}, **{str(i): {"form": "giwa"} for i in range(1, 9)}), "arch": [{"y": 19, "form": "gatehouse", "k": "sm", "pad": 2}],
                "deco": pts("censer", (17, 9), (24, 9), (20, 12))},
 # 십만대산 협곡: 해골 더미·횃불
 "hq_cheonma_1": {"seed": 35, "scatter": [["skull", 10, 8, 30, 34, 6], ["torch", 12, 10, 28, 34, 5]]},
 # 천마관: 검은 관문 문루, 화로
 "hq_cheonma_2": {"seed": 37, "bs": {str(i): MG for i in range(4)}, "arch": [{"y": 20, "form": "gatehouse", "k": "sm", "mg": 1, "pad": 2}], "scatter": [["brazier", 10, 8, 30, 30, 4]]},
 # 마교 성읍: 검붉은 기와, 홍등
 "hq_cheonma_3": {"seed": 39, "bs": {"2": MG, "3": MG, "4": MG, "5": MG}, "scatter": [["lantern", 12, 12, 28, 30, 6]]},
 # 혈마연무장: 목인·병기 걸이·화로·해골
 "hq_cheonma_4": {"seed": 41, "bs": {str(i): MG for i in range(4)}, "scatter": [["dummy", 12, 12, 28, 26, 8], ["rack", 10, 8, 30, 30, 3], ["brazier", 10, 8, 30, 30, 4], ["skull", 8, 6, 32, 32, 2]]},
 # 오당 광장: 다섯 당 앞 화로
 "hq_cheonma_5": {"seed": 43, "bs": {str(i): MG for i in range(6)}, "scatter": [["brazier", 11, 8, 29, 30, 6]]},
 # 장로원
 "hq_cheonma_6": {"seed": 45, "bs": {str(i): MG for i in range(3)}, "scatter": [["brazier", 12, 8, 28, 26, 3], ["censer", 12, 8, 28, 26, 2]]},
 # 천마신전: 거대한 검은 기와 신전, 화로 줄
 "hq_cheonma": {"seed": 47, "bs": {"0": dict(MG, wh=40), "1": MG, "2": MG}, "deco": pts("brazier", (16, 10), (25, 10), (16, 14), (25, 14)), "scatter": [["skull", 8, 16, 32, 30, 3]]},
 # 천마동: 정자 대신 바위굴
 "hq_cheonma_8": {"seed": 49, "bs": {"0": {"form": "cave"}}, "scatter": [["torch", 13, 6, 28, 15, 3], ["skull", 10, 6, 30, 20, 3]]},
 # 흑혈옥: 옥사 우리·해골
 "hq_cheonma_9": {"seed": 51, "scatter": [["cage", 10, 6, 30, 26, 8], ["skull", 10, 6, 30, 30, 4], ["torch", 10, 6, 30, 30, 4]]},
})

# ---------------- 세외오궁 대문파 본산 4장 (사용자 2026-11-11 '세외 5궁을 대문파로'). 소문파·중견 때 모양(small/mid)은 그대로 두고 big 을 더한다 ----------------
import copy
def seoe_big(D):
    S = D['SECTMAP']; L = S['look']; fort = L['fort']['big']; emei_b = L['emei']['big']; T = S['tiers']['big']['maps']
    def deco(m, add): m['deco'] = m.get('deco', []) + add
    # 야수궁: 통나무 궁·목책·맹수 우리 (맹수 길들이기 스레드 부탁: 우리를 넉넉히)
    y = copy.deepcopy(fort)
    for m in y.values():
        for b in m['builds']:
            if b.get('form') == 'tentB': b['form'] = 'log'
        m['yardG'] = 7
    deco(y['hq'], pts("cage", (11, 21), (13, 21), (27, 21), (29, 21)) + pts("skull", (20, 20)) + pts("hide", (16, 13), (24, 12)))
    deco(y['outer'], pts("cage", (11, 18), (13, 18), (30, 24)) + pts("skull", (19, 15)))
    deco(y['back'], pts("cage", (14, 13)) + pts("skull", (25, 8)))
    L['yasu'].update({"big": y, "gate": {"wallK": "pal", "tower": "watch"}, "titles": {"장로": "수왕 장로", "대장로": "대수왕", "전공 장로": "조련 장로", "의원": "수의"}})
    # 만독문: 움막과 흙담, 독 항아리·약초밭, 후산 독지
    m = copy.deepcopy(fort)
    for mm in m.values():
        for b in mm['builds']:
            if b.get('form') in ('log', 'tentB', 'shack'): b['form'] = 'hut'
        for fc in mm.get('fence', []): fc['k'] = 'mudw'
        mm['yardG'] = 9
        mm['deco'] = [d for d in mm.get('deco', []) if d[2] not in ('hide', 'logs', 'fire')]
    deco(m['hq'], pts("gpot", (20, 14), (14, 13), (26, 13)) + pts("herbbed", (15, 10), (25, 10), (11, 15), (29, 15)) + pts("skull", (13, 21), (27, 21)) + pts("cage", (20, 20)))
    deco(m['outer'], pts("gpot", (14, 19), (25, 18)) + pts("herbbed", (31, 16), (7, 12), (17, 8), (23, 8), (19, 18), (21, 18)))
    deco(m['back'], pts("gpot", (20, 12), (16, 13), (24, 13)) + pts("herbbed", (26, 6)) + pts("skull", (14, 6)))
    m['back']['ground'] = [[22, 13, 26, 15, 2]]
    L['mandok'].update({"big": m, "gate": {"wallK": "mudw", "tower": "watch"}, "titles": {"의원": "약당 독의", "장경각주": "독경각주", "장로": "독장로", "대장로": "대독장로"}})
    # 포달랍궁: 흰 벽 층층 궁전(potala)·금빛 둥근 지붕·초르텐 탑
    pd = copy.deepcopy(emei_b)
    for mm in pd.values():
        for b in mm['builds']:
            if b['k'] in ('main', 'elders', 'law', 'treas', 'lib', 'shrine', 'medic', 'guest'):
                b['form'] = 'potala'; b['tiers'] = 3 if b['k'] in ('main', 'lib') else 2; b['fl'] = min(b.get('fl', 1), 3)
            elif b.get('form') == 'pagoda': b['form'] = 'dome'
    pd['hq']['deco'] = pts("censer", (20, 10), (20, 15)) + pts("stupa", (14, 17), (26, 17), (16, 20), (24, 20))
    L['podal']['big'] = pd
    L['podal']['titles'] = {"지객 장로": "지객 라마", "장로": "라마", "대장로": "대라마", "장경각주": "장경 라마", "의원": "약사 라마", "호법": "호법 라마", "전공 장로": "무승 라마", "집법 장로": "계율 라마"}
    # 북해빙궁: 기본 틀 + 얼음 지붕(SECT_STYLE ice) + 얼음 기둥, 후산 얼음 못
    bk = copy.deepcopy(T)
    deco(bk['hq'], pts("icep", (14, 11), (25, 11), (15, 20), (25, 20), (8, 22), (32, 22)))
    deco(bk['outer'], pts("icep", (13, 13), (27, 13), (13, 19), (27, 19)) + pts("brazier", (20, 13)))
    deco(bk['back'], pts("icep", (14, 13), (16, 13), (24, 6), (26, 6)))
    bk['back']['ground'] = [[22, 9, 27, 11, 2]]
    L['bukhae'] = {"big": bk, "titles": {"장로": "빙궁 장로", "대장로": "대빙궁 장로", "의원": "한의", "지객 장로": "지객 궁녀장"}}
    # 장백파 (조선): 흰 벽 기와집(giwa)·담장, 문루 대신 홍살문(hongsal), 장승·솟대·장독대, 후산에 천지 못
    jb = copy.deepcopy(L['namgung']['big'])
    jb['hq']['builds'][0].update({"form": "giwa", "fl": 2, "wh": 38})
    for mm in jb.values():
        for b in mm['builds']:
            if mm is jb['hq'] and b['k'] in ('bell', 'drum'): b.update({"form": "giwa", "fl": 1})
            if b.get('form') == 'gatehouse': b['form'] = 'hongsal'
    jb['hq']['deco'] = pts("rack", (14, 11), (14, 13), (25, 11), (25, 13)) + pts("well", (15, 21)) + pts("onggi", (24, 21), (26, 21)) + pts("sotdae", (16, 16), (24, 16))
    jb['outer']['deco'] = [d for d in jb['outer']['deco'] if d[2] != 'rack'] + pts("onggi", (12, 11), (28, 11)) + pts("jangseung", (17, 28), (24, 28))
    jb['back']['builds'][0].update({"form": "giwa", "fl": 2, "wh": 36})
    jb['back']['deco'] = pts("sotdae", (13, 13)) + pts("stone", (16, 6)) + pts("pine", (25, 5), (27, 7))
    jb['back']['ground'] = [[22, 7, 27, 11, 2]]
    L['jangbaek']['big'] = jb
    L['jangbaek']['titles'] = {"지객 장로": "지객 원로", "장로": "원로", "대장로": "대원로", "장경각주": "장서각 교수", "장경각 서동": "서리", "의원": "의관", "호법": "무관", "전공 장로": "교련관",
                               "집법 장로": "사헌 원로", "총관": "도총관", "장부 집사": "장부 서리", "금고지기": "창고 서리", "외원 집사": "외원 서리"}
    S['names']['jangbaek'] = {"main": "백두전", "main2": "백두전", "elders": "원로청", "law": "사헌청", "treas": "호조각", "lib": "장서각", "shrine": "단군 사당", "guest": "객사", "medic": "약방", "pav": "천지 정자"}
seoe_big(D)
json.dump(D, open(P, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('ok', [f.__name__ for f in (namgung, moyong, paeng, jegal, dang, sama, hwangbo)])
