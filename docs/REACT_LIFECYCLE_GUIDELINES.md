# React 生命週期與效能規範｜餘燼紀事

此文件是後續所有 React 新功能的標準。不要把純函式或不昂貴的呈現元件強迫包成 Hook。

## 已接入的共用結構
- **useReducer**：GameContext 仍是遊戲數值唯一來源，不能在 UI 建立第二份貨幣/血量 state。
- **useSyncExternalStore**：usePageVisible 訂閱 visibilitychange；useVisualEffectsEnabled 同時處理 hidden、prefers-reduced-motion 和 update:slow。沒有輪詢。
- **useCallback / useMemo**：穩定 dispatch、focus handler 與衍生熱點清單，不應為每一個單純字串隨意加 memo。
- **useRef**：計時器、導航 token 與焦點觸發器不觸發重新 render。
- **useManagedTransitionTimer**：計時器卸載清除；進背景時完成待處理路由導航，避免下次返回才突然跳頁。
- **useManagedAnimationFrame**：卸載時取消所有尚未執行的焦點 RAF，不留下跨頁 callback。
- **useMeasuredStage**：useLayoutEffect 首繪前測量、ResizeObserver 處理 resize，在卸載 disconnect 並 removeEventListener；避難所用 contain、城鎮詳頁用 cover，來源保持 768×1376。
- **Image.decode**：town 圖片快取三張，不在 render 中建立圖片，也不複製場景到新檔案。

## 每批程式碼規則
1. Hook 在元件與自定義 Hook 最上層且無條件呼叫；禁止在 if、map、事件處理器或 useMemo 回呼中呼叫 Hook。
2. render 要純粹，不在 render 寫 localStorage、操作 DOM、建立計時器或觸發網路請求。
3. 外部資源包括 timer、rAF、DOM listener、ResizeObserver、訂閱與非同步工作，必須管理卸載時清理；Promise 解碼回來要確認 route token 仍有效。
4. 畫面裝飾優先 CSS transform/opacity；避免在每影格動畫化滿版 filter、clip-path、background 漸層、box-shadow。
5. 使用 reduced-motion/update:slow、高對比以及背景 tab 安全降級；裝飾不得破壞真實交易、導航或存檔。
6. 新畫面直接在正式路由整合，測試需同時覆蓋 React 行為、reducer 與原圖 SHA256；UI Lab 已下線，不再拿實驗室外觀當正式驗收。

## 尚待之後依需求分批檢查
- ChapterPage 戰鬥動畫計時器、其他 modal focus、Market Loading 的 image decode、長清單的 memo 與 observer 等，未在 v0.8.55 宣稱全量移植。
- 每個變更先有自動測試及手動驗收標準；存檔與 game reducer 不受純視覺性能遷移影響。

## v0.8.56：戰鬥及黑市的第二階段遷移（已實作）

- `useScheduledTimeouts` 以純 `createTimeoutRegistry` 管多個非商業規則動畫 timer；在 StrictMode effect cleanup／component unmount 時 `cancelAll`，不要把戰鬥傷害運算放進這個 Hook。使用 `executingRef` 擋同一 React render frame 內的重複攻擊。
- `MissionTransition` 有一次性 `finished` ref 防重複提交；defeat 永遠保留手動確認。背景 tab 不計算過場動畫時間（返回時重新計時），避免背景意外完成結果導航。
- `EnemyTaunt`、`ThoughtWhisper`、`MarketIdleSpeech` 和 `BlackMarketSceneArt` 都使用 v0855 的 usePageVisible/useVisualEffectsEnabled 訂閱，自己的 effect 只擁有 interval/timeout 與相對應 cleanup。ThoughtWhisper 僅保留兩個計時器欄位，不能持續累積 handle 陣列。
- `useModalFocus` 僅在真實市場交易 dialog 開啟時安裝鍵盤焦點限制及 Escape；關閉後恢復觸發商品焦點。此 Hook 不是遊戲規則，紫金 readonly preview 沒有 modal。
- 黑市 `useMarketSceneLoad` 原有 unmount active flag＋decode/error/retry 已符合生命週期要求，此批未強制改寫。未改的 Dialog/戰鬥其他視覺效果仍須後續逐一驗收。


## v0.8.57：標準化全部主要模態 Dialog + 市集 memoize（已實作）

