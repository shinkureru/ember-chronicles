# v0.8.60｜黑市真實輸入追蹤與音訊暖機

## 基準（未改 runtime，PR #90 HEAD ae21834，CI 47844571439）
- 原 8 段 smoke：合成首次金色 max 150ms / long task 159ms；暖選 16.8ms；其餘 max 16.8ms。619 tests 通過。
- 新 8 段 CDP 真實 mousePressed/mouseReleased（每次 cold 全新 document + catalog ready 後 300ms）：audio-on/muted 兩輪 cold/warm 全部 max 16.8ms / 0 long tasks，確認 aria-pressed 和 userActivation。
- Audio-on cold 建構同步 0.6–1.2ms；17 次音訊 fetch、17 decode 呼叫；warm 仍有 resume 呼叫一次。Muted 無這些呼叫。沒有證據認定 AudioContext 建構造成原 150ms long frame。
- renderer main trace 的累計區間可能跨 group 重疊，script 包含 React 及其他 JS，不是 React render 專屬數據；composite 是主執行緒提交相關事件，不是 GPU frame time。原始 trace 由 artifact 保存。

## 修正
- 已執行中的音訊 graph 不再對每次 pointerdown 重複 resume；仍保留 suspended/interrupted 重試和播放暫停重啟。
- 原 17 個錄音預載分散為 120ms 間隔、每批最多 3 個；實際 tap/select 等當下音效仍立即請求並有原合成 fallback。其他音效的錄音暖機可延後最多約 720ms，不改音檔、音量、曲目、交易或 visual。靜音/ dispose 取消剩餘預載。
- 追蹤增加 first 100ms fetch count；第 1 輪 catalog 就緒即點，第 2 輪等 300ms，不能把不同條件/runner 的差異當作因果。仍保留原合成 smoke 和原閾值。

## 驗收
- [ ] build、全部 Vitest、原 8 段 smoke、新 8 段 trace、artifact 全綠。
- [ ] 音訊開啟冷點即時選中、暖點不重複 resume、靜音不載入音效；檢查完整音效暖機與取消測試。
- [ ] 真 iPhone Safari：黑市第一次/再次點選紫金、切換商人、交易/開合視窗；確認音量、點擊聲、音樂、稀有底色、柔光與 FPS。Android/桌機實機同測。未執行不得宣稱真機流暢。
- [ ] 若原合成點仍有長格，保留數據而非放寬預算；後續追蹤立即路由的 paint/audio 時序。
