# 技術決策索引

此檔只存現行架構決策和理由；詳細每批歷史在 [PROJECT_HANDOFF](PROJECT_HANDOFF.md)。

- ADR-001：保留 React + Vite + TypeScript + Vitest；不先引入 Phaser、ECS、DI、Redux/Zustand，避免重複狀態或維護成本。
- ADR-002：gameReducer 單一規則來源；UI 不重新實作傷害或交易。以 TypeScript AST 測試保護核心依賴邊界，先有測試再逐域拆分 resolve.ts。
- ADR-003：生命週期共用 hooks、精確 memo；效能以實測為準，真實台北時鐘及原存檔相容性不變。
- ADR-004：單批單 PR，build + Vitest + production Chromium 是每批及發布門檻；真機驗收與 CI 分開。
- ADR-005：工程文件採索引而非複製現況；AGENTS.md 是入口，package.json/main/CI 是實際版本，永久交接保留歷史。
- ADR-006：不變更 runtime 的工程規範批次可維持遊戲版本，以免無意義修改歷史版本斷言；下次玩家功能/效能修改時按正常版本更新。
- ADR-007：鎖檔一致時採 npm ci，不讓 CI 無意更新依賴；需要新增套件時明確說明。
