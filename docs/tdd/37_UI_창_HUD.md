---
title: UI: 창·HUD
src: [g_ui.js, g_screens.js, g_brief.js, g_gloss.js, g_wpop.js, g_icon.js, g_uipaint.js]
data: [glossary.json]
tests: [t38_hud.js, t16_sysmsg.js, t56_menu.js, t74_logpos.js, t146_glosswrap.js, t147_brief.js, t232_textfold.js, t233_icons.js, t234_winfold.js, t236_wpop.js, t114_qsoverlap.js, t111_quit.js, t208_byhhud.js, t240_uipaint.js]
etc: [tests/sweep_ui.js]
---
# UI: 창·HUD

> 로그·알림·HUD·스킬 바, 모든 창(인물·무공·행낭·임무·동료·생활·정세·강호사·지도·설정)과 NPC 대화, 제목·생성·윤회 화면, 글 줄이기(설명 팝업), 용어 풀이, 위젯 말풍선, 아이콘.

## 1. 무엇인가
모바일 세로 화면 기준. 창은 탭바 위 전체 페이지, NPC 대화는 아래에서 올라오는 시트. 긴 설명은 창 안에서 펼치지 않고 한 단계 더 들어가는 팝업. 목록에서 하나를 누르면 그 아래 말풍선에 설명과 단추.

## 2. 정해진 규칙
- UI 개편 방향은 간소화. 글은 원하는 사람이 한 단계 더 들어가 본다. 접었다 폈다 말고 팝업 (2026-12-19). 창 안 접기·펴기 금지.
- 새 창 글은 칩 한 줄 + 팝업으로, 문단을 쓰지 않는다 (v230 → v328).
- 용어는 없애지 않고 금빛 점선 → 누르면 두 줄 풀이, 본 용어는 무림록 '강호 용어'(G.glos) (v219). `.tw`를 지우지 말 것 (v227).
- 위젯 말풍선은 고르는 목록이 있는 모든 창에 (v325–327, 2026-12-18). 터치에서만.
- 글 대신 아이콘(무공·무기·물건, HUD 단추) (v320, v330).
- 같은 로그 줄이 잇달아 오면 '×n' (v194). 상태 칸 숫자는 남긴다 (2026-12-19).
- 별호는 HUD 이름 아래 줄 (v295). 메뉴 '종료'(저장소 선택·완전 종료·그만둔다) (v177).

## 3. 구조
- **g_ui.js**: log·banner(조사 고르기 josa), 스킬 바, 창들(renderOpen, wtabs 탭, `panelOpen` 훅), NPC 대화(`npcDlg`·`hqDlg` 훅), 행낭·무공 창(잊기 포함).
- **g_screens.js**: 제목(칸 칩·카드), 생성·윤회 화면, 입력 처리, toTitle·quitAsk.
- **g_brief.js**: chip·fold·briefList, 터치에서 briefWin이 details/fold → '›' 줄, 긴 note → ⓘ, 긴 카드 → '자세히 ›', 팝업 #ipop(IP·IPSEL). `HELP_ON=true`(테스트)는 옛 전체 보기.
- **g_gloss.js**: GLOSS, glossMark. **g_wpop.js**: 말풍선. **g_icon.js**: 32×32 SVG, icoBox·icoSvg·ICO_P.
- **g_uipaint.js**(동훈님 2026-12-22 "마지막으로 ui들 작업하자"): 둥근 단추·탭·얼굴 그림 한 장(`assets/paint/ui.webp`, `tools/uisheet.py`)을 CSS 변수 `--uia`로 걸고 `body.uip`를 켠다. 요소마다 `--up`이 칸 자리. 먹빛 판·은동 테 스타일은 g_head.html 끝 `.uip` 묶음. 크기·자리·동작은 그대로, 상태 칸만 얼굴(성별대로) 자리로 30px 넓다. 제목·생성 화면 바탕은 원경 그림(vista). `?gfx=old`면 옛 UI.
- CSS·DOM은 src/g_head.html.

## 4. 고칠 때 주의
- 새 창은 터치 화면 기준으로 먼저 본다(DEV 모드는 PC 화면). 테스트는 `?touch`가 없으면 PC 모드일 수 있다.
- 대화를 여는 탭 뒤 click을 한 번 삼킨다(eatClick) — 열린 창 단추가 손가락 밑에서 눌리던 문제.
- `span` 후손을 꾸미는 CSS는 괜찮다(.tw가 막아 줌).
- 화면 그림 확인은 tests/sweep_ui.js.

## 5. 관련 문서
UI 개편 계획 https://claude.ai/artifact/VgYdpss2KuWX2coEr7duXy , [38 터치](38_터치_모바일.md), [02 저장](02_저장_기록.md)(제목 화면 칸).

