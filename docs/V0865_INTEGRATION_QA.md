# v0.8.65 第一階段工程總驗收

基準：main 22ad936，Pages run 47944485966；643 tests、96 files、8 smoke + 8 trusted trace + React/DEV fixtures 全綠。JS gzip233974、CSS134450、圖片7167584 bytes；城鎮/關卡 max16.8ms，桌面 overview33.3ms，合成首次金色283.4ms/282ms Long Task，8 trusted traces 16.7–16.8ms/0 long task。DEV fixture save unchanged、replay pass、monitor 61FPS（該測量窗）。不得宣稱首點波動根除。

本批在原 perf:smoke 增加 production player journey，CI 專屬 profile、固定台北午間 offset、原 UI button.click（非 trusted pointer；原8 trace仍保留）、保存每段成功檢查於 perf-report.json。流程：倉庫存領、午班商人購買繃帶、使用繃帶、旅店普通床位、牌組/人物/設定/舊城鎮/地圖路由、兩關地圖準備與進入、任務鎖、背包/劇情、保證觀察、撤退取消及確認、獨立 loot boundary fixture 勝利出口解鎖、第三關維持 planned、reload 核對經濟物資 RNG 進度。明確區分 loot fixture 與從頭通關；不等同全玩法、所有分支、所有設施或真機人工驗收。

本批只改 QA 腳本、測試、交接與版本，不更動玩家 runtime 規則或素材。若失敗先檢查真實 UI/存檔和測試條件，不放寬原效能預算。真 iPhone Safari、Android、桌面人工試玩仍待進行。下一批依使用者實測優先修正關卡體驗；不擅調平衡或劇情。
