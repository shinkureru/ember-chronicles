# 餘燼紀事｜永久跨對話開發交接（PROJECT_HANDOFF）

## v0.8.78｜戰鬥準備與生存預覽（#110，待最新 HEAD 驗收）
- #108 已合併 main 9a6844c Pages 48190171847 attempt2成功、698 tests；戰鬥16.8/50.1ms、9 edge16.8–33.4ms/0 LT；黑市冷選266.6ms/250ms LT、暖選16.8ms，#109持續追蹤非根治。
- 共用唯讀生存預覽接入事前準備及任務背包的既有捲動區：HP、防禦（下一任務修復加成）、4/6/8傷害示例、回血用品件數/名稱、低HP風險。使用原減傷/補給規則；修正舊80點制體力標示為共用實際無技能成本。原規則、存檔、黑市、避難所隱藏、素材、效能門檻不改。5 Vitest＋原兩關 player journey DOM驗收；待CI，未真機。見 docs/V0878_COMBAT_READINESS.md；#110追蹤，使用者自行merge。

---

## v0.8.77｜防具與醫療補給生存策略（待最新 HEAD 驗收）
- #107 已合併 main 741e87cb Pages 48188070045 成功，690 tests；戰鬥16.8/83.3ms、9 edge16.8–33.4ms、0 LT；城鎮16.8ms，黑市冷選166.7ms/162ms LT、暖選16.8ms/0 LT。
- 初始背心防禦10與全甲18在原始4/6/8傷害同為3/4/6（35%上限），全甲磨損分配與後續效果需量測。新增8 Vitest：3職業×2關×4配置×128種子=3072場；原 reducer、真正準備裝備/補給、負重、HP/磨損/鎖、補給預覽、重播。所有權為測試 fixture，非免費裝備或正常取得路徑；無技能/探索/交易/完整通關；防具會影響RNG消耗。原規則、黑市、避難所隱藏、原效能門檻不改。見 docs/V0877_COMBAT_SURVIVAL.md，待最新HEAD全綠再由使用者merge。

---

## v0.8.76｜三職業戰鬥平衡基線（待最新 HEAD 驗收）
- 首輪 CI 48185498220：build、689/689 tests 通過，1536場均結束；第1關純攻擊勝16/27/16，第2關1/10/1（各128，記者/騎士/滲透者）；滲透者用起手技能19/2，其他不變。Chromium 第3 edge geometry null；修正等待420ms bloom、中心 hit-test、真選牌標題/execute readiness，保留可信滑鼠、原門檻，補1測試及診斷；競態尚非已證明唯一根因，需完整CI。
- #106 前版 main 9f8c9192 Pages 48184232704 成功，681 tests；兩關 max16.8/50ms、9 edge 16.8ms/0 LT，城鎮16.8ms/0 LT，黑市冷點150ms/161ms LT、暖選16.8ms/0 LT。
- 新增 8 項 Vitest：三職業兩關、兩策略各128配對種子，共1536對峙場；原 sandbox/reducer/preview、實際起手、缺武器、counter lock/HP phase/勝利轉場、固定種子重播。輸出勝敗、平均回合/命中/反擊/受傷/技能/首回合成功率/體力。無 runtime 玩法改動、黑市原樣、避難所隱藏；原效能門檻保留。直接對峙非完整通關，未真機。見 docs/V0876_PROFESSION_BALANCE.md；待 CI 實測後再評估數值，使用者自行 merge。

---

## v0.8.75｜戰鬥音效與結算回饋（待最新 HEAD 驗收）
- #105 已合併 main a695ca7 Pages 48074334187成功，678 tests；兩關16.8/33.4ms、8 edge皆16.8ms/0 LT，城鎮16.8ms/0 LT，黑市合成150.1ms/143ms LT；JS gzip227232 CSS137387 圖片7167584。
- 五類出手＋7結算階段音色，原創程序合成短tone/noise、共用<=.25s noise buffer，已running graph才播、mute/背景/未解鎖不延後補播；原 master/effects/compressor/17錄音warmup保留。實際HP/武器提交marker/counter phase 驅動、移除舊重複警示/翻牌聲。原動畫、規則、存檔、黑市介面、避難所隱藏不改。新增3 Vitest、8 audio-on edge＋1 muted重擊對照，真WebAudio oscillator啟動順序/HP/phase與效能，低動態獨立音效；原門檻/流程保留。非聲學延遲、真機或聽感驗收；見 docs/V0875_COMBAT_AUDIO.md。最新HEAD全綠才使用者merge；下一批職業平衡分析。

---

## v0.8.74｜敵人反應與反擊姿勢（已合併／部署）
- #104 已合併 main bdee4e1 Pages 48071811090 全綠，675 tests；普通16.8/50ms、7 edge全16.8ms、戰鬥0 LT、兩關解鎖0ms；城鎮進150ms/158ms LT、返16.8ms；黑市合成200ms/203ms LT（冷點仍波動）；JS gzip226874 CSS136971 圖片7167584，0 JS例外。
- committed HP delta 普通/重、武器提交且HP不變/新counter waiting 為敵方閃避；windup/throw/recover/fall優先級，原 actor SVG 僅 transform/opacity，傷害與目標 rect固定；停用舊競爭動畫、filter及倒下滿版flash；原 phase/510ms/fall/hold/核心/數值/素材/存檔不變，低動態靜態死亡/取消裝飾、timer cleanup/attempt key。新3 Vitest、原7 edge加1落空實戰、實際CSS姿勢/低動態/存檔/效能，保留全部原門檻與流程。黑市原樣、避難所隱藏，非骨架/真機/聽感/完整通關。見 docs/V0874_ENEMY_MOTION.md。最新HEAD全綠才使用者merge；下一批音效。

---

## v0.8.73｜武器專屬攻擊動態（已合併／部署）
- #103 已合併 main dcb6800 Pages 48068023965 attempt2成功：672 tests、4 edge全過，兩關反擊後等待0ms；普通16.8/100.1ms、edge16.8/16.8/16.8/50ms、0 LT，城鎮16.8ms/0 LT，黑市合成299.9ms/301ms LT（仍波動）；JS gzip226305 CSS136702 圖片7167584。attempt1第二組低動態扳手選項逾時，未證實唯一根因。
- 五類 weaponMotion 對應11張 attack cards，五節點方向/旋轉/比例，弧線偏移<=24px、原終點與510ms保留，CSS transform/opacity無新DOM/依賴/素材/規則。原粒子/音效/數值/存檔不動，黑市原樣、避難所隱藏。新增3 Vitest、原4 edge 加3代表武器（5類實際UI、非全11張），新文件 timeOrigin/fixture stage/存檔關鍵欄位/等選項及診斷，原門檻與全流程保留。真機/美感/聽感未驗收。見 docs/V0873_WEAPON_MOTION.md。最新HEAD全綠後使用者自行 merge；下一批敵人動態。

---

## v0.8.72｜戰鬥回合節奏（已合併／部署）
- #102 已合併 main e78bb13 Pages 48063738374 全綠，669 tests/104 files、4 edge 全過；戰鬥16.8/50ms，edge16.8/16.8/16.8/33.3ms，皆0 LT；致命反擊提示2856ms；城鎮16.8ms/0 LT；黑市合成166.7ms/160ms LT；JS gzip226263 CSS136702 圖片7167584。
- 活敵一般攻擊 committed 後解除原2650ms visual hold，原 counter 2280ms，理論節省370ms；可在反擊期預選/技能但仍不可執行、撤退或使用背包（明確 bag counter guard）。原510ms flight、四階段、所有傷害提示、致命2850ms及擊倒2650ms保留。原核心/存檔/素材/數值不變。新增3 Vitest、原兩關 browser journey 追加預選/鎖/反擊結束100ms內可操作、原 save/效能/4 edge/各6尺寸/19 journey/React/DEV/market trace保留。黑市原樣、避難所仍隱藏。真機/音效/完整通關未測，詳 docs/V0872_TURN_PACING.md。全綠後使用者自行 merge；下一批武器專屬動態。

---

## v0.8.71｜第二階段整合精修（已合併／部署）
- 第二輪 CI 48062117738：build 成功、668/669，新增語法斷言誤用 literal backslash+n，未執行 Chromium。改以 String.fromCharCode(10) 組合真正換行；提交前以同一斷言與真 browser-smoke sampler 組合原 action 均通過語法編譯。正式程式/門檻不動。
- 首輪 CI 48061162885：668/668 Vitest、原城鎮/黑市及兩關戰鬥通過，新增 edge action 與共用 sample 的 observer 同作用域重複宣告，SyntaxError 尚未執行 edge。改為 edgeObserver 並加 exact action 語法組合回歸測試；不變更正式程式或門檻，重新完整驗收。
- #101 已合併 main c9c4eaf Pages 48059167885 成功：665 tests/103 files、兩關戰鬥動態與原流程通過；戰鬥 max16.8/50.1ms、0 LT，城鎮進出16.8ms/0 LT，黑市合成200ms/192ms LT；JS gzip226257 CSS136636 圖片7167584。
- 反擊結果的2750ms timer 改從 committed 開始；原致命2850ms hold、攻擊/反擊時長、核心數值與存檔不改；結算後卸載投擲物、移除隱藏速度線 DOM、HP回升清除舊傷害；短屏文字可換行。黑市介面不改，避難所仍隱藏。
- 新3 Vitest＋4 production combat edge fixtures（320短屏重擊、360低動態重擊、橫向擊倒、桌面致命反擊與手動離開），原 reducer 生成 seed/expected，正式 UI 核對結果、動態、存檔與效能；原19旅程/兩戰鬥/6尺寸各頁/React/DEV/market trace 保留，原門檻。非完整通關、全武器或真機，未實體振動/實際音效聽感。見 docs/V0871_COMBAT_EDGE_QA.md。最新 HEAD 全綠後使用者自行 merge。

---

## v0.8.70｜戰鬥打擊感第二階段（已合併／部署）
- #100 已合併 main 4d0692f Pages 48055108089 成功：661 tests，城鎮6 RWD/往返通過、route readiness254–264ms；進街區冷點166.7ms/171ms LT、返回16.8ms/0 LT；戰鬥16.8/50ms、0 LT，黑市合成100ms/60ms LT；JS gzip225908 CSS135925 圖片7167584。仍追蹤冷點。
- 原 weapon SVG/510ms flight/480ms counter、數值/RNG/存檔/震動不改；方向殘影、實際扣血5/8 rays（>=8重擊視覺）、原2.4s可讀數字；counter committed 才顯示結果/局部紅光，閃避無紅光、取消滿版速度線，限制390px寬；低動態/背景停止裝飾。新4 Vitest＋原兩關 journey 驗證實際 UI 先後時序/粒子/結果/效能，原六尺寸與全套門檻保留。重擊純測試、真機/全尺寸動態人工未測。黑市介面不改，避難所仍隱藏，見 docs/V0870_COMBAT_POLISH.md。最新 HEAD 全綠後使用者自行 merge；下一批整體體驗精修。

---

## v0.8.69｜城鎮墨色短過場（已合併／部署）
- #99 已合併 main 8bd5f79、Pages 48052212677 成功：658 tests、101 files；hub 6 RWD/新舊存檔通過，hub idle16.8ms/0 LT，城鎮往返16.8ms/0 LT，黑市合成冷點116.6ms/127ms LT；JS gzip226121 CSS135601 圖片7167584。
- 城鎮原 atlas/cover-fit/熱點/設施/美術保留，live 移除切片位移、大圖 reveal、左右幕簾，單 veil 160ms exit＋220ms arrival，返回反向微幅移動，header/status/footer 固定。預載不阻塞 route，managed timer cleanup、reduced motion/背景 finish、ref 防重複；保留歷史 CSS/helper 供回滾。新增3 Vitest、6 viewport 三區往返、reduced motion、重複 click 和路由耗時驗證；原門檻與所有原流程保留。慢網路與真機美感未測。黑市介面不動。見 docs/V0869_TOWN_INK.md。最新 HEAD 全綠才使用者 merge；下一批戰鬥精修。

---

## v0.8.68｜避難所暫停與任務主畫面（已合併／部署）
- 最新使用者指示 #97：黑市商人介面維持原樣，取消重排；後續優先城鎮過場及戰鬥精修，暫緩 NPC/第三關。每批響應式及原效能門檻。
- #98 已合併 main de1743f Pages 48049371770 attempt2 成功，655 tests；首次黑市合成冷點566.7ms/575ms LT 超標，第二次66.6ms/65ms LT；戰鬥 max16.8/83.3ms、0 LT，6 combat RWD通過。JS gzip234934 CSS134955 圖片7167584。冷點波動未根治。
- HomePage 不再掛載避難所；保留原設施/家具源碼與素材、存檔、原 reducer。兼容 gate 自動通過舊 shelter phase（原 action，缺值預設 warehouse）；正常開場/職業、兩關/城鎮/牌組/背包/人物/設定/黑市保留；返回文字改主畫面。無第三方依賴，未改戰鬥、交易及黑市版面。新增3 Vitest、fresh/legacy home/mission browser journey、6 hub RWD、1 hub idle sample，舊驗收保留。非真機，詳 docs/V0868_MISSION_HUB.md。最新 HEAD 全綠後使用者自行 merge。

---

## v0.8.67｜戰鬥手感第一批（已合併／部署）
- 使用者新需求 #97：優先戰鬥，暫緩 NPC/第三關；下一批隱藏避難所 UI（保留資料），再城鎮墨色短過場、總驗收（黑市重排已依最新指示取消）。每批響應式。研究來源與設計目標見 docs/V0867_COMBAT_FEEL.md、Issue #97。
- #96 已合併 main cd8edac，Pages 48046269090 attempt2 成功；第一次 Chrome debugger port timeout，未降門檻。651 tests、18效能、19 journey、React/DEV；合成黑市166.6ms/173ms LT、真輸入max50ms/0 LT；戰鬥 max16.8/50ms、0 LT。JS gzip234098 CSS134557 圖片7167584。
- 本批 committed HP/counter phase 驅動場景短促定向 WAAPI 震動、40/70ms 視覺 hold＋180/220ms total、原敵人圖後仰、動畫與實際結算音效對齊；HUD/按鈕固定，原 reducer/RNG/存檔/攻擊與反擊時間/數字停留不動。無實體振動、非 simulation freeze，後續再調校。新4 Vitest、六種 viewport geometry 與 reduced motion preference check；原18效能/19 journey/React/DEV fixture 保留。真機/實際美感人工未驗收，最新 HEAD 全綠才使用者 merge。

---

## v0.8.66｜戰鬥操作連貫性（已合併／部署）
- #96 初次 647/648（舊背包 handler 字串斷言，已修正），後續兩次 Vitest 648/648，但黑市合成首選 750ms/752ms Long Task、416.7ms/397ms Long Task 連續超標，未到戰鬥測試。保留原門檻。此 PR 追加低風險效能修正：原 13 gold/5 purple 光效節點預先掛載，未選隱藏/暫停，memo 固定光效；原 SVG 星芒直接彩色背景＋靜態 halo，移除每星芒 mask/filter，原圖與粒子數/階級色/時序保留。未證明 mask 為唯一根因，需 CI 量測。原冷點超標時仍收集後續 trace、戰鬥，最後必定 fail；保存部分報告，不放寬門檻。
- #95 已合併、main fc19c35、Pages 47948560923 成功：645 tests、19 journey、16 samples、React/DEV fixture；JS gzip233977、CSS134450、圖片7167584。合成冷點250ms/242ms Long Task，真輸入 max33.4ms/0 Long Task，主要場景16.8ms。
- 修正 counter 期間確認/撤退按鈕仍可點但 reducer 拒絕；保留選擇/技能預覽，禁止結算；攻擊動畫與 feedback hold 禁止進背包改動數值，缺武器禁止確認，場景/嘗試/關卡更動清理舊 prompt。原 reducer、數值、劇情、素材、存檔不變。
- 新3 Vitest及兩關 production combat journey（記者鋼筆＋輿論施壓、seed0/1（反擊閃避/命中）、獨立 confrontation fixture、實際反擊 timer/重複點擊/存檔與原 reducer 比對），新增兩組 rAF/Long Task sample，既有16效能/19跨頁/React/DEV全部保留。非完整通關或真機，未改平衡/NPC，見 docs/V0866_COMBAT_QA.md。單一 PR、全綠才由使用者自行 merge。

---

## v0.8.65｜第一階段工程總驗收（已合併／部署）
- #94 已合併、main 22ad936、Pages 47944485966 成功，643 tests、16 samples、React/DEV fixture 全綠；JS gzip233974、CSS134450、圖片7167584；真輸入16.7–16.8ms/0 Long Task，合成冷點283.4ms/282ms Long Task，暖選16.8ms。工程七批均已部署，仍追蹤冷點波動。
- 新 production player-journey.mjs：CI 專屬 profile/固定午間 clock offset、實際正式 UI 合成 button.click，驗證倉庫存領、黑市購買、消耗品、旅店付費、路由、兩關準備進入/導航鎖/背包/劇情/觀察、撤退取消與確認、獨立 loot boundary fixture 解鎖、第三關 planned、reload 進度/經濟/物資/RNG。原 16 samples、React/DEV fixture 與門檻保留；2 項合約測試。非完整通關、所有分支或真機驗收。
- docs/V0865_INTEGRATION_QA.md 記錄範圍；本批只改 QA、版本與文件，不調玩法/素材/存檔 schema。單一 PR、最新 HEAD 全綠後使用者自行 merge。後續依實測處理關卡體驗。

---

## v0.8.64｜DEV 隔離診斷與可重現沙盒（已合併／部署）
- #93 已合併、main a635463、Pages 47940606724 成功：637 tests、16 段效能及 React fixture；城鎮/關卡16.8ms、真輸入max33.4ms/0 long task，合成冷點233.4ms/233ms long task，桌面城鎮33.3ms；JS gzip234035、CSS134450、圖片7167584 bytes。
- 原 DevPage 直接 dispatch DEBUG 與清除存檔，改為玩家唯讀＋按需 catalog/current save 診斷＋獨立記憶體 sandbox；固定 seed、職業、兩關五場景、固定台北時間，原 reducer action/反擊步進、100步紀錄及重播比對，不修改活躍存檔。不是完整 UI/技能/跨頁 replay。
- Opt-in DEV rAF/Long Task 監測約每秒更新，背景/停用/卸載清理；不支援明示。DEV lazy route build gate，正式 /dev NotFound，dist marker 檢查；原原型設定重設與家具示範不在本批移除範圍。新增 6 Vitest、獨立 Chromium DEV fixture；原16效能+React fixture及門檻保留。無新依賴、玩法、素材、存檔 key/version 改動。
- 操作文件 docs/V0864_DEV_TOOLS.md。實機未測、非真 Vite server E2E。版本 0.8.64；單一 PR 最新 HEAD 全綠後使用者自行 merge，之後確認 Pages，才算本輪完成。

---

## v0.8.63｜資料驅動與存檔診斷（已合併／部署）
- #92 已合併、main `277536f`、Pages 47855443982 成功，16 段效能與 React fixture 通過；主要場景 max16.8ms，合成冷點 66.7ms/70ms long task，真輸入 max33.4ms/0 long task；JS gzip234035、CSS134450、圖片7167584 bytes。
- 新 validateCatalog.ts、validationPrimitives.ts、saveDiagnostics.ts：真實資料 key/id、引用、數值、掉落、商人、設備、診所、城鎮、關卡與場景圖、NPC enemy IDs、輪替選項；診斷輸出 path/message。無套件、原資料/遊戲規則不變。新增 8 項正負 fixture 與真實舊存檔遷移/重讀測試。保留 version=1 及歷史 migration markers，實際 loader/auto-save 未改。
- 只在 CI/後續 DEV 按需調用，不加入 runtime 每次 render/save。此為分階段資料護欄，非全量 schema 或遊戲可通關證明；未知存檔自動復原/備份、完整 NPC registry 尚未實作，不能宣稱所有壞存檔不白屏。下一批 DEV 可用此唯讀診斷，不在正式版暴露。
- 版本 0.8.63，保留原 8 smoke+8 trace+React fixture、原預算與素材，真機未測。單一 PR，最新 HEAD 全綠後由使用者自行 merge。

---

## v0.8.62｜核心領域模組化（已合併／部署）
- #91 已合併、main `71ab68c`、Pages `47850630497` 成功：624 tests、8 smoke+8 trusted trace+React 訂閱 fixture。合成黑市冷點 249.9ms/257ms Long Task；真輸入一次 66.6ms/76ms Long Task，其他 16.7–16.8ms，不能稱已根除卡頓。暖選 16.8ms。
- 本批由原 resolve.ts 712 行降為 453 行，搬移 19 個 action 分支至 marketReducer、townReducer、inventoryReducer、growthReducer，原 case body 逐字保留；GameAction 抽至 actions.ts，原 resolve.ts type re-export 相容。原 gameReducer 仍唯一入口、仍在原位置 structuredClone 一次，domain handler 接受原 state + reducer-owned draft，原拒絕/提示/成功回傳語意不變。無新增套件。
- 本批刻意保留戰鬥、搜刮、RNG、任務結果、開場與時鐘於原 dispatcher；不更改規則、UI、存檔 schema 或資產；不將 clone 策略同批重寫。新增跨域行為測試及原始輸入 immutability/rejected identity 驗證。歷史字串斷言如涉及搬移的程式，改指新位置，不刪除驗證。
- 版本 0.8.62；原 8 smoke+8 trace+React fixture 與原預算保留；真機未測。單一 PR，最新 HEAD 全綠才由使用者自行 merge。

---

## v0.8.61｜React 細粒度 Context 訂閱（已合併／部署）
- #90 已合併、main `7fa0c8f`、Pages 47846571893 成功：621 tests、8 smoke+8 trace，真 pointer max 16.7–33.4ms、0 long task、前100ms audio fetch 2、暖點 resume 0。合成冷點 66.7ms；跨 runner 不宣稱因果。
- GameProvider 保留唯一 useReducer、存檔與時鐘/戰鬥 effect；GameSlicesProvider 同一 render 透過 primitive deps memoize navigation、scene、world、HUD vitals、actions 五個 Context，無第二 state、無 effect mirror、無外部 store。useGame 舊 API 保留給真正需要完整 state 的頁面。
- Frame、GameRoutes、GameUtilities、ReturnMainLink 改窄訂閱並 memo；HudClock/HudVitals 分開訂閱，StatBar memo 只依原 props；GameFeedback 只略過 isClockOnlyUpdate。原 HTML/CSS/素材、傷害、金額、存檔、兩關維持。
- CI 增加 real Chromium 中獨立 test-only production React fixture：完整 useGame vs memoized narrow consumers 的 render count、實際 HUD 時鐘/HP DOM、職業更新；原 8 smoke+8 trace 與原門檻均保留。此 fixture 非正式頁面 profiler，不代表所有頁面零重繪；全 state 頁面與深層 reducer clone 仍待後續逐域改善。版本 0.8.61，真機未驗收；單一 PR，不自行 merge。

---

## v0.8.60｜黑市首點診斷與音訊暖機（已合併／部署）
- #89 已合併，main `a7710e9`，Pages `47843227606` 成功。原 616 tests、8 Chromium samples。單一 PR、不自行合併。
- 基準 CI `47844571439`（HEAD `ae21834`）619 tests、原 8 smoke、新 8 trace 全綠；原合成首選金 150ms /159ms long task；8 個真實 pointer 樣本（就緒+300ms）max 16.8ms/0 long task。AudioContext 建構 0.6–1.2ms，audio-on 首次 17 fetch、warm 仍 resume，靜音沒有。不能認定 WebAudio 造成合成長格或根除真機卡頓。
- 第二階段 runtime：sound.ts 避免 running graph 重複 resume，錄音非關鍵預載分批 3/120ms，當下 cue 立即 fetch＋原合成 fallback，mute/dispose 清理 timer；無更改遊戲、存檔、素材、視覺。版本 0.8.60；舊版本斷言同步。trace 第 1 輪立即、第 2 輪等待 300ms，新增 first 100ms fetch count。QA 見 docs/V0860_MARKET_INPUT_QA.md，實機未執行。
- 第一階段：保留原 smoke 及門檻，加入 CDP mousePressed/mouseReleased 真實瀏覽器輸入、兩次 audio-on 與 muted 冷/暖獨立 document reload，trace renderer main thread 分類（script/style/layout/paint/composite，區間可重疊，不是 GPU 或 React 專屬成本），測 AudioContext constructor/resume/decode 同步呼叫時間及 fetch 次數；raw trace 上傳。先量測再修正，不宣稱已優化。

---

## 工程批次 v0.8.59｜永久規範及自動化架構邊界（待 PR 驗收）

- **起點**：#87 已 Merge，main `d7f2fedd7256842d7b98edd4938e1a97a2b85353`，Pages run `47841794858` build/deploy 成功，610 Vitest、8 Chromium 樣本、0 JS exceptions。無其他 open PR。關聯 Issue #88。
- **實作**：根目錄 AGENTS.md；AI_CONTEXT 的新入口明確標記舊內容；新增 ARCHITECTURE、TEST_PLAN、DECISIONS、ASSET_REGISTER 索引。TypeScript AST 測試掃描 engine/data/types/initial 的實際依賴，拒絕核心外層、storage、非字串模組與直接 browser/timer 名稱；含正反 fixtures，並非全量純函式分析。既有 data→engine 與 initial→engine 依賴不強拆。
- **CI**：確認 manifest/lock 根依賴一致後，PR 與 Pages build 改 npm ci；既有 build、全部 Vitest、Chromium smoke、artifact 與部署競態保護維持。沒有新套件。
- **工程批次命名**：v0.8.59 為工作批次名稱；本批不變更玩家 runtime，package 仍 0.8.58，避免無意義的版本斷言 churn。沒有變更 src、素材、玩法、存檔、初始 9999 或視覺。
- **基準**：main 發布 run 的冷選金 83.4ms / 77ms long task、暖選 16.8ms / 0 long tasks，JS gzip 233204 bytes、CSS 134450 bytes；跨 runner 變動不代表已根除首點卡頓。最新 PR CI 與實機待驗證，不能冒充完成。
- **停止點**：單一 branch `refactor/v0.8.59-engineering-architecture`、單一 PR，latest HEAD 經 build/Vitest/Chromium 全綠才由使用者自行 Merge。下一批再做冷選 trace，不自行啟動。

---

## 2026-12-07｜v0.8.58 發布熱修復：GitHub Pages artifact 索引競態與重跑重複檔

- **前一個 PR #86**：使用者已 Merge（main `c83fe9e85f27fb5b4e678d725adcfd73f4bf9d59`），其 HEAD `5e04ae628ef8929a5dfec81180c81137826924c4` 全數通過 TypeScript/Vite、606 Vitest／88 測試檔與 8 段實際 Chromium 瀏覽器測試。含一次冷選金 200ms Long Task、暖選 16.8ms、三街區及關卡沒有 >50ms 影格；不能宣稱真機已測。
- **發布問題（不是遊戲程式）**：PR 合併後 push 觸發的 `Deploy game to GitHub Pages` run `47839069643` 建置和測試成功、Pages artifact 上傳成功，但 `actions/deploy-pages@v4` 下一瞬間報 `Found 0 artifact(s)`（GitHub Actions artifact indexing eventual-consistency race）。單純 re-run 同一 build-deploy job 會重傳同名 github-pages，導致 `Multiple artifacts named github-pages... Artifact count is 2`（已重現）。這個已知 upstream 問題追蹤於 `https://github.com/actions/deploy-pages/issues/451`。**同一 run 不應再重新上傳。**
- **本熱修復**：唯一分支 `fix/v0.8.58-pages-deploy-race`、單一 PR，自行 Merge，不動遊戲。`.github/workflows/deploy.yml` 將原一個 `build-deploy` 拆成 `build`（建置、Vitest、真 Chromium `npm run perf:smoke`、保存 `performance-main` 報告、Pages archive upload）及 `deploy`（`needs: build` 後，以 `gh api .../artifacts` 輪詢 30×2s 檢查**恰好一個**可用 `github-pages` artifact，再使用 `actions/deploy-pages@v4`）。重跑失敗只需要重跑 `deploy` job，不會產生第二個同名 artifact；`concurrency.cancel-in-progress: false` 避免途中被下一次發布中斷。工作流 token 增加 `actions:read` 用於安全查詢。
- **效能每批必跑的保證**：PR `validate-pr.yml` 已固定 Chromium smoke；本修復又在正式 main push 的 `build` job 加入同一 `npm run perf:smoke` 以及性能 artifact，避免正式發布漏掉運行速度／畫面流暢度檢查。CI 可比主執行緒與 rAF，但 Safari GPU 真機仍需人工驗收。
- **測試與操作**：新增 `tests/v0858-pages-deploy-reliability.test.ts`，四個測試防止合併成單 job、缺漏 artifact 等待、缺漏 CI + main Chromium 基準或改變存檔契約。本熱修復 PR #87 完成自動測試後給使用者自行 Merge，再以**新 workflow run**發布。舊失敗 run `47839069643` 已含兩份 artifact，不要再按 re-run failed jobs。
- **停止點**：不自行 Merge、也不為了部署變更任何 src/game、玩家存檔 schema、原 WebP/PNG 或遊戲特效，等新 PR 合併後檢查 `Deploy game to GitHub Pages` 新 run 的 deploy job 成功狀態。

---

### v0.8.58 補強｜瀏覽器實測驅動的金色商品格局部更新

- **首次瀏覽器量測發現的問題**：未拆分商品格時，CI Chrome 390×844 DPR3 的首次金色點擊測到最大 283.3ms 影格、276ms Long Task（其餘 6 段主要畫面均為 16.7~16.8ms p95）。不能因 p95 正常就忽略單次明顯卡頓。
- **實際修正**：黑市每件商品使用 `MarketOfferButton=memo(...)`，選中狀態單獨傳入 `selected`，`selectOffer=useCallback(...)` 保持穩定；原商品 Offer 物件來源 `useMemo`。點選紫金只更新兩個相關格子，其他卡片的 SVG、文字、底色與原動畫不重新生成。保留原 `market-v0831__wave-slot` 與交易按鈕、星芒元件和市場輪班。歷史測試對 inline `setSelectedId(offer.id)` 的字串比對改成檢驗穩定 callback + selected UI contract，沒有刪除任何回歸範圍。
- **改善後 CI 實測（HEAD 接近 `4583efb`）**：首次金色選取最長影格 **216.6ms**、Long Task **210ms**，仍有一次性的明顯初始化成本；紫色切回金色的第二次點擊最長影格 **16.8ms**、**0** 個 Long Task。標準 Chrome CI 上這次首次卡頓約減少 67ms，但不是 iOS Safari/GPU 的實測結論。8 段 rAF 測試都成功，無 JS runtime exception，3 區進/出及關卡最長影格約 16.8ms。主要 bundle gzip JS **233,202 bytes**、CSS **134,450 bytes**，原圖總計 **7,167,584 bytes**；新 CI 門檻會額外限制暖機後二次金色選取 >100ms 影格為失敗。
- **測試背景**：使用 GitHub runner headless Chromium software rendering，`document.querySelector(...).click()` 為合成點擊，不等於真實使用者 pointerdown/up；第一下亦可能涉及 WebAudio 首次初始化，不能武斷歸因全為金色 CSS。未來若 iPhone 真實點擊仍掉幀，蒐集 Performance trace 分析樣式重算與 WebAudio，依此下一批優化；不可宣稱已根除首點卡頓。
## 2026-12-07｜v0.8.58：靜態場景跳過重繪＋真實 Chromium 效能門檻（合併前必測）

