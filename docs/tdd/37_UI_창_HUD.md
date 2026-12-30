---
title: UI: 창·HUD
src: [g_ui.js, g_screens.js, g_brief.js, g_sheet.js, g_gloss.js, g_wpop.js, g_icon.js, g_uipaint.js]
data: [glossary.json]
tests: [t38_hud.js, t16_sysmsg.js, t56_menu.js, t74_logpos.js, t146_glosswrap.js, t147_brief.js, t232_textfold.js, t233_icons.js, t234_winfold.js, t236_wpop.js, t114_qsoverlap.js, t111_quit.js, t208_byhhud.js, t240_uipaint.js, t242_loadico.js, t250_sheet.js, t261_winnote.js]
etc: [tests/sweep_ui.js]
---
# UI: 창·HUD

> 로그·알림·HUD·스킬 바, 모든 창(인물·무공·행낭·임무·동료·생활·정세·강호사·지도·설정)과 NPC 대화, 제목·생성·윤회 화면, 글 줄이기(설명 팝업), 용어 풀이, 위젯 말풍선, 아이콘.

## 1. 무엇인가
모바일 세로 화면 기준. 창은 탭바 위 시트: 요약(반 시트, 위로 맵이 보임) → 같은 창을 끌어올린 상세(전체 페이지). NPC 대화도 같은 시트. 긴 설명은 창 안에서 펼치지 않고 한 단계 더 들어가는 팝업. 목록에서 하나를 누르면 그 아래 말풍선에 설명과 단추.

