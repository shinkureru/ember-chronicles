# 餘燼紀事｜開發守則（適用整個 repository）

## 開工必讀
1. 以 GitHub 最新 main、package.json、open PR、CI/Pages 為實際狀態；查 [永久交接](docs/PROJECT_HANDOFF.md) 最新段落，不把歷史當現況。
2. 讀 [AI_CONTEXT](docs/AI_CONTEXT.md)、[架構](docs/ARCHITECTURE.md)、[React 生命週期](docs/REACT_LIFECYCLE_GUIDELINES.md)、[驗收索引](docs/TEST_PLAN.md)，以及相關設計與實際程式。
3. 已有未合併 PR 時先處理它；每批一個 branch、一個 PR、小範圍、可回滾。使用者自行 merge；不要自行開下一批。
4. 區分計畫、程式已提交、CI 通過、main 合併、Pages 部署與真機驗收。

## 不變量
- 保持 iPhone 13 Pro 390×844 邏輯尺寸、桌面 390px 直式容器、原場景/HUD 素材及已定案視覺；不擅自修改第 1/2 關、劇情、交易、傷害、裝備、數值或開發起始 9999 舊幣。
- gameReducer 是唯一遊戲結算入口；UI 只送 action、用共用 preview、顯示結果。核心不依賴 React、UI、app、hooks、audio、DOM/存檔/計時器。持久化由 storage.ts 與 app bridge 負責。
- 不新增第二個 GameState，先 profile 才使用 memo、selector 或新依賴；Hook 頂層呼叫，effect cleanup 管理外部資源，裝飾優先 transform/opacity。
- 既有存檔 key、version=1、migration markers 與舊進度相容；若需求明確涉及資料遷移，補 fixture 與回歸，不任意清檔。
- 資料以穩定 ID、型別與規則為準，不為目錄整齊而全量搬檔、不任意加入 ECS/DI/引擎或狀態套件。

## 每批驗收
`npm ci` → `npm run build` → `npm test` → `npm run perf:smoke`。PR 與正式 main 建置都要測 Chromium；保存 perf-report.json，查 p95、max frame、long task、gzip、例外與路由。不得放寬門檻、刪歷史測試或冒充真機。更新交接、相關 QA，列出本批未測與風險；最新 HEAD 全綠才請使用者 merge。