- **起點**：PR #85 已由使用者自行 Merge；main `f779496a0509d2bcf337c34c9fcf7d2c6cabd82f`、開工時無 Open PR。本批單一分支 `perf/v0.8.58-render-runtime-smoke`、一個 PR，絕不自行 Merge。
- **玩家新增永久規範**：每一批都要檢查**運行速度與網站流暢度**。本批把 `npm run perf:smoke` 寫入 `.github/workflows/validate-pr.yml`（在 build＋Vitest 後執行），以真正已編譯的 Vite 生產網站和 headless Chrome CDP 實測；任何後續 PR 仍需此 CI 必經步驟。即使原本 v0.8.58 已有單元測試，沒有 Chromium 報告不得稱完成效能驗收。
- **量測方式**：`scripts/perf/browser-smoke.mjs` 不會隨玩家網站打包；Node 22＋Vite 內部 esbuild 產生隔離的有效測試存檔，啟動 `vite preview`，使用 GitHub runner 安裝的 Chrome devtools protocol／WebSocket。測試兩種 viewport：iPhone 13 Pro 邏輯尺寸 390×844、DPR3、mobile=true，以及桌機 1366×900（遊戲 frame 應鎖定 390px）。實際訪問總覽、三區之一的進出動畫、黑市金色展示品、關卡正式場景。以 rAF 測 frame median/p95/慢格比例、PerformanceObserver longtask、Performance.getMetrics 的 Layout/Style/Task 時間、瀏覽器 JS runtime error 與 gzip JS/CSS 傳輸量。報告產生 `perf-report.json`，由 GitHub Actions upload-artifact 30 日保存。
- **CI 可移植與誤差**：GitHub Actions headless Chromium 及軟體 GPU 非 Safari/Android 真機；CI 只阻擋明顯長格/超大資產/路由不成功，**絕不自動宣稱 60FPS**。可用 Chrome DevTools Performance、iOS Safari Web Inspector 與影片人工對照，但未實機驗證不能寫『手機流暢』。穩態記錄負載前後與工程參數，保留每次報告以供相同 runner 比較。
- **本批實作節省 render**：`SceneArtwork`（第一關大 SVG）、`AlleySceneArtwork`（第二關）、`MarketPortrait`、`BlackMarketSceneArt`、`MarketIdleSpeech` 均以 `React.memo` 包裝；場景只依實際 `scene` 或 vendor props 更新，動畫/隨機敘事自己的 state/effect 仍正常。`TownDistrictPage.tsx` 新 `memo(DistrictBackdrop)` 只含原街區 WebP+大面積霧光/局部光點，不會因每分鐘日夜時鐘或點選設施而重建影像/光點 DOM；熱點開店標籤依正確時鐘照常更新。
- **修復重複焦點工作**：v0857 已把 7 類設施/任務 dialog 掛到 useModalFocus，但 `TownDistrictPage` 仍保留舊 trapFocus document listener 和多餘首幀 focus，造成功能重複。此批移除該重複 listener／frame，保留 dialog 自己的 Tab/Escape/focus restore，返回休息過場仍保留必要的 trigger 焦點。
- **本機存檔性能**：GameContext 原本 `useEffect(saveGame,[state])` 在純 `WORLD_CLOCK_SYNC` 的分鐘變更也進行整個 JSON.stringify＋localStorage.setItem；現用 `src/app/clockOnlyUpdate.ts` immutable shallow comparison 專門略過『只有 world day/minute 改變，weather/clockBasis 及所有其他 state 都相同』的存檔寫入，`loadGame()` 每次都會重新投影現在的台北真實時鐘。實際戰鬥、裝備、金額、天候、任務、設定改變仍照舊同步持久化；不改儲存鍵/schema/dispatch 語意。
- **測試**：`tests/v0858-render-runtime-performance.test.ts` 驗證 clock-only vs real gameplay mutation、memoized stage SSR/原七熱點、無 duplicate listener、及 CI 有真正 Chrome rAF/longtask/資產體積檢查。歷史 602 tests 均維持，僅升 0.8.58 版號/一個過期的 duplicate focus 斷言。`docs/V0858_PERFORMANCE_QA.md` 是人工基準與實機紀錄格式。
- **停止點**：本批單一 PR，latest HEAD 經 TypeScript/Vite、全部 Vitest、Chromium 性能檢查及 report artifact 全綠，才通知使用者自行 Merge；不要未授權開始下一批或自行 Merge。

---

## 2026-12-07｜v0.8.57：全遊戲關卡／城鎮彈窗焦點及黑市渲染生命週期第三階段

- **基準**：PR #84 已經由使用者 Merge；最新 main `502692cec21968c87517d251d9faf931f157b0d8`；開工時沒有任何 Open PR。本輪唯一分支 `refactor/v0.8.57-modal-focus-market-render`、單一 PR、不得自行 Merge。
- **問題根因**：v0.8.56 只替真實黑市交易對話框建立 `useModalFocus`，但任務/城鎮多個模態窗仍各自安裝 Escape 事件或完全沒鍵盤焦點限制。父層 `onClose` inline callback 每次 render 換 identity 可能令舊 hook 無意義地拆裝 listener，未執行的 focus requestAnimationFrame 可能在關閉後奪回焦點。市場列表 useMemo 依賴整個 GameState，每次 WORLD_CLOCK_SYNC 就重新計算所有商品庫存與保護裝備條件。
- **共用 Hook 修正**：`src/hooks/useModalFocus.ts` 透過 useRef + effect 更新最新 onDismiss，不隨父組件重繪重裝鍵盤事件。入口仍聚焦第一個可操作物件、Tab/Shift+Tab 只能在 aria-modal 裡循環、Escape 關閉，Unmount 解除 keydown 並取消尚未執行的 focus frame，再恢復原觸發元素。新純函式 `src/hooks/modalFocusNavigation.ts` 供不依賴 DOM 的單元測試驗證 Tab 首末循環及失焦回圈。
- **套用到 11 個正式視窗**：7 個獨立對話框——任務背包、撤退確認、關卡設定、城鎮公共服務/情報酒館公告欄、診所、旅店休息及修理工坊；加上 ChapterPage 的搜查結束確認、技能卡、技能警告、完整劇情 4 個 inline Dialog。皆直接接 ref+tabIndex=-1、`useModalFocus`；移除每個獨立 dialog 的冗餘 `document/window keydown`。所有 Hook 在 React 頂層無條件呼叫，不為可見與否放入條件分支。
- **實際黑市渲染調整**：`BlackMarketPage.tsx` 商品 `offers` 改用精確的 `s.mode/ownedCards/bag/warehouse/equipment/attackDeck/protectedItems/economy.coins/economy.marketStock` 與 vendor.id 作 memo deps；行走的世界時鐘在商人未換班且經濟/庫存沒改時不會重新計算整份 offers。背包總重量與已裝備清單也用原資料 identity memoize；選中項目用 [offers,selectedId]。不改任何實際交易條件與商品價格。
- **場景載入保持可靠**：原 `useMarketSceneLoad` 的 active flag、Image.decode、15 秒錯誤/重試、換商人 key 隔離與 cleanup 保留。`retry` 改 `useCallback([key])` 以穩定 props，`MarketLoadingScreen` 用 `React.memo` 防止相同載入狀態的重繪。沒有抽換原圖或新增音效。
- **測試**：新 `tests/v0857-modal-focus-market-render.test.ts` 驗證純 Tab policy、Hook cleanup、七個獨立＋四個 inline dialog、真實市場精確 memo dependencies、載入 key+retry 與金額/存檔不變。保留此前 595 tests 與全部歷史檔，只更新相應版本與 v0829 重試函式的舊字串斷言。完整 CI build+Vitest 最新 HEAD 全綠後才能提議使用者自行 Merge。
- **界線**：手動 QA 檔 `docs/V0857_DIALOG_MARKET_RENDER_QA.md`，含手機 Safari／Android 的快速開關、Tab/Shift+Tab、Escape、城鎮多種設施與黑市跨班的實機檢查。CI 單元測試不等於已完成真實瀏覽器焦點驗收。沒有修改遊戲引擎/戰鬥任務、存檔格式/金額、14 張原始場景/HUD PNG、原有 iPhone 13 Pro 390×844 CSS viewport、紫金柔光與第一章兩關。
- **下一批候選（非本批）**：其他非模態 overlay 和大型場景，依實測 profiler 決定是否值得抽成 React Hook/拆 context，避免不必要的全量重構。**v0.8.57 停在單一 PR，不能自行開始下一批或合併。**

---

## 2026-12-07｜v0.8.56：戰鬥與黑市互動的 React 生命週期第二階段（待使用者 Merge）

- **起點**：前批 PR #83 已由使用者合併，開工時 main `2bc19b98047f6d7f44c5b767b472e88fa2a4e509`、無 Open PR。此批唯一分支 `refactor/v0.8.56-combat-market-lifecycle`，一個 PR，**不可自行 Merge**。
- **範圍**：以正式第 1～2 關的打擊飛行／任務過場，以及黑市商人語音／場景輪播／交易彈窗為主。v0855 城鎮低成本過場、紫金柔光、圖片 SHA256、遊戲 reducer、存檔 key/schema 與新存檔起始 9999 舊幣均不變。
- **可取消的動畫計時器**：新增 `src/hooks/timeoutRegistry.ts` 的 `createTimeoutRegistry()` 純 TypeScript 註冊表，保證 callback 執行後刪除、cancel(id)、cancelAll() 冪等且連鎖 callback 可取消；`src/hooks/useScheduledTimeouts.ts` 經 React useRef/useCallback/useEffect 綁定一個元件生命週期，卸載自動清除所有剩餘 timeout。這不是新 gameplay timer，不能替 reducer 做命中或金額決策。
- **正式關卡**：`ChapterPage.tsx` 原 flightTimer/afterTimer 兩個 `window.setTimeout` 改由 queueVisual() 管理，離開頁面或開始新 attempt/stage、返回 home/result 都取消殘留視覺 callback。`executingRef` 在同一 React state commit 前防快速連點，保留原 510ms 卡牌飛行和 DAMAGE_FEEDBACK_MS.enemyFallHold；仍由 `dispatch({type:'CHOOSE',...})` 唯一結算戰鬥。
- **任務過場**：`MissionTransition.tsx` 的計時器採 useScheduledTimeouts，`finished` ref 防「略過」與自動結束同時觸發第二次 RETURN_HUB；切至背景時暫停排程，回來後重播完整剩餘頁面時間（以重新計時降風險）；原 entry/enemy/victory/retreat 秒數與 defeat 手動結束規則全保留。
- **不必要的背景效果**：`EnemyTaunt.tsx` 和 `ThoughtWhisper.tsx` 透過 usePageVisible() 暫停/清理計時器，後者由逐次 push 的無限增長 timers array 改成固定 revealTimer/hideTimer 兩個槽，避免長時間開啟頁面累積 timer handle。`MarketIdleSpeech.tsx` 使用 usePageVisible() 啟停每十秒台詞輪播；`BlackMarketSceneArt.tsx` 使用 useVisualEffectsEnabled() 啟停每十二秒場景輪播，不在元件內重複建立 visibility/matchMedia 監聽。世界時鐘原本的 GameContext usePageVisible 訂閱照舊。
- **可及性**：新 `src/hooks/useModalFocus.ts` 為真正交易 `role=dialog aria-modal=true` 提供 Tab/Shift+Tab 包圍、Escape 關閉、進場焦點與離場恢復至前一商品按鈕，並解除 document listener 和取消焦點 rAF。黑市開發展示用的紫色/金色不可交易品**仍不彈出**交易視窗、Escape 只清選取；沒有影響售價、庫存或按鈕 disabled 原邏輯。
- **原黑市場景解碼 Hook 稽核**：`useMarketSceneLoad.ts` 已有 key/attempt 隔離、active flag、Image.decode、15s error/retry 和卸載清理，無證據需要重寫，故此批保留其原本穩健機制。沒有聲稱在 CI 測到實機 GPU/FPS。
- **測試**：新增 `tests/v0856-combat-market-lifecycle.test.ts` 以 Vitest fake timers 真正執行計時器註冊/取消/先後順序；搭配元件結構、SSR 與原 reducer 不變量驗證，更新舊 v0825、v0829 的「元件自建 visibility listener」斷言為「共用 Hook 擁有 listener」。所有歷史測試保留；版本 0.8.56。人工清單 `docs/V0856_COMBAT_MARKET_LIFECYCLE_QA.md`。
- **限制／下一輪**：這不是一次性重構整個遊戲所有 Effect。市場 Image 解碼、其他焦點 dialog 和更深層長清單虛擬化應以實際問題與回歸安全為優先逐批處理；不要只因 useMemo/useCallback 很強就包裝每一行純計算。手機/桌機跨路由人工 QA 仍需部署後完成。
- **停止點**：GitHub Actions 最新 PR HEAD build＋全部測試綠燈，才讓使用者自行 Merge；**不要自動 Merge，也不要提前開 v0.8.57**。

---

## 2026-12-07｜v0.8.55：城鎮效能、紫金柔光與 React 生命週期基礎

- **基準**：PR #82 已 Merge；開工 main `504f3db77949ccf044609a2dabcfce15e4444f83`；無其他 Open PR。單一分支 `perf/v0.8.55-town-lifecycle-and-rarity-glow`，只建單一 PR，不自行 Merge。
- **源碼根因**：v0852 在全畫面圖片轉場同時動畫化 blur/backdrop-filter/clip-path，返回分割圖片也變更 blur；v0853 紫金商品大量 repeating-radial-gradient 同心水波。這些昂貴動畫可能造成手機重繪掉幀；並非已測出的 FPS 數字。
- **轉場修復**：新最後匯入 `src/styles/_v0855-lifecycle-performance-glow.scss`，保留 3 區原圖的靜態模糊與局部光影；改為 transform/opacity 轉場。進詳頁 690ms、返回先 430ms 收合再 480ms 展開；不再於關鍵影格更新整張圖片 blur/clip-path。7 個實際熱點、酒館公告欄、原圖座標仍保留。
- **圖片快取**：`src/features/town/preloadTownImage.ts` 非同步 Image.decode()；hover/focus/tap 共用 Promise，最多留 3 張街區原圖，首點最多等待 1800ms，點選時有「準備場景…」。解碼失敗不阻擋導航。
- **稀有度特效**：`GoldRaritySparks.tsx` 不再輸出任何 market-gold-ripple DOM；紫色與金色展示都改為 5 個淡色不規則柔光，金色另保留 8 顆小星芒。正式商品/卡牌/技能 selected-only 的掃描水波框線停止，改用對應階級的輕柔光暈；未選底色與選中彩框、經濟/正式掉落不變。
- **React 生命週期**：新 `src/hooks/usePageLifecycle.ts`：useSyncExternalStore 管可見性與減少動態、useManagedTransitionTimer 管路由 timeout 並在 unmount 取消、useManagedAnimationFrame 管焦點 rAF、useMeasuredStage 透過 useLayoutEffect/ResizeObserver 只對尺寸變化更新。城鎮/避難所舞台及真正市場特效已採用；GameContext 用 usePageVisible 讓背景分頁停止時鐘 interval、回到前景才依真實台北時間同步。
- **維護範圍**：這批建立可重用生命週期架構、改造實際高頻頁面，不代表整個遊戲所有元件的 Effect 都已改寫。詳細 Hook 用法及未來遷移原則在 `docs/REACT_LIFECYCLE_GUIDELINES.md`。
- **保護**：不更動 14 張原始場景/家具、原 HUD PNG、遊戲數值、原兩個可玩關卡、交易、任務、玩家存檔 key/schema 或新存檔 9999 舊幣。
- **檢查與停止點**：新增 `tests/v0855-town-lifecycle-performance.test.ts` 與 `docs/V0855_PERF_VISUAL_QA.md`；保留歷史測試，只同步最新版本與變更後的合理斷言。CI build/test 全綠才建議自行 Merge。無法由靜態 CI 證明手機 60fps；實機錄影/Performance trace 仍需人工。不得自行開始 v0.8.56。

---

## v0.8.54｜恢復正式關卡入口（玩家測試專用）

- **基準**：先前 PR #81 已 Merge，main `5a77aa1d1b56ae7ab457f3b38ef7cab9c517853d`。本批僅一個分支 `fix/v0.8.54-restore-chapter-access`、一個 PR，不自行 Merge。
- **問題根因**：第 1 關《失蹤的倉庫員工》與第 2 關《後巷的目擊者》的正式劇情/戰鬥系統一直還在；因 v0.8.38 避難所取代首頁世界地圖，通往 `/world-map` 的入口被移到建設抽屜底部，並被 `import.meta.env.DEV` 擋住，所以 GitHub Pages 正式 build 沒有玩家可見的關卡入口。
- **實作**：在 `src/features/shelter/ShelterHomePage.tsx` 避難所場景下方、原四格功能列上方，新增一列「第一章 · 關卡挑戰」主按鈕，選過職業後可從任何正式 build 進 `/world-map`。缺少職業的存檔會先顯示選職業按鈕，點下開啟既有建設抽屜，並將 `ProfessionSetup` 移到抽屜最前面，選完自動關閉抽屜；不跳過原必經開場及避難所選擇流程。抽屜內的原開發地圖連結也改成正常可用。
- **返回路徑**：`src/features/preparation/PreparationPage.tsx` 由準備頁「返回地圖」回到 `/world-map` 而非避難所首頁。世界地圖 `src/features/world-map/ChapterMapPage.tsx` 頂部新增「返回避難所」明顯連結。關卡完成 `RETURN_HUB` 原本已返回避難所，不修改。
- **關卡現況**：12 個地圖節點全部保留，第 1～2 關為 `playable`，第 3～12 關 `planned`，不能假裝已開發。新存檔只開第 1 關，第 1 關通過才解鎖第 2 關，保留 `SELECT_STAGE` reducer 的原進度限制，不開 debug 無限制穿關、不修改劇情/戰鬥/技能卡/道具/存檔/schema／HUD／金額 9999。
- **手機尺寸**：沿用 iPhone 13 Pro 390×844 CSS px 的桌機強制直式容器；新增 `src/styles/_v0854-restore-chapters.scss` 做 53px（小螢幕縮短）CTA、容器斷點及 focus/reduced-motion 支援。原四個功能按鈕與避難所畫面維持。
- **回歸**：`tests/v0854-restore-chapter-access.test.ts` 驗證有職業及無職業兩種 SSR、正式地圖連結、前兩關真實可玩、正常關卡解鎖、準備頁與地圖返回。保留全部舊測試，僅同步最新版本/SCSS import 與開發連結不再 DEV-only 的測試預期。
- **操作**：玩家自行 Merge PR，讓 GitHub Pages 部署。從避難所點「第一章 · 關卡挑戰」→ 第 1 關地圖節點 → 事前準備 → 開始任務。通關第一關後回主畫面，同樣路徑可進第 2 關。若未選職業，先從主按鈕選職業。**不需要刪除存檔**。
- **停止點**：本批僅恢復前兩關入口，無授權自動建立 v0.8.55。

---


## 2026-11-16｜v0.8.53 實際 HUD 與金色測試品：永久交接（待使用者自行 Merge）

- **基準**：前批 PR #80 已由使用者合併；開工時 main `67dc520ffde090785e008ffd39d0325c1b819bdf`，沒有其他 Open PR。此次只使用分支 `feat/v0.8.53-live-hud-gold-market-dev-smoke` 並建立單一 PR，不能自行 Merge。
- **問題根因**：UI Lab 使用 `LuminousProgressBar.tsx`，真正玩家 HUD (`Hud.tsx`) 則使用另一個小型 `StatBar.tsx`，導致前一輪 UI Lab 截圖的金屬端點、前緣高亮及液體流動層未直接套用正式 HUD。v0.8.50 的已選取商品被全球的統一灰黑背景覆蓋，Gold 的特效選擇器也限縮於 UI Lab，實際黑市從來沒有 Gold 商品可選；本批修正兩個實際斷層。
- **正式 HUD**：`Hud.tsx` 新增 `hud--v0853-real-meter`，現有兩條 `StatBar` 保持舊 API 和 `liquid=true`；在 `StatBar.tsx` 真實進度條增加左右金屬端飾、前緣光暈 DOM 及 progressbar ARIA，樣式位於最後匯入 `src/styles/_v0853-live-hud-gold-market.scss`。每條沿用原使用者雙色透明 PNG、不同週期的黑煙/液流以及 9+9 隨機種子粒子，現有 `meterPercent` 與 health/stamina 數值完全不修改。進度條仍控制高度 14～18px，不能回到先前 UI Lab 的 25px 厚條。
- **真實黑市實作**：新增 `src/features/market/marketVisualTestOffers.ts`，永遠列出恰好兩件唯讀開發測試商品：`dev_visual_purple`（禁忌紫）和 `dev_visual_gold`（傳說金）。這兩件放進所有五位商人的購買模式清單、無輪班時間限制、庫存展示為 1，點擊後只選取亮框與光效，**不彈出交易覆蓋視窗**，因此能完整看到金色星芒／水紋；`canTrade=false`、沒有買入按鈕。**兩項不加入 `MARKET_VENDORS.sellItems`、`ITEMS`、掉落池或存檔 `marketStock`**；永久是「可見性」，不是玩家無限買賣或真實金階交易機制。任何真實市集交易、購卡與價格維持原有 engine。
- **金色商品底色與動畫**：已選取的灰／綠／藍／紫／金方形商品格繼續顯示各自級別的彩色底盤；只有被選中的商品亮起相應彩框。金色測試品在選取時，透過 `GoldRaritySparks.tsx` 新增雙層明顯的暗金同心水紋與 8 個不共節奏的邊緣星芒。星芒採用使用者此次上傳的 `sparkle.png`、`sparkling (1).png` 的透明形狀輪廓，簡化向量曲線後重新上金色層，分別入庫 `src/assets/v0853-gold-sparkle-a.svg` / `...-b.svg`，使用 CSS mask、隨機種子固定方位、不同延遲與速度的短距離向外位移，漸顯漸隱。無 JS 每影格亂數、RAF、interval；reduced-motion/update:slow 會停止動態。
- **起始金額 9,999**：`makeInitialState()` 的新存檔 coins 改成 `9999`，因此每次在設定按「刪除本機存檔」重新載入後會獲得 9,999 舊幣。原有舊存檔的 coins 會繼續從 localStorage 還原，**不會重置或補發**。屬於開發期間起始錢的暫時規則，並不是永久經濟平衡設計。
- **UI Lab 正式下線**：從 `App.tsx` 移除 `/ui-lab` 路由、顯示元件 import、遊戲設定視覺 tab 與進入 UI Lab 的連結。原 UI 美術 SCSS 與 `UiShowcasePage.tsx` 仍作為**不公開、不可導航的歷史測試 fixture** 保留，避免丟失其他共用 UI 樣式和既有回歸測試；正式視覺已直接套進 HUD 與黑市，使用者無法再透過遊戲選單進入 UI Lab。
- **iPhone 13 Pro**：標準直式 CSS viewport 為 `390×844`、DPR 約 3。桌機維持 `min-width:700px` 專用置中寬 390px、高 `min(844px,100dvh)`；視窗小於 844px 時縮高，不讓模擬器超出螢幕。真實 iPhone 本身維持流動 `100dvh`，不是對其鎖死 844px。新增 `container-name:iphone-viewport` / `@container ... (max-width:420px)`，避免桌機 390px 機框仍套用 1920px window media-query 的問題；無法將桌機實際 DPR 偽裝為 3，字體與裝置 Safari 差異需實機驗收。
- **測試與停止點**：專項 `tests/v0853-live-hud-gold-market.test.ts` 覆蓋真 HUD SSR 光暈、9+9 粒子、使用者星芒向量輪廓、唯讀紫/金常駐、購買禁止、新舊存檔幣值、UI Lab 路由移除與 iPhone 13 Pro frame。原歷史測試保留，僅更新版號/最後 import、起始 9,999 與 UI Lab 取消入口的契約；全部最新 HEAD `npm run build`＋`npm test` 全綠後才讓使用者自行 Merge。人工 QA 在 `docs/V0853_REAL_HUD_MARKET_QA.md`，CI 綠燈不代表真實瀏覽器 GPU/FPS 已驗證。

---

## 2026-11-16｜v0.8.52 第七輪全項目視覺驗收修正（PR 待使用者自行 Merge）

- **基準**：前批 PR #79 已由使用者 Merge，main 17742eb4479234b47e728dbc18a4e5f3b4b699aa。工作開始時 Open PR 0。本批唯一分支 feat/v0.8.52-viewport-town-transitions-visual-audit，僅一個 PR，嚴禁自行 Merge。
- **實測問題/原因**：上一批截圖顯示城鎮三分總覽中間區塊出現大片黑空白；原 v0847 使用 img height=300%、負 top 位移以 % 切割，遇到裁切/動畫時組合不可靠。v0848 進詳頁首次呈現 width/height 100% 且 object-fit:fill，隨 useEffect/ResizeObserver 得到 cover-fit 後改尺寸，造成第二次跳圖。v0850 把五種未選底色全覆蓋成灰黑；v0851 金屬 6/4/3px 太粗；UI Lab 頁首仍寫 0.8.44。
- **桌機強制手機比例**：新 src/styles/_v0852-viewport-town-cinematic-audit.scss 在 min-width:700px 把主遊戲容器置中固定寬 390px、高最多 844px（視窗較矮時縮高）；真手機仍使用裝置自身大小，不需桌機 DevTools 模擬。
- **分區總覽切片**：TownOverviewPage.tsx 移除原 img 300% height + top:-100% 定位，三個區塊改為使用同一張未修改 city-overview.webp，以 background-size:100% 300%、background-position-y:0/50/100% 填滿，保留毛玻璃與場景動態光影。
- **進詳頁單一縮放幾何**：總覽展開圖與詳頁都使用中心 cover 裁切；DistrictStage 改 useLayoutEffect 在首幀 paint 前量出原圖與熱點共同的 coverTownStage，未量到先 visibility:hidden，修掉先拉伸後再次改尺寸。
- **iOS 風格過場**：外環/蒸霧/舊城點擊後進詳頁總時長 1050ms，cubic-bezier(.22,1,.36,1) 越近 keyframe 越慢，另有極淡光晕、圖片微縮放 1.024→1；進場文字不跟整個容器一起 blur。從主頁點城鎮設施進總覽，三段圖片分別從左/右/下方漸顯；從街區返回總覽，原城市 atlas 左右分割先滑入覆蓋詳頁 640ms，再在總覽滑出 750ms。reduced-motion/update:slow 直接導航並停止裝飾動畫。
- **級別底色**：黑市/卡牌/技能卡/UI Lab 未選取保留各自 --urban-slot-face 低飽和灰/綠/藍/紫底盤及暗金預留展示底色，仍不帶稀有度外框；選取才依 v0850 顯示彩框，Gold 仍只 UI Lab 視覺樣例，沒有真實金階掉落。
- **金屬框 ×0.7**：維持 v0851 原創 brushed-silver-v0851.svg 拉絲紋理；主框由 6px→4.2px、次框 4px→2.8px、輕框 3px→2.1px，小手機 4/3/2px→2.8/2.1/1.4px，普通 border-width 同步縮至 70%。城鎮設施、黑市交易詳情、卡牌詳情均保留。
- **第七輪完整稽核**：v0847 三街區毛玻璃、v0848 1+2+4 可點設施與酒館委託、v0849 原 PNG/9+9 異步粒子/黑煙流、v0850 selected-only 輪廓與 Gold 展示、v0851 三級 SVG 金屬框皆按源碼與回歸測試核對。不修改遊戲數值/物品/任務/角色/存檔格式，不覆蓋任何場景圖片。
- **實際驗收**：新 tests/v0852-viewport-town-cinematic-audit.test.ts 覆蓋 CSS/SSR/共用 cover 幾何/雙向轉場與跨版功能； docs/V0852_VISUAL_REGRESSION_QA.md 有逐項人工 QA。CI build/test 綠燈不代表 Chrome/iOS/Android 真實逐幀畫面已驗證。PR 完成後仍交由使用者 Merge，不自行進入 v0.8.53。

---

## 2026-11-16｜第七輪第 5／5 批 v0.8.51：拉絲粗糙銀色框材質＋全輪最終整合 QA（本 PR 待使用者 Merge）

- **GitHub 基準**：PR #78 已由使用者合併，main `246c69228ced5ae17260b726cb065e765d381c07`；無其他 Open PR。只建立一個分支 `feat/v0.8.51-silver-metal-final-qa`、一個 PR，**絕不自行 Merge**。本批結束代表第七輪功能開發完成，部署後的人工視覺驗收與手機效能仍需使用者確認。
- **靜態材質實際檔案**：新增 `src/assets/brushed-silver-v0851.svg`，128×128、原創、可重複鋪排的金屬刷痕/細凹點圖樣（112 道不均勻短刮痕、105 個微孔，刮痕出界時鏡像接續），不需線上尋圖、不觸及來源人物/原城鎮圖。SVG 只有靜態 path／ellipse，沒有 filter、影片、動畫、JS 或外部請求。CSS `url('../assets/brushed-silver-v0851.svg')` 由 Vite 打包為帶 BASE_URL 的 URL，避免 GitHub Pages 子路徑 404。
- **真正可見的材質與厚度**：新增最後載入 `src/styles/_v0851-brushed-metal-final.scss`，現有三層 `MetalFrame`：主框 6px 銀色紋理環/2px 主邊，次框 4px/2px、輕框 3px/1px，透過靜態 `background-image`、金屬過渡漸層、混色及 `mask-composite:exclude` / WebKit xor 建立立體框表面；對應 `::after` `pointer-events:none`，只在四邊顯示、不蓋住內容。無蒙版支援時仍保留 1～2px 標準金屬色邊線。窄手機／低高度框環縮減一級，防止文字空間被擠壓。
- **正式遊戲選擇性套用**：既有城鎮 `TownFacilityDialog.tsx`、黑市 `BlackMarketPage.tsx` 交易詳頁、卡牌圖鑑 `CardsPage.tsx` 詳頁（原 `role=dialog`）增加純外觀標記 `urban-metal-surface--v0851` 與主／次層級 class，不改任何 onClick、購買/委託/升級、對話框關閉事件、scroll 容器或遊戲狀態。UI-Lab `MetalFrame` 三級透過原 class 生效。商品稀有選取彩框／金色演示沿用 v0.8.50、HUD 原雙色 PNG/粒子沿用 v0.8.49。僅視窗外框金屬化，絕不讓每張商品卡、所有路由都鍍銀。
- **效能/可及性保護**：新增材質沒有 interval、RAF、Canvas、`feTurbulence` 等昂貴像素操作；CSS 紋理靜止、無 animation；`prefers-reduced-motion`、`update:slow` 和 `forced-colors` 均有安全分支；原有 Tab/Enter/role/dialog/scroll、觸控 44px 可達性與底部安全區由 v0846～v0850 既有 CSS 保留。瀏覽器放大 200%、320～430px 與各種視窗比例需人工再次確認。
- **原始資源與存檔**：保留 v0846 測試釘住的 4 張 768×1376 城鎮原 WebP 及 10 張倉庫原始圖的 SHA-256；v0849 使用者 HUD PNG SHA-256 仍由測試釘住。保留 7 處城市實體熱點 + 酒館二頁公告欄、3 區總覽過場、兩條非同步 9 顆粒子、黑市/圖鑑未選取無稀有框與金色 preview-only；不變更 `src/game/data/`、`src/game/engine/`、`src/game/state/`、任何價格/掉落/角色/任務/計時/存檔 schema。
- **整輪最終 QA**：`tests/v0851-silver-metal-final-integration.test.ts` 包含三層 SSR、靜態 SVG 紋理原檔、實際三種 dialog CSS/ARIA、完整街區與七處熱點、HUD PNG/非同步粒子、純展示金、真實經濟與存檔回歸、RWD/低動態/高對比保護。保留所有歷史測試，只同步最新版本/最後 import；`docs/V0851_FINAL_VISUAL_QA.md` 提供 Chrome/Edge/iOS Safari/Android 手動驗收矩陣。只有 GitHub Actions 最新 PR HEAD `npm run build` 和 `npm test` 全部成功才建議合併。
- **明確停止點**：此輪第 5 批完成只開一個 PR，使用者自行 Merge。v0.8.52 並沒有在本輪授權，下一輪需求須使用者重新指示。真機效能/光影/金屬辨識仍有人工 QA，不能將 CI 綠燈寫成已完成真機驗收。

