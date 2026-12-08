# v0.8.71 第二階段整合精修
#97；黑市商人維持原樣、避難所繼續隱藏，原兩關、數值、存檔、素材、510ms flight / 480ms counter phase 與所有核心規則不變。前版反擊 readout timeout 自 throw 開始，現改為 committed 才計時 2750ms；致命反擊原 2850ms hold 保留。結果完成後不再掛載投擲物，移除已隱藏的速度線 DOM；生命回升時清除舊傷害提示（避免計時器清理後殘留）；短螢幕反擊文字允許換行。沒有新增實體手機震動或變更音效資產。
新增 3 Vitest，正式 Chromium 4 組獨立對峙 fixture：320x568 扳手重擊、360x640 reduced-motion 扳手重擊、844x390 扳手擊倒敵人、1366x900 390px容器致命反擊及手動離開戰敗。由原 reducer 在 CI 生成可重現 seed 與 expected state，不在正式遊戲加入 fixture。實際 UI 選卡/確認重複點擊，驗證原數值與 RNG、重擊粒子/低動態、擊倒後無反擊、戰敗前結果停留、按鈕可達。每組保留原效能門檻與 rAF/Long Task；原 19 journey/既有兩戰鬥/6尺寸 combat、hub、town、8 trusted market traces、React/DEV 保留。不是完整通關、非全武器/所有尺寸動畫或手機真機，音效實際聽感未驗證。
基準 #101 main c9c4eaf Pages 48059167885 全綠：665 tests /103 files；戰鬥 max16.8/50.1ms、0 LT；城鎮進出16.8ms/0 LT；黑市合成冷點200ms/192ms LT；JS gzip226257 CSS136636 images7167584 bytes。仍追蹤冷點波動，未放寬門檻。

首輪 CI 48061162885：668/668 Vitest；城鎮進出33.4/16.8ms、原戰鬥33.4/66.6ms、0 LT；黑市合成200.1ms/195ms LT，未超標。新增 edge action 與共用 sampler 重複宣告 observer，尚未執行 edge；改為 edgeObserver 並新增真 action 組合語法回歸測試，無正式程式變更、門檻不變。

第二輪 CI 48062117738：668/669，新增語法斷言字串轉義錯誤（literal backslash+n），Chromium skipped。修正為明確 newline join，提交前用該組合及原 sampler builder 編譯實際 action，均成功；待 CI 完整執行。
