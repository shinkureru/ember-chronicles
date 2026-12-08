# v0.8.67 戰鬥手感首批（Issue #97）
使用者改變優先順序，先戰鬥、再隱藏避難所、城鎮過場、黑市重排，全部響應式；暫緩 NPC/第三關。
研究參考：Vlambeer The Art of Screenshake https://www.jwaaaap.com/；GDC 2016 Juicing Your Cameras With Math https://www.gdcvault.com/play/1023557/Math-for-Game-Programmers-Juicing；https://web.dev/articles/animations-guide；https://developer.mozilla.org/zh-TW/docs/Web/API/Vibration_API。
本批只落實第一層：committed HP / counter hit phase 驅動場景 WAAPI 定向 impulse、40/70ms 視覺停頓段、180/220ms 衰減、2–6px 目標上限依場景寬度、短促敵人後仰；原 outgoing 510ms flight、counter 480ms 到命中、原傷害數字時長與 reducer 全保留。取消原提早播放 impact cue、counter 獨立 470ms sound timer，音效在結算後才播放。非真 simulation freeze；重擊以實際傷害 >=8 判別，不調傷害。背景/減少動態取消場景動畫，閃避無震屏；實體震動未實作。原美術及 HUD 不動。新4 Vitest、六種 Chromium viewport geometry check、reduced motion preference emulation（不等於完整無障礙或真機測試）、既有18組效能/19 journey/React/DEV fixture。保留所有原門檻。
main cd8edac Pages 48046269090 attempt2 全綠，651 tests、合成黑市166.6ms/173ms Long Task，真輸入 max50ms/0 LT；戰鬥 stage1 max16.8ms，stage2 50ms/p95 33.4ms，0 LT；JS gzip234098、CSS134557、圖片7167584。
後續分批：v0.8.68 避難所 UI 隱藏不刪資料（含新開場 fallback、回主畫面/職業/地圖入口）；v0.8.69 城鎮短墨色 fade/shared axis、原圖與點位；v0.8.70 黑市 merchant header＋交易 controls＋scroll grid＋detail sheet；v0.8.71 總驗收。詳細設計目標見 #97。未實作部分不可宣稱完成。