---


## 2026-11-16｜第七輪第 4 批 v0.8.50：未選取只留底盤、選取稀有框與金色偶發星芒（本 PR 待自行 Merge）

- GitHub 基準：前批 PR #77 已由使用者 Merge；main cf121e898c17d3e3ce1237c6b1ec2a31368c8e48，無其他 Open PR。本批唯一分支 feat/v0.8.50-rarity-selected-gold-glimmer，第七輪第 4／5 批，不自行 Merge，不提前做 v0.8.51。
- 真實問題：v0.8.44～v0.8.46 的 .urban-slot__square、.urban-slot__rim、黑市商品外層 .market-v0822__product、圖鑑外層 .card-library-tile 均在未選取時顯示稀有度色框；先前只限制流光，並未移除彩色輪廓。本版新增 src/styles/_v0850-rarity-selection-gold.scss 最後匯入，集中做 selected-only 樣式。
- 選取來源：黑市 BlackMarketPage.tsx 現有 button 加 selectedId===offer.id 的 is-selected 和 aria-pressed；CardsPage.tsx 現有卡片 button 加 selectedId===variant.id && selectedLevel===variant.level 的 is-selected 和 aria-pressed；技能卡現有 is-selected 及 UI 實驗室原 selected 不重寫。不新增巢狀 button，不修改點擊觸發交易、升級、卡牌拖曳或彈窗。背景圖案未選取僅深色底盤與透明占位邊線，focus-visible 使用獨立中性 outline；選取後方按原 rarity/tier 對應顏色亮框。黑市外層產品框和圖鑑外層等級框未選取時亦改為中性。
- 金色只展示：使用者想要的金色稀有感由 UI 實驗室 selected gold 的三組 CSS 精細效果提供：雙層 11.3s/13.7s 不同步同心水紋、10.7s 稀疏短暫星芒、11.9s 間歇掠光。未選取完全停止動態。Gold 仍是 URBAN_RARITIES 預留展示級，實際 market 四色 gray/green/blue/purple、card 三色 gray/blue/purple 無改變。
- 既有功能保護：不碰 src/game/data、reducer、交易價格、存貨、掉落、卡片等級、狀態、角色/任務/時間、HUD、v1 存檔 schema、城鎮/倉庫 14 張原始圖片或 v0.8.49 PNG。只改 UI classes、樣式與 UI 實驗室說明。CSS 遵循 reduced-motion、update:slow、forced-colors，選中才啟動金色特效，沒有 canvas、interval、RAF。
- 測試、永久交接與停止點：package/lock 升 0.8.50；新增 tests/v0850-rarity-selection-gold.test.ts 與 docs/V0850_RARITY_SELECTION_QA.md，並同步歷史測試最新版本及最後 SCSS import。GitHub Actions 最新 HEAD build+test 全綠才建議 Merge；Chrome/Android/iOS 真人視覺/FPS 需部署後驗收。PR 僅一個，由使用者自行合併，通知後才開始第 5 批 v0.8.51 銀色金屬框材質與總回歸。

---


## 2026-11-16｜第七輪第 3 批 v0.8.49：生命／體力 PNG 金屬外框、獨立粒子與黑煙液流（本 PR 待自行 Merge）

- **起點**：前批 PR #76 已 Merge，main `503846b410ae020f52c3011404647ab1ee68467e`，無其他 Open PR。本批專用分支 `feat/v0.8.49-hud-liquid-particles`，只做第七輪第 3/5 批，完成後單 PR，使用者自行 Merge。
- **真實素材**：沿用使用者上傳的 `Modify_progress_bar_borders_a5936f49.png`（原尺寸 1336×183，SHA256 `58f816003c304f7376f24966a18a2219e0a252f439fb27bd5cd35bc9f3b2f3d9`），從原圖透明通道保留上下兩條金屬輪廓，降採樣為 512×70／128 色輕量 PNG，共 3187 bytes，Git blob SHA `24452939c598c214915e53d64768d8c6bd7d5e37`，SHA256 `108eb1e5f1c3f45f6c3670b390e576b5aff5a73588ce652843a041bdb260b196`，存 `public/assets/ui/hud-frames-v0849.png`。只新增這張新素材，不改城鎮/避難所舊圖。Vite BASE_URL 決定正式路徑，HP 擷取 PNG 上半段紅銅框，STA 擷取下半段銀青框。
- **實際 HUD**：`Hud.tsx` 在原生命／體力各自傳 `urban liquid` 旗標；`StatBar.tsx` 新增可選 `liquid=false`，原有普通與舊 urban 功能保持，繼續用 `meterPercent` 安全百分比，文字顯示真數字；只給液流版新 DOM 粒子和 PNG。正式 HUD 外框／填滿高度 13～17px（小型低高度）；從 `_v0849-hud-liquid.scss` 最後導入，局部 scope 為 `hud--v0849-fluid`。
- **兩組非同步**：HP／STA 各 9 個 0.8～1.85px 微粒子（比原 UI 實驗室3顆增加），不共用節拍；`hudParticles.ts` 用不同 xorshift32 種子在模組載入時建立穩定的分布、速度、相位、位移（避免 render 時 random 引起 hydration drift），CSS 分別使用 `v0849-hp-spray` / `v0849-st-spray`。不使用定時器/RAF/Canvas。填充區 2 組獨立 `v0849-hp-smoke` / `v0849-st-smoke` 以及不同速度的液流高光，低動態、慢刷新時全部停止。標籤與數值保持清楚；粒子不更動數值。
- **邏輯保護**：不改 player health/stamina resource、角色職業/能力、戰鬥、遊戲計時、任務、黑市、金錢、飢餓、存檔資料格式，不增加真正物品稀有度。此前四張城鎮圖片與避難所十張圖片的 SHA256 舊測試仍保留。
- **驗收與文件**：專項 `tests/v0849-hud-liquid-particles.test.ts` 驗證 PNG 二進位 SHA256、兩組精細非同步粒子、穩定比例與其他 StatBar 相容、低動態/窄屏及安全版號，搭配全部舊回歸。人工 QA：`docs/V0849_HUD_LIQUID_QA.md`。合併門檻最新 GitHub Actions `npm run build`、`npm test` 全綠；不宣稱 iOS / Android 真機 FPS 已確認。
- **停止點**：本批完成只產生一個 PR。使用者 Merge 通知後才開工 v0.8.50 商品稀有度選取外框；v0.8.51 金屬材質仍在後面。

---


## 2026-11-16｜第七輪第 2 批 v0.8.48：三街區滿版原圖、七處設施校正、情報酒館公告欄頁籤（本 PR 待自行 Merge）

- **版本基準**：第1批 PR #75 已由使用者 Merge，main `7f4aac241246e91e72a56d4c18263657f4febc2f`；開始時 Open PR 0。唯一分支 `feat/v0.8.48-fullbleed-district-tavern-noticeboard`；package / package-lock = 0.8.48。此第七輪第2／5批，不自行 merge，也不預做 v0.8.49。
- **場景滿版**：`TownDistrictPage.tsx` 保留原三張 768×1376 WebP，舞台採比例正確的 cover-fill，真正填滿整個街區可用畫面。先用共用 `fitPortraitStage()` 求 contain，再由新增的 `coverTownStage()` 計算共同放大倍率；圖片和熱點一起保持置中，不可只改圖片尺寸使點擊位置失準。不同畫面比例不可避免的邊緣裁切由預設收起、可開啟的設施清單補救。這批不修改避難所家具數學或圖片。
- **使用者黃點精準定位**：三張附圖只是視覺座標校準，**不得寫入專案、覆蓋原始圖片**。取得黃點中心／參考圖原長寬，換算百分比：外環旅店 14.99/48.81；蒸霧公共澡堂 20.80/44.21、公共食堂 84.33/40.21；舊城工坊 30.60/38.22、診所 17.80/55.10、酒館 88.73/44.67、訓練場 76.77/59.40。新 `townDistrictHotspots.ts` 僅保留 1+2+4=7 個實體場景入口，點該建物區域的原 button 才開啟原 dialog；公告欄不再外環單獨設點。
- **公告欄完整保留**：底層 `TOWN_FACILITIES` 仍 8 項。`TownFacilityDialog.tsx` 的 tavern 增加「酒館情報／公告欄委託」頁籤（tablist/tab/panel），切到公告欄時照舊顯示全部 `TOWN_QUESTS`，仍走原 `TOWN_ACCEPT_QUEST` / `TOWN_COMPLETE_QUEST` reducer，原現有獎勵/需求/每日鎖不變；舊 /town/classic 的獨立公告欄仍保留作回歸入口。
- **光影與互動**：新 `townDistrictLights.ts` 按原圖可見亮處設 7～8 個局部透明徑向光點，CSS `opacity+transform` 以不同週期呼吸；維持 v0.8.45 的既有薄霧與營業中提示。完整規則在 `_v0848-town-fullbleed-services.scss`，最後匯入且限於 `city-district-page--v0848`，不覆蓋總覽轉場、黑市、HUD；低動態/低更新率停止動態。重整顯示為原圖＋角落導覽，長列表預設 hidden，只有按「設施清單」才展開可內捲抽屜，仍支援 Tab/Enter/焦點返回。
- **測試及保護**：新增 `tests/v0848-town-fullbleed-services.test.ts`，測 3 圖 7 熱點比例與預設收合清單、共用放大數學、原八服務與公告欄對話切換、原交易/委託 reducer 與 CSS 降動態。保留 v0832～v0847 歷史測試、同步改版號與局部已變更的舊場景期望；v0846 14 張原圖 SHA256 固定值仍生效，所有原始圖片沒有更動。人工 QA 在 `docs/V0848_FULLBLEED_DISTRICT_QA.md`；GitHub Actions 最新 commit build + test 必須全綠，不能宣稱 iOS/Android 真機已實測。
- **停止點**：本批只建一個 PR，由使用者自行 Merge 並通知後，才開工 v0.8.49（PNG 生命／體力外框＋非同步細粒子與流紋）。不提前做稀有度彩框或金屬材質。

---


## 2026-11-15｜第七輪第 1 批 v0.8.47：城鎮滿版毛玻璃總覽與分區展開過場（本 PR 待使用者 Merge）

- **基準與停止點**：PR #74 已由使用者 Merge，最新 main d1b6ee5471312fe25da69cfb09d518fe24cb759d，起工時無 Open PR。本批唯一分支 feat/v0.8.47-town-overview-transition。原定第七輪五批 v0.8.47～v0.8.51，詳見 docs/SEVENTH_ROUND_VISUAL_ROADMAP.md。這次只做第 1 批，不預做第 2 批，不自動 Merge。
- **原圖**：三個街區仍取原 public/assets/town/city-overview.webp 同一張圖按 1/3 裁片，不重新繪圖或替換。三段滿版毛玻璃 backdrop-filter:blur(9px)，動態局部霓虹在玻璃後以 CSS transform/opacity 持續柔和呼吸，名稱以簡約繁體中文清晰置中。無動畫影片、canvas 或大範圍額外重排。
- **動態導航**：新增 townOverviewTransition.ts 純函數確定各區的位移方向；選上區：向下居中，下兩區向下淡出；選中區：上區向上、下區向下淡出；選下區：向上居中，上兩區向上淡出。同步疊入對應原始獨立街區 WebP，在中心由模糊解除並向上／下展開；900ms 後 React Router 導航。保留 Link 原生修飾鍵行為、避免連點、卸載清除 timer，prefers-reduced-motion 立即導航、update:slow 停止霓虹動畫。
- **範圍保護**：只修改 TownOverviewPage.tsx、新增局部 _v0847-town-overview-transition.scss 並最後 import；既有詳頁 TownDistrictPage、三區熱點和所有舊 8 項服務、營業時刻、角色、黑市、卡牌、HUD、避難所、遊戲結算和 localStorage schema 都不變。參考黃點重新定位、酒館公告欄頁籤與滿版詳頁明確留給 v0.8.48。
- **測試和文件**：package/lock 升至 0.8.47，新增 tests/v0847-town-overview-transition.test.ts（方向、三等分 SSR、原圖和路由、低動態與局部 CSS），保留全部 v0832～v0846 回歸；原四張城鎮 WebP、兩倉庫 JPG 和八家具 PNG 的 SHA256 保護不變。人工檢查項目在 docs/V0847_TOWN_OVERVIEW_QA.md，CI 不等於 Safari/Android 已人工完成驗收。
- **交接**：最新 PR HEAD 須 GitHub Actions build + test 全綠。PR 僅交由使用者自行 Merge；用戶明確說繼續才開始 v0.8.48。

---


## 2026-11-15｜第六輪第5批（**最後一批**）v0.8.46：都市科幻 UI／城鎮／避難所完整整合收尾（本 PR 待自行 Merge）

- **最新 GitHub 狀態**：第4批 PR #73 已由使用者 Merge，起點 main `0d2584570453f900d05f72fcda6e492d8f42ddf9`；開工時 Open PR 0。此批唯一分支 `feat/v0.8.46-urban-final-integration`，專注於原定 v0.8.42～v0.8.46 的第5批；提交後交由使用者自行 Merge。**此五批計畫在此正式收尾，不自行建立第6批或額外 PR。**
- **實作範圍：真實整合與效能**：新增 `src/components/ui/portraitStageFit.ts` 的純計算 `fitPortraitStage()`，原始標準場景 768×1376，以雙向 `min(containerWidth/artWidth,containerHeight/artHeight)` 等比例縮放。將原 `ShelterHomePage.tsx` 的 `ShelterStageFit` 及 `TownDistrictPage.tsx` 的 `DistrictStage` 改用同一函式，既有 ResizeObserver / window resize / 階段座標／所有家具 JSON x/y/z 百分比維持；修正重複邏輯，支援 320–430 手機、寬桌機與短高頁面。無測量／非有限值時保持預設或上次有效尺寸，不會產生 NaN CSS。
- **HUD 防呆**：`src/components/StatBar.tsx` 使用上一批共用 `meterPercent()`，在 NaN、Infinity、負值、max≤0 時保證 CSS 填充率回 0；超額仍最大 100%。原數值標示、原 CSS class `statbar`、頁面 HUD 生命/體力 opt-in 光澤保持不變，**不改真正角色 HP 或 STA**。
- **已套用之美術效能**：新增 `src/styles/_v0846-urban-final-polish.scss`，列在 `main.scss` 最後。黑市、卡牌庫、關卡技能卡大量紫階正方格仍維持一眼可辨的顏色/外框，*不再每張常駐動畫*：只在滑鼠 hover（真支援 hover+fine pointer）、鍵盤 focus-visible 或技能選取時啟動柔和流光；沒操作時將裝飾流光保持低亮靜止。這避免使用者在大型可捲動清單上一開畫面就同時驅動大量無限動畫。
- **城鎮與小裝置**：取消街區霧氣那層巨大 `filter:blur(14px)`（徑向漸層已經柔焦），保留慢速 CSS 霧氣與營業中 beacon；全部仍 `pointer-events:none` / backdrop 圖不更動。低更新率 `@media(update:slow)` 停止氛圍循環、reduced motion 全停止，包括互動流光；`@media(forced-colors:active)` 補鍵盤高對比 focus。對 ≤390px 或 ≤600px 高的城鎮觸控熱點恢復至少44px（上一批有縮成42/36px），對 ≤560px 高避難所四快捷也至少44px。保留城鎮清單和避難所 Drawer 各自可上下滾動，**不釋放全頁 lock**。
- **不變的規則**：黑市原四展示 tier `scrap,field,special,forbidden`→灰綠藍紫；卡牌原 `normal,rare,chaos`→灰藍紫，**沒有正式金色掉落**。不修改商品價格／庫存、五商人換班、卡牌傷害/升級、職業資源、手機手牌拖曳；城鎮 3 區/8 個原服務 dialog、金錢/飢餓/台北真實時間與每日限額都未動。避難所三選一、首次故事強制流程/任務防跳、空屋→獨立PNG層→8/8改高畫質完整 JPG 與圖層 JSON 也未動。
- **原始用戶圖資真正 SHA-256 保護**：本次新增 `tests/v0846-urban-final-integration.test.ts` 明列四張城鎮原 WebP 和倉庫 **兩張 JPG + 八件 PNG** 一共14項固定 SHA-256；持續保護 `public/assets/town/*` 與 `public/assets/shelter/warehouse/*`。圖資未經重新壓縮、更名、覆蓋或修改。
- **自動整合驗證**：新增 v0846 專項測試，包含 320/360/390/430/468/桌機比例無裁切，0/partial/8件家具 SSR、原三區各真實設施 SSR、物品稀有度非金色映射、CSS 動畫低動態/細部介面，使用真正 reducer 檢查食堂熱食以及黑市買繃帶舊幣/飢餓/背包，`saveGame()/loadGame()` 回存房屋/家具/貨幣/卡牌/飢餓，再使用 `resetPrototypeAndReload()` 驗只清遊戲的 localStorage key。另舊版 v0832–v0845 全部回歸測試仍在，最新版本 `package.json/package-lock.json=0.8.46`；需待最後 PR head `npm run build` 及 `npm test` 全綠。
- **UI Lab 與正式版分隔**：原 `#/settings`→「UI 實驗室」→`#/ui-lab` 可繼續比較5色、三級銀框與純 CSS 小火花；正式畫面只套局部方形底盤和輕量 HUD/城鎮氛圍。此輪正式版尚無新傳說金階系統、金色掉落、任何新任務／電腦隱藏支線或實作的公寓／地下防空室背景美術。舊版原型「刪除本機存檔並重啟」按鈕仍為測試用途，正式發行必經產品決策移除。
- **交付驗收界線**：詳細自動與手動 QA 記錄在 `docs/V0846_URBAN_FINAL_QA.md`。我們有 GitHub Actions 和 SSR／資料測試，**無法由 CI 自動聲稱已在 iPhone Safari/Android Chrome 真機檢驗動畫 FPS、字距、熱點位置與手指感受**；這些都應保留為使用者手動驗收。**PR 請由使用者 Merge**。此輪 v0.8.42→v0.8.46 五批已完結；後續新需求須重新規劃獨立批次，禁止自行延長。

---


## 2026-11-15｜第六輪第4批 v0.8.45：正式場景小範圍採用金屬方格與微動態（本 PR 待自行 Merge）

- **起點與合併界線**：v0.8.44 第3批 PR **#72** 已由使用者 Merge，`main` 起點 `2630331ab8f0ea0532d327deb2ac16605f91c06d`，起工時 Open PR 0。第4批唯一分支 `feat/v0.8.45-urban-ui-selective-adoption`；package/lock `0.8.45`。只做第4批；**不得自行 Merge**，不得做第5批 `v0.8.46`。
- **建立可重用純美術子元件**：新增 `src/components/ui/RarityArtwork.tsx`，把第3批 `SquareRaritySlot` 的內部 1:1 彩框抽離成**無 button 的** `<span>` 元件；`SquareRaritySlot.tsx` 改為共用相同美術子元件，其原 `button`、aria-pressed、selected/disabled 設計仍保留。供真實已有的黑市/卡牌/技能按鈕**只增加內層方形美術、避免在按鈕裡面放一顆 button**。
- **保留原系統等級，正式版不顯示金色**：新增 `src/components/ui/urbanUiAdapters.ts` 純視覺映射：現有黑市 `scrap→gray`、`field→green`、`special→blue`、`forbidden→purple`；現有卡牌 `normal→gray`、`rare→blue`、`chaos→purple`。無 gold 回傳值、無掉落機率/價格計算/稀有度儲存變更。等級1～5既有卡牌收藏升級不被誤認為金色品質；真正的市場卡牌仍是 Lv.1 複本。
- **黑市局部套用**：`BlackMarketPage.tsx` 的原 `market-v12__offer` button 保留，`market-v0822__product-top` 級別、名稱、`market-v0822__product-footer` 舊幣/庫存/持有、原點擊檢視與 buy/sell 動作不變。只在原 `market-v12__offer-icon` 裡掛 `<RarityArtwork>` 並加 `urban-v0845-market-art`，對應真正四階視覺。
- **卡牌圖鑑局部套用**：`CardsPage.tsx` 的原 `card-library-tile` button、等級、數量、功能卡成功率與成本/攻擊卡傷害與武器狀態/詳情/升級皆保留。只替換原 `card-library-tile__art` 裡面圖示。沒有碰 `CARDS`/`ATTACK_CARDS` 和 `ownedCards`。
- **關卡手牌局部套用**：`SkillHand.tsx` 保留旋轉/散開/滑鼠拖動、手機滑動、`isSkillCompatible`、不可用技能的 disabled、原 `onChange` 與職業資源預測，僅把卡牌圖片包進 `RarityArtwork`。無技能傷害/成功率或章節邏輯修改。
- **HUD 輕量對齊，避開大改**：`StatBar.tsx` 新增預設 `urban=false` 可選參數；只在 `Hud.tsx` 真實生命、體力條 opt-in `urban`，保留舊數字、`statbar` DOM、畫面格寬與原色。CSS 只加進度前緣少量光澤，**沒有**把大版 `LuminousProgressBar` 強迫塞入高度緊迫的章節 HUD。
- **三區局部動態**：`TownDistrictPage.tsx` 在原 768×1376 完整靜態圖片之上增加 `aria-hidden`、`pointer-events:none` 的 `city-district-scene__atmosphere`。以 CSS 緩慢 opacity/transform 呈現外環冷霧、蒸霧商街蒸氣、舊城淡霧，營業中熱點小圓點有弱呼吸光；打烊熱點不閃。圖層 z-index 低於可點熱點（原地區服務視窗/進度照常）；沒有影片、RAF、Canvas、重新下載圖片、不改熱點百分比座標。
- **CSS 範圍與低動態**：新增 `src/styles/_v0845-urban-selective-adoption.scss` 在 `main.scss` 最後 import；以 `.urban-v0845-*`、`.hud--urban-v0845`、`.city-district-page--live` 局部選擇器為主，不全域裝飾所有按鈕。窄螢幕 ≤375px 與短高 ≤590px 降低方格尺寸；`@media(prefers-reduced-motion:reduce)` 取消稀有度微光、霧氣及小燈動畫。其他原 `v0842` 避難所滿家具/空屋與開發 Drawer、`v0843` 真實城鎮8店、`v0844` UI Lab 都保留。
- **測試與驗收**：新增 `tests/v0845-urban-live-adoption.test.ts` 驗枚舉視覺映射包含所有商人販售/卡牌、不產生金色、正方美術不是第二顆 button、原市場/牌庫/手牌動作/路徑與生存 HUD/城鎮熱點不被替換、原減少動態/小手機樣式、原 reducer 商人購買扣錢且不變更測試前 state。更新 v0832–v0844 歷史測試最新版本與 CSS 匯入斷言；GitHub Actions 需最後 head `npm run build` 與 `npm test` 全綠。**CI 為自動檢查，不可宣稱手機 Safari/Android 已人工實測**。人工校驗請看 `docs/V0845_URBAN_LIVE_ADOPTION_QA.md`。
- **下一批明確停點**：等使用者自行 Merge 本批 PR 並說「繼續」才做第5批 `v0.8.46`，集中最後視覺/效能/響應式/存檔/真機人工驗收清單與文件。當次不得啟動其他 UI 大幅改版或新掉落機制。

---


## 2026-11-15｜第六輪第3批 v0.8.44：都市寫實 UI 共用元件庫與互動實驗室（待使用者 Merge）

- **真實基準**：第2批 PR #71（`v0.8.43`）已由使用者 Merge，最新 main = `a29f8aeec50b4b7e8e5c47949ae0737ceff698fc`，起工時 Open PR = 0。本批唯一分支 `feat/v0.8.44-ui-showcase-tokens`，只做五批規劃中的第3批；新版本 package/lock `0.8.44`。禁止擅自 Merge、禁止開始第4批 `v0.8.45`。
- **原則：先展示、再全域導入**：此批提供一套實際可用的 React 元件及隔離 UI 實驗室，**不會**改寫舊商人、卡牌、戰鬥 HUD、城鎮/倉庫頁；不修改 `GameState`、物品稀有度或存檔 schema，玩家現有主畫面、城鎮三分區及8店真實服務照舊。第4批待使用者看完元件並 Merge 後，才逐步套用；不得一次把整個遊戲按鈕套銀色重框。
- **可使用的遊戲頁面**：`#/settings`→第三分頁「UI 實驗室」→「進入 UI 設計實驗室」→`#/ui-lab`。不需要 GitHub 開發者連結，即使 Pages 測試環境也可點；仍在原有 `GameRoutes` onboarding 強制介紹與 mission route-lock 之下，任務進行中無法改址繞過防護。此為純展示頁，不取用 `useGame`、不 dispatch、改動滑桿/卡格不會更動角色狀態/貨幣/存檔。
- **共用 React 元件**：`src/components/ui/urbanUiTokens.ts`（色階/三級邊框/純計算 `meterPercent` 安全限縮），`LuminousProgressBar.tsx`（max和實際 current、反映>上限 `1250/1000` 和百分比最多100、`aria-valuenow` 限縮且 `aria-valuetext` 保留實際數字、tone`health|stamina|neutral`、動畫開關/粒子開關），`SquareRaritySlot.tsx`（真正 `button`、正方形底板 `aspect-ratio:1/1`、名稱與副文字在底板外、selected/disabled/aria-pressed），`MetalFrame.tsx`（主框primary、次框secondary、輕框light，視覺重量分級）。
- **五色皆為視覺提案**：`URBAN_RARITIES` 定義 gray 灰/一般、green 綠/精良、blue 藍/稀有、purple 紫/禁忌、gold 金/傳說（預留）；**未**更動 `src/features/market/marketProductPresentation.ts` 舊四階 `scrap|field|special|forbidden`，正式金色階級與掉落規則未開發，絕不可讓 Preview 選擇驅動商城物品價格、抽卡機率、角色能力。
- **純 CSS 微粒子**：`src/styles/_v0844-urban-ui-showcase.scss` 使用金屬漸層圖條、前端 flare、三個輕量小火花透過 `opacity`+`transform` keyframes，無動畫影片、RAF、Canvas、音訊、網路圖層。紫/金 square 只在底層有非常柔和滑動波紋。全套元件尊重 `@media(prefers-reduced-motion:reduce)`，禁止動畫；UI Lab 提供滑桿測試 health 0..1500/max1000、stamina 0..900/max900，動畫與粒子可獨立開關。CSS 限定在 `.urban-* / .settings-visual-lab`，`main.scss` 最後 import，**不能覆蓋既有 v0.8.43 城鎮與 v0.8.42 一頁式避難所 CSS**。
- **驗證**：`tests/v0844-urban-ui-showcase.test.ts` 驗米條安全範圍、超上限 ARIA、禁動畫/禁粒子、五色與選取、三級框、React SSR/UI Lab 路由、未有遊戲 state writes、CSS 動效/reduced-motion/窄螢幕，以及原城鎮/黑市/卡牌/倉庫/版本回歸；前批既有測試保持，更新歷史版號和最後 CSS import 斷言。由 GitHub Actions 於最後 head 跑 `npm run build` + `npm test` 全綠，手動桌機/手機/低動態真實視覺以 `docs/V0844_URBAN_UI_SHOWCASE_QA.md` 為準；CI 不等於真機驗收。
- **後續停止點**：第4批 `v0.8.45` 才把使用者認可的元件**局部套用**到黑市、卡牌、關卡選技與城市微動畫；第5批 `v0.8.46` 再做視覺、效能與全回歸驗收。必須先讓使用者自行 Merge 第3批並告知「繼續」，不得自行跨批。

---


## 2026-11-15｜第六輪第2批 v0.8.43：城鎮 3 個街區直接操作原有 8 設施（本 PR 待使用者 Merge）