- `useModalFocus` 對父層 inline `onClose` 使用 ref 承接最新 callback，`[open,requestFrame]` 作為訂閱生命週期，不因每次遊戲 state 更新重裝 keydown。閉合清理需先 cancelAnimationFrame 再恢復觸發按鈕焦點。
- 新 `resolveModalTabWrap(length,currentIndex,reverse)` 純函式判斷 Tab/Shift+Tab 循環。事件監聽只由 Hook 持有；別在頁面或 Portal 裡再次監聽 Escape，防止一個 Escape 關掉兩層彈窗。
- 7 個獨立模態窗 + ChapterPage 4 個 inline 模態窗在 React 元件最上層無條件呼叫 Hook，掛到真實 `role="dialog"/"alertdialog" aria-modal="true"` 的可聚焦 DOM，確保螢幕閱讀器／鍵盤可達。
- 市場 `offers` 的 useMemo 僅依賴能實際改變售價、庫存或可交易性的欄位，不依賴整個 `s`（因時間同步會產生新 state）。世界時間仍透過 vendor.id 判斷輪班，原 reducer/交易檢查不變。
- `useMarketSceneLoad.retry` 應使用 useCallback([key])，配合 memo 的 MarketLoadingScreen；不能對失敗場景自動跳過 15 秒 timeout 與明確重試畫面。真正 FPS 改善仍以實機 profiler 比對，不可僅靠來源碼推論。


## v0.8.58｜每批必測執行速度與網站流暢度

- React.memo 只包真正 render 成本高、props 穩定的靜態 SVG 或 WebP 光影場景；本批 `SceneArtwork`、`AlleySceneArtwork`、`MarketPortrait`、`BlackMarketSceneArt`、`MarketIdleSpeech` 與 `DistrictBackdrop`。所有局部 state 仍由元件自己管理，若 `scene/vendor` props 改變必須重繪。不要用 memo 取代真正資料依賴。
- 負載與量測：每個 PR 必須跑 `npm run build`、`npm test` 和 **`npm run perf:smoke`**，最後一項操作真 Chromium、原始 WebP/CSS 動畫、實際路由；由 GitHub Actions 將 `perf-report.json` 保存 30 天。查 median/p95 frame、超過 66.7ms 的慢格、JS longtasks、Style/Layout 工作及 gzip JS/CSS。CI runner 軟體 GPU 只作退步警報，不能宣稱 iPhone 實機 FPS。
- `WORLD_CLOCK_SYNC` 每秒查一次時鐘但同分鐘 reducer 自動保持 state reference；**純分鐘換日**不再對 localStorage 寫整份 JSON，重新載入的時鐘由 `loadGame` 重新投影。經濟/生命/存檔等任何真實變更仍保存。此用途只用明確的 `isClockOnlyUpdate`，不可因為『看起來相同』跳過玩家行動。
- 城鎮詳頁的 modal focus 已由各 dialog 的 useModalFocus 完整管理，不可在父 `TownDistrictPage` 再安裝第二組 document keydown trap。
- 每批完成標準：CI 真瀏覽器 performance report + 人工手機/桌機 QA 條目；若未做實機，明確標示未測，並將收集到的同設備 trace 用於下批調優。


### v0.8.58 黑市首點效能實測附註

- 不要僅以整個 `offers` useMemo 當作畫面優化。`MarketOfferButton=memo(...)` 必須同時配合 Offer 參照穩定及 `selectOffer=useCallback(...)`，才不會在每次點選時重建整份商品 SVG。
- CI 首次金色 216.6ms 最長格仍不能視為『完全順暢』；暖機後二次切回金色 16.8ms。新的 `npm run perf:smoke` 會分別量測冷選與暖選，暖選 max frame 超過 100ms 就阻擋 PR；未來需用真實 pointerdown 與 Safari GPU trace 校驗。


## v0.8.60｜真實輸入與音效暖機

- 每批 Chromium 原 smoke 保留；新增 market-input-trace.mjs 的 CDP trusted mouse input、獨立 cold document、audio-on/muted 比較、renderer main trace 與 raw artifact。不能把 .click() 與真實 pointer、不同等待條件的數據混為一談。
- 音效 service 對已 running 的 graph 避免重複 resume，非關鍵錄音暖機最多三個/120ms；當下 cue 即時 fetch 並維持合成 fallback。mute/dispose 清除未執行預載計時器。React UI 不接手這些音訊資源。


## v0.8.61｜Context 訂閱分區
- useGameNavigation/useGameScene/useGameWorld/useGameVitals/useGameActions 只讀同一 reducer 的 memo projection；頁面需要完整規則預覽仍用 useGame。不要在 consumer 建立鏡像 state。
- HUD clock/vitals 拆為 memo children；StatBar primitive props 不變時跳過 particle render。Frame/route/utility/return memo 邊界保留 router 與導航鎖。Feedback 略過純時鐘，但其他 gameplay 仍完整處理。
- CI fixture 量測 legacy 與窄訂閱 render 次數、真 HUD DOM；正式路由性能仍另跑原 smoke/trace。真機未測不可宣稱實機 FPS。


## v0.8.64 DEV 監測
僅顯示面板且使用者開啟時採 rAF＋PerformanceObserver，約每秒發布統計，背景/停用/卸載取消；不在正式玩家 bundle 常駐監控。