## 6. 변경 기록
- v219 첫 화면·용어, v230 설명 줄이기, v320 아이콘, v321–328 글 줄이기·팝업(PR #189), v325–327 말풍선.
- 2026-12-22 그림풍 UI g_uipaint.js: 단추·탭·얼굴·제목 바탕.

<!-- 코드 지도: tools/tdd.py가 쓴다. 손으로 고치지 말 것 -->

## 코드 지도 (자동)

| 파일 | 줄 | 첫 줄 설명 |
|---|---|---|
| `src/g_ui.js` | 452 | log, banner |
| `src/g_screens.js` | 231 | title, 캐릭터 생성, 윤회 |
| `src/g_brief.js` | 110 | v230 창 설명 줄이기 (동훈님 2026-11-02 "이런 설명들이 너무 글이 많아"): 개선 계획 3절. |
| `src/g_gloss.js` | 35 | 용어 눌러서 풀이 (v219, 개선 계획 3절 · 동훈님 2026-11-01) |
| `src/g_wpop.js` | 68 | v327 위젯 말풍선 (동훈님 2026-12-18 "팝업창 형태의 처리를 무공창 등 선택을 통해 조작이 가능한 곳에 일괄 적용, 우리 게임의 위젯 시스템"): |
| `src/g_icon.js` | 67 | v320 아이콘 (동훈님 2026-12-17 "아이콘을 적용하는건? 무공이나 무기 등"): 글 대신 그림으로 알아보게. |
| `src/g_uipaint.js` | 17 | 그림풍 UI (2026-12-22 동훈님 "마지막으로 ui들 작업하자") |

### `src/g_ui.js`
- 전역 함수 60개: `$` · `josa` · `log` · `logQuiet` · `pLogs` · `questTrack` · `fmtLeft` · `sysMsg` · `sysOut` · `winNote` · `showBanner` · `addText` · `esc` · `buildBar` · `press` · `meditate` · `txt` · `sty` · `qc` · `$t` · `tip` · `setW` · `hud` · `plabel` · `openPanel` · `closePanels` · `renderOpen` · `wtabs` · `B` · `pChar` · `forgetWhy` · `forgetNote` · `forgetArt` · `artIco` · `artRow` · `pArts` · `artCard` · `ARTS_HOW` · `pBag` · `bagRow` · `bslot` · `bagDet` · `bagKind` · `pBagSlots` · `pAlly` · `pLife` · `pHist` · `pHelp` · `openNpc` · `shopRow` · `shopList` · `buy` · `pNpc` · `pNpcBase` · `storageHtml` · `pHouse` · `openHouse` · `act` · `toggleMode` · `toggleRun`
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
- 전역 함수 15개: `chip` · `fold` · `briefList` · `briefClamp` · `plainP` · `ipT` · `ipAdd` · `ipBtn` · `ipHead` · `ipConv` · `briefWin` · `ipEl` · `ipDraw` · `ipOpen` · `ipClose`
- 거는 훅: `panelDrawn` · `panelOpen`

### `src/g_gloss.js`
- 전역 함수 4개: `glossMark` · `glossShow` · `glossHide` · `glossBook`
- 거는 훅: `npcDlg` · `panelDrawn` · `panelOpen`
- 읽는 데이터 표: `GLOSS`(glossary.json)
- 바꾸는 상태: `G.glos`

### `src/g_wpop.js`
- 전역 함수 8개: `wpOn` · `wpA` · `wpHtml` · `wpToggle` · `wpRow` · `wpPlace` · `wpAuto` · `wpReveal`
- 거는 훅: `panelDrawn` · `panelOpen`

### `src/g_icon.js`
- 전역 함수 5개: `icoSvg` · `icoBox` · `itemIco` · `formIcoKey` · `formSvg`

### `src/g_uipaint.js`
- 전역 함수 3개: `uiPos` · `uiPaint` · `uiFace`
- 거는 훅: `tick`

### 데이터 파일
- `data/glossary.json`: `GLOSS`

### 테스트
`tests/t38_hud.js` · `tests/t16_sysmsg.js` · `tests/t56_menu.js` · `tests/t74_logpos.js` · `tests/t146_glosswrap.js` · `tests/t147_brief.js` · `tests/t232_textfold.js` · `tests/t233_icons.js` · `tests/t234_winfold.js` · `tests/t236_wpop.js` · `tests/t114_qsoverlap.js` · `tests/t111_quit.js` · `tests/t208_byhhud.js` · `tests/t240_uipaint.js`  
돌리기: `node tests/run.js t38_hud t16_sysmsg t56_menu t74_logpos t146_glosswrap t147_brief`

### 그 밖의 파일
`tests/sweep_ui.js`

<!-- 코드 지도 끝 -->