- **基準核對**：使用者已 Merge 第1批 PR #70（v0.8.42），最新 main `8206a9f3bbbf8435157a3d62fdaa4cc3e203db79`，開工時 open PR 0。第2批唯一分支 `feat/v0.8.43-town-district-live-services`，本次唯一 PR **#71**；不自動 Merge，也不擅自做第3批 `v0.8.44`。
- **真正可操作的 8 入口**：`#/town/outer-ring` 可點旅店 (`inn`) 與公告欄 (`noticeboard`)；`#/town/steam-street` 可點公共澡堂/洗衣店 (`laundry`) 與公共食堂 (`canteen`)；`#/town/old-core` 可點地下診所 (`clinic`)、修理工坊 (`workshop`)、情報酒館 (`tavern`)、訓練場 (`training`)。三區合起來恰為 `TOWN_FACILITIES` 原8 IDs，沒有新增/替換功能；外環「尚未開放」僅供顯示，不可點擊。
- **沿用既有真實功能而非假互動**：`TownDistrictPage.tsx` 直接掛載原本 `InnRestDialog`/`RestCinematic`/`ClinicDialog`/`WorkshopDialog`/`TownFacilityDialog`，沒有複製價格、治療、屬性或 NPC 規則。選擇休息方案時先再次檢查 `getTownServiceLock` 才 dispatch `TOWN_SERVICE`，絕不可在服務鎖住時付錢或播放已成功的休息動畫。其他視窗原有 `getTownServiceLock`、`TOWN_QUESTS`、`CLINIC_BUY_ITEM` 等判定保持不動。營業/打烊皆可打開查閱，但關店會依既有引擎禁用購買。原 `#/town/classic` 所有功能仍原封不動。
- **場景熱點與真正清單**：新增 `src/features/town/townDistrictHotspots.ts`。美術圖目前是設計者提供、按 768×1376 設計的 3 張 WebP；依實際場景地點定比例熱點 x/y，不修改原圖。每設施在原圖上有可點毛玻璃標記，同時在下方有完整至少44px的可用清單，讓小螢幕與輔助科技不必只靠點圖片定位。這是視覺錨點的**初版人工估位**，不是設計師像倉庫家具那樣確認過的最終 JSON；需依人工 QA 和實際截圖調整。
- **修正上批整圖裁切風險**：前一版 `.city-district-scene` `background-size:cover` 可能裁掉上下建築，現改為 `DistrictStage` 搭 `ResizeObserver`，計算 `width=min(availableWidth,availableHeight*768/1376)`，背景 PNG/WebP 僅在等比的 stage 範圍內作 `<img>` 全幅，不再使用 cover 裁切；熱點與圖片同一個座標空間，避免各裝置偏移。
- **原有 UI/資料不回歸**：`src/styles/_v0843-town-district-live.scss` 只作用 `city-district-page--live`，`main.scss` 最後 import。保留前批城鎮總覽三等分、避難所一頁式主畫面及可捲動測試抽屜；保留 mission lock、台北真實時間、玩家的幣/飢餓/生命/物資/裝備/NPC與原舊存檔格式。新版街區顯示台北真實日期、階段與時鐘、幣、每個店家營業狀態與到訪次數，避免「看起來可以買」但其實關店。
- **焦點／互動**：所有標記與清單按鈕可 Tab/Enter/觸控、擁有 `aria-haspopup=dialog` 與 `aria-expanded`；開啟原視窗時將焦點移到視窗首顆按鈕，關閉時返回原本開啟的按鈕，避免使用者須從頁面頭部重新導航。休息動畫完成或跳過也返回原按鈕。店家原視窗新增 optional `backLabel`，新街區可顯示「返回{街區名}」，舊城鎮預設文字維持「返回避難所」。局部圖層不強制帶動大影片，尊重 `prefers-reduced-motion`。
- **測試與驗收**：`tests/v0843-town-live-services.test.ts` 覆蓋 3 路線×8設施的實際 SSR DOM 、8個熱點唯一性與位置、既有服務真 reducer 結算及 lock（購買熱食、休息每日2次、酒館情報每日一次、永久屬性訓練、非營業時間拒絕）、老城鎮路由仍在、500 舊幣測試情境下幣與飢餓變動。已保留 `v0842` 四張 user 原圖 SHA256 與 `v0838` 倉庫全部素材 checksum。實機 Chrome/iOS/Android 可點性與熱點藝術位置仍需依 `docs/V0843_TOWN_LIVE_SERVICES_QA.md` 人工確認，不可僅憑 CI 宣稱已實機測試。CI 最新分支必須 `npm run build` 與 `npm test` 全綠才能交付。
- **下一批切點**：由使用者 Merge PR #71 並通知後，才開始 `v0.8.44` 共用元件 Showroom：CSS/SVG 小粒子進度條、正方形稀有度商品框（灰/綠/藍/紫/預留金）與銀灰金屬框主/次/輕三層，先展示再選擇性導入。**不要**在第2批偷做素材外觀與稀有度業務邏輯。

---


## 2026-11-15｜第六輪：寫實都市科幻／三區城鎮入口與共用 UI 五批規劃（已執行第 1 批 v0.8.42，PR 待使用者 Merge）

- **基準核對**：PR #69 `fix/v0.8.41-shelter-scroll-collapse` 已 Merge，main `d917a8c1a0b7d2693f3fc86a4dadb8da681fb800`，開工未合併 PR 數為 0。**曾因對話中斷預先建立的第1批分支 `feat/v0.8.42-city-overview-shelter-hub` 已包含多筆真正程式/圖片 commits；恢復工作必須延續同分支，禁止重開重複 PR/重壓分支。** 使用者說「開始」代表只做第1批，後4批一律等 Merge 與使用者再說繼續。
- **用戶已定案區域與圖資**：總覽圖原圖 `Remove_text_from_buildings_f0a30ee0.png` 是三個場景上下合成；第1區 `外環高架區` 對應 `Future_technology_style_painting_0cfe0599.jpg`（客棧+現有公告欄+開發中），第2區 `蒸霧商街` 對應 `Future_technology_style_painting_380051dc.jpg`（公共澡堂+公共食堂），第3區 `舊城核心` 對應 `Editing_sci-fi_image_prompt_8c0172e6.jpg`（地下診所+修理工坊+情報酒館+訓練場）。三區總共涵蓋原有8種 town facilities，**不丟掉原 noticeboard 公告欄**；新增未開放設施不偷改數值。
- **真實美術上傳**：四張圖按原用戶圖片壓成高品質 webp，已真正以 GitHub 原始 binary blobs 放進 `public/assets/town/{city-overview,outer-ring,steam-street,old-core}.webp`。尺寸：總覽 768×1366，三個詳頁皆 768×1376。SHA256 由 `tests/v0842-city-overview-shelter.test.ts` 逐件校驗，避免只有占位空圖／CSS 背景假裝素材。路徑使用 `import.meta.env.BASE_URL`，兼容 GitHub Pages project subpath。未改用戶避難所原兩JPG、八PNG與版型JSON。
- **第1批結構**：`#/town` 預設三等分總覽圖，每段中央毛玻璃資訊卡，分別連到 `#/town/outer-ring`、`#/town/steam-street`、`#/town/old-core`；三個真實場景詳頁先顯示圖片、設施清單與返回總覽/避難所的導覽。**原城鎮服務、診所/工作台/客棧/澡堂/食堂等所有原功能仍在 `#/town/classic` 可操作**；下一批才把各場景的命中區與現有真實互動 dialog 串起來，不在第1批造假的服務按鈕。
- **避難所一頁式**：完全取代先前 v0.8.41「主場景長圖要整頁滾動」策略；新 `ShelterStageFit` 用 ResizeObserver 計算 `width=min(containerWidth,containerHeight*768/1376)`，按 768:1376 縮放**完整畫面**，不能 crop/拉扁/壓成零。首頁一頁不垂直捲動/拖曳；下方 4個快速入口=城鎮、倉庫、黑市、開發工具；家具場景照常點擊。原本所有已購家具清單、詳情、3類手動高亮提示、隨機/自動建造/重洗工具集中於**預設收起的內部可上下滾動 Drawer**，含 Escape、焦點返回，原存檔資料/角色/戰鬥引擎無變。
- **必須注意 CSS cascade**：`src/styles/_v0841-shelter-scroll-hotfix.scss` 本來對 `.app-main > .shelter-home-page.viewport-page` 有 `overflow-y:auto!important`。新專用 `src/styles/_v0842-city-shelter.scss` **最後 import**，用 `.app-main > .shelter-home-page.shelter-home-page--compact.viewport-page` 覆蓋，只對新避難所首頁 `overflow:hidden!important`。注意這不能改壞章節 HUD、舊城鎮、黑市捲動；開發 Drawer 自己需要 scroll 並保留手機 safe-area-inset。
- **第1批範圍鎖定**：僅新圖資、入口路由、三區詳頁骨架、首頁一頁式與開發抽屜、全部回歸及交接；**不實作**新 HUD/生命條粒子、正方商品格稀有度、全域銀框替換、蒸氣/動畫、正式設施按圖直接點擊與對話串接、不改存檔 schema。這些分別在後續批次實作。
- **測試與交接**：GitHub Actions `npm run build` + `npm test` 必須基於最終 PR head 取得全綠；`tests/v0842-city-overview-shelter.test.ts` 驗 4真實圖資 checksum、3區順序/映射/8既有設施、路由、原城鎮保留、一頁畫面縮放與抽屜、原HUD/角色/存檔不變。人工測試必看 `docs/V0842_CITY_OVERVIEW_QA.md`，CI 不能代替 Safari/Android 的真實圖片/手勢驗收。
- **五批停止點**：v0.8.42 **城鎮總覽+首頁收合**；v0.8.43 **三個區域場景內的實際服務入口與返回/狀態**；v0.8.44 **共用進度條 CSS/SVG 粒子 + 正方稀有度商品槽 + 銀灰框三層設計元件示範**；v0.8.45 **將已審核元件有選擇地導入既有商店/卡牌/避難所，城鎮熱點提示輕動態與響應式優化**；v0.8.46 **完整整合回歸、視覺效能與手動 QA、永久文件**。每一批只允許一個 PR，由使用者自行 Merge，才可下批。
- **開放設計問題**：正式 HUD 不應被本輪擅自重做；稀有度金色尚未正式有規則，v0.8.44 僅視覺預留；設施圖像哪裡閃爍、電腦隱藏支線、工作台關卡解鎖尚未定規則。正式開發測試購買面板仍需公開發行前移除/權限控管。

---


## 2026-11-15｜v0.8.41 緊急修正：倉庫主畫面被壓扁、無法上下滑動（待 Merge）

- **使用者真實回報**：已 Merge PR #68 的 v0.8.41、main `8e4f1e7943ad3e912579484fbf3eb4b5dbd60ff9`。使用者手機長截圖能看到「廢棄倉庫」標題、已建設8件清單、設施提示與 DEVELOPMENT ONLY 面板，**卻完全看不到應有的滿配置 JPG，亦無法手指／滑鼠向下拖曳頁面**。這是主畫面佈局錯誤，**並非玩家卡在開場／新手教學或有壞存檔**；不可要求使用者刪存檔以「修復」。
- **已查明根因**：早期 `src/styles/_viewport.scss` 為章節及緊湊菜單採用 `html,body,#root{overflow:hidden}`、`.app-main>.viewport-page{overflow:hidden!important;display:flex;flex-direction:column;min-height:0;gap:9px}`；倉庫新版 `ShelterHomePage.tsx` 仍帶 `page-stack shelter-home-page viewport-page`，繼承 `overflow:hidden!important`，而 `src/styles/_v0838-shelter-hub.scss` 也設 `.shelter-home-page{overflow:hidden}`。長直式倉庫美術 `ShelterScene` 的父層是可伸縮 flex child，於100dvh固定容器內被壓到接近零高度；玩家只能看到餘下控制元件。此前 v0.8.41 的 CSS「響應式規格」測試只確認 CSS 規則存在，漏掉跨版本 cascade 互相覆蓋，因此未抓到此問題。
- **實際修正**：新 `src/styles/_v0841-shelter-scroll-hotfix.scss` **最後 import**，高優先度選擇器 `.app-main > .shelter-home-page.viewport-page` 覆寫僅此頁 `overflow-y:auto!important`、`overflow-x:hidden!important`，維持固定 root/body 及任務專用 HUD；主場景及所有頂層子項 `flex-shrink:0`、專門維持768/1376 aspect ratio，空/部分/滿配圖均正常呈現。支援 mobile `touch-action:pan-y`、`-webkit-overflow-scrolling:touch`、短高520px、底部安全內距，場景沿原設計師 JSON/PNG/JPG 對齊，素材**一律未修改**。
- **桌面滑鼠拖動**：`ShelterHomePage.tsx` 使用專案已經修好的 `src/components/useVerticalDragScroll.ts`；與其他城鎮/黑市/工坊相同的 document capture 滑鼠拖動（>7px才阻擋點擊），touch 原生、滾輪和Tab鍵維持原行為，拖曳後不會意外點到家具或試買。倉庫造訪者選擇的基地、已有8件家具、資源、任務與NPC都不動。
- **防止重發**：新增 `tests/v0841-shelter-scroll-hotfix.test.ts` 驗根因 CSS、最後 import 修正優先度、場景不可縮、滿配 JPG/8個標記、既有桌面拖動 hook、只有避難所例外不改 global/missions。修正 v0839/v0840/v0841 測試中「最後樣式匯入」歷史斷言，保持 package **0.8.41**（同版號緊急修補）及原有美術 SHA256 測試。手動 QA 已附於 `docs/V0841_SHELTER_FINAL_QA.md`，CI 仍不能等同已做手機實機驗收。
- **GitHub 工作方式**：本次唯一 bugfix 分支 `fix/v0.8.41-shelter-scroll-collapse`，從已 Merge 的 main 建立**單一 PR，使用者自行 Merge**。不擅自開始第7批、不動正式 HUD/金錢/飢餓/NPC/家具正式玩法。原型測試按鈕仍非最終公開功能。

---


## 2026-11-15｜第五輪第6批 v0.8.41：六批避難所整合回歸與行動裝置操作（本 PR 待使用者 Merge）

- **開工真實基準**：第5批 PR #67 v0.8.40 已由使用者合併，最新 main `7c6e6d6f80fe34a7fffaabbff979291a9c60941e`，開工時 open PR 0。本批唯一分支 `feat/v0.8.41-shelter-final-integration-qa`、package/lock `0.8.41`。**僅建立一個 PR、永不自行 Merge，完成即停，不延伸第7批**。
- **六批架構保留**：v0.8.36 全畫面1.1秒啟動、刪除單一本機遊戲key後 reload；v0.8.37 故事/可跳過文字→不可跳過固定必敗教學占位→三基地選一；v0.8.38 倉庫空/滿 JPG + 八件透明原PNG + 設計師布局 768×1376、舊世界地圖獨立 `#/world-map`；v0.8.39 自由購入與隨機／重洗／自動建造 + 本機儲存；v0.8.40 PNG Alpha 互動、8設施資訊占位與三種事件提示基礎。
- **新增真正操作修正**：窄螢幕上 8顆場景標記可能互相遮住且觸控不夠大，v0.8.41 在畫面下方新增**所有已購設施的明確清單**（按鈕最小 44px，Tab/Enter/觸控皆可選取），只有 owned 才有項目。點擊場景/清單後將設施詳情用 `focus({preventScroll:true})` + `scrollIntoView({block:'nearest',behavior:'auto'})` 讓手機使用者可見，避免剛選家具卻找不到詳情。父層 hover alpha picker 不再覆蓋子標記自身的 hover 狀態。
- **狀態一致性修正**：刪除一件家具時，除了原本臨時提醒失效，現在也立即清除對該件家具的舊選取 ID；再次購買不會莫名重開先前面板。真正事件尚未實作，提示佇列只在該頁暫存；所有建築測試不改遊戲經濟、戰鬥、人物、飢餓、台北時間或其他世界狀態。
- **首次遊戲文案實際一致**：避難所三選一說明更新，倉庫已有正式圖片與家具，公寓和防空室仍無圖片、僅文字占位。刪除已過期的「v0.8.38 才導入」文字，選完仍由本人基地當首頁。
- **RWD 增補**：新 `src/styles/_v0841-shelter-integration.scss` 最後匯入，照顧320/360/390/720/1280、短高≤520、200% zoom的分欄/換行/可滾動、觸控 44px、桌面/鍵盤焦點與 `prefers-reduced-motion`。HUD 及其他城鎮/章節 UI 不重新設計；這些 CSS 是防溢出規格，不代表實機螢幕逐台驗證。
- **整合測試**：新增 `tests/v0841-shelter-final-integration.test.ts`，逐一驗三基地故事→必敗→選基地、舊存檔 migration 不清數值、刪本機存檔只刪遊戲 key、玩家任意購入順序與全滿/清空無副作用、**完整遍歷2⁸ = 256種擁有集合**且 Z 與位置一致、場景 JPG/PNG 結構、提示去重與非已購防護、舊關卡路由/實時時鐘守衛、5種 viewport 的座標等比例換算及 RWD CSS 規格。原八件+2背景檔的 SHA256 checksum 仍由 v0.8.38 測試完整覆蓋，未改動任何原始圖片或 JSON。
- **必須如實交接的驗收界線**：GitHub CI `npm run build` 與 `npm test` 全綠才能交付。這套測試是 TypeScript / Vitest / 靜態 DOM / CSS 契約，不是真正使用Chrome/Android/Safari的瀏覽器截圖或觸控；務必讓設計師依 `docs/V0841_SHELTER_FINAL_QA.md` 做**真實瀏覽器逐頁驗收**，未做不可標記已通過。
- **依然未決**：正式開場美術、教學真實戰鬥、廢棄公寓/地下防空室 PNG、三基地數值、5職業調整、家具真實建造經濟、工作台何時解鎖世界地圖、電腦弱點/隱藏支線機率、HUD 改版、真正的通知觸發規則。開發測試工具仍可在GitHub Pages使用，**正式發布前必須權限隔離或移除**。任何下一輪工作必須由使用者另外討論並規劃，不能自行進入 v0.8.42。
- **手動驗收與未來交接**：完整矩陣 `docs/V0841_SHELTER_FINAL_QA.md`，原始第五輪路線圖仍在 `docs/SHELTER_REBUILD_ROADMAP.md`。本批合併完成後，下一次任何修改以當時 GitHub main 最新 SHA + 本節為準；不重演已合併內容，不製造競爭PR。

---


## 2026-11-15｜第五輪第5批 v0.8.40：家具 Alpha 點選、柔和圖形高亮、設施資訊與通知測試（本 PR 待使用者 Merge）

- **最新基準**：第4批 PR #66 已由使用者合併，main `d9bf6dbfaf1e504eac5e6e9b28d859d5a08afdce`，開工 open PR 0。第5批唯一分支 `feat/v0.8.40-shelter-furniture-interactions`，package/lock 0.8.40；**只開一個 PR，不自行 Merge，不能提前開始 v0.8.41**。
- **沒有改圖和坐標**：原倉庫空/滿 2 JPG、八張帶設計師原有透明與陰影 PNG 完全不動；`src/game/data/shelter/warehouse-layout.json` 仍768×1376，保留 bed x=-23、cooking x=-52 以及 Z、rotation、scale、opacity。0件仍空 JPEG、1–7件原 PNG 圖層、8/8仍整張高畫質滿 JPEG。不得因 alpha hit test 而覆寫圖片或位置。
- **真實 Alpha 點擊引擎**：`src/game/engine/shelterInteractions.ts` 負責 `clientToStagePoint`、旋轉矩陣反運算 `stagePointToFurniturePixel` 與依Z反序 `pickWarehouseFurniture`，把響應式 DOM 點擊換算回 768×1376，當點在透明像素（包含 PNG 的大量留白）時不誤判成家具。新 `src/features/shelter/shelterAlphaHit.ts` 在瀏覽器端載入同源透明 PNG，以 384px 寬縮圖 canvas `getImageData` 取得 Alpha≥96 遮罩，節省點擊時反覆取色或大圖記憶體；讀圖失敗則仍可用鍵盤/觸控標記與資訊面板，不作大矩形 fallback。最上層重疊物件優先選取；滿配純 JPEG 仍用8件 PNG 的 Alpha 遮罩決定可點範圍。這是**實際畫面有效區**，不是 Sprite 變形。
- **通用互動點／無障礙**：`ShelterScene.tsx` 對已購入家具提供可聚焦 `<button>` 介面標記，標記靠 PNG 真實 alpha 加權中心，支援鼠標／觸控／Tab+Enter，未購入家具永遠沒有可點標記。單擊場景有效 PNG Alpha 也可以開啟設施。當 Alpha 圖未讀取完成可先直接點標記；全滿JPEG之上依然有標記。絕不藉此改玩家錢、NPC、任務、時鐘及家具資料。
- **設施內容預留**：`ShelterFacilityPanel.tsx` 只顯示已購入設施的名稱、用途、未來功能及尚未實作事項。共8件有統一 `SHELTER_FACILITIES`，包括電腦敵情資料庫／加密通訊／隱藏支線、工作台裝備修理製作、調查板線索關聯等，**沒有真正提供新功能或增加成功率**。移除家具後詳情自動不再顯示。
- **輕柔提示與可取消佇列**：`SHELTER_ATTENTION_LABELS`、`enqueueShelterAttention`、`dismissShelterAttention`、`availableShelterAttention` 提供三類基礎：教學/重要支線/設施可用。開發演示分別指向已購入調查板／電腦／工作台；重複通知不重複入列；用戶可忽略或查看設施，下一則排隊顯示；移除家具時自動清掉相關提示。UI 使用 PNG 原 Alpha 形狀（CSS `maskImage`/`WebkitMaskImage`）的淡色輪廓與小提示點，約3秒低頻呼吸，`prefers-reduced-motion` 不做動畫。專用提醒**不永久儲存**；重開後重要事件需由未來正式規則重新判斷，不能當成持久任務狀態。
- **公寓／防空室**：仍可先透過上批「預覽倉庫家具建設」查看上述互動，退出預覽不改原選擇避難所。無素材時仍保留各自占位，不能用倉庫冒充公寓/防空室。
- **嚴格停點**：本批**不做**正式隱藏支線、電腦弱點機率提升、工作台解鎖世界地圖、真正材料扣款/資源生產、HUD 改版；何時亮邊/觸發提示尚待使用者討論，現階段只手動觸發 UI 測試。第6批 `v0.8.41` 整合回歸和手機真實裝置 QA。
- **測試/交接**：`tests/v0840-shelter-interactions.test.ts` 驗證觸控縮放換算、旋轉反算、負座標、透明像素、最上層家具、384px Alpha 閾值、原滿配 JPG 可點標記、8/8設施資訊、3種可取消/去重提示、減少動畫、package/lock 與末端 CSS。舊測試版本文字斷言只更新固定版本/匯入，繼續要求原10圖 checksum。手動檢查見 `docs/V0840_SHELTER_INTERACTIONS_QA.md`。**PR CI 全綠才可交付，CI 不代表真實手機人工驗收**。

---


## 2026-11-15｜第五輪第4批 v0.8.39：家具購入模擬、重洗路線、逐件建設動畫、存檔（本 PR 待使用者 Merge）

- **開工核對**：第三批 PR #65 已由使用者 Merge，main `b9ad1d4f0dc4dd6eaf2694e2fb421c96d1a95677`，open PR 0；競爭 #64 已關閉且沒有 Merge。唯一開發分支 `feat/v0.8.39-shelter-build-simulator`，package/lock 0.8.39，**本批不自行 Merge**。
- **主線規格**：倉庫每件家具只能出現在使用者 `src/game/data/shelter/warehouse-layout.json` 原始校正位置；本批**未改動任何圖片、JSON 座標、陰影、rotation、opacity、Z 圖層或其底圖**。0件原空屋 JPG、1–7件疊原 PNG、8件切原滿配置 JPG；畫布768×1376與 cooking PNG 914×1225不變。
- **純狀態與資料**：`src/game/engine/shelterBuild.ts` 定義穩定初始8件序列、合法訂單正規化、Fisher-Yates 隨機順序（可注入 RNG 供測試）、下件判定；`GameState.shelterBuildOrder?:ShelterFurnitureId[]` 獨立於既有 `shelterOwned`，初始為所有8件、舊存檔欠缺欄位則安全遷移；選職業仍保留兩個欄位，不影響職業或避難所選擇。
- **原型 reducer 指令**（只有 `mode==='home'`、首次選基地完成且 shelter 不為 null 時才允許）：`SHELTER_DEMO_SET_ORDER`（重洗次序不清空現有物件）、`SHELTER_DEMO_ADD_NEXT`（按持久化次序取下一個尚未擁有的家具）、`SHELTER_DEMO_TOGGLE`（單件購入或移除）、`SHELTER_DEMO_SET_OWNED`（隨機3/5/0-8、清空、滿配，單 action 原子寫入 order/owned）。所有ID都經白名單正規化；防重複/未知資料；不變更舊幣、角色、飢餓、生命、NPC記憶、世界台北時鐘、關卡進度或物資。
- **正式首頁的測試 UI**：`src/features/shelter/ShelterBuildDemoPanel.tsx` 在倉庫顯示8件對應按鈕、購入下一件、重洗路線、自動播放/停止、隨機3/5、隨機0–8、全配/清空與百分比進度。自動播放每850ms只追加一件，React effect timeout 能在切頁/停止/全滿時取消，不會多買第9件；小尺寸與 `prefers-reduced-motion` 無快速閃爍。購買圖片在進入時淡入，最後滿8時切高畫質原 JPG（`src/styles/_v0839-shelter-build.scss`）。
- **公寓／防空室也能測試倉庫**：使用者可能先選公寓；主畫面另外設有「預覽倉庫家具建設」按鈕，可臨時預覽倉庫和面板，**不會改掉原先選擇的避難所**，回到自己的公寓/防空室仍是獨立美術占位。這批的 `shelterOwned` 僅是共用的倉庫 demo 擁有清單；公寓/防空室正式家具經濟、各自的存檔架構應在未來美術提供後另行規劃。
- **開發安全**：工具 UI **可在部署的 GitHub Pages 顯示**（刻意不受 `import.meta.env.DEV` 限制，方便使用者用真實網址測試），每處有 `data-prototype-only` 與「開發測試」標示；**正式版必須移除／改為受控開發模式**，否則免費購入會破壞平衡。本批尚無正式家具購買價格、解鎖需求、任務條件、修理功能。
- **驗收測試**：新增 `tests/v0839-shelter-build-simulator.test.ts` 以純 reducer 驗隨機順序、所有1–8流程、單件切換、完整圖切換、舊存檔/職業保留、據點不被動到、無任何經濟/戰鬥副作用、路由保護及 CSS 動效；其他版本固定 package 和最後樣式匯入斷言更新至0.8.39。手動驗收見 `docs/V0839_SHELTER_BUILD_SIM_QA.md`。
- **只做到這裡**：v0.8.40 才新增家具可點擊熱區和柔和指引，v0.8.41才全域手機與整合。未改 HUD、地圖解鎖、三基地先天數值、劇情及家具建造經濟，**每批 PR 使用者自行 Merge**。

---


> **第3批 PR 去重校正（2026-11-15）**：v0.8.38 因先前逾時重試而產生兩個競爭的 PR #64 與 #65，應只保留並 Merge **#65**，重複 #64 關閉且未合併，不可同時合併。已修正 #65 的料理台原始透明 PNG 畫布尺寸為 **914×1225**（原先誤用896×1200），同步新增 PNG IHDR 尺寸及圖層 width/height百分比測試。所有使用者校正 JSON 座標維持原值。未來接續 v0.8.39 只以 Merge 後 main + 此交接內容為準。


## 2026-11-15｜第五輪第3批 v0.8.38：真實倉庫資產、首頁避難所、舊地圖獨立保留（本 PR 待使用者 Merge）

- **開工核對**：PR #63／v0.8.37 已由使用者 Merge，最新 main `6c0cb6c0b60bee2b9d371540a45ef265dce1030c`，open PR 0；分支 `feat/v0.8.38-shelter-home-artwork`。package/lock 升 v0.8.38。獨立 PR，絕不自行 Merge。
- **10 張精確素材完整入庫**：`public/assets/shelter/warehouse/background_empty.jpg`、`background_full.jpg` 與八件原始家具 `bed,storage,workbench,radio,board,generator,cooking,computer.png`。本輪使用者最後提交的更新 PNG（含陰影和調查板去背），**未重新去背、裁切或重新壓縮**。使用 GitHub `create_blob` base64 導入，與容器原始檔的 Git blob SHA-1 完全相同。注意板子素材原檔名 `medical(1).png`，應為 `board.png`（不是醫療床）。
- **唯一座標資料**：`src/game/data/shelter/warehouse-layout.json` 是使用者上傳的 `warehouse-shelter-layout-v3.json` 原內容，不可重新推測。畫布 `768×1376`，床 x=-23、料理 x=-52，其餘 x/y/scale/z/rotation/opacity 與 src 原圖透明邊界均保留，**不能 clamp 負座標**。layout.JSON 裡的 `owned` 是設計師 Demo 全開參考，絕對不可當真實初始擁有紀錄。
- **遊戲存檔**：新增可選 `GameState.shelterOwned?:ShelterFurnitureId[]`，初始為 `[]`；`loadGame` 將舊存檔欠缺欄位安全遷移為 `[]`，去除重複和非法 ID；`SELECT_PROFESSION` 保留已擁有家具與先前選定的避難所；不動其他經濟/戰鬥/每日/時鐘資料。
- **渲染三態**：`src/game/engine/shelterVisuals.ts` 掌管純函式及校正定位；`ShelterScene.tsx` 0件 = 原高品質空倉庫 JPEG、1–7件 = 同張空景 + Z 排序、按 768×1376 %轉換原位置與尺寸的 PNG、八件獨立全數購入 = **直接切換高品質滿配置 JPEG**，不再重複疊 PNG。玩家購買順序不同但擁有集合相同時應畫面相同。
- **三基地首頁**：`src/features/shelter/ShelterHomePage.tsx` + `src/features/chapter/HomePage.tsx` 改成玩家選定基地的主場景；廢棄公寓／地下防空室尚無素材，必須是中性文字＋圖像預留，不可借倉庫圖。選完基地後仍可選原型職業，選完不再跳到世界地圖，仍留在基地。原 `ChapterMapPage` 移至 `#/world-map` 測試路由，DEV 有入口（正式版不新增地圖強制解鎖規則），`/preparation`/ `/chapter` 等現有任務流程照舊。
- **不可超範圍**：v0.8.39 才實作逐件購買／模擬隨機／動畫和本機存檔互動；v0.8.40 才有家具高亮／點擊熱區；v0.8.41 才全面跨裝置 QA。本批不新增正式經濟消耗、不修改 HUD、不把世界地圖預先綁到工作台／地圖桌。
- **驗證交接**：新增 `tests/v0838-shelter-home-assets.test.ts` 驗 SHA256、原始 JSON 坐標、全八與部分圖層、與順序無關、初始空屋／舊存檔／職業切換、三基地主畫面及舊路由。更新舊測試中的歷史首頁和版本斷言；另見 `docs/V0838_SHELTER_HOME_QA.md`、`docs/SHELTER_REBUILD_ROADMAP.md`。GitHub Actions CI 全綠才可交給使用者，不能當作真實手機人工驗收。
- **下一批 v0.8.39**：正式加入 prototype-only 家具一鍵購入、隨機購入、逐件淡入、全部清空/滿配、可跨重開存檔；使用者 Merge 本批後才開始，不能自行前進。

---


## 2026-11-15｜第五輪第2批 v0.8.37：首次故事、必敗教學占位、三種避難所選擇（本 PR 待使用者 Merge）

