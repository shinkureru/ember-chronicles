# v0.8.57｜模態對話框與黑市渲染實機驗收

## CI 與不變量
- [ ] 最新 HEAD `npm run build`、`npm test` 綠燈；package.json/lock version=0.8.57；無 game engine、存檔 schema、原始 WebP/PNG 修改
- [ ] 仍保留第一章前兩關、全城七設施、紫金不可交易樣品、世界時鐘與新存檔 9,999 舊幣

## 十一個關卡/城鎮彈窗
- [ ] 第 1～2 關：背包、撤退確認、遊戲設定、結束搜查、技能卡、技能提醒、劇情紀錄。逐一以 Tab/Shift+Tab 巡覽，只在目前模態窗內循環
- [ ] 城鎮：情報酒館（含公告欄分頁）、食堂／澡堂／訓練場、地下診所、旅店休息、修理工坊。每個視窗打開後焦點移入，Escape 關閉後回到先前的設施按鈕
- [ ] 快速連續開關對話框 10 次，沒有焦點跳到已關閉視窗、沒有上一個視窗的 Escape handler 重複觸發
- [ ] 瀏覽器縮放 200%、iPhone 13 Pro 390×844、Android Chrome 360px 下無不可操作按鈕；觸控與滾動不被錯誤截斷
- [ ] 任何按鈕繼續執行原任務邏輯；休息、治療、修理、吃飯、公告欄委託、物品裝備、撤退等實際數值仍一致
- [ ] 裝置上的螢幕閱讀器可讀取 `role=dialog/alertdialog aria-modal=true` 及原中文 aria-label；按 Escape 或關閉鍵後能繼續操作主頁

## 黑市渲染/場景載入
- [ ] 固定同一位商人、持續留在黑市，世界時鐘同步時商品清單不應閃爍、重置捲動或重新判斷已選商品
- [ ] 買賣導致庫存、背包、金額變動時，商品數量/禁止交易條件立即更新；輪班時原來的庫存規則和新商人清單必須正確
- [ ] 黑市圖片不存在、離線或 Decode 失敗時，維持錯誤畫面/15秒 timeout 和重新載入按鈕；換商人前的舊解碼 promise 不會覆蓋新場景
- [ ] 真交易彈窗與紫/金展示樣品保留原 v0856 與 v0855 動態與鍵盤差異
- [ ] Chrome DevTools React Profiler 比較前一批：同一商人 30 秒世界時鐘同步不應重新跑 offers 完整計算；若量測 FPS，附環境資訊，不要當成 CI 已證明的結果

## 生命週期
- [ ] React StrictMode、快速路由/彈窗關閉、切換背景分頁，都沒有 focus-stealing、重複 keydown、孤兒 rAF 或 React unmounted update
- [ ] 原 iPhone 13 Pro 390×844 CSS 尺寸/城鎮分區 transform+opacity 以及商品金紫柔光不變

**停止點**：本批只建立 PR，不自行合併；部署後手動完成鍵盤／觸控與 React Profiler 驗收。