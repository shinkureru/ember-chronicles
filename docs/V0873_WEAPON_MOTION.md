# v0.8.73 武器專屬攻擊動態
第三階段 #97：五類 motion profile，11張既有攻擊牌全部依 requiredItemId 視覺分組。pen/metal_ruler/screwdriver thrust；wrench/notebook swing；camera/radio/water tumble；flashlight/folding_tool guard；hook hook。每類五個固定路徑節點，使用實際 origin/target 和垂直方向最大24 CSS px 的弧線，旋轉、縮放、預備位移不同；終點一致、510ms 與原 reducer commit 不變。CSS transform/opacity，移除原武器 SVG drop-shadow；無新圖、新 DOM、動畫引擎或 frame loop，低動態仍停用。重擊粒子仍按實際傷害，未重做命中粒子或各武器音效。黑市原樣、避難所隱藏，無規則/數值/存檔/資產變更。
新增3 Vitest（11卡映射、5種路徑/端點/弧線/零距離/未知ID、CSS及測試合約）；原四組 edge 測試保留，追加相機/手電筒/掛鉤，實際 DOM profile 與 CSS animationName/duration 0.51s、粒子/結果/數值及原效能門檻。強化測試 fixture reload：等待新 performance.timeOrigin、關卡 kicker 與保存 fixture 關鍵欄位；選擇時等 group 或目標可操作、失敗輸出實際選項。修正測試時序可疑點，不宣稱已找到上一版逾時的唯一根因。保留原兩關、19旅程、6尺寸各頁、8 market trace、React/DEV。11張全部純測試，實際戰鬥僅代表5類（非全部11張/所有尺寸）、真機與實際美感/聽感未驗收。
基準 #103 main dcb6800 Pages 48068023965 attempt2 success：672 tests，原4 edge全過，兩關反擊後等待0ms，普通戰鬥max16.8/100.1ms、edge16.8/16.8/16.8/50ms，皆0 LT。城鎮16.8ms/0 LT，黑市合成299.9ms/301ms LT仍在原門檻但波動未根治；JS gzip226305 CSS136702 圖片7167584 bytes。attempt1 在第二組低動態扳手選項逾時，原4 edge的PR CI已全過，未確定逾時根因。
下一批敵人受擊、閃避及反擊深化。

相機、手電筒不在原開發 starter warehouse；新增 profile fixture 僅在 CI 隔離存檔提供已取得的原物品（使用原 PREPARE_ATTACK_CARD 移入背包），不改正式初始物資、卡牌或商店。掛鉤沿用原滲透者物品。