- **開工核對**：PR #62 v0.8.36 已由使用者 Merge，main `880c286be5a90f87be09d202e74d4e0056359bc4`，開工 open PR 0，唯一分支 `feat/v0.8.37-onboarding-shelter-choice`；package/lock 0.8.37；**本批不自行 Merge**。
- **唯一首次流程存檔**：`GameState.onboarding:{phase:'story'|'tutorial'|'shelter'|'complete',storyPage,tutorialStep,shelter}`；新的 `makeInitialState()` 從 `story` 啟動，`makeInitialState('journalist'|'courier'|'infiltrator')` 仍可直接建立已完成職業的測試狀態。`src/game/engine/onboarding.ts` 為 3 篇故事占位、3 段教學占位、3 基地唯一資料來源；只在實際按下按鈕時變更純 reducer。台北時間照舊實時，不透過教學推進時鐘。
- **故事/跳過**：`src/features/onboarding/OnboardingPage.tsx` 上方右側「跳過 →」只將 `story` 切到 `tutorial`，不能繞過強制教學。故事插畫均為明確 `圖像預留`，沒有冒用尚未提供的新素材。支援翻頁、進度、可讀性與手機窄版。
- **不可跳過的教學占位/固定必敗**：先呈現觀察、行動、固定戰敗 3 段示範（沒有真正的戰鬥引擎）；只有最後一段確認劇情戰敗才能進入 `shelter`。絕不改玩家真實生命、飢餓、金錢、NPC 記憶、XP、`attempt` 或 `outcome`，也不呼叫 `resolveOutcome`。
- **三選一**：`warehouse` 廢棄倉庫、`apartment` 廢棄公寓、`bunker` 地下防空室；3個選項分開顯示中性圖像占位與文字。選擇後進入 `complete`，保存在既有單一 localStorage key；下一次啟動只看第1批全屏封面，不重播序章/教學/避難所選擇。選職業的舊 `SELECT_PROFESSION` 更新為保留已選避難所與完成進度。
- **舊存檔遷移**：`storage.ts` 若舊 v0.8.36 存檔缺少 `onboarding`，直接進入一次 `shelter` 選擇（**不要求重看序章、重打必敗**），保留原生命、職業、關卡進度、角色成長、物資、金錢、NPC記憶與當前任務；選完後不重選。若舊玩家正在 mission，選完保留原 mission guard 與章節頁入口。
- **本批停點**：避難所選完後暫時仍顯示原職業選擇/路線圖，新增畫面提示說明「v0.8.38 才改成避難所首頁」；本批**未**將 8張PNG、空屋/滿配圖入 repo，也**未**更改真實章節引擎、HUD、職業數量、地圖解鎖條件或遊戲經濟。
- **回歸**：`tests/v0837-onboarding-shelter.test.ts` 驗證 skip 不跳教程、強制必敗不扣真實角色資源、三選一持續儲存、歷史成就/經濟/任務保留、職業選擇不清除 shelter、路由防繞過與 RWD；舊固定版號/CSS尾端斷言只依新版本更新。新 `docs/V0837_ONBOARDING_QA.md`；持續更新 `docs/SHELTER_REBUILD_ROADMAP.md`、`docs/PROJECT_HANDOFF.md`。GitHub Actions `npm run build`、`npm test` 須完成。
- **下一批 v0.8.38**：開始真正主畫面避難所與 PNG 圖層，使用者 JSON 768×1376 為唯一座標基準；0件空場景／1–7透明分層／8件滿配高品質，公寓/防空室顯示圖像占位；舊關卡地圖留可獨立測試入口，是否與工作台/地圖桌掛鉤尚未決定。**使用者 Merge 後才能動工**。

---


## 2026-11-14｜第五輪第1批 v0.8.36：避難所改版開工、全畫面啟動、原型刪檔重啟（本 PR 待使用者 Merge）

- **GitHub 真實基準**：PR #61 v0.8.35 確已 Merge，main `ee8b71d9d4c54b79f7987f23b613cb7a9fe6f5bc`，開工時 open PR 0。唯一分支 `feat/v0.8.36-shelter-boot-restart-roadmap`，package/lock 0.8.36，**只做第1批，不自行 Merge**。此前文檔的「PR 待 merge」只描述歷史當下。
- **素材/校正**：目前使用者已提供空/滿倉庫768×1376、八張更新 PNG、`warehouse-shelter-layout-v3.json`（同尺寸；位置由玩家親自調整），醫療命名PNG視覺上是**證物調查板**。第1批先保存規格與交接，**尚未將二進位素材加入 repo**，不能聲稱主畫面已更換或場景已部署。完整來源/規格見 `docs/SHELTER_REBUILD_ROADMAP.md`。
- **啟動畫面**：新 `src/app/BootSplash.tsx` 用 `BOOT_PRESENTATION_MS=1100` 約1.1秒的簡易暗色封面和淡入進度線，**每次完整載入/refresh 都重新掛載**，採獨立 `GameBootGate` 包在 `Frame` 之外，沒有遊戲 HUD、地圖或內頁在開場下偷顯示。沒有假的百分比、沒有存檔完成旗標；真正載入進度條未實作，封面仍是臨時稿。
- **原型重設與完整重啟**：`storage.ts` 新增 `clearPrototypeSave`/`resetPrototypeAndReload`，只移除 localStorage `ember-chronicles-prototype-v1`，成功後 `window.location.reload()`；設定頁「存檔與重設」與本地 DEV 頁共用，清楚確認所有舊進度會永久刪掉。瀏覽器拒刪時不 reload 並顯示錯誤。先前 reducer `RESET` action 留著避免舊引擎測試破壞。重啟後的職業/地圖流程仍是**上一版現況**。
- **六批停點**：v0.8.37 新手故事→教學必敗占位→三基地選擇/存檔；v0.8.38 真正空/滿倉庫與 PNG slot 圖層、三基地首頁/地圖退出首頁；v0.8.39 開發用快速隨機購入與逐件動畫；v0.8.40 家具光邊/提示可互動；v0.8.41 全系統回歸/手機。**每批 PR 結束等使用者自己 Merge 後再續**。
- **測試/文件**：新 `tests/v0836-shelter-boot.test.ts` 驗證只刪除遊戲 key、確實呼叫 reload、失敗不 reload、設定頁/DEV 共用、封面不被468px框架包住及 reduced-motion；調整歷史測試的固定版本/最後樣式匯入斷言。此批只完成 GitHub Actions 自動檢驗，不能冒充真實手機人工 QA。
- **下一回合必先做**：讀此文件及新路線圖，重新確認 main/PR/CI，再從 v0.8.37 開始；不可跳版本、不可擅自清除玩家既有進度。

---


## 2026-11-14｜第四輪第8批 v0.8.35：八批正式整合、真實時間/飢餓平衡與全域 QA（此 PR 待使用者 Merge）

- **開工基準**：PR #60 / v0.8.34 已 Merge；latest main `5fc578e5e42dbd303e090cb9bec9599a30c51bfb`，open PR 0；唯一分支 `feat/v0.8.35-final-integrated-qa`，package/lock 版本 `0.8.35`，每批唯一 PR，**不自行 Merge**。交接以最新 GitHub main 和本批 PR head 為準，歷史批次文件的「本 PR 待 Merge」不代表現況。
- **數值最終平衡**：`hungerCosts.ts` 仍以原 minutes 20分鐘→1飢餓為基準；旅店休息成本再乘0.5向上取整（三款 +3 / +5 / +2），診所治療再乘0.6向上取整（一般+2／外傷+2／感染+3／中毒+3／疾病+3）；其餘訓練+5、工作坊+3/+5、酒館+2、澡堂+3/+4、閒聊+2、撤退+1、戰敗額外+6照舊。熱飯仍 −38，乾糧/罐頭仍 −20，沒有重複負擔飢餓；任何動作仍**不快轉台北現實時間**。
- **封頂實際數字**：`hungerProjection` 同時給出原始成本 `hungerDelta` 和封頂套用值 `appliedDelta`。新的 `ActionPreview.appliedHungerCost`、行動卡／技能對比／撤退與任務背包、旅店／診所／工坊／城鎮服務與交付預覽都顯示真正會增加的數字（如 99→100，成本+6但實際+1）。`townActions` 遊戲日誌也記錄實際差額。絕不讓玩家看到結果會超過100。
- **舊存檔防護**：`normalizeHunger` 對負數、超100、NaN/Infinity/缺失值做安全正規化；`storage.ts` 讀取時清理飢餓但保留舊幣、背包、進度、卡牌與每日機制。每次操作/時鐘更新不額外消耗、也不靠 UI 預覽修改儲存狀態。
- **舊文案修正**：移除關卡搜刮「推進世界時間」、兩章場景內「消耗時間」「花4分鐘」、黑市 A11y 倒數「遊戲時間」，將旅店／診所文案改為正確的恢復與飢餓成本；`ThoughtWhisper` 於飢餓70起提醒。保留真正需要的商人**真實台北時間**及劇情中的輪班時間（時間仍有敘事意義）。
- **行動裝置與 RWD**：新增 `_v0835-final-integrated.scss` 並於 main.scss **最後匯入**，使飢餓長文案和數值預覽在320/360/390/720、1280及200% zoom下適應；矮高 <=520dvh 保留 Modal 可捲動內容與原有固定行動/結帳列、reduced motion停止警告動畫和商品波浪。本批沒有更換商人圖/角色、不修改商品四階底色、斜向波速度41ms/360ms/2px、交易或售價。
- **整合驗證**：`tests/v0835-final-integration.test.ts` 驗證跨台北午夜、五輪班、三張防毒面具場景歸屬、波浪速度、飢餓0/100邊界與實際預覽、休息/診療/食物/封頂日誌、戰敗/撤退/回城、舊存檔、無效操作不收費、台北時鐘不快轉及 CSS 窄版/禁動效。歷史 v0832/v0833/v0834 只更新過時版本斷言及 v0834 結算數值，不削弱原商人/戰鬥/交易測試。
- **手動 QA**：見 `docs/V0835_FINAL_INTEGRATION_QA.md`（明列桌機/手機尺寸、時間跨班與跨日、40+情境、回歸截圖要點及已知限制）。GitHub Actions `npm run build` + `npm test` 必須確認真正通過後才通知使用者。CI 不能代替真實手機Chrome/觸控/200%縮放；使用者無須等到人工 QA 才可 Merge，但正式發布前應實際驗收。
- **停點**：八批 v0.8.28～v0.8.35 的程式工作至此完成，**PR 由使用者自行 Merge**；之後需要新功能/修正必須另立版本與規劃，切勿擅自新增第九批或自行併版。裝置時鐘仍為本地權威，不防惡意改時；五商人只有防毒面具 3/3 圖，其他四名 0/3，資產未提供不能補畫假圖。

---


## 2026-11-14｜第四輪第7批 v0.8.34：飢餓替代虛構行動時間（本 PR 待使用者 Merge）

- **開工核對**：第6批 PR #59 v0.8.33 已 Merge；main `e56f245de2256c1962f7844b71455600b6f8af69`，開工時 open PR 0。本批分支 `feat/v0.8.34-hunger-action-costs`；只做第7批，package/lock `0.8.34`。**不能自行 Merge**。
- **唯一數值來源**：新增 `src/game/engine/hungerCosts.ts`，將歷史 `minutes` 以每20分鐘換1點飢餓、向上取整的純函式計算。保持 `hunger` 0為不餓、100為上限；操作的預覽與 reducer 共用函式。歷史 `ActionChoice.minutes` / `TOWN_SERVICES.minutes` 作為轉換資料留存，不再增加台北世界時間。
- **行動**：選項 `calculateActionPreview` 新增 `hungerCost/projectedHunger`；真正 `CHOOSE` 成功提交才扣；戰敗追加飢餓6、撤退基礎1，若撤退失敗戰敗兩種代價均結算。返城/進場/看頁面/切頁籤不收費，戰利品畫面結束 `loot_exit/alley_loot_exit` 免收。任務背包實際裝備/卸裝收1，首頁裝備免收，使用補給免額外飢餓（餅乾/罐頭仍降低20）。
- **城鎮**：旅店3方案=6/9/4；診所5項治療2–5；工坊修理3/升級5；訓練5、酒館2、食堂閒聊2、洗澡3/洗衣4。熱飯保留**飢餓 −38**，不得另收正值飢餓。診所藥房購買1、完成每日委託1、公告欄完成交付1，承接不收；市場原交易不收。所有服務仍保留舊幣/物品/HP/體力/膽量/好感/每日限額及存檔。
- **飢餓風險**：當前飢餓≥70/90/100，後續行動及撤退成功率額外−4/−10/−16百分點，未改永遠成功的特別保證選項。UI 準備跨過 70/90 或抵達100時提示結果與補給辦法；上限100封頂，無溢出或負飢餓。
- **預覽與 UI**：關卡行動、技能對照、撤退二次確認、旅店、診所治療及採購/交付、工坊、城鎮服務/公告欄、任務裝備替換全部展示精確的代價及飢餓前後值；新增低干擾的 `_v0834-hunger-costs.scss`。原三張防毒面具場景、黑市兩倍波浪速度、五商人資料均不變。
- **驗收與停點**：新增 `tests/v0834-hunger-action-costs.test.ts`，完整 CLI `npm run build` / `npm test`，並新增 `docs/V0834_HUNGER_ACTION_COSTS_QA.md` 人工 QA；沒有宣稱已實機驗證。第8批 `v0.8.35` 全域整合與數值調整**未開始**，使用者確認 Merge 本 PR 才能開始。

---


## 2026-11-14｜第四輪第6批 v0.8.33：台北真實時間與舊存檔遷移（本 PR 待使用者 Merge）

- **開工基準**：main `2e1897e7dfa57325696d106389cb1bc56cb3eb69`，第5批 PR #58 v0.8.32 已 Merge，開工 open PR 0。本批分支 `feat/v0.8.33-taipei-realtime-clock`，package/lock `0.8.33`，使用者合併後才開始 v0.8.34。
- **唯一時鐘**：新 `src/game/engine/taipeiClock.ts` 使用 `Intl.DateTimeFormat({timeZone:'Asia/Taipei'})` 將系統 UTC timestamp 換算成台北年月日/時分；`world.day` 改用台北日期的連續整數 day ordinal，`world.minute` 保留當天 0..1439，`clockBasis:'taipei-realtime'` 作為存檔遷移標記。**不在遊戲行動中操縱時鐘**。
- **同步/跨日**：`GameContext` 每現實 1 秒對齊裝置時間，背景分頁恢復/視窗 focus 立即同步；所有遊戲按鈕 dispatch 前先排入同步 action，交易可跨班次重新校驗；此時鐘不受場景、dialog 或結果畫面「暫停」影響。因為沒有網路後端，本批時間權威仍取自玩家裝置時鐘（以台北時區解讀），若玩家手動竄改裝置時間會跟著變動。
- **移除快轉**：舊 `WORLD_CLOCK_TICK` 每10秒+5遊戲分鐘、`advanceTime`、選項/撤退/戰敗/醫療/訓練/休息/商城行動的自動跳時全部移除；不再因時間流逝增加 hunger/fatigue。休息只執行原有恢復，市場貨品/商人真實價格不受波及。服務中的 `minutes` 原始資料暫保留為下一批成本轉換資料，**不再結算為時間**，所有當前互動 UI 隱藏舊快轉費用提示。
- **每日重置**：商人05/11/14/18/23在台北時段輪替，旅店每台北日2次、訓練/酒館/食堂/診所每日限制與 XP 重複行動限制沿用 `world.day`，現在自動在台北 00:00 換日。舊存檔的生命/金錢/卡牌/裝備/進度/好感與永久角色成長均保留，僅廢止舊合成日期的每日次數/診所當日任務。重開及離線恢復直接同步當日台北日期/時間，不回放數小時飢餓。
- **顯示**：HUD/城鎮/診所改 `YYYY/MM/DD` 台北日期、黑市輪班倒數註明台北時間，服務/床位/行動不再聲稱會快轉 X 分鐘。時間成本轉飢餓的體驗與完整平衡保留給第7批 v0.8.34，最終過時文案清查於第8批 v0.8.35。
- **驗證**：`tests/v0833-taipei-realtime-clock.test.ts` 含時區/午夜/跨班/離線/舊存檔/不跳時/每日限額/商人 guard；歷史快轉斷言必須更新，不得刪掉其他回歸。人工 QA `docs/V0833_TAIPEI_REALTIME_CLOCK_QA.md`。以 GitHub Actions `npm run build`+ `npm test` 全綠為自動驗證，不能聲稱已在實體手機上驗證。
- **停點**：只有這一個 PR，不自行 Merge；第7批 v0.8.34 改飢餓代價、第8批 v0.8.35 整合回歸均不得在本批提前實作。

---


## 2026-11-14｜第四輪第5批 v0.8.32：五商人正式資料整合與斜向波浪雙倍快、半幅（此 PR 待使用者 Merge）

- **開工查 GitHub**：`main` `ab3b6b5a9ce384c66ae8deec66a3b9fcf7b08616`，上一批 PR #57 v0.8.31 **已 Merge**，Pages success，開工 open PR=0。唯一分支 `ui/v0.8.32-vendor-profile-fast-wave`，package/lock 0.8.32。使用者自行合併、通知才做下一批。
- **五位真實 NPC 唯一資料來源**：`MARKET_VENDORS`、`getScheduledVendor`、`MARKET_SHIFT_START_MINUTES` 和場景照明、10句台詞原始檔。新 `src/features/market/marketVendorProfile.ts` *派生* 五人姓名/職能/外觀與班次起迄（含午夜）、三張場景目標/已上傳數目/neutral scene fallback、各幀照明、供應/收購/卡牌清單筆數與每人10句；**不另建會漂移的角色或商店表**。正式班次（仍舊遊戲世界時間）：灰手羅恩05–11、傷疤醫師11–14、墨鏡阿黛14–18、白髮信使18–23、防毒面具23–05。
- **三張圖片所有權維持**：防毒面具 scavenger 有 `black-market-merchant.webp`／`black-market-scavenger-rummage.webp`／`black-market-scavenger-weld.webp` 3/3，第一張紫眼、第三張焊花；其餘四名商人 0/3，維持 `market-v0829__empty-scene` 暗色無人物底，不能借用防毒面具的工作台圖。每位未來預留3張圖片，但尚未提供的不可造假。
- **畫面極輕量整合**：`BlackMarketPage.tsx` 目前當班商人姓名/角色來自 `getMarketVendorProfile(vendor)`，新增 `market-v0832__vendor-meta` 的單行 `HH:MM–HH:MM · 圖像 3/3` 或 `場景待補`；title 包含人物外觀文字、現有供貨/收購與卡牌類型筆數。SCSS 小字正常字重400，320/360窄屏縮字、<=520高隱藏次要文字，不壓蓋商人圖/自言自語/好感度。既有交易`vendor.sellItems`、`vendor.buyItems`、`vendor.cardIds` / price/stock/好感 `s.economy.blackMarketFavor` 與背包販售 reducer 都**原樣**。
- **使用者加註波浪「兩種速度各加快一倍，幅度減半」**：v0831 `MARKET_WAVE_STEP_MS 82→41`、`MARKET_WAVE_DURATION_MS 720→360`、最高上浮 `4px→2px`、其他 keyframe 位移與縮放強度依比例減半（-2.5→-1.25、+0.8→+0.4，1.006→1.003）。`MARKET_WAVE_WINDOW_MS` `1784→892ms`，確保最後 phase 完成後才 cleanup；保留 2/3 欄 row+col 斜向同一區域同步／前後區域重疊、切買賣才啟動、reduced motion 停播，卡片仍獨立 slot 不受舊 CSS `!important`。
- **回歸及交接**：新 `tests/v0832-vendor-profile-fast-wave.test.ts`，前批 v0823/27/31 僅修正角色姓名綁定、舊速度與固定版本的過時斷言，所有既有引擎測試保留。更新 `docs/PROJECT_HANDOFF.md`、`docs/REALTIME_HUNGER_REDESIGN_ROADMAP.md`，新增 `docs/V0832_VENDOR_PROFILE_FAST_WAVE_QA.md`。須 GitHub Actions npm run build + npm test 全綠；CI 不等於已在 Chrome/手機目視確認動畫。
- **停點**：完成後只開單一 PR，不自行 Merge；等使用者明確合併通知，才第6批 **v0.8.33 台北真實時間 Asia/Taipei**。第7批 v0.8.34 飢餓代價、第8批 v0.8.35 最終收尾未實作，絕不可在這批提前修改遊戲時間/飢餓。

---


## 2026-11-14｜第四輪第4批 v0.8.31：黑市商品卡真正斜向區域波浪（本 PR 待 Merge）

- **GitHub 基準**：`main` `b6074719df78a3cf89f1051752709f89921d87a6`，PR #56 v0.8.30 已 Merge、Pages success、open PR 0。本批唯一分支 `ui/v0.8.31-market-diagonal-card-wave`，版本 package/lock `0.8.31`。上一批三張圖全屬防毒面具的正式勘誤照舊。
- **找到真正根因**：`_v081-market-grid.scss` 對所有商品 button 強制 `transform:none!important;rotate:0deg!important;translate:none!important;scale:1!important`。v0827 直接在卡片上的 `translate/scale` 動畫會被覆蓋，因此使用者實際只看到部分商品發生動畫。不能再用 1D `index×66ms` 或只改動畫名稱解決。
- **新實作**：`BlackMarketPage.tsx` 將每個原 button 裝進 `market-v0831__wave-slot` 視覺網格容器，商品 button 仍完整保留 2/3 欄、原高寬、四階底色/價格/持有與剩餘數量、滑鼠拖曳/觸控/鍵盤焦點/交易 modal。新外層獨立 transform，舊子按鈕 !important 再也無法阻擋波浪。每個 slot key 含 `waveEpoch`，快速連續模式切換仍會重新掛載重播；只是 UI 沒有 reducer 或存檔變更。
- **斜對角波前**：`marketDiagonalWave.ts` 純函式以實際欄數計算 `phase=Math.floor(index/columns)+(index%columns)`，同一對角線的卡片**同時起伏**。一般3欄、寬<=375px為2欄，距離82ms，動作720ms，約上浮4px和微小縮放1.006，再緩緩落下；大量重疊時間窗形成由左上擴散到右下的**區域波浪**，不是逐一跳動。phase上限12避免超長卡片列表產生不可預期動畫延遲。外框/標題/篩選器和整張滾動表格不移動。
- **觸發管控**：只有 `chooseMode` 真正買/賣變更才 `setWaveActive(true)` + epoch +1；切分類/更多篩選、輪班換商人、確認成交會清掉 waveActive；`MARKET_WAVE_WINDOW_MS` 一次性的 `setTimeout` 在所有斜向波前結束後清除，effect cleanup 防止快速來回或卸載後 timer 殘留。UI 首次掛載不播放、永遠不影響購買/販賣/物品/世界時間。減少動效完全停用。
- **樣式**：`_v0831-market-diagonal-wave.scss` 最後 import，所有選擇器集中在 market-v13 卡片 wrapper；3欄取 CSS `--market-wave-delay-three`、<=375px 2欄取 `--market-wave-delay-two`；保留舊 v0827 歷史 CSS 但實際頁面已不使用 `market-v0827__wave-item`，不對舊歷史樣式做廣泛破壞。
- **驗證**：新 `tests/v0831-market-diagonal-wave.test.ts` 檢驗 0/1/2/3/7/20 個卡片、3/2欄各同一斜線同波/相鄰重疊、phase/延遲上限、wrapper 避開 `!important`、重播與快速切換/停止/cleanup、原商品 4階/原交易 reducer/背包vs倉庫、reduced motion/窄高/滑鼠與觸控。修正 `tests/v0827-market-final-polish.test.ts` 之前已過時的 UI 舊動畫結構斷言，但保留其它功能驗證。QA `docs/V0831_MARKET_DIAGONAL_WAVE_QA.md`，路線圖 `docs/REALTIME_HUNGER_REDESIGN_ROADMAP.md` 追加第四批狀態。
- **只做第四批**：此分支不調整 v0.8.30 三張場景和燈光、商人身分/庫存、世界每10秒+5分鐘、食物/飢餓。CI `npm run build`+`npm test` 全綠後提交一個 PR，**不自行 Merge**。使用者 Merge 並通知後才第五批 v0.8.32 商人 metadata 統整；v0.8.33 台灣台北真實時間、第七 v0.8.34 飢餓代價、第八 v0.8.35 完整回歸仍等待。

---


## 2026-11-14｜第四輪第3批 v0.8.30：防毒面具三張場景、吊燈/日光燈及焊花（本 PR 待 Merge）

- **開工狀態**：main `f2d62632b7461fe2cdc51b70156090ae16d5f6d0`、PR #55 v0.8.29 已 Merge、Pages success、open PR=0。唯一分支 `ui/v0.8.30-scavenger-three-scenes-lighting`。前批 handoff 對工作台圖屬「灰手羅恩」的說法已經使用者在2026-11-14明確更正，**當作歷史錯誤，不可恢復**。
- **三張圖全部屬防毒面具 scavenger**：原 `black-market-merchant.webp`（紫眼人物）、`black-market-scavenger-rummage.webp`（翻找工作台）、`black-market-scavenger-weld.webp`（工作台焊接）。舊 `black-market-mechanic-rummage.webp`、`black-market-mechanic-weld.webp` 以相同 Git blob SHA 改名，二張原畫品質/壓縮大小不變；`marketVendors.ts` scavenger.sceneAssets 三張與 lighting=workbench-weld，mechanic 灰手羅恩 sceneAssets=[]、lighting=ambient。broker/medic/runner 仍 []。未來五位商人各三張，但未獲圖不能虛構人物。
- **場景整組交叉淡入**：`BlackMarketSceneArt.tsx` 仍用原 v0829 的12秒輪播、1.3秒 opacity 淡入；每個 SVG `<g className="market-v0830__scene-layer">` 把對應 `<image>`/燈源/肖像紫眼/焊點特效放一起交叉淡化，絕不把前張的紫眼或焊花照在新張。新 `marketSceneLighting.ts` 純函式由圖檔名判 portrait/workbench/welding/ambient，並且有 scavenger id 雙重保護。背景分頁/減少動效停止 interval 與動畫，空圖保留無人物背景。
- **光源**：原960×536座標暖色吊燈 x529/y51、冷色左日光燈 x202/y67及延伸光暈 x189/y88，6.6/7.8/8.4秒非同步柔和亮度波動；焊接圖第三張約在原1376×768 (426,400)，新 SVG 光源 x297/y279，2.4秒非規律短促青白焊花。只有 welding 圖渲染焊花；reduce-motion 靜態微光、不畫閃爍火花。新的 `_v0830-market-scene-lights.scss` 在 `main.scss` 最後 import。
- **原功能完全保留**：v0829 三張 predecode+圖片失敗可重試/背景暫停，10句商人台詞、好感、當班輪替、真實價格庫存、bag-only販賣、四級商品卡、動畫/世界時鐘每10秒+5遊戲分鐘、飢餓規則皆不更動。package/lock =0.8.30。
- **測試文件**：新增 `tests/v0830-scavenger-lighting.test.ts`，更新 v0828/29 舊測試錯誤資產身分與固定版號；驗三張實際RIFF/WEBP、無舊 mechanic 檔、場景特效只屬對應圖、12秒輪播、reduced-motion 及 bag vs warehouse reducer。更新 `docs/REALTIME_HUNGER_REDESIGN_ROADMAP.md`、新增 `docs/V0830_SCAVENGER_LIGHTING_QA.md`。CI必須 `npm run build`+`npm test` 全綠，**CI不等於已在真實手機量測光源位置/頻率**。
- **停點**：本批一個 PR，不自行 Merge。使用者合併並通知後才開始第四批 v0.8.31（商品卡斜對角區域波浪）；第五批 v0.8.32 商人資料整合、第六批 v0.8.33 台北真實時間、第七批 v0.8.34 飢餓代價、第八批 v0.8.35 最終 QA 不提前修改。

---


## 2026-11-13｜第四輪第2批 v0.8.29：黑市按當班商人切換圖片與柔和輪播（本 PR 待使用者 Merge）

- **開工 GitHub 核對**：`main` `d8ba00d36dc1bb7ddfa3068aa797cab2c12e9668`，第1批 PR #54 v0.8.28 已 Merge，Pages success，開工 open PR 0。上一批手工 QA 未由 CI 代替；下一批仍重新核對。
- 本批唯一分支 `ui/v0.8.29-vendor-scene-carousel`，package/lock `0.8.29`。修改 `marketVendors.ts` 灰手羅恩的 `visual.sceneAssets` 為 `black-market-mechanic-rummage.webp` + `black-market-mechanic-weld.webp`，他人 **scavenger 防毒面具**沿用 `black-market-merchant.webp`，broker/medic/runner 空陣列。圖片均為使用者原先提供、1376×768 JPG 壓縮後的同畫面 WebP，不推論/移植不同商人的人物。
- `BlackMarketSceneArt.tsx` 接收 `vendor`，各幀用同一 `960×536` SVG viewBox 與 `import.meta.env.BASE_URL` 載入，真正有2+張才每現實12秒轉換，CSS 1.3秒 opacity crossfade，背景頁籤與 reduced-motion 停止，cleanup interval/listener；scavenger 的紫眼 SVG 僅它自己顯示，原暖黃/日光燈 overlay 與台詞/好感均保留；第三批 v0.8.30 才處理焊接圖的局部火花光。
- `useMarketSceneLoad(sceneAssets)` 預載所有當班圖片並 `Image.decode` 成功才揭開黑市 UI，15秒任一圖片錯誤有重試/返主頁，嚴格按 `key=sceneAssets.join('|')` 避免換班時顯示上一商人圖片；空圖陣列直接 ready，在黑市場景以純 CSS 無人物暗色環境作背景，**不冒用別人肖像、不卡載入**。`BlackMarketPage` 場景 `key={vendor.id}` 切班重設輪播。
- 新 `src/styles/_v0829-market-scene-carousel.scss` 最後 import，沒有改任何圖片座標以外的交易 UI。新 `tests/v0829-market-scene-carousel.test.ts` + 更新 v0823/v0825/v0828 舊字串斷言，保留世界時段/背包販售 reducer 回歸。QA `docs/V0829_MARKET_SCENE_CAROUSEL_QA.md`；同時永久更新 `docs/PROJECT_HANDOFF.md` 及 `docs/REALTIME_HUNGER_REDESIGN_ROADMAP.md`。
- **本批絕不修改**：世界時間每現實10秒+5遊戲分鐘、商人時段/貨品、價格/庫存、卡牌複本、背包禁售、商人10句台詞、好感度、飢餓。v0.8.30 單獨做燈管/焊點特殊效果、v0.8.31 斜對角商品波浪、v0.8.33 台北時間、v0.8.34 飢餓成本；**每批必須由使用者 Merge 並通知才繼續，不自行合併**。
- 自動驗收必須 `npm run build`+ `npm test` GitHub CI 全綠。尚未執行/不可聲稱真實 Chrome / 手機檢查；人工驗收包含手機窄/矮窗、12秒轉場、Tab背景停播、資產404重試、沒有圖的商人空場景、同一人 2 張圖的頭像/角色不誤串、減少動態效果停播。

---


## 2026-11-13｜第四輪第1批 v0.8.28：全域正常字重＋黑市倒數移入買賣 rail＋商人圖資 schema（本 PR 待使用者 Merge）

