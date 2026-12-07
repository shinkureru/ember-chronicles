# v0.8.55｜過場效能與階級柔光人工驗收

## CI 和歷史內容
- [ ] 最新 HEAD TypeScript/Vite build 與全部 Vitest 測試綠燈，版本 0.8.55、最後 SCSS import 正確
- [ ] v0846 14 張城鎮/避難所原圖、v0849 HUD PNG SHA256 沒變
- [ ] 1+2+4 設施、酒館公告欄、第 1～2 關、開發紫金展示品、新存檔 9999 舊幣及既有存檔不變

## 城鎮轉場（Chrome / Edge / iPhone 13 Pro Safari / Android Chrome）
- [ ] 從避難所→三區總覽→每個區域→返回總覽至少各五次，原圖無空白／二次跳比例／錯位熱點
- [ ] 詳頁展開 690ms、回總覽 430ms 收合及約 480ms 展開，都以 transform/opacity 保持文字與圖片穩定
- [ ] 首次點擊未快取的區域可看到「準備場景…」，載入異常最晚 1800ms 仍能正常導航；第二次快取應明顯順暢
- [ ] 快速雙點、tab 隱藏中途、返回/前進、旋轉手機與 reduced-motion 測試沒有舊路由 callback 或錯位
- [ ] Chrome Performance 面板或 Safari Web Inspector 錄製同段流程，查 layout、paint、long frame 及 compositor；目標參考 60Hz 單幀 16.7ms，設備不保證穩定 60 FPS
- [ ] CPU 4× slowdown 再比一次。CI 僅有 CSS keyframe / 邏輯回歸測試，無法代替 GPU 實測

## 商品底色和柔光
- [ ] 黑市選中紫／金測試品：每個格子周圍出現五處低飽和淡色光暈，不再有任何同心水波或掃描圈
- [ ] 金色保留八顆小星芒，紫色無金色星芒；切換選取後舊效果立即解除
- [ ] 未選灰綠藍紫金都有階級底色，無彩框；已選時階級底色、亮框都維持，卡牌/技能不再掃描水波
- [ ] 背景 tab/reduced-motion/update:slow 讓裝飾暫停，選取/真交易功能仍能操作

## React 生命週期
- [ ] 切頁/關閉彈窗/離開場景後沒有 pending timer、frame 或 ResizeObserver 副作用
- [ ] 背景隱藏一分鐘後再回來：世界時鐘同步真實台北時間但沒有背景每分鐘 interval；劇情和購買限制不變
- [ ] 390×844 iPhone 13 Pro、320px、430px、200% zoom 下，圖片與命中點共用座標

**界線**：本批執行源碼效能根因修正及 CI，實際各機型掉幀必須由部署後的效能追蹤驗證；本 PR 不自行 Merge。