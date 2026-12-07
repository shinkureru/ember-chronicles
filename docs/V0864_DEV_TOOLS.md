# v0.8.64 開發者工具操作

在本機執行 npm ci、npm run dev，完成原開場並回到 home 後，使用 DEV · 測試工具或 #/dev。正式 build / Pages 沒有 DEV 路由及新工具 bundle；原原型設定頁明確保留的重設遊戲與家具示範不是本批移除範圍。

- 玩家資訊唯讀，按鈕按需檢查 catalog 與已載入的現行 state；不是原始存檔救援。
- 選職業、關卡 1/2、場景及 unsigned 32-bit seed，建立記憶體 fixture。固定台北 2026-12-07 12:00；準備一張該職業初始攻擊牌，第二關測試 fixture 解鎖，直接跳場景。與正常玩家遊玩路徑有意區別。
- 操作實際 gameReducer，反擊 phase 手動步進，支援可見 action（不附技能）及撤退；記錄 action、是否接受、seed before/after、事件，最多 100 步。重播比對完整 fixture，丟棄或離頁清除。不記錄正式玩家 dispatch、不存檔、不輸出跨裝置 replay 檔、不模擬正式 UI 動畫。
- FPS 監測手動開啟，當前可見頁 rAF 約每秒更新；Long Task API 不支援則明示。停用、隱藏、離頁取消 rAF/observer；僅當前面板，非跨頁 profiler。
- CI：全套 Vitest、原 8 smoke+8 trace+React fixture、dist JS marker absence、正式 #/dev NotFound、新 browser DEV fixture 檢查診斷/重播/存檔隔離/監測。fixture 用 esbuild DEV define 和獨立記憶體 storage，非真 Vite dev server 路由 E2E；手機真機另驗收。