- **開工 GitHub 狀態**：`main` `7257cdbff0333d4b74176eb1bfcbdb0582f463c3`；PR #53 v0.8.27 已 Merge，Pages success，開工 open PR=0。這輪新規劃八批，`docs/REALTIME_HUNGER_REDESIGN_ROADMAP.md` 逐批列出 v0.8.28～v0.8.35；不能自動開下一批。
- **唯一分支** `ui/v0.8.28-typography-market-layout-vendor-schema`、package/lock `0.8.28`；本批只改 UI 基礎與展示資料，不涉及 `gameReducer`、`GameContext`、存檔、交易、飢餓或世界時間。用戶本輪提供兩張灰手羅恩工作台圖片，正式檔案尚未納入 repo（下一批 v0.8.29）；原黑市單圖 `black-market-merchant.webp` 是防毒面具商人的場景，目前舊 UI 仍使用全市場公用圖，等下一批才依 vendor 身分切換。
- **字重全面控制**：新 `_v0828-typography-market-rail.scss` 最後 import，一般 buttons/links/labels/small = 400，UI headings / strong / b / outputs = 500，重要章節標題/故事內強調/警告/敵人敘事特例700，大小/字距/色彩均不動。不能簡單把所有敘事強制變普通，也不能只調整黑市字重。
- **箭頭與倒數**：黑市 v0827 35px → 21px（小手機19px／矮16px），仍依原 180° SVG 自中心旋轉。原壓住商人主視覺的 `market-v0826__shift` 從 `market-v0823__meeting` 移到買賣 rail 底部空間，`MarketShiftCountdown` 支援 `compact`，只顯示當前世界時間、剩餘HH:MM、下一班時刻與真實姓名；透明無框、pointer-events:none，rail 整條 button 仍可點並支援鍵盤。**此時仍是舊遊戲世界時間，不是台北實時！** 新實時改制在第6批 v0.8.33。
- **商人 schema**：既有 `MARKET_VENDORS` 五個正式名稱依次 `墨鏡阿黛 / 灰手羅恩 / 傷疤醫師 / 白髮信使 / 防毒面具`；新增 `visual:{appearance,sceneAssets,lighting}` 資料型別。只有 scavenger 現有 public WebP，其他 `sceneAssets:[]`，mechanic 標記 `workbench-weld`；不造假圖、不新增 NPC / 假商品。先前助手草案裡「墨鏡阿焦、縫骨瑪蕾、鉛鎖巴克、鴉羽寇比」並非 repo 正式角色，禁止擅自替換。
- **將來飢餓規則核對**：現有 `player.hunger` 初始20，吃餅乾/罐頭 `hunger-20`、熱飯 `hunger-38`，`hunger>70` 當飢餓警告。新體力消耗應 `hunger +X`，而非先前規劃稿錯誤的減飢餓；本批不調代價。真實台北時鐘與一切時間加速移除放第6批，飢餓替代時間代價放第7批。
- **驗證**：新 `tests/v0828-typography-market-rail-vendor-data.test.ts`；更新前批 v0826/27 版面與版本斷言但保留原世界時間/交易 reducer 測試。人工檢驗 `docs/V0828_TYPOGRAPHY_MARKET_RAIL_QA.md`。CI 必須完整 `npm run build`＋`npm test` 全綠；CI 不等於真實瀏覽器像素/觸控 QA。完成後只開一個 PR，使用者自行 Merge，**不得自行 Merge 或提前進第2批**。

---


## 2026-11-13｜黑市第三輪第6批（最後一批）v0.8.27：最終視覺與六批整合驗收（本 PR 待使用者 Merge）

- **GitHub 開工現況**：`main` `6f93b100a1ae3beeebb571b4100197328d26309b`，前批 PR #52 v0.8.26 已 Merge、Pages success，開工時 open PR=0。下方 v0826 及之前「待 Merge」是歷史時點，日後新請求仍須實際查最新 main/PR/交接。
- **唯一分支** `ui/v0.8.27-market-final-visual-qa`，package/lock `0.8.27`。本批是 `docs/BLACK_MARKET_REDESIGN_ROADMAP.md` 六批的**最後一批**，並完整吸收使用者 2026-11-13 黑市驗收新圖片的四項補充；不自動增加第7批。
- **中文字黑色線條修復**：上一批 `_v0825-market-dialogue-loading-polish.scss` 原有四方向 1px 深色影、`-webkit-text-stroke:.15px` 與文字 `filter:blur(1px)` 過渡，在小字上易形成黑色水平矩形/渲染殘影。本批最後覆寫 `-webkit-text-stroke:0!important`、`filter:none!important`，只用兩層柔和 `text-shadow` 提高可讀性；改成 opacity 淡入，**保留台詞直接疊在畫面，不恢復對話框**。原五商人各10句/10秒輪播規則不變。
- **左切換縮小**：移除 JSX 的 `<span className="market-v0824__switch-foot">切換</span>`，保留全區可點 `button`、上下交換的購買/販賣、aria-label、原 `MarketTradeSwitchIcon` 與自心180°旋轉。箭頭一般35px、手機31px、矮高度27～31px，水平置中。
- **逐商品波浪**：原 v0825 `market-v12__table` 整塊 0.4秒彈跳是不符需求的。新 `_v0827-market-final-polish.scss` **關掉整塊動畫**；`BlackMarketPage.tsx` `filteredOffers.map((offer,index)=>...)` 每張商品加 `market-v0827__wave-item`，`animationDelay: Math.min(index,28)×66ms`，依 DOM 網格從左上順序到右下各自約0.58秒微彈跳。買/賣兩種動畫名，保證來回重播；刻意用 CSS 獨立 `translate/scale` 避開舊商品 `transform:none!important`。只有切換過後的商品參與，不影響篩選列／整張表格或原點擊/drag/scroll。禁用動效完全停用。
- **左日光燈柔和脈動**：`BlackMarketSceneArt.tsx` 在原 `960×536` viewBox 左白日光燈 x189/y88、旋轉13° 新增淡藍白 gradient + `market-v0827__fluorescent-bloom`，6.5秒緩慢亮度呼吸而非刺眼頻閃，原暖黃燈／冷光／紫眼效果與右側商人文字、好感保持。reduced-motion 時靜態。
- 最終六批整合的響應式 QA 與交易安全文件 `docs/V0827_MARKET_FINAL_VISUAL_QA.md`；新 `tests/v0827-market-final-polish.test.ts` 覆蓋文字渲染策略、箭頭無字、卡片個別波浪/延遲、光暈/無動效、手機/矮視窗、原世界輪班計算與背包/倉庫禁售；v0825/26 固定斷言依實際改版修正，其餘回歸全保留。CSS `_v0827-market-final-polish.scss` 最後匯入 `main.scss`。
- **重大保留規則**：真實交易價格/庫存、背包出售只扣 `s.bag`、商人不收購和受保護品禁售、裝備與卡複本、五位商人 world-time 輪班與10秒各10句台詞、黑市 WebP 預解碼/錯誤回復、左下世界時間輪班倒數、右下好感、存檔 schema、音效均不能改。現有世界時鐘仍每現實10秒推進5分鐘遊戲時間（可見/未暫停狀態），不是由 UI 倒數自行更新。
- **驗收界線**：GitHub Actions `npm run build`+`npm test` 應全綠；**CI 不等於已在 Chrome/手機實際操作/像素檢驗**，待使用者 Merge 後按照 QA 完成人工實機驗收。絕不自行 Merge。六批到此停止；若使用者另提出新問題，先核對最新 GitHub，再依新需求另開修復工作，不擅自延伸第7批。

---


## 2026-11-13｜黑市第三輪第5批 v0.8.26：下一任商人輪班倒數（本 PR 待使用者 Merge）

- **開工現況**：GitHub `main` `e54b552a0017eee5e39ffa426ffe25afdd2ac369`，前批 PR #51 v0.8.25 **已合併**、Pages success，open PR 0。下方各批記錄的「待 Merge」是歷史敘述，下一批仍須重新核對 GitHub。
- **本批唯一分支** `ui/v0.8.26-market-world-shift-countdown`，package/lock = `0.8.26`，範圍僅**黑市場景左下角到下任商人的世界時間倒數**。新 `src/features/market/marketShiftCountdown.ts` 純函式以一天1440分鐘與五個交班界線 `[300,660,840,1080,1380]` 計算；`MarketShiftCountdown.tsx` 只接受 `s.world.minute` 重新投影出目前/下一班商人、到班時刻、剩餘HH:MM與時段，**沒有建立獨立定時器**，不改任何遊戲狀態。
- **時間規則實際核對後修正**：先前文件稱「世界時間只有行動推進」不完整；目前 `src/app/GameContext.tsx` 明確有 `WORLD_TICK_REAL_MS=10000`、`WORLD_TICK_GAME_MINUTES=5`，遊戲可見/非暫停/非結果時**每現實10秒前進5分鐘遊戲時間**，另外還可由行動推進。這批畫面倒數會跟 `WORLD_CLOCK_TICK` 的 `s.world.minute` 同步跳動，不按現實秒數推進別的商人或商品；`gameReducer` 的交易時段 guard 仍唯一負責允許交易。
- `BlackMarketPage.tsx` 保留 `market-v12__time market-v0823__time` 舊 badge 和真實 `worldPhase/worldClock`，在同一左下角擴成 `market-v0826__shift` 含現在時間+下位商人剩餘HH:MM+下一到班時間/時段/姓名，數字 tabular-nums，明示世界時間。右下好感度不變。切換到新 `vendor.id` 時既有關閉交易詳情保留，並清理過期分類篩選／把商品列表捲回頂端，讓新輪班商品直接可見。原五商人、10秒自語、紫眼/燈光/背景、真實庫存/背包販賣規則都不修改。
- 新 CSS `src/styles/_v0826-market-shift-countdown.scss` 最後匯入 `main.scss`，壓縮左側倒數面板、320px以下/矮視窗避免與右下好感或底部 footer 撞位，沒有新動畫；`prefers-reduced-motion` 安全。全樣式範圍限定黑市。
- 專項 `tests/v0826-market-world-shift-countdown.test.ts` 驗 04:59/05:00/10:59/11:00/13:59/14:00/17:59/18:00/22:59/23:00/23:59/00:00/02:23、跨午夜/多天、所有1440個分鐘、世界時鐘原有5分鐘 tick、商人售價與交易 guard、無timer、好感與底部功能未動。前批 `tests/v0825-market-dialogue-loading-polish.test.ts` 固定版號斷言修成0.8.x。人工 QA `docs/V0826_MARKET_SHIFT_COUNTDOWN_QA.md`。
- **此批提交一個 PR，CI `npm run build`+`npm test` 全綠後停點，絕對不自行 Merge**。使用者 Merge 並明確通知後，下一批 `v0.8.27` 是黑市最後第6批：全頁 RWD、長字/超長商品格、動畫、觸控、320/360/390/720/1280、横置短高及 200% 縮放等綜合美化與回歸。不能提前進入下一批。

---


## 2026-11-13｜黑市第三輪第4批 v0.8.25：自言自語＋左 rail 置中＋輕彈跳＋全螢幕讀取（本 PR 待 Merge）

- **GitHub 基準**：`main` `2563e63753cc3bdad90da5dc3a1a92d20978c38f`；PR #50 v0.8.24 已 Merge、最新 Pages 部署成功，開工前 open PR=0。下方 v0824「待 Merge」是歷史狀態，不能略過下一次 GitHub 核對。
- 本輪黑市改版依 `docs/BLACK_MARKET_REDESIGN_ROADMAP.md` **六批**，本次唯一 `ui/v0.8.25-market-dialogue-loading-polish`（package+lock 版本 `0.8.25`），包含原排定第4批與使用者 2026-11-13 本回合新追加：左側購買/販賣文字**水平置中且靠近 icon**、圖3旋轉箭頭中心放入縮小的「切換」而不跟著旋轉、模式變更時右側商品表格微彈跳、黑市初次進入全螢幕 loading、商人自言自語**只留陰影/描邊文字，移除框/背景**。本批全部整合，不挪往下一批。
- 新 `src/features/market/marketIdleLines.ts` 每位五商人保留原 `vendor.line` 作第1句+9句個別自語=各10句，`getMarketIdleLine` 可循環；`MarketIdleSpeech.tsx` 用 `MARKET_IDLE_INTERVAL_MS=10_000` 真實秒輪播、`visibilitychange` 後台停止/回前台恢復、effect 清理，掛載 `key={vendor.id}` 確保換商人重設；世界時間/輪班沒有被 timer 推進。CSS `.market-v0825__speech` 消除原場景舊對話框 border/background，強化文字影與微描邊。
- 新 `useMarketSceneLoad.ts` 預載 `BLACK_MARKET_SCENE_URL` 之實際本地 WebP、等 `Image.onload` + `decode` 才顯示完整市場；資料全部來自同步已初始化 `useGame`（不新增假載入2秒）。15秒失敗、資產損壞或 timeout 改顯示有「重新載入／返回主畫面」的錯誤畫面；cleanup onload/onerror/timeout。新 `MarketLoadingScreen.tsx` 深色 `position:fixed` 全視窗、載入/錯誤有 aria，主市場不提前掛載。原場景使用原 BASE_URL 路徑，`BlackMarketSceneArt.tsx` 匯出統一 URL 常數。
- `BlackMarketPage.tsx` 中 `market-v0824__switch-label--buy/sell` 各用兩個獨立中文字 span；新 CSS flex horizontal center 去掉舊 writing-mode 的偏位。icon 仍是用戶圖3向量輪廓 `MarketTradeSwitchIcon`，只讓 SVG 自心旋轉180°；「切換」作為置中的兄弟元素保持不旋轉；約 109px 上下交換、矮畫面微調。真正買賣切換時才 `setSwitchCount`，右側貨架 `market-v0825__catalog--buy/sell` 分別用不同名的 0.4s 微幅 bounce，減少動效停用，原 mode/分類/捲動/交易保護與背包販售都保留。
- 新 `src/styles/_v0825-market-dialogue-loading-polish.scss` 最後載入；沒有重做 v0822 商品卡/四階級、v0823 場景燈眼/好感或 v0824 背包販售/reducer，也不改遊戲世界時間。新 `tests/v0825-market-dialogue-loading-polish.test.ts` 驗各商人10句、timer/清理、圖片載入/失敗/重試、布局、bounce及原交易；更新舊 v0823/v0824 靜態斷言以符合新 UI 但不刪其交易與場景回歸。QA `docs/V0825_MARKET_DIALOGUE_LOADING_QA.md`。
- **剩下的批次排程不變**：第5批 `v0.8.26` 單獨實作下次商人到班的**遊戲世界時間**倒數（非每10秒台詞），第6批 `v0.8.27` 整頁 RWD、動畫/長字/操控驗收。不自動追加批次；第4批完成 CI (`npm run build`+`npm test`) 後只交一個 PR，**不自行 Merge**。待使用者明確 Merge 通知後才先重新核對 main/PR/交接/黑市程式並續做。

---


## 2026-11-13｜黑市第三輪第3批 v0.8.24：左側買賣切換與背包販售（本 PR 待使用者 Merge）

- **開工核對**：GitHub `main` `0d210bdd1edbee9cc00956c7c5c83f91ab5fba60`，PR #49 v0.8.23 已 Merge、Pages 成功，open PR 0。下方任何「待 Merge」是各歷史批次提交當時狀態；未來繼續仍必須先查實際 GitHub。
- **唯一分支** `ui/v0.8.24-market-toggle-and-bag-selling`，package/lock `0.8.24`，黑市六批第3批。新 `MarketTradeSwitchIcon.tsx` 使用用戶圖3 `circle.png` 512×512透明 icon **向量描邊後保持原兩個循環箭頭輪廓**，用 `currentColor` 染銅金；新 `_v0824-market-toggle.scss` 最後匯入。商品貨架左邊新增一條整區可點的 `market-v0824__switch`：買/賣文字互換上下位置、啟用放大與亮色、停用縮小/灰淡，SVG 以自身中心旋轉180°。保留 `prefers-reduced-motion`、鍵盤焦點、觸控。原底部兩個買/賣鈕移除，統一使用 `chooseMode` 重置篩選/詳情/商品捲動。
- **使用者強制要求**：販賣模式右側改為**玩家背包 `s.bag` 所有數量 >0 的實體物品**，不再由商人 `vendor.buyItems` 決定是否「顯示」，不混入只有 `s.warehouse` 的物品。新 `marketSellInventory.ts` 純函式區分背包物品陳列與商人的收購政策。受保護/已裝備/備戰唯一必要武器、不被當班商人收購的背包物品**仍可見**，但 `canTrade=false`，開詳細窗顯示真實禁售原因並 disabled 確認。購買頁照舊使用商人的 `sellItems` 和真實庫存/舊幣。
- **必要 reducer 同步修正**：`src/game/engine/resolve.ts` 的 `MARKET_SELL_ITEM` 過去優先扣倉庫造成列表與交易來源錯位，現在**僅扣 `s.bag`**，無背包存量則拒絕出售。仍保留當班驗證/商人 whitelist/保護裝備/備戰唯一武器、真實價格、好感、經驗與存檔 schema。卡牌複本使用獨立 `ownedCards`：只顯示複本 >0，商人不收購時仍可見但禁賣，`MARKET_SELL` guard 不改。
- 專項 `tests/v0824-market-toggle-bag-selling.test.ts` 驗證模式切換/PNG輪廓/180度/RWD減少動畫、背包與倉庫差異（bag1/warehouse4 只扣 bag，warehouse only 拒絕）、商人不收購/受保護拒絕、真實卡複本流程。更新前批 `tests/v0823-market-cinematic-scene.test.ts` 固定版本斷言改 `0.8.x`。QA `docs/V0824_MARKET_SWITCH_BAG_SELL_QA.md`，完整六批規劃仍在 `docs/BLACK_MARKET_REDESIGN_ROADMAP.md`。
- **停點**：本批單一 PR、CI npm run build/test 全綠後停，不自動合併。使用者合併並通知後，下一批 **v0.8.25 商人十句自言自語，每10秒切換並循環**；切換商人應清理計時器。接續前要讀最新 main、PR、交接檔/相關 TSX/CSS/測試，不提前做第5批輪班倒數。

---


## 2026-11-13｜黑市第三輪第2批 v0.8.23：用戶場景圖片、紫色眼光與動態燈光（本 PR 待 Merge）

- **GitHub 最新開工核對**：`main` `f540c94df0d28ca9e0b374457724cd378de001d9`；前批 PR #48／v0.8.22 已 Merge，Pages 部署成功，開工前 open PR 0。下方舊條目的「待 Merge」是歷史時點資訊；每批必須重新查最新 main/PR/交接、程式和測試。
- **唯一分支** `ui/v0.8.23-market-cinematic-scene`、package/lock `0.8.23`；本批**只修改黑市上方場景**。上傳圖2原 JPEG 1376×768／695,892B，採用之前已預壓的 **960×536 WebP／32,380B**（約減少95.35%），已真正以 Git 二進位 blob 納入 `public/black-market-merchant.webp`。新 `BlackMarketSceneArt.tsx` 透過 `import.meta.env.BASE_URL` 引用同源資產，SVG `viewBox 0 0 960 536` 防止寬窄裁切時眼部/燈光錯位。
- SVG 眼光使用同色系紫色/粉紫、固定 x335/y121 和 x384/y128；屋頂暖燈 x529/y51、左側冷燈 x202/y67，三種 CSS opacity 循環閃爍。以 `prefers-reduced-motion` 關閉動畫保留靜態低光。光暈/遮罩 pointer-events none；未使用 timer 或 React 額外刷新。
- `BlackMarketPage.tsx` 移除舊兩側人物/隔牆並改為全畫面商人場景，仍動態顯示 **`vendor.name`／`vendor.role`／`vendor.line`**、世界時段與時鐘。新 `.market-v0823__favor` 放右下，使用真實 `blackMarketFavor/100` 以及有 aria-now/min/max 的細雙色進度條。圖片中斗篷人物是共同場景美術，原五名不同時段商人與真正的交易/價格/好感/庫存資料完全保留。
- 新 CSS `src/styles/_v0823-market-cinematic-scene.scss` 最後匯入，只作用於此 hero；商品四階卡及底部買賣選單、篩選、交易 modal、`MARKET_BUY/SELL(_ITEM)`、world.time、資料結構及存檔沒有修改。桌面/320/360/390px、短高 RWD，右台詞可局部閱讀。詳細 `docs/V0823_MARKET_CINEMATIC_SCENE_QA.md`；專項 `tests/v0823-market-cinematic-scene.test.ts` 測資產 RIFF/大小、圖片 URL/效果座標、動態商人、好感更新、媒體查詢與原交易保留。舊 `tests/v0822-market-product-tiers.test.ts` 固定版本改0.8.x，保留全部回歸。CI npm run build/test 必須全綠；不能取代使用者實際瀏覽器畫面檢查。
- **本回合使用者新增強制規格**：**切換販賣時右側陳列必須來自玩家的「背包」現有物品，不能用商人 buyItems 白名單做陳列來源，也不能用背包+倉庫加總。** 不被當班商人收購/受保護/裝備中的物品可見但必須禁售顯示原因，卡牌複本資料應獨立處理。現有舊版賣出清單 `vendor.buyItems.map` + `totalOwned` 與需求不符；**已記錄於路線圖與QA、指定下批 v0.8.24 買賣切換時必須修正**。本批不提前改動販賣來源/交易引擎。
- **停止點**：本批一個 PR，不自行 Merge；使用者合併通知才開始 v0.8.24（左側買賣整區 toggle／圖3箭頭調色＋上述背包販賣清單修正）。下批同樣重新查 GitHub state。

---


## 2026-11-13｜黑市第三輪第1批 v0.8.22：四階級商品卡片（本 PR 待使用者 Merge）

- **GitHub 最新開工基準**：`main` `b959b5df1a81b2290f9f6c1d77490f554be951c2`，上一輪 PR #47 v0.8.21 **已 Merge**，Pages 成功、開工時 open PR 0。下方上一輪 v0.8.21「待 Merge」是歷史記錄；不得當成當下狀態。
- **新一輪細分六批**，詳細 `docs/BLACK_MARKET_REDESIGN_ROADMAP.md`，用戶原始圖片1-3是本輪參考。**本次只執行第一批** `ui/v0.8.22-market-product-tiers`；後續 v0.8.23 場景圖片/眼睛/燈光、v0.8.24 左側買賣切換及圖3 recolor、v0.8.25 十則自言自語10秒輪播、v0.8.26 世界時間的商人輪班倒數、v0.8.27 最終 RWD/回歸；未得到使用者合併通知前不提前施工。
- **本批新增** `src/features/market/marketProductPresentation.ts`，四階 UI 等級灰/綠/藍/紫及 Lv；現有 `ITEMS` 沒有本身 rarity/level 欄，物品只顯示**展示級別**5/15/30/50、不影響實際能力/售價；黑市卡牌交易都是 Lv.1 的升級複本，稀有度按現有 CARDS.rarity 映射到綠/藍/紫。不新增商品/假禁忌牌；原卡買入內部 sentinel 99 應顯示「庫存不限」，不是錯誤的99張。
- `BlackMarketPage.tsx` 商品卡現在同時含頂部 Lv/階、圖案、兩行名稱、正確價格/舊幣icon、購買庫存或出售持有數，彩色但暗色的細框/底色；商品詳情加入展示等級說明與數量處理。保留原 `market-v12__meeting`、`market-v13__filters`、買賣按鈕、`MARKET_BUY/SELL(_ITEM)` 分派、商人交易身份/數據、`useVerticalDragScroll`。SCSS最後 `_v0822-market-product-tiers.scss` 覆蓋，不改引擎或存檔。
- 專項 `tests/v0822-market-product-tiers.test.ts` 完整五位商人的商品覆蓋、四階級、實際原價格/買入stock/按班拒絕/卡牌出售、UI四欄位、RWD；舊固定 v0821 版本測試改為0.8.x。QA `docs/V0822_MARKET_PRODUCT_TIERS_QA.md`；版本 package/lock 0.8.22。
- **圖片預處理**：用戶圖2原JPEG 1376×768 / 695,892 bytes，本地壓縮測到 WebP 960×536 / 32,380 bytes（-95.35%），但**尚未把圖檔提交或引用至網站**；第2批才處理，避免商品/場景同時改版造成回歸。圖3 PNG recolor 將在第3批處理。
- **止步**：單一 PR，CI npm run build/test 全綠後停止。不自行 Merge。使用者合併、通知後，重新核對 GitHub main/PR/交接/市場 TSX/SCSS/測試，再進下一批。

---


## 2026-11-13｜第二輪第8批（最後批）v0.8.21：攻擊型主動牌＋事前準備版面（本 PR 待使用者 Merge）

- **本批 GitHub 開工核對**：`main` `c3dba2f9a0ee8c098eec32cdbc11dd5f86da2167`；前批 PR #46／v0.8.20 已 Merge，最新 GitHub Pages 部署成功，開工時 open PR = 0。下面歷史「待 Merge」皆以當時資料紀錄，不代表現在真實狀態。下次開工仍須先讀此檔／查最新 main+PR+CI。
- **唯一分支** `ui/v0.8.21-attack-codex-preparation`，package 與 lock = `0.8.21`；對應 `docs/UI_COMPACT_REDESIGN_ROADMAP.md` 的第8批（八批中的最後一批）。本批功能範圍只在 `CardsPage.tsx` 攻擊圖鑑視覺與 `PreparationPage.tsx` 戰前準備 UI，**無新卡／數值平衡／戰鬥判定／存檔／路由／音效引擎變更**。
- **攻擊型主動牌圖鑑**：延用 v0.8.20 共同的三大頂部導航、持有狀態、稀有度/職業歸屬交集篩選，功能牌／攻擊牌**各自保留不同篩選狀態**。新增 `src/features/cards/attackCodexFilters.ts` 純函式，只過濾 `ATTACK_CARDS`，持有者排前；不改 `ownedCards`。每張攻擊卡維持原始 LV.I 複本和升級主卡分格、I-V 邊框色/稀有度、名稱/數量/emoji/未解鎖狀態，卡面另外顯示真實 `getAttackDamage`、基礎成功率、體力成本、必備武器名稱與背包/倉庫/缺少的存放狀態。倉庫持有**不保證已經符合負重**，詳情有提示須到準備頁檢查。仍沿用原 `UPGRADE_CARD`／詳情/故事/取得方式、拖曳與觸控/鍵盤網格捲動。
- **事前準備**：`PreparationPage.tsx` 保留 `/preparation` 路由、固定5攻擊槽、`PREPARE_ATTACK_CARD` 加入/移除、原 `START_ATTEMPT` 和 `navigate('/chapter')`；增加返回圖鑑入口與四格摘要（已選/5、可用牌、實際背包重量、預估武器備妥後重量）。頂部選擇槽狀態不誤隱藏，原攻擊牌清單重排成深色銅金的高密度格子，顯示實際傷害/基礎成功率/體力消耗/武器名稱及背包/倉庫/不足警告；可選區獨立垂直捲動，底部返回、遊戲設定、進關及警告仍在。
- **讀取型演算** `src/features/preparation/preparationReadiness.ts` 是從原 `PreparationPage.tsx` 的 **逐張依序、倉庫候補、15kg** 檢查原樣抽出，不執行任何取物、裝備、變更卡牌或開始任務；實際轉移與五張上限仍由原 `gameReducer` 判斷。若沒有攻擊牌或選了缺武器牌，原 `requestStart` 彈出二次警告，玩家依舊可以自行選「我知道了，仍要進關」而進關；沒有變成強制禁止。
- **CSS** `src/styles/_v0821-attack-codex-preparation.scss` 最後匯入 `main.scss`。攻擊卡的四欄格、等級/武器訊息、細節視窗縮距；準備頁五欄攻擊槽+兩欄可選攻擊卡（<=380px 退為一欄，>=650px 三欄），正常直式手機主要標題、五槽、概要、操作固定，只有列表捲動；極矮<480px允許主準備面板垂直捲動避免裁切底部確認。支援短寬、長名字、focus-visible、觸控、reduced motion。
- **自動測試** 新 `tests/v0821-attack-codex-preparation.test.ts` 覆蓋兩類獨立 filter、稀有度與職業交集、卡牌分級/數量/真實攻擊升級與傷害、倉庫轉移、15kg候補及缺武器、5張上限/移除、進關二次確認合約、原地捲動與RWD；前批 `tests/v0820-card-codex-skill-layout.test.ts` 對共用 filter 與新版號更新，保留原技能所有回歸。QA 詳細清單 `docs/V0821_FINAL_CARD_PREPARATION_QA.md`。CI 必須 `npm run build` + `npm test` 全綠；**不能把 CI 視為已在 Chrome/手機完成像素/觸控 QA**。
- **八批結束狀態**：第1批 v0.8.14 至第7批 v0.8.20 均已由使用者先後 Merge；**第8批 v0.8.21 此 PR 在交付時仍待使用者 Merge／實機驗收**，不得自行 Merge。此輪改版完成後不自動開第9批。使用者如有驗收問題，先開新的修正討論並依最新 GitHub 與畫面核對。

---


## 2026-11-13｜第二輪第7批 v0.8.20：牌組圖鑑主骨架與功能型技能卡（本 PR 待使用者 Merge）

- **GitHub preflight**：`main` `d66e8af0366e6498f86eae4605526f7ff4fa1b0e`；前批 PR #45／v0.8.19 已合併、GitHub Pages 部署成功，開工時 open PR 0。下方先前「待 Merge」均為歷史文字；每次新批次仍要查最新 main、PR、相關程式、CI。
- **唯一分支** `ui/v0.8.20-card-codex-skill-layout`，package/lock 版本 `0.8.20`。對應 `docs/UI_COMPACT_REDESIGN_ROADMAP.md` 第7批，參照使用者圖4，**只重設牌組圖鑑主骨架＋功能型附加技能卡面**。下一批 v0.8.21 的「攻擊型主動牌／事前準備」專有版型未動。
- `CardsPage.tsx` 保留三主入口（功能／附加技能、攻擊型主動牌、事前準備）、原有解鎖比例和全部/已持有篩選。功能型再加「稀有度（全部/普通/稀有/混沌）」與「歸屬（全部/共通/記者/滲透者/騎士）」交集篩選、可見卡格數；切換條件自動捲回卡區最上方。新 `src/features/cards/cardCodexFilters.ts` 僅純計算 ID，不變更 `CARDS`、`ownedCards` 或任何存檔。
- 功能型四欄 `cards-v0820__skill-grid` 保留原 `buildCardArchiveVariants`（LV.I 素材與已升級主卡分格）、5級顏色／稀有度標籤、emoji／尚未解鎖鎖、名稱/數量，增加原 `chanceBonus` 和 `resourceCost` 小字。卡格保留原 `useVerticalDragScroll` 滑鼠拖曳/手機觸控；只允許圖鑑格子獨立捲動，頂部篩選及底部 `GameUtilities` / `ReturnMainLink` 不走位。
- `src/styles/_v0820-card-codex.scss` 在 `src/styles/main.scss` 最後匯入。以 `.cards-v0820` 定義全圖鑑一致的黑灰銅金導覽/篩選，**新的格子/詳情緊湊設計限定 `cards-v0820--skills`**；攻擊卡留第8批。細節窗仍用原 `CARD_LORE`、取得方式、LV/張數、升級成本與 `UPGRADE_CARD`；遊戲卡牌/職業/戰鬥/備戰/存檔/路由/音效資料沒有修改。
- 專項 `tests/v0820-card-codex-skill-layout.test.ts` 覆蓋持有/稀有度/職業交集、卡牌階級和實際升級、導航/拖曳/RWD；前批 v0819 固定版號斷言改 0.8.x。人工 QA `docs/V0820_CARD_CODEX_QA.md`。**CI 必須 `npm run build`+ `npm test` 全綠才可交付；CI 不能視為瀏覽器目視驗收。**
- **停點**：僅建立一個 PR、不可自動 Merge 或提前修改第8批。使用者自行 Merge 並明確通知後才重新核對 GitHub 最新 main/PR/交接與 `CardsPage`/`PreparationPage`，進入 **v0.8.21 攻擊型主動牌及事前準備版型**。

---


## 2026-11-13｜第二輪第6批 v0.8.19：城鎮成長、NPC 記憶、人物故事精簡化（本 PR 待 Merge）

