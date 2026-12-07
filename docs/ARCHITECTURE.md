# 技術架構與依賴邊界

以現有路徑為準，並非新引擎或搬遷提案。

| 層 | 現有位置 | 責任 |
|---|---|---|
| UI | src/features、src/components | React 畫面、局部狀態、事件與展示 |
| 橋接 | src/app/GameContext.tsx、src/hooks | useReducer、dispatch、外部資源生命週期 |
| 規則 | src/game/engine | gameReducer、預覽、戰鬥、交易、成長、時間 |
| 內容/型別 | src/game/data、src/game/types | typed IDs、資料表、章節與共用型別 |
| 初始化/持久化 | src/game/state/initial.ts、storage.ts | 新狀態、舊存檔讀取、遷移、保存 |
| 音訊/樣式 | src/audio、src/styles | 瀏覽器呈現與資源，非遊戲規則 |

UI → 橋接 → gameReducer → 規則/資料；規則與資料可共用 game 內型別及函式。既有 data/equipmentEffects.ts、marketSchedule.ts 依賴 engine；不假裝兩者已成嚴格 DAG。resolve.ts 依賴 initial.ts，initial.ts 也使用規則；暫不搬動，未來用行為測試逐域抽離。storage.ts 是明確 I/O 邊界，核心不能反向匯入。

## 可執行的規則
tests/v0859-architecture-boundary.test.ts 使用 TypeScript AST 解析 import/export（包含 type-only、import type expression、字串 dynamic import、require/import equals），使用 tsconfig 的模組解析，掃描 game/engine、data、types 及 state/initial.ts；限制依賴到 game 內且非 storage。拒絕未解析、非字串動態載入及向外層依賴，含 React、app、features、hooks、audio。另阻擋直接使用常見瀏覽器/計時器全域名稱。這是靜態護欄，不是完整純函式、循環依賴或安全分析；間接呼叫與 runtime 行為仍靠測試與 review。

遊戲結果只在 gameReducer 結算，UI 預覽與執行共享 calculateActionPreview 等函式。現有 GameContext 是單一 state owner；時間同步仍依真實台北時間，後續先 profile 再考慮細粒度訂閱。時間和 RNG 可重現性逐步提升，不擅改玩法。

## 資料與持久化
參見 [GAME_DATA_SCHEMA](GAME_DATA_SCHEMA.md)、[GAME_DESIGN](GAME_DESIGN.md)、[永久交接](PROJECT_HANDOFF.md)。目前 storage 保持既有 key 與 version=1、歷史 migration markers；不要照早期 schema 文件盲目升 version。新資料需穩定 ID、引用存在性、數值範圍、場景連結、舊存檔測試。全量內容 schema 驗證屬後續批次。


## v0.8.61 訂閱邊界
GameContext 保留唯一 useReducer；GameSlicesProvider 同一 render 投影五個 Context，primitive deps 避免 structuredClone 造成不必要 identity 變化。導航、場景、世界、HUD vitals、actions 各自訂閱；useGame 保留完整狀態。沒有外部 store 或 effect mirror，不為使用 useSyncExternalStore 而改變狀態所有權。


## v0.8.62｜核心 action 分域
`resolve.ts` 保留 gameReducer 統一入口，`actions.ts` 定義 GameAction（舊路徑 re-export）。`marketReducer.ts` 處理交易，`townReducer.ts` 處理城鎮/診所/委託/休息，`inventoryReducer.ts` 處理裝備/倉庫/消耗品，`growthReducer.ts` 處理能力點/卡牌升級。內部 domain handlers 接受原 state 與 dispatcher 已建立的 draft；不持有另一份狀態、不自行 clone、不由 UI 呼叫、不引入 runtime 環形依賴。拒絕回傳原 state；有結果或原有提示回傳 draft。戰鬥與 RNG 暫留原入口，既有規則函式仍共用。


## v0.8.63｜資料完整性
唯讀 validateCatalog 與 saveDiagnostics 回傳具路徑的 diagnostics；僅由 CI 或後續 DEV 工具按需調用，不增加玩家 render/save path 開銷。原資料、schema、loader 與 reducer 行為不變。原始存檔異常的自動備份/修復另議，不將 diagnostics 當作全量 schema。


## v0.8.64｜DEV 工具隔離
開發工具以 import.meta.env.DEV lazy route 隔離，不在正式 bundle 中執行；sandbox 是 detached fixture（非第二份玩家 state），使用原 reducer 且無 GameContext dispatch/storage。唯讀診斷按需執行，效能監測由 DEV 面板生命週期擁有。參見 V0864_DEV_TOOLS.md。