## 2. 정해진 규칙
- UI 개편 방향은 간소화. 글은 원하는 사람이 한 단계 더 들어가 본다. 접었다 폈다 말고 팝업 (2026-12-19). 창 안 접기·펴기 금지.
- 새 창 글은 칩 한 줄 + 팝업으로, 문단을 쓰지 않는다 (v230 → v328).
- 용어는 없애지 않고 금빛 점선 → 누르면 두 줄 풀이, 본 용어는 무림록 '강호 용어'(G.glos) (v219). `.tw`를 지우지 말 것 (v227).
- 위젯 말풍선은 고르는 목록이 있는 모든 창에 (v325–327, 2026-12-18). 터치에서만.
- **팝업은 보기만** (동훈님 2026-12-23 "팝업은 정보를 자세하게 보여주는 창이야 그냥 뷰일뿐 해당 컨텐츠를 진행하는 용도가 아냐"): 설명 팝업(#ipop)·말풍선(#wpop)에 수락·완료·사기 같은 진행 단추를 두지 않는다. 단추는 목록 줄에 바로, 칸·무공처럼 고른 뒤 쓰는 것은 창 맨 아래 붙박이 단추 줄(#wact)에. (12-18의 '말풍선 안 단추' 규칙을 바꿈)
- **요약·상세 시트** (동훈님 2026-12-26 "간결하지만 자세한 내용을 볼 수 있는 뎁스가 존재하고 둘 모두에서 진행이 가능해야 해", 시안 https://claude.ai/artifact/TNNfYcMGvaBLucVCCqGEVn): 뎁스는 0 HUD → 1 요약 → 2 상세 → 3 풀이. 요약과 상세는 **같은 창**(새 창·팝업을 겹치지 않음)이라 진행 단추를 둘 수 있고, 진행 단추 줄(#wact)은 창 바닥 붙박이라 두 단 모두 같은 자리. 보기 전용 팝업(#ipop·말풍선)은 3단 풀이로만 남는다. 창을 열 때마다 요약부터(지도·기록·강호사·도움말·설정은 처음부터 가득, `SHEET_FULL`).
- 색 역할(새 색 없음): 금빛 = 지금 할 일, **주홍 인장**(#b23a2f→#7e231d, 금빛 테) = 진행 단추(`.btn.pri`), 비취 = 마침. 더 들어가는 곳 표시는 오른쪽 은동 동그라미 '›' 한 가지. 시트 손잡이 옆 ◆◇◇가 지금 단.
- **다시 그려도 읽던 자리** (동훈님 2026-12-27 "ui가 리프레시될 때 스크롤이 상단으로 이동… 많이 불편해"): `renderOpen`은 그리기 전 스크롤을 기억했다가 그리기 뒤 훅이 깎거나 옮기면 되돌린다(말풍선을 보이려고 옮긴 것 `WP_MOVED`만 예외). 열린 대화 창을 같은 사람으로 다시 여는 것(단추 뒤 새로 그리기, `panelSame`)은 스크롤과 요약·상세 단을 그대로 둔다. 다른 창·다른 사람·탭 바꾸기만 맨 위·요약부터.
- 오른쪽 아래 조작 단추 그림은 지금 장착한 무공·심법·보법·경공을 따른다 (2026-12-23).
- 글 대신 아이콘(무공·무기·물건, HUD 단추) (v320, v330).
- 같은 로그 줄이 잇달아 오면 '×n' (v194). 상태 칸 숫자는 남긴다 (2026-12-19).
- 창이 열린 동안 알림은 감추되, **창 단추를 눌러 나온 알림**(`act()` 안의 log → `.sysmsg p.act`)은 창 위에 띄운다. 단추가 아무 일도 안 할 때는 반드시 log로 까닭을 남긴다.
- 별호는 HUD 이름 아래 줄 (v295). 메뉴 '종료'(저장소 선택·완전 종료·그만둔다) (v177).

## 3. 구조
- **g_ui.js**: log·banner(조사 고르기 josa), 스킬 바, 창들(renderOpen, wtabs 탭, `panelOpen` 훅), NPC 대화(`npcDlg`·`hqDlg` 훅), 행낭·무공 창(잊기 포함).
- **g_screens.js**: 제목(칸 칩·카드), 생성·윤회 화면, 입력 처리, toTitle·quitAsk.
- **g_brief.js**: chip·fold·briefList, 터치에서 briefWin이 details/fold → '›' 줄, 긴 note → ⓘ, 긴 카드 → '자세히 ›', 팝업 #ipop(IP·IPSEL). `HELP_ON=true`(테스트)는 옛 전체 보기.
- **g_sheet.js**(2026-12-26): `SHEET`(1 요약·2 상세), `sheetApply`가 #win에 `sh1`/`sh2`, 머리줄 '상세 ▲/요약 ▼'(#wdeep), 손잡이(#wgrip, 화살표), 자리 표시(#wdepth). 펼치기: 위쪽 화살표(#wgrip, 요약 ︿·상세 ﹀)·#wdeep 누르기, 머리줄·화살표 위로 끌기(`sheetDrag`, g_touch.js 머리줄도 부름), '자세히 보기 ›'(.d2more). 글을 내려 읽어도 저절로 펼치지 않는다(동훈님 2026-12-28). 접기·닫기: 아래로 끌기(상세 → 요약 → 닫힘). 창 글의 `class="d2"`는 상세에서만 보인다(인물 창: 이름·경지 카드 아래 전부). 바닥 줄은 고른 것(WSEL)이 없으면 `WACT_DEF[창]`의 진행 단추(인물 = 수련하기)를 둔다 — 그래서 터치 인물 창 안 '수련하기'는 뺐다. CSS는 g_head.html '요약·상세 시트' 묶음.
- **g_gloss.js**: GLOSS, glossMark. **g_wpop.js**: 말풍선. **g_icon.js**: 32×32 SVG, icoBox·icoSvg·ICO_P.
- **g_uipaint.js**(동훈님 2026-12-22 "마지막으로 ui들 작업하자"): 둥근 단추·탭·얼굴 그림 한 장(`assets/paint/ui.webp`, `tools/uisheet.py`)을 CSS 변수 `--uia`로 걸고 `body.uip`를 켠다. 요소마다 `--up`이 칸 자리. 먹빛 판·은동 테 스타일은 g_head.html 끝 `.uip` 묶음. 크기·자리·동작은 그대로, 상태 칸만 얼굴(성별대로) 자리로 30px 넓다. 제목·생성 화면 바탕은 원경 그림(vista). `?gfx=old`면 옛 UI.
- **그림 아이콘**(2026-12-23, g_icon.js·g_uipaint.js): 무공 750가지를 하나씩 그리지 않고 겹친다. 기운 바탕 30칸(`icm.webp`, `motifOf(이름, 속성)`이 MOTIF 정규식 표에서 고르고 없으면 속성, 그래도 없으면 이름 해시) 위에 병기·몸놀림 30칸(`icf.webp`, `artFig(무공)`; 권 계열은 이름 끝 장·각·수·조). 물건은 50칸(`ici.webp`)에 하나씩, `matIco(재료)`·`itemBox(물건)`·`icFind(상점 줄 이름)`. `icoBox(이름, 색, 크기, 기운)`이 CSS 변수(--pf·--pm·--pi)로 자리를 건다. 묶기 `tools/iconsheet.py`(원본은 프로젝트 폴더 screens/gfx_1222/src/ico_*_raw.png). body.uip가 아니면(?gfx=old) 예전 선 그림.
- **조작 단추**: `uiLoadout()`(tick 훅)이 P.cur·P.sim·P.gkcur·P.bcur가 바뀔 때만 t_atk·t_ult·t_med·t_leap·t_step 그림을 다시 건다(`data-pic`='기운·그림'). 늘 떠 있는 단추는 `uiBake`가 제 칸만 128px로 구워 `--pic`에 건다(큰 판이 단추 크기마다 풀리지 않게). 창 안 아이콘은 `uiVar`가 건 blob: 주소를 쓴다. 무공 창 맨 위 장착 줄(`loadHtml`)도 같은 그림.
- **단추 자리**: wpAuto는 줄에 단추(.ib)를 남기고 긴 설명만 ⓘ 말풍선으로. wpPlace→`wpAct`가 말풍선 html의 단추 묶음을 #wact로 옮긴다. g_brief는 단추가 든 접는 칸·큰 카드 줄을 창에 남기고(`ipHas`), 팝업 본문에선 단추를 뗀다(`ipView`). 긴 목록이 둘 이상인 창(역참·맹 연락관)은 칩(.wseg, `SEG`)으로 하나씩.
- **행낭**(2026-12-23, g_ui.js `bagDoll`·`DOLL`·`pBagSlots`): 가운데 캐릭터 음영(`assets/paint/doll.webp`, 왼쪽 칸 남·오른쪽 칸 여, `tools/dollsheet.py`), 몸 자리 점(무기=손, 신발=발, 장신구=목, 의복=가슴)에서 선으로 이은 장착 칸 넷, 그 아래 공격력·받는 피해·이동 줄. 좌표는 358×282 무대 기준이고 CSS는 백분율이라 창 너비를 따른다. 아래 격자는 5칸, 칸 바탕은 모두 먹빛이고 등급은 테두리 색으로만, 그림은 칸의 74%로 같다. 장착한 것은 격자에 다시 나오지 않는다(E 표시 없앰).
- CSS·DOM은 src/g_head.html.

## 4. 고칠 때 주의
- 새 창은 터치 화면 기준으로 먼저 본다(DEV 모드는 PC 화면). 테스트는 `?touch`가 없으면 PC 모드일 수 있다.
- 대화를 여는 탭 뒤 click을 한 번 삼킨다(eatClick) — 열린 창 단추가 손가락 밑에서 눌리던 문제.
- `span` 후손을 꾸미는 CSS는 괜찮다(.tw가 막아 줌).
- 화면 그림 확인은 tests/sweep_ui.js.
- 새 창에서 한눈 요약에 필요 없는 카드는 `class="d2"`로 묶고, 늘 쓰는 진행 단추는 창 안이 아니라 `WACT_DEF`에 (요약·상세 같은 자리). 요약 반 시트는 화면 38% 아래라 창 안 단추를 누르는 테스트는 그 높이를 감안하거나 `sheetSet(2)`.

## 5. 관련 문서
UI 개편 계획 https://claude.ai/artifact/VgYdpss2KuWX2coEr7duXy , [38 터치](38_터치_모바일.md), [02 저장](02_저장_기록.md)(제목 화면 칸).

## 6. 변경 기록
- v219 첫 화면·용어, v230 설명 줄이기, v320 아이콘, v321–328 글 줄이기·팝업(PR #189), v325–327 말풍선.
- 2026-12-22 그림풍 UI g_uipaint.js: 단추·탭·얼굴·제목 바탕.
- 2026-12-23 그림 아이콘 3장, 장착을 따르는 조작 단추, 팝업은 보기만(단추는 줄·#wact), 목록 칩, 창 바탕 먹빛.
- 2026-12-23 행낭: 캐릭터 음영과 선으로 이은 장착 칸, 5칸 격자, 아이콘 비율 통일 (동훈님 "행낭 ui의 구성 즉 아이템 아이콘의 비율들이 너무 이상해").
- 2026-12-26 요약·상세 시트 1단계(g_sheet.js): 반 시트 요약 ↔ 상세 펼침, 바닥 진행 줄·주홍 인장 단추, 자리 표시 ◆◇◇·은동 '›', 설명 단추는 '?' 동그라미 (동훈님 UI 구성·뎁스 개선 시안 '진행해').
- 2026-12-27 다시 그릴 때 스크롤이 맨 위로 튀던 것: renderOpen이 자리를 지키고, 같은 사람 대화 창 다시 열기(panelSame)는 스크롤·시트 단 유지.
- 2026-12-28 내려 읽으면 저절로 펼치던 것 없앰, 손잡이 막대 → 펼치기·접기 화살표 (동훈님 "상단의 펼치기 접기 화살표가 있는건 어때?").
- 2026-12-31 창 단추를 눌러 나온 알림이 창에 가려 안 보이던 것(v328부터) 고침 (동훈님 "참오안의 버튼들이 작동을 안해").

<!-- 코드 지도: tools/tdd.py가 쓴다. 손으로 고치지 말 것 -->

## 코드 지도 (자동)

| 파일 | 줄 | 첫 줄 설명 |
|---|---|---|
| `src/g_ui.js` | 472 | log, banner |
| `src/g_screens.js` | 240 | title, 캐릭터 생성, 윤회 |
| `src/g_brief.js` | 123 | v230 창 설명 줄이기 (동훈님 2026-11-02 "이런 설명들이 너무 글이 많아"): 개선 계획 3절. |
| `src/g_sheet.js` | 44 | 요약·상세 시트 (동훈님 2026-12-26 "간결하지만 자세한 내용을 볼 수 있는 뎁스가 존재하고 둘 모두에서 진행이 가능해야 해") |
| `src/g_gloss.js` | 35 | 용어 눌러서 풀이 (v219, 개선 계획 3절 · 동훈님 2026-11-01) |
| `src/g_wpop.js` | 80 | v327 위젯 말풍선 (동훈님 2026-12-18 "팝업창 형태의 처리를 무공창 등 선택을 통해 조작이 가능한 곳에 일괄 적용, 우리 게임의 위젯 시스템"): |
| `src/g_icon.js` | 102 | v320 아이콘 (동훈님 2026-12-17 "아이콘을 적용하는건? 무공이나 무기 등"): 글 대신 그림으로 알아보게. |
| `src/g_uipaint.js` | 41 | 그림풍 UI (2026-12-22 동훈님 "마지막으로 ui들 작업하자") |

### `src/g_ui.js`
- 전역 함수 63개: `$` · `josa` · `log` · `logQuiet` · `pLogs` · `questTrack` · `fmtLeft` · `sysMsg` · `sysOut` · `winNote` · `showBanner` · `addText` · `esc` · `buildBar` · `press` · `meditate` · `txt` · `sty` · `qc` · `$t` · `tip` · `setW` · `hud` · `plabel` · `openPanel` · `closePanels` · `renderOpen` · `wtabs` · `B` · `pChar` · `forgetWhy` · `forgetNote` · `forgetArt` · `artIco` · `artRow` · `loadHtml` · `pArts` · `artCard` · `ARTS_HOW` · `pBag` · `bagRow` · `bslot` · `bagDet` · `bagKind` · `bagDoll` · `pBagSlots` · `pAlly` · `pLife` · `pHist` · `pHelp` · `openNpc` · `shopRow` · `shopList` · `buy` · `pNpc` · `pNpcBase` · `storageHtml` · `pHouse` · `openHouse` · `act` · `actDo` · `toggleMode` · `toggleRun`
- 거는 훅: `panelOpen`
- 부르는 훅: `artForget` · `npcDlg` · `panelDrawn` · `panelOpen` · `questDone`
- 읽는 데이터 표: `BELT_CAP`(amgi.json) · `COUPLE`(couple.json) · `SHOP`(economy.json) · `TIPS`(economy.json) · `TITLES`(economy.json)
- 바꾸는 상태: `G.board` · `G.house` · `P.bcur` · `P.fame` · `P.gkcur` · `P.good` · `P.hp` · `P.medit` · `P.mode` · `P.path` · `P.poison` · `P.qdone` · `P.qi` · `P.ride` · `P.run` · `P.silver` · `P.spouse` · `P.target` · `P.taught` · `P.tdok`

### `src/g_screens.js`
- 전역 함수 20개: `slotInfo` · `slotRow` · `slotPanel` · `toTitle` · `quitCard` · `quitApp` · `showTitle` · `renderTitle` · `refreshSlots` · `rname` · `rollGG` · `showCreate` · `ggTrait` · `renderCreate` · `renderSkip` · `beginLife` · `startPlay` · `showRebirth` · `resize` · `pickAt`
- 거는 훅: `panelOpen`
- 부르는 훅: `lifeBegin`
- 읽는 데이터 표: `GG_TRAIT`(character.json) · `NAMES1`(character.json) · `NAMES2`(character.json)
- 바꾸는 상태: `G.board` · `G.bonusParts` · `G.bonusVit` · `G.diff` · `G.duel` · `G.heir` · `G.house` · `G.nextStatus` · `G.storage` · `G.wisCarry` · `P.gateLock` · `P.goal` · `P.medit` · `P.path` · `P.reg` · `P.repath` · `P.talk` · `P.target` · `P.x` · `P.y`

### `src/g_brief.js`
- 전역 함수 18개: `chip` · `fold` · `briefList` · `briefClamp` · `plainP` · `ipT` · `ipAdd` · `ipBtn` · `ipHead` · `ipHas` · `ipView` · `ipConv` · `briefWin` · `segPick` · `ipEl` · `ipDraw` · `ipOpen` · `ipClose`
- 거는 훅: `panelDrawn` · `panelOpen`

### `src/g_sheet.js`
- 전역 함수 6개: `sheetOn` · `sheetApply` · `sheetSet` · `sheetDrag` · `sheetBar` · `sheetMore`
- 거는 훅: `panelDrawn` · `panelOpen`

### `src/g_gloss.js`
- 전역 함수 4개: `glossMark` · `glossShow` · `glossHide` · `glossBook`
- 거는 훅: `npcDlg` · `panelDrawn` · `panelOpen`
- 읽는 데이터 표: `GLOSS`(glossary.json)
- 바꾸는 상태: `G.glos`

### `src/g_wpop.js`
- 전역 함수 10개: `wpOn` · `wpA` · `wpHtml` · `wpToggle` · `wpRow` · `wpBar` · `wpAct` · `wpPlace` · `wpAuto` · `wpReveal`
- 거는 훅: `panelDrawn` · `panelOpen`

### `src/g_icon.js`
- 전역 함수 16개: `icoSvg` · `icIdx` · `icPaint` · `cellPos` · `motifOf` · `artFig` · `bobFig` · `icVars` · `icoBox` · `itemIco` · `itemMotif` · `icFind` · `itemBox` · `matIco` · `formIcoKey` · `formSvg`

### `src/g_uipaint.js`
- 전역 함수 7개: `uiPos` · `uiVar` · `uiBake` · `figL` · `uiPaint` · `uiFace` · `uiLoadout`
- 거는 훅: `tick`

### 데이터 파일
- `data/glossary.json`: `GLOSS`

### 테스트
`tests/t38_hud.js` · `tests/t16_sysmsg.js` · `tests/t56_menu.js` · `tests/t74_logpos.js` · `tests/t146_glosswrap.js` · `tests/t147_brief.js` · `tests/t232_textfold.js` · `tests/t233_icons.js` · `tests/t234_winfold.js` · `tests/t236_wpop.js` · `tests/t114_qsoverlap.js` · `tests/t111_quit.js` · `tests/t208_byhhud.js` · `tests/t240_uipaint.js` · `tests/t242_loadico.js` · `tests/t250_sheet.js` · `tests/t261_winnote.js`  
돌리기: `node tests/run.js t38_hud t16_sysmsg t56_menu t74_logpos t146_glosswrap t147_brief`

### 그 밖의 파일
`tests/sweep_ui.js`

<!-- 코드 지도 끝 -->