- **GitHub preflight**：`main` `ccf31ee396058194c15d98697e0b6e29a9b4de33`；上一批 PR #44／v0.8.18 已 Merge，最新 Pages 部署成功，開工時 open PR = 0。下方各批「待 Merge」均是當時的歷史狀態，後續開工請再次查最新 GitHub。
- **唯一分支** `ui/v0.8.19-compact-character-archives`、版本 package/lock `0.8.19`。遵守 `docs/UI_COMPACT_REDESIGN_ROADMAP.md` 第6批，只更動 `src/features/player/CharacterPage.tsx` 的 **town/record/story** 三頁 JSX 和最後載入的 `src/styles/_v0819-character-archive-compact.scss`。裝備 v0817、18屬性 v0818、game reducer、存檔、路由、人物其他頁完全不動。
- **城鎮成長**改四張緊湊卡：今日訓練（每日一次狀態）、委託完成數、外傷/感染/中毒/疾病與裝備精工總階。保留全部原說明和原 state 取值，手機2×2、內容寬≥600改四欄，頁尾成本提示仍完整。
- **NPC 記憶**：上方四格嘗試次數/線索/兩名NPC已記住事件數；下方各 NPC 的密集數據（來訪、敵意、交涉/攻擊適應、我擊敗/我被擊敗、對此敵人下次判定加成）。戰鬥記憶完整保留 `npc.defeatMemories.slice().reverse()` 的所有方法、NPC 心聲和效果，但改成原生 `<details><summary>` 預設收合；線索 `s.clues.slice().reverse()` 同樣提供可展開全文，長列表內部捲動，無紀錄仍顯示空狀態。
- **人物故事**：三職業原 `profession.name`、`profession.overview`、`profession.passive` 與兩段第一人稱引言全數保留，以共用暗銅金的「引言/角色經歷/職業天賦/餘韻」敘事區塊呈現。
- 三頁共用 `.character-v0819` 的 header、字級、資訊卡與RWD tokens，正常手機高度一頁式摘要，展開大量紀錄/極矮螢幕/200%放大時允許**僅內容面板和指定 log**捲動；不推走上方5頁導覽。
- 新增 `tests/v0819-character-archives.test.ts` 對真實城鎮/兩NPC記憶/長線索/角色故事/安全版型作回歸，更新前批 `tests/v0818-compact-character-attributes.test.ts` 的版本斷言至0.8.x。詳細目視 QA `docs/V0819_CHARACTER_ARCHIVES_QA.md`，CI 須 `npm run build` + `npm test` 全綠。
- **停點**：本批只交付一個 PR，使用者自行 Merge，沒有授權提前進第7批。待收到明確「Merge 好了，開始第七批 v0.8.20」後，**重新核對 GitHub main/PR/交接/相關卡牌程式與測試**，再進「牌組圖鑑主骨架／被動技能」。

---


## 2026-11-13｜第二輪第5批 v0.8.18：身體／思維／社交一頁式緊湊屬性（PR 待使用者 Merge）

- **GitHub 開工核對**：`main` `70be35a7f317ca59ab84fd614031faf6f0bbed8c`；上一 PR #43／v0.8.17 已 Merge、Pages 部署成功；開工前 open PR = 0。下方「v0.8.17 待 Merge」為歷史狀態，往後仍必須每次查 GitHub main／PR／交接／相關碼與 CI。
- **本次唯一分支** `ui/v0.8.18-compact-character-attributes`，package/lock 版本 `0.8.18`。本批只改 `CharacterPage.tsx` 的「屬性」區與新 `src/styles/_v0818-compact-character-attributes.scss`（最後載入 main.scss），其餘四人物頁以及第4批裝備、城鎮、NPC、故事、卡牌/存檔引擎全不動。
- 手機**三組上下排列，每組兩欄三列**的18項緊湊「屬性名稱／目前等級/20／＋加點」小卡；大於等於540px 採三組並排、每組單欄六列。首頁上方精簡 Lv、XP/需求、剩餘點數及5px進度條；三分組各列目前總等級／120；移除佔位的分類捷徑與各卡重複「永久成長屬性」副標籤。保留全屬性 `ATTRIBUTE_GROUPS` 的原始18 IDs／中文名稱，單鍵加點清楚可達。
- 按鈕只在 `progression.points>0 && s.player.attributes[id]<20 && s.mode==='home'` 可用；0點/已達Lv20/非home可見禁用並附完整說明與 aria-label。唯一加點仍是 `dispatch({type:'ALLOCATE_POINT',attribute:id})`；角色資料/XP/HP/ST/存檔/轉職限制不變。小高度320×568/600×360或200%縮放，只允許屬性內容區內部捲動；不能為一頁式隱藏加點或長字。
- 新 `tests/v0818-compact-character-attributes.test.ts` 對18項唯一/真實18次跨群組加點/點數0/等級20/非home/HP ST副作用與CSS／可用性做檢查；更新前版 `tests/v0816-character-navigation.test.ts` 對本批已移除的分類捷徑，以及新的等價加點限制檢查。人工 QA 交接 `docs/V0818_CHARACTER_ATTRIBUTES_QA.md`。
- **每批止步約定**：本批一個 PR；需 GitHub CI `npm run build`＋`npm test` 全綠；使用者自己 Merge 並手動目視驗收；明確通知「Merge 好了，繼續第六批」後才重新查 GitHub 最新 main，開始 **v0.8.19 城鎮成長/NPC記憶/人物故事緊湊化**。禁止自己合併或提前做下批。

---


## 2026-11-13｜第二輪第4批 v0.8.17 人物裝備高密度頁（待 Merge）

- **最新 GitHub 基準**：`main` `64f9a01046dd0611d181cd327b158fc9dc8ddf2c`，前一 PR #42 已 Merge、Pages 成功、開工時 open PR 0。舊 v0.8.16「待 Merge」為歷史文字。
- 唯一分支 `ui/v0.8.17-character-equipment-board`；package/lock `0.8.17`。只處理 `docs/UI_COMPACT_REDESIGN_ROADMAP.md` 第4批（全身裝備頁），沒有提前做屬性、NPC、牌組後續批次。
- `CharacterPage.tsx` 抽出 `CharacterEquipmentPanel.tsx` 及 `equipmentInventory.ts`：中央既有原創 `SurvivorFigure`、七個裝備插槽左3右4、六個真實數值（HP/ST/DEF/移動/觀察/韌性）、下方背包＋倉庫合計的 ItemArt 六欄格子。物品資訊先點擊開詳情，按確定才送既有 `EQUIP_ITEM`，同時支援 `UNEQUIP_ITEM`；前端提供錯槽／重複／倉庫超15kg等禁用原因，遊戲 reducer 為權威，不更動遊戲邏輯與存檔。
- 新樣式 `src/styles/_v0817-character-equipment-board.scss` 最後載入：暗色銅金視覺，只有 Inventory Grid 在物品多時捲動，極矮屏才降級為裝備主容器捲動；原五頁導覽與其它4頁內容不改。v0.8.18 才將18項永久屬性在一頁式內收斂。
- 測試 `tests/v0817-character-equipment-board.test.ts` 對七槽、真實數值、庫存、裝備許可、實際 reducer、Responsive 契約；更新舊 `tests/v0816-character-navigation.test.ts` 裝備合約來源與版號。人工 QA 在 `docs/V0817_CHARACTER_EQUIPMENT_QA.md`。CI/PR/手機驗收請以 GitHub 與使用者實測為準。
- **停止規則**：本次僅一個 PR，CI 全綠後停止；不得自行 Merge。使用者 Merge 並通知後才重查 GitHub 最新 main/PR/交接、進入 v0.8.18。

---


## 2026-11-13｜第二輪第3批 v0.8.16：人物檔案導航/屬性整合（PR 待 Merge）

- **開工 GitHub preflight**：`main` `2fcbba8ac9b8afe232980542a2577d59c058507a`，PR #41（v0.8.15）已合併、Pages 部署成功，open PR = 0。較舊 v0.8.15「待 Merge」等為歷史內容。
- 唯一分支 `feat/v0.8.16-character-navigation`，版本 package/lock = 0.8.16。只實作 `docs/UI_COMPACT_REDESIGN_ROADMAP.md` 第3批，沒有提前動第4/5批。
- `src/features/player/characterSections.ts` 統一五個頂部導覽（全身裝備／屬性／城鎮成長／NPC 記憶／人物故事）與18個原永久屬性ID（身體／思維／社交各6）；`CharacterPage.tsx` 三類併入同一「屬性」頁，可透過分類快速定位，XP／Lv／可用點數一次顯示，原 `ALLOCATE_POINT`、點數不足、20級上限和非home禁用不變。
- `src/styles/_v0816-character-navigation.scss` 最後匯入 main.scss，五入口等寬避免頂部水平捲動；屬性內部內容可縱捲保證18項皆可達。下一批 v0.8.17 專注參考圖3重排裝備人物圖，v0.8.18 再做三組18屬性**一頁式**高密度排版，v0.8.19 再處理 NPC 記憶/城鎮/故事。
- 城鎮成長、NPC記憶、職業故事、裝備 CRUD、角色狀態及 `GameRoutes` 存檔/路由鎖均未改動。新增 `tests/v0816-character-navigation.test.ts`（5頁／18項唯一/實際加點與安全門檻），更新前批版本測試。QA 文件 `docs/V0816_CHARACTER_NAVIGATION_QA.md`；自動 CI 與人工驗收狀態需分開敘述。
- 每批只有一個 PR。**此批提交通過 CI 就停止，不代 Merge；須等使用者自行合併、明確通知後，重新核對 GitHub 最新 main／PR／交接，才做 v0.8.17**。

---


## 2026-11-13｜第二輪 UI 八批中的第2批 v0.8.15（本分支待使用者 Merge）

- **本次 GitHub preflight**：`main` `00b491ae096e46793c959da4a21448b4ec41f90b`，PR #40／v0.8.14 已 Merge，GitHub Pages 部署成功；開工前 open PR 0。先讀過本檔及 `docs/UI_COMPACT_REDESIGN_ROADMAP.md`，並核對旅店、診所、條色樣式、拖曳及舊回歸測試。上一段「v0.8.14 待 Merge」是歷史文字。
- **本次唯一分支** `ui/v0.8.15-shared-recovery-preview`，版本 `0.8.15`。只修改雙色預覽 UI（旅店及地下診所），不動人物頁或牌組、任何療效/收費/時間/存檔/路由。
- 新增 `src/styles/_v0815-shared-recovery-preview.scss`，`main.scss` 最後匯入，提供可共用的 `recovery-preview-card`、`recovery-preview-meter` 及 6px CSS 進度條高度/數字/內距/顏色 token；旅店原 13px、診所原 9px 雙色條統一 6px。紅＋淡粉的生命、綠＋淡綠的體力、紫色疲勞與其他負面值皆保留語意；一般單色即時條 **不納入**本批。
- `InnRestDialog.tsx` HP/ST 預覽改為左標籤右前後數值、下方短條與恢復量；三床位選擇卡與建議卡更精簡，外框自然內容高度＋max-height。**關鍵修復**：把費用、剩餘次數及 `getTownServiceLock` 的不足舊幣訊息放到 `inn-rest-dialog__checkout`（**獨立於內部捲動**，固定在 footer 上方），無訊息也保留原高度，避免一出現「舊幣不足」就突然要拉動才能看到。確認按鈕禁用邏輯不變。
- `ClinicDialog.tsx` 只加共用視覺 class，預計治療結果繼續用原 `clinicTreatmentOutcomes`／原本 before/after 百分比及 ARIA，診所舊 v0.8.12 縮卡再精簡。此批未修改治療計算、每日委託、藥房、拖曳 Hook。
- 測試：`tests/v0815-shared-recovery-preview.test.ts`（共用條、顏色、預覽數值、checkout 固定及不足舊幣、舊機制），上一批 v0814 歷史定值斷言改 regex；QA 文件 `docs/V0815_SHARED_RECOVERY_QA.md`。
- **合作協定**：同一批只有這一個 PR，GitHub CI（`npm run build`、`npm test`）全通才交付；瀏覽器目視仍需使用者 Merge 後驗收。收到明確「Merge 好了繼續第3批」才以最新 GitHub 重新核對 main/PR/交接/測試，開 v0.8.16 人物檔案資訊架構改版；**絕不代 Merge 或提前改下批**。

---


## 2026-11-13｜新一輪8批 UI 重設計：v0.8.14 第1批（本分支尚待使用者 Merge）

- **本次 GitHub preflight**：`main` commit `a8e6860f6ec1f4408f595815bacc7720325b2fd2`，前批 PR #39／v0.8.13 已 Merge，Pages 部署成功，開工前 open PR = 0。下方 v0.8.13「待 Merge」為歷史狀態；**永遠以新 GitHub preflight 與最新交接頁首為準**。
- 使用者 2026-11-13 提供四張新版參照圖，要求大型改版細分可獨立 Merge 批次。**現已排成8批**：v0.8.14 工坊；v0.8.15 全域雙色結果進度條（旅店/診所）；v0.8.16 人物頁導覽；v0.8.17 全身裝備頁；v0.8.18 身體＋思維＋社交合併加點頁；v0.8.19 城鎮成長/NPC記憶/故事；v0.8.20 牌組圖鑑/被動；v0.8.21 主動卡/事前準備。**詳見 `docs/UI_COMPACT_REDESIGN_ROADMAP.md`**，後續批次僅規劃未施工。
- 第1批唯一分支 `ui/v0.8.14-workshop-selector-refinement`、版本 0.8.14。工坊保留既有結構，新增 `src/styles/_v0814-workshop-refinement.scss` 在 `main.scss` 最後：選擇卡桌面四欄(61px高起)、手機兩欄(60px高起)，短狀態、名稱最多兩行；縮小插畫/詳情/耐久/對照/按鈕，僅 detail 區可捲動，footer 固定。
- `WorkshopDialog.tsx` 新增 `showNotice` 僅在成功點選工坊服務時顯示 `s.lastEvent`，切換部位清除，避免其他設施過往事件被誤顯示。未裝備卡簡寫「空欄位」，完整說明留在詳情。
- 新增 `tests/v0814-workshop-refinement.test.ts`、QA `docs/V0814_WORKSHOP_REFINEMENT_QA.md`。不碰引擎／存檔／修理價格／戰鬥／其他設施。Build / Tests / PR 及實機狀態**以 GitHub/使用者實際結果為準**；未通過時於原 PR 修正。
- **使用者日後每次說 Merge 好了/繼續**：自動透過 GitHub connector 先讀 `docs/PROJECT_HANDOFF.md`、查最新 main SHA、PR、相關程式和現有測試，依 roadmap 僅開下一批1個分支PR；CI 全綠就停，**禁止自己 Merge 或提前施工下一批**。如 connector 不可用，明說而不猜已部署或 PR。

---


## 2026-11-13｜v0.8.13 第四批：黑市陳列面積與商品卡密度（PR 待 Merge）

- **已核對最新 GitHub**：`main` `94e2c6f00ba7673a618c75c9f41adb03eddd52d7`；PR #38／v0.8.12 已合併、GitHub Pages 部署成功；本批開始時 open PR = 0。過去交接檔中所有「待 Merge」字樣屬歷史狀態，不得覆蓋 GitHub 最新狀態。
- **本批唯一分支**：`ui/v0.8.13-market-expanded-catalog`，版本 `0.8.13`。使用者要求每批獨立 PR、自己 Merge 才能做下一批；這是第四批最後一個原定 UI 需求。
- 原 `src/styles/_v12.scss` 人物/商品比例為 `53% / 47%`，此批新增 `src/styles/_v0813-market-expanded-catalog.scss` 於 `main.scss` 最後覆蓋：人物區 `clamp(162px,29%,295px)`、商品桌 `flex:1 1 0`，**人物/隔間/時間/對話/商人好感不刪**；對話移至好感晶片上方防止交疊，商品列表可佔大部分垂直區域。
- 商品 Grid 桌面/一般手機三欄，每格 `clamp(88px,8.6dvh,100px)`；≤375px 改二欄，每格 `clamp(93px,10dvh,106px)`；短視窗更緊湊。商品圖示 max 35px、名稱至少兩行保留、高低間距與價格 baseline 一致，價格採表格式數字，保留長名稱全字於商品詳情／aria-label。捲動只作用商品列表，分類與底下購買、出售、版本、設定、返回主畫面不被遮住。
- 完全不改 `BlackMarketPage.tsx`／黑市商品、卡牌、交易計算、進度、存檔、路由；沿用 v0.8.10 共用拖曳。新增 `tests/v0813-market-expanded-catalog.test.ts`；舊 v0812 的版本定值斷言調成 patch 規則；詳細手動 QA `docs/V0813_MARKET_CATALOG_QA.md`。任何「已視覺驗收」「已上線」陳述以實際結果為準。
- **本批完成 PR 後停止**，須由使用者 Merge 與實際驗收，並明確提出下一輪需求才開始後續開發；絕不預先開下一批。

---


## 2026-11-13｜v0.8.12 第三批：地下診所療程結果精簡（本分支待 Merge）

- **已核對最新 GitHub**：`main` `42d7f059097fed3998bbb84550ee399a32a7e405`，上一批 PR #37／v0.8.11 已合併；其 CI、Pages 部署成功；新分支建立前 open PR 0。前一條標註「待 Merge」屬舊時間點，不可當成現況。
- **本輪唯一分支**：`ui/v0.8.12-clinic-compact-outcomes`，版本 package 與 lock = `0.8.12`。只調「地下診所 → 診療 → 預計治療結果」的卡片密度，不動每日委託、專屬藥房、黑市或修理工坊。
- 新增 `src/styles/_v0812-clinic-compact-outcomes.scss`（位於 `main.scss` 最後），仍保留 v0.8.6 一欄上下的完整雙色長條、生命與外傷原有顏色、前後數值與改善量，但將標籤＋變化與前後數字移至同一資訊行，下一行用 9px 高雙色條。收窄卡片、標籤和清單間距，避免大面積空白；手機 ≤360px 改三行安全布局，過長仍自然換行，無裁切。
- 完全不修改 `ClinicDialog.tsx` JSX 或 `game/engine/clinic.ts`，沿用原本 `clinicTreatmentOutcomes`、`getTownServiceLock`、`useClinicDragScroll` 和減少動畫規則。治療/交易/世界時間/存檔均無變更。測試 `tests/v0812-clinic-compact-outcomes.test.ts` 新增既有色條、佈局斷點、直接療效 6/10→10/10 與外傷 6→4、舊操作保留檢查；舊 v0811 固定版本測試改 0.8.x 向後相容。
- QA 文件：`docs/V0812_CLINIC_COMPACT_QA.md`。**CI、PR 狀態與手機/桌面人工 QA 以 GitHub 與使用者實際結果為準**，未合併前不得稱已部署或完成瀏覽器驗收。
- 下一批 v0.8.13 黑市商品陳列擴大及卡片縮小，需要使用者自行 Merge v0.8.12 並明確通知後才開始，禁止同輪提前開第四批。

---


## 2026-11-13｜v0.8.11 第二批：工坊緊湊四部位＋獨立詳情（本批待 Merge）

- **本輪真實 GitHub 基準**：`main` `59a952d43e7ae49bfcf301cf7b8fb0945b5b3548`，上一批 **PR #36 已合併**、Pages 部署成功、開始時 open PR 0；`v0.8.10` 舊標題的「待 Merge」是歷史紀錄。使用者已明確通知繼續第二批。
- **唯一分支**：`fix/v0.8.11-workshop-compact-layout`，package + lock v0.8.11。本批**只調修理工坊 UI**，不修改診所、黑市、攻防計算、修理費、交易、存檔/路由。
- `WorkshopDialog.tsx` 將四卡部位選擇從原 scroll 中分離成固定 `workshop-dialog__selection`，詳情獨立 `workshop-inspection` 垂直捲動；切換部位重設詳情 scrollTop = 0，避免長/短裝備內容造成位置錯亂。按鈕保留 `aria-pressed`，加上 `aria-controls`。title/scene/footer 都保持原有內容、位置固定。
- 新樣式 `src/styles/_v0811-workshop-compact.scss`（在 main.scss 最末載入，覆蓋 v0.8.4 92dvh 版型）：桌面>=640px 四欄一列，每格最少 88px；窄螢幕兩欄兩列，最少 72px；字體、狀態、卡片及詳情內距緊縮但保留換行；窗高上限 770px，底部按鈕維持可達。短高與橫置狀態另有 RWD，內容過長只捲動詳情。沒有刪除完整修理規則文案。
- 新測試 `tests/v0811-workshop-compact.test.ts`，修正舊 v0.8.10 固定版本斷言；詳細驗收文件 `docs/V0811_WORKSHOP_COMPACT_QA.md`。CI／實機手測以實際結果為準，勿宣稱提交即部署。
- **下一批** v0.8.12 診所預覽精簡；之後 v0.8.13 黑市陳列與卡片密度。**完成一個 PR 就停，等待使用者手動 Merge 並明確回覆才動下一批。**

---


## 2026-11-13｜v0.8.10 第一批：桌面 Web 拖曳穩定性（本分支待使用者 Merge）

- **已核對的起點**：`main` commit `3431fbb95f20586cac6abc1673ae55d75afe55f5`，PR #35（v0.8.9）已 Merge；GitHub Actions Pages 部署成功；建立分支前 open PR = 0。舊的 v0.8.9 段落提到「未 Merge」是歷史紀錄，不可視為最新狀態。
- **唯一分支**：`fix/v0.8.10-desktop-drag-scroll`；版本 `0.8.10`。本批只做桌面滑鼠垂直拖曳穩定性，**不提前修改尺寸／治療畫面／商品排版**。使用者要求每批自行 Merge 後再明確指示下一批。
- 重構 `src/components/useVerticalDragScroll.ts`，用 document capture 持續接收滑鼠位移與放開，覆蓋快拖、拖過按鈕／超出捲動區；7px 門檻、放開後 click 抑制、文字選取與原生 dragstart 保護、完整事件 cleanup；非滑鼠觸控與滾輪及鍵盤保留原生。
- `src/features/market/BlackMarketPage.tsx` 原本獨立的 pointer capture 拖曳改用相同 Hook；修理工坊、城鎮、旅店、卡片、其餘城鎮設施因既有 Hook 自動受益。診所維持之前的獨立 document drag Hook，避免 regression。沒有動商品交易與修理流程。
- 測試新增 `tests/v0810-desktop-drag-scroll.test.ts`，調整舊的黑市拖曳契約與版本斷言；詳細 QA 清單見 `docs/V0810_DESKTOP_DRAG_SCROLL.md`。CI、瀏覽器/觸控手測狀態必須以 GitHub 與使用者實際結果為準；**勿將已提交 PR 當成已合併、已部署或已實機驗收。**
- **後續待逐批進行**：v0.8.11 工坊四格與下方說明縮小且穩定不跑版；v0.8.12 診所雙色預覽卡縮小；v0.8.13 黑市陳列視區擴大＋商品與字距收斂。下一批須等使用者 Merge 本批並明確通知，且必須重核最新 main、PR、測試。

---


## 2026-11-13｜最新｜第四批 v0.8.9 移除網頁式 Navbar，整合版本與設定（未 Merge）

- 本批基準 `main` commit `f287e74ee13acc06f82812c9d498b05d0f1512ea`（前批 PR #34 已合併，v0.8.8）。新分支 `feat/v0.8.9-integrated-utilities-no-navbar`，**不提前做第五批**。
- **整個 `Frame.tsx` 頂部 `app-header` 已從 JSX 移除**（包含遊戲名稱、回地圖、版本、設定），以節省畫面空間。沒有新增固定浮動工具列。
- 建立 `src/components/GameUtilities.tsx` 共用 `BuildVersion`，仍顯示 `v__APP_VERSION__ · __BUILD_REVISION__`；`Link to="/settings"` 僅在 `state.mode==='home'` 且非設定頁存在。
- 地圖的 `city-overview__title` 右側嵌入小型版本與設定（原裝飾性 01 移除，章節編號仍在 CHAPTER 01）；尚未選職業的 `HomePage` 序章資訊列也能使用設定。
- v0.8.8 已有的 `return-main-dock` 左側嵌入版本/設定、右側維持返回主畫面；黑市、牌組、事前準備則直接融入各自原本的底部操作列，避免重複的 dock 或遮住清單。設定頁本身不出現重複的設定連結。
- 冒險中 **完全不增加返回主畫面**：`ChapterPage` 原有設定照舊，`GameSettingsDialog` 新增版本文字；`GameRoutes` 路由安全鎖、撤退確認／戰敗結果／任務結算保持原有。沒有引擎／存檔資料變更。
- 样式 `src/styles/_v089-integrated-utilities.scss`；全新檢查 `tests/v089-integrated-utilities.test.ts`，並更新前批 `tests/v088-return-main-navigation.test.ts` 的歷史 Navbar 假設；版本 package/lock = `v0.8.9`。詳細規格：`docs/V089_INTEGRATED_NAVIGATION.md`。
- 交付條件：先 CI 全綠、PR 可 Clean Merge；使用者自行 Merge 及 GitHub Pages/手機實測後，**明確通知再做下一批**。已 Merge ≠ 已在設備完成驗收。

---


## 2026-11-13｜最新｜第三批 v0.8.8 頁面「返回主畫面」導覽（尚待 Merge）

**基準：**`main` `7f942108ed542c0a323ba70ec14046729cace01e` = v0.8.7，PR #33 已合併，當時沒有其它 open PR。上一批的城鎮八設施版型已存在於 main，不得重做。

**本批唯一分支：**`feat/v0.8.8-return-main-navigation`。
- 共用 `src/components/ReturnMainLink.tsx` 以 `<NavLink to="/">返回主畫面</NavLink>` 導向現有第一章世界地圖。透過 `state.mode==='home'` 限制，**不會 dispatch `RETURN_HUB`**。舊的 `GameRoutes` 冒險路由鎖仍有效。
- `Frame.tsx` 針對一般非主地圖與非任務頁面在 main 之後渲染有自己高度的底部右側操作列，不覆蓋卡牌／設施；黑市、卡牌圖鑑、事前準備將元件直接放進現有 footer，不重複全域列。這些畫面仍保留原有買賣、卡牌升級與進關主要操作。
- 冒險和結算結果時**不顯示**直接跳主地圖捷徑，返回仍透過確認撤退／任務結果原機制。主地圖本身無多餘捷徑。此批不移除原 top header，不改版本/設定入口，留在下一批。
- 樣式 `src/styles/_v088-return-navigation.scss`，測試 `tests/v088-return-main-navigation.test.ts`，QA 文件 `docs/V088_RETURN_MAIN_NAVIGATION.md`。版本 `v0.8.8`，package/lock 同步。**不修改遊戲數值或存檔結構**。
- 下一批 **v0.8.9** 為移除頂端 Navbar、將 Git 版本標示與設定融入主要頁面，**需等使用者 Merge 本批、Pages 部署測試且明確通知才開始**。
- 目前此條屬「已提交分支、等待 PR CI/人工驗收」狀態，勿宣稱已上線。GitHub 當前狀態優先。

---


## 2026-11-13｜最新｜第二批 v0.8.7 城鎮畫面結構（待 Merge）

- 已確認最新 `main`：`6c3e207d10700c8aa0dedca3a25e2b3a71bb1a55`（v0.8.6，PR #32 已 Merge，使用者尚未對 v0.8.6 實機測試）。建置本分支時 open PR 數量 0。**不要因下方歷史紀錄誤以為前批尚未合併。**
- 本批分支：`fix/v0.8.7-town-eight-facilities-only`，是使用者明確允許執行的**第二批 v0.8.7**；**只做城鎮頁面常駐內容移除與原本設施功能的彈窗遷移**，不處理第三批導覽按鈕或第四批 Navbar。
- `TownPage.tsx` 主頁僅顯示舊街避難所介紹、生命/體力/飢餓/疲勞＋可展開的外傷等負面影響、八張設施卡。主頁下方 **不再渲染原本預設旅店的 `town-v15__detail` 與 `town-v15__footer`**；頁面最後停在第八張卡，不再有重複事件與存檔提示。
- 既有的旅店／地下診所／修理工坊維持各自專屬彈窗。資訊酒館／訓練場所／公告欄／洗衣店／食堂的 UI 與真實操作改由新 `src/features/town/TownFacilityDialog.tsx` 承載，所有服務仍由原 `TOWN_SERVICE`、`TOWN_ACCEPT_QUEST`、`TOWN_COMPLETE_QUEST` reducer 結算。顯示原不可使用原因、時間、售價及訓練選項，彈窗 scroll 可拖曳，保留 Esc / 返回按鈕。
- 新樣式：`src/styles/_v087-town-dialogs.scss`；測試：`tests/v087-town-eight-only.test.ts`；本批詳細驗收：`docs/V087_TOWN_EIGHT_FACILITIES.md`；版本號 `v0.8.7`（`package.json`、lock 同步）。**沒有修改存檔與經濟/任務/服務計算。**
- 用戶規定協作流程：完成**唯一一個 PR**後即停止，使用者自行 Merge 與測試，再明確通知才開始第三批 v0.8.8（各頁返回主畫面按鈕）；第四批 v0.8.9 移除頂端 Navbar、將設定與版本融入既有頁面。不自行提前做新 PR。
- 此條為最新開發交接，CI 與手動驗收狀態應以 GitHub 當下為準，勿直接宣稱新功能已部署。

---


## 2026-11-13｜最新｜v0.8.6 第一批（診所 UI + 拖曳）

- 最新已部署基準 `main`：`6c7cf70086bd15c170c7d0fd3bc760a9518c4328`（v0.8.5），**舊 PR #29、#30、#31 都已 Merge；open PR 0**。舊條目寫的「尚未部署」為歷史紀錄，勿當作最新狀態。
- 新工作分支 `fix/v0.8.6-clinic-layout-drag` 由上述 main SHA 建立。**本輪只實作第一批**：縮短診所「待處理」狀態列、將療程的前後變化改成出租床位式同色雙色長進度條、修正診療與藥房桌面滑鼠拖曳失效、修正底部短句出現獨立捲軸與舊休息訊息殘留。診所專用 `useClinicDragScroll` 監聽 document pointermove/up，拖曳時抑制 click；手機仍使用原生觸控。
- 變更檔案：`src/features/town/ClinicDialog.tsx`、`src/features/town/useClinicDragScroll.ts`、`src/styles/_v086-clinic-polish.scss`、`src/styles/main.scss`、`package.json`、`package-lock.json`、`tests/v086-clinic-polish.test.ts`、`docs/V086_CLINIC_LAYOUT_QA.md`、此交接檔。
- **無數值／狀態欄位／存檔格式調整**；療程預覽保持與 `clinicTreatmentOutcomes`／`clinicTreatmentPreview` 同源。時間進行仍可能影響飢餓或疲勞，進度條呈現的是療程直接改變。
- 後續批次依序：**v0.8.7** 城鎮八設施下方移除重複的詳細區塊並維持可操作、**v0.8.8** 主要頁面融合返回主畫面與規劃版本設定入口、**v0.8.9** 移除頂端舊 Navbar 並融入設定／版本及 RWD 檢查。
- 用戶指定合作流程：**只交付一個 PR 就停手**，等用戶自行 Merge、確認 GitHub Pages 和測試，再由用戶明確回覆繼續下一批。**禁止擅自同輪開多個相依 PR**。本批合併與實機驗收之前，不要誤報已部署／完全驗收。
- 本批專項文件：`docs/V086_CLINIC_LAYOUT_QA.md`。先確認 CI 自動測試，再交給使用者合併。

---


## 2026-11-12｜v0.8.5 微批次 3：診所療程效果預覽

