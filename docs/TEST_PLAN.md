# 統一驗收入口

每批以最新 PR HEAD 為準；[永久交接](PROJECT_HANDOFF.md) 與對應版本 QA 保存具體歷史，不在此複製所有數字。

| 門檻 | 方法 |
|---|---|
| 可重現安裝 | npm ci，package-lock 與 manifest 同步 |
| 型別、正式建置 | npm run build |
| 核心、舊存檔、UI、素材、架構 | npm test（保留歷史測試；新增 AST dependency guard） |
| 真 Chromium 正式網站 | npm run perf:smoke（PR + main build） |
| 資料追蹤 | perf-report.json，Actions artifact，記錄相同環境 p95/max frame、Long Task、JS/CSS gzip、JS exception |
| 手機/桌機人工試玩 | [V0858_PERFORMANCE_QA](V0858_PERFORMANCE_QA.md)，另查最新版本 QA |
| 正式發布 | Pages deploy 成功，使用者自行 merge；不重跑已有重複 Pages artifact 的 upload |

真 Chromium 390×844 DPR3 與 1366×900 桌面模擬並非 iPhone Safari 真機。每批要明確記錄未執行的人工測試。冷點金色與暖選分開量測，不能只看 p95。禁止降低原測試門檻以求通過。功能/規則改動補測成功、失敗、邊界與存檔相容性；純視覺改動也必須跑全套。


v0.8.63：資料驗證必跑 `tests/v0863-data-save-validation.test.ts`（全套 npm test 已涵蓋）。正向真 catalog 與遷移後 save，負向重複 ID、缺失引用、無勝利出口、無效數字；失敗報告附 path。保留原效能 smoke/trace/React fixture。


v0.8.64：正式 dist 排除 DEV marker、#/dev 無入口；獨立 Chromium DEV fixture 驗證診斷、replay、save isolation、監測停止。保留既有所有效能情境。操作參見 V0864_DEV_TOOLS.md。


v0.8.65：正式頁面 player journey 新增於 perf:smoke，驗證跨頁操作與存檔重讀；獨立 loot fixture 不等於完整通關。見 V0865_INTEGRATION_QA.md。


v0.8.66：兩關正式 UI 攻擊＋附加技能＋counter 計時器、存檔對照與兩組新 frame sample；原門檻保留，對峙 fixture 不等於完整通關。見 V0866_COMBAT_QA.md。


v0.8.67：committed combat impulse、原18效能/19 journey/React/DEV、六種 mission viewport geometry 與 reduced motion preference emulation；新4 Vitest，見 V0867_COMBAT_FEEL.md / #97。


v0.8.68：suspended shelter gate、fresh/legacy home/mission 真實 UI 與存檔、六種 hub RWD/最後功能可達及 idle sample；原規則與門檻保留。見 V0868_MISSION_HUB.md。


v0.8.69：城鎮 single ink veil，6 viewport 三街區往返/低動態/重複操作/原效能，見 V0869_TOWN_INK.md。


v0.8.70：combat polish 4 Vitest、兩關原 journey 追加粒子/投擲/committed 結果觀察，既有 responsive 與效能門檻保留；見 V0870_COMBAT_POLISH.md。


v0.8.71：反擊 committed 結果計時；4 combat edge fixtures 真 Chromium＋3 Vitest、原門檻與測試保留。見 V0871_COMBAT_EDGE_QA.md。


v0.8.72：兩關 combat journey 追加 counter 預選/鎖/解鎖時序，3 Vitest，所有原門檻與測試保留；見 V0872_TURN_PACING.md。


v0.8.73：11卡 motion profile 覆蓋、5類 CSS 實際攻擊、fixture reload readiness 與原效能門檻，見 V0873_WEAPON_MOTION.md。


v0.8.74：committed enemy pose、3 Vitest＋8 edge 真實姿勢/落空/低動態/存檔/效能，原測試及門檻保留；見 V0874_ENEMY_MOTION.md。


v0.8.75：12程序音色、3 Vitest＋9 edge WebAudio啟動時序/靜音，原門檻保留，見 V0875_COMBAT_AUDIO.md。


v0.8.76：三職業兩關固定種子、兩策略 1536 場對峙，原 reducer/preview、真實起手、缺武器、counter/HP/重播驗證；見 V0876_PROFESSION_BALANCE.md，原 Chromium 效能門檻不變。


v0.8.77：三職業兩關四防禦/補給配置，3072場固定種子原 reducer 對峙、實際裝備/負重、HP/磨損/反擊鎖、急救預覽與重播；見 V0877_COMBAT_SURVIVAL.md。原完整 Chromium 測試和效能門檻保留。


v0.8.78：事前準備/任務背包共享生存預覽、修復加成/磨損/回血物品/原體力公式5 Vitest，兩關 player journey 真 DOM 追加驗收；見 V0878_COMBAT_READINESS.md，原效能門檻保留。
