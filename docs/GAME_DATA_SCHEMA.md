# 現行資料驗證入口（v0.8.63）

下方 Prototype v0.1 內容為歷史參考；現行以 types/index.ts、實際 data/engine、永久交接為準。現有存檔 key 與 version=1 保留，既有 hpRulesVersion=2、growthRulesVersion=2、clockBasis 遷移標記不改。新增欄位須按實際相容性設計 migration，不照舊文盲目升 version。

- `game/data/validateCatalog.ts`：讀真實型別資料，輸出 `{path,message}`；CI 檢查 key/id、跨表引用、合理數值、商人/物品/卡牌/診所/城鎮/掉落/正式兩關/場景路徑與變體。NPC ID 以兩個真實 encounter enemy 為準，城鎮 NPC 目前是文字欄位，沒有杜撰 NPC registry。關卡圖檢查不等同所有遊戲條件可通關；未實作關卡不要求虛構場景。
- `game/state/saveDiagnostics.ts`：唯讀檢查已遷移的現行存檔，非完整 schema 或修復器；不改原 loader、autosave、玩家資料。不在正式 UI 或每次 reducer/存檔執行。無效 raw save 自動備份/復原尚未實作，現 loader fallback 不保證之後 autosave 不覆寫原檔。
- `tests/v0863-data-save-validation.test.ts`：正負資料 fixture、實際 loadGame/saveGame、舊 HP/體力/裝備/時間遷移與重讀不二次轉換。CI build/Vitest 阻止已涵蓋的資料錯誤發布。

---

# 程式資料結構（Prototype v0.1）

## 檔案與擴充位置

- `src/game/types/index.ts`：核心 TypeScript 型別。**改資料結構從此檔開始**。
- `src/game/data/attributes.ts`：18 種永久屬性名稱及初始值。
- `src/game/data/professions.ts`：職業定義、職業資源及被動描述。
- `src/game/data/cards.ts`：技能卡、行動標籤、費用、升級材料。
- `src/game/data/items.ts`：物品型別、重量、NPC 持有物及搜查掉落池。
- `src/game/data/scenes.ts`：各章節資料的註冊／導出入口。
- `src/game/data/chapters/ch01-warehouse/scenes.ts`：第一章的劇情節點與行動選項；新章節新增自己的資料夾。
- `src/game/engine/rules.ts`：**純函式計算**；成功率、負重、時間、可見選項、技能可用性。
- `src/game/engine/resolve.ts`：唯一的玩家行動結算入口 `gameReducer`。
- `src/game/state/initial.ts`：新遊戲初始世界資料。
- `src/game/state/storage.ts`：版本化本地自動存檔。

## UI 邊界

UI 不能自行寫一套成功率公式。需要成功率的地方直接呼叫 `calculateActionPreview(state, choice, skillId)`。

行動真正結算則呼叫 `dispatch({ type: 'CHOOSE', choiceId, skillId })`。

藉此確保卡牌強化後的成功率與消耗數值，在畫面顯示和實際執行間保持一致。

## 遊戲事件模型（縮寫）

```ts
interface ActionChoice {
  id: string;
  title: string;
  thought: string;    // 主角第一人稱內心 OS
  detail: string;     // 風險與行動說明
  tags: ActionTag[];  // talk / observe / run / search ...
  baseChance: number;
  staminaCost: number;
  courageDelta: number;
  minutes: number;
  successScene?: SceneId;
  failureScene?: SceneId;
  successOutcome?: Outcome;
  failureOutcome?: Outcome;
  lootSource?: string;
}
```

## 擴充注意

- 現在的場景屬單章節有限圖（typed scene IDs）。新增章節時應擴成 `chapterId + sceneId` 的命名空間。
- NPC 現有單一示範資料物件；多 NPC 時改為 `Record<NpcId, NpcState>`，每人持有個別記憶、行程、物品。
- 原型 `rngSeed` 由存檔控制，保持可重現測試。
- 存檔若修改欄位必須提升 `version` 並編寫 migration，不應直接把舊存檔默默當成新版本。
- 目前失敗新線索有固定陣列加唯一失敗次數；正式版須替換為依據 NPC 行為的「內容合理的新情報」，避免只換編號。