本輪（圖 1～5 的修正）已切成三個獨立小 PR：**PR #29** `fix/v0.8.3-town-inn-scroll`（城鎮狀態展開後可拖曳到下方設施、出租床位 footer 固定）；**PR #30** `fix/v0.8.4-workshop-dialog-layout`（有裝備/空裝備同一尺寸，工坊詳情捲動）；**PR #31** `feat/v0.8.5-clinic-treatment-preview`（診所只顯示有異常的就診摘要及每張療程卡真實前後數值）。

### 診所最新設計規則
- 避免重複城鎮四條完整 HP/ST/飢餓/疲勞條。改在「診療」頁頂部僅列出缺損 HP 或大於 0 的外傷/感染/中毒/疾病，提醒玩家優先處理的問題。
- 每張原療程卡使用 `clinicTreatmentOutcomes`（由原 `clinicTreatmentPreview` 衍生）顯示生命／體力／外傷／感染／中毒／疾病／疲勞的直接改善「治療前 → 預計治療後」。沒有改善就顯示無改善；照舊由 `getTownServiceLock` 決定是否可使用。
- 時間推進還會額外改變飢餓/疲勞，介面明示目前顯示的是療程直接效果。**不得宣稱治療預覽包含世界時間所有間接效果**。交易/負面效果/收費/存檔未更改。
- 規格 `docs/V085_CLINIC_TREATMENT_PREVIEW.md`，測試 `tests/v085-clinic-treatment-preview.test.ts`，前兩批驗收見 `docs/V083_TOWN_INN_SCROLL.md` 和 `docs/V084_WORKSHOP_LAYOUT.md`。
- 三批均以**尚未合併、尚未部署**為預設，需讀 GitHub 最新狀態確認。PR 依賴 #29 → #30 → #31；上一批合併後把下一批 base 調成 main 並重新查 CI，再合併。**使用者將等三批部署後一次實機驗收**，CI 不是實機 UI 的替代。
- 往後沿用每批只有一個明確小目標、可測試、可單獨回滾、更新永久交接的做法。超過 30 分鐘要分更多批。

---


## 2026-11-12｜v0.8.4 微批次 2（最新狀態）

依賴 PR #29 / v0.8.3，分支 `fix/v0.8.4-workshop-dialog-layout`。修理工坊有裝備、沒裝備共用同一高度 `92dvh` 視窗，內部文字與修理動作可垂直捲動，原標題/工坊場景/footer 固定。修復有裝備時被壓到畫面之外和空裝備版型尺寸不一致，不更動戰鬥防禦/磨損/修理費/存檔。測試 `tests/v084-workshop-layout.test.ts`，規格 `docs/V084_WORKSHOP_LAYOUT.md`。此批不是已部署版本，先確認 CI；使用者將三批合併後統一實機驗收。下一批 v0.8.5 地下診所療程狀態預覽依此分支繼續，合併次序 #29 → v0.8.4 → v0.8.5。

---


## 2026-11-12｜v0.8.3 微批次 1（最新優先）

以 `main` v0.8.2 commit `bc6ef7be04f5174328ad4c3ea2ecedc2ca3a5f3e` 開發。第一個小 PR 分支 `fix/v0.8.3-town-inn-scroll`：解決城鎮身體負面狀態展開後無法向下拖曳其他設施、出租床位預覽將確認按鈕推出畫面。加入既有安全拖曳 hook、城鎮自身可滑、旅店標題／底部按鈕固定＋中段內容滑動。**不修改恢復公式、存檔或其它功能**。測試 `tests/v083-town-inn-scroll.test.ts`，文件 `docs/V083_TOWN_INN_SCROLL.md`。

使用者要求單輪超過 30 分鐘即拆分。後續第二小 PR `v0.8.4` 改修理工坊固定外框，第三小 PR `v0.8.5` 做診所療程前後狀態。以 main 最新狀態和 open PR 為準，勿重複修改或倒序合併。**本批尚待 CI/使用者實機驗收，不可宣稱已部署**。

---


## 2026-11-12 晚間｜訊息逾時後復原、PR 重疊排除（優先閱讀）

**本輪已先停止新增遊戲功能，只做 GitHub 驗證與 PR 依賴整理。** 之前長時間回覆被使用者端顯示「訊息傳送逾時」，該訊息與遊戲/GitHub Actions 失敗是兩回事。不能因聊天逾時推斷 GitHub 沒寫入。未來每次只改一個可驗收小功能，完成後就結束當輪，不要持續加寫多批讓對話逾時。

**真實狀態（以本次 GitHub REST 查證）：**
- `main`: `4ef2eccc77bec18d4ec2c0a476a798a9cb56716e`，v1.7.5，PR #25 已合併。
- Batch A PR #26：`feature/v0.8.0-rest-and-town-status` → `main`；最新 CI run `43219571019` 成功，尚未合併。
- Batch B PR #27：`feature/v0.8.1-market-grid` → **`feature/v0.8.0-rest-and-town-status`**；最新 CI run `43222382628` 成功，尚未合併。
- Batch C PR #28：`feature/v0.8.2-card-archive-grid` → **`feature/v0.8.1-market-grid`**；最新 CI run `43222394975` 成功，尚未合併。
- #27 與 #28 原先都以 `main` 為 base，導致 Files Changed 重複顯示 A、B 的檔案。已**只更新 PR base**（未重寫程式、未 merge）；現在 #26 14 個檔案、#27 9 個、#28 11 個，三個 PR 均顯示 clean。
- **注意：** 這三個是 stacked PR。合併 #26 到 main 後，先將 #27 base 改回 `main`，確認 diff/CI，再合併 #27；之後將 #28 base 改回 `main`，確認 diff/CI，再合併 #28。不要在調整 base 以前刪除仍被當作 PR base 的分支，更不要倒序合併。合併前先重新讀 GitHub 狀態，防止另一處已更新。
- 三批**程式與自動測試已完成但未在 Pages 部署且未做人工 QA**。所有手機/桌面互動、音樂、排版與存檔兼容性仍需遊戲瀏覽器驗收。
- 新的微批次規則：每輪「一項功能、針對性修改、獨立測試、交接檔、PR/CI 結果」，先讀主分支 SHA／open PR／最新 run，確認沒有待合併重複內容。失敗修正也是獨立一輪；不要一次處理多個新子系統。使用者可在最後選擇按 PR 順序驗收。

---


## 2026-11-12｜第六輪 Batch C 卡牌圖鑑 v0.8.2（本分支最新資訊）

已完成三個依賴批次的程式與對應文件，尚需核對所有 PR 最新 CI 及合併。基準 `main:4ef2ecc`，分支順序 **A `feature/v0.8.0-rest-and-town-status` PR #26 → B `feature/v0.8.1-market-grid` PR #27 → C `feature/v0.8.2-card-archive-grid`（本 PR）**。每個階段應先確認原 PR 已合併再合併下一個；最後 Pages 顯示 `v0.8.2` 與新短 SHA，等待使用者一次實際驗收。

本批卡牌圖鑑 4 欄×5 列視區、垂直拖曳/滾輪/觸控、右側沒有 scrollbar、超過 20 張才會露出下一排。**複本資料沒有自造不存在的等級**：`ownedCards[id]` 的主要等級主卡×1、未使用的基礎 LV1 複本×N 分開顯示，沒有高等版本時不可顯示假卡牌。五級依**升級等級**採灰／綠／藍／紫／金，獨立保留稀有度文字 `normal/rare/chaos`；原有升級 reducer 不變、舊存檔可沿用。詳見 `docs/V082_BATCH_C_CARD_ARCHIVE.md`、`tests/v082-card-archive-grid.test.ts`。

不要將「CI 通過」記為已完成人工遊戲 QA。休息動畫需要瀏覽器音量／自動播放與過場測試，黑市／圖鑑需要桌面滑鼠與手機觸控測試。

---


## 2026-11-12｜第六輪 Batch B 黑市 v0.8.1（本分支最新資訊）

依賴 Batch A PR #26，分支 `feature/v0.8.1-market-grid`、版本 `v0.8.1`。黑市商品改**整齊固定三欄／窄幅兩欄**，取消每張商品的隨機轉角/位移；限制區域高度露出下一列，可手機觸控/電腦滑鼠按住拖曳/滾輪/鍵盤瀏覽，隱藏 scrollbar。原有購買/出售、分類、交易引擎保持不變。測試 `tests/v081-market-grid.test.ts`，詳細 `docs/V081_BATCH_B_MARKET.md`。**尚未合併到 main，不代表 Pages 已部署。** 按順序合併 A→B→C 並一起做實際瀏覽器驗收。

---


## 2026-11-12｜第六輪 v0.8.x 開發起點（最新優先）

**基準：** `main` Commit `4ef2eccc77bec18d4ec2c0a476a798a9cb56716e`，已部署 `v1.7.5`；所有早期說 PR #25 尚未合併的歷史段落已過期。

**Batch A：休息和主城狀態（待 CI 和合併）**：`feature/v0.8.0-rest-and-town-status`。版本號改成未正式發布用的 **v0.8.0**，沿用舊存檔 schema/Key；三床位各自的原創溫馨短音樂及動畫；血量/體力回復雙色動態條以真實差值同步；城鎮四項生命/體力/飢餓/疲勞進度條與可收合四種負面狀態。**現行外傷未扣除最大 HP，中毒/感染未自動扣血，不要在 UI 謊稱已實作**。驗收見 `docs/V080_BATCH_A_REST_TOWN.md`，測試 `tests/v080-rest-town-and-version.test.ts`。

**Batch B（開發予定）**：黑市商品改整齊固定格線、可拖曳上下瀏覽、捲軸隱藏、下一列露出一部分。

**Batch C（開發予定）**：圖鑑 4 欄 × 約 5 列，垂直拖曳，取消分頁；同名卡按獨立等級呈現，Lv.1–5 分別灰/綠/藍/紫/金。這些是**升級等級**的視覺標示，原有 `normal/rare/chaos` 是另一個**稀有度**維度，禁止混淆。

所有批次 PR 需依 A→B→C 順序合併；每批更新手交接和測試。CI 通過不等於手機／桌面介面實測通過；使用者將等全部完成後一起驗收。

---


## 2026-11-12｜第五輪：v1.7.5 四部位防禦與修理工坊（最新優先）

**最新已部署起點：** PR #24 已成功合併到 `main`，基準 Commit `6626020d03a8777a44b73aff9cd82da2bf01b4aa`，版本 `v1.7.4`。任何較舊段落聲稱 PR #24 未合併皆已過時。

**第二批開發分支（尚未合併/人工驗收）：**
- `feature/v1.7.5-armor-durability-workshop`，版本 `v1.7.5`。深入規格和 QA：`docs/V175_ARMOR_REPAIR_WORKSHOP.md`；測試：`tests/v175-armor-repairs.test.ts`。
- 裝備新增四防護部位 `head`、`body`、`arms`、`legs`，保留武器/工具/配件；舊手套 `hands` 自動遷移 `arms`；新增可搜刮或黑市購買的護臂固定板/護膝防撞墊及專屬 SVG 圖案。
- 只有敵人真正命中並扣生命時，隨機選一件已穿戴防具磨損；部位權重身體40%、其他各20%，只對實際穿戴的防具重新正規化。每件防具 3、5、10 次命中後依序輕/中/重度損壞，降低其有效防禦，不摧毀裝備，跨任務保留。
- `getEquippedDefense` 只計算四防護部位；`mitigateCounterDamage` 保證傷害至少 1，最多減輕原始傷害的 35%（向下取整）。**不修改交涉／潛行成功機率或個別 NPC 失敗反思加成**。
- 直接點城鎮「修理工坊」開啟四部位視窗；依受擊與部位決定修理費，預覽與結算共用 `getTownServiceFee`。完全修復有 25% 機率「完美修理」：僅下一次任務受益的單件防具 +1 防禦。原先 45 舊幣＋材料 1 份的精工改良保留。
- `town.armorHits` 與 `town.perfectRepairs` 採可相容舊存檔的新增欄位；舊 `wear` 數據保留並換算磨損次數。既有遊戲存檔 KEY / `version:1` 皆不變。
- 新 PR 未合併前不得宣稱 GitHub Pages 已部署；PR CI 通過不等於手機/桌面實機確認。不能自動 Merge。此輪 PR 完成後可以讓使用者和上一批一起實機測試。

---


## 2026-11-12｜第四輪功能（v1.7.4 第一批，最新狀態優先）

**更新基準：** 本批從已合併 PR #22、#23 之後的 `main` Commit `58fc3f81214145bf36717b875d7291af8aa2c7a0` 建立。現在 `main` 已有敵人個別失敗反思／獨立判定加成、和平搜刮限制、有限搜索舊幣及 v1.7.3 介面；歷史段落的「PR #22/#23 尚未合併」已過時。

**第一批 UI（待 PR CI 與人工驗收，不代表已部署）：**
- 分支 `feature/v1.7.4-ui-clinic-scene-injury`，版本 `v1.7.4`，詳見 `docs/V174_UI_CLINIC_SCENE_TRAUMA.md` 和 `tests/v174-ui-clinic-scene-injury.test.ts`。
- 地下診所內容：桌面拖曳上下滑動、觸控與滾輪、鍵盤焦點瀏覽，隱藏可見 scrollbar，拖曳不得誤觸藥品購買。
- 場景改 SCENE（左側固定高度、內容可拖曳）＋「查看背包」（右側顯眼按鈕），不再遮擋場景圖；SCENE 的劇情與 NPC 文字取消 line clamp 截斷。
- 敵方命中採大字紅色「遭受攻擊 −X」，僅放大真實結算值；嚴重受傷提示改緊湊醫療面板與 HP 前後變化、心電動畫，支援減少動態。
- 本批**不改 GameState、裝備或戰鬥傷害**；先完成人工 UI 驗收。

**第二批引擎／城鎮（尚未實作、不能說已完成）：**
- 新增頭部／身體／手臂／腿部四種可損壞防禦部位。只有實際命中且造成傷害時，隨機選中實際穿著的一個防具、逐件累積受擊：3 次輕微、5 次中度、10 次嚴重；重傷不刪裝備。
- 修理工坊依部位／損傷報價，完美修理有 25% 機率給單部位短期 +1 防禦（上限另控），避免防禦在 10 HP 系統中大量提高容錯。
- 新防具不增加關卡判定成功率、失敗反思或 NPC 適應數值；單獨開 PR、進行舊存檔遷移、裝備與防禦公式回歸測試。不可擅自與 UI 第一批混合發布。

**驗收及發布流程：** 查即時 GitHub PR、TypeScript/Vitest、Pages 部署 SHA；CI 成功不能代替電腦滑鼠及手機直式版面人工驗收。不要自動合併 main。

---


## 2026-11-12｜第三輪九項回饋（優先閱讀）

**已部署的起點：** main `a861f5ad03e89c8fa6f141b4b4a1f56081620edb`，v1.7.2；PR #21 已合併且部署成功。下方 PR #22 / #23 均為**尚未合併、未部署**，不能以 CI 成功當成實機驗收。

- **PR #22** `fix/v1.7.3-encounter-loot-insight`：https://github.com/shinkureru/ember-chronicles/pull/22  
  ①非暴力通關不能再搜 NPC 口袋或取走穿戴裝備，仍可搜現場；②有效有限次的搜索 18% 機率得 2～5 舊幣，入錢包不占負重；③失敗反思次數、下一次首次關鍵判定 +6/+2 依每名敵人獨立儲存、獨立消耗；舊存檔遷移。詳見 `docs/V173_ENCOUNTER_ECONOMY_INSIGHT.md` 與 `tests/v173-enemy-loot-currency-and-insight.test.ts`。
- **PR #23** `feature/v1.7.4-ui-interactions`：https://github.com/shinkureru/ember-chronicles/pull/23  
  ①旅店文字最小高度；②關卡場景左側明確標示「查看背包」；③附加技能卡三欄兩列預覽、超過六張可上下滑動、職業專屬資源圖案與簡潔扣點圖示；④黑市預設購買、鼠標拖曳垂直商品清單、隱藏 scrollbar；⑤閃避成功改場景中央大字；⑥停用遊戲文字選取/複製但保留表單編輯。詳見 `docs/V173_UI_INTERACTIONS.md` 與 `tests/v173-portrait-interactions.test.ts`。

**合併順序：先 #22 再 #23。** #23 分支建立在 #22 的程式上，目前暫時以 main 為 base 觸發整合測試，故在 #22 合併前 Files changed 會包含第一批。兩 PR 目前 package 版本同為 **v1.7.3**，避免分支同時改版號引發衝突；合併與 Pages 發布後以頁首 **Git 短碼**區分。不得自行 Merge。若 main 更新，先重新檢查 PR 合併狀態與 CI。

**回歸測試和重要規則：** 不允許和平通關搜敵人物品的漏洞；舊幣搜索必須消耗來源搜索額度；每名 NPC 的失敗反思和一次加成不得轉移到其他敵人。新 UI 保留桌面滑鼠拖曳和手機手指原生滾動；無法用 CSS 阻止從開發者工具複製原始文字。**完成開發、CI 通過與實機驗收分別記錄。**

---


## 2026-11-12 最新追蹤：v1.7.2 旅店與戰敗介面修正（優先於下方歷史段落）

**基準確認：** 兩批 PR #19 (v1.7.0) 與 PR #20 (v1.7.1) **已合併**。GitHub Pages 已成功部署 main 的 `46ab986b15f4b16024cb0cc72e8a03d38e63d1e2`，使用者截圖的版本標示是 `v1.7.1 · 46ab986`。故此輪「旅店大卡點了沒反應／戰敗畫面會自動關閉」為真實的互動問題，不是漏合併或瀏覽器仍在看舊版本。

**正在修復（待驗收，勿當作已上線）：**
- **PR #21**：https://github.com/shinkureru/ember-chronicles/pull/21
- 分支：`fix/v1.7.2-inn-and-defeat-persistence`，檢查 `docs/V172_INN_DEFEAT_FIX.md` 與 `tests/v172-inn-and-defeat-regressions.test.ts`。
- 根本原因一：`TownPage` 大型旅店設施卡片只有切換已經預設選取的 `facility='inn'`，沒有呼叫 `setRestDialog`。PR #19 的 Portal 修正只作用於**下方的床位服務按鈕**。修復後點大卡立即開啟，視窗有三種床位選單，預覽與真實扣款／回血使用同一 selected id。
- 根本原因二：`MissionTransition` 戰敗結果本身略過自動 timer，但 `GameFeedback` 同時生成一張 3.3 秒後消失的短暫「戰敗」通知。修復後 `TRANSITION_DURATION.defeat=null` 並且不再重複彈出結果短通知；`RETURN_HUB` 僅玩家按右下角按鈕時才發出。
- 新版維持原存檔 KEY 及資料結構，未改戰鬥數值、其他城鎮服務或人物劇情；發行版號沿用 `v1.7.2`，是否全面改用 `v0.x.x` 留後續獨立處理。
- 驗收：**先確認本 PR 的 TypeScript build/Vitest 成功、再由使用者合併、Pages success、遊戲頁首新 Commit 短碼**；手機/桌面實機檢查旅店大卡、三房型、每日兩次限制、戰敗畫面停留與點擊後返回。

> 下方的「2026-11-11 最新交接」等標題是歷史快照，其中「PR #19/#20 尚未合併」的敘述已過期。以此最新段落及即時 GitHub 為準。

---


## 2026-11-11 最新交接（優先閱讀）

**實際 main 起點：** v1.6b 的 PR #17、#18 已合併；建立此輪分支時 main 為 `3d8e6333dc2f4e2af85adf1b8788fff4ef67b6de`。以下兩批新功能 **尚待 PR 合併和手機人工驗收**，不能說已在正式 Pages 上線。

1. **PR #19** `feature/v1.7-build-combat-inn-qa`，依據 `docs/V17_QUALITY_AND_COMBAT.md`：頁首顯示版號及 GitHub 部署 Commit 短碼；出租床位預覽視窗 Portal 修復（滿 HP/體力仍可打開）；戰敗結果由玩家手動離開；敵方反擊等待 0.5 秒；敵方開始戰鬥前的 20 種 10 秒間隔嘲諷。https://github.com/shinkureru/ember-chronicles/pull/19
2. **PR #20** `feature/v1.7-clinic-field-bag`，依據 `docs/V171_CLINIC_FIELD_BAG.md`：地下診所自製場景、療程預覽、每日任務與好感、四種專賣藥品；任務中打開背包、使用補給、換裝和物品可用性限制。https://github.com/shinkureru/ember-chronicles/pull/20

**合併依賴：** PR #20 是建立在 PR #19 的分支上。**PR #20 目前以 main 為 Base 以啟動 CI，故在 #19 合併之前會暫時顯示兩批變更；必須先合併 #19 再合併 #20**，並在主分支更新後重新確認 GitHub Actions 與合併狀態；避免單獨提前將 #20 合到 main。

**授權與美術：** BGM 仍由使用者自行選擇，傳入實際音檔及原作者授權網址才能納入，不要把下載免費視為 CC0。人物原創故事留待使用者提交，不擅自編寫。

**實作與驗收區別：** 新 PR 建置與自動測試通過 ≠ GitHub Pages 正式部署或手機操作驗收通過。合併後需按文件的 QA 清單確認。

---


> 這是**目前狀態的入口文件**，供新的 ChatGPT 對話、開發者及協作工具快速接手。請以 GitHub 最新 `main`、最新 PR、測試紀錄和實際程式碼重新核對；這份文件不取代程式碼。  
> 最後人工同步：2026-11-11（Asia/Taipei）。此時 `main` 基線 Commit：`d1ddb46479605ae4746ed8d73f3aa8ea646e8e5d`（v1.5.0 / PR #15）。此 SHA 是**快照基線**，不是永遠不變的最新版。

## 1. 專案概覽與技術架構

- 名稱：《餘燼紀事》（Ember Chronicles）；Repo：`shinkureru/ember-chronicles`；Web 優先，GitHub Pages，桌面與手機均採置中直式界面。
- 主要技術：React 19、Vite 6、TypeScript、React Router、Bootstrap、SCSS、Vitest；專案目前 `package.json` 版本 `1.5.0`。
- 視覺方向：黑暗、壓抑、恐怖、灰黑／暗紅、第一人稱內心敘事，拒絕可愛明亮的整體風格。
- 維持遊戲引擎與 React UI 分離；規則預覽與實際結算須一致；不要在 UI 重新發明另一套數值公式。

## 2. 接手時必讀

1. 先確認 `main` 最新 HEAD、分支、未合併 PR、最新 GitHub Actions、近期 Commit；如有開發分支，區分已合併與尚未合併的工作。
2. 本檔 `docs/PROJECT_HANDOFF.md` → `docs/AI_CONTEXT.md` → `docs/V15_TOWN_IMPLEMENTATION.md`（或更高版本文件）。
3. 遊戲設計：`docs/GAME_DESIGN.md`、`docs/PROTOTYPE_SCOPE.md`、`docs/GAME_DATA_SCHEMA.md`、`docs/STORY_BIBLE.md`。
4. 依修改範圍閱讀 `src/game/types/index.ts`、`src/game/state/{initial,storage}.ts`、`src/game/engine/{resolve,rules,encounterBalance,townActions}.ts`、`src/game/data/`、`src/features/`、`src/audio/`、`src/styles/`。
5. 查看 `tests/`、`.github/workflows/{deploy,validate-pr}.yml`、`docs/AUDIO_LICENSES.md`、`docs/V15_MUSIC_LICENSES.md`。

⚠️ 已確認 **`README.md`、`docs/FEATURE_STATUS.md` 的開頭尚停留在 v0.4**，不應據此認定只有第一關可玩；`docs/AI_CONTEXT.md` 也保有舊標題及歷代「最新」標記。後續請同步修正文檔，勿單靠最上方標題推斷現況。

## 3. 截至 v1.5.0 已合併的主要系統

- 第 01、02 關可玩，下一關節點依進度解鎖；第三職業「滲透者」已加入。
- 行動選擇、攻擊牌／附加技能、敵人 HP／反擊、第一人稱場景、NPC 個別記憶、戰敗情報、任務準備、倉庫／裝備、黑市分時段商人。
- 世界時間、五時段場景呈現；城鎮八設施、16 種服務及 5 個委託；18 項永久人物屬性訓練。
- 戰鬥交涉的重試與機率上限；CC0 OGG 場景配樂與 Kenney CC0 操作音效。
- 本機 `localStorage` 存檔，使用既有 `GameState.version=1` 格式，對新增 `town`／`conditions` 等欄位採相容遷移。

依據：`docs/V14_IMPLEMENTATION.md`、`docs/V15_TOWN_IMPLEMENTATION.md`、`src/`、合併 PR #14／#15。

## 4. 目前驗證範圍

- 2026-11-11 查到 v1.5 `main` 的 GitHub Pages Deploy workflow 成功（run 43004151278）；PR #15 最新驗證成功（run 42978399693）。
- **CI 成功 ≠ 已通過所有真機遊玩驗收**。狹窄手機畫面、音效感受、戰鬥數值、動畫可讀性及持續遊玩的體驗，需另外人工確認。
- 不可聲稱高品質 AI 美術圖已實際替換。美術管線目前是 `docs/AI_ART_PIPELINE.md` 的規劃。
- 不清除舊玩家 `localStorage`；變動初始狀態時區分**新存檔**和**既有存檔**。

## 5. 使用者 2026-11-11 最新回饋（依需求拆小批處理）

**已確認要改進、但本文件本身不代表已修復：**

1. 戰鬥受傷數字、敵人扣血數字的顯示時間過短；需提高停留時間、可讀性，避免被其他動畫遮住。
2. 新角色起始血量過高；設計方向為 10 HP 左右、兩次重擊可能致命。須與敵傷、防具減傷、城鎮回復、永久生命訓練、舊存檔及測試一起平衡；不能只改 HUD 數字。
3. 物品視覺錯置（例：`bandage` 繃帶現在顯示聽診器 🩺）。應系統化稽核每個 `ITEMS[id]` 圖示，避免圖像與實際物品不符；emoji 找不到準確形狀時應以專屬 SVG/圖檔替代。
4. 各場景配樂重複、氛圍不理想。由使用者親自挑選曲目；確認**逐首的原始作者、授權、來源和音檔**後更新 `src/audio/licensedMusic.ts` 與授權清單。
5. 戰敗懲罰要能產生慎重選擇的壓力，但避免太痛苦；**目前僅進行設計討論，不可在未確認前直接實作**。

使用者傾向每次僅處理小範圍、深入驗證。新一輪先確認上一輪已合併/待合併事項，不要一次改造整套遊戲。

## 6. 版本完成度分類

新對話與交接報告請固定區分：
- **企劃已定案**／**尚未定案**。
- **程式已完成但未合併**／**已合併至 main**。
- **TypeScript/自動測試通過**／**瀏覽器或手機實機驗收通過**。
- **目前阻塞或已知缺陷**。

沒有可靠證據時標示「尚未確認」，不以過時文檔、PR 描述或單一截圖取代驗證。

## 7. 開發工作流程及更新規範

- 每次開始：核對最新 `main`、未合併 PR，對修改模組作依賴追蹤，先避免與其他分支衝突。
- 每批修改儘量單一議題、建立 feature branch、補相應測試，再開 PR 供驗收；不要未經指示直接合併。
- 涉及角色、戰鬥、資料模型、時間或裝備，應一起檢查 `src/game/state/storage.ts` 的舊存檔相容性。
- 每次版本合併：更新此檔的日期/版本/Commit SHA、已完成/未完成/待測清單、相關 PR；同步維護對應 `docs/Vxx_*.md`，勿把規劃誤記成已實作。
- 公開商用素材：音效／音樂／美術逐項記錄來源、作者、許可證、使用與轉檔情況，不能把「免費下載」當成 CC0。

## 8. 新對話快速接手提示

「請先透過 GitHub 讀取 `shinkureru/ember-chronicles` 的最新 main、所有未合併 PR、`docs/PROJECT_HANDOFF.md`、`docs/AI_CONTEXT.md`、最新版本實作文件、實際程式碼及 CI。比對這份交接檔是否過期，列出已合併、尚未合併、待人工驗收和待定案的事項，**先報告，勿直接動手改程式**。」


---

## 9. 2026-11-11 第二輪需求與分批更新（此段保留為即時交接，勿誤認 PR 已合併）

**實際 main 狀態**：前一批 PR #16（v1.5.1 戰鬥數字 10 HP、物品 SVG）已合併，merge SHA `16415a4a83938e44ee16f4ea8239fa530d1148a7`。以下兩個 PR 獨立以此為起點開發，**目前仍應視為待驗收分支**：

- **PR #17：`feature/v1.6a-whisper-npc-memory`**，https://github.com/shinkureru/ember-chronicles/pull/17  
  主角第一人稱 OS 同時只一則、排除剛才相同句、間距拉長；NPC 前十次被玩家用實際攻擊牌擊倒的獨立記憶、用過的武器手段、敵意與攻擊適應變化。和平繞過與重訪不改寫 NPC 的戰鬥心理 OS。人物故事保留現況等待使用者原創主線。驗收：`docs/V16A_NPC_MEMORY_OS.md`。GitHub Actions 首輪 CI 成功（run 43028372922）。
- **PR #18：`feature/v1.6b-level-rest-balance`**，https://github.com/shinkureru/ember-chronicles/pull/18  
  玩家起始生命/體力均 10/10；18 項永久可升級屬性初始 0；已存檔的舊值按比例與已成長增量換算。新增等級 XP、每遊戲日相同有效行動只給一次經驗、每日總 XP 上限、升級可分配點數；出租床位三種服務共用每天兩次限制，休息前進度條預覽生命與體力與最佳休息建議，使用百分比以適應不同生命/體力上限。戰敗採偏輕度 B：留下 1 HP + 外傷 + 2 小時、不沒收裝備、金錢、任務進度，保留線索；回城不免費補血。驗收：`docs/V16B_GROWTH_INN.md`、`tests/v16b-rest-xp-growth.test.ts`。**CI 與手機/舊存檔驗收狀態必須重新查詢，請勿猜測已通過**。

### 跨對話特別注意

1. **PR #17、#18 是兩條不同開發線**，各自基於已合併的 PR #16 main；在兩條 PR 未合併前，不可單靠 main 認定新的功能可用。兩邊 UI/型別可能需要在兩次合併時解決小衝突。
2. 早期 v1.5 的 `README.md`、`FEATURE_STATUS.md` 仍有過時內容；優先看這份交接、最新 PR、實際程式碼及 CI。
3. 配樂目前還沒替換：使用者將自行從 OpenGameArt、itch.io 等選擇並附上音檔和原始作品網址；**必須逐首驗證授權**。優先 CC0 1.0，CC BY 要署名，CC BY-NC 不採用，Free Download/Royalty-Free 不可直接視為無授權限制。存放授權來源於 `docs/V15_MUSIC_LICENSES.md` 等相關文件。
4. 下一步仍需逐項手機實機檢查 OS 節奏、NPC 戰敗記憶、10 體力行動成本、XP 防刷與升級、床位預覽/每日兩次上限，及長期數值曲線。
5. 以上需求可能仍須回合制手感調整；**不要擅自大範圍重設職業、NPC、劇情、戰鬥或音訊**。逐批建立 PR，先綁定驗收再討論下批。
