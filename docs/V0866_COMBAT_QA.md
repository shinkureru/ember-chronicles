# v0.8.66 戰鬥操作連貫性 QA

前一批 #95 main fc19c35、Pages 47948560923 成功：645 tests、19 journey、16 samples、React/DEV fixture；JS gzip233977、CSS134450、圖片7167584 bytes。主要場景 max16.8ms，桌面 overview33.3ms；合成冷點250ms/242ms Long Task，真輸入 max33.4ms/0 Long Task。

實際發現：counter 期間 action/retreat button 原本沒有反映 reducer 拒絕條件；攻擊投射到命中前有 510ms，可進入背包改變結算前狀態。修正：counter 仍可查看下一步與附加技能，但禁止確認/撤退；攻擊飛行與既有 feedback hold 期間禁止開背包；武器缺失不允許確認；場景/嘗試/關卡更動清掉舊技能確認 prompt。保留原 510ms 與 damage feedback timing、核心結算、技能、物品、劇情、數值及素材。

新增 3 Vitest（兩關 preview/counter 四階段與回歸、busy/缺武器）及 production combat journey：兩關獨立對峙 fixture、固定 seed 0/1（第一關反擊閃避、第二關命中）、記者鋼筆＋輿論施壓，正式 UI 附加/確認、重複點擊、背包鎖、實際計時器反擊與最終存檔對照同一原 reducer、2 組新增 rAF/Long Task sample（原門檻）。非完整通關、非所有職業/技能、非真機觸控；新樣本使用合成 click，既有 8 trusted market trace 保留。尚未調整戰鬥平衡、NPC 記憶或第三關。實測結果記於 PR。
