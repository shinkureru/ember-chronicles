# v0.8.58｜運行速度、網站流暢度及實機驗收（每批必填）

## 合併前必檢（已寫入 GitHub Actions）
- [ ] TypeScript/Vite `npm run build`、全部 Vitest `npm test`、**真 Chromium `npm run perf:smoke` 三項全綠**
- [ ] GitHub Actions 成功產生並可下載 `performance-v0858` / `perf-report.json`，逐項有真實 frame 數據、longtasks、資產傳輸大小
- [ ] iPhone 13 Pro 尺寸（Chrome 模擬）390×844、DPR3；桌面 1366×900 時 game-frame 仍是 390px
- [ ] 至少一趟城鎮總覽→蒸霧商街→返回、黑市**首次點金色＋紫色切回金色**、第一章關卡有真實 DOM 呈現，不能以 fake timers 代替網站實測
- [ ] 沒有 Chrome JS runtime exception；p95 <=170ms、>66.7ms 慢格比例 <=50%，**首次最長 frame <=350ms、Long Task <=400ms**，**二次選金最長 frame <=100ms、Long Task <=120ms**。為 CI 軟體渲染的重大退步門檻，不是手機 60 FPS 保證
- [ ] 新版 gzip JS <= 1.5 MB、CSS <= 450 KB；報告同時保留樣本的 TaskDuration、LayoutCount、RecalcStyleCount

## 同設備實機效能（須人工執行，不可以用 CI 冒充）
- [ ] iPhone 13 Pro 真機 iOS Safari，390×844 CSS px；開避難所、城鎮總覽、外環/蒸霧/舊城、返回、黑市、關卡至少各 5 次
- [ ] Android Chrome 390px 直式 + Windows/macOS Chrome/Edge 桌機，觀察動畫有無空白、比例二跳、過長主執行緒、文字閃爍／觸控掉幀
- [ ] DevTools Performance／Safari Web Inspector 記錄：Chrome/Safari 版本、機型、是否開低電量、畫面尺寸、CPU throttling、每段 frame intervals 的 p50/p95、>50ms 比例、long task 及 Layout/Paint/Composite
- [ ] 門檻參考：60Hz 螢幕理想單幀 16.7ms。若 p95 高，提供至少 5 秒錄影或 Performance trace，紀錄實際數值，不把 CI『通過』說成真機達成 60 FPS

## 功能／記憶體回歸
- [ ] 第 1／2 關 SVG 靜態畫面在 UI state 改變時維持，不因 memo 漏掉場景轉換或敵人損血
- [ ] 黑市五位商人的輪播 12s、台詞 10s 仍正常；輪班時場景和名字確實更新
- [ ] 三街區 1+2+4 設施、開店/打烊資訊與所有原光點、低動態模式保留
- [ ] 反覆開關街區設施，Tab/Escape 僅由一個 useModalFocus 處理，沒有兩份 focus rAF 或重複轉跳
- [ ] 放著遊戲跨過台北分鐘與午夜，不會重複寫完整存檔；一旦玩家交易、治療、受傷或更換裝備，立即儲存。重新載入顯示當前台北時間，現有幣值仍如原值
- [ ] 原 14 張場景/避難所 WebP、HUD PNG SHA256 不變、存檔 schema 與第 1～2 關進度不變

**每批固定檢驗**：GitHub Actions performance artifact + 手動實機報告。無法驗證的設備必須標示『未執行』。
**停止點**：PR 綠燈後由使用者自行 Merge。

## 最後一輪 Chrome CI 實測基準（非 iPhone 實機）

- 前版首次金色 283.3ms 最長影格 / 276ms Long Task。商品格 `React.memo` 後首次 216.6ms / 210ms，仍需留意首次音效/特效初始化。
- 暖機後從紫色切回金色：16.8ms 最大影格、沒有 Long Task；城鎮進/出與關卡當輪 p95 約 16.7–16.8ms，沒有超過 50ms 的影格。
- 主要 JS gzip 233,202 bytes、CSS gzip 134,450 bytes；public WebP/PNG/SVG 等場景圖約 7.17 MB，並非全部首屏傳輸量。
- **剩餘風險**：首次金色選取仍有一次 200ms 以上的長格；CI synthetic `.click()` 不等同實機 touch/pointerdown，可能包含 WebAudio 冷啟動；請用 Safari Inspector 記錄實際首次點擊。


## 發布熱修復（v0.8.58）

- [ ] 不要再重跑舊 run `47839069643` 的 build-deploy：同一個 run 已累積兩份 `github-pages` artifact，會永遠得到 Duplicate artifact error。
- [ ] 本修復單一 PR：合併前 610 個 Vitest（若無其他變動）、真 Chromium 8 段場景測試均成功。部署 workflow 應是 `build`＋`deploy needs: build` 兩個 jobs。
- [ ] 使用者 Merge 新 PR 後，正式 push main 觸發 **新** Deploy run：build job 先跑 npm run build/test/perf:smoke，upload-pages-artifact 上傳一次；deploy job 用 gh api polling 查恰好一份後發布。
- [ ] 新 run `Deploy to Pages` 成功，GitHub Pages 新網站確實呈現 v0.8.58；任何失敗只重跑單獨 `deploy` job，不能重新上傳同名 artifact。
- [ ] 完成上述步驟後確認 `performance-main` JSON artifact 與 PR 的 `performance-v0858` 各有實測結果；iOS Safari 真機仍須人工測試。
