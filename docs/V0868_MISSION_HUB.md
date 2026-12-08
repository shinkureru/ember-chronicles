# v0.8.68｜避難所暫停、任務主畫面
依使用者最新指示 #97，黑市商人版面/功能/光效維持原樣，取消原 v0.8.70 重排計畫。戰鬥優先、暫緩 NPC/第三關，下一批城鎮短過場。
本批只停用玩家可見避難所：新 HomePage 為選職業/任務入口與既有功能連結，原 shelter component、所有資產、core actions、存檔 schema/資料不刪。App 的 shelter phase 先進 SuspendedShelterGate，透過原 ONBOARDING_SELECT_SHELTER 補相容預設 warehouse（已有合法選擇則保留）；原 story/tutorial 完整保留，不改固定劇情戰敗規則。歷史缺 onboarding 仍由原 restoreOnboarding 進 shelter phase 後自動完成；冒險/result 存檔交回原路由鎖。原已 complete 的 shelter 選擇與家具不變。地圖、城鎮、NotFound 返回文字改主畫面；城鎮設施功能保留。沒有從正式 UI 直接暴露家具建設示範；原重設存檔功能保留。
新增 3 Vitest、production fresh story/tutorial/職業、legacy home/mission save、6 viewports 可達最後功能列與不溢出檢查、1 hub idle sample；既有18效能/19 journey/兩關combat/6 combat RWD/React/DEV 保留，不放寬門檻。合成 UI 測試、非真機或人工視覺驗收；家具仍存在舊資料與原始程式，非永久移除。黑市商人 TSX/CSS 原段落不動。
基準 #98 main de1743f Pages 48049371770 attempt2 success：655 tests，第一次黑市合成首點566.7ms/575ms Long Task，第二次66.6ms/65ms LT；戰鬥16.8/83.3ms 0 LT；JS gzip234934 CSS134955 圖片7167584。不可宣稱黑市冷點已根治。
